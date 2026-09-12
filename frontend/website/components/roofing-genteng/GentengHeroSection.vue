<script setup lang="ts">
import { ChevronRight, ShieldCheck, Award, VolumeX, CheckCircle2 } from 'lucide-vue-next'
</script>

<template>
  <header class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-10 sm:pb-12">
    <!-- Breadcrumb -->
    <div class="mb-5">
      <nav class="flex items-center flex-wrap gap-2 text-xs sm:text-sm text-slate-500 font-medium" aria-label="Breadcrumb">
        <NuxtLink to="/" class="hover:text-[#E31E24] transition-colors">
          Home
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <NuxtLink to="/produk" class="hover:text-[#E31E24] transition-colors">
          Produk
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <NuxtLink to="/produk-roofing-wailling-2" class="hover:text-[#E31E24] transition-colors">
          Roofing &amp; Walling
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span class="text-[#E31E24] font-bold" aria-current="page">
          Genteng
        </span>
      </nav>
    </div>

    <!-- Main Title & Corporate Header -->
    <div class="max-w-4xl">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold tracking-wider uppercase mb-3">
        KENCANA® ROOFING SYSTEMS
      </div>
      <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
        Koleksi Genteng Metal KENCANA®
      </h1>
      <p class="text-base sm:text-lg text-slate-600 leading-relaxed mb-8">
        Solusi penutup atap genteng metal baja lapis Zinc-Aluminium (Zinium®) berstandar SNI dengan pilihan
        lapisan taburan pasir batuan alami peredam bising hujan serta varian warna klasik yang elegan,
        menghadirkan estetika premium, bobot ringan, dan jaminan perlindungan anti bocor.
      </p>

      <!-- Assurance Badges Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2">
        <div class="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <div class="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-[#E31E24] shrink-0">
            <ShieldCheck class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900">SNI 4096:2007</div>
            <div class="text-[11px] text-slate-500">Standar Mutu Resmi</div>
          </div>
        </div>

        <div class="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <div class="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-[#E31E24] shrink-0">
            <Award class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900">Baja Zinium®</div>
            <div class="text-[11px] text-slate-500">Anti Karat Optimal</div>
          </div>
        </div>

        <div class="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <div class="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-[#E31E24] shrink-0">
            <VolumeX class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900">Peredam Bising</div>
            <div class="text-[11px] text-slate-500">Taburan Pasir Alami</div>
          </div>
        </div>

        <div class="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <div class="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-[#E31E24] shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900">KENCANA® Asli</div>
            <div class="text-[11px] text-slate-500">Tidak Tipu-Tipu</div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

