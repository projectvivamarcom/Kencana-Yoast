<script setup lang="ts">
import { Wrench, Shield, Layers } from 'lucide-vue-next'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { accessories } = usePipaGalvanisProduct()

const getIcon = (idx: number) => {
  if (idx === 0) return Shield
  if (idx === 1) return Wrench
  return Layers
}
</script>

<template>
  <section class="w-full bg-[#F9F9F9] py-16 lg:py-20 border-b border-slate-100">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Komponen Kompatibel
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Aksesori &amp; Penunjang Pipa Hollow
        </h2>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
          Perlengkapan pendukung untuk memastikan instalasi pipa hollow galvanis terpasang rapi, kedap air, dan kokoh tahan lama.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        <div
          v-for="(acc, idx) in accessories"
          :key="idx"
          class="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-lg transition-all duration-300"
        >
          <div class="w-10 h-10 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center mb-4 border border-red-100">
            <component :is="getIcon(idx)" class="w-5 h-5" />
          </div>
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1">
            {{ acc.type }}
          </div>
          <h3 class="text-lg font-bold text-slate-900 mb-2">
            {{ acc.name }}
          </h3>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
            {{ acc.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

