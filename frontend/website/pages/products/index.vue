<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronRight, ShieldCheck } from 'lucide-vue-next'
import GentengHeroSection from '~/components/roofing-genteng/GentengHeroSection.vue'
import GentengProductGrid from '~/components/roofing-genteng/GentengProductGrid.vue'
import GentengExpandingCards from '~/components/roofing-genteng/GentengExpandingCards.vue'
import GentengProjectBanner from '~/components/roofing-genteng/GentengProjectBanner.vue'

import AtapHeroSection from '~/components/roofing-atap/AtapHeroSection.vue'
import AtapProductGrid from '~/components/roofing-atap/AtapProductGrid.vue'
import AtapExpandingCards from '~/components/roofing-atap/AtapExpandingCards.vue'
import AtapProjectBanner from '~/components/roofing-atap/AtapProjectBanner.vue'

import AksesorisHeroSection from '~/components/roofing-aksesoris/AksesorisHeroSection.vue'
import AksesorisProductGrid from '~/components/roofing-aksesoris/AksesorisProductGrid.vue'
import AksesorisExpandingCards from '~/components/roofing-aksesoris/AksesorisExpandingCards.vue'
import AksesorisProjectBanner from '~/components/roofing-aksesoris/AksesorisProjectBanner.vue'
import GreenhouseProductPage from '~/components/product/greenhouse/GreenhouseProductPage.vue'
import SubStrukturalPage from '~/components/sub-struktural/SubStrukturalPage.vue'
import PipaGalvanisPage from '~/components/product/pipa-galvanis/PipaGalvanisPage.vue'
import TalangProductPage from '~/components/product/pendukung/TalangProductPage.vue'
import BautProductPage from '~/components/product/pendukung/BautProductPage.vue'
import InsulasiProductPage from '~/components/product/pendukung/InsulasiProductPage.vue'
import { useSubStrukturalProducts } from '~/composables/useSubStrukturalProducts'
import { useI18n } from '~/composables/useI18n'

const route = useRoute()
const { t, locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
const { getCategoryById } = useSubStrukturalProducts()

const isAtapCat = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return cat === 'atap' || cat === 'spandek' || cat === 'roofing-atap'
})
const isGentengCat = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return cat === 'genteng' || cat === 'genteng-metal'
})
const isAksesorisCat = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return cat === 'aksesoris' || cat === 'accessories' || cat === 'nok'
})
const isGreenhouseCat = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return cat === 'greenhouse' || cat === 'spring-clip' || cat === 'kerangka-greenhouse'
})

const strukturalCatMap: Record<string, string> = {
  'rangka-baja-ringan': 'rangka-baja-ringan',
  'rangkaatap': 'rangka-baja-ringan',
  'rangka-atap': 'rangka-baja-ringan',
  'rangka-baja-berat': 'rangka-baja-berat',
  'baja-berat': 'rangka-baja-berat',
  'rangka-partisi': 'rangka-partisi',
  'partisi': 'rangka-partisi',
  'rangka-plafon': 'rangka-plafon',
  'plafon': 'rangka-plafon',
  'struktural-decking': 'struktural-decking',
  'decking': 'struktural-decking',
  'floordeck': 'struktural-decking'
}

const isPipaGalvanisCat = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return cat === 'pipa-galvanis' || cat === 'pipa' || cat === 'galvanis'
})

const isTalangCat = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return cat === 'talang' || cat === 'talang-system' || cat === 'talang-air'
})

const isBautCat = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return cat === 'baut' || cat === 'fastener' || cat === 'fasteners' || cat === 'sds'
})

const isInsulasiCat = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return cat === 'insulasi' || cat === 'bubble-insulation' || cat === 'bubble' || cat === 'insulation'
})

const currentStrukturalCatId = computed(() => {
  const cat = (route.query.cat as string || '').toLowerCase()
  return strukturalCatMap[cat] || null
})

const currentStrukturalCat = computed(() => {
  if (!currentStrukturalCatId.value) return null
  return getCategoryById(currentStrukturalCatId.value)
})

const { products } = useProducts()

const selectedCategory = ref('Semua')
const categories = computed(() => [
  { id: 'Semua', label: t('catalog.cat_all') },
  { id: 'Baja Ringan', label: t('catalog.cat_baja_ringan') },
  { id: 'Genteng Metal', label: t('catalog.cat_genteng_metal') },
  { id: 'Hollow Plafon', label: t('catalog.cat_hollow_plafon') },
  { id: 'Atap & Spandek', label: t('catalog.cat_atap_spandek') },
  { id: 'Floor Deck', label: t('catalog.cat_floor_deck') },
  { id: 'Dekoratif', label: t('catalog.cat_dekoratif') },
  { id: 'Pendukung', label: t('catalog.cat_pendukung') }
])

const getCategoryLabel = (cat: string) => {
  const map: Record<string, string> = {
    'Semua': t('catalog.cat_all'),
    'Baja Ringan': t('catalog.cat_baja_ringan'),
    'Genteng Metal': t('catalog.cat_genteng_metal'),
    'Hollow Plafon': t('catalog.cat_hollow_plafon'),
    'Atap & Spandek': t('catalog.cat_atap_spandek'),
    'Floor Deck': t('catalog.cat_floor_deck'),
    'Dekoratif': t('catalog.cat_dekoratif'),
    'Pendukung': t('catalog.cat_pendukung')
  }
  return map[cat] || cat
}

const filteredProducts = computed(() => {
  if (selectedCategory.value === 'Semua') return products.value
  return products.value.filter(p => p.category === selectedCategory.value)
})

useHead({
  title: computed(() => {
    if (isTalangCat.value) return isEn.value ? 'Supporting Product Details / Gutter System - Kencana Lightweight Steel Expert' : 'Detail Produk Pendukung / Talang - Kencana Ahlinya Baja Ringan'
    if (isBautCat.value) return isEn.value ? 'Supporting Product Details / Fasteners & Screws - Kencana Lightweight Steel Expert' : 'Detail Produk Pendukung / Baut - Kencana Ahlinya Baja Ringan'
    if (isInsulasiCat.value) return isEn.value ? 'Supporting Product Details / Bubble Insulation - Kencana Lightweight Steel Expert' : 'Detail Produk Pendukung / Bubble Insulation - Kencana Ahlinya Baja Ringan'
    if (isPipaGalvanisCat.value) return isEn.value ? 'Structural Product Details / Galvanized Pipe - Kencana Lightweight Steel Expert' : 'Detail Produk Struktural / Pipa Galvanis - Kencana Ahlinya Baja Ringan'
    if (currentStrukturalCat.value) return `${currentStrukturalCat.value.title} - ${isEn.value ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan'}`
    if (isGreenhouseCat.value) return isEn.value ? 'Structural Green House Product Details / Spring Clip - Kencana Lightweight Steel Expert' : 'Detail Produk Struktural Green House / Spring Clip - Kencana Ahlinya Baja Ringan'
    if (isAtapCat.value) return isEn.value ? 'Roofing & Walling Sub Products / Roof - Kencana Lightweight Steel Expert' : 'Sub Produk Roofing & Walling / Atap - Kencana Ahlinya Baja Ringan'
    if (isGentengCat.value) return isEn.value ? 'Roofing & Walling Sub Products / Metal Tile - Kencana Lightweight Steel Expert' : 'Sub Produk Roofing & Walling / Genteng - Kencana Ahlinya Baja Ringan'
    if (isAksesorisCat.value) return isEn.value ? 'Roofing & Walling Sub Products / Accessories - Kencana Lightweight Steel Expert' : 'Sub Produk Roofing & Walling / Aksesoris - Kencana Ahlinya Baja Ringan'
    return isEn.value ? 'SNI Lightweight Steel & Metal Tile Product Catalog | Kencana' : 'Katalog Produk Baja Ringan & Genteng Metal SNI | Kencana'
  }),
  meta: [
    {
      name: 'description',
      content: computed(() => {
        if (isTalangCat.value) return isEn.value ? 'KENCANA Gutter System made of corrosion-resistant Zinium G300: comprehensive roof rainwater drainage with downpipes, elbows, supports, and hangers conforming to SNI standards.' : 'Talang System KENCANA berbahan Zinium G300 anti karat: saluran pembuangan air hujan atap lengkap dengan pipa downpipe, elbow, support, dan hanger berstandar SNI.'
        if (isBautCat.value) return isEn.value ? 'KENCANA SDS (Self Drilling Screw) and Waferhead: premium fasteners for light steel, partition, and roofing with Ruspert anti-corrosion coating conforming to SNI.' : 'Baut SDS (Self Drilling Screw) dan Waferhead KENCANA: baut pengikat baja ringan, partisi, dan atap bermutu tinggi dengan lapisan anti karat Ruspert berstandar SNI.'
        if (isInsulasiCat.value) return isEn.value ? 'KENCANA Bubble Insulation: high-efficiency roof thermal and acoustic insulation with 97% reflectivity, fiberglass-free, reducing room temperature by 5-15°C.' : 'Bubble Insulation KENCANA: peredam panas dan suara atap berefisiensi tinggi dengan daya pantul 97%, bebas serat kaca fiberglass, menurunkan suhu ruang 5-15°C.'
        if (isPipaGalvanisCat.value) return isEn.value ? 'KENCANA Galvanized Hollow Pipe. Square and rectangular steel pipes compliant with SNI 07-2053-2006 coated with corrosion-resistant Zinc Z12 for canopy construction, minimalist fences, and decorative uses.' : 'Pipa Hollow Galvanis KENCANA. Pipa baja kotak dan persegi panjang berstandar SNI 07-2053-2006 berlapis Zinc Z12 tahan korosi untuk konstruksi kanopi, pagar minimalis, dan dekoratif.'
        if (currentStrukturalCat.value) return currentStrukturalCat.value.description
        if (isGreenhouseCat.value) return isEn.value ? 'Products / Structural Green House / Spring Clip. Spring clips serve as essential tools to secure UV plastic or shade net during greenhouse installation firmly and neatly from KENCANA.' : 'Produk / Struktural Green House / Spring Clip. Spring clip hadir sebagai alat bantu untuk memasang plastik UV atau paranet pada proses pembuatan greenhouse dengan rapi dan kuat dari KENCANA.'
        if (isAtapCat.value) return isEn.value ? 'SNI standard lightweight steel roofing profile collection (Zinium) from KENCANA. Boltless clip systems (Ecoclip, Ecosnap, Trimlock), corrugated profiles (KR3, KR5, KR9, KR10, KR12, Ecospan, Ecotrim, Econine, Round Wave), curved roofs, plus uPVC & Airclad innovations.' : 'Koleksi profil atap baja ringan berstandar SNI (Zinium) dari KENCANA. Pilihan sistem klip tanpa baut (Ecoclip, Ecosnap, Trimlock), profil gelombang (KR3, KR5, KR9, KR10, KR12, Ecospan, Ecotrim, Econine, Gelombang Bulat), atap lengkung, serta inovasi uPVC & Airclad.'
        if (isGentengCat.value) return isEn.value ? 'Collection of SNI standard metal roof tiles (Zinium) from KENCANA. Natural stone-coated metal tiles for sound damping (Genteng Cakra, Genteng Rocky, Genteng Tora-Tora) and classic metal tiles (Genteng Klasik).' : 'Koleksi genteng metal berstandar SNI (Zinium) dari KENCANA. Pilihan genteng metal berpasir alami peredam bising (Genteng Cakra, Genteng Rocky, Genteng Tora-Tora) dan genteng metal klasik (Genteng Klasik).'
        if (isAksesorisCat.value) return isEn.value ? 'Collection of KENCANA lightweight steel roof and wall accessories. Various ridge cap choices (Cropping Cap, Tile Cap, Round Cap, Standard Triangular Cap, Curved Cap, SPC Cap) and eco-friendly Turbine Ventilators.' : 'Koleksi aksesoris atap dan dinding baja ringan KENCANA. Ragam pilihan nok penutup bubungan (Nok Cropping, Nok Genteng, Nok Bulat, Nok Standar Segitiga, Nok Lengkung, Nok SPC) serta Turbin Ventilator ramah lingkungan.'
        return isEn.value ? 'Complete catalog of Kencana Truss lightweight steel, stone-coated metal tiles, gypsum hollow, and spandek compliant with SNI 8399:2017 & 4096:2007.' : 'Katalog lengkap baja ringan Kencana Truss, genteng metal pasir, hollow gypsum, dan spandek berstandar SNI 8399:2017 & 4096:2007.'
      })
    }
  ]
})
</script>

<template>
  <!-- Render Talang System when query cat=talang is visited -->
  <TalangProductPage v-if="isTalangCat" />

  <!-- Render Baut & Fasteners when query cat=baut is visited -->
  <BautProductPage v-else-if="isBautCat" />

  <!-- Render Bubble Insulation when query cat=insulasi is visited -->
  <InsulasiProductPage v-else-if="isInsulasiCat" />

  <!-- Render Pipa Galvanis Detail experience when query cat=pipa-galvanis is visited -->
  <PipaGalvanisPage v-else-if="isPipaGalvanisCat" />

  <!-- Render Sub-Struktural experience when query cat=rangka-... is visited -->
  <SubStrukturalPage v-else-if="currentStrukturalCatId" :category-id="currentStrukturalCatId" />

  <!-- Render Greenhouse Spring Clip experience when query cat=greenhouse is visited -->
  <GreenhouseProductPage v-else-if="isGreenhouseCat" />

  <!-- Render Atap Subpage experience when query cat=atap is visited -->
  <div v-else-if="isAtapCat" class="min-h-screen bg-slate-50 font-sans">
    <AtapHeroSection />
    <AtapProductGrid />
    <AtapExpandingCards />
    <AtapProjectBanner />
  </div>

  <!-- Render Genteng Subpage experience when query cat=genteng is visited -->
  <div v-else-if="isGentengCat" class="min-h-screen bg-slate-50 font-sans">
    <GentengHeroSection />
    <GentengProductGrid />
    <GentengExpandingCards />
    <GentengProjectBanner />
  </div>

  <!-- Render Aksesoris Subpage experience when query cat=aksesoris is visited -->
  <div v-else-if="isAksesorisCat" class="min-h-screen bg-slate-50 font-sans">
    <AksesorisHeroSection />
    <AksesorisProductGrid />
    <AksesorisExpandingCards />
    <AksesorisProjectBanner />
  </div>

  <!-- Standard Products Catalog -->
  <div v-else class="space-y-12 pb-24 font-sans">
    <!-- Header Banner matching Figma standard -->
    <section class="relative w-full aspect-[1.53] min-h-[480px] sm:min-h-[580px] md:min-h-[680px] lg:min-h-[800px] xl:min-h-[920px] 2xl:min-h-[1100px] max-h-[1259px] bg-slate-950 text-white flex items-center justify-center overflow-hidden animate-hero-down">
      <!-- Background Image -->
      <img 
        src="/assets/img/header-photo1-1.webp" 
        :alt="isEn ? 'Kencana Product Catalog' : 'Katalog Produk Kencana'" 
        class="absolute inset-0 w-full h-full object-cover object-center aspect-[1.53] pointer-events-none select-none opacity-90"
      />
      <!-- Figma Standard Overlay #00000066 -->
      <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

      <!-- Content -->
      <div class="relative z-10 max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 pt-20 sm:pt-24 animate-hero-content-down">
        <span class="text-xs uppercase tracking-widest font-extrabold text-red-500">{{ t('catalog.construction_solutions') }}</span>
        <h1 class="text-4xl sm:text-6xl lg:text-7xl font-normal tracking-normal leading-[1.2] drop-shadow-sm">
          {{ t('catalog.product_catalog') }} <span class="text-red-500 font-normal">KENCANA</span>
        </h1>
        <p class="text-sm sm:text-base md:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed drop-shadow">
          {{ t('catalog.catalog_hero_desc') }}
        </p>
      </div>
    </section>

    <!-- Filter Buttons & Catalog Grid -->
    <section class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <!-- Category Tabs (Touch-friendly & wrap) -->
      <div class="flex items-center justify-center flex-wrap gap-2 sm:gap-2.5">
        <button
          v-for="cat in categories"
          :key="cat.id"
          @click="selectedCategory = cat.id"
          class="px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-[13px] font-bold transition-all cursor-pointer select-none"
          :class="selectedCategory === cat.id 
            ? 'bg-red-600 text-white shadow-md' 
            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300'"
        >
          {{ cat.label }}
        </button>
      </div>

      <!-- Fluid Products Grid (2 col mobile, 2 col tablet, 3-4 col desktop) -->
      <div class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 items-stretch">
        <div 
          v-for="product in filteredProducts" 
          :key="product.id"
          class="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-red-400 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
        >
          <!-- Product Image Container -->
          <div class="aspect-[4/3] bg-[#fafafa] overflow-hidden relative flex items-center justify-center p-2.5 sm:p-4">
            <img 
              :src="product.image" 
              :alt="product.name" 
              loading="lazy"
              class="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
            />
            <span class="absolute top-2 left-2 sm:top-3 sm:left-3 bg-red-600 text-white text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2.5 py-0.5 rounded uppercase tracking-wider shadow-sm">
              {{ getCategoryLabel(product.category) }}
            </span>
          </div>

          <!-- Product Details Body (Separated Text) -->
          <div class="p-2.5 sm:p-5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-4">
            <div class="space-y-1">
              <h3 class="text-xs sm:text-base lg:text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-1">
                {{ product.name }}
              </h3>
              <p class="text-[10px] sm:text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {{ product.tagline }}
              </p>
            </div>

            <div class="pt-2 sm:pt-3 border-t border-slate-100 flex items-center justify-between gap-1">
              <span class="text-[9px] sm:text-[11px] font-bold text-emerald-700 bg-emerald-50 px-1.5 sm:px-2 py-0.5 rounded flex items-center space-x-0.5 sm:space-x-1 border border-emerald-200/60">
                <ShieldCheck class="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600" />
                <span>SNI</span>
              </span>
              <NuxtLink 
                :to="`/products/${product.slug}`"
                class="text-[10px] sm:text-xs font-bold text-red-600 hover:text-red-700 hover:underline flex items-center space-x-0.5 py-0.5 sm:py-1 shrink-0"
              >
                <span>{{ t('catalog.view_specs') }}</span>
                <ChevronRight class="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </NuxtLink>
            </div>  
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
