<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-vue-next'
import type { ProductCategory } from '~/composables/useProductCatalog'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()

defineProps<{
  categories: ProductCategory[]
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
  <section class="w-full bg-white py-6 sm:py-10">
    <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
      
      <!-- Relative Slider Wrapper -->
      <div data-reveal="fade-up" class="relative group/slider">
        
        <!-- Navigation Buttons -->
        <button
          type="button"
          @click="scroll('left')"
          class="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-lg border border-slate-200/80 flex items-center justify-center transition-all duration-200 transform hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
          :aria-label="locale === 'en' ? 'Previous Category' : 'Kategori Sebelumnya'"
        >
          <ChevronLeft :size="22" class="stroke-[2.5]" />
        </button>

        <button
          type="button"
          @click="scroll('right')"
          class="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-lg border border-slate-200/80 flex items-center justify-center transition-all duration-200 transform hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
          :aria-label="locale === 'en' ? 'Next Category' : 'Kategori Selanjutnya'"
        >
          <ChevronRight :size="22" class="stroke-[2.5]" />
        </button>

        <!-- Scrollable Cards Track -->
        <div
          ref="scrollContainer"
          class="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none scroll-smooth pb-4 pt-1 snap-x snap-proximity overscroll-x-contain"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <NuxtLink
            v-for="cat in categories"
            :key="cat.id"
            :to="cat.href"
            class="group relative flex-shrink-0 w-[260px] sm:w-[280px] lg:w-[calc(25%-12px)] aspect-[4/3] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 snap-start cursor-pointer block bg-slate-900"
          >
            <!-- Background Category Photo -->
            <img
              :src="cat.image"
              :alt="cat.alt"
              class="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-500 ease-out"
              loading="lazy"
            />

            <!-- Hover Overlay with Plus Circle (100% Identical to live Elementor carousel) -->
            <div class="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center">
              <div class="w-12 h-12 rounded-full bg-white/25 backdrop-blur-sm border border-white/60 flex items-center justify-center text-white shadow-xl opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300">
                <Plus :size="28" class="stroke-[2.5]" />
              </div>
            </div>

            <!-- Accessibility / SEO text -->
            <span class="sr-only">{{ cat.subTitle }} {{ cat.title }}</span>
          </NuxtLink>
        </div>

      </div>

    </div>
  </section>
</template>
