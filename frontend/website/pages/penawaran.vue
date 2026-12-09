<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import {
  Mail,
  MapPin,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Check,
  Search,
  MessageCircle,
  Instagram,
  Globe,
  X,
  FileCheck2
} from 'lucide-vue-next'
import { INDONESIA_CITIES } from '~/data/indonesiaCities'
import { usePublicProducts } from '~/composables/usePublicProducts'
import { trackPixelLead } from '~/composables/useMetaPixel'

import imgHeaderBanner from '~/assets/landingpage/Group 1000003606.png'
import imgHeroProject from '~/assets/landingpage/P1480427 1.png'
import imgSniGroup from '~/assets/landingpage/sni group@3x 1.png'
import imgLogoTidakTipuTipu from '~/assets/landingpage/Logo tidak tipu tipu lurus 2.png'

import imgBgRangkaAtap from '~/assets/landingpage/Mask group (1).png'
import imgBgCeiling from '~/assets/landingpage/Mask group (2).png'
import imgBgAtap from '~/assets/landingpage/Mask group (3).png'
import imgBgDecking from '~/assets/landingpage/Mask group (4).png'

import imgKanalC from '~/assets/landingpage/Kanal 2.png'
import imgReng from '~/assets/landingpage/reng 4.png'
import imgCeiling3d from '~/assets/landingpage/ceiling 3d gabungan@2x 2.png'
import imgParaPara from '~/assets/landingpage/para-para-promo.png'
import imgTebalPhoto from '~/assets/landingpage/pengukuran ketebalan@3x 3.png'
import imgTebalIcon from '~/assets/landingpage/Group 1000003592.png'
import imgBeratPhoto from '~/assets/landingpage/berat kanal c 1.png'
import imgBeratIcon from '~/assets/landingpage/Group 1000003591.png'
import imgSniPhoto from '~/assets/landingpage/Group 1000003608.png'
import imgSniIcon from '~/assets/landingpage/Group 1000003593.png'

import imgEcodeckNt from '~/assets/landingpage/ecodeck-nt-1000-promo.png'
import imgEcodeck1000 from '~/assets/landingpage/ecodeck-1000-promo.png'
import imgAirclad from '~/assets/landingpage/airclad-promo.png'

definePageMeta({
  layout: false
})

useSeoMeta({
  title: 'Penawaran Spesial Baja Ringan Kencana | Gratis Konsultasi Konstruksi',
  description:
    'Isi formulir penawaran spesial Kencana Indonesia. Dapatkan penawaran spesial, gratis konsultasi & perhitungan konstruksi baja ringan SNI & TKDN.',
  ogTitle: 'Penawaran Spesial Baja Ringan Kencana | #tidakTIPUTIPU',
  ogDescription:
    'Dapatkan penawaran spesial dan gratis konsultasi perhitungan konstruksi untuk produk baja ringan berstandar SNI & TKDN.',
  ogUrl: 'https://kencanaindonesia.co.id/penawaran',
  ogType: 'website'
})

useHead({
  link: [{ rel: 'canonical', href: 'https://kencanaindonesia.co.id/penawaran' }]
})

interface OfferForm {
  firstName: string
  phone: string
  email: string
  city: string
  product: string
  agreedPrivacy: boolean
}

interface ProductCategoryGroup {
  id: number | string
  name: string
  slug: string
  products: string[]
}

const STATIC_PRODUCT_CATEGORIES: ProductCategoryGroup[] = [
  {
    id: 1,
    name: 'Rangka Baja Ringan',
    slug: 'rangka-baja-ringan',
    products: ['Kanal C (Truss)', 'Reng Asimetris']
  },
  {
    id: 2,
    name: 'Rangka Baja Berat',
    slug: 'rangka-baja-berat',
    products: ['CNP Baja Hitam', 'Kanalum (Kanal C Galvalum Berat)', 'Wide Flange (WF)']
  },
  {
    id: 3,
    name: 'Rangka Partisi',
    slug: 'rangka-partisi',
    products: ['Metal Stud', 'U-Runner']
  },
  {
    id: 4,
    name: 'Rangka Plafon',
    slug: 'rangka-plafon',
    products: ['Hollow Plafon Kencana', 'Furing System', 'Wall Angle', 'Shadow Line']
  },
  {
    id: 5,
    name: 'Struktural Decking',
    slug: 'struktural-decking',
    products: ['Floor Deck Bondek KF-620', 'Ecodeck', 'Ecodeck NT', 'Endstop Bondek', 'Wiremesh']
  },
  {
    id: 6,
    name: 'Roofing & Atap Spandek',
    slug: 'roofing-atap',
    products: [
      'Atap Spandek KR3 760',
      'Atap Spandek KR5 750',
      'Atap Spandek KR9 680 / KR10 760 / KR12 930',
      'Ecoclip (690 & 1000)',
      'Ecosnap',
      'Ecospan (750 & 1000)',
      'Ecotrim (1060)',
      'Econine',
      'Gelombang Bulat',
      'Trimlock',
      'Atap Lengkung',
      'Atap Lengkung Flora',
      'Airclad',
      'Atap UPVC Kencana'
    ]
  },
  {
    id: 7,
    name: 'Genteng Metal',
    slug: 'genteng-metal',
    products: [
      'Genteng Klasik Kencana',
      'Genteng Cakra Kencana',
      'Genteng Rocky Kencana',
      'Genteng Tora-Tora Kencana'
    ]
  },
  {
    id: 8,
    name: 'Aksesoris Atap',
    slug: 'aksesoris-atap',
    products: [
      'Nok Standar (Segitiga)',
      'Nok Bulat',
      'Nok Genteng Kencana',
      'Nok Cropping',
      'Nok SPC',
      'Turbin Ventilator Kencana'
    ]
  },
  {
    id: 9,
    name: 'Dekoratif & Pintu',
    slug: 'dekoratif-pintu',
    products: [
      'Pintu Ruangan Kencana',
      'Pintu Kamar Mandi Kencana',
      'Pintu Classic Kencana',
      'Ceiling 3D & Plafon Dekoratif',
      'Louvre (Kisi-Kisi Baja)',
      'Para-Para Kencana'
    ]
  },
  {
    id: 10,
    name: 'Pendukung & Insulasi',
    slug: 'pendukung-insulasi',
    products: [
      'Bubble Insulation Kencana',
      'Self Drilling Screw (SDS)',
      'Talang System Kencana',
      'Pipa Galvanis Kotak & Bulat',
      'Spring Clip Green House'
    ]
  }
]

const form = ref<OfferForm>({
  firstName: '',
  phone: '',
  email: '',
  city: '',
  product: '',
  agreedPrivacy: true
})

const formError = ref('')
const isSubmitting = ref(false)
const isSubmitted = ref(false)
const showPrivacyModal = ref(false)
const showTermsModal = ref(false)

// Searchable City Dropdown State
const cityDropdownRef = ref<HTMLElement | null>(null)
const citySearchInputRef = ref<HTMLInputElement | null>(null)
const isCityOpen = ref(false)
const citySearch = ref('')

const filteredCities = computed(() => {
  const q = citySearch.value.trim().toLowerCase()
  if (!q) return INDONESIA_CITIES
  return INDONESIA_CITIES.filter((c) => c.toLowerCase().includes(q))
})

const toggleCityDropdown = () => {
  isProductOpen.value = false
  isCityOpen.value = !isCityOpen.value
  if (isCityOpen.value) {
    nextTick(() => {
      citySearchInputRef.value?.focus()
    })
  }
}

const selectCity = (cityName: string) => {
  form.value.city = cityName
  isCityOpen.value = false
  citySearch.value = ''
}

// Searchable Expandable Product Category Dropdown State (Data from Website API + Fallback)
const productDropdownRef = ref<HTMLElement | null>(null)
const productSearchInputRef = ref<HTMLInputElement | null>(null)
const isProductOpen = ref(false)
const productSearch = ref('')
const expandedCategoryId = ref<number | string | null>(null)
const productCategories = ref<ProductCategoryGroup[]>(STATIC_PRODUCT_CATEGORIES)

const { getCategories, getAllProducts } = usePublicProducts()

const loadWebsiteProducts = async () => {
  try {
    const [cats, prods] = await Promise.all([getCategories(), getAllProducts()])
    if (Array.isArray(cats) && cats.length > 0 && Array.isArray(prods) && prods.length > 0) {
      const activeProds = prods.filter((p) => p.status !== 'discontinued')
      const grouped: ProductCategoryGroup[] = cats
        .filter((c) => c.is_active !== false)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((cat) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          products: activeProds
            .filter((p) => p.product_category_id === cat.id)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((p) => p.name)
        }))
        .filter((g) => g.products.length > 0)

      if (grouped.length > 0) {
        productCategories.value = grouped
      }
    }
  } catch {
    // Keep static website catalog fallback
  }
}

const filteredProductSearchResults = computed(() => {
  const q = productSearch.value.trim().toLowerCase()
  if (!q) return []
  const matches: Array<{ productName: string; categoryName: string }> = []
  for (const cat of productCategories.value) {
    const catMatches = cat.name.toLowerCase().includes(q)
    for (const prod of cat.products) {
      if (catMatches || prod.toLowerCase().includes(q)) {
        matches.push({ productName: prod, categoryName: cat.name })
      }
    }
  }
  return matches
})

const toggleProductDropdown = () => {
  isCityOpen.value = false
  isProductOpen.value = !isProductOpen.value
  if (isProductOpen.value) {
    nextTick(() => {
      productSearchInputRef.value?.focus()
    })
  }
}

const toggleCategoryExpand = (catId: number | string) => {
  expandedCategoryId.value = expandedCategoryId.value === catId ? null : catId
}

const selectProductItem = (productName: string) => {
  form.value.product = productName
  isProductOpen.value = false
  productSearch.value = ''
}

const handleDocumentClick = (e: MouseEvent) => {
  const target = e.target as Node
  if (isCityOpen.value && cityDropdownRef.value && !cityDropdownRef.value.contains(target)) {
    isCityOpen.value = false
  }
  if (isProductOpen.value && productDropdownRef.value && !productDropdownRef.value.contains(target)) {
    isProductOpen.value = false
  }
}

const handleEscapeKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    isCityOpen.value = false
    isProductOpen.value = false
  }
}

onMounted(() => {
  loadWebsiteProducts()
  if (typeof document !== 'undefined') {
    document.addEventListener('click', handleDocumentClick)
    document.addEventListener('keydown', handleEscapeKey)
  }
})

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('click', handleDocumentClick)
    document.removeEventListener('keydown', handleEscapeKey)
  }
})

const CARD_TO_WEBSITE_PRODUCT_MAP: Record<string, string> = {
  'Kanal C': 'Kanal C (Truss)',
  'Reng Asimetris': 'Reng Asimetris',
  'Ceiling 3D': 'Ceiling 3D & Plafon Dekoratif',
  'Para-Para': 'Para-Para Kencana',
  'Ecosnap 450': 'Ecosnap',
  AirClad: 'Airclad',
  'Ecodeck NT 1000': 'Ecodeck NT',
  'Ecodeck 1000': 'Ecodeck'
}

const buildWhatsappUrl = () => {
  const fullName = form.value.firstName.trim()
  const lines = [
    'Halo KENCANA 👋',
    '',
    'Saya ingin mengklaim *Penawaran Spesial & Gratis Konsultasi Konstruksi* melalui halaman /penawaran:',
    `• Nama: ${fullName || '-'}`,
    `• No. Telepon: ${form.value.phone || '-'}`,
    `• Email: ${form.value.email || '-'}`,
    `• Kota: ${form.value.city || '-'}`,
    `• Produk yang dibutuhkan: ${form.value.product || 'Konsultasi Umum'}`,
    '',
    'Mohon dibantu informasi harga resmi dan perhitungannya. Terima kasih!'
  ]
  return `https://api.whatsapp.com/send/?phone=6281131158000&text=${encodeURIComponent(lines.join('\n'))}`
}

const selectProductAndScroll = (productName: string) => {
  form.value.product = CARD_TO_WEBSITE_PRODUCT_MAP[productName] || productName
  isSubmitted.value = false
  if (typeof document !== 'undefined') {
    const el = document.getElementById('form-penawaran')
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

const handleSubmit = async () => {
  formError.value = ''

  if (!form.value.firstName.trim()) {
    formError.value = 'Mohon lengkapi Nama Anda.'
    return
  }
  if (!form.value.phone.trim() || form.value.phone.trim().length < 8) {
    formError.value = 'Mohon masukkan nomor telepon / WhatsApp yang valid.'
    return
  }
  if (!form.value.email.trim() || !form.value.email.includes('@')) {
    formError.value = 'Mohon masukkan alamat email yang valid.'
    return
  }
  if (!form.value.agreedPrivacy) {
    formError.value = 'Anda harus menyetujui Kebijakan Privasi sebelum mengirim formulir.'
    return
  }

  isSubmitting.value = true
  try {
    trackPixelLead({
      content_name: form.value.product || 'Penawaran Spesial Kencana',
      content_category: 'Landing Page Penawaran',
      city: form.value.city || undefined
    })

    if (typeof window !== 'undefined' && Array.isArray((window as any).dataLayer)) {
      ;(window as any).dataLayer.push({
        event: 'generate_lead',
        lead_source: 'landing_page_penawaran',
        product_interest: form.value.product || 'general',
        city: form.value.city || 'unspecified'
      })
    }

    isSubmitted.value = true
  } finally {
    isSubmitting.value = false
  }
}

const resetForm = () => {
  isSubmitted.value = false
  formError.value = ''
}
</script>

<template>
  <div class="min-h-screen bg-white text-slate-900 font-sans antialiased flex flex-col overflow-x-hidden">
    <!-- Hero Photo with Top Header Overlaid on Sky -->
    <section class="relative w-full min-h-[220px] sm:min-h-[440px] lg:min-h-[600px] aspect-[16/10] sm:aspect-[16/9] max-h-[760px] bg-white overflow-hidden">
      <img
        :src="imgHeroProject"
        alt="Proyek Konstruksi Baja Ringan KENCANA #tidakTIPUTIPU"
        class="w-full h-full object-cover object-bottom"
      />
      <!-- Soft White Top Fade for Header -->
      <div
        class="absolute inset-x-0 top-0 h-20 sm:h-24 lg:h-28 bg-gradient-to-b from-white/95 via-white/55 to-transparent pointer-events-none"
      ></div>

      <!-- Overlaid Header Content (Left & Right Edge Aligned) -->
      <header class="absolute inset-x-0 top-0 z-10">
        <div class="w-full px-4 sm:px-8 lg:px-14 pt-3 sm:pt-5 lg:pt-6 flex items-center justify-between gap-4">
          <!-- Left: No.1 Baja Ringan di Indonesia -->
          <div class="h-8 sm:h-11 lg:h-14 aspect-[465/120] overflow-hidden shrink-0">
            <img
              :src="imgHeaderBanner"
              alt="No. 1 Baja Ringan di Indonesia"
              class="w-full h-full object-cover object-left"
            />
          </div>

          <!-- Right: KENCANA Ahlinya Baja Ringan -->
          <NuxtLink
            to="/"
            class="h-8 sm:h-11 lg:h-14 aspect-[410/120] overflow-hidden shrink-0 block"
            aria-label="Kencana Indonesia"
          >
            <img
              :src="imgHeaderBanner"
              alt="KENCANA Ahlinya Baja Ringan"
              class="w-full h-full object-cover object-right"
            />
          </NuxtLink>
        </div>
      </header>
    </section>

    <!-- Promo Left + Floating Form Right (Side-by-side & Overlapping Hero on Mobile, Tablet & Desktop) -->
    <section class="relative z-20 max-w-[980px] w-full mx-auto px-2.5 sm:px-6 pb-8 sm:pb-16 lg:pb-20">
      <div class="grid grid-cols-12 gap-2 sm:gap-6 md:gap-8 lg:gap-10 items-start">
        <!-- Left Column: Red Spesial Card, Consultation Card, SNI Badges -->
        <div class="col-span-5 pt-3 sm:pt-6 md:pt-8 space-y-2 sm:space-y-4 flex flex-col items-center text-center">
          <!-- Promo Boxes Group (Tight vertical spacing & matching Figma proportions) -->
          <div class="w-full max-w-[340px] space-y-1.5 sm:space-y-2.5">
            <!-- Red Promo Card: Figma 534x311 ratio, radius 35 scaled, #E52D27, Figtree 40/50 & 120 Bold -->
            <div
              class="w-full aspect-[534/311] rounded-[10px] sm:rounded-[22px] bg-[#E52D27] text-white px-2 py-2 sm:px-5 sm:py-5 shadow-[0_4px_12px_rgba(0,0,0,0.14)] sm:shadow-[0_6px_18px_rgba(0,0,0,0.14)] flex items-center justify-center"
            >
              <h1 class="font-figtree text-left tracking-normal">
                <span class="block text-[9.5px] min-[400px]:text-[11px] sm:text-[18px] md:text-[21px] lg:text-[25.5px] font-normal text-white leading-[1.25]">
                  Isi formulir untuk<br />dapatkan penawaran
                </span>
                <span class="block mt-0.5 sm:mt-1.5 text-[28px] min-[400px]:text-[32px] sm:text-[54px] md:text-[62px] lg:text-[76px] font-bold text-white leading-[0.95]">
                  spesial
                </span>
              </h1>
            </div>

            <!-- White Consultation Card: Figma 534x177 ratio, radius 35 scaled, Figtree 40/50 #FF0000 -->
            <div
              class="w-full aspect-[534/177] rounded-[10px] sm:rounded-[22px] bg-white border border-slate-100/80 px-2 py-1.5 sm:px-5 sm:py-4 shadow-[0_3px_10px_rgba(0,0,0,0.08)] sm:shadow-[0_4px_18px_rgba(0,0,0,0.08)] flex items-center justify-center"
            >
              <p class="font-figtree text-left tracking-normal text-[9px] min-[400px]:text-[10px] sm:text-[17px] md:text-[21px] lg:text-[25.5px] font-normal text-[#FF0000] leading-[1.25]">
                Gratis konsultasi dan<br />perhitungan konstruksi
              </p>
            </div>
          </div>

          <!-- SNI & Certifications Strip -->
          <div class="w-full max-w-[340px] flex flex-col items-start gap-1 sm:gap-2 pt-0.5 sm:pt-1">
            <img
              :src="imgSniGroup"
              alt="Sertifikasi Green Label, SNI, MAXI, KAN"
              class="h-5 min-[400px]:h-6 sm:h-10 md:h-12 w-full object-contain object-left"
            />
            <button
              type="button"
              @click="showTermsModal = true"
              class="text-[8px] sm:text-[11px] font-normal text-slate-700 hover:text-red-600 underline-offset-2 hover:underline"
            >
              *S&amp;K Berlaku
            </button>
          </div>
        </div>

        <!-- Right Column: Floating White Form Card overlapping hero on mobile, tablet & desktop -->
        <div id="form-penawaran" class="col-span-7 -mt-10 sm:-mt-20 md:-mt-24 lg:-mt-28">
          <div
            class="max-w-md md:max-w-[490px] w-full mx-auto md:ml-auto bg-white rounded-xl sm:rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.12)] sm:shadow-[0_14px_45px_rgba(0,0,0,0.12)] border border-slate-100/90 px-3.5 pt-4 pb-3.5 sm:p-6 md:p-8 lg:p-10"
          >
            <!-- Success State -->
            <div v-if="isSubmitted" class="py-4 sm:py-6 text-center space-y-3 sm:space-y-5">
              <div
                class="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto"
              >
                <CheckCircle2 class="w-7 h-7 sm:w-9 sm:h-9" />
              </div>
              <div class="space-y-1.5 sm:space-y-2">
                <h2 class="text-base sm:text-xl font-bold text-slate-900">
                  Terima Kasih, {{ form.firstName }}!
                </h2>
                <p class="text-[11px] sm:text-sm text-slate-600 max-w-md mx-auto">
                  Data permintaan penawaran Anda telah kami terima. Klik tombol di bawah untuk langsung terhubung dengan tim WhatsApp Halo KENCANA.
                </p>
              </div>
              <div class="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center pt-1 sm:pt-2">
                <a
                  :href="buildWhatsappUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 py-2.5 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-lg transition-all"
                >
                  <MessageCircle class="w-4 h-4" />
                  <span>Lanjut ke WhatsApp KENCANA</span>
                </a>
                <button
                  type="button"
                  @click="resetForm"
                  class="inline-flex items-center justify-center px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-colors"
                >
                  Ubah Data
                </button>
              </div>
            </div>

            <!-- Form with On-Border Inset Labels -->
            <form v-else @submit.prevent="handleSubmit" class="space-y-3 sm:space-y-5">
              <!-- Nama -->
              <div class="relative">
                <label
                  for="firstName"
                  class="absolute -top-1.5 sm:-top-2 left-2 sm:left-3.5 bg-white px-0.5 sm:px-1 text-[7px] sm:text-[11px] font-medium text-slate-800 z-10"
                >
                  Nama <span class="text-red-600">*</span>
                </label>
                <input
                  id="firstName"
                  v-model="form.firstName"
                  type="text"
                  required
                  placeholder="Your name"
                  class="penawaran-input w-full px-2.5 py-1.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl border border-slate-200 bg-white text-[8.5px] sm:text-xs md:text-[13px] leading-[1.35] text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                />
              </div>

              <!-- Nomer Telepon -->
              <div class="relative">
                <label
                  for="phone"
                  class="absolute -top-1.5 sm:-top-2 left-2 sm:left-3.5 bg-white px-0.5 sm:px-1 text-[7px] sm:text-[11px] font-medium text-slate-800 z-10"
                >
                  Nomer Telepon <span class="text-red-600">*</span>
                </label>
                <input
                  id="phone"
                  v-model="form.phone"
                  type="tel"
                  required
                  placeholder="+62845889459"
                  class="penawaran-input w-full pl-2.5 pr-6 py-1.5 sm:pl-4 sm:pr-10 sm:py-3 rounded-lg sm:rounded-xl border border-slate-200 bg-white text-[8.5px] sm:text-xs md:text-[13px] leading-[1.35] text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                />
                <Mail
                  class="w-3 h-3 sm:w-4 sm:h-4 text-slate-500 absolute right-2 sm:right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>

              <!-- E-mail -->
              <div class="relative">
                <label
                  for="email"
                  class="absolute -top-1.5 sm:-top-2 left-2 sm:left-3.5 bg-white px-0.5 sm:px-1 text-[7px] sm:text-[11px] font-medium text-slate-800 z-10"
                >
                  E-mail <span class="text-red-600">*</span>
                </label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  required
                  placeholder="yourmail@gmail.com"
                  class="penawaran-input w-full pl-2.5 pr-6 py-1.5 sm:pl-4 sm:pr-10 sm:py-3 rounded-lg sm:rounded-xl border border-slate-200 bg-white text-[8.5px] sm:text-xs md:text-[13px] leading-[1.35] text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                />
                <Mail
                  class="w-3 h-3 sm:w-4 sm:h-4 text-slate-500 absolute right-2 sm:right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>

              <!-- Kota (Searchable All Indonesia Cities) -->
              <div ref="cityDropdownRef" class="relative">
                <label
                  class="absolute -top-1.5 sm:-top-2 left-2 sm:left-3.5 bg-white px-0.5 sm:px-1 text-[7px] sm:text-[11px] font-medium text-slate-800 z-10 pointer-events-none"
                >
                  Kota
                </label>
                <button
                  type="button"
                  @click="toggleCityDropdown"
                  aria-haspopup="listbox"
                  :aria-expanded="isCityOpen"
                  class="w-full flex items-center justify-between pl-2.5 pr-2 py-1.5 sm:pl-3.5 sm:pr-3.5 sm:py-3 rounded-lg sm:rounded-xl border border-slate-200 bg-white text-[8.5px] sm:text-xs md:text-[13px] leading-[1.35] text-left focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all cursor-pointer"
                >
                  <span class="flex items-center gap-1 sm:gap-2 min-w-0">
                    <MapPin class="w-3 h-3 sm:w-4 sm:h-4 text-slate-500 shrink-0" />
                    <span
                      class="truncate"
                      :class="form.city ? 'text-slate-900 font-medium' : 'text-slate-400'"
                    >
                      {{ form.city || 'Select city' }}
                    </span>
                  </span>
                  <ChevronDown
                    class="w-3 h-3 sm:w-4 sm:h-4 text-slate-500 shrink-0 transition-transform duration-200"
                    :class="isCityOpen ? 'rotate-180' : ''"
                  />
                </button>

                <!-- Searchable Cities Panel -->
                <div
                  v-if="isCityOpen"
                  class="absolute right-0 w-[240px] sm:w-auto sm:left-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
                >
                  <div class="p-2 border-b border-slate-100 bg-slate-50/70">
                    <div class="relative">
                      <Search
                        class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                      <input
                        ref="citySearchInputRef"
                        v-model="citySearch"
                        type="text"
                        placeholder="Cari kota / kabupaten di Indonesia..."
                        class="w-full pl-8 pr-7 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                      />
                      <button
                        v-if="citySearch"
                        type="button"
                        @click="citySearch = ''"
                        class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div class="max-h-56 overflow-y-auto divide-y divide-slate-50">
                    <button
                      v-for="c in filteredCities"
                      :key="c"
                      type="button"
                      @click="selectCity(c)"
                      class="w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                      :class="form.city === c ? 'bg-red-50/80 text-red-700 font-semibold' : 'text-slate-700'"
                    >
                      <span class="truncate">{{ c }}</span>
                      <Check v-if="form.city === c" class="w-3.5 h-3.5 text-red-600 shrink-0" />
                    </button>
                    <div
                      v-if="filteredCities.length === 0"
                      class="px-4 py-6 text-center text-xs text-slate-400"
                    >
                      Kota "{{ citySearch }}" tidak ditemukan.
                    </div>
                  </div>
                </div>
              </div>

              <!-- Produk yang dibutuhkan (Category -> Expandable Products + Search) -->
              <div ref="productDropdownRef" class="relative">
                <label
                  class="absolute -top-1.5 sm:-top-2 left-2 sm:left-3.5 bg-white px-0.5 sm:px-1 text-[7px] sm:text-[11px] font-medium text-slate-800 z-10 pointer-events-none whitespace-nowrap"
                >
                  Produk yang dibutuhkan
                </label>
                <button
                  type="button"
                  @click="toggleProductDropdown"
                  aria-haspopup="listbox"
                  :aria-expanded="isProductOpen"
                  class="w-full flex items-center justify-between px-2.5 py-1.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl border border-slate-200 bg-white text-[8.5px] sm:text-xs md:text-[13px] leading-[1.35] text-left focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all cursor-pointer"
                >
                  <span
                    class="truncate pr-1 sm:pr-2"
                    :class="form.product ? 'text-slate-900 font-medium' : 'text-slate-400'"
                  >
                    {{ form.product || 'Product' }}
                  </span>
                  <ChevronDown
                    class="w-3 h-3 sm:w-4 sm:h-4 text-slate-500 shrink-0 transition-transform duration-200"
                    :class="isProductOpen ? 'rotate-180' : ''"
                  />
                </button>

                <!-- Searchable Category -> Product Panel -->
                <div
                  v-if="isProductOpen"
                  class="absolute right-0 w-[250px] sm:w-auto sm:left-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
                >
                  <div class="p-2 border-b border-slate-100 bg-slate-50/70">
                    <div class="relative">
                      <Search
                        class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                      <input
                        ref="productSearchInputRef"
                        v-model="productSearch"
                        type="text"
                        placeholder="Cari kategori atau nama produk..."
                        class="w-full pl-8 pr-7 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                      />
                      <button
                        v-if="productSearch"
                        type="button"
                        @click="productSearch = ''"
                        class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <!-- Search Mode: Matching Products & Categories -->
                  <div v-if="productSearch.trim()" class="max-h-64 overflow-y-auto divide-y divide-slate-50">
                    <button
                      v-for="item in filteredProductSearchResults"
                      :key="`${item.categoryName}-${item.productName}`"
                      type="button"
                      @click="selectProductItem(item.productName)"
                      class="w-full px-3.5 py-2.5 text-left hover:bg-red-50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      :class="form.product === item.productName ? 'bg-red-50/80 text-red-700 font-semibold' : 'text-slate-800'"
                    >
                      <span class="text-xs truncate">{{ item.productName }}</span>
                      <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 shrink-0">
                        {{ item.categoryName }}
                      </span>
                    </button>
                    <div
                      v-if="filteredProductSearchResults.length === 0"
                      class="px-4 py-6 text-center text-xs text-slate-400"
                    >
                      Produk "{{ productSearch }}" tidak ditemukan.
                    </div>
                  </div>

                  <!-- Default Mode: Categories List (Click category to reveal its products) -->
                  <div v-else class="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    <div v-for="cat in productCategories" :key="cat.id">
                      <button
                        type="button"
                        @click="toggleCategoryExpand(cat.id)"
                        class="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors cursor-pointer"
                        :class="expandedCategoryId === cat.id ? 'bg-red-50/50 text-red-700' : 'text-slate-800'"
                      >
                        <span class="text-xs font-semibold truncate">{{ cat.name }}</span>
                        <span class="flex items-center gap-1.5 shrink-0">
                          <span class="text-[10px] text-slate-400 font-medium">
                            {{ cat.products.length }} produk
                          </span>
                          <ChevronRight
                            class="w-3.5 h-3.5 text-slate-400 transition-transform duration-200"
                            :class="expandedCategoryId === cat.id ? 'rotate-90 text-red-600' : ''"
                          />
                        </span>
                      </button>

                      <!-- Products inside expanded category -->
                      <div
                        v-if="expandedCategoryId === cat.id"
                        class="bg-slate-50/70 border-t border-slate-100 divide-y divide-slate-100/80"
                      >
                        <button
                          v-for="prodName in cat.products"
                          :key="prodName"
                          type="button"
                          @click="selectProductItem(prodName)"
                          class="w-full pl-6 pr-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                          :class="form.product === prodName ? 'text-red-700 font-semibold bg-red-50/80' : 'text-slate-700'"
                        >
                          <span class="truncate">{{ prodName }}</span>
                          <Check v-if="form.product === prodName" class="w-3.5 h-3.5 text-red-600 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Checkbox Kebijakan Privasi -->
              <div class="flex items-start gap-1.5 sm:gap-3 pt-0.5 sm:pt-1">
                <input
                  id="agreedPrivacy"
                  v-model="form.agreedPrivacy"
                  type="checkbox"
                  class="mt-0.5 h-3 w-3 sm:h-4 sm:w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
                />
                <label for="agreedPrivacy" class="text-[8px] sm:text-[11px] md:text-xs text-slate-700 leading-[1.35] sm:leading-[1.45] cursor-pointer">
                  Dengan ini saya menyetujui bahwa data diri yang saya berikan akan dikumpulkan dan diproses sesuai dengan
                  <button
                    type="button"
                    @click.stop="showPrivacyModal = true"
                    class="font-bold text-slate-900 hover:text-red-600 underline-offset-2 hover:underline"
                  >
                    [Kebijakan Privasi]
                  </button>
                  yang berlaku.
                </label>
              </div>

              <!-- Error Alert -->
              <div
                v-if="formError"
                class="p-1.5 sm:p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[9px] sm:text-xs font-medium"
              >
                {{ formError }}
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isSubmitting"
                class="w-full py-2 px-3 sm:py-3.5 sm:px-6 rounded-lg sm:rounded-xl bg-[#D92328] hover:bg-red-700 disabled:opacity-60 text-white font-semibold text-[10px] sm:text-base shadow-sm transition-all cursor-pointer"
              >
                {{ isSubmitting ? 'Memproses...' : 'Dapatkan Penawaran' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- 2x2 Product Category Cards (2x2 Grid on Mobile, Tablet & Desktop) -->
    <section class="max-w-[980px] w-full mx-auto px-2.5 sm:px-6 pb-8 sm:pb-16 lg:pb-20">
      <div class="grid grid-cols-2 gap-2 sm:gap-6">
        <!-- Card 1: Rangka Atap (Kanal C & Reng Asimetris) -->
        <div
          class="relative aspect-[705/550] rounded-[12px] sm:rounded-[22px] overflow-hidden shadow-md border border-slate-200/70 flex flex-col justify-end px-1.5 pb-1.5 sm:px-4 sm:pb-5 group"
        >
          <img
            :src="imgBgRangkaAtap"
            alt="Rangka Atap Baja Ringan"
            class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div class="relative z-10 grid grid-cols-2 gap-1 sm:gap-2.5">
            <div
              @click="selectProductAndScroll('Kanal C')"
              class="aspect-[320/195] bg-white rounded-[8px] sm:rounded-[14px] px-1 pt-1 pb-0.5 sm:px-2.5 sm:pt-3 sm:pb-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center justify-between overflow-hidden"
            >
              <span class="font-figtree text-[6.5px] min-[400px]:text-[7.5px] sm:text-[13px] md:text-[15px] font-normal text-slate-900 leading-tight whitespace-nowrap">Kanal C</span>
              <img :src="imgKanalC" alt="Kanal C" class="h-[60%] w-auto max-w-[82%] object-contain" />
            </div>
            <div
              @click="selectProductAndScroll('Reng Asimetris')"
              class="aspect-[320/195] bg-white rounded-[8px] sm:rounded-[14px] px-1 pt-1 pb-0.5 sm:px-2.5 sm:pt-3 sm:pb-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center justify-between overflow-hidden"
            >
              <span class="font-figtree text-[6.5px] min-[400px]:text-[7.5px] sm:text-[13px] md:text-[15px] font-normal text-slate-900 leading-tight whitespace-nowrap">Reng Asimetris</span>
              <img :src="imgReng" alt="Reng Asimetris" class="h-[64%] w-[86%] object-contain" />
            </div>
          </div>
        </div>

        <!-- Card 2: Plafon & Dekoratif (Ceiling 3D & Para-Para) -->
        <div
          class="relative aspect-[705/550] rounded-[12px] sm:rounded-[22px] overflow-hidden shadow-md border border-slate-200/70 flex flex-col justify-end px-1.5 pb-1.5 sm:px-4 sm:pb-5 group"
        >
          <img
            :src="imgBgCeiling"
            alt="Ceiling 3D dan Para-Para"
            class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div class="relative z-10 grid grid-cols-2 gap-1 sm:gap-2.5">
            <div
              @click="selectProductAndScroll('Ceiling 3D')"
              class="aspect-[320/195] bg-white rounded-[8px] sm:rounded-[14px] px-1 sm:px-3 shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-between gap-0.5 sm:gap-1.5 overflow-hidden relative"
            >
              <img :src="imgCeiling3d" alt="Ceiling 3D" class="h-[92%] w-[46%] object-contain object-bottom self-end shrink-0" />
              <span class="font-figtree text-[6.5px] min-[400px]:text-[7.5px] sm:text-[13px] md:text-[15px] font-normal text-slate-900 leading-tight text-left flex-1">Ceiling 3D</span>
            </div>
            <div
              @click="selectProductAndScroll('Para-Para')"
              class="aspect-[320/195] bg-white rounded-[8px] sm:rounded-[14px] shadow-md hover:shadow-lg transition-all cursor-pointer overflow-hidden relative"
            >
              <span class="font-figtree text-[6.5px] min-[400px]:text-[7.5px] sm:text-[13px] md:text-[15px] font-normal text-slate-900 leading-tight absolute top-[16%] sm:top-[22%] right-[6%] sm:right-[8%] z-10">Para-Para</span>
              <img
                :src="imgParaPara"
                alt="Para-Para"
                class="absolute bottom-0 left-0 w-[88%] max-h-full object-contain object-left-bottom pointer-events-none"
              />
            </div>
          </div>
        </div>

        <!-- Card 3: Atap & Dinding (Ecosnap 450 & AirClad) -->
        <div
          class="relative aspect-[705/550] rounded-[12px] sm:rounded-[22px] overflow-hidden shadow-md border border-slate-200/70 flex flex-col justify-end px-1.5 pb-1.5 sm:px-4 sm:pb-5 group"
        >
          <img
            :src="imgBgAtap"
            alt="Atap Ecosnap 450 dan AirClad"
            class="absolute bottom-0 left-0 object-cover object-left-bottom group-hover:scale-105 transition-transform duration-500"
            style="width: 200%; height: 142%; max-width: none;"
          />
          <div class="relative z-10 grid grid-cols-2 gap-1 sm:gap-2.5">
            <div
              @click="selectProductAndScroll('Ecosnap 450')"
              class="aspect-[320/195] bg-white rounded-[8px] sm:rounded-[14px] px-1 sm:px-3 py-1 sm:py-2 shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-between gap-0.5 sm:gap-1.5 overflow-hidden"
            >
              <div class="w-[54%] h-full flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="/images/products/atap-kalkulator/ecosnap.png"
                  alt="Ecosnap 450"
                  class="w-[95%] max-w-none -rotate-[50deg] object-contain"
                />
              </div>
              <span class="font-figtree text-[6.5px] min-[400px]:text-[7.5px] sm:text-[13px] md:text-[15px] font-normal text-slate-900 leading-[1.25] sm:leading-[1.3] text-left flex-1">
                Ecosnap<br />450
              </span>
            </div>
            <div
              @click="selectProductAndScroll('AirClad')"
              class="aspect-[320/195] bg-white rounded-[8px] sm:rounded-[14px] pt-1 sm:pt-3 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center overflow-hidden relative"
            >
              <span class="font-figtree text-[6.5px] min-[400px]:text-[7.5px] sm:text-[13px] md:text-[15px] font-normal text-slate-900 leading-tight relative z-10">AirClad</span>
              <img
                :src="imgAirclad"
                alt="AirClad"
                class="absolute bottom-0 inset-x-0 mx-auto w-[96%] max-h-[84%] object-contain object-bottom pointer-events-none"
              />
            </div>
          </div>
        </div>

        <!-- Card 4: Struktural Decking (Ecodeck NT 1000 & Ecodeck 1000) -->
        <div
          class="relative aspect-[705/550] rounded-[12px] sm:rounded-[22px] overflow-hidden shadow-md border border-slate-200/70 flex flex-col justify-end px-1.5 pb-1.5 sm:px-4 sm:pb-5 group"
        >
          <img
            :src="imgBgDecking"
            alt="Ecodeck NT 1000 dan Ecodeck 1000"
            class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div class="relative z-10 grid grid-cols-2 gap-1 sm:gap-2.5">
            <div
              @click="selectProductAndScroll('Ecodeck NT 1000')"
              class="aspect-[320/195] bg-white rounded-[8px] sm:rounded-[14px] px-0.5 pt-1 pb-0.5 sm:px-2 sm:pt-3 sm:pb-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center justify-between overflow-hidden"
            >
              <span class="font-figtree text-[6.5px] min-[400px]:text-[7.5px] sm:text-[13px] md:text-[15px] font-normal text-slate-900 leading-tight relative z-10 whitespace-nowrap">Ecodeck NT 1000</span>
              <img :src="imgEcodeckNt" alt="Ecodeck NT 1000" class="w-[84%] max-h-[62%] object-contain" />
            </div>
            <div
              @click="selectProductAndScroll('Ecodeck 1000')"
              class="aspect-[320/195] bg-white rounded-[8px] sm:rounded-[14px] px-0.5 pt-1 pb-0.5 sm:px-2 sm:pt-3 sm:pb-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center justify-between overflow-hidden"
            >
              <span class="font-figtree text-[6.5px] min-[400px]:text-[7.5px] sm:text-[13px] md:text-[15px] font-normal text-slate-900 leading-tight relative z-10 whitespace-nowrap">Ecodeck 1000</span>
              <img :src="imgEcodeck1000" alt="Ecodeck 1000" class="w-[92%] max-h-[58%] object-contain" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3 Red Pillars: Always 1 Row Edge-to-Edge on Mobile, Tablet & Desktop -->
    <section class="w-full pt-3 sm:pt-6 md:pt-8 pb-1.5 sm:pb-2.5 md:pb-3">
      <div class="grid grid-cols-[1fr_1.18fr_1fr] gap-1 sm:gap-2 md:gap-3 lg:gap-3.5 px-0">
        <!-- Card 1: Tebal PASTI -->
        <div
          class="relative rounded-l-none rounded-r-[10px] sm:rounded-r-[16px] md:rounded-r-[22px] bg-[#EC0000] text-white overflow-hidden h-[24vw] min-h-[84px] sm:h-[160px] md:h-[220px] lg:h-[280px] xl:h-[310px]"
        >
          <!-- Real Micrometer & Kanal C Photo + Anchored Callout onto 0.720 LCD -->
          <div class="absolute bottom-[2%] left-0 h-[58%] md:h-[48%] lg:h-[50%] xl:h-[62%] aspect-[5358/3135]">
            <img
              :src="imgTebalPhoto"
              alt="Tebal PASTI Pengukuran Mikrometer Kanal C Kencana"
              class="w-full h-full object-contain pointer-events-none"
            />
            <div class="absolute left-[64.5%] -top-[28%] md:-top-[50%] lg:-top-[46%] xl:-top-[30%] bottom-[37%] z-20 pointer-events-none">
              <span class="absolute left-0 top-0 bottom-0 w-px bg-white"></span>
              <div class="absolute left-0 top-0 -translate-y-1/2 flex items-center">
                <span class="w-2.5 sm:w-5 md:w-4 lg:w-6 xl:w-8 2xl:w-12 h-px bg-white"></span>
                <span class="w-1 h-1 sm:w-1.5 sm:h-1.5 md:w-2 md:h-2 rounded-full bg-white shrink-0"></span>
                <div class="ml-0.5 sm:ml-1.5 md:ml-2 xl:ml-3 flex items-center gap-1 sm:gap-1.5 md:gap-2 xl:gap-3">
                  <img :src="imgTebalIcon" alt="" class="w-4 h-4 sm:w-7 sm:h-7 md:w-9 md:h-9 lg:w-12 lg:h-12 xl:w-14 xl:h-14 object-contain shrink-0" />
                  <div class="font-figtree leading-[1.1] text-left whitespace-nowrap">
                    <span class="block text-[6px] sm:text-[10px] md:text-[13px] lg:text-[17px] xl:text-[19px] font-normal">Tebal</span>
                    <span class="block text-[6.5px] sm:text-[11px] md:text-[14px] lg:text-[19px] xl:text-[21px] font-bold tracking-wide">PASTI</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card 2: Berat PASTI -->
        <div
          class="relative rounded-[10px] sm:rounded-[16px] md:rounded-[22px] bg-[#EC0000] text-white overflow-hidden h-[24vw] min-h-[84px] sm:h-[160px] md:h-[220px] lg:h-[280px] xl:h-[310px]"
        >
          <!-- Real Crane Scale & Kanal C Photo + Anchored Callout onto red 9 -->
          <div class="absolute bottom-[1.5%] left-[3%] sm:left-[5%] h-[96%] aspect-[2405/3321]">
            <img
              :src="imgBeratPhoto"
              alt="Berat PASTI Crane Scale Kanal C Kencana"
              class="w-full h-full object-contain pointer-events-none"
            />
            <div class="absolute left-[46.4%] top-[24.6%] h-[11.5%] z-20 pointer-events-none">
              <span class="absolute left-0 top-0 bottom-0 w-px bg-white"></span>
              <div class="absolute left-0 bottom-0 translate-y-1/2 flex items-center">
                <span class="w-5 sm:w-9 md:w-12 lg:w-20 xl:w-28 h-px bg-white"></span>
                <span class="w-1 h-1 sm:w-1.5 sm:h-1.5 md:w-2 md:h-2 rounded-full bg-white shrink-0"></span>
                <div class="ml-0.5 sm:ml-1.5 md:ml-2 lg:ml-3 flex items-center gap-1 sm:gap-1.5 md:gap-2 lg:gap-3">
                  <img :src="imgBeratIcon" alt="" class="w-4 h-4 sm:w-7 sm:h-7 md:w-9 md:h-9 lg:w-12 lg:h-12 xl:w-14 xl:h-14 object-contain shrink-0" />
                  <div class="font-figtree leading-[1.1] text-left whitespace-nowrap">
                    <span class="block text-[6px] sm:text-[10px] md:text-[13px] lg:text-[17px] xl:text-[19px] font-normal">Berat</span>
                    <span class="block text-[6.5px] sm:text-[11px] md:text-[14px] lg:text-[19px] xl:text-[21px] font-bold tracking-wide">PASTI</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card 3: Sertifikasi SNI & TKDN -->
        <div
          class="relative rounded-l-[10px] sm:rounded-l-[16px] md:rounded-l-[22px] rounded-r-none bg-[#EC0000] text-white overflow-hidden h-[24vw] min-h-[84px] sm:h-[160px] md:h-[220px] lg:h-[280px] xl:h-[310px]"
        >
          <!-- Real Magnifying Glass & Printed Kanal C Photo + Anchored Callout onto SNI print -->
          <div class="absolute bottom-[1.5%] left-[2%] sm:left-[4%] h-[78%] sm:h-[80%] md:h-[82%] aspect-[3002/1905]">
            <img
              :src="imgSniPhoto"
              alt="Sertifikasi SNI dan TKDN Kanal C Kencana"
              class="w-full h-full object-contain pointer-events-none"
            />
            <div class="absolute left-[31.2%] top-[10%] bottom-[74%] z-20 pointer-events-none">
              <span class="absolute left-0 top-0 bottom-0 w-px bg-white"></span>
              <span class="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-1 h-1 sm:w-1.5 sm:h-1.5 md:w-2 md:h-2 rounded-full bg-white"></span>
              <div class="absolute left-0 top-0 -translate-x-1/2 -translate-y-full pb-0.5 sm:pb-1 md:pb-1.5">
                <div class="relative flex items-center">
                  <img :src="imgSniIcon" alt="" class="w-4 h-4 sm:w-7 sm:h-7 md:w-9 md:h-9 lg:w-12 lg:h-12 xl:w-14 xl:h-14 object-contain shrink-0" />
                  <div class="absolute left-full ml-1 sm:ml-1.5 md:ml-2 lg:ml-3 font-figtree leading-[1.1] text-left whitespace-nowrap">
                    <span class="block text-[6px] sm:text-[10px] md:text-[13px] lg:text-[17px] xl:text-[19px] font-normal">Sertifikasi</span>
                    <span class="block text-[6.5px] sm:text-[11px] md:text-[14px] lg:text-[19px] xl:text-[21px] font-bold tracking-wide">SNI &amp; TKDN</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Full-Width Red #tidakTIPUTIPU Banner -->
    <section class="bg-[#EC0000] text-white py-5 sm:py-9 md:py-12 lg:py-14 text-center">
      <div class="max-w-5xl mx-auto px-4 flex justify-center">
        <img
          :src="imgLogoTidakTipuTipu"
          alt="#tidakTIPUTIPU"
          class="w-[150px] sm:w-[280px] md:w-[400px] lg:w-[460px] h-auto object-contain"
        />
      </div>
    </section>

    <!-- Black Bottom Contact Bar -->
    <footer class="bg-black text-white py-3 sm:py-5 md:py-6 mt-auto font-figtree">
      <div
        class="max-w-4xl mx-auto px-2 sm:px-6 flex flex-row flex-nowrap items-center justify-center gap-3 sm:gap-8 md:gap-14 text-[8.5px] min-[400px]:text-[9.5px] sm:text-[13px] md:text-[15px] font-normal whitespace-nowrap"
      >
        <div class="inline-flex items-center gap-1 sm:gap-2.5 text-white">
          <div class="inline-flex items-center gap-0.5 sm:gap-1.5">
            <a
              href="https://www.tiktok.com/@kencana.bajaringan"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok Kencana Baja Ringan"
              class="w-3.5 h-3.5 sm:w-5 sm:h-5 md:w-6 md:h-6 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
            >
              <svg class="w-2 h-2 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.16z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/kencana.bajaringan/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Kencana Baja Ringan"
              class="w-3.5 h-3.5 sm:w-5 sm:h-5 md:w-6 md:h-6 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Instagram class="w-2 h-2 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 stroke-[2.2]" />
            </a>
          </div>
          <a
            href="https://www.instagram.com/kencana.bajaringan/"
            target="_blank"
            rel="noopener noreferrer"
            class="text-white hover:text-slate-200 transition-colors"
          >
            kencana.bajaringan
          </a>
        </div>

        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1 sm:gap-2.5 text-white hover:text-slate-200 transition-colors"
        >
          <Globe class="w-3.5 h-3.5 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white stroke-[1.75] shrink-0" />
          <span>kencanaindonesia.co.id</span>
        </NuxtLink>

        <span class="inline-flex items-center gap-1 sm:gap-2.5 text-white">
          <span class="w-3.5 h-3.5 sm:w-5 sm:h-5 md:w-6 md:h-6 rounded-full bg-white text-black flex items-center justify-center shrink-0">
            <MapPin class="w-2 h-2 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 stroke-[2.4]" />
          </span>
          <span>Jl. Bubutan No. 127</span>
        </span>
      </div>
    </footer>

    <!-- Kebijakan Privasi & S&K Modals -->
    <Teleport to="body">
      <div
        v-if="showPrivacyModal"
        class="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        @click.self="showPrivacyModal = false"
      >
        <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div class="flex items-center gap-2">
              <FileCheck2 class="w-5 h-5 text-red-600" />
              <h3 class="text-lg font-bold text-slate-900">Kebijakan Privasi KENCANA</h3>
            </div>
            <button
              type="button"
              @click="showPrivacyModal = false"
              class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
          <div class="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed max-h-72 overflow-y-auto">
            <p>
              PT Kencana Maju Bersama (KENCANA) menghormati privasi Anda dan berkomitmen melindungi data pribadi yang Anda kirimkan melalui formulir penawaran ini.
            </p>
            <p>
              Data berupa nama, nomor telepon, alamat email, kota domisili, dan kebutuhan produk hanya digunakan untuk keperluan konsultasi konstruksi, pengiriman penawaran harga resmi, serta layanan pelanggan KENCANA.
            </p>
            <p>
              Kami tidak memperjualbelikan atau membagikan data pribadi Anda kepada pihak ketiga di luar kepentingan layanan resmi KENCANA.
            </p>
          </div>
          <div class="pt-2 flex justify-end">
            <button
              type="button"
              @click="showPrivacyModal = false"
              class="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold"
            >
              Mengerti
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="showTermsModal"
        class="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        @click.self="showTermsModal = false"
      >
        <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-lg font-bold text-slate-900">Syarat &amp; Ketentuan Promo</h3>
            <button
              type="button"
              @click="showTermsModal = false"
              class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
          <ul class="text-xs sm:text-sm text-slate-600 space-y-2 list-disc pl-5 leading-relaxed">
            <li>Penawaran spesial berlaku untuk produk pilihan sesuai ketersediaan stok cabang.</li>
            <li>Promo berlaku selama periode kampanye berlangsung dan tidak dapat digabungkan dengan promo lain.</li>
            <li>Gratis konsultasi &amp; perhitungan konstruksi dilakukan oleh tim teknis resmi KENCANA.</li>
            <li>Konfirmasi akhir diskon akan diinformasikan oleh tim sales resmi KENCANA setelah verifikasi kebutuhan proyek.</li>
          </ul>
          <div class="pt-2 flex justify-end">
            <button
              type="button"
              @click="showTermsModal = false"
              class="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
@media screen and (max-width: 640px) {
  #form-penawaran .penawaran-input,
  #form-penawaran .penawaran-input::placeholder {
    font-size: 8.5px !important;
    line-height: 1.35 !important;
  }
}
</style>
