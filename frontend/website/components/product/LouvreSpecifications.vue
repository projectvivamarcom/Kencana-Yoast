<script setup lang="ts">
import { ref } from 'vue'
import { ShieldCheck, Award, Layers, Box, RotateCcw, Maximize2 } from 'lucide-vue-next'
import type { LouvreMetric, LouvreMaterialSpec } from '~/composables/useLouvreProduct'

defineProps<{
  metrics: LouvreMetric[]
  materialSpecs: LouvreMaterialSpec[]
  model3dUrl: string
}>()

const isModelLoaded = ref(false)
const autoRotate = ref(true)

const toggleAutoRotate = () => {
  autoRotate.value = !autoRotate.value
}
</script>

<template>
  <section id="Spesifikasi" class="w-full scroll-mt-28 py-6 sm:py-10">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6">
      <!-- Container with soft radial gradient matching original Elementor container -->
      <div class="w-full bg-gradient-to-b from-white via-[#fafafa] to-[#f0f0f0] rounded-2xl sm:rounded-[24px] p-6 sm:p-10 md:p-12 shadow-sm border border-slate-200/80">
        
        <!-- Section Title: Plus Jakarta Sans bold 20px #4E4E4E -->
        <div class="text-center mb-8 sm:mb-10">
          <h2 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
            Spesifikasi
          </h2>
          <div class="w-12 h-1 bg-[#E52020] mx-auto mt-2 rounded-full"></div>
        </div>

        <!-- 1. EDITABLE KEY METRICS BAR (Replaces raster spek-louvre.png) -->
        <div class="w-full bg-white rounded-2xl p-6 sm:p-8 shadow-md border border-slate-100 mb-10 sm:mb-14">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-4 lg:gap-0 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            
            <!-- Metric 1: Lebar Max / Kolom -->
            <div class="flex flex-col items-center justify-center text-center px-4 py-3 sm:py-2">
              <span class="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {{ metrics[0]?.label || 'Lebar Max / Kolom' }}
              </span>
              <div class="flex items-baseline justify-center gap-1.5 my-1">
                <span class="text-3xl sm:text-4xl lg:text-5xl font-black text-[#E52020] tracking-tight">
                  {{ metrics[0]?.value || '1,5' }}
                </span>
                <span class="text-lg sm:text-xl font-extrabold text-[#E52020]">
                  {{ metrics[0]?.unit || 'M' }}
                </span>
              </div>
              <span class="text-[11px] text-slate-400 font-medium">Per bentang modul bukaan</span>
            </div>

            <!-- Metric 2: Tinggi Max / Kolom -->
            <div class="flex flex-col items-center justify-center text-center px-4 py-3 sm:py-2">
              <span class="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {{ metrics[1]?.label || 'Tinggi Max / Kolom' }}
              </span>
              <div class="flex items-baseline justify-center gap-1.5 my-1">
                <span class="text-3xl sm:text-4xl lg:text-5xl font-black text-[#E52020] tracking-tight">
                  {{ metrics[1]?.value || '2,5' }}
                </span>
                <span class="text-lg sm:text-xl font-extrabold text-[#E52020]">
                  {{ metrics[1]?.unit || 'M' }}
                </span>
              </div>
              <span class="text-[11px] text-slate-400 font-medium">Tinggi maksimum per unit</span>
            </div>

            <!-- Metric 3: Panjang -->
            <div class="flex flex-col items-center justify-center text-center px-4 py-3 sm:py-2">
              <span class="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {{ metrics[2]?.label || 'Panjang' }}
              </span>
              <div class="flex items-baseline justify-center gap-1 my-1">
                <span class="text-2xl sm:text-3xl lg:text-4xl font-black text-[#262626] tracking-tight">
                  {{ metrics[2]?.value || 'Custom' }}
                </span>
              </div>
              <span class="text-[11px] text-slate-400 font-medium">Sesuai permintaan proyek</span>
            </div>

            <!-- Metric 4: Ketebalan -->
            <div class="flex flex-col items-center justify-center text-center px-4 py-3 sm:py-2">
              <span class="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {{ metrics[3]?.label || 'Ketebalan' }}
              </span>
              <div class="my-1">
                <span class="text-base sm:text-lg lg:text-xl font-black text-[#262626] tracking-tight">
                  {{ metrics[3]?.value || '0.35 | 0.40 | 0.45 | 0.50 | 0.60' }}
                </span>
                <span class="text-xs font-bold text-slate-600 ml-1">
                  {{ metrics[3]?.unit || 'mm' }}
                </span>
              </div>
              <span class="text-[11px] text-slate-400 font-medium">Toleransi presisi SNI</span>
            </div>

          </div>
        </div>

        <!-- 2. INTERACTIVE 3D VIEWER + EDITABLE MATERIAL SPECS (Replaces Group-48096474.png) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <!-- Column Left: Interactive 3D Model Viewer -->
          <div class="lg:col-span-6 flex flex-col items-center justify-center">
            <div class="relative w-full aspect-square max-w-[480px] bg-white rounded-2xl shadow-inner border border-slate-200 overflow-hidden flex items-center justify-center group">
              
              <!-- 3D Model Viewer Tag (Google model-viewer) -->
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
                <!-- Fallback poster / placeholder while 3D is loading -->
                <div slot="poster" class="w-full h-full flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
                  <Box :size="48" class="text-red-500 animate-pulse mb-3" />
                  <p class="text-sm font-bold text-slate-700">Memuat Model 3D Louvre...</p>
                  <p class="text-xs text-slate-400">Putar dan zoom 360° interaktif</p>
                </div>
              </model-viewer>

              <!-- Interactive Badge -->
              <div class="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200 shadow-sm flex items-center gap-2 pointer-events-none">
                <Box :size="14" class="text-red-600" />
                <span class="text-[11px] font-bold text-slate-700">3D Interaktif • Geser untuk putar</span>
              </div>

            </div>
          </div>

          <!-- Column Right: Pure HTML Material Specifications -->
          <div class="lg:col-span-6 space-y-4 sm:space-y-5">
            <div class="mb-4">
              <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
                Spesifikasi Material Resmi
              </span>
              <h3 class="text-2xl font-black text-slate-900 mt-2">
                Kualitas Bahan Terbaik SNI
              </h3>
            </div>

            <!-- Material Spec Card 1: Zinium G550 -->
            <div class="p-5 bg-white rounded-xl shadow-xs border border-slate-200/90 hover:border-red-200 transition-colors">
              <div class="flex items-start gap-4">
                <div class="p-3 bg-red-50 rounded-lg text-red-600 shrink-0">
                  <Award :size="24" />
                </div>
                <div>
                  <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                    {{ materialSpecs[0]?.label || 'Material' }}
                  </span>
                  <h4 class="text-lg font-extrabold text-slate-900">
                    {{ materialSpecs[0]?.value || 'Zinium® G550' }}
                  </h4>
                  <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                    {{ materialSpecs[0]?.description || 'Baja lapis paduan aluminium-seng mutu tinggi 550 MPa kokoh & presisi.' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Material Spec Card 2: SNI Material -->
            <div class="p-5 bg-white rounded-xl shadow-xs border border-slate-200/90 hover:border-red-200 transition-colors">
              <div class="flex items-start gap-4">
                <div class="p-3 bg-red-50 rounded-lg text-red-600 shrink-0">
                  <ShieldCheck :size="24" />
                </div>
                <div>
                  <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                    {{ materialSpecs[1]?.label || 'SNI Material' }}
                  </span>
                  <h4 class="text-lg font-extrabold text-slate-900">
                    {{ materialSpecs[1]?.value || '4096:2007' }}
                  </h4>
                  <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                    {{ materialSpecs[1]?.description || 'Bersertifikat Standar Nasional Indonesia untuk lembaran baja lapis aluminium-seng.' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Material Spec Card 3: Lapisan Pelindung -->
            <div class="p-5 bg-white rounded-xl shadow-xs border border-slate-200/90 hover:border-red-200 transition-colors">
              <div class="flex items-start gap-4">
                <div class="p-3 bg-red-50 rounded-lg text-red-600 shrink-0">
                  <Layers :size="24" />
                </div>
                <div>
                  <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                    {{ materialSpecs[2]?.label || 'Lapisan Pelindung' }}
                  </span>
                  <h4 class="text-lg font-extrabold text-slate-900">
                    {{ materialSpecs[2]?.value || 'Zinc – Aluminium' }}
                  </h4>
                  <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                    {{ materialSpecs[2]?.description || 'Perlindungan ganda ekstra terhadap oksidasi karat dan paparan cuaca tropis ekstrem.' }}
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  </section>
</template>
