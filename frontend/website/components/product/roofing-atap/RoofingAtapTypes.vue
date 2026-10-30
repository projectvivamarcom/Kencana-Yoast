<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ArrowRight } from 'lucide-vue-next'
import type { RoofingAtapTypeItem } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'
import { resolveProductTechImage, resolveProductRoute } from '~/utils/productTechImages'

const { t, locale } = useI18n()
const route = useRoute()

const props = defineProps<{
  types?: RoofingAtapTypeItem[]
  productTitle: string
  technicalImage?: string
  productRoute?: string
}>()

const getTechImage = (item: any) => {
  return resolveProductTechImage(item, props.technicalImage, route.path)
}

const getRoute = (item: any) => {
  return resolveProductRoute(item, props.productRoute, route.path)
}
</script>

<template>
  <section id="tipe" class="py-16 lg:py-20 bg-white border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          {{ t('product_page.type_choices') }} {{ productTitle }}
        </h2>
      </div>

      <!-- Types Cards Grid -->
      <div
        v-if="types && types.length"
        class="grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8 max-w-4xl mx-auto items-stretch"
      >
        <div
          v-for="(item, idx) in types"
          :key="idx"
          class="bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-xl sm:rounded-3xl p-3.5 sm:p-6 lg:p-8 border border-slate-200 shadow-sm hover:shadow-md hover:border-red-300 transition-all duration-300 flex flex-col justify-between group"
        >
          <div>
            <!-- Technical Image with Route Link -->
            <NuxtLink
              :to="getRoute(item)"
              class="block mb-3.5 sm:mb-5 bg-white/90 hover:bg-white rounded-lg sm:rounded-2xl p-3 sm:p-4 border border-slate-200/80 transition-all duration-300 group/img flex items-center justify-center overflow-hidden aspect-16/9 sm:aspect-2/1 shadow-2xs"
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
              <h3 class="text-xs sm:text-xl lg:text-2xl font-normal text-slate-900 group-hover/title:text-[#E31E24] transition-colors mb-2 sm:mb-3 leading-snug line-clamp-2">
                {{ item.name }}
              </h3>
            </NuxtLink>

            <div class="space-y-1.5 sm:space-y-2.5 my-2.5 sm:my-5 bg-white p-2.5 sm:p-4 rounded-lg sm:rounded-2xl border border-slate-200/80 shadow-2xs">
              <div class="flex items-center justify-between text-[10px] sm:text-xs lg:text-sm gap-1">
                <span class="text-slate-500 flex items-center gap-1 sm:gap-1.5 font-normal truncate">
                  <img src="/assets/img/icon/measure 1 [Vectorized].png" alt="Lebar" class="w-3 h-3 sm:w-4 sm:h-4 object-contain shrink-0" />
                  <span class="truncate">{{ t('product_page.effective_width') }}:</span>
                </span>
                <span class="font-normal text-slate-900 shrink-0">{{ translateProductText(item.lebarEfektif, locale) }}</span>
              </div>
              <div class="flex items-center justify-between text-[10px] sm:text-xs lg:text-sm pt-1.5 sm:pt-2 border-t border-slate-100 gap-1">
                <span class="text-slate-500 flex items-center gap-1 sm:gap-1.5 font-normal truncate">
                  <img src="/assets/img/icon/thickness 1 [Vectorized].png" alt="Tinggi Gelombang" class="w-3 h-3 sm:w-4 sm:h-4 object-contain shrink-0" />
                  <span class="truncate">{{ locale === 'en' ? 'Rib Height:' : 'Tinggi Gelombang:' }}</span>
                </span>
                <span class="font-normal text-slate-900 shrink-0">{{ translateProductText(item.tinggiGelombang, locale) }}</span>
              </div>
            </div>

            <div class="text-[10px] sm:text-xs text-slate-600 leading-relaxed mt-2 sm:mt-4">
              <strong class="text-slate-900 block mb-0.5 sm:mb-1">{{ locale === 'en' ? 'Recommended Application:' : 'Aplikasi Rekomendasi:' }}</strong>
              <p class="line-clamp-3 sm:line-clamp-none">{{ translateProductText(item.aplikasi, locale) }}</p>
            </div>
          </div>

          <div class="mt-3 sm:mt-6 pt-2.5 sm:pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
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
              class="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors"
            >
              <span>{{ locale === 'en' ? 'Brochure' : 'Minta Sampel' }}</span>
              <ArrowRight class="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </a>
          </div>
        </div>
      </div>

      <!-- Single Type Info Card if no multiple variants -->
      <div
        v-else
        class="max-w-2xl mx-auto bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 text-center"
      >
        <h3 class="text-lg font-normal text-slate-900 mb-2">
          {{ locale === 'en' ? 'Standard Modular Format ' + productTitle : 'Format Standar Modular ' + productTitle }}
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
          {{ locale === 'en' ? 'Products are manufactured with high precision on a custom (cut-to-length) basis according to your project construction span, ensuring easy installation without excessive joints.' : 'Produk diproduksi presisi tinggi secara custom (cut-to-length) sesuai ukuran bentang konstruksi proyek Anda, menjamin kemudahan pemasangan tanpa sambungan berlebih.' }}
        </p>
        <a
          href="https://wa.me/6281131158000"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold hover:bg-red-700 transition-colors"
        >
          <span>{{ locale === 'en' ? 'Consult Custom Dimensions' : 'Konsultasi Ukuran Custom' }}</span>
          <ArrowRight class="w-4 h-4" />
        </a>
      </div>
    </div>
  </section>
</template>
