<script setup lang="ts">
import type { CeilingFeatureItem } from '~/composables/useCeilingProduct'
import { Sparkles } from 'lucide-vue-next'

defineProps<{
  features: CeilingFeatureItem[]
}>()
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full py-8 sm:py-12 scroll-mt-28">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header: Centered title matching live web and screenshot -->
      <div class="text-center">
        <h2 class="text-xl sm:text-2xl font-bold text-[#8A5B2D] tracking-tight">
          Fitur &amp; Keunggulan
        </h2>
      </div>

      <!-- Features Grid: 4 Columns matching original graphic layout -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-8 sm:gap-y-10 gap-x-6 lg:gap-x-10">
        <div
          v-for="item in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group"
        >
          <!-- Feature Icon -->
          <div class="w-12 h-12 flex items-center justify-start">
            <img
              :src="item.icon"
              :alt="item.title"
              class="w-auto h-10 object-contain group-hover:scale-105 transition-transform duration-200"
            />
          </div>

          <!-- Feature Title (Raleway Bold) -->
          <h3 class="text-sm sm:text-base font-bold text-slate-900 leading-snug">
            {{ item.title }}
          </h3>

          <!-- Feature Description / Subtitle -->
          <p v-if="item.description" class="text-xs text-slate-500 leading-relaxed">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
