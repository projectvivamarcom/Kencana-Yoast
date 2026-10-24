<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { ApplicationReference } from '~/composables/useProductCatalog'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

defineProps<{
  references: ApplicationReference[]
}>()

const scrollContainer = ref<HTMLElement | null>(null)

const scroll = (direction: 'left' | 'right') => {
  if (!scrollContainer.value) return
  const scrollAmount = scrollContainer.value.clientWidth * 0.75
  scrollContainer.value.scrollBy({
    left: direction === 'left' ? -scrollAmount : scrollAmount,
    behavior: 'smooth'
  })
}
</script>

<template>
  <section class="w-full bg-white pt-8 sm:pt-14 pb-16 sm:pb-24">
    <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
      
      <!-- Section Title: Red Figtree Heading -->
      <div data-reveal="fade-up" class="text-center mb-8 sm:mb-12">
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-normal text-[#E3000F] tracking-normal leading-snug">
          {{ locale === 'en' ? 'Product Application Reference' : 'Referensi Pengaplikasian Produk' }} <br />
          <b class="font-extrabold text-[#E3000F]">KENCANA</b>
        </h2>
      </div>

      <!-- Carousel Container -->
      <div data-reveal="fade-up" data-reveal-delay="100" class="relative group/slider">
        
        <!-- Navigation Buttons -->
        <button
          type="button"
          @click="scroll('left')"
          class="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-lg border border-slate-200/80 flex items-center justify-center transition-all duration-200 transform hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
          :aria-label="locale === 'en' ? 'Previous Application' : 'Aplikasi Sebelumnya'"
        >
          <ChevronLeft :size="22" class="stroke-[2.5]" />
        </button>

        <button
          type="button"
          @click="scroll('right')"
          class="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-lg border border-slate-200/80 flex items-center justify-center transition-all duration-200 transform hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
          :aria-label="locale === 'en' ? 'Next Application' : 'Aplikasi Selanjutnya'"
        >
          <ChevronRight :size="22" class="stroke-[2.5]" />
        </button>

        <!-- Carousel Track -->
        <div
          ref="scrollContainer"
          class="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none scroll-smooth pb-4 pt-1 snap-x snap-proximity overscroll-x-contain"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <div
            v-for="app in references"
            :key="app.id"
            class="flex-shrink-0 w-[260px] sm:w-[280px] lg:w-[calc(25%-12px)] aspect-[4/3] rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-slate-100/90 transition-all duration-300 transform hover:-translate-y-1 snap-start bg-slate-50 group"
          >
            <img
              :src="app.image"
              :alt="app.alt"
              class="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-500 ease-out"
              loading="lazy"
            />
          </div>
        </div>

      </div>

    </div>
  </section>
</template>

