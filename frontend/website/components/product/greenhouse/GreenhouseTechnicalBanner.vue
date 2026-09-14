<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    bannerBg?: string
    bannerText?: string
  }>(),
  {
    bannerBg: '/assets/img/banner-tek.png',
    bannerText:
      'Dengan spring clip, Anda bisa memasang plastik UV dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.'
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
    <!-- Dark gradient overlay for text readability -->
    <div class="absolute inset-0 bg-black/50 sm:bg-black/40 backdrop-blur-[0.5px]"></div>

    <div class="relative z-10 w-full max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-12 py-12 flex flex-col items-start justify-center gap-6">
      <!-- Tagline / Statement -->
      <div class="max-w-2xl text-left space-y-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-normal text-white leading-relaxed tracking-tight drop-shadow-md">
          Dengan spring clip, Anda bisa memasang <br class="hidden sm:inline" />
          plastik UV dengan <b class="font-bold text-white">rapi dan kuat,</b> <br class="hidden sm:inline" />
          dengan metode penjepitan presisi.
        </h2>
      </div>

      <!-- Action Button: Open Lightbox Gambar Teknis -->
      <div>
        <button
          type="button"
          @click="$emit('open-technical-drawing')"
          class="inline-flex items-center gap-2.5 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-[#696969] bg-white hover:bg-slate-50 active:bg-slate-100 shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/40"
          aria-label="Buka Gambar Teknis Spring Clip"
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
