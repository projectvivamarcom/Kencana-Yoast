<script setup lang="ts">
import { FileImage, Maximize2 } from 'lucide-vue-next'
import { ChevronRight } from 'lucide-vue-next'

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
    class="relative w-full min-h-[440px] sm:min-h-[540px] lg:min-h-[640px] bg-cover bg-center flex items-end overflow-hidden border-y border-slate-200"
    style="background-image: url('/assets/img/Group-48096920-1.jpg'); background-color: #1e293b;"
  >
    <!-- Dark overlay for high contrast and readability -->
    <div class="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px]"></div>
    <!-- Subtle gradient overlay for readability -->
    <div class="absolute inset-0 bg-black/25 backdrop-blur-[0.5px]"></div>

    <div class="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-8">
    <div class="relative z-10 max-w-[1246px] w-full mx-auto px-6 sm:px-12 py-12 sm:py-16 flex flex-col items-start justify-end gap-6">
      <!-- Tagline Text -->
      <div class="max-w-3xl text-center md:text-left space-y-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-snug tracking-tight">
      <div class="max-w-2xl text-left">
        <h2 class="text-sm sm:text-base md:text-lg font-normal text-white leading-relaxed tracking-tight drop-shadow-md">
          Dibuat dari material berkualitas tinggi dengan finishing premium,
          <span class="text-red-500 font-extrabold">KENCANA</span> Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan
          <span class="text-red-400 font-extrabold underline decoration-red-500/50 underline-offset-4">kesan modern</span>
          <span class="font-bold">KENCANA Ceiling</span> adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern
        </h2>
      </div>

      <!-- Action Button: Open Lightbox Gambar Teknis -->
      <div class="shrink-0">
      <!-- Action Button: Open Lightbox Gambar Teknis (White pill button matching Screenshot 4) -->
      <div>
        <button
          type="button"
          @click="$emit('open-technical-drawing')"
          class="inline-flex items-center gap-3 px-6 py-3.5 sm:px-8 sm:py-4 rounded-xl font-bold text-sm sm:text-base text-white bg-red-600 hover:bg-red-700 active:bg-red-800 shadow-lg shadow-red-600/30 hover:shadow-red-600/50 transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-red-500/30"
          class="inline-flex items-center gap-2.5 px-6 py-2.5 sm:px-7 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-[#696969] bg-white hover:bg-slate-50 active:bg-slate-100 shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/40"
          aria-label="Buka Gambar Teknis Spek Ceiling 3D"
        >
          <FileImage :size="20" class="text-white" />
          <span>Gambar Teknis</span>
          <Maximize2 :size="16" class="text-white/80" />
          <div class="flex items-center text-[#696969]">
            <ChevronRight :size="16" class="-mr-1.5 stroke-[2.5]" />
            <ChevronRight :size="16" class="stroke-[2.5]" />
          </div>
        </button>
      </div>
    </div>
  </section>
</template>

