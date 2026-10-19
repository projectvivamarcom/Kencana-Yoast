<script setup lang="ts">
import { computed } from 'vue'
import ProjectBannerCard from '~/components/common/ProjectBannerCard.vue'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
</script>

<template>
  <section class="w-full bg-[#F9F9F9] pt-12 sm:pt-16 pb-8 sm:pb-12">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <ProjectBannerCard
        :title="isEn ? 'Project References' : 'Referensi Proyek'"
        :tagline="isEn ? 'PORTFOLIO & ARCHITECTURAL INSPIRATION' : 'PORTOFOLIO & INSPIRASI ARSITEKTUR'"
        :description="isEn
          ? 'Explore various implementations of KENCANA steel door solutions across modern residences, commercial apartments, and housing developments throughout Indonesia.'
          : 'Eksplorasi ragam implementasi produk pintu baja ringan KENCANA pada berbagai proyek hunian modern, apartemen, perumahan, dan fasilitas komersial di seluruh Indonesia.'"
        image="/assets/pintu/classic/banner-refrensi-proyek.png"
        href="/proyek-kencana"
      />
    </div>
  </section>
</template>