<script setup lang="ts">
import { ref } from 'vue'
import { ChevronRight, ArrowRight, ChevronsRight, ZoomIn, X, FileImage } from 'lucide-vue-next'
import type { RoofingAtapDetail } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

const props = defineProps<{
  product: RoofingAtapDetail
}>()

const isTechnicalModalOpen = ref(false)
</script>

<template>
  <section class="w-full bg-slate-900 text-white pt-24 sm:pt-28 pb-14 lg:pb-16 relative overflow-hidden">
    <!-- Subtle Background Gradient and Pattern -->
    <div class="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#E31E24_1px,transparent_1px)] [background-size:16px_16px]"></div>
    <div class="absolute -top-40 -right-40 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none"></div>

    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <!-- Breadcrumb Nav -->
      <nav class="flex items-center gap-2 text-xs sm:text-sm text-slate-400 font-medium mb-6" aria-label="Breadcrumb">
        <NuxtLink to="/produk" class="hover:text-white transition-colors">
          {{ t('breadcrumb.products') }}
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-500" />
        <NuxtLink to="/produk-roofing-wailling-atap" class="hover:text-white transition-colors">
          Roofing &amp; Walling
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-500" />
        <NuxtLink to="/produk-roofing-wailling-atap" class="hover:text-white transition-colors">
          {{ locale === 'en' ? 'Roof' : 'Atap' }}
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-500" />
        <span class="text-red-400 font-bold" aria-current="page">
          {{ product.title }}
        </span>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <!-- Left Content Column -->
        <div class="lg:col-span-7">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/80 text-red-400 text-xs font-bold tracking-wider uppercase mb-4 border border-red-800/60">
            <span class="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse"></span>
            {{ translateProductText(product.categoryBadge, locale) }}
          </div>

          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-normal tracking-normal text-white mb-3 leading-tight">
            {{ product.title }} <span class="text-[#E31E24]">KENCANA</span>
          </h1>

          <p class="text-base sm:text-lg font-semibold text-red-300 mb-4">
            {{ translateProductText(product.tagline, locale) }}
          </p>

          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal mb-5 max-w-2xl">
            {{ translateProductText(product.description, locale) }}
          </p>

          <!-- Authentic Live Quote Callout Highlight with 'Gambar Teknis' Button -->
          <div class="p-4 sm:p-5 rounded-xl bg-slate-800/90 border-l-4 border-[#E31E24] mb-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
              {{ translateProductText(product.quoteHighlight, locale) }}
            </div>
            <button
              @click="isTechnicalModalOpen = true"
              type="button"
              class="shrink-0 btn-figma btn-figma-white !text-xs !py-2 !px-4"
            >
              <FileImage class="w-3.5 h-3.5" />
              <span>{{ t('product_page.technical_drawing') }}</span>
              <ChevronsRight class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Key Highlights Badges -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <div class="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">{{ t('product_page.sni_standard') }}</div>
              <div class="text-xs sm:text-sm font-bold text-white mt-0.5">SNI 4096:2007</div>
            </div>
            <div class="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">{{ t('product_page.steel_material') }}</div>
              <div class="text-xs sm:text-sm font-bold text-white mt-0.5">Zinium G550</div>
            </div>
            <div class="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">{{ t('product_page.effective_width') }}</div>
              <div class="text-xs sm:text-sm font-bold text-white mt-0.5">{{ translateProductText(product.lebarEfektif, locale) }}</div>
            </div>
            <div class="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">{{ t('product_page.min_slope') }}</div>
              <div class="text-xs sm:text-sm font-bold text-white mt-0.5">{{ translateProductText(product.kemiringanMin, locale) }}</div>
            </div>
          </div>

          <!-- CTA Buttons -->
          <div class="flex flex-wrap items-center gap-3.5">
            <a
              href="https://wa.me/6281131158000"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-figma btn-figma-red group"
            >
              <span>{{ t('product_page.consult_quotation') }}</span>
              <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#spesifikasi"
              class="btn-figma btn-figma-white"
            >
              <span>{{ locale === 'en' ? 'Specifications & 3D' : 'Spesifikasi & 3D' }}</span>
            </a>
            <a
              v-if="product.typesList && product.typesList.length"
              href="#tipe"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs sm:text-sm transition-colors border border-slate-700/80"
            >
              <span>{{ locale === 'en' ? 'Profile Types' : 'Pilihan Tipe' }}</span>
            </a>
            <a
              href="#warna"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-transparent hover:bg-white/10 text-slate-300 hover:text-white text-xs sm:text-sm font-medium transition-colors"
            >
              <span>{{ locale === 'en' ? 'Color Options' : 'Pilihan Warna' }}</span>
            </a>
          </div>
        </div>

        <!-- Right Visual Showcase Column -->
        <div class="lg:col-span-5 flex flex-col items-center">
          <div class="w-full aspect-[4/3] rounded-3xl bg-gradient-to-b from-slate-800/90 to-slate-900/90 p-6 sm:p-8 flex items-center justify-center border border-slate-700/80 shadow-2xl relative group overflow-hidden">
            <img
              :src="product.heroImage"
              :alt="`Profil Atap ${product.title}`"
              class="w-auto h-auto max-w-[90%] max-h-[85%] object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-105"
            />
            <!-- Model Code Tag -->
            <div class="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              <div class="px-3 py-1 rounded-lg bg-slate-950/85 backdrop-blur-xs text-xs font-bold text-white border border-slate-700/60">
                <span>{{ product.codeName }}</span>
                <span class="text-[10px] text-slate-400 block font-normal">{{ locale === 'en' ? 'SNI Rust & Leak Warranty' : 'Garansi Karat & Bocor SNI' }}</span>
              </div>
              <span class="px-2.5 py-1 rounded-md bg-[#E31E24] text-[10px] font-extrabold text-white uppercase tracking-wider">
                {{ locale === 'en' ? 'Authentic Profile' : 'Profil Asli' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Technical Drawing Modal Lightbox -->
    <div
      v-if="isTechnicalModalOpen"
      class="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      @click.self="isTechnicalModalOpen = false"
    >
      <div class="bg-white text-slate-900 rounded-2xl max-w-xl sm:max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
        <div class="flex items-center justify-between p-3.5 sm:p-4 border-b border-slate-200">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-red-50 text-[#E31E24] flex items-center justify-center shrink-0">
              <FileImage class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h3 class="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                {{ locale === 'en' ? 'Technical Drawing & Dimensions ' + product.title : 'Gambar Teknis & Dimensi ' + product.title }}
              </h3>
              <p class="text-[11px] text-slate-500 truncate">{{ locale === 'en' ? 'Original KENCANA roll-forming fabrication standard' : 'Standar pabrikasi roll-forming orisinal KENCANA' }}</p>
            </div>
          </div>
          <button
            @click="isTechnicalModalOpen = false"
            type="button"
            class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
            :aria-label="t('product_page.close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-4 sm:p-5 bg-slate-50 flex-1 overflow-auto flex items-center justify-center min-h-[200px] select-none" @contextmenu.prevent>
          <img
            :src="product.technicalDrawingImage || product.diagramImage"
            :alt="`Gambar Teknis ${product.title}`"
            class="max-h-[44vh] sm:max-h-[50vh] w-auto object-contain rounded-xl shadow-sm border border-slate-200/80 select-none"
            draggable="false"
            @contextmenu.prevent
          />
        </div>

        <div class="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <span>{{ locale === 'en' ? 'Custom lengths (cut-to-length) available according to your project construction span.' : 'Tersedia panjang custom (cut-to-length) sesuai ukuran bentang konstruksi proyek Anda.' }}</span>
          <a
            href="https://wa.me/6281131158000"
            target="_blank"
            rel="noopener noreferrer"
            class="px-5 py-2 rounded-xl bg-[#E31E24] hover:bg-red-700 text-white font-bold transition-colors"
          >
            {{ locale === 'en' ? 'Request Project Quote' : 'Minta Penawaran Proyek' }}
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
