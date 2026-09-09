<script setup lang="ts">
import type { CeilingMetric, CeilingSpecDetail } from '~/composables/useCeilingProduct'
import { ShieldCheck, Layers, Award } from 'lucide-vue-next'

defineProps<{
  metrics: CeilingMetric[]
  specDetails: CeilingSpecDetail[]
}>()
</script>

<template>
  <section id="Spesifikasi" class="w-full py-10 sm:py-14 scroll-mt-28">
    <div class="space-y-6 sm:space-y-8">
      <!-- Section Header -->
      <div class="border-b-2 border-red-600 pb-3 flex items-center justify-between">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Spesifikasi
        </h2>
        <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100 flex items-center gap-1.5">
          <Award :size="14" />
          Standar SNI Resmi
        </span>
      </div>

      <!-- 1. Key Metrics 4-Column Horizontal Bar (Real HTML Text matching original layout) -->
      <div class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div
            v-for="(metric, idx) in metrics"
            :key="metric.label"
            class="flex flex-col justify-center text-center px-4 sm:px-6"
            :class="idx > 0 ? 'pt-4 md:pt-0' : ''"
          >
            <!-- Metric Label (Raleway) -->
            <span class="text-xs sm:text-sm font-medium text-slate-700 tracking-normal mb-1 sm:mb-2">
              {{ metric.label }}
            </span>
            <!-- Metric Value (Geist font with bold red emphasis) -->
            <span class="text-2xl sm:text-3xl lg:text-4xl font-black text-[#B3000B] tracking-tight">
              {{ metric.value }}
            </span>
          </div>
        </div>
      </div>

      <!-- 2. Detailed Technical Properties & Material Specification (Real HTML Text) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <!-- Bahan -->
        <div class="bg-gradient-to-br from-white to-slate-50 rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all">
          <div class="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            <Layers :size="16" class="text-red-600" />
            <span>Material / Bahan</span>
          </div>
          <div class="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            Pre-Painted Galvalum
          </div>
          <p class="text-xs text-slate-600 mt-2 leading-relaxed">
            Baja lapis paduan aluminium-seng dengan lapisan cat oven tahan cuaca tropis dan anti korosi.
          </p>
        </div>

        <!-- SNI Bahan -->
        <div class="bg-gradient-to-br from-white to-slate-50 rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all">
          <div class="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            <ShieldCheck :size="16" class="text-emerald-600" />
            <span>Sertifikasi SNI Bahan</span>
          </div>
          <div class="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            4096:2007
          </div>
          <p class="text-xs text-slate-600 mt-2 leading-relaxed">
            Standar Nasional Indonesia untuk lembaran dan gulungan baja lapis paduan aluminium-seng celup panas.
          </p>
        </div>

        <!-- Keunggulan Efek 3D -->
        <div class="bg-gradient-to-br from-red-50/70 to-white rounded-2xl p-6 border border-red-100 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-red-600 mb-2">
              <span class="w-2 h-2 rounded-full bg-red-600"></span>
              <span>Karakteristik Visual</span>
            </div>
            <div class="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
              Memberikan tampilan 3D pada permukaan plafon
            </div>
          </div>
          <p class="text-xs text-slate-600 mt-3 leading-relaxed">
            Permainan pola elevasi kontur menghasilkan bayangan artistik dan estetika plafon modern kontemporer.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
