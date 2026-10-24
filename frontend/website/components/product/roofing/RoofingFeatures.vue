<script setup lang="ts">
import { computed } from 'vue'
import { getFeatureIconUrl } from '~/composables/useProductFeatureIcon'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

export interface RoofingFeatureItem {
  id: string
  title: string
  description: string
  iconName?: string
  icon?: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    features: RoofingFeatureItem[]
  }>(),
  {
    title: '',
    subtitle: ''
  }
)

const resolvedTitle = computed(() => {
  if (props.title && props.title !== 'Fitur & Keunggulan' && props.title !== 'Fitur &amp; Keunggulan') {
    return isEn.value ? (translateProductText(props.title, 'en') || props.title) : props.title
  }
  return isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan'
})

const resolvedSubtitle = computed(() => {
  if (props.subtitle && !props.subtitle.includes('Keunggulan material dan rancangan struktural')) {
    return isEn.value ? (translateProductText(props.subtitle, 'en') || props.subtitle) : props.subtitle
  }
  return isEn.value
    ? 'KENCANA material advantages and structural design providing maximum protection and construction efficiency.'
    : 'Keunggulan material dan rancangan struktural KENCANA yang memberikan perlindungan maksimal serta efisiensi konstruksi bangunan Anda.'
})
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full pt-10 sm:pt-14 pb-4 sm:pb-6 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered Dark Bold Typography matching screenshot -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          {{ resolvedTitle }}
        </h2>
        <p v-if="resolvedSubtitle" class="text-center text-xs sm:text-sm text-slate-500 mt-1 max-w-xl mx-auto leading-relaxed">
          {{ resolvedSubtitle }}
        </p>
      </div>

      <!-- Features Grid: 4 Columns on desktop with standardized local asset icons -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-10 lg:gap-x-12 gap-y-8 sm:gap-y-12">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group transition-all duration-200"
        >
          <!-- Feature Icon: Clean line art from assets/img/icon, proportional & undistorted -->
          <div class="w-12 h-12 flex items-center justify-start mb-1 shrink-0">
            <img
              :src="getFeatureIconUrl(item, idx)"
              :alt="translateProductText(item.title, locale)"
              class="w-9 h-9 max-w-9 max-h-9 object-contain group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          </div>

          <!-- Feature Title -->
          <h3 class="text-xs sm:text-sm md:text-[14.5px] font-semibold text-slate-800 leading-snug">
            {{ translateProductText(item.title, locale) }}
          </h3>

          <!-- Feature Description -->
          <p class="text-[11px] sm:text-xs text-slate-500 leading-relaxed font-normal">
            {{ translateProductText(item.description, locale) }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
