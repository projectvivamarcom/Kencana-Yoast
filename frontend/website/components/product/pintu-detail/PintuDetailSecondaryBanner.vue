<script setup lang="ts">
import { FileText } from 'lucide-vue-next'

defineProps<{
  bannerBgImage: string
  tagline: string
  buttonText?: string
}>()

const emit = defineEmits<{
  (e: 'openTechnicalDrawing'): void
}>()
</script>

<template>
  <section class="relative w-full overflow-hidden bg-slate-900 py-12 md:py-16 text-white">
    <!-- Scaled Graphic Background -->
    <div
      class="absolute inset-0 bg-cover bg-center opacity-85"
      :style="{ backgroundImage: `url(${bannerBgImage})` }"
      aria-hidden="true"
    />
    <div class="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/80" />

    <div data-reveal="fade-up" class="relative z-10 max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
      <div class="max-w-2xl text-center md:text-left">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-snug drop-shadow-md">
          {{ tagline }}
        </h2>
      </div>

      <div class="shrink-0">
        <button
          type="button"
          @click="emit('openTechnicalDrawing')"
          class="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#E31E24] hover:bg-[#c4151a] text-white font-bold text-sm sm:text-base tracking-tight shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer focus:outline-none"
        >
          <FileText class="w-5 h-5 text-white/90 group-hover:scale-110 transition-transform" />
          <span>{{ buttonText || 'Lihat Gambar Teknis' }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
