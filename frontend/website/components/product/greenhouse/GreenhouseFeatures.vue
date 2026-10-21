<script setup lang="ts">
import type { GreenhouseFeatureItem } from '~/composables/useGreenhouseProduct'
import { useI18n } from '~/composables/useI18n'
import { getFeatureIconUrl } from '~/composables/useProductFeatureIcon'

const { t } = useI18n()

defineProps<{
  features: GreenhouseFeatureItem[]
}>()
</script>

<template>
  <section id="fitur" class="w-full py-8 sm:py-12 scroll-mt-28">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header: Warm bronze centered title matching Ceiling & Louvre -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl font-bold text-[#8A5B2D] tracking-tight">
          {{ t('product_page.features_advantages') }}
        </h2>
      </div>

      <!-- Features Grid: Responsive Layout matching standard product template (2 Columns on Mobile) -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-y-6 sm:gap-y-10 gap-x-4 sm:gap-x-6 lg:gap-x-8">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group"
        >
          <!-- Feature Icon: Clean line art from assets/img/icon, proportional & undistorted -->
          <div class="w-10 sm:w-12 h-10 sm:h-12 flex items-center justify-start mb-1 shrink-0">
            <img
              :src="getFeatureIconUrl(item, idx)"
              :alt="item.title"
              class="w-8 h-8 sm:w-9 sm:h-9 max-w-9 max-h-9 object-contain group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          </div>

          <!-- Feature Title -->
          <h3 class="text-xs sm:text-base font-semibold text-slate-900 leading-snug">
            {{ item.title }}
          </h3>

          <!-- Feature Description -->
          <p v-if="item.description" class="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

