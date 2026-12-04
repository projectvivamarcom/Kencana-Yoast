<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  CheckCircle2,
  Scale,
  MessageCircle,
  Instagram,
  Globe,
  X,
  FileCheck2
} from 'lucide-vue-next'
import { KENCANA_BRANCHES } from '~/data/branchesData'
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
import imgParaPara from '~/assets/landingpage/Mask group (5).png'
import imgMicrometer from '~/assets/landingpage/Group 1000003602.png'

import imgEcodeckNt from '~/assets/img/hero-decking-ecodeck_nt.png'
import imgAirclad from '~/assets/img/airclad.png'

definePageMeta({
  layout: false
})

useSeoMeta({
  title: 'Penawaran Spesial Baja Ringan Kencana | Potongan Hingga 5% & Gratis Konsultasi',
  description:
    'Isi formulir penawaran spesial Kencana Indonesia. Dapatkan potongan pembelian hingga 5%*, gratis konsultasi & perhitungan konstruksi baja ringan SNI & TKDN.',
  ogTitle: 'Penawaran Spesial Baja Ringan Kencana | #tidakTIPUTIPU',
  ogDescription:
    'Potongan pembelian hingga 5%* dan gratis konsultasi perhitungan konstruksi untuk produk baja ringan berstandar SNI & TKDN.',
  ogUrl: 'https://kencanaindonesia.co.id/penawaran',
  ogType: 'website'
})

useHead({
  link: [{ rel: 'canonical', href: 'https://kencanaindonesia.co.id/penawaran' }]
})

interface OfferForm {
  firstName: string
  lastName: string
  phone: string
  email: string
  city: string
  product: string
  agreedPrivacy: boolean
}

const form = ref<OfferForm>({
  firstName: '',
  lastName: '',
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

const cityOptions = computed(() => {
  const unique = Array.from(new Set(KENCANA_BRANCHES.map((b) => b.city.trim()).filter(Boolean)))
  unique.sort((a, b) => a.localeCompare(b, 'id'))
  return [...unique, 'Kota Lainnya']
})

const productOptions = [
  'Kanal C',
  'Reng Asimetris',
  'Ceiling 3D',
  'Para-Para',
  'Ecosnap 450',
  'AirClad',
  'Ecodeck NT 1000',
  'Ecodeck 1000',
  'Lainnya / Konsultasi Proyek'
]

const buildWhatsappUrl = () => {
  const fullName = `${form.value.firstName} ${form.value.lastName}`.trim()
  const lines = [
    'Halo KENCANA 👋',
    '',
    'Saya ingin mengklaim *Penawaran Spesial (Potongan hingga 5%* & Gratis Konsultasi Konstruksi)* melalui halaman /penawaran:',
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
  form.value.product = productName
  isSubmitted.value = false
  if (typeof document !== 'undefined') {
    const el = document.getElementById('form-penawaran')
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

const handleSubmit = async () => {
  formError.value = ''

  if (!form.value.firstName.trim() || !form.value.lastName.trim()) {
    formError.value = 'Mohon lengkapi Nama Awal dan Nama Akhir Anda.'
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
  <div class="min-h-screen bg-white text-slate-900 font-sans antialiased flex flex-col">
    <!-- Hero Photo with Top Header Overlaid on Sky -->
    <section class="relative w-full h-64 sm:h-80 lg:h-[470px] bg-slate-100 overflow-hidden">
      <img
        :src="imgHeroProject"
        alt="Proyek Konstruksi Baja Ringan KENCANA #tidakTIPUTIPU"
        class="w-full h-full object-cover object-center"
      />
      <!-- Soft White Top Fade for Header -->
      <div
        class="absolute inset-x-0 top-0 h-24 sm:h-36 bg-gradient-to-b from-white via-white/90 to-transparent pointer-events-none"
      ></div>

      <!-- Overlaid Header Content -->
      <header class="absolute inset-x-0 top-0 z-10">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
          <NuxtLink to="/" class="block" aria-label="Kencana Indonesia">
            <img
              :src="imgHeaderBanner"
              alt="No. 1 Baja Ringan di Indonesia - KENCANA Ahlinya Baja Ringan"
              class="w-full max-h-10 sm:max-h-14 object-contain"
            />
          </NuxtLink>
        </div>
      </header>
    </section>

    <!-- Promo Left + Floating Form Right (Overlapping Hero Photo) -->
    <section class="relative z-20 max-w-[920px] w-full mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Left Column: Promo Copy, Red 5% Card, Consultation Card, SNI Badges -->
        <div class="lg:col-span-5 pt-6 lg:pt-8 space-y-4 flex flex-col items-center text-center">
          <h1 class="text-base sm:text-[17px] font-medium text-slate-800 leading-snug max-w-[240px]">
            Isi formulir untuk dapatkan penawaran spesial
          </h1>

          <!-- Red Discount Card: Potongan pembelian hingga 5%* -->
          <div
            class="w-full max-w-[270px] rounded-xl bg-[#E31E24] text-white px-5 py-4 shadow-md"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="text-left leading-tight">
                <p class="text-[13px] font-medium text-white">Potongan pembelian</p>
                <p class="text-[13px] font-medium text-white">hingga</p>
              </div>
              <div class="flex items-start leading-none">
                <span class="text-[46px] font-black tracking-tight">5%</span>
                <span class="text-lg font-bold ml-0.5 mt-1">*</span>
              </div>
            </div>
          </div>

          <!-- White Consultation Card -->
          <div
            class="w-full max-w-[270px] rounded-xl bg-white border border-slate-100 px-5 py-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] text-center"
          >
            <p class="text-[13px] font-semibold text-[#E31E24] leading-snug">
              Gratis konsultasi dan perhitungan konstruksi
            </p>
          </div>

          <!-- SNI & Certifications Strip -->
          <div class="w-full max-w-[270px] flex flex-col items-start gap-1 pt-1">
            <img
              :src="imgSniGroup"
              alt="Sertifikasi Green Label, SNI, MAXI, KAN"
              class="h-8 sm:h-9 w-auto object-contain mx-auto"
            />
            <button
              type="button"
              @click="showTermsModal = true"
              class="text-[9px] font-medium text-slate-500 hover:text-red-600 underline-offset-2 hover:underline"
            >
              *S&amp;K Berlaku
            </button>
          </div>
        </div>

        <!-- Right Column: Floating White Form Card overlapping hero -->
        <div id="form-penawaran" class="lg:col-span-7 lg:-mt-40">
          <div
            class="max-w-[430px] w-full mx-auto lg:ml-auto bg-white rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.12)] border border-slate-100 p-6 sm:p-7"
          >
            <!-- Success State -->
            <div v-if="isSubmitted" class="py-6 text-center space-y-5">
              <div
                class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto"
              >
                <CheckCircle2 class="w-9 h-9" />
              </div>
              <div class="space-y-2">
                <h2 class="text-xl font-bold text-slate-900">
                  Terima Kasih, {{ form.firstName }}!
                </h2>
                <p class="text-sm text-slate-600 max-w-md mx-auto">
                  Data permintaan penawaran Anda telah kami terima. Klik tombol di bawah untuk langsung terhubung dengan tim WhatsApp Halo KENCANA.
                </p>
              </div>
              <div class="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <a
                  :href="buildWhatsappUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg transition-all"
                >
                  <MessageCircle class="w-4 h-4" />
                  <span>Lanjut ke WhatsApp KENCANA</span>
                </a>
                <button
                  type="button"
                  @click="resetForm"
                  class="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors"
                >
                  Ubah Data
                </button>
              </div>
            </div>

            <!-- Form with On-Border Inset Labels -->
            <form v-else @submit.prevent="handleSubmit" class="space-y-4">
              <!-- Nama Awal & Nama Akhir -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div class="relative">
                  <label
                    for="firstName"
                    class="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-800 z-10"
                  >
                    Nama Awal <span class="text-red-600">*</span>
                  </label>
                  <input
                    id="firstName"
                    v-model="form.firstName"
                    type="text"
                    required
                    placeholder="Your name"
                    class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                  />
                </div>
                <div class="relative">
                  <label
                    for="lastName"
                    class="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-800 z-10"
                  >
                    Nama Akhir <span class="text-red-600">*</span>
                  </label>
                  <input
                    id="lastName"
                    v-model="form.lastName"
                    type="text"
                    required
                    placeholder="Your last name"
                    class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                  />
                </div>
              </div>

              <!-- Nomer Telepon -->
              <div class="relative">
                <label
                  for="phone"
                  class="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-800 z-10"
                >
                  Nomer Telepon <span class="text-red-600">*</span>
                </label>
                <input
                  id="phone"
                  v-model="form.phone"
                  type="tel"
                  required
                  placeholder="+62845889459"
                  class="w-full pl-3.5 pr-9 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                />
                <Phone
                  class="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>

              <!-- E-mail -->
              <div class="relative">
                <label
                  for="email"
                  class="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-800 z-10"
                >
                  E-mail <span class="text-red-600">*</span>
                </label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  required
                  placeholder="yourmail@gmail.com"
                  class="w-full pl-3.5 pr-9 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                />
                <Mail
                  class="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>

              <!-- Kota -->
              <div class="relative">
                <label
                  for="city"
                  class="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-800 z-10"
                >
                  Kota
                </label>
                <MapPin
                  class="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <select
                  id="city"
                  v-model="form.city"
                  class="w-full appearance-none pl-8 pr-9 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                >
                  <option value="">Select city</option>
                  <option v-for="c in cityOptions" :key="c" :value="c">
                    {{ c }}
                  </option>
                </select>
                <ChevronDown
                  class="w-3.5 h-3.5 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>

              <!-- Produk yang dibutuhkan -->
              <div class="relative">
                <label
                  for="product"
                  class="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-800 z-10"
                >
                  Produk yang dibutuhkan
                </label>
                <select
                  id="product"
                  v-model="form.product"
                  class="w-full appearance-none px-3.5 pr-9 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all"
                >
                  <option value="">Product</option>
                  <option v-for="p in productOptions" :key="p" :value="p">
                    {{ p }}
                  </option>
                </select>
                <ChevronDown
                  class="w-3.5 h-3.5 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>

              <!-- Checkbox Kebijakan Privasi -->
              <div class="flex items-start gap-2.5 pt-1">
                <input
                  id="agreedPrivacy"
                  v-model="form.agreedPrivacy"
                  type="checkbox"
                  class="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
                />
                <label for="agreedPrivacy" class="text-[10px] text-slate-600 leading-relaxed cursor-pointer">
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
                class="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
              >
                {{ formError }}
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isSubmitting"
                class="w-full py-2.5 px-6 rounded-lg bg-[#E31E24] hover:bg-red-700 disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-red-600/20 transition-all cursor-pointer"
              >
                {{ isSubmitting ? 'Memproses...' : 'Dapatkan Penawaran' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- 2x2 Product Category Cards (Matching Screenshot Proportions) -->
    <section class="max-w-[820px] w-full mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <!-- Card 1: Rangka Atap (Kanal C & Reng Asimetris) -->
        <div
          class="relative rounded-2xl overflow-hidden shadow-md border border-slate-200/70 h-64 sm:h-72 flex flex-col justify-end p-3 group"
        >
          <img
            :src="imgBgRangkaAtap"
            alt="Rangka Atap Baja Ringan"
            class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div class="relative z-10 grid grid-cols-2 gap-2.5">
            <div
              @click="selectProductAndScroll('Kanal C')"
              class="bg-white rounded-xl p-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center h-28 justify-between"
            >
              <span class="text-xs font-semibold text-slate-900">Kanal C</span>
              <img :src="imgKanalC" alt="Kanal C" class="h-16 w-auto object-contain" loading="lazy" />
            </div>
            <div
              @click="selectProductAndScroll('Reng Asimetris')"
              class="bg-white rounded-xl p-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center h-28 justify-between"
            >
              <span class="text-xs font-semibold text-slate-900">Reng Asimetris</span>
              <img :src="imgReng" alt="Reng Asimetris" class="h-16 w-auto object-contain" loading="lazy" />
            </div>
          </div>
        </div>

        <!-- Card 2: Plafon & Dekoratif (Ceiling 3D & Para-Para) -->
        <div
          class="relative rounded-2xl overflow-hidden shadow-md border border-slate-200/70 h-64 sm:h-72 flex flex-col justify-end p-3 group"
        >
          <img
            :src="imgBgCeiling"
            alt="Ceiling 3D dan Para-Para"
            class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div class="relative z-10 grid grid-cols-2 gap-2.5">
            <div
              @click="selectProductAndScroll('Ceiling 3D')"
              class="bg-white rounded-xl p-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-between gap-1.5 h-28 overflow-hidden"
            >
              <img :src="imgCeiling3d" alt="Ceiling 3D" class="h-24 w-auto object-contain shrink-0" loading="lazy" />
              <span class="text-xs font-semibold text-slate-900 leading-tight text-left">Ceiling 3D</span>
            </div>
            <div
              @click="selectProductAndScroll('Para-Para')"
              class="bg-white rounded-xl p-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between h-28 overflow-hidden relative"
            >
              <span class="text-xs font-semibold text-slate-900 text-left relative z-10">Para-Para</span>
              <img
                :src="imgParaPara"
                alt="Para-Para"
                class="w-full h-20 object-contain object-right-bottom self-end"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <!-- Card 3: Atap & Dinding (Ecosnap 450 & AirClad) -->
        <div
          class="relative rounded-2xl overflow-hidden shadow-md border border-slate-200/70 h-64 sm:h-72 flex flex-col justify-end p-3 group"
        >
          <img
            :src="imgBgAtap"
            alt="Atap Ecosnap 450 dan AirClad"
            class="absolute bottom-0 left-0 object-cover object-left-bottom"
            style="width: 200%; height: 142%; max-width: none;"
            loading="lazy"
          />
          <div class="relative z-10 grid grid-cols-2 gap-2.5">
            <div
              @click="selectProductAndScroll('Ecosnap 450')"
              class="bg-white rounded-xl p-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-between gap-1 h-28"
            >
              <img
                src="/images/products/atap-kalkulator/ecosnap.png"
                alt="Ecosnap 450"
                class="h-20 w-auto object-contain"
                loading="lazy"
              />
              <span class="text-[11px] font-semibold text-slate-900 leading-tight text-right">Ecosnap 450</span>
            </div>
            <div
              @click="selectProductAndScroll('AirClad')"
              class="bg-white rounded-xl p-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center h-28 justify-between"
            >
              <span class="text-xs font-semibold text-slate-900">AirClad</span>
              <img :src="imgAirclad" alt="AirClad" class="h-16 w-auto object-contain" loading="lazy" />
            </div>
          </div>
        </div>

        <!-- Card 4: Struktural Decking (Ecodeck NT 1000 & Ecodeck 1000) -->
        <div
          class="relative rounded-2xl overflow-hidden shadow-md border border-slate-200/70 h-64 sm:h-72 flex flex-col justify-end p-3 group"
        >
          <img
            :src="imgBgDecking"
            alt="Ecodeck NT 1000 dan Ecodeck 1000"
            class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div class="relative z-10 grid grid-cols-2 gap-2.5">
            <div
              @click="selectProductAndScroll('Ecodeck NT 1000')"
              class="bg-white rounded-xl p-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center h-28 justify-between"
            >
              <span class="text-[11px] font-semibold text-slate-900">Ecodeck NT 1000</span>
              <img :src="imgEcodeckNt" alt="Ecodeck NT 1000" class="h-16 w-auto object-contain" loading="lazy" />
            </div>
            <div
              @click="selectProductAndScroll('Ecodeck 1000')"
              class="bg-white rounded-xl p-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center h-28 justify-between"
            >
              <span class="text-[11px] font-semibold text-slate-900">Ecodeck 1000</span>
              <img
                src="/images/articles/content/6e6231ba_ECODECK_1-800x455-1.png"
                alt="Ecodeck 1000"
                class="h-16 w-auto object-contain"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3 Red Pillars: Tebal PASTI, Berat PASTI, Sertifikasi SNI & TKDN -->
    <section class="max-w-5xl w-full mx-auto px-4 sm:px-6 pb-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <!-- Tebal PASTI -->
        <div
          class="relative rounded-2xl bg-[#E31E24] text-white overflow-hidden shadow-md h-56 flex flex-col justify-between p-5"
        >
          <div class="flex items-center justify-end gap-2 relative z-10">
            <div class="w-8 h-8 rounded-full border border-white/50 flex items-center justify-center text-[10px]">
              <span class="w-2.5 h-2.5 rounded-full bg-white"></span>
            </div>
            <div class="leading-tight">
              <p class="text-sm font-normal">Tebal</p>
              <p class="text-base font-black tracking-wide">PASTI</p>
            </div>
          </div>
          <img
            :src="imgMicrometer"
            alt="Tebal PASTI Pengukuran Mikrometer Kanal C Kencana"
            class="absolute bottom-0 -left-3 h-44 w-auto object-contain pointer-events-none"
            loading="lazy"
          />
        </div>

        <!-- Berat PASTI -->
        <div
          class="relative rounded-2xl bg-[#E31E24] text-white overflow-hidden shadow-md h-56 flex flex-col justify-between p-5"
        >
          <div class="flex items-center justify-end gap-2 relative z-10">
            <div class="w-8 h-8 rounded-full border border-white/50 flex items-center justify-center">
              <Scale class="w-4 h-4 text-white" />
            </div>
            <div class="leading-tight">
              <p class="text-sm font-normal">Berat</p>
              <p class="text-base font-black tracking-wide">PASTI</p>
            </div>
          </div>
          <div class="relative z-10 flex flex-col items-center justify-end mt-auto">
            <!-- Hanging Scale Visual -->
            <div class="w-10 h-6 rounded bg-slate-900 border border-slate-700 flex items-center justify-center shadow">
              <span class="text-[8px] font-mono text-red-400">PASTI</span>
            </div>
            <div class="w-px h-3 bg-slate-900"></div>
            <img
              :src="imgKanalC"
              alt="Berat PASTI Kanal C Kencana"
              class="h-24 w-auto object-contain drop-shadow-xl"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Sertifikasi SNI & TKDN -->
        <div
          class="relative rounded-2xl bg-[#E31E24] text-white overflow-hidden shadow-md h-56 flex flex-col justify-between p-5"
        >
          <div class="flex items-center justify-center gap-2 relative z-10">
            <span class="px-1.5 py-0.5 rounded bg-white text-[#E31E24] text-[10px] font-black">SNI</span>
            <div class="leading-tight">
              <p class="text-sm font-normal">Sertifikasi</p>
              <p class="text-base font-black tracking-wide">SNI &amp; TKDN</p>
            </div>
          </div>
          <div class="relative z-10 -mx-5 -mb-5 mt-2">
            <img
              src="/images/articles/content/0cd188f4_SNI-profil-kencana-printing.jpeg"
              alt="Printing SNI pada profil Kencana"
              class="h-36 w-full object-cover rounded-t-2xl"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Full-Width Red #tidakTIPUTIPU Banner -->
    <section class="bg-[#E31E24] text-white py-6 sm:py-8 text-center">
      <div class="max-w-5xl mx-auto px-4 flex justify-center">
        <img
          :src="imgLogoTidakTipuTipu"
          alt="#tidakTIPUTIPU"
          class="h-8 sm:h-11 w-auto object-contain"
        />
      </div>
    </section>

    <!-- Black Bottom Contact Bar -->
    <footer class="bg-black text-white py-4 mt-auto">
      <div
        class="max-w-5xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-center sm:justify-around gap-4 sm:gap-6 text-xs sm:text-sm"
      >
        <a
          href="https://www.instagram.com/kencana.bajaringan/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 text-slate-200 hover:text-white transition-colors"
        >
          <Instagram class="w-4 h-4 text-white" />
          <span>kencana.bajaringan</span>
        </a>

        <NuxtLink
          to="/"
          class="inline-flex items-center gap-2 text-slate-200 hover:text-white transition-colors"
        >
          <Globe class="w-4 h-4 text-white" />
          <span>kencanaindonesia.co.id</span>
        </NuxtLink>

        <span class="inline-flex items-center gap-2 text-slate-200">
          <MapPin class="w-4 h-4 text-white" />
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
            <li>Potongan pembelian hingga 5% berlaku untuk produk pilihan sesuai ketersediaan stok cabang.</li>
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
