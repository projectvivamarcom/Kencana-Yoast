<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { usePendukungProducts } from '~/composables/usePendukungProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
const { projectBanner } = usePendukungProducts()
</script>

<template>
  <section class="w-full bg-[#F9F9F9] pt-12 sm:pt-16 pb-0">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <NuxtLink
        :to="projectBanner.href"
        class="group relative block w-full rounded-t-[28px] sm:rounded-t-[34px] md:rounded-t-[37px] overflow-hidden min-h-[220px] sm:min-h-[280px] md:min-h-[340px] shadow-sm hover:shadow-xl transition-all duration-500"
      >
        <!-- Background Banner Image -->
        <div
          class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
          :style="{ backgroundImage: `url(${projectBanner.image})` }"
        />

        <!-- Gradient Overlay for readability & corporate appeal -->
        <div class="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/25 group-hover:from-black/85 group-hover:via-black/55 transition-colors duration-500" />

        <!-- Content -->
        <div class="relative z-10 flex flex-col items-start justify-center min-h-[220px] sm:min-h-[280px] md:min-h-[340px] px-6 sm:px-10 md:px-14 max-w-3xl">
          <span
            v-if="projectBanner.tagline"
            class="inline-block text-[#ff6b6b] text-xs sm:text-sm font-semibold tracking-[0.15em] uppercase mb-2"
          >
            {{ projectBanner.tagline }}
          </span>

          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight text-white leading-tight drop-shadow-md mb-2 sm:mb-3">
            {{ projectBanner.title }}
          </h2>

          <p
            v-if="projectBanner.description"
            class="text-white/90 text-xs sm:text-sm md:text-base leading-relaxed mb-5 sm:mb-6 max-w-xl font-normal"
          >
            {{ projectBanner.description }}
          </p>

          <span
            class="inline-flex items-center gap-2 bg-white text-slate-900 text-xs sm:text-sm md:text-base font-bold px-5 sm:px-6 py-2.5 sm:py-3 rounded-full transition-all duration-300 group-hover:bg-[#E31E24] group-hover:text-white group-hover:gap-3 shadow-md"
          >
            <span>{{ isEn ? 'View All Projects' : 'Lihat Semua Proyek' }}</span>
            <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
