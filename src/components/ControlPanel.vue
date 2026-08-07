<template>
  <div class="flex flex-col gap-5 h-full">
    <!-- Header -->
    <div>
      <h2 class="text-zinc-100 font-semibold text-base mb-1">Panel Kontrol</h2>
      <p class="text-zinc-500 text-xs">Sesuaikan pengaturan grid sebelum publish</p>
    </div>

    <!-- Crop Ratio Info (tetap 4:5) -->
    <div class="bg-zinc-900 rounded-2xl p-4 border border-zinc-800 space-y-3">
      <label class="text-zinc-400 text-xs font-medium uppercase tracking-wider">Format Output</label>
      <div class="flex items-center gap-3 p-3 rounded-xl border-2 border-violet-500 bg-violet-500/10">
        <!-- Visual 4:5 preview box -->
        <div class="flex-shrink-0 rounded-sm bg-violet-500/40" style="width: 22px; height: 27px;" />
        <div>
          <p class="text-violet-300 text-sm font-bold">4 : 5</p>
          <p class="text-violet-400/70 text-[11px] mt-0.5">1080 × 1440 px · Portrait</p>
        </div>
        <!-- Checkmark -->
        <div class="ml-auto w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center flex-shrink-0">
          <svg class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
      </div>
      <p class="text-zinc-600 text-[10px] leading-relaxed">
        Setiap potongan dirender ke resolusi penuh 1080×1440px, siap upload ke Instagram sebagai carousel portrait.
      </p>
    </div>

    <!-- Stats Section -->
    <div class="bg-zinc-900 rounded-2xl p-4 border border-zinc-800 space-y-3">
      <label class="text-zinc-400 text-xs font-medium uppercase tracking-wider">Statistik Grid</label>
      <div class="grid grid-cols-2 gap-3">
        <StatCard label="Potongan" :value="String(sliceCount)" />
        <StatCard label="Baris" :value="String(rowCount)" />
        <StatCard label="Kolom" value="3" />
        <StatCard label="Piksel" value="1080×1440" />
      </div>
    </div>

    <!-- Caption Input -->
    <div class="bg-zinc-900 rounded-2xl p-4 border border-zinc-800 space-y-2">
      <label class="text-zinc-400 text-xs font-medium uppercase tracking-wider">Caption</label>
      <textarea
        v-model="localCaption"
        @input="emit('caption-change', localCaption)"
        placeholder="Tulis caption Instagram kamu..."
        rows="3"
        class="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-zinc-200 text-sm placeholder:text-zinc-600 resize-none focus:outline-none focus:border-violet-500 transition-colors"
      />
      <p class="text-zinc-600 text-xs text-right">{{ localCaption.length }}/2200</p>
    </div>

    <!-- Maintenance & Reslice Buttons -->
    <div class="grid grid-cols-2 gap-2">
      <button
        @click="emit('reslice')"
        :disabled="!hasSlices && !isSlicing"
        class="py-2.5 px-3 rounded-xl border border-zinc-700 text-zinc-400 text-xs font-medium transition-all duration-200 hover:bg-zinc-800 hover:border-zinc-600 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
      >
        <RefreshIcon class="w-3.5 h-3.5" />
        Re-Slice
      </button>

      <button
        @click="emit('clear-cache')"
        :disabled="!hasSlices"
        class="py-2.5 px-3 rounded-xl border border-zinc-700/60 text-zinc-500 text-xs font-medium transition-all duration-200 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
        title="Bersihkan memori gambar & reset cache"
      >
        <TrashIcon class="w-3.5 h-3.5" />
        Clear Cache
      </button>
    </div>

    <!-- Download ZIP Button -->
    <div class="space-y-2">
      <button
        @click="handleDownload"
        :disabled="!hasSlices || downloadStatus === 'zipping'"
        class="relative w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 overflow-hidden disabled:opacity-40 disabled:cursor-not-allowed group border-2"
        :class="downloadStatus === 'done'
          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
          : downloadStatus === 'error'
            ? 'border-red-500/60 bg-red-500/10 text-red-400'
            : 'border-sky-500/50 bg-sky-500/5 text-sky-400 hover:border-sky-400 hover:bg-sky-500/10'"
      >
        <!-- Shimmer -->
        <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

        <span class="relative flex items-center justify-center gap-2">
          <template v-if="downloadStatus === 'zipping'">
            <div class="w-4 h-4 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
            Mengemas ZIP...
          </template>
          <template v-else-if="downloadStatus === 'done'">
            <CheckIcon class="w-4 h-4" />
            Berhasil Didownload!
          </template>
          <template v-else-if="downloadStatus === 'error'">
            <XIcon class="w-4 h-4" />
            Gagal — Coba Lagi
          </template>
          <template v-else>
            <DownloadIcon class="w-4 h-4" />
            Download Semua ({{ sliceCount }} file)
          </template>
        </span>
      </button>

      <!-- Progress Bar -->
      <div
        v-if="downloadStatus === 'zipping'"
        class="w-full bg-zinc-800 rounded-full h-1 overflow-hidden"
      >
        <div
          class="h-full bg-sky-500 rounded-full transition-all duration-300"
          :style="{ width: downloadProgress + '%' }"
        />
      </div>

      <!-- Info text -->
      <p v-if="hasSlices && downloadStatus === 'idle'" class="text-zinc-600 text-[10px] text-center">
        Format: JPG 1080×1440px · Dikemas dalam .zip
      </p>
    </div>

    <!-- Publish Button -->
    <button
      @click="emit('publish')"
      :disabled="!hasSlices || publishStatus === 'loading'"
      class="relative w-full py-3.5 rounded-2xl font-semibold text-sm transition-all duration-300 overflow-hidden disabled:opacity-40 disabled:cursor-not-allowed group"
      :class="publishStatus === 'success'
        ? 'bg-emerald-600 text-white'
        : publishStatus === 'error'
          ? 'bg-red-600/80 text-white'
          : 'bg-gradient-to-r from-violet-600 to-pink-600 text-white hover:shadow-[0_0_25px_rgba(139,92,246,0.5)]'"
    >
      <!-- Shimmer effect -->
      <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

      <span class="relative flex items-center justify-center gap-2">
        <template v-if="publishStatus === 'loading'">
          <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Mempublish...
        </template>
        <template v-else-if="publishStatus === 'success'">
          <CheckIcon class="w-4 h-4" />
          Berhasil Dipublish!
        </template>
        <template v-else-if="publishStatus === 'error'">
          <XIcon class="w-4 h-4" />
          Gagal — Coba Lagi
        </template>
        <template v-else>
          <InstagramIcon class="w-4 h-4" />
          Publish to Instagram
        </template>
      </span>
    </button>

    <!-- Error Message -->
    <p v-if="publishError" class="text-red-400 text-xs text-center">{{ publishError }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, defineComponent } from 'vue'
import { useDownload } from '@/composables/useDownload'
import type { PublishStatus, GridSlice } from '@/types'

const props = defineProps<{
  sliceCount: number
  rowCount: number
  hasSlices: boolean
  isSlicing: boolean
  publishStatus: PublishStatus
  publishError: string | null
  caption: string
  slices: GridSlice[]
}>()

const emit = defineEmits<{
  (e: 'reslice'): void
  (e: 'clear-cache'): void
  (e: 'publish'): void
  (e: 'caption-change', caption: string): void
}>()

const localCaption = ref(props.caption)

// Download composable
const { downloadStatus, downloadProgress, downloadAllAsZip } = useDownload()

function handleDownload() {
  downloadAllAsZip(props.slices, 'instagram-grid')
}

// Inline stat card subcomponent
const StatCard = defineComponent({
  props: ['label', 'value', 'icon'],
  template: `
    <div class="bg-zinc-800/60 rounded-xl p-3 flex flex-col gap-1">
      <p class="text-zinc-500 text-[10px] uppercase tracking-wider">{{ label }}</p>
      <p class="text-zinc-100 font-bold text-lg leading-none">{{ value || '—' }}</p>
    </div>
  `
})

// SVG Icons
const RefreshIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
  </svg>`
}
const TrashIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
  </svg>`
}
const CheckIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>`
}
const XIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>`
}
const InstagramIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
    <rect x="2" y="2" width="20" height="20" rx="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
  </svg>`
}
const DownloadIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>`
}
</script>
