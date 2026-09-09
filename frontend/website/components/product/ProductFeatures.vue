<script setup lang="ts">
import type { CeilingFeatureItem } from '~/composables/useCeilingProduct'
import { Sparkles } from 'lucide-vue-next'

defineProps<{
  features: CeilingFeatureItem[]
}>()
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full py-10 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div class="border-b-2 border-red-600 pb-3 flex items-center justify-between">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Fitur &amp; Keunggulan
        </h2>
        <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100 flex items-center gap-1.5">
          <Sparkles :size="14" />
          Kualitas Teruji KENCANA
        </span>
      </div>

      <!-- Features Grid: 4 Columns matching original graphic layout -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-8">
        <div
          v-for="item in features"
          :key="item.id"
          class="flex flex-col items-start space-y-3 group"
        >
          <!-- Feature Icon -->
          <div class="w-14 h-14 flex items-center justify-start">
            <img
              :src="item.icon"
              :alt="item.title"
              class="w-auto h-12 object-contain opacity-85 group-hover:opacity-100 group-hover:scale-110 transition-all duration-200"
              loading="lazy"
            />
          </div>

          <!-- Feature Title (Raleway Bold) -->
          <h3 class="text-base sm:text-lg font-bold text-slate-800 leading-snug group-hover:text-red-600 transition-colors">
            {{ item.title }}
          </h3>

          <!-- Feature Description / Subtitle -->
          <p v-if="item.description" class="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
