import { ref } from 'vue'
import type { GridSlice, DpiOption, ImageFormat } from '@/types'

/**
 * Composable untuk memotong gambar besar menjadi grid custom kolom dan baris
 * (misal: 3 kolom × 1 baris untuk feed sejajar, atau 3 kolom × N baris).
 * Menggunakan HTML Canvas API.
 */
export function useImageSlicer() {
  const slices = ref<GridSlice[]>([])
  const isSlicing = ref(false)
  const error = ref<string | null>(null)
  /** Warning jika resolusi sumber terlalu rendah untuk 1080px/cell */
  const resolutionWarning = ref<string | null>(null)

  /** Target maksimum per cell (jangan pernah upscale melebihi ini) */
  const MAX_OUTPUT_W = 1080
  const OUTPUT_RATIO = 1440 / 1080  // tinggi/lebar = 1.333... (4:5 portrait)
  /** DPI yang akan diinjeksi ke metadata JPEG */
  const TARGET_DPI = 150

  // ─── Helpers ────────────────────────────────────────────────────────────

  function loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(file)
      img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gagal memuat gambar')) }
      img.src = url
    })
  }

  /**
   * object-fit: cover — hitung sub-region sumber agar proporsional dengan dst.
   * Tidak ada stretching: kelebihan sisi di-crop dari tengah.
   */
  function coverCrop(
    srcW: number, srcH: number,
    dstW: number, dstH: number,
  ): { cx: number; cy: number; cw: number; ch: number } {
    const srcRatio = srcW / srcH
    const dstRatio = dstW / dstH
    let cw: number, ch: number

    if (srcRatio > dstRatio) {
      // Lebih lebar dari target → potong kiri-kanan, tinggi penuh
      ch = srcH
      cw = srcH * dstRatio
    } else {
      // Lebih tinggi dari target → potong atas-bawah, lebar penuh
      cw = srcW
      ch = srcW / dstRatio
    }

    return { cx: (srcW - cw) / 2, cy: (srcH - ch) / 2, cw, ch }
  }

  /**
   * Inject DPI 150 ke JFIF APP0 segment dari JPEG dataURL.
   */
  function injectJpegDpi(dataUrl: string, dpi: number): string {
    const b64 = dataUrl.split(',')[1]
    const binary = atob(b64)
    const len = binary.length
    const bytes = new Uint8Array(len)
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i)

    // Verifikasi JFIF APP0 ada (SOI + APP0 + "JF")
    if (
      bytes[0] === 0xFF && bytes[1] === 0xD8 &&
      bytes[2] === 0xFF && bytes[3] === 0xE0 &&
      bytes[6] === 0x4A && bytes[7] === 0x46
    ) {
      bytes[13] = 0x01          // units = DPI
      bytes[14] = (dpi >> 8) & 0xFF
      bytes[15] = dpi & 0xFF
      bytes[16] = (dpi >> 8) & 0xFF
      bytes[17] = dpi & 0xFF
    }

    // Konversi kembali ke base64 (chunked agar tidak stack overflow)
    const CHUNK = 8192
    let result = ''
    for (let i = 0; i < len; i += CHUNK) {
      result += String.fromCharCode(...bytes.subarray(i, Math.min(i + CHUNK, len)))
    }
    return 'data:image/jpeg;base64,' + btoa(result)
  }

  /**
   * Inject DPI ke PNG metadata dengan menyisipkan chunk pHYs (pixels per meter).
   */
  function injectPngDpi(dataUrl: string, dpi: number): string {
    const b64 = dataUrl.split(',')[1]
    const binary = atob(b64)
    const len = binary.length
    const bytes = new Uint8Array(len)
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i)

    // Cek header PNG (\x89PNG\r\n\x1a\n)
    if (bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4E || bytes[3] !== 0x47) {
      return dataUrl
    }

    // Hitung PPM (pixels per meter) dari DPI: 1 inch = 0.0254 m
    const ppm = Math.round(dpi / 0.0254)

    // pHYs chunk length (9 bytes data: 4-byte X, 4-byte Y, 1-byte unit=1)
    const chunkData = new Uint8Array(9)
    chunkData[0] = (ppm >> 24) & 0xFF
    chunkData[1] = (ppm >> 16) & 0xFF
    chunkData[2] = (ppm >> 8) & 0xFF
    chunkData[3] = ppm & 0xFF
    chunkData[4] = (ppm >> 24) & 0xFF
    chunkData[5] = (ppm >> 16) & 0xFF
    chunkData[6] = (ppm >> 8) & 0xFF
    chunkData[7] = ppm & 0xFF
    chunkData[8] = 0x01 // unit: meter

    // CRC32 calculation for pHYs chunk
    const chunkType = [0x70, 0x48, 0x59, 0x73] // 'pHYs'
    const crcData = new Uint8Array(4 + 9)
    crcData.set(chunkType, 0)
    crcData.set(chunkData, 4)

    // CRC32 table
    let crc = 0xFFFFFFFF
    for (let i = 0; i < crcData.length; i++) {
      let byte = crcData[i]
      crc ^= byte
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0)
      }
    }
    crc = (crc ^ 0xFFFFFFFF) >>> 0

    // Complete pHYs chunk (4-byte length, 4-byte type, 9-byte data, 4-byte CRC)
    const physChunk = new Uint8Array(4 + 4 + 9 + 4)
    physChunk[0] = 0; physChunk[1] = 0; physChunk[2] = 0; physChunk[3] = 9; // length = 9
    physChunk.set(chunkType, 4)
    physChunk.set(chunkData, 8)
    physChunk[17] = (crc >> 24) & 0xFF
    physChunk[18] = (crc >> 16) & 0xFF
    physChunk[19] = (crc >> 8) & 0xFF
    physChunk[20] = crc & 0xFF

    // Cari posisi IHDR chunk (dimulai offset 8)
    const ihdrEnd = 33
    const newBytes = new Uint8Array(len + physChunk.length)
    newBytes.set(bytes.subarray(0, ihdrEnd), 0)
    newBytes.set(physChunk, ihdrEnd)
    newBytes.set(bytes.subarray(ihdrEnd), ihdrEnd + physChunk.length)

    const CHUNK = 8192
    let result = ''
    for (let i = 0; i < newBytes.length; i += CHUNK) {
      result += String.fromCharCode(...newBytes.subarray(i, Math.min(i + CHUNK, newBytes.length)))
    }
    return 'data:image/png;base64,' + btoa(result)
  }

  // ─── Main slicing function ───────────────────────────────────────────────

  async function sliceImage(
    file: File,
    targetDpi: DpiOption = 150,
    targetFormat: ImageFormat = 'jpg',
    mode: 'split' | 'slide' = 'split'
  ) {
    isSlicing.value = true
    error.value = null
    resolutionWarning.value = null
    slices.value = []

    try {
      const img = await loadImage(file)
      const result: GridSlice[] = []

      if (mode === 'split') {
        // ── Mode Image Splitting (Grid Feed IG) ──
        // Batas kolom paten: persis 3 kolom (tidak bisa diubah)
        const cols = 3

        // Dimensi target output per cell: 1080 × 1440 px
        const actualOutW = MAX_OUTPUT_W // 1080
        const actualOutH = 1440

        // Baris auto-nyesuaikan dengan tinggi gambar, wajib berbasis kelipatan 1440px
        // Jika gambar tinggi 1440px -> 1 baris, 2880px -> 2 baris, dst.
        const rows = Math.max(1, Math.round(img.height / 1440))

        // Ukuran sumber per grid cell:
        const srcCellW = Math.floor(img.width / cols)
        const srcCellH = Math.floor(img.height / rows)

        if (img.width < 3240 || img.height < rows * 1440) {
          resolutionWarning.value =
            `Resolusi gambar sumber (${img.width}×${img.height}px) disarankan minimal 3240×${rows * 1440}px ` +
            `agar tajam di 1080×1440px per potongan.`
        }

        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const srcX = col * srcCellW
            const srcY = row * srcCellH

            const availW = Math.min(srcCellW, img.width - srcX)
            const availH = Math.min(srcCellH, img.height - srcY)
            if (availW <= 0 || availH <= 0) continue

            const canvas = document.createElement('canvas')
            canvas.width = actualOutW
            canvas.height = actualOutH

            const ctx = canvas.getContext('2d')!
            ctx.imageSmoothingEnabled = true
            ctx.imageSmoothingQuality = 'high'

            ctx.fillStyle = '#000000'
            ctx.fillRect(0, 0, actualOutW, actualOutH)

            const { cx, cy, cw, ch } = coverCrop(availW, availH, actualOutW, actualOutH)

            ctx.drawImage(
              img,
              srcX + cx, srcY + cy,
              cw, ch,
              0, 0, actualOutW, actualOutH
            )

            let dataUrl = ''
            if (targetFormat === 'png') {
              const rawDataUrl = canvas.toDataURL('image/png')
              dataUrl = injectPngDpi(rawDataUrl, targetDpi)
            } else {
              const rawDataUrl = canvas.toDataURL('image/jpeg', 1.0)
              dataUrl = injectJpegDpi(rawDataUrl, targetDpi)
            }

            result.push({
              id: `slice-${row}-${col}`,
              dataUrl,
              row,
              col,
              index: row * cols + col,
            })
          }
        }
      } else {
        // ── Mode Slicer Slide Feeds (Carousel Horizontal Sambung) ──
        // Jumlah slide auto-nyesuaikan potongan slide (kelipatan 1080 piksel lebar)
        // Dimensi per slide: 1080 × 1440 px
        const actualOutW = MAX_OUTPUT_W // 1080
        const actualOutH = 1440

        // Auto hitung total slide dari lebar gambar (kelipatan 1080px)
        const cols = Math.max(1, Math.round(img.width / 1080))
        const srcCellW = Math.floor(img.width / cols)
        const srcCellH = img.height

        if (img.width < cols * 1080 || img.height < 1440) {
          resolutionWarning.value =
            `Resolusi gambar sumber (${img.width}×${img.height}px) disarankan minimal ${cols * 1080}×1440px ` +
            `untuk hasil ${cols} slide maksimal.`
        }

        for (let col = 0; col < cols; col++) {
          const srcX = col * srcCellW
          const srcY = 0

          const availW = Math.min(srcCellW, img.width - srcX)
          const availH = img.height
          if (availW <= 0 || availH <= 0) continue

          const canvas = document.createElement('canvas')
          canvas.width = actualOutW
          canvas.height = actualOutH

          const ctx = canvas.getContext('2d')!
          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'

          ctx.fillStyle = '#000000'
          ctx.fillRect(0, 0, actualOutW, actualOutH)

          const { cx, cy, cw, ch } = coverCrop(availW, availH, actualOutW, actualOutH)

          ctx.drawImage(
            img,
            srcX + cx, srcY + cy,
            cw, ch,
            0, 0, actualOutW, actualOutH
          )

          let dataUrl = ''
          if (targetFormat === 'png') {
            const rawDataUrl = canvas.toDataURL('image/png')
            dataUrl = injectPngDpi(rawDataUrl, targetDpi)
          } else {
            const rawDataUrl = canvas.toDataURL('image/jpeg', 1.0)
            dataUrl = injectJpegDpi(rawDataUrl, targetDpi)
          }

          result.push({
            id: `slide-0-${col}`,
            dataUrl,
            row: 0,
            col,
            index: col,
          })
        }
      }

      slices.value = result
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Terjadi kesalahan saat memotong gambar'
    } finally {
      isSlicing.value = false
    }
  }

  function clearSlices() {
    slices.value = []
    resolutionWarning.value = null
  }

  return { slices, isSlicing, error, resolutionWarning, sliceImage, clearSlices }
}
