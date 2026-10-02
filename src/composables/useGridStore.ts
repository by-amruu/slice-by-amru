import { ref, computed } from 'vue'
import { useImageSlicer } from '@/composables/useImageSlicer'
import { supabase } from '@/utils/supabase'
import type { GridSlice, PreviewTab, PublishStatus, PublishPayload, DpiOption, ImageFormat, SlicerMode } from '@/types'

/**
 * Central state store untuk Dashboard —
 * mengelola upload, slicing, tab aktif, dan publish.
 */
export function useGridStore() {
  const { slices, isSlicing, error: sliceError, resolutionWarning, sliceImage, clearSlices } = useImageSlicer()

  const uploadedFile = ref<File | null>(null)
  const previewUrl = ref<string | null>(null)
  const activeTab = ref<PreviewTab>('feed')
  const publishStatus = ref<PublishStatus>('idle')
  const publishError = ref<string | null>(null)
  const caption = ref('')

  const targetDpi = ref<DpiOption>(150)
  const targetFormat = ref<ImageFormat>('jpg')
  const slicerMode = ref<SlicerMode>('split')

  const hasSlices = computed(() => slices.value.length > 0)
  const rowCount = computed(() => {
    if (!slices.value.length) return 0
    return Math.max(...slices.value.map((s: GridSlice) => s.row)) + 1
  })
  const colCount = computed(() => {
    if (!slices.value.length) return slicerMode.value === 'split' ? 3 : 1
    return Math.max(...slices.value.map((s: GridSlice) => s.col)) + 1
  })

  function clearCache() {
    if (previewUrl.value) {
      URL.revokeObjectURL(previewUrl.value)
      previewUrl.value = null
    }
    uploadedFile.value = null
    caption.value = ''
    clearSlices()
    publishStatus.value = 'idle'
    publishError.value = null
  }

  async function handleFileSelect(file: File) {
    clearCache()

    uploadedFile.value = file
    previewUrl.value = URL.createObjectURL(file)

    // Langsung slice otomatis dengan DPI, Format, dan Mode terpilih
    await sliceImage(file, targetDpi.value, targetFormat.value, slicerMode.value)
  }

  async function reslice() {
    if (!uploadedFile.value) return
    await sliceImage(uploadedFile.value, targetDpi.value, targetFormat.value, slicerMode.value)
  }

  async function setDpi(dpi: DpiOption) {
    targetDpi.value = dpi
    if (uploadedFile.value) {
      await reslice()
    }
  }

  async function setFormat(format: ImageFormat) {
    targetFormat.value = format
    if (uploadedFile.value) {
      await reslice()
    }
  }

  async function setSlicerMode(mode: SlicerMode) {
    slicerMode.value = mode
    if (uploadedFile.value) {
      await reslice()
    }
  }

  async function publishToInstagram() {
    if (!slices.value.length) return

    publishStatus.value = 'loading'
    publishError.value = null

    try {
      const payload: PublishPayload = {
        slices: slices.value,
        cropRatio: '4:5',
        caption: caption.value,
        publishedAt: new Date().toISOString(),
      }

      const { error } = await supabase
        .from('grid_posts')
        .insert([{
          crop_ratio: payload.cropRatio,
          caption: payload.caption,
          slice_count: payload.slices.length,
          published_at: payload.publishedAt,
        }])

      if (error) throw error

      publishStatus.value = 'success'
      setTimeout(() => { publishStatus.value = 'idle' }, 3000)
    } catch (e) {
      publishStatus.value = 'error'
      publishError.value = e instanceof Error ? e.message : 'Publish gagal'
      setTimeout(() => { publishStatus.value = 'idle' }, 4000)
    }
  }

  function setTab(tab: PreviewTab) {
    activeTab.value = tab
  }

  return {
    uploadedFile,
    previewUrl,
    activeTab,
    publishStatus,
    publishError,
    caption,
    targetDpi,
    targetFormat,
    slicerMode,
    slices,
    isSlicing,
    sliceError,
    resolutionWarning,
    hasSlices,
    rowCount,
    colCount,
    handleFileSelect,
    reslice,
    clearCache,
    setDpi,
    setFormat,
    setSlicerMode,
    publishToInstagram,
    setTab,
  }
}
