<script setup lang="ts">
import { ChevronRight, ShieldCheck, Award, Droplets, CheckCircle2 } from 'lucide-vue-next'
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
          Atap
        </span>
      </nav>
    </div>

    <!-- Main Title & Corporate Header -->
    <div class="max-w-4xl">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold tracking-wider uppercase mb-3">
        KENCANA® ROOFING SYSTEMS
      </div>
      <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
        Koleksi Profil Atap Baja Ringan KENCANA®
      </h1>
      <p class="text-base sm:text-lg text-slate-600 leading-relaxed mb-8">
        Ragam solusi penutup atap baja lapis Zinc-Aluminium (Zinium®) berstandar SNI dengan pilihan sistem
        klip tersembunyi (boltless), gelombang standar (baut), profil lengkung arsitektural, hingga atap inovasi peredam panas uPVC
        untuk ketahanan maksimal terhadap iklim tropis Indonesia.
      </p>

      <!-- Key Assurance Badges -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2 border-t border-slate-200">
        <div class="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div class="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-[#E31E24] shrink-0">
            <ShieldCheck class="w-4 h-4" />
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900">SNI 4096:2007</div>
            <div class="text-[11px] text-slate-500">Standar Mutu Resmi</div>
          </div>
        </div>

        <div class="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div class="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-[#E31E24] shrink-0">
            <Award class="w-4 h-4" />
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900">Baja Zinium®</div>
            <div class="text-[11px] text-slate-500">Anti Karat Optimal</div>
          </div>
        </div>

        <div class="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div class="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-[#E31E24] shrink-0">
            <Droplets class="w-4 h-4" />
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900">Anti Bocor</div>
            <div class="text-[11px] text-slate-500">Alur Kapiler Presisi</div>
          </div>
        </div>

        <div class="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div class="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-[#E31E24] shrink-0">
            <CheckCircle2 class="w-4 h-4" />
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

