<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const props = withDefaults(
  defineProps<{
    title?: string
    tagline?: string
    description?: string
    image?: string
    href?: string
    buttonText?: string
  }>(),
  {
    title: '',
    tagline: '',
    description: '',
    image: '',
    href: '/proyek-kencana',
    buttonText: ''
  }
)

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const displayTitle = computed(() => props.title || (isEn.value ? 'Project References' : 'Referensi Proyek'))
const displayTagline = computed(() => props.tagline || (isEn.value ? 'PORTFOLIO & ARCHITECTURAL INSPIRATION' : 'PORTOFOLIO & INSPIRASI ARSITEKTUR'))
const displayDescription = computed(() => props.description || (isEn.value
  ? 'Explore various implementations of KENCANA Roofing & Walling products across residential projects, commercial facilities, warehouses, to leading industrial areas throughout Indonesia.'
  : 'Eksplorasi ragam implementasi produk Roofing & Walling KENCANA pada berbagai proyek residensial, fasilitas komersial, pergudangan, hingga kawasan industri terkemuka di seluruh Indonesia.'))
const displayImage = computed(() => props.image || '/assets/roofing-walling/Mask-group-1.png')
const displayHref = computed(() => props.href || '/proyek-kencana')
const displayButtonText = computed(() => props.buttonText || (isEn.value ? 'Our Projects' : 'Proyek Kami'))
</script>

<template>
  <NuxtLink
    :to="displayHref"
    :aria-label="displayTitle"
    data-reveal="fade-up"
    class="group relative block w-full rounded-2xl sm:rounded-3xl md:rounded-[32px] overflow-hidden min-h-[220px] sm:min-h-[280px] md:min-h-[320px] lg:min-h-[340px] shadow-sm hover:shadow-xl transition-all duration-500"
  >
    <!-- Background Banner Image -->
    <div
      class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
      :style="{ backgroundImage: `url(${displayImage})` }"
    />

    <!-- Gradient Overlay for readability & corporate appeal matching design -->
    <div class="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25 group-hover:from-black/90 group-hover:via-black/60 transition-colors duration-500" />

    <!-- Content -->
    <div class="relative z-10 flex flex-col items-start justify-center min-h-[220px] sm:min-h-[280px] md:min-h-[320px] lg:min-h-[340px] px-6 sm:px-10 md:px-14 py-8 sm:py-10 md:py-12 max-w-3xl">
      <span
        v-if="displayTagline"
        class="inline-block text-[#EE3124] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2 sm:mb-2.5 drop-shadow-xs"
      >
        {{ displayTagline }}
      </span>

      <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight text-white leading-tight drop-shadow-md mb-2 sm:mb-3">
        {{ displayTitle }}
      </h2>

      <p
        v-if="displayDescription"
        class="text-white/90 text-xs sm:text-sm md:text-base leading-relaxed mb-5 sm:mb-6 max-w-xl font-normal"
      >
        {{ displayDescription }}
      </p>

      <span
        class="btn-figma btn-figma-white group-hover:btn-figma-red group-hover:gap-3"
      >
        <span>{{ displayButtonText }}</span>
        <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
      </span>
    </div>
  </NuxtLink>
</template>
