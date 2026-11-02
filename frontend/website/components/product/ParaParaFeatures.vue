<script setup lang="ts">
import { computed } from 'vue'
import { getFeatureIconUrl } from '~/composables/useProductFeatureIcon'
import type { ParaParaFeatureItem } from '~/composables/useParaParaProduct'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  features: ParaParaFeatureItem[]
}>()
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full pt-10 sm:pt-14 pb-4 sm:pb-6 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered Dark Bold Typography matching Image 1 -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          {{ isEn ? 'Key Advantages' : 'Keunggulan' }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-lg mx-auto">
          {{ isEn
            ? 'Key advantages of KENCANA Para-Para lightweight steel louver system for modern architecture'
            : 'Keunggulan utama sistem kisi-kisi baja ringan Para-Para KENCANA untuk arsitektur modern'
          }}
        </p>
      </div>

      <!-- Features Grid: 4 Columns matching Image 1 verbatim -->
      <div
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-6 items-stretch"
      >
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start p-5 sm:p-6 bg-white/90 hover:bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-300 group relative overflow-hidden"
        >
          <!-- Subtle top accent bar on hover -->
          <div class="absolute top-0 left-0 right-0 h-1 bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <!-- Feature Icon: In a round icon container with subtle red tint -->
          <div class="w-12 h-12 rounded-xl bg-red-50 border border-red-100/80 flex items-center justify-center text-red-600 mb-4 group-hover:scale-105 group-hover:bg-red-600 group-hover:text-white transition-all duration-300 shrink-0">
            <img
              :src="getFeatureIconUrl(item, idx)"
              :alt="item.title"
              class="w-6 h-6 max-w-6 max-h-6 object-contain group-hover:brightness-0 group-hover:invert transition-all duration-300"
              loading="lazy"
            />
          </div>

          <!-- Feature Title -->
          <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-snug mb-2 group-hover:text-red-700 transition-colors">
            {{ item.title }}
          </h3>

          <!-- Feature Description from Brochure Image 1 -->
          <p v-if="item.description" class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
