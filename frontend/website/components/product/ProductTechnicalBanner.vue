<script setup lang="ts">
import { FileImage, Maximize2 } from 'lucide-vue-next'

defineProps<{
  bannerText: string
}>()

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <section
    class="relative w-full py-12 sm:py-16 md:py-20 bg-cover bg-center overflow-hidden border-y border-slate-200/80"
    style="background-image: url('/assets/img/Group-48096920-1.jpg'); background-color: #1e293b;"
  >
    <!-- Dark overlay for high contrast and readability -->
    <div class="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px]"></div>

    <div class="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-8">
      <!-- Tagline Text -->
      <div class="max-w-3xl text-center md:text-left space-y-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-snug tracking-tight">
          Dibuat dari material berkualitas tinggi dengan finishing premium,
          <span class="text-red-500 font-extrabold">KENCANA</span> Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan
          <span class="text-red-400 font-extrabold underline decoration-red-500/50 underline-offset-4">kesan modern</span>
        </h2>
      </div>

      <!-- Action Button: Open Lightbox Gambar Teknis -->
      <div class="shrink-0">
        <button
          type="button"
          @click="$emit('open-technical-drawing')"
          class="inline-flex items-center gap-3 px-6 py-3.5 sm:px-8 sm:py-4 rounded-xl font-bold text-sm sm:text-base text-white bg-red-600 hover:bg-red-700 active:bg-red-800 shadow-lg shadow-red-600/30 hover:shadow-red-600/50 transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-red-500/30"
          aria-label="Buka Gambar Teknis Spek Ceiling 3D"
        >
          <FileImage :size="20" class="text-white" />
          <span>Gambar Teknis</span>
          <Maximize2 :size="16" class="text-white/80" />
        </button>
      </div>
    </div>
  </section>
</template>

