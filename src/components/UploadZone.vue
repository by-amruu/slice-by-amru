<template>
  <div class="flex flex-col gap-4 h-full">
    <!-- Drop Zone -->
    <div
      ref="dropZoneRef"
      class="relative flex-1 min-h-0 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer group overflow-hidden"
      :class="[
        isDragging
          ? 'border-violet-500 bg-violet-500/10 shadow-[0_0_30px_rgba(139,92,246,0.3)]'
          : 'border-zinc-700 bg-zinc-900/50 hover:border-violet-600/60 hover:bg-violet-500/5'
      ]"
      @dragover.prevent="onDragOver"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
      @click="triggerFileInput"
    >
      <!-- Hidden file input -->
      <input
        ref="fileInputRef"
        type="file"
        accept="image/*"
        class="hidden"
        @change="onFileChange"
      />

      <!-- Preview State -->
      <template v-if="previewUrl">
        <img
          :src="previewUrl"
          alt="Uploaded preview"
          class="w-full h-full object-contain"
        />
        <!-- Overlay on hover -->
        <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-2">
          <UploadIcon class="w-8 h-8 text-white" />
          <p class="text-white text-sm font-medium">Ganti Gambar</p>
        </div>

        <!-- Slicing indicator -->
        <div
          v-if="isSlicing"
          class="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-3"
        >
          <div class="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          <p class="text-violet-300 text-sm font-medium">Memotong gambar...</p>
        </div>
      </template>

      <!-- Empty State -->
      <template v-else>
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <!-- Icon area -->
          <div
            class="w-20 h-20 rounded-2xl bg-zinc-800 flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
            :class="isDragging ? 'scale-110 bg-violet-900/50' : ''"
          >
            <UploadIcon class="w-9 h-9 text-zinc-400 group-hover:text-violet-400 transition-colors" :class="isDragging ? 'text-violet-400' : ''" />
          </div>

          <div>
            <p class="text-zinc-200 font-semibold text-base mb-1">
              {{ isDragging ? 'Lepaskan untuk upload' : 'Drop gambar di sini' }}
            </p>
            <p class="text-zinc-500 text-sm">atau klik untuk pilih file</p>
            <p class="text-zinc-600 text-xs mt-2">PNG, JPG, WEBP • Disarankan landscape lebar</p>
          </div>

          <!-- Format hint -->
          <div class="flex gap-2 flex-wrap justify-center">
            <span
              v-for="fmt in ['PNG', 'JPG', 'WEBP']"
              :key="fmt"
              class="px-2 py-0.5 bg-zinc-800 rounded text-zinc-500 text-xs font-mono"
            >{{ fmt }}</span>
          </div>
        </div>
      </template>
    </div>

    <!-- File Info -->
    <div
      v-if="uploadedFile && !isSlicing"
      class="bg-zinc-900 rounded-xl p-3 border border-zinc-800 flex items-center gap-3"
    >
      <div class="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0">
        <ImageIcon class="w-4 h-4 text-violet-400" />
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-zinc-200 text-sm font-medium truncate">{{ uploadedFile.name }}</p>
        <p class="text-zinc-500 text-xs">{{ formatFileSize(uploadedFile.size) }}</p>
      </div>
      <button
        @click.stop="clearFile"
        class="w-6 h-6 rounded-full bg-zinc-800 hover:bg-red-500/20 flex items-center justify-center transition-colors"
      >
        <XIcon class="w-3 h-3 text-zinc-500 hover:text-red-400" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  previewUrl: string | null
  uploadedFile: File | null
  isSlicing: boolean
}>()

const emit = defineEmits<{
  (e: 'file-selected', file: File): void
  (e: 'clear'): void
}>()

const dropZoneRef = ref<HTMLDivElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)

// SVG icon components
const UploadIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>`
}
const ImageIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
    <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>`
}
const XIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>`
}

function triggerFileInput() {
  fileInputRef.value?.click()
}

function onDragOver() {
  isDragging.value = true
}

function onDragLeave() {
  isDragging.value = false
}

function onDrop(e: DragEvent) {
  isDragging.value = false
  const file = e.dataTransfer?.files[0]
  if (file && file.type.startsWith('image/')) {
    emit('file-selected', file)
  }
}

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) emit('file-selected', file)
}

function clearFile() {
  if (fileInputRef.value) fileInputRef.value.value = ''
  emit('clear')
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
</script>
