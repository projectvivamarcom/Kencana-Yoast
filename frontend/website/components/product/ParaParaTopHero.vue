<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  modelUrl: string
  title: string
  description: string
}>()
</script>

<template>
  <section class="w-full bg-white pt-8 pb-12 sm:pt-12 sm:pb-16 text-center border-b border-slate-100">
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col items-center">
      <!-- Top Product Visual matching Screenshot 2 (Group-48096597-2.png) -->
      <div class="w-full max-w-4xl h-[240px] sm:h-[340px] md:h-[400px] flex items-center justify-center mb-6 sm:mb-8">
        <img
          src="/images/products/para-para/Group-48096597-2.png"
          alt="KENCANA Para-Para Architectural Wood Slats"
          class="max-h-full max-w-full object-contain hover:scale-102 transition-transform duration-500"
          loading="eager"
        />
      </div>

      <!-- Title & Official Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <h1 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#002D62] tracking-tight leading-snug">
          {{ title }}
        </h1>
        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>
  </section>
</template>
