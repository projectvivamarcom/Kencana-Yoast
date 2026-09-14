<script setup lang="ts">
import { ArrowUpRight, ChevronRight } from 'lucide-vue-next'
import { usePendukungProducts } from '~/composables/usePendukungProducts'

const { categoryCards } = usePendukungProducts()
</script>

<template>
  <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16">
    <!-- Breadcrumb -->
    <div class="mb-5">
      <nav class="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium" aria-label="Breadcrumb">
        <NuxtLink to="/products" class="hover:text-[#E31E24] transition-colors">
          Produk
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
        <span class="text-[#E31E24] font-bold" aria-current="page">
          Pendukung
        </span>
      </nav>
    </div>

    <!-- Section Header (Clean modern brand styling matching other hubs) -->
    <div class="mb-10 sm:mb-12 max-w-3xl">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold tracking-wider uppercase mb-3 border border-red-100/80">
        <span class="w-1.5 h-1.5 rounded-full bg-[#E31E24]"></span>
        KENCANA® ACCESSORIES &amp; SUPPORT SYSTEMS
      </div>
      <h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
        Koleksi Produk Pendukung
      </h1>
      <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
        Lengkapi sistem konstruksi bangunan Anda dengan produk pendukung berstandar mutu teruji KENCANA® — mulai dari Talang System Zinium anti karat, Baut SDS dan Fastener berkekuatan tarik tinggi, hingga Bubble Insulation peredam panas dan suara atap berefisiensi tinggi.
      </p>
    </div>

    <!-- 3 Category Cards Grid (3 Columns on Desktop, 2 on Tablet, 1 on Mobile) -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
      <NuxtLink
        v-for="card in categoryCards"
        :key="card.id"
        :to="card.href"
        class="group relative flex flex-col justify-between rounded-[24px] overflow-hidden bg-white border border-slate-200/90 shadow-xs hover:shadow-2xl transition-all duration-500 hover:-translate-y-1.5"
      >
        <!-- Product Graphic Visual Header -->
        <div class="relative w-full aspect-[4/3] bg-[#F7F8FA] overflow-hidden flex items-center justify-center p-6 sm:p-8">
          <img
            :src="card.image"
            :alt="card.alt"
            class="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-105 drop-shadow-xs"
            loading="lazy"
          />
          <!-- Top Right External Link Arrow Badge -->
          <div class="absolute top-4 right-4 z-10">
            <div class="w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center text-slate-700 shadow-sm transition-all duration-300 group-hover:bg-[#E31E24] group-hover:text-white group-hover:scale-110">
              <ArrowUpRight class="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>

        <!-- Card Content: Description & Call to Action -->
        <div class="p-6 flex flex-col justify-between grow bg-white">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2">
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight group-hover:text-[#E31E24] transition-colors">
                {{ card.title }}
              </h2>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-[#E31E24] shrink-0">
                {{ card.badge }}
              </span>
            </div>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
              {{ card.description }}
            </p>
          </div>

          <!-- Bottom Action Prompt -->
          <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm font-bold text-[#E31E24] group-hover:text-[#c7171d]">
            <span>Lihat Spesifikasi &amp; Varian</span>
            <span class="w-6 h-6 rounded-full bg-red-50 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-1">
              &rarr;
            </span>
          </div>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>

