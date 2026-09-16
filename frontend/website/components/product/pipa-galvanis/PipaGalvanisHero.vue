<script setup lang="ts">
import { ChevronRight, ShieldCheck, ArrowRight, CheckCircle2, Ruler } from 'lucide-vue-next'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { productInfo } = usePipaGalvanisProduct()
</script>

<template>
  <section class="w-full bg-slate-900 text-white pt-24 sm:pt-28 pb-14 lg:pb-16 relative overflow-hidden">
    <!-- Background Gradient and Pattern -->
    <div class="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#E31E24_1px,transparent_1px)] [background-size:16px_16px]"></div>
    <div class="absolute -top-40 -right-40 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>

    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <!-- Breadcrumb Nav -->
      <nav class="flex items-center gap-2 text-xs sm:text-sm text-slate-400 font-medium mb-6" aria-label="Breadcrumb">
        <NuxtLink to="/products" class="hover:text-white transition-colors">
          Produk
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-500" />
        <NuxtLink to="/produk-struktural-2" class="hover:text-white transition-colors">
          Struktural
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-500" />
        <span class="text-red-400 font-bold" aria-current="page">
          Pipa Galvanis
        </span>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <!-- Left Content -->
        <div class="lg:col-span-7">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/80 text-red-400 text-xs font-bold tracking-wider uppercase mb-4 border border-red-800/60">
            <span class="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse"></span>
            {{ productInfo.badge }}
          </div>

          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-3 leading-tight">
            {{ productInfo.title }} <span class="text-[#E31E24]">KENCANA®</span>
          </h1>

          <p class="text-base sm:text-lg font-semibold text-red-300 mb-4">
            {{ productInfo.tagline }}
          </p>

          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal mb-5 max-w-2xl">
            {{ productInfo.description }}
          </p>

          <!-- Live Quote Callout Highlight -->
          <div class="p-4 rounded-xl bg-slate-800/90 border-l-4 border-[#E31E24] text-xs sm:text-sm text-slate-200 leading-relaxed mb-6 shadow-md">
            {{ productInfo.quoteHighlight }}
          </div>

          <!-- Key Highlights Badges -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <div class="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">Standar SNI</div>
              <div class="text-xs sm:text-sm font-bold text-white mt-0.5">SNI 07-2053-2006</div>
            </div>
            <div class="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">Material Zinc</div>
              <div class="text-xs sm:text-sm font-bold text-white mt-0.5">Galvanis Z12</div>
            </div>
            <div class="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">Sudut Siku</div>
              <div class="text-xs sm:text-sm font-bold text-white mt-0.5">Radius 1 mm (90°)</div>
            </div>
            <div class="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">Panjang Pabrik</div>
              <div class="text-xs sm:text-sm font-bold text-white mt-0.5">6.000 mm (6M)</div>
            </div>
          </div>

          <!-- CTA Buttons -->
          <div class="flex flex-wrap items-center gap-3.5">
            <a
              href="#tipe-varian"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-all duration-300 shadow-lg shadow-red-900/30 hover:shadow-red-900/50 hover:scale-105"
            >
              <span>Jelajahi 6 Ukuran Varian</span>
              <ArrowRight class="w-4 h-4" />
            </a>
            <a
              href="#spesifikasi"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs sm:text-sm transition-colors border border-slate-700"
            >
              <span>Data Spesifikasi</span>
            </a>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-transparent hover:bg-white/10 text-slate-300 hover:text-white text-xs sm:text-sm font-medium transition-colors"
            >
              <span>Hubungi Sales</span>
            </NuxtLink>
          </div>
        </div>

        <!-- Right Hero Visual: Real Canopy Photo Showcase -->
        <div class="lg:col-span-5 flex justify-center">
          <div class="relative w-full max-w-[480px] aspect-[4/3] rounded-3xl overflow-hidden bg-slate-800 border border-slate-700/80 shadow-2xl group">
            <img
              :src="productInfo.heroImage"
              alt="Aplikasi Kanopi Pipa Hollow Galvanis Kencana"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="eager"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            <div class="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md px-4 py-3 rounded-2xl text-xs text-slate-200 border border-white/10 flex items-center justify-between">
              <div>
                <span class="font-bold text-white block">Aplikasi Kanopi Carport &amp; Rangka</span>
                <span class="text-[11px] text-slate-400">Pipa Hollow Galvanis Presisi KENCANA®</span>
              </div>
              <span class="px-2 py-0.5 rounded bg-red-600/80 text-white font-bold text-[10px]">Tahan Karat</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
