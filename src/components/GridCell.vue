<template>
  <div
    class="overflow-hidden bg-black"
    :style="containerStyle"
  >
    <img
      v-if="imageUrl"
      :src="imageUrl"
      :alt="`Grid cell ${index + 1}`"
      class="w-full h-full object-cover"
    />
    <div
      v-else
      class="w-full h-full bg-zinc-800 flex items-center justify-center"
    >
      <span class="text-zinc-600 text-xs">{{ index + 1 }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { CropRatio } from '@/types'

const props = defineProps<{
  imageUrl?: string
  index: number
  cropRatio: CropRatio
  isReels?: boolean
}>()

const containerStyle = computed(() => {
  if (props.isReels) {
    return { aspectRatio: '9/16' }
  }
  if (props.cropRatio === '4:5') {
    return { aspectRatio: '4/5' }
  }
  return { aspectRatio: '1/1' }
})
</script>
