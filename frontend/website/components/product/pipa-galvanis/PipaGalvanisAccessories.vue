<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { accessories } = usePipaGalvanisProduct()

const getIcon = (idx: number) => {
  if (idx === 0) return '/assets/img/icon/nut-bolt 1 [Vectorized].png'
  if (idx === 1) return '/assets/img/icon/shield (6) 1.png'
  return '/assets/img/icon/paint 1.png'
}
</script>

<template>
  <section id="aksesori-penunjang" class="w-full bg-[#F8F9FA] py-16 lg:py-20 border-b border-slate-200/80">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          Aksesori &amp; Penunjang Instalasi
        </h2>
      </div>

      <!-- Accessories Grid (2 Columns on Mobile) -->
      <div class="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
        <div
          v-for="(acc, idx) in accessories"
          :key="idx"
          class="p-3 sm:p-8 rounded-xl sm:rounded-3xl bg-white border border-slate-200 shadow-2xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-start mb-2.5 sm:mb-5 shrink-0">
              <img
                :src="getIcon(idx)"
                :alt="acc.name"
                class="w-6 h-6 sm:w-10 sm:h-10 max-w-10 max-h-10 object-contain"
                loading="lazy"
              />
            </div>
            <div class="text-[9px] sm:text-[11px] font-bold text-[#E31E24] uppercase tracking-wide mb-0.5 sm:mb-1">
              {{ acc.type }}
            </div>
            <h3 class="text-xs sm:text-lg font-bold text-slate-900 mb-1 sm:mb-2.5 leading-snug">
              {{ acc.name }}
            </h3>
            <p class="text-[11px] sm:text-sm text-slate-600 leading-relaxed font-normal">
              {{ acc.description }}
            </p>
          </div>

          <div class="mt-3 sm:mt-6 pt-2 sm:pt-4 border-t border-slate-100">
            <NuxtLink
              v-if="idx === 0"
              to="/produk-pendukung"
              class="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors"
            >
              <span>Lihat Produk Pendukung Kencana</span>
              <ArrowRight class="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </NuxtLink>
            <span v-else class="text-[9px] sm:text-[11px] font-semibold text-slate-400">
              Rekomendasi Aplikator Profesional
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
