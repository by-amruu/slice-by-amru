<template>
  <div class="flex bg-zinc-900/50 rounded-2xl p-1 gap-1 border border-zinc-800">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      :id="`tab-${tab.id}`"
      @click="handleTabClick(tab.id)"
      class="relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 flex-1 justify-center"
      :class="activeTab === tab.id
        ? 'text-white'
        : 'text-zinc-500 hover:text-zinc-300'"
    >
      <!-- Animated background pill -->
      <span
        v-if="activeTab === tab.id"
        ref="activePill"
        class="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 opacity-90"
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
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
    <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
  </svg>`
}
const ReelsIcon = {
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <rect x="5" y="2" width="14" height="20" rx="2"/>
    <circle cx="12" cy="12" r="3"/>
    <line x1="12" y1="2" x2="12" y2="6"/>
    <line x1="12" y1="18" x2="12" y2="22"/>
    <line x1="5" y1="12" x2="8" y2="12"/>
    <line x1="16" y1="12" x2="19" y2="12"/>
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
  { id: 'reels' as PreviewTab, label: 'Reels', icon: ReelsIcon },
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
      { scaleX: 0.7, opacity: 0 },
      { scaleX: 1, opacity: 0.9, duration: 0.3, ease: 'back.out(1.7)' }
    )
  }
})
</script>
