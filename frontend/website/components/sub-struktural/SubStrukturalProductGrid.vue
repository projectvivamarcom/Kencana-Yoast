<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'
import type { SubStrukturalProduct } from '~/composables/useSubStrukturalProducts'

const { locale } = useI18n()

defineProps<{
  products: SubStrukturalProduct[]
  categoryId?: string
}>()
</script>

<template>
  <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
    <!-- Rangka Plafon Minimalist Card Layout (Matches Figma Design) -->
    <div
      v-if="categoryId === 'rangka-plafon'"
      data-reveal-group="fade-up"
      data-reveal-stagger="70"
      class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8"
    >
      <NuxtLink
        v-for="product in products"
        :key="product.id"
        :to="product.href"
        class="group relative flex flex-col justify-between aspect-[329/439] rounded-2xl sm:rounded-[22px] overflow-hidden bg-[#F6F6F6] hover:bg-[#F2F2F2] shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1 select-none"
      >
        <!-- Top Right Circular Arrow Indicator -->
        <div class="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-slate-600/70 flex items-center justify-center text-slate-700 group-hover:border-[#E31E24] group-hover:bg-[#E31E24] group-hover:text-white transition-all duration-300">
          <ArrowUpRight class="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[1.5]" />
        </div>

        <!-- Card Title at Top Center -->
        <div class="relative z-10 pt-7 sm:pt-11 px-3 sm:px-4 text-center pointer-events-none">
          <h3 class="font-figtree text-base sm:text-xl font-normal text-slate-900 group-hover:text-[#E31E24] transition-colors leading-snug">
            {{ translateProductText(product.title, locale) }}
          </h3>
        </div>

        <!-- Product Image Layer (Fills Aspect Ratio Exactly) -->
        <div class="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
          <img
            :src="product.image"
            :alt="product.alt || product.title"
            class="w-full h-full object-contain pointer-events-none transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
        </div>
      </NuxtLink>
    </div>

    <!-- Default Sub-Struktural Grid Layout for Other Categories -->
    <div
      v-else
      data-reveal-group="fade-up"
      data-reveal-stagger="70"
      class="grid gap-3 sm:gap-6 lg:gap-8"
      :class="[
        products.length === 2
          ? 'grid-cols-2 md:grid-cols-2 max-w-4xl mx-auto'
          : products.length === 3
            ? 'grid-cols-2 md:grid-cols-2 lg:grid-cols-3'
            : products.length === 4
              ? 'grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4'
              : 'grid-cols-2 md:grid-cols-2 lg:grid-cols-3'
      ]"
    >
      <NuxtLink
        v-for="product in products"
        :key="product.id"
        :to="product.href"
        class="group relative flex flex-col justify-between rounded-xl sm:rounded-2xl overflow-hidden bg-[#F7F8FA] border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-red-200 transition-all duration-300 hover:-translate-y-1"
      >
        <!-- Product Graphic Header -->
        <div class="relative w-full aspect-[16/10] bg-gradient-to-b from-white to-slate-50/70 p-2.5 sm:p-4 flex items-center justify-center overflow-hidden border-b border-slate-100">
          <img
            :src="product.image"
            :alt="product.alt || product.title"
            class="w-full h-full object-contain drop-shadow-md transition-all duration-500 group-hover:scale-108 group-hover:-translate-y-1"
            loading="lazy"
          />

          <!-- Top Right Arrow Indicator -->
          <div class="absolute top-2 right-2 sm:top-3 sm:right-3 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center text-slate-600 group-hover:bg-[#E31E24] group-hover:text-white transition-all duration-300">
            <ArrowUpRight class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>

        <!-- Card Content Body -->
        <div class="p-3 sm:p-5">
          <h3 class="text-xs sm:text-lg font-normal text-slate-900 group-hover:text-[#E31E24] transition-colors leading-snug line-clamp-1">
            {{ translateProductText(product.title, locale) }}
          </h3>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
