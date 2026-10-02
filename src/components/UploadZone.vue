<template>
  <div class="flex flex-col gap-4 h-full font-inter">
    <!-- Drop Zone -->
    <div
      ref="dropZoneRef"
      class="relative flex-1 min-h-0 brutal-border transition-transform duration-100 cursor-pointer group overflow-hidden"
      :class="[
        isDragging
          ? 'bg-[#FFC72C] translate-x-1 translate-y-1'
          : 'bg-white brutal-shadow-sm hover:-translate-y-1 hover:brutal-shadow'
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
        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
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
        <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-2">
          <div class="bg-[#38DBFF] p-3 brutal-border flex flex-col items-center gap-2 transform -rotate-2">
            <UploadIcon class="w-8 h-8 text-black" />
            <p class="text-black text-sm font-black uppercase">Ganti Gambar</p>
          </div>
        </div>

        <!-- Slicing indicator -->
        <div
          v-if="isSlicing"
          class="absolute inset-0 bg-[#FF90E8]/90 flex flex-col items-center justify-center gap-4 z-10"
        >
          <div class="w-12 h-12 border-4 border-black border-t-white rounded-full animate-spin" />
          <div class="bg-white px-3 py-1 brutal-border transform rotate-2">
            <p class="text-black text-sm font-black uppercase tracking-wider">Memotong gambar...</p>
          </div>
        </div>
      </template>

      <!-- Empty State -->
      <template v-else>
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <!-- Icon area -->
          <div
            class="w-20 h-20 bg-[#FF90E8] brutal-border flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6"
            :class="isDragging ? 'scale-110 rotate-6 bg-[#38DBFF]' : ''"
          >
            <UploadIcon class="w-10 h-10 text-black" />
          </div>

          <div>
            <p class="text-black font-black text-lg mb-1 uppercase tracking-tight">
              {{ isDragging ? 'Lepaskan!' : 'Drop gambar di sini' }}
            </p>
            <p class="text-black font-bold text-sm uppercase">atau klik untuk pilih file</p>
            <p class="text-black font-semibold text-[11px] mt-2 bg-[#FFC72C] px-2 py-0.5 brutal-border inline-block uppercase">PNG, JPG • landscape</p>
          </div>
        </div>
      </template>
    </div>

    <!-- File Info -->
    <div
      v-if="uploadedFile && !isSlicing"
      class="bg-[#38DBFF] p-3 brutal-border brutal-shadow-sm flex items-center gap-3"
    >
      <div class="w-10 h-10 bg-white brutal-border flex items-center justify-center flex-shrink-0">
        <ImageIcon class="w-5 h-5 text-black" />
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-black text-sm font-black truncate uppercase">{{ uploadedFile.name }}</p>
        <p class="text-black font-bold text-xs">{{ formatFileSize(uploadedFile.size) }}</p>
      </div>
      <button
        @click.stop="clearFile"
        class="w-8 h-8 bg-[#FF6B6B] brutal-border flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
      >
        <XIcon class="w-4 h-4 text-white" />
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
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter">
    <path d="M21 15v4H3v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>`
}
const ImageIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter">
    <rect x="3" y="3" width="18" height="18"/><circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>`
}
const XIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4">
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
