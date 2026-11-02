<script setup lang="ts">
import { computed } from 'vue'
import { getFeatureIconUrl } from '~/composables/useProductFeatureIcon'
import type { LouvreFeatureItem } from '~/composables/useLouvreProduct'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  features: LouvreFeatureItem[]
}>()
</script>


<template>
  <section id="Fitur" class="w-full pt-10 sm:pt-14 pb-4 sm:pb-6 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered Dark Bold Typography matching live site -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          {{ isEn ? 'Features & Benefits' : 'Fitur & Keunggulan' }}
        </h2>
      </div>

      <!-- Features Grid: 4 Columns matching proportional layout -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 md:grid-cols-4 gap-y-8 sm:gap-y-12 gap-x-6 sm:gap-x-10 lg:gap-x-12">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group"
        >
          <!-- Feature Icon -->
          <div class="w-12 h-12 flex items-center justify-start text-slate-700">
            <img
              :src="getFeatureIconUrl(item, idx)"
              :alt="item.title"
              class="w-9 h-9 max-w-9 max-h-9 object-contain group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          </div>

          <!-- Feature Title -->
          <h3 class="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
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

