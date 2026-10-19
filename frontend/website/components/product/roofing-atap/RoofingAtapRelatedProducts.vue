<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, Layers } from 'lucide-vue-next'
import { useRoofingAtapDetailProducts } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

const props = defineProps<{
  currentProductId: string
}>()

const { allProductList } = useRoofingAtapDetailProducts()

const otherProducts = computed(() => {
  return allProductList.filter(p => p.id !== props.currentProductId)
})
</script>

<template>
  <section id="produk-lainnya" class="py-16 lg:py-20 bg-white border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-2">
            <Layers class="w-3.5 h-3.5" />
            <span>{{ t('product_page.kencana_roof_catalog') }}</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {{ t('product_page.other_roof_variants') }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 mt-1">
            {{ locale === 'en' ? 'Choose roofing profiles according to your project span, slope, and architectural aesthetics.' : 'Pilih profil atap sesuai kebutuhan bentang, kemiringan, dan estetika arsitektur proyek Anda.' }}
          </p>
        </div>

        <NuxtLink
          to="/produk-roofing-wailling-atap"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#E31E24] hover:text-red-700 transition-colors"
        >
          <span>{{ t('product_page.view_all_roofing_walling') }}</span>
          <ArrowRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <!-- Other Products Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        <NuxtLink
          v-for="item in otherProducts"
          :key="item.id"
          :to="`/${item.slug}`"
          class="bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between hover:border-red-300 hover:shadow-md transition-all duration-200 group"
        >
          <div>
            <div class="w-full aspect-4/3 rounded-xl bg-white p-3 flex items-center justify-center mb-3.5 border border-slate-100 group-hover:border-red-100">
              <img
                :src="item.heroImage"
                :alt="item.title"
                class="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              {{ item.codeName }}
            </span>
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#E31E24] transition-colors leading-snug mb-1">
              {{ item.title }}
            </h3>
            <p class="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
              {{ translateProductText(item.tagline, locale) }}
            </p>
          </div>

          <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-[#E31E24]">
            <span>{{ locale === 'en' ? 'Profile Details' : 'Detail Profil' }}</span>
            <ArrowRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
