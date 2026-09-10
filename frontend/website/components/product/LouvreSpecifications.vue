<script setup lang="ts">
import { ref } from 'vue'
import { Box } from 'lucide-vue-next'
import type { LouvreMetric, LouvreMaterialSpec } from '~/composables/useLouvreProduct'

defineProps<{
  metrics: LouvreMetric[]
  materialSpecs: LouvreMaterialSpec[]
  model3dUrl: string
}>()

const isModelLoaded = ref(false)
</script>

<template>
  <section id="Spesifikasi" class="w-full scroll-mt-28 py-8 sm:py-12">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6">
      
      <!-- Section Title: Plus Jakarta Sans bold 20px #4E4E4E -->
      <div class="text-center mb-10 sm:mb-14">
        <h2 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
        <h2 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] tracking-tight">
          Spesifikasi
        </h2>
      </div>

      <!-- 1. PURE EDITABLE METRIC BAR (100% Exact match to spek-louvre.png) -->
      <div class="w-full max-w-5xl mx-auto py-4 px-2 sm:px-4 mb-14 sm:mb-20">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-4 lg:gap-0 lg:divide-x divide-slate-400/60 font-['Plus_Jakarta_Sans',sans-serif]">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-4 lg:gap-0 lg:divide-x divide-slate-400/60">
          
          <!-- Column 1: Lebar Max / Kolom -->
          <div class="flex flex-col items-center justify-center text-center px-4 py-2">
            <span class="text-sm sm:text-base font-normal text-slate-800 mb-2">
              Lebar Max / Kolom
            </span>
            <div class="text-3xl sm:text-4xl font-bold text-[#b91c1c] tracking-tight">
              1,5 M
            </div>
          </div>

          <!-- Column 2: Tinggi Max / Kolom -->
          <div class="flex flex-col items-center justify-center text-center px-4 py-2">
            <span class="text-sm sm:text-base font-normal text-slate-800 mb-2">
              Tinggi Max / Kolom
            </span>
            <div class="text-3xl sm:text-4xl font-bold text-[#b91c1c] tracking-tight">
              2,5 M
            </div>
          </div>

          <!-- Column 3: Panjang -->
          <div class="flex flex-col items-center justify-center text-center px-4 py-2">
            <span class="text-sm sm:text-base font-normal text-slate-800 mb-2">
              Panjang
            </span>
            <div class="text-3xl sm:text-4xl font-bold text-[#b91c1c] tracking-tight">
              Custom
            </div>
          </div>

          <!-- Column 4: Ketebalan -->
          <div class="flex flex-col items-center justify-center text-center px-4 py-2">
            <span class="text-sm sm:text-base font-normal text-slate-800 mb-2">
              Ketebalan
            </span>
            <div class="text-xl sm:text-2xl font-bold text-[#b91c1c] leading-snug tracking-tight">
              0.35 | 0.40 | 0.45 |<br>
              0.50 | 0.60 mm
            </div>
          </div>

        </div>
      </div>

      <!-- 2. 3D INTERACTIVE VIEWER + EDITABLE MATERIAL SPECS (100% Exact match to Group-48096474.png) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center max-w-5xl mx-auto py-6">
        
        <!-- Column Left: Interactive 3D Model Viewer -->
        <div class="lg:col-span-6 flex justify-center items-center">
          <div class="relative w-full aspect-square max-w-[420px] bg-slate-50/50 rounded-2xl border border-slate-200/80 overflow-hidden flex items-center justify-center group">
            
            <model-viewer
              :src="model3dUrl"
              alt="3D Model Louvre KENCANA"
              auto-rotate
              camera-controls
              touch-action="pan-y"
              shadow-intensity="1.2"
              exposure="1"
              environment-image="neutral"
              interaction-prompt="auto"
              class="w-full h-full cursor-grab active:cursor-grabbing"
              @load="isModelLoaded = true"
            >
              <div slot="poster" class="w-full h-full flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
                <Box :size="48" class="text-red-500 animate-pulse mb-3" />
                <p class="text-sm font-bold text-slate-700">Memuat Model 3D Louvre...</p>
                <p class="text-xs text-slate-400">Putar dan zoom 360° interaktif</p>
              </div>
            </model-viewer>

            <div class="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200 shadow-sm flex items-center gap-2 pointer-events-none">
              <Box :size="14" class="text-red-600" />
              <span class="text-[11px] font-bold text-slate-700">3D Interaktif • Geser untuk putar</span>
            </div>

          </div>
        </div>

        <!-- Column Right: Pure HTML Material Typography (Identical to Group-48096474.png) -->
        <div class="lg:col-span-6 space-y-8 font-['Plus_Jakarta_Sans',sans-serif] text-center lg:text-left pl-0 lg:pl-6">
        <div class="lg:col-span-6 space-y-8 text-center lg:text-left pl-0 lg:pl-6">
          <div>
            <span class="text-lg sm:text-xl font-normal text-slate-800 block mb-1">
              Material
            </span>
            <span class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-black tracking-tight block">
              Zinium® G550
            </span>
          </div>

          <div>
            <span class="text-lg sm:text-xl font-normal text-slate-800 block mb-1">
              SNI Material
            </span>
            <span class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-black tracking-tight block">
              4096:2007
            </span>
          </div>

          <div>
            <span class="text-lg sm:text-xl font-normal text-slate-800 block mb-1">
              Lapisan pelindung
            </span>
            <span class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-black tracking-tight block">
              Zinc – Aluminium
            </span>
          </div>
        </div>

      </div>

    </div>
  </section>
</template>
