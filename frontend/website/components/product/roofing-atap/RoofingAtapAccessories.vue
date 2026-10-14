<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import type { RoofingAtapAccessoryItem } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'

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
      name: 'Baut SDS Ruspert Anti Karat',
      category: isEn ? 'Fasteners & Screws' : 'Fasteners & Sekrup Pengikat',
      description: isEn
        ? 'Self-drilling screws with Ruspert coating corrosion-resistant up to 1000 hours salt spray test, with flexible EPDM waterproof washers.'
        : 'Sekrup self-drilling dengan coating Ruspert tahan korosi hingga 1000 jam salt spray test, dilengkapi washer EPDM fleksibel kedap air.',
      image: '/assets/pendukung/baut_hub_card.webp',
      link: '/detail-produk-pendukung-baut',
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
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <img src="/assets/img/icon/setting 1.png" class="w-3.5 h-3.5 object-contain" alt="" />
          <span>{{ t('product_page.complementary_components') }}</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          {{ t('product_page.accessories_support') }}
        </h2>
        <p class="text-sm sm:text-base text-slate-600">
          {{ locale === 'en' ? 'Complete your ' + productTitle + ' installation with genuine KENCANA components to ensure overall waterproofing, aesthetics, and roof durability.' : 'Lengkapi pemasangan ' + productTitle + ' dengan komponen orisinal KENCANA untuk menjamin kekedapan, estetika, dan ketahanan atap secara menyeluruh.' }}
        </p>
      </div>

      <!-- Specific Product Accessories from Live Site if available -->
      <div v-if="specificAccessories && specificAccessories.length" class="mb-12">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="(item, idx) in specificAccessories"
            :key="idx"
            class="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-lg hover:border-red-300 transition-all duration-300 group"
          >
            <div class="w-full aspect-[4/3] bg-white p-4 flex items-center justify-center border-b border-slate-200/80 relative overflow-hidden">
              <img
                :src="item.image"
                :alt="item.name"
                class="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div class="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 class="text-base font-extrabold text-slate-900 group-hover:text-[#E31E24] transition-colors mb-2">
                  {{ item.name }}
                </h3>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-emerald-600">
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
        <h3 v-if="specificAccessories && specificAccessories.length" class="text-base font-bold text-slate-900 mb-5">
          {{ locale === 'en' ? 'Additional Insulation, Fastener & Drainage Systems:' : 'Sistem Insulasi, Fastener & Drainase Tambahan:' }}
        </h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="(item, idx) in generalAccessories"
            :key="idx"
            class="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-lg hover:border-red-300 transition-all duration-300 group"
          >
            <!-- Image Box -->
            <div class="relative w-full aspect-4/3 bg-white p-4 flex items-center justify-center border-b border-slate-200/80 overflow-hidden">
              <img
                :src="item.image"
                :alt="item.name"
                class="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>

            <!-- Content -->
            <div class="p-5 flex-1 flex flex-col justify-between">
              <div>
                <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  {{ item.category }}
                </span>
                <h3 class="text-base font-extrabold text-slate-900 group-hover:text-[#E31E24] transition-colors mb-2">
                  {{ item.name }}
                </h3>
              </div>

              <!-- Action Link -->
              <div class="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between">
                <NuxtLink
                  :to="item.link"
                  class="inline-flex items-center gap-1.5 text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors"
                >
                  <span>{{ locale === 'en' ? 'View Details' : 'Lihat Detail' }}</span>
                  <ArrowUpRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </NuxtLink>
                <svg class="w-4 h-4 text-emerald-600" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
