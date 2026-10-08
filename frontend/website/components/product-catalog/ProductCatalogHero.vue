<script setup lang="ts">
defineProps<{
  image: string
  alt: string
}>()
</script>

<template>
  <section class="w-full bg-white pt-4 sm:pt-6 pb-4 sm:pb-6">
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <div class="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm bg-slate-100 flex items-center justify-center">
        <img
          :src="image"
          :alt="alt"
          class="w-full h-auto object-cover max-h-[380px] sm:max-h-[440px] lg:max-h-[480px] transition-transform duration-700 hover:scale-[1.01]"
          fetchpriority="high"
          loading="eager"
        />
      </div>
    </div>
  </section>
</template>

