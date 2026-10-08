<script setup lang="ts">
import { computed } from 'vue'
import { ArrowDown, CheckCircle2, ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'
import type { PintuMetric } from '~/composables/usePintuProduct'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
useHeroScroll('#pintu-content')

defineProps<{
  metrics: PintuMetric[]
}>()

const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) {
    const yOffset = -90
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}
</script>

<template>
  <header class="relative w-full overflow-hidden bg-slate-950 text-white min-h-[100dvh] lg:h-[100dvh] lg:min-h-[640px] pt-20 sm:pt-24 lg:pt-24 pb-8 sm:pb-10 border-b border-slate-800 flex flex-col justify-between">
    <!-- Subtle architectural grid background & ambient lighting -->
    <div class="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff15_1px,transparent_1px),linear-gradient(to_bottom,#ffffff15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none"></div>
    <div class="absolute -top-40 -right-40 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute top-1/2 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

    <div class="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Breadcrumb Navigation -->
      <nav aria-label="Breadcrumb" class="mb-6 sm:mb-8">
        <ol class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs text-slate-300 font-medium">
          <li>
            <NuxtLink to="/products" class="hover:text-white transition-colors">
              {{ isEn ? 'Products' : 'Produk' }}
            </NuxtLink>
          </li>
          <li class="text-white/40">/</li>
          <li>
            <NuxtLink to="/produk-dekoratif" class="hover:text-white transition-colors">
              {{ isEn ? 'Decorative' : 'Dekoratif' }}
            </NuxtLink>
          </li>
          <li class="text-white/40">/</li>
          <li class="text-white font-bold" aria-current="page">
            {{ isEn ? 'Doors' : 'Pintu' }}
          </li>
        </ol>
      </nav>

      <!-- Main Hero Content: Asymmetrical Editorial Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <!-- Left: Text & Credentials (7 cols) -->
        <div class="lg:col-span-7 space-y-6 sm:space-y-8">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-red-400 bg-red-950/80 border border-red-800/60">
            <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            KENCANA Architectural Door Collection
          </div>

          <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal text-white tracking-normal leading-[1.15]">
            {{ isEn ? 'ZINIUM Lightweight Steel Doors:' : 'Pintu Baja Ringan ZINIUM:' }} <br class="hidden sm:inline" />
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400">
              {{ isEn ? 'Precise, Rot-Free & Waterproof for Life.' : 'Presisi, Anti Lapuk & Tahan Air Seumur Hidup.' }}
            </span>
          </h1>

          <p class="text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed font-normal max-w-2xl">
            {{ isEn
              ? 'Modern architectural door innovation made from Aluminium-Zinc Coated Steel (BjLAS) ZINIUM G550 compliant with SNI 4096:2007. Combining luxury wood aesthetics and contemporary minimalism with structural rigidity of 203 GPa—termite-proof, non-expanding, and equipped with acoustic rubber gaskets for modern living.'
              : 'Inovasi pintu arsitektural modern berbahan dasar Baja Lapis Aluminium Seng (BjLAS) ZINIUM G550 berstandar SNI 4096:2007. Menggabungkan estetika kayu mewah dan minimalis kontemporer dengan kekakuan struktural 203 GPa—kebal rayap, anti memuai, dan dilengkapi sistem karet peredam suara untuk hunian masa kini.'
            }}
          </p>

          <!-- CTAs -->
          <div class="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            <button
              type="button"
              @click="scrollTo('pintu-ruangan')"
              class="px-6 sm:px-8 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs sm:text-sm font-bold tracking-tight shadow-lg shadow-red-600/30 transition-all duration-200 cursor-pointer flex items-center gap-2 group"
            >
              <span>{{ isEn ? 'Explore Door Variants' : 'Eksplorasi Varian Pintu' }}</span>
              <ArrowDown :size="16" class="group-hover:translate-y-0.5 transition-transform" />
            </button>

            <button
              type="button"
              @click="scrollTo('kontak')"
              class="px-6 sm:px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 active:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-bold tracking-tight backdrop-blur-md transition-all duration-200 cursor-pointer flex items-center gap-2"
            >
              <span>{{ isEn ? 'Project Consultation' : 'Konsultasi Proyek' }}</span>
              <ChevronRight :size="16" />
            </button>
          </div>

          <!-- Trust Badges List -->
          <div class="pt-4 border-t border-slate-800/80 flex items-center gap-4 sm:gap-6 flex-wrap text-xs text-slate-400">
            <span class="inline-flex items-center gap-1.5">
              <CheckCircle2 :size="15" class="text-red-500 shrink-0" />
              <span>Baja Ringan ZINIUM G550</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <CheckCircle2 :size="15" class="text-red-500 shrink-0" />
              <span>Standar SNI 4096:2007</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <CheckCircle2 :size="15" class="text-emerald-400 shrink-0" />
              <span>{{ isEn ? '100% Termite & Rust Proof' : '100% Anti Rayap & Karat' }}</span>
            </span>
          </div>
        </div>

        <!-- Right: Dominant Product Visual Showcase (5 cols) -->
        <div class="lg:col-span-5 relative flex items-center justify-center">
          <!-- Ambient Door Pedestal -->
          <div class="relative w-full max-w-md aspect-[4/5] rounded-3xl bg-radial from-slate-900 via-slate-950 to-black border border-slate-800/80 p-6 flex items-center justify-center shadow-2xl overflow-hidden group">
            <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 pointer-events-none"></div>

            <!-- Two standing doors preview: Pintu Ruangan & Pintu KM side-by-side overlap -->
            <div class="relative flex items-end justify-center gap-4 h-full max-h-[460px] pb-4 select-none">
              <!-- Pintu Ruangan Calisto (Left) -->
              <div class="relative w-36 sm:w-44 h-[92%] overflow-hidden rounded-t-lg transition-transform duration-500 group-hover:-translate-y-2">
                <img
                  src="/assets/pintu/R-Calisto.webp"
                  :alt="isEn ? 'KENCANA Room Door Calisto' : 'Pintu Ruangan KENCANA Calisto'"
                  class="w-full h-[110%] object-cover object-top drop-shadow-[0_16px_32px_rgba(0,0,0,0.6)]"
                />
                <span class="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-black/80 text-white border border-white/20">
                  {{ isEn ? 'Room' : 'Ruangan' }}
                </span>
              </div>

              <!-- Pintu Kamar Mandi Frosta (Right) -->
              <div class="relative w-36 sm:w-44 h-full overflow-hidden rounded-t-lg transition-transform duration-500 group-hover:-translate-y-1">
                <img
                  src="/assets/pintu/KM-Frosta.webp"
                  :alt="isEn ? 'KENCANA Bathroom Door Frosta' : 'Pintu Kamar Mandi KENCANA Frosta'"
                  class="w-full h-[110%] object-cover object-top drop-shadow-[0_20px_40px_rgba(0,0,0,0.7)]"
                />
                <span class="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-red-600 text-white">
                  {{ isEn ? 'Bathroom' : 'Kamar Mandi' }}
                </span>
              </div>
            </div>

            <!-- Badge Overlays -->
            <div class="absolute top-4 right-4 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold text-slate-300 border border-white/15">
              {{ isEn ? '12 Selected Variants' : '12 Varian Pilihan' }}
            </div>
          </div>
        </div>
      </div>

      <!-- 4 Key Metrics Bar (Integrated at Bottom of Hero) -->
      <div class="mt-14 sm:mt-20 pt-10 border-t border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div
          v-for="(m, idx) in metrics"
          :key="idx"
          class="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-red-500/40 hover:bg-white/[0.07] transition-all duration-300"
        >
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            {{ m.label }}
          </span>
          <div class="flex items-baseline gap-1.5 mb-1">
            <span class="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              {{ m.value }}
            </span>
            <span v-if="m.unit" class="text-xs sm:text-sm font-extrabold text-red-500">
              {{ m.unit }}
            </span>
          </div>
          <p class="text-[11px] text-slate-400 leading-relaxed">
            {{ m.description }}
          </p>
        </div>
      </div>
    </div>
  </header>
</template>
