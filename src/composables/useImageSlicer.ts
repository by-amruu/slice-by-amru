import { ref } from 'vue'
import type { GridSlice } from '@/types'

/**
 * Composable untuk memotong gambar besar menjadi grid 3 kolom
 * menggunakan HTML Canvas API.
 *
 * ─── Analisis Root Cause Kualitas Turun ───────────────────────────────────
 *
 * [1] UPSCALING PAKSA  ← penyebab utama pecah/blur
 *     Sebelumnya canvas selalu 1080×1440 terlepas ukuran sumber.
 *     Jika sumber per-kolom < 1080px (mis. gambar total 1080px → 360px/kolom),
 *     drawImage menginterpolasi dari 360→1080 = 3× upscale = artefak blur.
 *     FIX: output canvas = min(srcCellW, 1080), tidak pernah upscale.
 *
 * [2] JPEG QUALITY 0.93  ← kompresi tambahan
 *     Browser decode JPEG sumber → re-encode 0.93 = lossy ganda.
 *     FIX: quality 1.0 (maksimum, hampir lossless untuk canvas JPEG).
 *
 * [3] DPI METADATA HILANG  ← terlihat "kecil" / blur di viewer
 *     canvas.toDataURL menghasilkan JFIF dengan density=1 (≈72 DPI).
 *     Viewer/OS menampilkan gambar berdasarkan DPI, bukan piksel.
 *     1080px @ 72 DPI = 15 inci lebar → terlihat kasar.
 *     FIX: Inject DPI 150 langsung ke JFIF APP0 segment (byte manipulation).
 *
 * ─── Standar Minimum Output ──────────────────────────────────────────────
 *     150 DPI @ 4"×5.33" (Instagram portrait) = 600 × 800 px minimum/cell.
 *     Untuk 1080px/cell @ 150 DPI = gambar sumber TOTAL min 3240px lebar.
 *     Jika sumber < 3240px, output akan di bawah 1080px/cell (tanpa upscale).
 */

export function useImageSlicer() {
  const slices = ref<GridSlice[]>([])
  const isSlicing = ref(false)
  const error = ref<string | null>(null)
  /** Warning jika resolusi sumber terlalu rendah untuk 1080px/cell */
  const resolutionWarning = ref<string | null>(null)

  /** Target maksimum per cell (jangan pernah upscale melebihi ini) */
  const MAX_OUTPUT_W = 1080
  const OUTPUT_RATIO = 1440 / 1080  // tinggi/lebar = 1.333...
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
   *
   * Struktur JFIF APP0 (dimulai offset 0):
   *   [0-1]  FF D8     — SOI
   *   [2-3]  FF E0     — APP0 marker
   *   [4-5]  00 10     — length (16)
   *   [6-10] 4A 46 49 46 00 — "JFIF\0"
   *   [11]   01        — major version
   *   [12]   01        — minor version
   *   [13]   units     — 0=aspect, 1=DPI, 2=DPCM  ← set 0x01
   *   [14-15] xDensity — X pixels per unit          ← set dpi
   *   [16-17] yDensity — Y pixels per unit          ← set dpi
   *   [18-19] thumbnail WH (0,0)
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

  // ─── Main slicing function ───────────────────────────────────────────────

  async function sliceImage(file: File) {
    isSlicing.value = true
    error.value = null
    resolutionWarning.value = null
    slices.value = []

    try {
      const img = await loadImage(file)
      const cols = 3

      // Lebar per kolom dari sumber
      const srcCellW = Math.floor(img.width / cols)
      // Tinggi sumber ideal per baris (proporsional dengan output ratio)
      const srcCellH = Math.round(srcCellW * OUTPUT_RATIO)

      // ── FIX [1]: Tentukan output size tanpa upscale ──────────────────
      // Jika sumber per kolom < 1080 → output lebih kecil dari 1080
      // (upscale = tidak pernah terjadi)
      const actualOutW = Math.min(srcCellW, MAX_OUTPUT_W)
      const actualOutH = Math.round(actualOutW * OUTPUT_RATIO)

      // Peringatan resolusi rendah
      if (srcCellW < MAX_OUTPUT_W) {
        const minSrcTotal = MAX_OUTPUT_W * cols // 3240px
        resolutionWarning.value =
          `Resolusi sumber kurang (${img.width}px total, perlu min ${minSrcTotal}px). ` +
          `Output: ${actualOutW}×${actualOutH}px/cell ` +
          `(${Math.round((actualOutW / MAX_OUTPUT_W) * 100)}% dari 1080px target)`
      }

      const rows = Math.ceil(img.height / srcCellH)
      const result: GridSlice[] = []

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const srcX = col * srcCellW
          const srcY = row * srcCellH

          const availW = Math.min(srcCellW, img.width - srcX)
          const availH = Math.min(srcCellH, img.height - srcY)
          if (availW <= 0 || availH <= 0) continue

          // Canvas di actual output size (tidak pernah lebih besar dari sumber)
          const canvas = document.createElement('canvas')
          canvas.width = actualOutW
          canvas.height = actualOutH

          const ctx = canvas.getContext('2d')!
          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'

          ctx.fillStyle = '#000000'
          ctx.fillRect(0, 0, actualOutW, actualOutH)

          // Cover crop: ambil region proporsional dari tengah
          const { cx, cy, cw, ch } = coverCrop(availW, availH, actualOutW, actualOutH)

          // drawImage: source proporsional → dest (sama ukuran atau downscale, tidak upscale)
          ctx.drawImage(
            img,
            srcX + cx, srcY + cy,    // source origin (setelah cover crop)
            cw, ch,                   // source size (proporsional)
            0, 0, actualOutW, actualOutH  // dest (canvas size)
          )

          // ── FIX [2]: JPEG quality 1.0 (lossless max) ─────────────────
          const rawDataUrl = canvas.toDataURL('image/jpeg', 1.0)

          // ── FIX [3]: Inject DPI 150 ke JFIF metadata ─────────────────
          const dataUrl = injectJpegDpi(rawDataUrl, TARGET_DPI)

          result.push({
            id: `slice-${row}-${col}`,
            dataUrl,
            row,
            col,
            index: row * cols + col,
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
