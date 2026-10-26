<script setup lang="ts">
import { ref } from 'vue'
import { FileText, ZoomIn, Box, Image as ImageIcon } from 'lucide-vue-next'
import type { RoofingAtapDetail } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

const props = defineProps<{
  product: RoofingAtapDetail
}>()

const activeTab = ref<'3d' | 'diagram' | 'spekGraphic'>(props.product.glbModel ? '3d' : 'diagram')
const isModalOpen = ref(false)
const modalImageSrc = ref('')
const modalImageTitle = ref('')

const openImageModal = (src: string, title: string) => {
  modalImageSrc.value = src
  modalImageTitle.value = title
  isModalOpen.value = true
}
</script>

<template>
  <section id="spesifikasi" class="py-16 lg:py-20 bg-slate-50 border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <FileText class="w-3.5 h-3.5" />
          <span>{{ t('product_page.tech_data_profile') }}</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          {{ t('product_page.tech_specs') }} {{ product.title }}
        </h2>
        <p class="text-center text-sm sm:text-base text-slate-600">
          {{ locale === 'en' ? 'High precision standards certified to SNI 4096:2007 with proven quality Zinium aluminium-zinc coated steel.' : 'Standar ukuran presisi tinggi berstandar SNI 4096:2007 dengan bahan baku baja lapis aluminium seng Zinium berkualitas teruji.' }}
        </p>
      </div>

      <!-- Quick Metrics Grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs text-center flex flex-col items-center">
          <div class="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center mb-3">
            <img src="/assets/img/icon/measure 1 [Vectorized].png" class="w-6 h-6 object-contain" alt="" />
          </div>
          <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">{{ t('product_page.effective_width') }}</span>
          <span class="text-base sm:text-lg font-extrabold text-slate-900 mt-1">{{ translateProductText(product.lebarEfektif, locale) }}</span>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs text-center flex flex-col items-center">
          <div class="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
            <img src="/assets/img/icon/thickness 1 [Vectorized].png" class="w-6 h-6 object-contain" alt="" />
          </div>
          <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">{{ t('product_page.standard_thickness') }}</span>
          <span class="text-base sm:text-lg font-extrabold text-slate-900 mt-1">{{ translateProductText(product.tebalStandar, locale) }}</span>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs text-center flex flex-col items-center">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3">
            <img src="/assets/img/icon/corner 1.png" class="w-6 h-6 object-contain" alt="" />
          </div>
          <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">{{ t('product_page.min_slope') }}</span>
          <span class="text-base sm:text-lg font-extrabold text-slate-900 mt-1">{{ translateProductText(product.kemiringanMin, locale) }}</span>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs text-center flex flex-col items-center">
          <div class="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-3">
            <img src="/assets/img/icon/certificate 1.png" class="w-6 h-6 object-contain" alt="" />
          </div>
          <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">{{ t('product_page.steel_material') }}</span>
          <span class="text-xs sm:text-sm font-extrabold text-slate-900 mt-1">Zinium G550 (55% Al)</span>
        </div>
      </div>

      <!-- Main Specifications & Diagram Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Left: Interactive Visual Box (3D Model / Technical Drawing) -->
        <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden flex flex-col justify-between">
          <div>
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-4 gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ t('product_page.tech_visual_3d') }}</h3>
                <p class="text-xs text-slate-500">{{ t('product_page.rotate_3d_or_diagram') }}</p>
              </div>

              <!-- View Switcher Tabs -->
              <div class="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold">
                <button
                  v-if="product.glbModel"
                  @click="activeTab = '3d'"
                  type="button"
                  class="px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  :class="activeTab === '3d' ? 'bg-white text-slate-900 shadow-2xs font-extrabold text-[#E31E24]' : 'text-slate-600 hover:text-slate-900'"
                >
                  <Box class="w-3.5 h-3.5" />
                  <span>{{ t('product_page.interactive_3d') }}</span>
                </button>

                <button
                  @click="activeTab = 'diagram'"
                  type="button"
                  class="px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  :class="activeTab === 'diagram' ? 'bg-white text-slate-900 shadow-2xs font-extrabold text-[#E31E24]' : 'text-slate-600 hover:text-slate-900'"
                >
                  <ImageIcon class="w-3.5 h-3.5" />
                  <span>{{ t('product_page.profile_cross_section') }}</span>
                </button>

                <button
                  v-if="product.spekGraphicImage"
                  @click="activeTab = 'spekGraphic'"
                  type="button"
                  class="px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  :class="activeTab === 'spekGraphic' ? 'bg-white text-slate-900 shadow-2xs font-extrabold text-[#E31E24]' : 'text-slate-600 hover:text-slate-900'"
                >
                  <FileText class="w-3.5 h-3.5" />
                  <span>{{ t('product_page.spec_detail') }}</span>
                </button>
              </div>
            </div>

            <!-- View 1: 3D Model Viewer -->
            <div
              v-if="activeTab === '3d' && product.glbModel"
              class="relative p-2 sm:p-4 flex items-center justify-center min-h-[330px]"
            >
              <model-viewer
                :src="product.glbModel"
                loading="auto"
                camera-controls
                auto-rotate
                auto-rotate-delay="1500"
                rotation-per-second="20deg"
                exposure="1.08"
                shadow-intensity="1"
                shadow-softness="0.8"
                touch-action="pan-y"
                alt="Model 3D Interaktif Atap KENCANA"
                class="w-full h-[320px] bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
              ></model-viewer>

              <div class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-semibold flex items-center gap-1.5 pointer-events-none">
                <Box class="w-3 h-3 text-red-400" />
                <span>{{ t('product_page.drag_rotate_360') }}</span>
              </div>
            </div>

            <!-- View 2: Cross-Section Diagram Image -->
            <div
              v-else-if="activeTab === 'diagram'"
              class="relative bg-slate-50 rounded-xl p-4 sm:p-6 flex items-center justify-center min-h-[330px] border border-dashed border-slate-200 group"
            >
              <img
                :src="product.diagramImage"
                :alt="`Gambar Potongan Profil Melintang ${product.title}`"
                class="max-h-[300px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <button
                @click="openImageModal(product.diagramImage, `Gambar Potongan Profil ${product.title}`)"
                type="button"
                :aria-label="t('product_page.zoom_in')"
                class="absolute bottom-3 right-3 p-2 bg-white/95 hover:bg-white text-slate-700 rounded-lg shadow-sm border border-slate-200 transition-colors cursor-pointer"
              >
                <ZoomIn class="w-4 h-4" />
              </button>
            </div>

            <!-- View 3: Spek Graphic Graphic Image -->
            <div
              v-else-if="activeTab === 'spekGraphic' && product.spekGraphicImage"
              class="relative bg-slate-50 rounded-xl p-4 sm:p-6 flex items-center justify-center min-h-[330px] border border-dashed border-slate-200 group"
            >
              <img
                :src="product.spekGraphicImage"
                :alt="`Grafik Parameter Spesifikasi ${product.title}`"
                class="max-h-[300px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <button
                @click="openImageModal(product.spekGraphicImage, `Grafik Parameter Spesifikasi ${product.title}`)"
                type="button"
                :aria-label="t('product_page.zoom_in')"
                class="absolute bottom-3 right-3 p-2 bg-white/95 hover:bg-white text-slate-700 rounded-lg shadow-sm border border-slate-200 transition-colors cursor-pointer"
              >
                <ZoomIn class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div class="mt-4 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2.5">
            <svg class="w-4 h-4 text-amber-700 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
            <div class="leading-relaxed">
              <strong>{{ locale === 'en' ? 'Fabrication Note:' : 'Catatan Pabrikasi:' }}</strong> {{ locale === 'en' ? 'Sheet length is custom produced according to on-site project orders (cut-to-length) to minimize longitudinal laps and prevent leakage risks.' : 'Panjang lembaran diproduksi secara custom sesuai pesanan proyek di lokasi (cut-to-length) guna meminimalisir sambungan memanjang dan mencegah risiko kebocoran.' }}
            </div>
          </div>
        </div>

        <!-- Right: Technical Specification Table -->
        <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div class="pb-4 border-b border-slate-100 mb-4 flex items-center justify-between">
            <div>
              <h3 class="text-base font-bold text-slate-900">{{ locale === 'en' ? 'Specification Parameter Table' : 'Tabel Parameter Spesifikasi' }}</h3>
              <p class="text-xs text-slate-500">{{ locale === 'en' ? 'SNI certified material specifications' : 'Spesifikasi material berstandar SNI' }}</p>
            </div>
            <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
              {{ locale === 'en' ? 'SNI 4096:2007 Verified' : 'SNI 4096:2007 Terverifikasi' }}
            </span>
          </div>

          <div class="divide-y divide-slate-100 overflow-hidden">
            <div
              v-for="(spec, index) in product.spesifikasi"
              :key="index"
              class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 hover:bg-slate-50/80 px-2 rounded-lg transition-colors"
            >
              <span class="text-xs font-semibold text-slate-600 sm:w-2/5">{{ translateProductText(spec.label, locale) }}</span>
              <span class="text-xs sm:text-sm font-bold text-slate-900 sm:w-3/5 text-left sm:text-right">{{ translateProductText(spec.value, locale) }}</span>
            </div>
          </div>

          <!-- Bottom CTA Action inside spec card -->
          <div class="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div class="text-xs text-slate-500">
              {{ t('product_page.need_custom_coating') }}
            </div>
            <a
              href="https://wa.me/6281131158000"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-[#E31E24] text-white text-xs font-bold transition-colors"
            >
              <span>{{ t('product_page.contact_tech_team') }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Image Modal for Full View -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="isModalOpen = false"
    >
      <div class="bg-white rounded-2xl p-4 sm:p-5 max-w-xl sm:max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative">
        <div class="flex items-center justify-between pb-2.5 border-b border-slate-200 mb-3">
          <h4 class="font-bold text-slate-900 text-xs sm:text-sm truncate pr-2">{{ modalImageTitle }}</h4>
          <button
            @click="isModalOpen = false"
            class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
        <div class="flex items-center justify-center bg-slate-50/70 rounded-xl p-3 sm:p-4 overflow-auto flex-1 select-none" @contextmenu.prevent>
          <img
            :src="modalImageSrc"
            :alt="modalImageTitle"
            class="max-h-[44vh] sm:max-h-[50vh] w-auto object-contain select-none"
            draggable="false"
            @contextmenu.prevent
          />
        </div>
      </div>
    </div>
  </section>
</template>
