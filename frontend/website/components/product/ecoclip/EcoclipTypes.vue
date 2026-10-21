<script setup lang="ts">
import type { EcoclipTypeItem } from '~/composables/useEcoclipProduct'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { locale } = useI18n()

defineProps<{
  types: EcoclipTypeItem[]
}>()
</script>

<template>
  <section id="Tipe" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          {{ locale === 'en' ? 'Modular Variants' : 'Varian Modular' }}
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ locale === 'en' ? 'Ecoclip Profile Types' : 'Pilihan Tipe Ecoclip' }}
        </h2>
        <p class="text-center text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ locale === 'en' ? 'Available in modular width options to suit building spans, assembly speed, and your project budget efficiency.' : 'Tersedia dalam varian ukuran lebar efektif untuk menyesuaikan bentang bangunan, kecepatan waktu perakitan, dan efisiensi anggaran proyek Anda.' }}
        </p>
      </div>

      <!-- Types Cards Grid (Pure HTML Code) -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8 max-w-4xl mx-auto items-stretch">
        <div
          v-for="item in types"
          :key="item.code"
          class="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-3.5 sm:p-6 lg:p-8 flex flex-col justify-between hover:shadow-md hover:border-red-300 transition-all duration-300 group"
        >
          <div>
            <div class="flex items-center justify-between gap-1.5 sm:gap-3 mb-2 sm:mb-4">
              <span class="px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#E31E24] text-white text-[9px] sm:text-[11px] font-extrabold tracking-wider uppercase truncate">
                {{ item.code }}
              </span>
              <span class="text-[9px] sm:text-xs font-semibold text-slate-500 shrink-0">
                {{ locale === 'en' ? 'SNI Zinium' : 'Standar SNI' }}
              </span>
            </div>

            <h3 class="text-xs sm:text-xl lg:text-2xl font-black text-slate-900 group-hover:text-[#E31E24] transition-colors mb-2 sm:mb-4 leading-snug line-clamp-2">
              {{ item.name }}
            </h3>

            <!-- Dimension Metrics Box in Pure HTML -->
            <div class="space-y-1.5 sm:space-y-2.5 my-2.5 sm:my-4 bg-slate-50 p-2.5 sm:p-4 rounded-lg sm:rounded-xl border border-slate-200/80">
              <div class="flex items-center justify-between text-[10px] sm:text-xs lg:text-sm gap-1">
                <span class="text-slate-500 flex items-center gap-1 sm:gap-1.5 font-medium truncate">
                  <img src="/assets/img/icon/measure 1 [Vectorized].png" alt="Lebar" class="w-3 h-3 sm:w-4 sm:h-4 object-contain shrink-0" />
                  <span class="truncate">{{ locale === 'en' ? 'Effective Width:' : 'Lebar Efektif:' }}</span>
                </span>
                <span class="font-extrabold text-slate-900 shrink-0">{{ item.lebarEfektif || (item as any).lebar_efektif || '-' }}</span>
              </div>
              <div class="flex items-center justify-between text-[10px] sm:text-xs lg:text-sm pt-1.5 sm:pt-2 border-t border-slate-200/60 gap-1">
                <span class="text-slate-500 flex items-center gap-1 sm:gap-1.5 font-medium truncate">
                  <img src="/assets/img/icon/thickness 1 [Vectorized].png" alt="Tinggi Gelombang" class="w-3 h-3 sm:w-4 sm:h-4 object-contain shrink-0" />
                  <span class="truncate">{{ locale === 'en' ? 'Rib Height:' : 'Tinggi Gelombang:' }}</span>
                </span>
                <span class="font-extrabold text-slate-900 shrink-0">{{ item.tinggiGelombang || (item as any).tinggi_gelombang || '-' }}</span>
              </div>
            </div>

            <div class="text-[10px] sm:text-xs text-slate-600 leading-relaxed mt-2 sm:mt-4">
              <strong class="text-slate-900 block mb-0.5 sm:mb-1">{{ locale === 'en' ? 'Recommended Application:' : 'Aplikasi Rekomendasi:' }}</strong>
              <p class="line-clamp-3 sm:line-clamp-none">{{ translateProductText(item.aplikasi, locale) }}</p>
            </div>
          </div>

          <div class="mt-3 sm:mt-6 pt-2.5 sm:pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
            <div class="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold text-emerald-600">
              <svg class="w-3 h-3 sm:w-4 sm:h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              <span>{{ locale === 'en' ? 'Tested' : 'Presisi Teruji' }}</span>
            </div>
            <a
              href="https://wa.me/6281131158000"
              target="_blank"
              rel="noopener noreferrer"
              class="text-[10px] sm:text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors inline-flex items-center gap-0.5"
            >
              <span>{{ locale === 'en' ? 'Consultation »' : 'Konsultasi Proyek »' }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

