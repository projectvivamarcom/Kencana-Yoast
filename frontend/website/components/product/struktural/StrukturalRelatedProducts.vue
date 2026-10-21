<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { locale } = useI18n()

const props = defineProps<{
  currentProductId: string
}>()

interface RelatedProduct {
  id: string
  title: string
  subtitle: string
  category: string
  slug: string
  image: string
  badge: string
}

const allRelatedProducts: RelatedProduct[] = [
  {
    id: 'kanal-c',
    title: 'Kanal C (Truss)',
    subtitle: 'Profil Utama Kuda-Kuda Baja Ringan Rekomendasi HAKI',
    category: 'Rangka Baja Ringan',
    slug: 'detail-produk-struktural-rangka-atap-kanal-c',
    image: '/assets/struktural/card-clean-kanal-c.png',
    badge: 'SNI 8399:2017'
  },
  {
    id: 'reng-asimetris',
    title: 'Reng Asimetris',
    subtitle: 'Profil Reng Sudut Kunci Presisi Dudukan Genteng',
    category: 'Rangka Baja Ringan',
    slug: 'detail-produk-struktural-rangka-atap-reng',
    image: '/assets/struktural/card-clean-reng-asimetris.png',
    badge: 'SNI 8399:2017'
  },
  {
    id: 'kanalum',
    title: 'Kanalum (Kanal C Berat)',
    subtitle: 'Profil Baja Ringan Tebal Berlapis AZ 100 Siap Pasang Tanpa Cat',
    category: 'Rangka Baja Berat',
    slug: 'detail-produk-struktural-baja-berat-kanalum',
    image: '/assets/struktural/card-clean-kanalum.png',
    badge: 'ZINIUM AZ 100'
  },
  {
    id: 'cnp-baja-hitam',
    title: 'CNP Baja Hitam',
    subtitle: 'Profil Kanal C Konstruksi Industri dengan Lubang Trekstang',
    category: 'Rangka Baja Berat',
    slug: 'detail-produk-struktural-baja-berat-cnp-baja-hitam',
    image: '/assets/struktural/card-clean-cnp-baja-hitam.png',
    badge: 'SNI INDUSTRI'
  },
  {
    id: 'pipa-galvanis',
    title: 'Pipa Hollow Galvanis',
    subtitle: 'Pipa Kotak Tahan Karat untuk Struktur Kanopi & Pagar',
    category: 'Pipa Galvanis',
    slug: 'detail-produk-struktural-pipa-galvanis',
    image: '/assets/struktural/pipa-clean-40x60.png',
    badge: 'ZINC COATING'
  },
  {
    id: 'ecodeck',
    title: 'Ecodeck 1000',
    subtitle: 'Floordeck Plat Bondek Cor Komposit Motif Sirip Pengaku',
    category: 'Struktural Decking',
    slug: 'detail-produk-struktural-struktural-decking-ecodeck',
    image: '/assets/struktural/card-clean-ecodeck.png',
    badge: 'HEMAT BETON'
  },
  {
    id: 'ecodeck-nt',
    title: 'Ecodeck NT',
    subtitle: 'Sistem Floordeck Rigid Non-Tensile untuk Hunian & Ruko',
    category: 'Struktural Decking',
    slug: 'detail-produk-struktural-struktural-decking-ecodeck-nt',
    image: '/assets/struktural/card-clean-ecodeck-nt.png',
    badge: 'RIGID SYSTEM'
  },
  {
    id: 'metal-stud',
    title: 'Metal Stud',
    subtitle: 'Rangka Tiang Vertikal Dinding Partisi dengan Jalur Kabel',
    category: 'Rangka Partisi',
    slug: 'detail-produk-struktural-rangka-partisi-metal-stud',
    image: '/assets/struktural/card-clean-metal-stud.png',
    badge: 'ZINIUM SNI'
  },
  {
    id: 'u-runner',
    title: 'U Runner',
    subtitle: 'Rangka Bantalan Horizontal Dinding Partisi Lantai & Plafon',
    category: 'Rangka Partisi',
    slug: 'detail-produk-struktural-rangka-partisi-urunner',
    image: '/assets/struktural/card-clean-u-runner.png',
    badge: 'PRESISI TINGGI'
  },
  {
    id: 'hollow-plafon',
    title: 'Hollow Plafon',
    subtitle: 'Rangka Batang Utama Penggantung Plafon Bebas Lendut',
    category: 'Rangka Plafon',
    slug: 'detail-produk-struktural-rangka-plafon-hollow',
    image: '/assets/struktural/card-clean-hollow.png',
    badge: 'ZINIUM G550'
  },
  {
    id: 'wall-angle',
    title: 'Wall Angle',
    subtitle: 'Siku Penumpu Tepi Dinding Plafon Presisi 20x20 mm',
    category: 'Rangka Plafon',
    slug: 'detail-produk-struktural-rangka-plafon-wall-angle',
    image: '/assets/struktural/card-clean-wall-angle.png',
    badge: 'SIKU 90°'
  },
  {
    id: 'shadow-line',
    title: 'Shadow Line',
    subtitle: 'Profil Z Celah Tali Air Perimeter Plafon Anti Retak',
    category: 'Rangka Plafon',
    slug: 'detail-produk-struktural-rangka-atap-shadow-line',
    image: '/assets/struktural/card-clean-shadow-line.png',
    badge: 'TALI AIR 10x10'
  },
  {
    id: 'furing-system',
    title: 'Furing System',
    subtitle: 'Sistem Rangka Plafon Modular Suspensi Klip Cepat Pasang',
    category: 'Rangka Plafon',
    slug: 'detail-produk-struktural-rangka-plafon-furing',
    image: '/assets/struktural/card-clean-furing.png',
    badge: 'MODULAR KLIP'
  },
  {
    id: 'kf-620',
    title: 'KF 620',
    subtitle: 'Floordeck Bentang Lebar Beban Berat Hemat Cor Beton',
    category: 'Struktural Decking',
    slug: 'detail-produk-struktural-struktural-decking-kf-620',
    image: '/assets/struktural/card-clean-kf620.png',
    badge: 'HEMAT BETON 18%'
  },
  {
    id: 'endstop',
    title: 'End Stop',
    subtitle: 'Pelat Penutup Ujung Cor Floordeck Presisi Mencegah Luberan',
    category: 'Struktural Decking',
    slug: 'detail-produk-struktural-struktural-decking-endstop',
    image: '/assets/struktural/card-clean-endstop.png',
    badge: 'ANTI LUBERAN'
  },
  {
    id: 'wiremesh',
    title: 'Wire Mesh',
    subtitle: 'Jaring Kawat Baja Las Tulangan Pelat Beton SNI Mutu U-50',
    category: 'Struktural Decking',
    slug: 'detail-produk-struktural-struktural-decking-wiremesh',
    image: '/assets/struktural/card-clean-wiremesh.png',
    badge: 'SNI 07-0663'
  }
]

const otherProducts = computed(() => {
  return allRelatedProducts.filter(p => p.id !== props.currentProductId)
})
</script>

<template>
  <section id="ProdukTerkait" class="py-12 sm:py-16 bg-white border-t border-slate-200 scroll-mt-28">
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
        <div>
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#E31E24] text-xs font-bold uppercase tracking-wider mb-2.5">
            <img src="/assets/img/icon/overlay (1) 1.png" class="w-3.5 h-3.5 object-contain" alt="" />
            <span>{{ locale === 'en' ? 'RELATED KENCANA STRUCTURAL PRODUCTS' : 'PRODUK TERKAIT STRUKTURAL KENCANA' }}</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {{ locale === 'en' ? 'Related Products & Framing Solutions' : 'Produk Terkait & Solusi Rangka Lainnya' }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            {{ locale === 'en' ? 'Complete your structural construction needs with lightweight steel, heavy steel, and floor deck framing systems certified to official SNI standards.' : 'Lengkapi kebutuhan konstruksi struktural bangunan Anda dengan sistem rangka baja ringan, baja berat, dan floor deck berstandar SNI resmi.' }}
          </p>
        </div>

        <NuxtLink
          to="/produk-struktural-rangkaatap"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#E31E24] hover:text-red-700 transition-colors shrink-0"
        >
          <span>{{ locale === 'en' ? 'View All Framing Products' : 'Lihat Semua Produk Rangka' }}</span>
          <ArrowRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <!-- Related Products Grid -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
        <NuxtLink
          v-for="item in otherProducts"
          :key="item.id"
          :to="`/${item.slug}`"
          class="group bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 hover:border-red-300 hover:shadow-xl hover:shadow-red-500/5 transition-all duration-300 flex flex-col overflow-hidden justify-between"
        >
          <!-- Thumbnail Image Box -->
          <div class="relative w-full aspect-16/10 bg-slate-50 overflow-hidden flex items-center justify-center p-2 sm:p-3 border-b border-slate-100">
            <img
              :src="item.image"
              :alt="item.title"
              class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <span class="absolute top-2 right-2 sm:top-3 sm:right-3 px-1.5 sm:px-2.5 py-0.5 rounded-full text-[8px] sm:text-[10px] font-bold bg-white/90 backdrop-blur-xs text-slate-700 border border-slate-200/80 shadow-xs">
              {{ item.badge }}
            </span>
          </div>

          <!-- Card Content -->
          <div class="p-3 sm:p-5 flex-1 flex flex-col justify-between">
            <div>
              <span class="text-[9px] sm:text-[11px] font-bold text-red-600 uppercase tracking-wider block mb-0.5 sm:mb-1">
                {{ translateProductText(item.category, locale) }}
              </span>
              <h3 class="text-xs sm:text-base font-bold text-slate-900 group-hover:text-[#E31E24] transition-colors leading-snug mb-1 line-clamp-1">
                {{ translateProductText(item.title, locale) }}
              </h3>
              <p class="text-[10px] sm:text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {{ translateProductText(item.subtitle, locale) }}
              </p>
            </div>

            <!-- Card Action Footer -->
            <div class="mt-2.5 sm:mt-4 pt-2 sm:pt-3.5 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-xs font-bold text-[#E31E24]">
              <span class="line-clamp-1">{{ locale === 'en' ? 'Specifications' : 'Spesifikasi' }}</span>
              <ArrowRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 shrink-0" />
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

