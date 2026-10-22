<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'

const { t, locale } = useI18n()
const currentSlide = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const slides = computed(() => [
  {
    image: '/assets/img/hero-section-1-new.webp',
    title: t('home.hero_slide1_title'),
    highlight: 'KENCANA',
    buttonText: t('common.our_projects'),
    buttonLink: '/proyek-kencana'
  },
  {
    image: '/assets/img/header-photo1-1.webp',
    title: t('home.hero_slide2_title'),
    highlight: 'KENCANA',
    buttonText: t('common.our_projects'),
    buttonLink: '/proyek-kencana'
  },
  {
    image: '/assets/img/header-photo2.webp',
    title: t('home.hero_slide3_title'),
    highlight: 'KENCANA',
    buttonText: t('common.our_projects'),
    buttonLink: '/proyek-kencana'
  },
  {
    image: '/assets/img/proyek-kanalum.webp',
    title: t('home.hero_slide4_title'),
    highlight: 'KENCANA',
    buttonText: t('common.our_projects'),
    buttonLink: '/proyek-kencana'
  }
])

const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % slides.value.length
}

const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + slides.value.length) % slides.value.length
}

const setSlide = (idx: number) => {
  currentSlide.value = idx
}

useHeroScroll('#about-section')

onMounted(() => {
  timer = setInterval(nextSlide, 5000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <section class="relative w-full h-[70dvh] min-h-[440px] sm:h-[75dvh] sm:min-h-[500px] md:h-[100dvh] md:min-h-[580px] overflow-hidden bg-slate-950 group select-none animate-hero-down">
    <!-- Slides Container -->
    <div 
      v-for="(slide, idx) in slides" 
      :key="idx"
      class="absolute inset-0 transition-opacity duration-1000 ease-in-out"
      :class="currentSlide === idx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'"
    >
      <!-- Background Image -->
      <img
        :src="slide.image"
        :alt="slide.title"
        class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-1000 ease-out"
        :loading="idx === 0 ? 'eager' : 'lazy'"
        :fetchpriority="idx === 0 ? 'high' : 'auto'"
        :decoding="idx === 0 ? 'sync' : 'async'"
      />
      <!-- Figma Standard Overlay #00000066 -->
      <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

      <!-- Slide Content Container (Center Aligned as per live site) -->
      <div class="relative z-10 max-w-[1200px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center text-center pt-16 sm:pt-24 pb-12 sm:pb-16 animate-hero-content-down">
        <div class="max-w-4xl space-y-4 sm:space-y-6 flex flex-col items-center">
          <h1 class="text-2xl xs:text-3xl sm:text-5xl lg:text-[54px] font-normal text-white tracking-normal leading-[1.28] sm:leading-[1.38] drop-shadow-md">
            {{ slide.title }}
            <br />
            {{ locale === 'en' ? 'Products' : 'Produk' }} <span class="font-normal text-white">{{ slide.highlight }}</span>
          </h1>

          <div class="pt-1 sm:pt-2">
            <NuxtLink 
              :to="slide.buttonLink"
              class="btn-figma btn-figma-red min-h-[44px] sm:min-h-[50px] text-sm sm:text-base tracking-wide"
            >
              {{ slide.buttonText }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation Arrows (Always visible on left and right edges) -->
    <button 
      type="button"
      @click="prevSlide"
      class="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-2 text-white/70 hover:text-white transition-colors"
      aria-label="Previous Slide"
    >
      <ChevronLeft class="w-7 h-7 sm:w-10 sm:h-10 drop-shadow-md" />
    </button>
    <button 
      type="button"
      @click="nextSlide"
      class="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-2 text-white/70 hover:text-white transition-colors"
      aria-label="Next Slide"
    >
      <ChevronRight class="w-7 h-7 sm:w-10 sm:h-10 drop-shadow-md" />
    </button>

    <!-- Pagination Bullets (4 circular dots as per live site) -->
    <div class="absolute bottom-4 sm:bottom-11 md:bottom-14 left-1/2 -translate-x-1/2 z-30 flex items-center space-x-2.5">
      <button 
        v-for="(_, idx) in slides" 
        :key="idx"
        type="button"
        @click="setSlide(idx)"
        class="rounded-full transition-all duration-300"
        :class="currentSlide === idx ? 'w-3 h-3 bg-white shadow-sm ring-2 ring-white/50' : 'w-2.5 h-2.5 bg-white/50 hover:bg-white/80'"
        :aria-label="`Slide ${idx + 1}`"
      ></button>
    </div>
  </section>
</template>
