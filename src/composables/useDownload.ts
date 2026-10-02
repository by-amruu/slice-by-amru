import { ref } from 'vue'
import JSZip from 'jszip'
import type { GridSlice } from '@/types'

export type DownloadStatus = 'idle' | 'zipping' | 'done' | 'error'

/**
 * Composable untuk mendownload hasil slicing sebagai file ZIP.
 *
 * Setiap slice disimpan sebagai:
 *   grid_row{R+1}_col{C+1}.jpg  (contoh: grid_row1_col2.jpg)
 *
 * Juga menyediakan download satu slice individual.
 */
export function useDownload() {
  const downloadStatus = ref<DownloadStatus>('idle')
  const downloadProgress = ref(0) // 0-100

  /**
   * Konversi dataURL ke Blob binary
   */
  function dataUrlToBlob(dataUrl: string): Blob {
    const [header, base64] = dataUrl.split(',')
    const mime = header.match(/:(.*?);/)?.[1] ?? 'image/jpeg'
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return new Blob([bytes], { type: mime })
  }

  /**
   * Download semua slice sebagai satu file ZIP
   */
  async function downloadAllAsZip(slices: GridSlice[], baseName = 'instagram-grid') {
    if (!slices.length) return

    downloadStatus.value = 'zipping'
    downloadProgress.value = 0

    try {
      const zip = new JSZip()
      const folder = zip.folder('slices')!

      const total = slices.length

      for (let i = 0; i < total; i++) {
        const slice = slices[i]
        const blob = dataUrlToBlob(slice.dataUrl)
        const ext = blob.type.includes('png') ? 'png' : 'jpg'
        // Nama file: grid_row01_col01.png / .jpg (1-indexed)
        const row = slice.row + 1
        const col = slice.col + 1
        const filename = `${baseName}_row${String(row).padStart(2, '0')}_col${String(col).padStart(2, '0')}.${ext}`
        folder.file(filename, blob)
        downloadProgress.value = Math.round(((i + 1) / total) * 80)
      }

      // Generate ZIP
      const zipBlob = await zip.generateAsync(
        { type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } },
        (meta) => {
          downloadProgress.value = 80 + Math.round(meta.percent * 0.2)
        }
      )

      // Synthesize a brief delay so GSAP download animation can shine smoothly
      await new Promise((res) => setTimeout(res, 1200))

      // Trigger download
      const url = URL.createObjectURL(zipBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${baseName}_${slices.length}slices.zip`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      downloadProgress.value = 100
      downloadStatus.value = 'done'
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Download berhasil (ZIP)!', type: 'success' } }))
      
      setTimeout(() => {
        downloadStatus.value = 'idle'
        downloadProgress.value = 0
      }, 2500)
    } catch (e) {
      console.error('[useDownload]', e)
      downloadStatus.value = 'error'
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Download gagal, coba lagi.', type: 'error' } }))
      setTimeout(() => { downloadStatus.value = 'idle' }, 3000)
    }
  }

  /**
   * Download satu slice secara individual
   */
  function downloadSingle(slice: GridSlice, baseName = 'instagram-grid') {
    const row = slice.row + 1
    const col = slice.col + 1
    const filename = `${baseName}_row${String(row).padStart(2, '0')}_col${String(col).padStart(2, '0')}.jpg`

    const a = document.createElement('a')
    a.href = slice.dataUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return {
    downloadStatus,
    downloadProgress,
    downloadAllAsZip,
    downloadSingle,
  }
}
