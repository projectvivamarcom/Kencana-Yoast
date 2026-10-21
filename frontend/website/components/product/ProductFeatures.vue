<script setup lang="ts">
import type { CeilingFeatureItem } from '~/composables/useCeilingProduct'
import { Sparkles } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { getFeatureIconUrl } from '~/composables/useProductFeatureIcon'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

defineProps<{
  features: CeilingFeatureItem[]
}>()
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full pt-10 sm:pt-14 pb-4 sm:pb-6 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered title matching live web and screenshot -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          {{ t('product_page.features_advantages') }}
        </h2>
      </div>

      <!-- Features Grid: 4 Columns matching original graphic layout -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 md:grid-cols-4 gap-y-8 sm:gap-y-12 gap-x-6 sm:gap-x-10 lg:gap-x-12">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group"
        >
          <!-- Feature Icon -->
          <div class="w-12 h-12 flex items-center justify-start">
            <img
              :src="getFeatureIconUrl(item, idx)"
              :alt="item.title"
              class="w-auto h-10 object-contain group-hover:scale-105 transition-transform duration-200"
            />
          </div>

          <!-- Feature Title (Raleway Semibold) -->
          <h3 class="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
            {{ translateProductText(item.title, locale) }}
          </h3>

          <!-- Feature Description / Subtitle -->
          <p v-if="item.description" class="text-xs text-slate-500 leading-relaxed">
            {{ translateProductText(item.description, locale) }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
