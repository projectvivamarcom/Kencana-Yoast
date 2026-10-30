<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ArrowRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'
import { resolveProductTechImage, resolveProductRoute, type ProductTechItem } from '~/utils/productTechImages'

const { t, locale } = useI18n()
const route = useRoute()

export interface RoofingTypeItem extends ProductTechItem {
  name: string
  code?: string
  lebarEfektif: string
  tinggiGelombang: string
  aplikasi: string
  technicalImage?: string
  route?: string
  href?: string
}

const props = defineProps<{
  productTitle: string
  types: RoofingTypeItem[]
  heightLabel?: string
  technicalImage?: string
  productRoute?: string
}>()

const getTechImage = (item: RoofingTypeItem) => {
  return resolveProductTechImage(item, props.technicalImage, route.path)
}

const getRoute = (item: RoofingTypeItem) => {
  return resolveProductRoute(item, props.productRoute, route.path)
}
</script>

<template>
  <section id="Tipe" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto space-y-2">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ locale === 'en' ? `${productTitle} Type Options` : `Pilihan Tipe ${productTitle}` }}
        </h2>
      </div>

      <!-- Types Cards Grid (Pure HTML Code) -->
      <div
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid gap-3 sm:gap-6 lg:gap-8 mx-auto items-stretch"
        :class="types.length === 3 ? 'grid-cols-2 md:grid-cols-3 max-w-6xl' : types.length > 1 ? 'grid-cols-2 max-w-4xl' : 'grid-cols-1 max-w-2xl'"
      >
        <div
          v-for="item in types"
          :key="item.code || item.name"
          class="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-3.5 sm:p-6 lg:p-8 flex flex-col justify-between hover:shadow-md hover:border-red-300 transition-all duration-300 group"
        >
          <div>
            <!-- Technical Image with Route Link -->
            <NuxtLink
              :to="getRoute(item)"
              class="block mb-3.5 sm:mb-5 bg-slate-50/80 hover:bg-slate-100 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-slate-200/80 transition-all duration-300 group/img flex items-center justify-center overflow-hidden aspect-16/9 sm:aspect-2/1"
              :title="locale === 'en' ? `View ${item.name} details` : `Lihat detail ${item.name}`"
            >
              <img
                :src="getTechImage(item)"
                :alt="`Gambar Teknis ${item.name}`"
                class="max-h-full max-w-full object-contain transition-transform duration-300 group-hover/img:scale-105"
                loading="lazy"
              />
            </NuxtLink>

            <NuxtLink :to="getRoute(item)" class="block group/title">
              <h3 class="text-xs sm:text-xl lg:text-2xl font-normal text-slate-900 group-hover/title:text-[#E31E24] transition-colors mb-2 sm:mb-4 leading-snug line-clamp-2">
                {{ translateProductText(item.name, locale) }}
              </h3>
            </NuxtLink>

            <!-- Dimension Metrics Box in Pure HTML -->
            <div class="space-y-1.5 sm:space-y-2.5 my-2.5 sm:my-4 bg-slate-50 p-2.5 sm:p-4 rounded-lg sm:rounded-xl border border-slate-200/80">
              <div class="flex items-center justify-between text-[10px] sm:text-xs lg:text-sm gap-1">
                <span class="text-slate-500 flex items-center gap-1 sm:gap-1.5 font-normal truncate">
                  <img src="/assets/img/icon/measure 1 [Vectorized].png" alt="Lebar" class="w-3 h-3 sm:w-4 sm:h-4 object-contain shrink-0" />
                  <span class="truncate">{{ t('roofing_shared.effective_width') }}:</span>
                </span>
                <span class="font-normal text-slate-900 shrink-0">{{ translateProductText(item.lebarEfektif, locale) }}</span>
              </div>
              <div class="flex items-center justify-between text-[10px] sm:text-xs lg:text-sm pt-1.5 sm:pt-2 border-t border-slate-200/60 gap-1">
                <span class="text-slate-500 flex items-center gap-1 sm:gap-1.5 font-normal truncate">
                  <img src="/assets/img/icon/thickness 1 [Vectorized].png" alt="Tinggi Gelombang" class="w-3 h-3 sm:w-4 sm:h-4 object-contain shrink-0" />
                  <span class="truncate">{{ heightLabel || t('roofing_shared.wave_height') }}:</span>
                </span>
                <span class="font-normal text-slate-900 shrink-0">{{ translateProductText(item.tinggiGelombang, locale) }}</span>
              </div>
            </div>

            <div class="text-[10px] sm:text-xs text-slate-600 leading-relaxed mt-2 sm:mt-4">
              <strong class="text-slate-900 block mb-0.5 sm:mb-1">{{ t('roofing_shared.recommended_app') }}:</strong>
              <p class="line-clamp-3 sm:line-clamp-none">{{ translateProductText(item.aplikasi, locale) }}</p>
            </div>
          </div>

          <div class="mt-3 sm:mt-6 pt-2.5 sm:pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
            <NuxtLink
              :to="getRoute(item)"
              class="text-[10px] sm:text-xs font-bold text-slate-700 hover:text-[#E31E24] transition-colors inline-flex items-center gap-1 group/btn"
            >
              <span>{{ locale === 'en' ? 'Product Details' : 'Detail Produk' }}</span>
              <ArrowRight class="w-3 h-3 transition-transform group-hover/btn:translate-x-0.5" />
            </NuxtLink>
            <a
              href="https://wa.me/6281131158000"
              target="_blank"
              rel="noopener noreferrer"
              class="text-[10px] sm:text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors inline-flex items-center gap-0.5"
            >
              <span>{{ t('roofing_shared.project_consultation') }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
