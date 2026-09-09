<script setup lang="ts">
import { PlayCircle } from 'lucide-vue-next'

defineProps<{
  videoUrl: string
}>()
</script>

<template>
  <section id="Instalasi" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-6 sm:space-y-8">
      <!-- Section Title -->
      <div class="border-b-2 border-red-600 pb-3 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <PlayCircle :size="28" class="text-red-600 shrink-0" />
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Instalasi
          </h2>
        </div>
        <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
          Video Panduan
        </span>
      </div>

      <!-- Video Player Wrapper (16:9 Aspect Ratio) -->
      <div class="bg-slate-100/80 rounded-2xl sm:rounded-3xl p-3 sm:p-6 md:p-8 border border-slate-200/90 shadow-sm flex flex-col items-center justify-center">
        <div class="w-full max-w-4xl aspect-video rounded-xl sm:rounded-2xl overflow-hidden shadow-xl bg-black border border-slate-300">
          <iframe
            :src="videoUrl"
            title="Video Panduan Instalasi Ceiling 3D KENCANA"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>

        <p class="mt-4 text-xs sm:text-sm text-slate-600 text-center font-medium">
          Panduan langkah demi langkah pemasangan plafon dekoratif 3D KENCANA secara presisi, cepat, dan rapi.
        </p>
      </div>
    </div>
  </section>
</template>

