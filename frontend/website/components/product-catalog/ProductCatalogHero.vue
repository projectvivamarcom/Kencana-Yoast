<script setup lang="ts">
defineProps<{
  image: string
  alt: string
}>()
</script>

<template>
  <section class="w-full bg-white pt-6 sm:pt-10 pb-6 sm:pb-8">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm bg-slate-100 flex items-center justify-center">
        <img
          :src="image"
          :alt="alt"
          class="w-full h-auto object-cover max-h-[720px] transition-transform duration-700 hover:scale-[1.01]"
          fetchpriority="high"
          loading="eager"
        />
      </div>
    </div>
  </section>
</template>

