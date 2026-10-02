<template>
  <div class="flex bg-white p-1 gap-1 border-4 border-black brutal-shadow-sm">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      :id="`tab-${tab.id}`"
      @click="handleTabClick(tab.id)"
      class="relative flex items-center gap-2 px-6 py-2 text-sm font-black transition-colors duration-100 flex-1 justify-center uppercase tracking-wide"
      :class="activeTab === tab.id
        ? 'text-black'
        : 'text-gray-500 hover:text-black'"
    >
      <!-- Animated background pill -->
      <span
        v-if="activeTab === tab.id"
        ref="activePill"
        class="absolute inset-0 bg-[#FF90E8] border-2 border-black"
      />
      <span class="relative z-10 flex items-center gap-1.5">
        <component :is="tab.icon" class="w-4 h-4" />
        {{ tab.label }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { gsap } from 'gsap'
import type { PreviewTab } from '@/types'

// Inline SVG icon components
const GridIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
  </svg>`
}

const props = defineProps<{
  activeTab: PreviewTab
}>()

const emit = defineEmits<{
  (e: 'tab-change', tab: PreviewTab): void
}>()

const tabs = [
  { id: 'feed' as PreviewTab, label: 'Feed', icon: GridIcon },
]

const activePill = ref<HTMLElement | null>(null)

function handleTabClick(tab: PreviewTab) {
  if (tab === props.activeTab) return
  emit('tab-change', tab)
}

// Animate pill saat tab berubah
watch(() => props.activeTab, async () => {
  await nextTick()
  if (activePill.value) {
    gsap.fromTo(activePill.value,
      { scaleX: 0.8, opacity: 0, x: -10 },
      { scaleX: 1, opacity: 1, x: 0, duration: 0.2, ease: 'power2.out' }
    )
  }
})
</script>
