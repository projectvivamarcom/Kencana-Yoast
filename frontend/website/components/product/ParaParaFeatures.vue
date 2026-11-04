<script setup lang="ts">
import { computed } from 'vue'
import { getFeatureIconUrl } from '~/composables/useProductFeatureIcon'
import type { ParaParaFeatureItem } from '~/composables/useParaParaProduct'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = withDefaults(
  defineProps<{
    title?: string
    features: ParaParaFeatureItem[]
  }>(),
  {
    title: ''
  }
)

const resolvedTitle = computed(() => {
  if (props.title) {
    return isEn.value ? (translateProductText(props.title, 'en') || props.title) : props.title
  }
  return t('product_page.features_advantages')
})
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full pt-10 sm:pt-14 pb-4 sm:pb-6 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered title matching live web and standard product template -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          {{ resolvedTitle }}
        </h2>
      </div>

      <!-- Features Grid: 4 Columns matching standardized product layout -->
      <div
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid grid-cols-2 md:grid-cols-4 gap-y-8 sm:gap-y-12 gap-x-6 sm:gap-x-10 lg:gap-x-12"
      >
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group transition-all duration-200"
        >
          <!-- Feature Icon: Clean line art directly on surface, proportional & undistorted -->
          <div class="w-12 h-12 flex items-center justify-start text-slate-700">
            <img
              :src="getFeatureIconUrl(item, idx)"
              :alt="translateProductText(item.title, locale)"
              class="w-auto h-10 object-contain group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          </div>

          <!-- Feature Title -->
          <h3 class="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
            {{ translateProductText(item.title, locale) }}
          </h3>

          <!-- Feature Description -->
          <p v-if="item.description" class="text-xs text-slate-500 leading-relaxed font-normal">
            {{ translateProductText(item.description, locale) }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
