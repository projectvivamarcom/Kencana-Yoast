<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
</script>

<template>
  <div class="w-full flex justify-center pt-12 pb-6 px-4 sm:px-6">
    <NuxtLink
      to="/proyek-kencana"
      :aria-label="isEn ? 'View Project References' : 'Lihat Referensi Proyek'"
      class="project-banner group relative w-full lg:w-[75%] max-w-[1080px] overflow-hidden block transition-all duration-500 hover:shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
    >
      <!-- Background image layer with subtle zoom on hover -->
      <div class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105 project-banner-bg" />

      <!-- Gradient overlay for text legibility -->
      <div class="absolute inset-0 bg-black/35 group-hover:bg-black/40 transition-colors duration-500" />

      <!-- Content -->
      <div class="relative z-10 w-full h-full flex flex-col items-center justify-center text-center px-6 py-10">
        <span class="text-white/75 text-xs sm:text-sm font-semibold tracking-[0.15em] uppercase mb-2">
          {{ isEn ? 'Our Portfolio' : 'Portofolio Kami' }}
        </span>

        <h2 class="font-['Plus_Jakarta_Sans',sans-serif] text-[28px] sm:text-[34px] md:text-[40px] font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] mb-4">
          {{ isEn ? 'Project References' : 'Referensi Proyek' }}
        </h2>

        <span
          class="inline-flex items-center gap-2 bg-white text-slate-900 text-sm sm:text-base font-semibold px-5 sm:px-6 py-2.5 sm:py-3 rounded-full transition-all duration-300 group-hover:bg-[#E62129] group-hover:text-white group-hover:gap-3"
        >
          {{ isEn ? 'Learn More' : 'Lihat Selengkapnya' }}
          <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </div>
    </NuxtLink>
  </div>
</template>

<style scoped>
.project-banner {
  aspect-ratio: 1080 / 298;
  min-height: 180px;
  border-top-left-radius: 34px;
  border-top-right-radius: 37px;
  border-bottom-left-radius: 0px;
  border-bottom-right-radius: 0px;
}

.project-banner-bg {
  background-image: url('/assets/pintu/classic/banner-refrensi-proyek.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
}

@media (min-width: 768px) {
  .project-banner {
    min-height: 283px;
  }
}
</style>