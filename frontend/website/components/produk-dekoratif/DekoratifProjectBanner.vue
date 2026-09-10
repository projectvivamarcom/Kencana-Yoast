<script setup lang="ts">
import { useDekoratifProducts } from '~/composables/useDekoratifProducts'

const { projectBanner } = useDekoratifProducts()
</script>

<template>
  <section class="w-full bg-[#F9F9F9] pt-12 sm:pt-16 pb-0">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <NuxtLink
        :to="projectBanner.href"
        class="group relative block w-full rounded-t-[28px] sm:rounded-t-[34px] md:rounded-t-[37px] overflow-hidden min-h-[170px] sm:min-h-[220px] md:min-h-[280px] shadow-sm hover:shadow-lg transition-all duration-300"
      >
        <!-- Background Banner Image -->
        <div
          class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-102"
          :style="{ backgroundImage: `url(${projectBanner.image})` }"
        />

        <!-- Subtle Dark Gradient Overlay to ensure text readability -->
        <div class="absolute inset-0 bg-black/25 group-hover:bg-black/20 transition-colors duration-300" />

        <!-- Centered Heading Title -->
        <div class="relative z-10 flex items-center justify-center min-h-[170px] sm:min-h-[220px] md:min-h-[280px] px-4">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-normal tracking-tight text-white text-center drop-shadow-md">
            {{ projectBanner.title }}
          </h2>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>

