<script setup lang="ts">
import ProjectBannerCard from '~/components/common/ProjectBannerCard.vue'

defineProps<{
  banner?: {
    title?: string
    tagline?: string
    description?: string
    image?: string
    href?: string
  }
}>()
</script>

<template>
  <section class="w-full bg-[#F9F9F9] pt-12 sm:pt-16 pb-8 sm:pb-12">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <ProjectBannerCard
        :title="banner?.title"
        :tagline="banner?.tagline"
        :description="banner?.description"
        :image="banner?.image"
        :href="banner?.href"
      />
    </div>
  </section>
</template>
