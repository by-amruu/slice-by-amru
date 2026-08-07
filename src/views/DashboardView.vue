<template>
  <div class="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col overflow-hidden">

    <!-- ── GSAP Animated Ambient Background Orbs ── -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div ref="orb1Ref" class="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-violet-600/15 blur-3xl" />
      <div ref="orb2Ref" class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-pink-600/10 blur-3xl" />
      <div ref="orb3Ref" class="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-indigo-600/15 blur-3xl" />
    </div>

    <!-- ── TOP NAVBAR ── -->
    <header class="relative z-10 flex-shrink-0 flex items-center justify-between px-6 py-4 border-b border-zinc-800/60 backdrop-blur-sm bg-zinc-950/80 sticky top-0">
      <div class="flex items-center gap-3">
        <!-- Logo mark -->
        <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-pink-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="white" stroke="none"/></svg>
        </div>
        <div>
          <h1 class="text-sm font-bold text-zinc-100 leading-none">Slice by Amru</h1>
          <p class="text-[10px] text-zinc-500 mt-0.5">Instagram Grid Slicer (Gratis kuy!)</p>
        </div>
      </div>

      <!-- Tab Switch center -->
      <TabSwitch :active-tab="activeTab" @tab-change="setTab" />

      <!-- Right side actions -->
      <div class="flex items-center gap-2">
        <div class="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs flex items-center gap-2">
          <div class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>{{ hasSlices ? `${slices.length} potongan` : 'Belum ada gambar' }}</span>
        </div>
      </div>
    </header>

    <!-- ── MAIN 3-COLUMN LAYOUT ── -->
    <main class="flex-1 flex gap-0 overflow-hidden">

      <!-- ─── LEFT: Upload Zone ─── -->
      <aside class="w-72 flex-shrink-0 p-5 border-r border-zinc-800/60 flex flex-col gap-4 overflow-y-auto">
        <div class="mb-1">
          <h2 class="text-zinc-100 font-semibold text-sm">Upload Gambar</h2>
          <p class="text-zinc-500 text-xs mt-0.5">Gambar landscape lebar untuk hasil terbaik</p>
        </div>
        <UploadZone
          class="flex-1 min-h-[280px]"
          :preview-url="previewUrl"
          :uploaded-file="uploadedFile"
          :is-slicing="isSlicing"
          @file-selected="handleFileSelect"
          @clear="clearAll"
        />
        <!-- Tips -->
        <div class="bg-violet-500/5 border border-violet-500/20 rounded-xl p-3 space-y-2">
          <p class="text-violet-400 text-xs font-semibold flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Tips Upload
          </p>
          <ul class="text-zinc-500 text-[11px] space-y-1">
            <li>• Min <span class="text-violet-400 font-medium">3240px</span> lebar untuk 1080px/kolom</li>
            <li>• Semakin lebar gambar = lebih banyak baris</li>
            <li>• Gunakan rasio 3:1 untuk 1 baris grid</li>
            <li>• Output: JPG 150 DPI per potongan</li>
          </ul>
        </div>
      </aside>

      <!-- ─── CENTER: Instagram Mockup ─── -->
      <div class="flex-1 flex flex-col items-center justify-center py-8 px-4 bg-[radial-gradient(ellipse_at_center,_rgba(139,92,246,0.05)_0%,_transparent_70%)] overflow-y-auto">

        <!-- Section label -->
        <p class="text-zinc-600 text-xs mb-6 flex items-center gap-2 uppercase tracking-widest">
          <span class="w-8 h-px bg-zinc-700" />
          Preview Profil
          <span class="w-8 h-px bg-zinc-700" />
        </p>

        <InstagramMockup
          :slices="slices"
          :active-tab="activeTab"
        />

        <!-- Row/grid info below mockup -->
        <div v-if="hasSlices" class="mt-5 flex items-center gap-3">
          <div
            v-for="i in rowCount"
            :key="i"
            class="flex items-center gap-1"
          >
            <div
              v-for="j in 3"
              :key="j"
              class="w-2 h-2 rounded-sm"
              :class="i <= rowCount ? 'bg-violet-500/60' : 'bg-zinc-800'"
            />
          </div>
          <span class="text-zinc-600 text-xs ml-1">{{ rowCount }} baris × 3 kolom</span>
        </div>
      </div>

      <!-- ─── RIGHT: Control Panel ─── -->
      <aside class="w-72 flex-shrink-0 p-5 border-l border-zinc-800/60 overflow-y-auto">
        <ControlPanel
          :slices="slices"
          :slice-count="slices.length"
          :row-count="rowCount"
          :has-slices="hasSlices"
          :is-slicing="isSlicing"
          :publish-status="publishStatus"
          :publish-error="publishError"
          :caption="caption"
          @reslice="reslice"
          @clear-cache="clearCache"
          @caption-change="(v: string) => (caption = v)"
        />
      </aside>
    </main>

    <!-- ── BOTTOM STATUS BAR ── -->
    <footer class="flex-shrink-0 border-t border-zinc-800/60 px-6 py-2 flex items-center justify-between gap-4">
      <div class="flex items-center gap-4 text-[11px] text-zinc-600 flex-shrink-0">
        <span>Vue 3 + Vite</span>
        <span>•</span>
        <span>TailwindCSS v4</span>
        <span>•</span>
        <span>GSAP {{ gsapVersion }}</span>
        <span>•</span>
        <span class="text-zinc-700">Output: JPG 150 DPI</span>
      </div>
      <!-- Resolusi warning -->
      <div
        v-if="resolutionWarning"
        class="flex items-center gap-1.5 text-amber-400 text-[11px] truncate"
      >
        <svg class="w-3 h-3 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <span>{{ resolutionWarning }}</span>
      </div>
      <div v-else-if="sliceError" class="text-red-400 text-xs">
        ⚠️ {{ sliceError }}
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { gsap } from 'gsap'
import { useGridStore } from '@/composables/useGridStore'
import UploadZone from '@/components/UploadZone.vue'
import InstagramMockup from '@/components/InstagramMockup.vue'
import ControlPanel from '@/components/ControlPanel.vue'
import TabSwitch from '@/components/TabSwitch.vue'

const gsapVersion = gsap.version
const orb1Ref = ref<HTMLElement | null>(null)
const orb2Ref = ref<HTMLElement | null>(null)
const orb3Ref = ref<HTMLElement | null>(null)

onMounted(() => {
  if (orb1Ref.value) {
    gsap.to(orb1Ref.value, {
      x: 80,
      y: 60,
      scale: 1.2,
      duration: 8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    })
  }
  if (orb2Ref.value) {
    gsap.to(orb2Ref.value, {
      scale: 1.3,
      opacity: 0.6,
      duration: 6,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    })
  }
  if (orb3Ref.value) {
    gsap.to(orb3Ref.value, {
      x: -90,
      y: -70,
      scale: 1.15,
      duration: 10,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    })
  }
})

const {
  uploadedFile,
  previewUrl,
  activeTab,
  publishStatus,
  publishError,
  caption,
  slices,
  isSlicing,
  sliceError,
  resolutionWarning,
  hasSlices,
  rowCount,
  handleFileSelect,
  reslice,
  clearCache,
  setTab,
} = useGridStore()


function clearAll() {
  uploadedFile.value = null
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = null
  }
}
</script>
