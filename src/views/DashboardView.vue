<template>
  <div class="min-h-screen bg-[#F4F4F0] text-black flex flex-col overflow-visible lg:overflow-hidden font-inter relative z-0 selection:bg-[#FF90E8] selection:text-black">

    <!-- ── GSAP Animated Ambient Background Shapes ── -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden z-[-1]">
      <div ref="shape1Ref" class="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-[#FF90E8] brutal-border brutal-shadow" />
      <div ref="shape2Ref" class="absolute top-[40%] left-[60%] -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#FFC72C] brutal-border brutal-shadow rotate-12" />
      <div ref="shape3Ref" class="absolute -bottom-16 -right-16 w-72 h-72 bg-[#38DBFF] brutal-border brutal-shadow rounded-bl-[60px]" />
      <div ref="shape4Ref" class="absolute top-[20%] right-[10%] w-24 h-24 bg-[#FF6B6B] brutal-border brutal-shadow rotate-45" />
    </div>

    <!-- ── TOP NAVBAR ── -->
    <header class="relative z-20 flex-shrink-0 flex flex-wrap items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b-4 border-black bg-white sticky top-0 gap-2 brutal-shadow-sm">
      <div class="flex items-center gap-3">
        <!-- Logo mark -->
        <div ref="logoRef" class="w-10 h-10 bg-black flex items-center justify-center brutal-border shadow-[4px_4px_0px_0px_#FF90E8]">
          <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.5" fill="white" stroke="none"/></svg>
        </div>
        <div>
          <h1 class="text-base font-black text-black leading-none uppercase tracking-tight">Slice by Amru</h1>
          <p class="text-[11px] font-bold text-gray-600 mt-1 uppercase tracking-wider">Instagram Grid Slicer!</p>
        </div>
      </div>

      <!-- Tab Switch center -->
      <TabSwitch :active-tab="activeTab" @tab-change="setTab" />

      <!-- Right side actions -->
      <div class="flex items-center gap-2">
        <div class="px-4 py-2 bg-white brutal-border brutal-shadow-sm text-black font-bold text-xs flex items-center gap-2 uppercase">
          <div class="w-2.5 h-2.5 bg-[#00E5FF] brutal-border animate-bounce" />
          <span>{{ hasSlices ? `${slices.length} potongan` : 'Belum ada gambar' }}</span>
        </div>
      </div>
    </header>

    <!-- ── MAIN RESPONSIVE LAYOUT ── -->
    <main class="flex-1 flex flex-col lg:flex-row gap-0 lg:overflow-hidden max-w-[1920px] mx-auto w-full z-10 bg-white/80 backdrop-blur-md lg:backdrop-blur-none lg:bg-transparent">

      <!-- ─── LEFT: Upload Zone ─── -->
      <aside class="w-full lg:w-[340px] xl:w-[380px] flex-shrink-0 p-4 sm:p-5 border-b-4 lg:border-b-0 lg:border-r-4 border-black bg-white flex flex-col gap-4 lg:overflow-y-auto">
        <div class="mb-2 bg-[#FFC72C] p-3 brutal-border brutal-shadow-sm">
          <h2 class="text-black font-black text-base uppercase">Upload Gambar</h2>
          <p class="text-black font-semibold text-xs mt-1">Upload desain banner atau postinganmu</p>
        </div>
        <UploadZone
          class="flex-1 min-h-[220px] sm:min-h-[280px]"
          :preview-url="previewUrl"
          :uploaded-file="uploadedFile"
          :is-slicing="isSlicing"
          @file-selected="handleFileSelect"
          @clear="clearAll"
        />
        <!-- Tips -->
        <div class="bg-white border-4 border-black brutal-shadow-sm p-4 space-y-3">
          <p class="text-black text-sm font-black flex items-center gap-2 uppercase bg-[#FF90E8] p-2 brutal-border inline-flex">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Petunjuk Singkat
          </p>
          <ul class="text-black font-semibold text-[12px] space-y-2">
            <li v-if="slicerMode === 'split'" class="flex gap-2">
              <span class="text-xl leading-none">👉</span>
              <span><span class="bg-[#FF90E8] px-1 brutal-border">Grid Profil</span>: Cocok buat feed profil puzzle 3 kolom yang nyambung ke bawah.</span>
            </li>
            <li v-else class="flex gap-2">
              <span class="text-xl leading-none">👉</span>
              <span><span class="bg-[#38DBFF] px-1 brutal-border">Slide Carousel</span>: Cocok buat postingan slide memanjang yang bisa digeser samping.</span>
            </li>
            <li class="flex gap-2"><span class="text-xl leading-none">👉</span> Potongan otomatis rapi dalam ukuran standar IG (4:5 Portrait).</li>
          </ul>
        </div>
      </aside>

      <!-- ─── CENTER: Instagram Mockup ─── -->
      <div class="relative flex-1 flex flex-col items-center justify-center py-6 sm:py-8 px-4 bg-transparent min-h-[500px] lg:overflow-y-auto">
        <!-- Floating Animated Background Pattern inside center -->
        <div class="absolute inset-0 pointer-events-none overflow-hidden opacity-10 flex items-center justify-center bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IiMwMDAiLz48L3N2Zz4=')] [background-size:20px_20px]" />

        <!-- Section label -->
        <div class="inline-flex items-center gap-2 bg-white brutal-border brutal-shadow-sm px-4 py-2 mb-6 transform -rotate-1 z-10">
          <span class="w-3 h-3 bg-[#FF6B6B] brutal-border" />
          <p class="text-black font-black text-xs sm:text-sm uppercase tracking-widest">
            Preview {{ slicerMode === 'split' ? 'Grid 3 Kolom' : 'Carousel Slide' }}
          </p>
          <span class="w-3 h-3 bg-[#FF6B6B] brutal-border" />
        </div>

        <div class="relative w-full max-w-2xl flex items-center justify-center">
          <!-- Chibi Anime Mascot 1 (Left of Mockup) -->
          <div
            ref="chibi1Ref"
            class="hidden md:flex absolute -left-4 lg:-left-12 xl:-left-16 bottom-16 z-20 flex-col items-center select-none pointer-events-none"
          >
            <div class="relative w-24 h-24 lg:w-28 lg:h-28 rounded-2xl brutal-border bg-white brutal-shadow p-1 overflow-hidden transform -rotate-6">
              <img
                src="/chibi-cutter.jpg"
                alt="Chibi Mascot"
                class="w-full h-full object-cover rounded-xl"
              />
            </div>
            <span class="mt-2 bg-[#FF90E8] text-black text-[10px] font-black px-2 py-0.5 brutal-border uppercase transform -rotate-3 brutal-shadow-sm">
              ✂️ Cut Master!
            </span>
          </div>

          <!-- Main Phone Mockup -->
          <InstagramMockup
            :slices="slices"
            :active-tab="activeTab"
            :slicer-mode="slicerMode"
            class="z-10"
          />

          <!-- Chibi Anime Mascot 2 (Right of Mockup) -->
          <div
            ref="chibi2Ref"
            class="hidden md:flex absolute -right-4 lg:-right-12 xl:-right-16 top-16 z-20 flex-col items-center select-none pointer-events-none"
          >
            <div class="relative w-24 h-24 lg:w-28 lg:h-28 rounded-2xl brutal-border bg-white brutal-shadow p-1 overflow-hidden transform rotate-6">
              <img
                src="/chibi-photographer.jpg"
                alt="Chibi Mascot"
                class="w-full h-full object-cover rounded-xl"
              />
            </div>
            <span class="mt-2 bg-[#38DBFF] text-black text-[10px] font-black px-2 py-0.5 brutal-border uppercase transform rotate-3 brutal-shadow-sm">
              📸 Ready to Snap!
            </span>
          </div>
        </div>

        <!-- Row/grid info below mockup -->
        <div v-if="hasSlices" class="mt-6 flex items-center gap-3 bg-white brutal-border brutal-shadow-sm px-4 py-2 z-10 transform rotate-1">
          <div v-if="slicerMode === 'split'" class="flex items-center gap-1">
            <div v-for="i in rowCount" :key="i" class="flex items-center gap-1">
              <div v-for="j in 3" :key="j" class="w-3 h-3 brutal-border" :class="i <= rowCount ? 'bg-[#38DBFF]' : 'bg-gray-300'" />
            </div>
          </div>
          <span class="text-black font-black text-xs uppercase">
            {{ slicerMode === 'split' ? `${rowCount} baris × 3 kolom` : `${colCount} slide feeds` }}
          </span>
        </div>
      </div>

      <!-- ─── RIGHT: Control Panel ─── -->
      <aside class="w-full lg:w-[340px] xl:w-[380px] flex-shrink-0 p-4 sm:p-5 border-t-4 lg:border-t-0 lg:border-l-4 border-black bg-white lg:overflow-y-auto">
        <ControlPanel
          :slices="slices"
          :slice-count="slices.length"
          :row-count="rowCount"
          :col-count="colCount"
          :has-slices="hasSlices"
          :is-slicing="isSlicing"
          :publish-status="publishStatus"
          :publish-error="publishError"
          :target-dpi="targetDpi"
          :target-format="targetFormat"
          :slicer-mode="slicerMode"
          @reslice="reslice"
          @clear-cache="clearCache"
          @dpi-change="setDpi"
          @format-change="setFormat"
          @mode-change="setSlicerMode"
        />
      </aside>
    </main>

    <!-- ── BOTTOM STATUS BAR ── -->
    <footer class="flex-shrink-0 border-t-4 border-black bg-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-4 z-20">
      <div class="flex flex-wrap items-center gap-3 sm:gap-4 text-[12px] font-black text-black flex-shrink-0 uppercase">
        <span class="bg-[#FFC72C] px-2 py-0.5 brutal-border">Vue 3 + Vite</span>
        <span class="bg-[#FF90E8] px-2 py-0.5 brutal-border">GSAP {{ gsapVersion }}</span>
        <span class="bg-[#38DBFF] px-2 py-0.5 brutal-border">Output: {{ targetFormat }} {{ targetDpi }} DPI</span>
      </div>
      <!-- Resolusi warning -->
      <div v-if="resolutionWarning" class="flex items-center gap-2 bg-[#FF6B6B] text-black font-bold text-[12px] px-3 py-1.5 brutal-border brutal-shadow-sm uppercase">
        <svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <span>{{ resolutionWarning }}</span>
      </div>
      <div v-else-if="sliceError" class="bg-[#FF6B6B] text-black font-bold text-xs px-3 py-1.5 brutal-border brutal-shadow-sm uppercase">
        ⚠️ {{ sliceError }}
      </div>
    </footer>

    <!-- Toast Notification Overlay (Teleport can be used, but inline is fine for SPA) -->
    <div class="fixed bottom-16 right-6 z-50 flex flex-col gap-3 pointer-events-none" id="toast-container"></div>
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
const shape1Ref = ref<HTMLElement | null>(null)
const shape2Ref = ref<HTMLElement | null>(null)
const shape3Ref = ref<HTMLElement | null>(null)
const shape4Ref = ref<HTMLElement | null>(null)
const logoRef = ref<HTMLElement | null>(null)
const chibi1Ref = ref<HTMLElement | null>(null)
const chibi2Ref = ref<HTMLElement | null>(null)

onMounted(() => {
  // Neo-Brutalism GSAP Animations (snappy, elastic, mechanical)
  if (shape1Ref.value) {
    gsap.to(shape1Ref.value, {
      x: 100, y: 50,
      rotation: 45,
      duration: 5,
      repeat: -1,
      yoyo: true,
      ease: 'power2.inOut'
    })
  }
  if (shape2Ref.value) {
    gsap.to(shape2Ref.value, {
      scale: 1.1,
      rotation: -15,
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: 'elastic.out(1, 0.5)'
    })
  }
  if (shape3Ref.value) {
    gsap.to(shape3Ref.value, {
      x: -50, y: -30,
      duration: 4,
      repeat: -1,
      yoyo: true,
      ease: 'steps(5)' // Mechanical choppy feel
    })
  }
  if (shape4Ref.value) {
    gsap.to(shape4Ref.value, {
      rotation: 360,
      duration: 10,
      repeat: -1,
      ease: 'linear'
    })
  }
  if (logoRef.value) {
    gsap.to(logoRef.value, {
      rotation: 10,
      scale: 1.1,
      duration: 1,
      repeat: -1,
      yoyo: true,
      ease: 'bounce.out'
    })
  }

  // Chibi Mascots Playful Floating Animation
  if (chibi1Ref.value) {
    gsap.to(chibi1Ref.value, {
      y: -24,
      rotation: 6,
      duration: 2.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    })
  }
  if (chibi2Ref.value) {
    gsap.to(chibi2Ref.value, {
      y: 20,
      rotation: -6,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 0.5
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
  setTab,
} = useGridStore()

// Global Toast System with GSAP
onMounted(() => {
  window.addEventListener('show-toast', (e: Event) => {
    const customEvent = e as CustomEvent
    const { message, type } = customEvent.detail
    
    const container = document.getElementById('toast-container')
    if (!container) return

    const toast = document.createElement('div')
    toast.className = `px-4 py-3 border-4 border-black font-black text-sm uppercase brutal-shadow-sm flex items-center gap-2 transform transition-transform pointer-events-auto text-black bg-white`
    
    // Neo-Brutalism colors based on type
    let bgColor = '#FFC72C'
    let icon = 'ℹ️'
    if (type === 'success') {
      bgColor = '#00E676'
      icon = '✅'
    } else if (type === 'error') {
      bgColor = '#FF6B6B'
      icon = '⚠️'
    } else if (type === 'info') {
      bgColor = '#38DBFF'
      icon = '💡'
    }
    
    toast.style.backgroundColor = bgColor
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`
    
    container.appendChild(toast)

    // GSAP Animation In
    gsap.fromTo(toast,
      { x: 100, opacity: 0, rotation: 2 },
      { x: 0, opacity: 1, rotation: 0, duration: 0.4, ease: 'back.out(1.5)' }
    )

    // GSAP Animation Out after 3 seconds
    setTimeout(() => {
      gsap.to(toast, {
        x: 100, opacity: 0, rotation: -2, duration: 0.3, ease: 'power2.in',
        onComplete: () => toast.remove()
      })
    }, 3000)
  })
})

function clearAll() {
  clearCache()
  window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Semua data telah dihapus!', type: 'success' } }))
}
</script>
