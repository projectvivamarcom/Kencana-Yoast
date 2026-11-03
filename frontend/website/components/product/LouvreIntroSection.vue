<script setup lang="ts">
import { computed } from 'vue'
import type { LouvreShowcaseItem } from '~/composables/useLouvreProduct'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  heading: string
  description: string
  sideImage: string
  showcaseItems?: LouvreShowcaseItem[]
}>()
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Typography -->
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-10 sm:pb-14 text-center">
      <!-- Centered Standing Product Visual -->
      <div v-if="sideImage" data-reveal="fade-up" class="flex justify-center items-center mb-6 sm:mb-8">
        <img
          :src="sideImage"
          :alt="isEn ? `KENCANA ${heading} Product` : `Produk ${heading} KENCANA`"
          class="w-auto h-[220px] sm:h-[280px] md:h-[340px] max-w-full object-contain transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
      </div>

      <!-- Professional Company Profile Description -->
      <div v-if="description" data-reveal="fade-up" data-reveal-delay="90" class="max-w-3xl mx-auto px-2">
        <p class="text-center text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="showcaseItems && showcaseItems.length >= 3"
      data-reveal="fade-up"
      data-reveal-delay="100"
      class="w-full bg-[#F8F9FA] py-6 sm:py-10 lg:py-14 border-y border-slate-200/70"
    >
      <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">

        <!-- Equal Cards Grid: All cards have identical size, padding, image height, and styling -->
        <div
          class="grid gap-4 sm:gap-5 lg:gap-6 items-stretch"
          :class="[
            showcaseItems.length === 2 ? 'grid-cols-1 sm:grid-cols-2' :
            showcaseItems.length === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' :
            'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          ]"
        >
          <div
            v-for="(item, idx) in showcaseItems"
            :key="item.id || item.title || idx"
            class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden"
          >
            <div
              class="relative w-full h-[160px] sm:h-[200px] lg:h-[240px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="item.fit === 'cover' ? '' : 'p-3 sm:p-5'"
            >
              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                :class="item.fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                class="group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div class="p-4 sm:p-5">
              <h4 class="text-xs sm:text-sm lg:text-base font-medium text-slate-800 leading-snug text-center line-clamp-2">
                {{ item.title }}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
