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

      <!-- Action Button: Open Lightbox Gambar Teknis -->
      <div>
        <button
          type="button"
          @click="$emit('open-technical-drawing')"
          class="inline-flex items-center gap-2.5 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-[#696969] bg-white hover:bg-slate-50 active:bg-slate-100 shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/40"
          aria-label="Buka Gambar Teknis Pintu"
        >
          <span>Gambar Teknis</span>
          <div class="flex items-center text-[#696969]">
            <ChevronRight :size="16" class="-mr-1.5 stroke-[2.5]" />
            <ChevronRight :size="16" class="stroke-[2.5]" />
          </div>
        </button>
      </div>
    </div>
  </section>
</template>

