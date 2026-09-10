<script setup lang="ts">
import { PlayCircle } from 'lucide-vue-next'

defineProps<{
  videoUrl: string
}>()
</script>

<template>
  <section id="Instalasi" class="w-full py-10 sm:py-16 scroll-mt-28">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6">
      
      <!-- Section Title -->
      <div class="text-center mb-8 sm:mb-12">
        <h2 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
        <h2 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] tracking-tight">
          Instalasi
        </h2>
        <div class="w-12 h-1 bg-[#E52020] mx-auto mt-2 rounded-full"></div>
        <p class="text-xs sm:text-sm text-slate-500 mt-2 max-w-xl mx-auto">
          Video panduan cara pemasangan bilah kisi Louvre KENCANA secara presisi, cepat, dan rapi.
        </p>
      </div>

      <!-- Video Player Wrapper (16:9 Aspect Ratio) -->
      <div class="bg-slate-50 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-sm flex flex-col items-center justify-center">
        <div class="w-full max-w-4xl aspect-video rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl bg-black border border-slate-300">
          <iframe
            :src="videoUrl"
            title="Video Panduan Instalasi Louvre KENCANA"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>
      </div>

    </div>
  </section>
</template>
