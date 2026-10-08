<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()
const currentSlide = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const slides = computed(() => [
  {
    image: '/assets/img/hero-section-1-new.png',
    title: t('home.hero_slide1_title'),
    highlight: 'KENCANA',
    buttonText: t('common.our_projects'),
    buttonLink: '/about#proyek'
  },
  {
    image: '/assets/img/header-photo1-1.webp',
    title: t('home.hero_slide2_title'),
    highlight: 'KENCANA',
    buttonText: t('common.our_projects'),
    buttonLink: '/about#proyek'
  },
  {
    image: '/assets/img/header-photo2.webp',
    title: t('home.hero_slide3_title'),
    highlight: 'KENCANA',
    buttonText: t('common.our_projects'),
    buttonLink: '/about#proyek'
  },
  {
    image: '/assets/img/proyek-kanalum.webp',
    title: t('home.hero_slide4_title'),
    highlight: 'KENCANA',
    buttonText: t('common.our_projects'),
    buttonLink: '/about#proyek'
  }
])

// BUG FIX: slides adalah ComputedRef → wajib pakai .value.length
// slides.length = undefined → n % undefined = NaN → semua slide opacity-0 (layar hitam)
const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % slides.value.length
}

const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + slides.value.length) % slides.value.length
}

const setSlide = (idx: number) => {
  currentSlide.value = idx
}

onMounted(() => {
  timer = setInterval(nextSlide, 5000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <section class="relative w-full h-[380px] sm:h-[440px] md:h-[480px] lg:h-[520px] xl:h-[550px] max-h-[580px] overflow-hidden bg-slate-950 group select-none animate-hero-down">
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
      />
      <!-- Figma Standard Overlay #00000066 -->
      <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

      <!-- Slide Content Container (Center Aligned as per live site) -->
      <div class="relative z-10 max-w-[1300px] mx-auto h-full px-6 sm:px-10 lg:px-16 flex flex-col justify-center items-center text-center pt-16 sm:pt-20 animate-hero-content-down">
        <div class="max-w-3xl space-y-4 sm:space-y-5 flex flex-col items-center">
          <h1 class="text-2xl sm:text-3xl lg:text-[38px] font-normal text-white tracking-normal leading-[1.3] sm:leading-[1.35] drop-shadow-sm">
            {{ slide.title }}
            <br />
            {{ locale === 'en' ? 'Products' : 'Produk' }} <span class="font-normal text-white">{{ slide.highlight }}</span>
          </h1>

          <div class="pt-1 sm:pt-2">
            <NuxtLink 
              :to="slide.buttonLink"
              class="inline-flex items-center justify-center min-h-[42px] px-7 sm:px-9 py-2.5 sm:py-2.5 rounded-[6px] text-white font-bold text-sm sm:text-base tracking-wide shadow-lg transition-all duration-300 hover:brightness-110 active:scale-95"
              style="background: linear-gradient(180deg, #E62020 0%, #C80808 100%);"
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
      class="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-2 text-white/70 hover:text-white transition-colors"
      aria-label="Previous Slide"
    >
      <ChevronLeft class="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-md" />
    </button>
    <button 
      type="button"
      @click="nextSlide"
      class="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-2 text-white/70 hover:text-white transition-colors"
      aria-label="Next Slide"
    >
      <ChevronRight class="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-md" />
    </button>

    <!-- Pagination Bullets (4 circular dots as per live site) -->
    <div class="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center space-x-2.5">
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
