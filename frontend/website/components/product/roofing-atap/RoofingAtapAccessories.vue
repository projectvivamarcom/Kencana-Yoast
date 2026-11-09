<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import type { RoofingAtapAccessoryItem } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

const props = defineProps<{
  productTitle: string
  specificAccessories?: RoofingAtapAccessoryItem[]
}>()

const generalAccessories = computed(() => {
  const isEn = locale.value === 'en'
  return [
    {
      name: 'Nok & Flashing Zinium',
      category: isEn ? 'Ridge Cap & Flashing' : 'Penutup Bubungan & Sudut',
      description: isEn
        ? 'Standard C-Ridge and custom flashings made from high-precision Zinium to seal roof intersections 100% waterproof.'
        : 'Nok standar (C-Ridge) dan flashing kustom berbahan Zinium presisi tinggi untuk menutup pertemuan atap agar 100% kedap air.',
      image: '/assets/roofing-walling/atap/Group-48096589.png',
      link: '/sub-produk-roofing-wailling-aksesoris',
      badge: 'Zinium Steel'
    },
    {
      name: 'Self Drilling Screw (SDS)',
      category: isEn ? 'Fasteners & Screws' : 'Fasteners & Sekrup Pengikat',
      description: isEn
        ? 'Self-drilling screws with Ruspert coating corrosion-resistant up to 1000 hours salt spray test, with flexible EPDM waterproof washers.'
        : 'Sekrup self-drilling dengan coating Ruspert tahan korosi hingga 1000 jam salt spray test, dilengkapi washer EPDM fleksibel kedap air.',
      image: '/assets/pendukung/baut_hub_card.webp',
      link: '/produk-pendukung',
      badge: 'Ruspert Coating'
    },
    {
      name: 'KENCANA Bubble Insulation',
      category: isEn ? 'Thermal & Acoustic Insulation' : 'Insulasi Thermal & Akustik',
      description: isEn
        ? 'Solar heat radiation barrier with reflective double foil and air bubbles to keep room temperatures cool and muffle rain noise.'
        : 'Peredam radiasi panas matahari dengan reflective double foil dan gelembung udara untuk menjaga suhu ruangan sejuk serta meredam suara hujan.',
      image: '/assets/pendukung/insulasi_hub_card.webp',
      link: '/detail-produk-pendukung-bubble-insulation',
      badge: 'Thermal Barrier'
    },
    {
      name: 'Sistem Talang Air Zinium',
      category: isEn ? 'Drainage & Rainwater Channel' : 'Drainase & Saluran Hujan',
      description: isEn
        ? 'Precision square gutter system with drop outlets, elbow joints, and sturdy hangers for efficient heavy rain flow.'
        : 'Saluran talang kotak presisi dengan corong, sambungan elbow, dan gantungan kokoh untuk mengalirkan air hujan deras secara efisien.',
      image: '/assets/pendukung/talang_hub_card.webp',
      link: '/detail-produk-pendukung-talang',
      badge: 'Heavy Rain Flow'
    }
  ]
})
</script>

<template>
  <section id="aksesori-penunjang" class="py-16 lg:py-20 bg-white border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          {{ t('product_page.accessories_support') }}
        </h2>
      </div>

      <!-- Specific Product Accessories from Live Site if available -->
      <div v-if="specificAccessories && specificAccessories.length" class="mb-8 sm:mb-12">
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
          <div
            v-for="(item, idx) in specificAccessories"
            :key="idx"
            class="bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-lg hover:border-red-300 transition-all duration-300 group"
          >
            <div class="w-full h-36 sm:h-48 md:h-52 bg-slate-50/70 flex items-center justify-center border-b border-slate-100 p-3 sm:p-5 relative overflow-hidden">
              <img
                :src="item.image"
                :alt="item.name"
                class="w-full h-full max-h-full max-w-full object-contain filter drop-shadow-xs transition-transform duration-300 group-hover:scale-105 origin-center select-none"
                loading="lazy"
              />
            </div>
            <div class="p-3 sm:p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 class="text-xs sm:text-base font-normal text-slate-900 group-hover:text-[#E31E24] transition-colors mb-1 sm:mb-2 leading-snug">
                  {{ translateProductText(item.name, locale) }}
                </h3>
              </div>
              <div class="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] sm:text-xs font-bold text-emerald-600">
                <span class="inline-flex items-center gap-1">
                  <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg> {{ locale === 'en' ? 'Officially Compatible' : 'Kompatibel Resmi' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- General Supporting Accessories Grid -->
      <div>
        <h3 v-if="specificAccessories && specificAccessories.length" class="text-sm sm:text-base font-bold text-slate-900 mb-4 sm:mb-5">
          {{ locale === 'en' ? 'Additional Insulation, Fastener & Drainage Systems:' : 'Sistem Insulasi, Fastener & Drainase Tambahan:' }}
        </h3>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          <div
            v-for="(item, idx) in generalAccessories"
            :key="idx"
            class="bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-lg hover:border-red-300 transition-all duration-300 group"
          >
            <!-- Image Box -->
            <div class="w-full h-36 sm:h-48 md:h-52 bg-slate-50/70 flex items-center justify-center border-b border-slate-100 p-3 sm:p-5 relative overflow-hidden">
              <img
                :src="item.image"
                :alt="item.name"
                class="w-full h-full max-h-full max-w-full object-contain filter drop-shadow-xs transition-transform duration-300 group-hover:scale-105 origin-center select-none"
                loading="lazy"
              />
            </div>

            <!-- Content -->
            <div class="p-3 sm:p-5 flex-1 flex flex-col justify-between">
              <div>
                <span class="text-[9px] sm:text-[11px] font-semibold text-slate-500 tracking-wider block mb-0.5 sm:mb-1 truncate">
                  {{ item.category }}
                </span>
                <h3 class="text-xs sm:text-base font-normal text-slate-900 group-hover:text-[#E31E24] transition-colors mb-1.5 sm:mb-2 leading-snug line-clamp-2">
                  {{ item.name }}
                </h3>
              </div>

              <!-- Action Link -->
              <div class="mt-3 sm:mt-5 pt-2 sm:pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] sm:text-xs">
                <NuxtLink
                  :to="item.link"
                  class="inline-flex items-center gap-1 font-bold text-[#E31E24] hover:text-red-700 transition-colors"
                >
                  <span>{{ locale === 'en' ? 'View Details' : 'Lihat Detail' }}</span>
                  <ArrowUpRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </NuxtLink>
                <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
