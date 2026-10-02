<template>
  <div class="flex flex-col gap-6 h-full font-inter">
    <!-- Header -->
    <div class="bg-[#38DBFF] p-3 brutal-border brutal-shadow-sm transform rotate-1">
      <h2 class="text-black font-black text-lg mb-1 uppercase tracking-tight">Panel Kontrol</h2>
      <p class="text-black font-bold text-xs uppercase tracking-wider">Sesuaikan Pengaturan Grid</p>
    </div>

    <!-- Crop Ratio & Quality Settings -->
    <div class="bg-white brutal-border brutal-shadow-sm p-4 space-y-6">
      <!-- Mode Selection: Image Splitting vs Slicer Slide Feeds -->
      <div>
        <label class="text-black font-black text-sm uppercase tracking-wider block mb-3 bg-[#FFC72C] inline-block px-2 py-1 brutal-border">Tipe Pemotongan</label>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Image Splitting Button -->
          <button
            type="button"
            @click="emit('mode-change', 'split')"
            class="p-3 text-left flex flex-col gap-2 transition-transform duration-100 brutal-border uppercase"
            :class="slicerMode === 'split'
              ? 'bg-[#FF90E8] translate-x-1 translate-y-1'
              : 'bg-white brutal-shadow-sm hover:-translate-y-1 hover:brutal-shadow'"
          >
            <div class="flex items-center gap-2 font-black text-sm text-black">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
              <span>Image Splitting</span>
            </div>
            <p class="text-[10px] text-black font-bold leading-tight">Grid 3 Kolom Profil IG (Potong Kotak-Kotak)</p>
          </button>

          <!-- Slicer Slide Feeds Button -->
          <button
            type="button"
            @click="emit('mode-change', 'slide')"
            class="p-3 text-left flex flex-col gap-2 transition-transform duration-100 brutal-border uppercase"
            :class="slicerMode === 'slide'
              ? 'bg-[#38DBFF] translate-x-1 translate-y-1'
              : 'bg-white brutal-shadow-sm hover:-translate-y-1 hover:brutal-shadow'"
          >
            <div class="flex items-center gap-2 font-black text-sm text-black">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><rect x="2" y="5" width="20" height="14" rx="2"/><polyline points="8 5 8 19"/><polyline points="16 5 16 19"/></svg>
              <span>Slide Feeds</span>
            </div>
            <p class="text-[10px] text-black font-bold leading-tight">Slide Nyambung Carousel (Geser ke Samping)</p>
          </button>
        </div>
      </div>

      <!-- Mode Specific Info Card -->
      <div class="p-3 bg-[#F4F4F0] brutal-border space-y-2 uppercase">
        <div class="flex items-center justify-between border-b-4 border-black pb-2 mb-2">
          <span class="text-black font-black text-xs">Mode Terpilih:</span>
          <span class="font-black text-xs bg-black text-white px-2 py-0.5">
            {{ slicerMode === 'split' ? 'Grid Profil' : 'Slide Carousel' }}
          </span>
        </div>
        <div v-if="slicerMode === 'split'" class="text-[11px] font-bold text-black space-y-1">
          <div class="flex justify-between">
            <span>Kolom:</span>
            <span>3 Kolom</span>
          </div>
          <div class="flex justify-between">
            <span>Baris:</span>
            <span class="bg-[#FFC72C] px-1 brutal-border">{{ rowCount > 0 ? `${rowCount} Baris (Otomatis)` : 'Menyesuaikan Gambar' }}</span>
          </div>
        </div>
        <div v-else class="text-[11px] font-bold text-black space-y-1">
          <div class="flex justify-between">
            <span>Jumlah Slide:</span>
            <span class="bg-[#FFC72C] px-1 brutal-border">{{ colCount > 0 ? `${colCount} Slide (Otomatis)` : 'Menyesuaikan Gambar' }}</span>
          </div>
          <div class="flex justify-between">
            <span>Format:</span>
            <span>1 Baris Carousel</span>
          </div>
        </div>
      </div>

      <!-- Format Aspect Ratio Info -->
      <div class="flex items-center gap-4 bg-white brutal-border brutal-shadow-sm p-3">
        <div class="flex-shrink-0 border-2 border-black bg-[#FF90E8]" style="width: 24px; height: 30px;" />
        <div>
          <p class="text-black text-sm font-black uppercase">4 : 5 Portrait</p>
          <p class="text-gray-600 font-bold text-[10px] uppercase">1080 × 1440 px per slide</p>
        </div>
      </div>

      <!-- Custom DPI Selector -->
      <div>
        <label class="text-black font-black text-xs uppercase tracking-wider block mb-2">Kualitas DPI</label>
        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="dpi in ([72, 100, 150] as const)"
            :key="dpi"
            @click="emit('dpi-change', dpi)"
            class="py-2 px-2 text-xs font-black transition-transform duration-100 brutal-border uppercase"
            :class="targetDpi === dpi
              ? 'bg-[#FFC72C] translate-x-0.5 translate-y-0.5'
              : 'bg-white brutal-shadow-sm hover:-translate-y-0.5 hover:brutal-shadow'"
          >
            {{ dpi }} DPI
          </button>
        </div>
      </div>

      <!-- Format File Selector -->
      <div>
        <label class="text-black font-black text-xs uppercase tracking-wider block mb-2">Format File</label>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="fmt in ([{ id: 'jpg', label: 'JPG' }, { id: 'png', label: 'PNG' }] as const)"
            :key="fmt.id"
            @click="emit('format-change', fmt.id)"
            class="py-2 px-2 text-xs font-black transition-transform duration-100 brutal-border uppercase"
            :class="targetFormat === fmt.id
              ? 'bg-[#38DBFF] translate-x-0.5 translate-y-0.5'
              : 'bg-white brutal-shadow-sm hover:-translate-y-0.5 hover:brutal-shadow'"
          >
            {{ fmt.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Maintenance & Reslice Buttons -->
    <div class="grid grid-cols-2 gap-3">
      <button
        @click="emit('reslice')"
        :disabled="!hasSlices && !isSlicing"
        class="py-3 px-3 brutal-border bg-white text-black text-xs font-black uppercase transition-all duration-100 hover:bg-[#FFC72C] brutal-shadow-sm hover:brutal-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:translate-x-1 active:translate-y-1 active:shadow-none"
      >
        <RefreshIcon class="w-4 h-4" />
        Re-Slice
      </button>

      <button
        @click="emit('clear-cache')"
        :disabled="!hasSlices"
        class="py-3 px-3 brutal-border bg-white text-black text-xs font-black uppercase transition-all duration-100 hover:bg-[#FF6B6B] hover:text-white brutal-shadow-sm hover:brutal-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:translate-x-1 active:translate-y-1 active:shadow-none"
      >
        <TrashIcon class="w-4 h-4" />
        Clear Cache
      </button>
    </div>

    <!-- Download ZIP Button -->
    <div class="space-y-2 pb-4">
      <button
        @click="handleDownload"
        :disabled="!hasSlices || downloadStatus === 'zipping'"
        class="relative w-full py-4 font-black text-sm uppercase transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed brutal-border brutal-shadow-sm hover:brutal-shadow active:translate-x-1 active:translate-y-1 active:shadow-none"
        :class="downloadStatus === 'done'
          ? 'bg-[#00E676] text-black'
          : downloadStatus === 'error'
            ? 'bg-[#FF6B6B] text-white'
            : 'bg-[#FF90E8] text-black hover:bg-[#FF66D8]'"
      >
        <span class="relative flex items-center justify-center gap-2">
          <template v-if="downloadStatus === 'zipping'">
            <div class="w-5 h-5 border-4 border-black border-t-white rounded-full animate-spin" />
            Mengemas ZIP...
          </template>
          <template v-else-if="downloadStatus === 'done'">
            <CheckIcon class="w-5 h-5" />
            Berhasil Didownload!
          </template>
          <template v-else-if="downloadStatus === 'error'">
            <XIcon class="w-5 h-5" />
            Gagal — Coba Lagi
          </template>
          <template v-else>
            <DownloadIcon class="w-5 h-5" />
            Download Semua ({{ sliceCount }})
          </template>
        </span>
      </button>

      <!-- Info text -->
      <p v-if="hasSlices && downloadStatus === 'idle'" class="text-black font-bold text-[11px] text-center uppercase bg-[#F4F4F0] border-2 border-black py-1">
        Format: {{ targetFormat }} {{ targetDpi }} DPI · Dikemas dalam .zip
      </p>
    </div>

    <!-- GSAP Download Progress Animated Modal -->
    <DownloadModal
      :show="downloadStatus === 'zipping'"
      :progress="downloadProgress"
    />

    <!-- Error Message -->
    <p v-if="publishError" class="bg-[#FF6B6B] text-white font-bold p-2 brutal-border text-xs text-center uppercase">{{ publishError }}</p>
  </div>
</template>

<script setup lang="ts">
import { useDownload } from '@/composables/useDownload'
import DownloadModal from '@/components/DownloadModal.vue'
import type { PublishStatus, GridSlice, DpiOption, ImageFormat, SlicerMode } from '@/types'

const props = defineProps<{
  sliceCount: number
  rowCount: number
  colCount: number
  hasSlices: boolean
  isSlicing: boolean
  publishStatus: PublishStatus
  publishError: string | null
  slices: GridSlice[]
  targetDpi: DpiOption
  targetFormat: ImageFormat
  slicerMode: SlicerMode
}>()

const emit = defineEmits<{
  (e: 'reslice'): void
  (e: 'clear-cache'): void
  (e: 'publish'): void
  (e: 'dpi-change', dpi: DpiOption): void
  (e: 'format-change', format: ImageFormat): void
  (e: 'mode-change', mode: SlicerMode): void
}>()

// Download composable
const { downloadStatus, downloadProgress, downloadAllAsZip } = useDownload()

function handleDownload() {
  downloadAllAsZip(props.slices, 'instagram-grid')
}

// SVG Icons
const RefreshIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square">
    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
  </svg>`
}
const TrashIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14H5V6m3 0V4h8v2"/>
  </svg>`
}
const CheckIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square">
    <polyline points="20 6 9 17 4 12"/>
  </svg>`
}
const XIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>`
}
const DownloadIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter">
    <path d="M21 15v4H3v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>`
}
</script>
