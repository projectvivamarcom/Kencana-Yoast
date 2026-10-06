<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()

defineProps<{
  banner: {
    title?: string
    image?: string
  }
}>()
</script>

<template>
  <section class="w-full bg-[#F9F9F9] pt-12 sm:pt-16 pb-0">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <div class="relative w-full rounded-2xl sm:rounded-3xl md:rounded-[32px] overflow-hidden min-h-[180px] sm:min-h-[220px] md:min-h-[260px] shadow-sm flex items-center justify-center">
        <!-- Background Banner Image -->
        <div
          class="absolute inset-0 w-full h-full bg-cover bg-center"
          :style="{ backgroundImage: `url(${banner?.image || '/assets/roofing-walling/atap/proyek/kr5-zoom-out.jpg'})` }"
        />

        <!-- Dark Overlay -->
        <div class="absolute inset-0 bg-black/45" />

        <!-- Centered Title matching Image 2 -->
        <h2 class="relative z-10 text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-white tracking-tight drop-shadow-md text-center px-4">
          {{ locale === 'en' ? 'Project References' : 'Referensi Proyek' }}
        </h2>
      </div>
    </div>
  </section>
</template>
