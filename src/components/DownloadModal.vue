<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
      >
        <!-- Modal Card -->
        <div
          ref="cardRef"
          class="relative w-full max-w-md bg-[#F4F4F0] border-4 border-black p-8 brutal-shadow text-center flex flex-col items-center gap-6"
        >
          <!-- Background Retro Shapes -->
          <div class="absolute -top-10 -left-10 w-32 h-32 bg-[#FF90E8] border-4 border-black rounded-full" />
          <div class="absolute -bottom-10 -right-10 w-32 h-32 bg-[#FFC72C] border-4 border-black" />

          <!-- Icon & Animated Graphic -->
          <div class="relative w-24 h-24 flex items-center justify-center z-10">
            <!-- Pulsing outer ring -->
            <div
              ref="ringRef"
              class="absolute inset-0 border-4 border-dashed border-black rounded-full"
            />
            <!-- Inner box -->
            <div
              ref="iconBoxRef"
              class="w-16 h-16 bg-[#38DBFF] border-4 border-black flex items-center justify-center brutal-shadow-sm z-10"
            >
              <svg
                ref="arrowRef"
                class="w-8 h-8 text-black"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="square"
                stroke-linejoin="miter"
              >
                <path d="M21 15v4H3v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </div>
          </div>

          <!-- Title & Subtitle -->
          <div class="space-y-2 z-10">
            <h3 class="text-xl font-black text-black tracking-tight uppercase bg-white border-2 border-black inline-block px-3 py-1 transform -rotate-1">Mengemas Slices...</h3>
            <p class="text-sm text-black font-bold uppercase mt-2">
              Menyiapkan potongan ZIP kualitas tinggi
            </p>
          </div>

          <!-- Progress Bar & Percentage -->
          <div class="w-full space-y-2 z-10">
            <div class="flex justify-between items-center text-sm font-black px-1 uppercase">
              <span class="text-black bg-[#FF90E8] px-2 py-0.5 border-2 border-black">Progres</span>
              <span class="text-white bg-black px-2 py-0.5 border-2 border-black">{{ progress }}%</span>
            </div>
            <div class="w-full h-6 bg-white border-4 border-black p-0.5 relative brutal-shadow-sm overflow-hidden">
              <div
                class="h-full bg-[#00E676] border-r-4 border-black transition-all duration-300 relative overflow-hidden"
                :style="{ width: progress + '%' }"
              >
                <!-- Stripes inside progress bar -->
                <div class="absolute inset-0 opacity-20" style="background-image: repeating-linear-gradient(45deg, transparent, transparent 10px, #000 10px, #000 20px);"></div>
              </div>
            </div>
          </div>

          <!-- Floating Micro Badges -->
          <div class="flex items-center gap-2 text-[11px] font-black uppercase text-black z-10 mt-2">
            <span class="px-2 py-1 bg-white border-2 border-black">⚡ Kompresi Max</span>
            <span class="px-2 py-1 bg-white border-2 border-black">🛡️ Kualitas Ori</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { gsap } from 'gsap'

const props = defineProps<{
  show: boolean
  progress: number
}>()

const cardRef = ref<HTMLElement | null>(null)
const ringRef = ref<HTMLElement | null>(null)
const iconBoxRef = ref<HTMLElement | null>(null)
const arrowRef = ref<HTMLElement | null>(null)

let ringTween: gsap.core.Tween | null = null
let arrowTween: gsap.core.Tween | null = null

watch(
  () => props.show,
  async (newVal) => {
    if (newVal) {
      await nextTick()
      if (cardRef.value) {
        gsap.fromTo(
          cardRef.value,
          { scale: 0.9, opacity: 0, y: 50, rotation: -2 },
          { scale: 1, opacity: 1, y: 0, rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.7)' }
        )
      }

      if (ringRef.value) {
        ringTween = gsap.to(ringRef.value, {
          rotation: 360,
          duration: 4,
          repeat: -1,
          ease: 'steps(12)',
        })
      }

      if (arrowRef.value) {
        arrowTween = gsap.to(arrowRef.value, {
          y: 6,
          duration: 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'power2.inOut',
        })
      }
    } else {
      if (ringTween) ringTween.kill()
      if (arrowTween) arrowTween.kill()
    }
  }
)
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
