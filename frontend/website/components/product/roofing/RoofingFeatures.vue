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
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full pt-10 sm:pt-14 pb-4 sm:pb-6 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered Dark Bold Typography matching screenshot -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          {{ resolvedTitle }}
        </h2>
      </div>

      <!-- Features Grid: Adaptive layout (2 Columns matching brochure when 4 items, 4 Columns for larger sets) -->
      <div
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid gap-y-6 sm:gap-y-8"
        :class="features.length === 4
          ? 'grid-cols-1 md:grid-cols-2 gap-x-8 sm:gap-x-12 max-w-4xl mx-auto'
          : 'grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-10 lg:gap-x-12 gap-y-8 sm:gap-y-12'"
      >
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex items-start gap-3.5 sm:gap-4 group transition-all duration-200"
        >
          <!-- Feature Icon: Clean line art from assets/img/icon, proportional & undistorted -->
          <div class="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0 mt-0.5">
            <img
              :src="getFeatureIconUrl(item, idx)"
              :alt="translateProductText(item.title, locale)"
              class="w-9 h-9 max-w-9 max-h-9 object-contain group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          </div>

          <div class="flex-1 space-y-1">
            <!-- Feature Title -->
            <h3 class="text-xs sm:text-sm md:text-[14.5px] font-semibold text-slate-800 leading-snug">
              {{ translateProductText(item.title, locale) }}
            </h3>

            <!-- Feature Description -->
            <p v-if="item.description" class="text-[11px] sm:text-xs text-slate-500 leading-relaxed font-normal whitespace-pre-line">
              {{ translateProductText(item.description, locale) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
