<script setup lang="ts">
import { ref } from 'vue'
import { Palette, Check, Sparkles, Info } from 'lucide-vue-next'
import type { RoofingAtapColorItem } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

const props = defineProps<{
  colors: RoofingAtapColorItem[]
  productTitle: string
}>()

const selectedColor = ref<RoofingAtapColorItem>(props.colors[0] || {
  id: 'biru-bromo',
  name: 'Biru Bromo',
  code: 'Color Coated Blue',
  image: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png'
})

const selectColor = (color: RoofingAtapColorItem) => {
  selectedColor.value = color
}
</script>

<template>
  <section id="warna" class="py-16 lg:py-20 bg-white border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <Palette class="w-3.5 h-3.5" />
          <span>{{ t('product_page.aesthetics_finishing') }}</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          {{ t('product_page.color_choices') }} {{ productTitle }}
        </h2>
        <p class="text-center text-sm sm:text-base text-slate-600">
          {{ locale === 'en' ? 'Available in 7 elegant oven-baked color coated choices as well as Neutral Zinium variants with corrosion-resistant glittering spangles.' : 'Tersedia dalam 7 pilihan warna elegan berbasis cat oven berkualitas tinggi (color coated) serta varian Netral Zinium dengan spangle berkilau tahan korosi.' }}
        </p>
      </div>

      <!-- Main Showcase + Color Swatches Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- Left: Selected Color Preview Box -->
        <div class="lg:col-span-5 bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col items-center text-center shadow-xs">
          <div class="w-full max-w-[280px] aspect-4/3 rounded-2xl overflow-hidden bg-white shadow-md border border-slate-200/80 mb-5 relative group">
            <img
              :src="selectedColor.image"
              :alt="selectedColor.name"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold flex items-center gap-1">
              <Sparkles class="w-3 h-3 text-amber-400" />
              <span>Color Coated</span>
            </div>
          </div>

          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">{{ t('product_page.selected_color') }}</span>
          <h3 class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
            {{ translateProductText(selectedColor.name, locale) }}
          </h3>
          <p class="text-xs font-semibold text-red-600 mt-1">
            {{ selectedColor.code }}
          </p>

          <p class="text-xs text-slate-500 mt-3 max-w-sm leading-relaxed">
            {{ locale === 'en' ? 'Tropical weather resistant oven-baked coating, fade-resistant, providing dual protection against solar ultraviolet (UV) radiation.' : 'Lapisan cat oven tahan cuaca tropis, tidak mudah pudar, dan memberikan perlindungan ganda terhadap paparan radiasi sinar ultraviolet (UV).' }}
          </p>

          <div class="mt-5 w-full pt-4 border-t border-slate-200/70 flex items-center justify-center gap-4 text-xs font-semibold text-slate-600">
            <span class="inline-flex items-center gap-1">
              <Check class="w-3.5 h-3.5 text-emerald-600" /> {{ locale === 'en' ? 'UV Fade Resistant' : 'Anti Pudar UV' }}
            </span>
            <span class="inline-flex items-center gap-1">
              <Check class="w-3.5 h-3.5 text-emerald-600" /> {{ locale === 'en' ? 'Scratch Resistant' : 'Tahan Gores' }}
            </span>
            <span class="inline-flex items-center gap-1">
              <Check class="w-3.5 h-3.5 text-emerald-600" /> {{ locale === 'en' ? 'Rust Resistant' : 'Tahan Karat' }}
            </span>
          </div>
        </div>

        <!-- Right: 7 Color Selector Buttons -->
        <div class="lg:col-span-7">
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 gap-3.5 sm:gap-4">
            <button
              v-for="color in colors"
              :key="color.id"
              @click="selectColor(color)"
              type="button"
              class="relative rounded-2xl p-3 text-left transition-all duration-200 border flex flex-col group cursor-pointer"
              :class="[
                selectedColor.id === color.id
                  ? 'bg-red-50/50 border-[#E31E24] shadow-md ring-2 ring-[#E31E24]/20'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xs'
              ]"
              :aria-label="locale === 'en' ? 'Select color ' + color.name : 'Pilih warna ' + color.name"
            >
              <!-- Swatch Image -->
              <div class="w-full aspect-4/3 rounded-xl overflow-hidden bg-slate-100 mb-2.5 relative">
                <img
                  :src="color.image"
                  :alt="color.name"
                  class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div
                  v-if="selectedColor.id === color.id"
                  class="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#E31E24] text-white flex items-center justify-center shadow-xs"
                >
                  <Check class="w-3 h-3 stroke-[3]" />
                </div>
              </div>

              <!-- Color Name -->
              <span class="text-xs font-bold text-slate-900 group-hover:text-[#E31E24] transition-colors truncate">
                {{ translateProductText(color.name, locale) }}
              </span>
              <span class="text-[10px] text-slate-500 truncate">
                {{ color.code }}
              </span>
            </button>
          </div>

          <!-- Color Notice Banner -->
          <div class="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
            <Info class="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div class="leading-relaxed">
              <strong>{{ locale === 'en' ? 'Color Note:' : 'Catatan Warna:' }}</strong> {{ locale === 'en' ? 'Colors on photos or screens may vary slightly from actual physical products due to display calibration. KENCANA also accepts custom color orders for commercial and industrial projects at specific minimum quantities.' : 'Warna pada foto atau layar dapat sedikit berbeda dengan warna fisik produk asli karena perbedaan kalibrasi layar. KENCANA juga menerima pemesanan warna khusus (custom color) untuk kebutuhan proyek komersial dan industrial dalam kuantitas tertentu.' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
