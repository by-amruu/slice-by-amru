<template>
  <!-- Phone frame outer shell -->
  <div class="relative flex-shrink-0" style="width: 340px">
    <!-- Outer phone shell -->
    <div
      class="relative rounded-[3rem] bg-zinc-900 shadow-[0_0_0_2px_#3f3f46,0_25px_80px_rgba(0,0,0,0.8),0_0_60px_rgba(139,92,246,0.15)] overflow-hidden"
      style="padding: 10px"
    >
      <!-- Screen -->
      <div
        class="rounded-[2.5rem] overflow-hidden bg-black relative"
        style="height: 680px;"
      >
        <!-- Status bar -->
        <div class="flex items-center justify-between px-6 py-2.5 bg-black sticky top-0 z-10">
          <span class="text-white text-xs font-semibold">9:41</span>
          <div class="w-24 h-5 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-0" />
          <div class="flex items-center gap-1">
            <div class="flex gap-0.5 items-end h-3">
              <div v-for="i in 4" :key="i" class="w-0.5 bg-white rounded-full" :style="`height: ${i * 25}%`" />
            </div>
            <svg class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M1 6.06C7.69.38 16.31.38 23 6.06l-2 2.3C15.7 3.08 8.3 3.08 3 8.36L1 6.06zM5 10.1c3.86-3.31 9.14-3.31 13 0l-2 2.3c-2.75-2.36-6.25-2.36-9 0L5 10.1zm4 4.04c1.93-1.65 4.07-1.65 6 0l-3 3.46-3-3.46z"/></svg>
            <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 10v4c0 1.1-.9 2-2 2v-8c1.1 0 2 .9 2 2z"/></svg>
          </div>
        </div>

        <!-- Instagram header -->
        <div class="flex items-center justify-between px-4 py-2 border-b border-zinc-900">
          <button class="p-1">
            <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <span class="text-white font-semibold text-sm">{{ username }}</span>
          <div class="flex gap-2">
            <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
          </div>
        </div>

        <!-- Scrollable content -->
        <div ref="scrollableRef" class="overflow-y-auto" style="height: calc(680px - 82px)">

          <!-- Profile info section -->
          <div class="px-4 pt-4 pb-3">
            <div class="flex items-center gap-4">
              <!-- Avatar -->
              <div class="relative flex-shrink-0">
                <div class="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-yellow-400 via-pink-500 to-violet-600">
                  <div class="w-full h-full rounded-full bg-zinc-800 overflow-hidden flex items-center justify-center">
                    <svg class="w-9 h-9 text-zinc-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
                  </div>
                </div>
              </div>
              <!-- Stats -->
              <div class="flex-1">
                <div class="grid grid-cols-3 gap-1">
                  <div v-for="stat in profileStats" :key="stat.label" class="flex flex-col items-center">
                    <span class="text-white font-bold text-sm">{{ stat.value }}</span>
                    <span class="text-zinc-400 text-[10px]">{{ stat.label }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Bio -->
            <div class="mt-3">
              <p class="text-white text-xs font-semibold">{{ displayName }}</p>
              <p class="text-zinc-300 text-xs leading-relaxed mt-1">{{ bio }}</p>
              <p class="text-violet-400 text-xs mt-1">✨ link.bio/{{ username }}</p>
            </div>

            <!-- Action buttons -->
            <div class="flex gap-2 mt-3">
              <button class="flex-1 bg-zinc-800 hover:bg-zinc-700 transition-colors text-white text-xs font-semibold py-1.5 rounded-lg">Ikuti</button>
              <button class="flex-1 bg-zinc-800 hover:bg-zinc-700 transition-colors text-white text-xs font-semibold py-1.5 rounded-lg">Pesan</button>
              <button class="bg-zinc-800 hover:bg-zinc-700 transition-colors text-white py-1.5 px-2 rounded-lg">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
            </div>
          </div>

          <!-- Story Highlights -->
          <div class="px-4 pb-3 flex gap-3 overflow-x-auto no-scrollbar">
            <div v-for="h in highlights" :key="h.label" class="flex flex-col items-center gap-1 flex-shrink-0">
              <div class="w-12 h-12 rounded-full border-2 border-zinc-700 bg-zinc-800 flex items-center justify-center text-lg">
                {{ h.emoji }}
              </div>
              <span class="text-zinc-400 text-[9px]">{{ h.label }}</span>
            </div>
          </div>

          <!-- Tab selector (Feed / Reels / Tagged) -->
          <div class="flex border-t border-zinc-800">
            <button
              v-for="t in ['feed', 'reels', 'tagged']"
              :key="t"
              class="flex-1 py-2.5 flex items-center justify-center border-b-2 transition-colors"
              :class="t === 'feed'
                ? 'border-white text-white'
                : 'border-transparent text-zinc-600'"
            >
              <component :is="tabIconMap[t]" class="w-4 h-4" />
            </button>
          </div>

          <!-- GRID SECTION -->
          <div
            ref="gridRef"
            class="grid grid-cols-3 gap-0.5"
          >
            <template v-if="activeTab === 'reels'">
              <!-- Reels layout: full width first cell + 2 smaller -->
              <template v-if="slices.length > 0">
                <div
                  v-for="(slice, i) in displaySlices"
                  :key="slice.id"
                  class="relative overflow-hidden bg-zinc-900"
                  :class="i === 0 ? 'col-span-2 row-span-2' : ''"
                  style="aspect-ratio: 9/16"
                >
                  <img :src="slice.dataUrl" class="w-full h-full object-cover" alt="" />
                  <!-- Reels play icon overlay -->
                  <div class="absolute bottom-1 left-1">
                    <svg class="w-3 h-3 text-white drop-shadow-md" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  </div>
                </div>
              </template>
              <template v-else>
                <div
                  v-for="i in 9"
                  :key="i"
                  class="bg-zinc-900 relative"
                  :class="i === 1 ? 'col-span-2 row-span-2' : ''"
                  style="aspect-ratio: 9/16"
                >
                  <div class="absolute bottom-1 left-1">
                    <svg class="w-3 h-3 text-zinc-700" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  </div>
                </div>
              </template>
            </template>

            <template v-else>
              <!-- Feed layout: normal 3-col grid -->
              <template v-if="slices.length > 0">
                <div
                  v-for="slice in displaySlices"
                  :key="slice.id"
                  ref="cellRefs"
                  class="overflow-hidden bg-zinc-900"
                  :style="cellStyle"
                >
                  <img :src="slice.dataUrl" class="w-full h-full object-cover" alt="" />
                </div>
              </template>
              <template v-else>
                <!-- Placeholder skeleton cells -->
                <div
                  v-for="i in 9"
                  :key="i"
                  class="bg-zinc-900 animate-pulse"
                  :style="cellStyle"
                />
              </template>
            </template>
          </div>

        </div>
      </div>

      <!-- Home indicator -->
      <div class="flex justify-center pt-2">
        <div class="w-24 h-1 bg-zinc-600 rounded-full" />
      </div>
    </div>

    <!-- Phone side buttons -->
    <div class="absolute -right-1.5 top-24 w-1 h-14 bg-zinc-700 rounded-r-full" />
    <div class="absolute -left-1.5 top-20 w-1 h-8 bg-zinc-700 rounded-l-full" />
    <div class="absolute -left-1.5 top-32 w-1 h-8 bg-zinc-700 rounded-l-full" />
    <div class="absolute -left-1.5 top-44 w-1 h-14 bg-zinc-700 rounded-l-full" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { gsap } from 'gsap'
import type { GridSlice, PreviewTab } from '@/types'

const props = defineProps<{
  slices: GridSlice[]
  activeTab: PreviewTab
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
  { emoji: '🌟', label: 'Story' },
  { emoji: '🎨', label: 'Design' },
  { emoji: '✈️', label: 'Travel' },
  { emoji: '🍜', label: 'Food' },
]

// Tab icons (inline SVG components)
const tabIconMap: Record<string, object> = {
  feed: {
    template: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/></svg>`
  },
  reels: {
    template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="12" r="3"/></svg>`
  },
  tagged: {
    template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`
  }
}

// Batasi jumlah cell yang ditampilkan (max 18 = 6 baris)
const displaySlices = computed(() => props.slices.slice(0, 18))

// Output slicer 1080×1440px → rasio W:H = 1080/1440 = 3/4 (bukan 4/5!)
// '4/5' = 0.80 → container lebih lebar dari gambar → object-cover crop atas/bawah
// '3/4' = 0.75 → tepat sesuai rasio output → preview akurat
const cellStyle = { aspectRatio: '3/4' }

// GSAP animation saat tab berubah
watch(() => props.activeTab, async () => {
  if (!gridRef.value) return
  await nextTick()

  // Fade out
  await gsap.to(gridRef.value, {
    opacity: 0,
    y: 10,
    duration: 0.2,
    ease: 'power2.in'
  })

  // Fade in dengan scale effect
  gsap.to(gridRef.value, {
    opacity: 1,
    y: 0,
    duration: 0.35,
    ease: 'power3.out'
  })

  // Stagger cells
  if (cellRefs.value.length) {
    gsap.fromTo(cellRefs.value,
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.4, stagger: 0.03, ease: 'back.out(1.4)', delay: 0.1 }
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
      { scale: 0.85, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'back.out(1.5)' }
    )
  }
}, { deep: false })
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
