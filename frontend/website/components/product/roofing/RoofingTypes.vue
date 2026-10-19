<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

export interface RoofingTypeItem {
  name: string
  code: string
  lebarEfektif: string
  tinggiGelombang: string
  aplikasi: string
}

defineProps<{
  productTitle: string
  types: RoofingTypeItem[]
  heightLabel?: string
}>()
</script>

<template>
  <section id="Tipe" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          {{ t('roofing_shared.modular_variants') }}
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ locale === 'en' ? `${productTitle} Type Options` : `Pilihan Tipe ${productTitle}` }}
        </h2>
        <p class="text-center text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ t('roofing_shared.type_options_desc') }}
        </p>
      </div>

      <!-- Types Cards Grid (Pure HTML Code) -->
      <div
        class="grid gap-6 lg:gap-8 mx-auto items-stretch"
        :class="types.length === 3 ? 'grid-cols-1 md:grid-cols-3 max-w-6xl' : types.length > 1 ? 'grid-cols-1 md:grid-cols-2 max-w-4xl' : 'grid-cols-1 max-w-2xl'"
      >
        <div
          v-for="item in types"
          :key="item.code"
          class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between hover:shadow-md hover:border-red-300 transition-all duration-300 group"
        >
          <div>
            <div class="flex items-center justify-between gap-3 mb-4">
              <span class="px-3 py-1 rounded-full bg-[#E31E24] text-white text-[11px] font-extrabold tracking-wider uppercase">
                {{ item.code }}
              </span>
              <span class="text-xs font-semibold text-slate-500">
                {{ t('roofing_shared.sni_standard_label') }}
              </span>
            </div>

            <h3 class="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-[#E31E24] transition-colors mb-4">
              {{ item.name }}
            </h3>

            <!-- Dimension Metrics Box in Pure HTML -->
            <div class="space-y-2.5 my-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <div class="flex items-center justify-between text-xs sm:text-sm">
                <span class="text-slate-500 flex items-center gap-1.5 font-medium">
                  <img src="/assets/img/icon/measure 1 [Vectorized].png" alt="Lebar" class="w-4 h-4 object-contain" />
                  <span>{{ t('roofing_shared.effective_width') }}:</span>
                </span>
                <span class="font-extrabold text-slate-900">{{ item.lebarEfektif }}</span>
              </div>
              <div class="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-slate-200/60">
                <span class="text-slate-500 flex items-center gap-1.5 font-medium">
                  <img src="/assets/img/icon/thickness 1 [Vectorized].png" alt="Tinggi Gelombang" class="w-4 h-4 object-contain" />
                  <span>{{ heightLabel || t('roofing_shared.wave_height') }}:</span>
                </span>
                <span class="font-extrabold text-slate-900">{{ item.tinggiGelombang }}</span>
              </div>
            </div>

            <div class="text-xs text-slate-600 leading-relaxed mt-4">
              <strong class="text-slate-900 block mb-1">{{ t('roofing_shared.recommended_app') }}:</strong>
              {{ translateProductText(item.aplikasi, locale) }}
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <div class="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              <span>{{ t('roofing_shared.tested_sni') }}</span>
            </div>
            <a
              href="https://wa.me/6281131158000"
              target="_blank"
              rel="noopener noreferrer"
              class="text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors"
            >
              {{ t('roofing_shared.project_consultation') }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
