<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'

defineProps<{
  bannerText?: string
}>()

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <section
    class="relative w-full min-h-[360px] sm:min-h-[460px] lg:min-h-[580px] bg-cover bg-center flex items-end sm:items-center overflow-hidden border-y border-slate-200"
    style="background-image: url('/assets/img/Group-48096920-1.jpg'); background-color: #1e293b;"
  >
    <!-- Subtle gradient overlay for readability -->
    <div class="absolute inset-0 bg-black/25 backdrop-blur-[0.5px]"></div>

    <div class="relative z-10 w-full max-w-[1246px] mx-auto px-6 sm:px-12 py-12 sm:py-16 flex flex-col items-start justify-end gap-6">
      <!-- Tagline Text -->
      <div class="max-w-2xl text-left">
        <h2 class="text-sm sm:text-base md:text-lg font-normal text-white leading-relaxed tracking-tight drop-shadow-md">
          Dibuat dari material berkualitas tinggi dengan finishing premium,
          <span class="font-bold">KENCANA Ceiling</span> adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern
        </h2>
      </div>

      <!-- Action Button: Open Lightbox Gambar Teknis (White pill button matching Screenshot 4) -->
      <div>
        <button
          type="button"
          @click="$emit('open-technical-drawing')"
          class="inline-flex items-center gap-2.5 px-6 py-2.5 sm:px-7 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-[#696969] bg-white hover:bg-slate-50 active:bg-slate-100 shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/40"
          aria-label="Buka Gambar Teknis Spek Ceiling 3D"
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

