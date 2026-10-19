<script setup lang="ts">
import ProjectBannerCard from '~/components/common/ProjectBannerCard.vue'
import { useRoofingWallingProducts } from '~/composables/useRoofingWallingProducts'

const { projectBanner } = useRoofingWallingProducts()
</script>

<template>
  <section class="w-full bg-[#F9F9F9] pt-12 sm:pt-16 pb-8 sm:pb-12">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <ProjectBannerCard
        :title="projectBanner.title"
        :tagline="projectBanner.tagline"
        :description="projectBanner.description"
        :image="projectBanner.image"
        :href="projectBanner.href"
      />
    </div>
  </section>
</template>
