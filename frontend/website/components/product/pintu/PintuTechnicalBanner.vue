<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    bannerBg: string
    bannerText?: string
    highlightText?: string
  }>(),
  {
    bannerText: 'Pintu Baja Ringan Kuat, Presisi dan Tahan Rayap untuk',
    highlightText: 'Estetika Bangunan Modern.'
  }
)

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <section
    class="relative w-full min-h-[300px] sm:min-h-[380px] md:min-h-[460px] lg:min-h-[520px] bg-cover bg-center flex items-center overflow-hidden border-y border-slate-200"
    :style="{ backgroundImage: `url('${bannerBg}')`, backgroundColor: '#1e293b' }"
  >
    <!-- Subtle gradient overlay for readability -->
    <div class="absolute inset-0 bg-black/45 sm:bg-black/35 backdrop-blur-[0.5px]"></div>

    <div class="relative z-10 w-full max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 flex flex-col items-start justify-center gap-6">
      <!-- Tagline / Banner Text -->
      <div class="max-w-2xl text-left space-y-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-normal text-white leading-relaxed tracking-tight drop-shadow-md">
          {{ bannerText }} <br class="hidden sm:inline" />
          <b class="font-bold text-white">{{ highlightText }}</b>
        </h2>
      </div>
    </div>
  </section>
</template>

