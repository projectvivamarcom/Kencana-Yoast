<script setup lang="ts">
import { getFeatureIconUrl } from '~/composables/useProductFeatureIcon'
import type { EcoclipFeatureItem } from '~/composables/useEcoclipProduct'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { locale } = useI18n()

defineProps<{
  features: EcoclipFeatureItem[]
}>()
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full py-8 sm:py-12 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered Dark Bold Typography matching screenshot -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          {{ locale === 'en' ? 'Features & Advantages' : 'Fitur & Keunggulan' }}
        </h2>
        <p class="text-center text-xs sm:text-sm text-slate-500 mt-1 max-w-xl mx-auto">
          {{ locale === 'en' ? 'KENCANA boltless locking profile technology innovation provides maximum leak-free protection and architectural aesthetics.' : 'Inovasi teknologi profil pengunci boltless KENCANA memberikan perlindungan maksimal bebas bocor dan keindahan arsitektural.' }}
        </p>
      </div>

      <!-- Features Grid: 4 Columns on desktop with minimalist line icons directly on card -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-10 lg:gap-x-12 gap-y-8 sm:gap-y-12">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group transition-all duration-200"
        >
          <!-- Feature Icon: Clean charcoal line art, no red box -->
          <div class="text-slate-700 mb-1 group-hover:scale-105 transition-transform duration-200">
            <img
              :src="getFeatureIconUrl(item, idx)"
              :alt="item.title"
              class="w-9 h-9 max-w-9 max-h-9 object-contain"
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

