<script setup lang="ts">
import { ChevronRight, ShieldCheck, ArrowRight } from 'lucide-vue-next'
</script>

<template>
  <section class="w-full bg-slate-900 text-white pt-24 sm:pt-28 pb-16 lg:pb-20 relative overflow-hidden">
    <!-- Subtle Background Pattern -->
    <div class="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#E31E24_1px,transparent_1px)] [background-size:16px_16px]"></div>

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
            <span class="w-1.5 h-1.5 rounded-full bg-[#E31E24]"></span>
            KENCANA® ZINC COATED STEEL
          </div>

          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
            Pipa Hollow Galvanis <span class="text-[#E31E24]">KENCANA®</span>
          </h1>

          <p class="text-sm sm:text-base text-slate-300 leading-relaxed font-normal mb-6 max-w-2xl">
            Pipa baja kotak (persegi) dan persegi panjang berstandar mutu tinggi yang dilapisi zinc murni anti karat. Dirancang khusus untuk ketahanan cuaca tropis, kekuatan beban lentur tinggi, serta kemudahan fabrikasi kanopi, pagar minimalis, dan kerangka arsitektural.
          </p>

          <!-- Key Highlights Badges -->
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
            <div class="flex items-center gap-2 bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <ShieldCheck class="w-5 h-5 text-red-400 shrink-0" />
              <div>
                <div class="text-xs font-bold text-white">Zinc Barrier</div>
                <div class="text-[11px] text-slate-400">Anti Karat &amp; Cuaca</div>
              </div>
            </div>
            <div class="flex items-center gap-2 bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="w-5 h-5 rounded bg-red-500/20 text-red-400 flex items-center justify-center text-[10px] font-bold">90°</div>
              <div>
                <div class="text-xs font-bold text-white">Sudut Siku 90°</div>
                <div class="text-[11px] text-slate-400">Presisi Milimeter</div>
              </div>
            </div>
            <div class="flex items-center gap-2 bg-slate-800/80 rounded-xl p-3 border border-slate-700/60 col-span-2 sm:col-span-1">
              <div class="w-5 h-5 rounded bg-red-500/20 text-red-400 flex items-center justify-center text-[10px] font-bold">6M</div>
              <div>
                <div class="text-xs font-bold text-white">Panjang 6 Meter</div>
                <div class="text-[11px] text-slate-400">Standar Pabrik</div>
              </div>
            </div>
          </div>

          <!-- CTA Buttons -->
          <div class="flex flex-wrap items-center gap-4">
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] hover:bg-red-700 text-white font-bold text-sm transition-all duration-300 shadow-lg shadow-red-900/30 hover:shadow-red-900/50"
            >
              <span>Konsultasi &amp; Penawaran</span>
              <ArrowRight class="w-4 h-4" />
            </NuxtLink>
            <a
              href="#varian"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-sm transition-colors border border-slate-700"
            >
              <span>Lihat Varian Dimensi</span>
            </a>
          </div>
        </div>

        <!-- Right Hero Visual -->
        <div class="lg:col-span-5 flex justify-center">
          <div class="relative w-full max-w-[480px] aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-tr from-slate-800 to-slate-700/60 p-6 flex items-center justify-center border border-slate-700 shadow-2xl">
            <img
              src="/assets/struktural/pipa-galvanis-hero.webp"
              alt="Pipa Hollow Galvanis Kencana"
              class="w-full h-full object-contain drop-shadow-2xl"
              loading="eager"
            />
            <div class="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold text-slate-300 border border-white/10">
              Profil Kotak &amp; Persegi
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

