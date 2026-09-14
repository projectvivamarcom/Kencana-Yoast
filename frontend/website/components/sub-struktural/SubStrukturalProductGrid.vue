<script setup lang="ts">
import { ArrowUpRight, CheckCircle2 } from 'lucide-vue-next'
import type { SubStrukturalProduct } from '~/composables/useSubStrukturalProducts'

defineProps<{
  products: SubStrukturalProduct[]
}>()
</script>

<template>
  <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
    <div
      class="grid gap-6 lg:gap-8"
      :class="[
        products.length === 2
          ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
          : products.length === 3
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            : products.length === 4
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      ]"
    >
      <div
        v-for="product in products"
        :key="product.id"
        class="group relative flex flex-col justify-between rounded-[24px] overflow-hidden bg-white border border-slate-200/90 shadow-xs hover:shadow-2xl transition-all duration-500 hover:-translate-y-1.5"
      >
        <!-- Product Graphic Header -->
        <div class="relative w-full aspect-[4/3] bg-[#F7F8FA] overflow-hidden flex items-center justify-center p-6 sm:p-8">
          <img
            :src="product.image"
            :alt="product.alt"
            class="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-105 drop-shadow-xs"
            loading="lazy"
          />

          <!-- Top Badge Pill -->
          <div class="absolute top-4 left-4 z-10">
            <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-[#E31E24] shadow-xs border border-slate-200/60 tracking-wide uppercase">
              {{ product.badge }}
            </span>
          </div>

          <!-- Top Right Arrow Indicator -->
          <div class="absolute top-4 right-4 z-10">
            <div class="w-9 h-9 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center text-slate-700 shadow-sm transition-all duration-300 group-hover:bg-[#E31E24] group-hover:text-white group-hover:scale-110">
              <ArrowUpRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>

        <!-- Card Content Body -->
        <div class="p-6 flex flex-col justify-between grow bg-white">
          <div>
            <!-- Title & Subtitle -->
            <div class="mb-3">
              <h2 class="text-xl font-bold text-slate-900 tracking-tight group-hover:text-[#E31E24] transition-colors">
                {{ product.title }}
              </h2>
              <p class="text-xs font-semibold text-slate-400 mt-0.5 tracking-wide">
                {{ product.subtitle }}
              </p>
            </div>

            <!-- Description -->
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3 mb-5 font-normal">
              {{ product.description }}
            </p>

            <!-- Technical Key Points Specs -->
            <div class="mb-6 space-y-1.5 pt-3 border-t border-slate-100">
              <div
                v-for="(spec, idx) in product.specs"
                :key="idx"
                class="flex items-start gap-2 text-xs text-slate-700 font-medium"
              >
                <CheckCircle2 class="w-3.5 h-3.5 text-[#E31E24] shrink-0 mt-0.5" />
                <span>{{ spec }}</span>
              </div>
            </div>
          </div>

          <!-- Card Action Button (Direct to internal /contact) -->
          <div class="pt-3 border-t border-slate-100">
            <NuxtLink
              :to="product.href"
              class="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-[#E31E24] text-slate-800 hover:text-white text-xs font-bold transition-all duration-300 shadow-xs group/btn"
            >
              <span>Konsultasi Teknis &amp; Spesifikasi</span>
              <ArrowUpRight class="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

