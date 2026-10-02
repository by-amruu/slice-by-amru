<template>
  <!-- Phone frame outer shell -->
  <div class="relative flex-shrink-0" style="width: 340px">
    <!-- Outer phone shell -->
    <div
      class="relative rounded-[3rem] bg-white brutal-border brutal-shadow overflow-hidden"
      style="padding: 12px"
    >
      <!-- Screen -->
      <div
        class="rounded-[2.2rem] overflow-hidden bg-[#F4F4F0] relative brutal-border bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IiNjY2MiLz48L3N2Zz4=')] [background-size:10px_10px]"
        style="height: 660px;"
      >
        <!-- Status bar -->
        <div class="flex items-center justify-between px-6 py-2.5 bg-[#FFC72C] brutal-border-b sticky top-0 z-20">
          <span class="text-black text-xs font-black">9:41</span>
          <div class="w-20 h-5 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-0 rounded-t-none" />
          <div class="flex items-center gap-1">
            <div class="flex gap-0.5 items-end h-3">
              <div v-for="i in 4" :key="i" class="w-1 bg-black" :style="`height: ${i * 25}%`" />
            </div>
            <svg class="w-3 h-3 text-black" viewBox="0 0 24 24" fill="currentColor"><path d="M1 6.06C7.69.38 16.31.38 23 6.06l-2 2.3C15.7 3.08 8.3 3.08 3 8.36L1 6.06zM5 10.1c3.86-3.31 9.14-3.31 13 0l-2 2.3c-2.75-2.36-6.25-2.36-9 0L5 10.1zm4 4.04c1.93-1.65 4.07-1.65 6 0l-3 3.46-3-3.46z"/></svg>
            <svg class="w-4 h-4 text-black" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 10v4c0 1.1-.9 2-2 2v-8c1.1 0 2 .9 2 2z"/></svg>
          </div>
        </div>

        <!-- Instagram header -->
        <div class="flex items-center justify-between px-4 py-2 border-b-4 border-black bg-white sticky top-[34px] z-10">
          <button class="p-1">
            <svg class="w-5 h-5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <span class="text-black font-black text-sm uppercase tracking-tight">{{ username }}</span>
          <div class="flex gap-1">
            <svg class="w-5 h-5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/></svg>
          </div>
        </div>

        <!-- Scrollable content -->
        <div ref="scrollableRef" class="overflow-y-auto" style="height: calc(660px - 78px)">

          <!-- Profile info section -->
          <div class="px-4 pt-4 pb-3 bg-white">
            <div class="flex items-center gap-4">
              <!-- Avatar -->
              <div class="relative flex-shrink-0">
                <div class="w-16 h-16 bg-[#FF90E8] brutal-border flex items-center justify-center brutal-shadow-sm transform -rotate-3">
                  <svg class="w-8 h-8 text-black" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
                </div>
              </div>
              <!-- Stats -->
              <div class="flex-1">
                <div class="grid grid-cols-3 gap-1">
                  <div v-for="stat in profileStats" :key="stat.label" class="flex flex-col items-center">
                    <span class="text-black font-black text-sm">{{ stat.value }}</span>
                    <span class="text-gray-600 font-bold text-[9px] uppercase tracking-wider">{{ stat.label }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Bio -->
            <div class="mt-4">
              <p class="text-black text-xs font-black uppercase">{{ displayName }}</p>
              <p class="text-black font-bold text-xs leading-relaxed mt-1 whitespace-pre-line">{{ bio }}</p>
              <p class="text-[#38DBFF] font-black text-xs mt-1 bg-black inline-block px-1">link.bio/{{ username }}</p>
            </div>

            <!-- Action buttons -->
            <div class="flex gap-2 mt-4">
              <button class="flex-1 bg-[#38DBFF] brutal-border text-black text-xs font-black py-1.5 uppercase brutal-shadow-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none">Ikuti</button>
              <button class="flex-1 bg-[#FFC72C] brutal-border text-black text-xs font-black py-1.5 uppercase brutal-shadow-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none">Pesan</button>
              <button class="bg-[#FF90E8] brutal-border text-black py-1.5 px-2 brutal-shadow-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
            </div>
          </div>

          <!-- Story Highlights -->
          <div class="px-4 py-3 flex gap-4 overflow-x-auto no-scrollbar bg-white border-b-4 border-black">
            <div v-for="h in highlights" :key="h.label" class="flex flex-col items-center gap-1 flex-shrink-0">
              <div class="w-12 h-12 brutal-border bg-white flex items-center justify-center text-xl brutal-shadow-sm hover:rotate-6 transition-transform">
                {{ h.emoji }}
              </div>
              <span class="text-black font-black text-[9px] uppercase">{{ h.label }}</span>
            </div>
          </div>

          <!-- Tab selector (Feed / Reels / Tagged) -->
          <div class="flex bg-white border-b-4 border-black sticky top-[44px] z-10">
            <button
              v-for="t in ['feed', 'reels', 'tagged']"
              :key="t"
              class="flex-1 py-3 flex items-center justify-center transition-colors border-r-4 border-black last:border-r-0"
              :class="t === 'feed'
                ? 'bg-black text-white'
                : 'bg-white text-black'"
            >
              <component :is="tabIconMap[t]" class="w-5 h-5" />
            </button>
          </div>

          <!-- GRID SECTION -->
          <div
            ref="gridRef"
            class="w-full bg-white"
          >
            <template v-if="slices.length > 0">
              <!-- Mode Slicer Slide Feeds: Carousel horizontal swipeable feeds -->
              <div 
                v-if="slicerMode === 'slide'" 
                class="flex overflow-x-auto gap-4 p-4 no-scrollbar scroll-smooth bg-[#F4F4F0]"
                style="scroll-snap-type: x mandatory;"
              >
                <div
                  v-for="(slice, idx) in slices"
                  :key="slice.id"
                  ref="cellRefs"
                  class="flex-shrink-0 relative overflow-hidden bg-white brutal-border brutal-shadow"
                  style="width: 85%; aspect-ratio: 3/4; scroll-snap-align: center;"
                >
                  <img :src="slice.dataUrl" class="w-full h-full object-cover" alt="" />
                  <!-- Slide indicator badge (1/N) -->
                  <div class="absolute top-2 right-2 px-2 py-1 bg-black text-[#38DBFF] border-2 border-black text-[10px] font-black transform rotate-3">
                    {{ idx + 1 }} / {{ slices.length }}
                  </div>
                </div>
              </div>

              <!-- Mode Image Splitting: Grid 3 Kolom Paten Feed Instagram -->
              <div
                v-else
                class="grid grid-cols-3 gap-1 bg-black p-1"
              >
                <div
                  v-for="slice in displaySlices"
                  :key="slice.id"
                  ref="cellRefs"
                  class="overflow-hidden bg-white border-2 border-black relative group"
                  :style="cellStyle"
                >
                  <img :src="slice.dataUrl" class="w-full h-full object-cover transition-transform group-hover:scale-105" alt="" />
                </div>
              </div>
            </template>

            <template v-else>
              <!-- Placeholder skeleton cells -->
              <div
                class="grid grid-cols-3 gap-1 bg-black p-1"
              >
                <div
                  v-for="i in 9"
                  :key="i"
                  class="bg-white border-2 border-black flex items-center justify-center relative overflow-hidden"
                  :style="cellStyle"
                >
                  <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IiNlNWU1ZTUiLz48L3N2Zz4=')] [background-size:10px_10px]" />
                </div>
              </div>
            </template>
          </div>

        </div>
      </div>

      <!-- Home indicator -->
      <div class="flex justify-center pt-2">
        <div class="w-24 h-1.5 bg-black rounded-full" />
      </div>
    </div>

    <!-- Phone side buttons -->
    <div class="absolute -right-[14px] top-24 w-3 h-14 bg-black rounded-r-lg border-y-2 border-r-2 border-black z-[-1]" />
    <div class="absolute -left-[14px] top-20 w-3 h-8 bg-black rounded-l-lg border-y-2 border-l-2 border-black z-[-1]" />
    <div class="absolute -left-[14px] top-32 w-3 h-8 bg-black rounded-l-lg border-y-2 border-l-2 border-black z-[-1]" />
    <div class="absolute -left-[14px] top-44 w-3 h-14 bg-black rounded-l-lg border-y-2 border-l-2 border-black z-[-1]" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { gsap } from 'gsap'
import type { GridSlice, PreviewTab, SlicerMode } from '@/types'

const props = defineProps<{
  slices: GridSlice[]
  activeTab: PreviewTab
  slicerMode: SlicerMode
}>()

const gridRef = ref<HTMLElement | null>(null)
const cellRefs = ref<HTMLElement[]>([])
const scrollableRef = ref<HTMLElement | null>(null)

// Profile data (dummy)
const username = 'yourhandle'
const displayName = 'Your Brand ✨'
const bio = '📸 Content Creator & Visual Designer\n🎨 Turning ideas into pixels'
const profileStats = [
  { label: 'postingan', value: '142' },
  { label: 'pengikut', value: '12.8K' },
  { label: 'mengikuti', value: '389' },
]
const highlights = [
  { emoji: '🔥', label: 'Story' },
  { emoji: '👾', label: 'Design' },
  { emoji: '⚡', label: 'Travel' },
  { emoji: '🌭', label: 'Food' },
]

// Tab icons (inline SVG components)
const tabIconMap: Record<string, object> = {
  feed: {
    template: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/></svg>`
  },
  reels: {
    template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="12" r="3"/></svg>`
  },
  tagged: {
    template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`
  }
}

// Batasi jumlah cell yang ditampilkan (max 18 = 6 baris)
const displaySlices = computed(() => props.slices.slice(0, 18))

// Output slicer 1080×1440px → rasio W:H = 1080/1440 = 3/4 (bukan 4/5!)
const cellStyle = { aspectRatio: '3/4' }

// GSAP animation saat tab berubah (Neo-Brutalism snappy style)
watch(() => props.activeTab, async () => {
  if (!gridRef.value) return
  await nextTick()

  // Snap out
  await gsap.to(gridRef.value, {
    opacity: 0,
    x: -20,
    duration: 0.15,
    ease: 'power4.in'
  })

  // Snap in
  gsap.fromTo(gridRef.value, 
    { x: 20, opacity: 0 },
    {
      opacity: 1,
      x: 0,
      duration: 0.3,
      ease: 'back.out(2)'
    }
  )

  // Stagger cells with brutalist bounce
  if (cellRefs.value.length) {
    gsap.fromTo(cellRefs.value,
      { scale: 0.8, opacity: 0, rotation: () => Math.random() * 10 - 5 },
      { scale: 1, opacity: 1, rotation: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(1.5)', delay: 0.1 }
    )
  }
})

// GSAP stagger saat slices baru masuk
watch(() => props.slices, async (newSlices) => {
  if (!newSlices.length) return
  await nextTick()
  if (cellRefs.value.length) {
    gsap.fromTo(
      cellRefs.value,
      { scale: 0.8, opacity: 0, y: 20 },
      { scale: 1, opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(1.5)' }
    )
  }
}, { deep: false })
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.brutal-border-b { border-bottom: 4px solid #000; }
</style>
