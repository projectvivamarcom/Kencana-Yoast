<script setup lang="ts">
import { ArrowUpRight, Wrench, Shield, CheckCircle } from 'lucide-vue-next'
import type { RoofingAtapAccessoryItem } from '~/composables/useRoofingAtapDetailProducts'

const props = defineProps<{
  productTitle: string
  specificAccessories?: RoofingAtapAccessoryItem[]
}>()

const generalAccessories = [
  {
    name: 'Nok & Flashing Zinium®',
    category: 'Penutup Bubungan & Sudut',
    description: 'Nok standar (C-Ridge) dan flashing kustom berbahan Zinium® presisi tinggi untuk menutup pertemuan atap agar 100% kedap air.',
    image: '/assets/roofing-walling/atap/Group-48096589.png',
    link: '/products',
    badge: 'Zinium® Steel'
  },
  {
    name: 'Baut SDS Ruspert Anti Karat',
    category: 'Fasteners & Sekrup Pengikat',
    description: 'Sekrup self-drilling dengan coating Ruspert tahan korosi hingga 1000 jam salt spray test, dilengkapi washer EPDM fleksibel kedap air.',
    image: '/assets/pendukung/baut_hub_card.webp',
    link: '/products?cat=baut',
    badge: 'Ruspert Coating'
  },
  {
    name: 'KENCANA® Bubble Insulation',
    category: 'Insulasi Thermal & Akustik',
    description: 'Peredam radiasi panas matahari dengan reflective double foil dan gelembung udara untuk menjaga suhu ruangan sejuk serta meredam suara hujan.',
    image: '/assets/pendukung/insulasi_hub_card.webp',
    link: '/products?cat=insulasi',
    badge: 'Thermal Barrier'
  },
  {
    name: 'Sistem Talang Air Zinium®',
    category: 'Drainase & Saluran Hujan',
    description: 'Saluran talang kotak presisi dengan corong, sambungan elbow, dan gantungan kokoh untuk mengalirkan air hujan deras secara efisien.',
    image: '/assets/pendukung/talang_hub_card.webp',
    link: '/products?cat=talang',
    badge: 'Heavy Rain Flow'
  }
]
</script>

<template>
  <section id="aksesori-penunjang" class="py-16 lg:py-20 bg-white border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <Wrench class="w-3.5 h-3.5" />
          <span>KOMPONEN PELENGKAP</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Produk &amp; Aksesoris Penunjang
        </h2>
        <p class="text-sm sm:text-base text-slate-600">
          Lengkapi pemasangan {{ productTitle }} dengan komponen orisinal KENCANA® untuk menjamin kekedapan, estetika, dan ketahanan atap secara menyeluruh.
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
              <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                {{ item.badge }}
              </span>
            </div>
            <div class="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 class="text-base font-extrabold text-slate-900 group-hover:text-[#E31E24] transition-colors mb-2">
                  {{ item.name }}
                </h3>
                <p class="text-xs text-slate-600 leading-relaxed">
                  {{ item.desc }}
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-emerald-600">
                <span class="inline-flex items-center gap-1">
                  <CheckCircle class="w-3.5 h-3.5" /> Kompatibel Resmi
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- General Supporting Accessories Grid -->
      <div>
        <h3 v-if="specificAccessories && specificAccessories.length" class="text-base font-bold text-slate-900 mb-5">
          Sistem Insulasi, Fastener &amp; Drainase Tambahan:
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
              <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                {{ item.badge }}
              </span>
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
                <p class="text-xs text-slate-600 leading-relaxed">
                  {{ item.description }}
                </p>
              </div>

              <!-- Action Link -->
              <div class="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between">
                <NuxtLink
                  :to="item.link"
                  class="inline-flex items-center gap-1.5 text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors"
                >
                  <span>Lihat Detail</span>
                  <ArrowUpRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </NuxtLink>
                <CheckCircle class="w-4 h-4 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
