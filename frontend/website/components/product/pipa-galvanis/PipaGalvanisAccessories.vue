<script setup lang="ts">
import { Wrench, Shield, SprayCan, ArrowRight } from 'lucide-vue-next'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { accessories } = usePipaGalvanisProduct()

const getIcon = (idx: number) => {
  if (idx === 0) return Wrench
  if (idx === 1) return Shield
  return SprayCan
}
</script>

<template>
  <section id="aksesori-penunjang" class="w-full bg-[#F8F9FA] py-16 lg:py-20 border-b border-slate-200/80">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Komponen Penunjang Kompatibel
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Aksesori &amp; Penunjang Instalasi
        </h2>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
          Kelengkapan pendukung untuk memastikan instalasi pipa hollow galvanis terpasang kokoh, rapi, kedap air, dan memiliki proteksi korosi menyeluruh.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        <div
          v-for="(acc, idx) in accessories"
          :key="idx"
          class="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="w-12 h-12 rounded-2xl bg-red-50 text-[#E31E24] flex items-center justify-center mb-5 border border-red-100 shadow-2xs">
              <component :is="getIcon(idx)" class="w-6 h-6" />
            </div>
            <div class="text-[11px] font-bold text-[#E31E24] uppercase tracking-wide mb-1">
              {{ acc.type }}
            </div>
            <h3 class="text-lg font-bold text-slate-900 mb-2.5">
              {{ acc.name }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {{ acc.description }}
            </p>
          </div>

          <div class="mt-6 pt-4 border-t border-slate-100">
            <NuxtLink
              v-if="idx === 0"
              to="/products?cat=baut"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors"
            >
              <span>Lihat Katalog Baut SDS Kencana</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
            <span v-else class="text-[11px] font-semibold text-slate-400">
              Rekomendasi Aplikator Profesional
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
