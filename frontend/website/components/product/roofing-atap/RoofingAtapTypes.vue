<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import type { RoofingAtapTypeItem } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

defineProps<{
  types?: RoofingAtapTypeItem[]
  productTitle: string
}>()
</script>

<template>
  <section id="tipe" class="py-16 lg:py-20 bg-white border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <img src="/assets/img/icon/pattern-2 1 [Vectorized].png" alt="Varian" class="w-3.5 h-3.5 object-contain" />
          <span>{{ t('product_page.types_size_variants') }}</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          {{ t('product_page.type_choices') }} {{ productTitle }}
        </h2>
        <p class="text-center text-sm sm:text-base text-slate-600">
          {{ locale === 'en' ? 'Available in modular width options to suit building spans, assembly speed, and your project budget efficiency.' : 'Tersedia dalam varian ukuran lebar modular untuk menyesuaikan bentang bangunan, kecepatan waktu perakitan, dan efisiensi anggaran proyek Anda.' }}
        </p>
      </div>

      <!-- Types Cards Grid -->
      <div
        v-if="types && types.length"
        class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto"
      >
        <div
          v-for="(item, idx) in types"
          :key="idx"
          class="bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm hover:shadow-md hover:border-red-300 transition-all duration-300 flex flex-col justify-between group"
        >
          <div>
            <div class="flex items-center justify-between gap-3 mb-4">
              <span class="px-3 py-1 rounded-full bg-[#E31E24] text-white text-[11px] font-extrabold tracking-wider uppercase">
                {{ item.code }}
              </span>
              <span class="text-xs font-semibold text-slate-500">
                Standar SNI Zinium
              </span>
            </div>

            <h3 class="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-[#E31E24] transition-colors mb-3">
              {{ item.name }}
            </h3>

            <div class="space-y-2.5 my-5 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div class="flex items-center justify-between text-xs sm:text-sm">
                <span class="text-slate-500 flex items-center gap-1.5 font-medium">
                  <img src="/assets/img/icon/measure 1 [Vectorized].png" alt="Lebar" class="w-4 h-4 object-contain" />
                  <span>{{ t('product_page.effective_width') }}:</span>
                </span>
                <span class="font-extrabold text-slate-900">{{ item.lebarEfektif }}</span>
              </div>
              <div class="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-slate-100">
                <span class="text-slate-500 flex items-center gap-1.5 font-medium">
                  <img src="/assets/img/icon/thickness 1 [Vectorized].png" alt="Tinggi Gelombang" class="w-4 h-4 object-contain" />
                  <span>{{ locale === 'en' ? 'Rib Height:' : 'Tinggi Gelombang:' }}</span>
                </span>
                <span class="font-extrabold text-slate-900">{{ item.tinggiGelombang }}</span>
              </div>
            </div>

            <div class="text-xs text-slate-600 leading-relaxed">
              <strong class="text-slate-900 block mb-1">{{ locale === 'en' ? 'Recommended Application:' : 'Aplikasi Rekomendasi:' }}</strong>
              {{ item.aplikasi }}
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
            <div class="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              <span>{{ locale === 'en' ? 'Tested Precision' : 'Presisi Teruji' }}</span>
            </div>
            <a
              href="https://wa.me/6281131158000"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors"
            >
              <span>{{ locale === 'en' ? 'Request Sample & Brochure' : 'Minta Sampel & Brosur' }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      <!-- Single Type Info Card if no multiple variants -->
      <div
        v-else
        class="max-w-2xl mx-auto bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 text-center"
      >
        <h3 class="text-lg font-bold text-slate-900 mb-2">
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
