<script setup lang="ts">
import { ref } from 'vue'
import {
  ChevronRight,
  ShieldCheck,
  Zap,
  Layers,
  Crosshair,
  Activity,
  Wrench,
  CheckCircle2,
  ArrowRight
} from 'lucide-vue-next'
import { useBautProduct } from '~/composables/useBautProduct'

const {
  productInfo,
  variants,
  specifications,
  features,
  seoData
} = useBautProduct()

const activeVariantId = ref(variants[0].id)
const activeVariant = computed(() => variants.find(v => v.id === activeVariantId.value) || variants[0])

const iconMap: Record<string, any> = {
  Zap,
  Layers,
  ShieldCheck,
  Crosshair,
  Activity,
  Wrench
}

useHead({
  title: seoData.title,
  link: [
    { rel: 'canonical', href: seoData.canonical }
  ]
})

useSeoMeta({
  title: seoData.title,
  description: seoData.description,
  ogTitle: seoData.title,
  ogDescription: seoData.description,
  ogUrl: seoData.canonical,
  ogImage: seoData.ogImage,
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: 'id_ID',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <div class="baut-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Breadcrumb & Hero Section -->
    <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12">
      <!-- Breadcrumb -->
      <nav class="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium mb-6" aria-label="Breadcrumb">
        <NuxtLink to="/products" class="hover:text-[#E31E24] transition-colors">
          Produk
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
        <NuxtLink to="/produk-pendukung" class="hover:text-[#E31E24] transition-colors">
          Pendukung
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
        <span class="text-[#E31E24] font-bold" aria-current="page">
          Baut &amp; Fasteners
        </span>
      </nav>

      <!-- Hero Main Content -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div class="lg:col-span-7">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold tracking-wider uppercase mb-4 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-[#E31E24]"></span>
            HIGH TENSILE FASTENERS
          </div>

          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
            {{ productInfo.title }}
          </h1>

          <p class="text-base sm:text-lg font-semibold text-[#E31E24] mb-4">
            {{ productInfo.tagline }}
          </p>

          <p class="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
            {{ productInfo.description }}
          </p>

          <!-- Quote Highlight Callout -->
          <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border-l-4 border-[#E31E24] text-xs sm:text-sm text-slate-700 leading-relaxed mb-6">
            {{ productInfo.quoteHighlight }}
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <a
              href="#varian-baut"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] text-white text-xs sm:text-sm font-bold shadow-md hover:bg-[#c7171d] transition-all hover:scale-105"
            >
              <span>Lihat Varian Baut</span>
              <ArrowRight class="w-4 h-4" />
            </a>
            <a
              href="#spesifikasi-teknis"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold hover:bg-slate-200 transition-colors"
            >
              <span>Spesifikasi Teknis</span>
            </a>
          </div>
        </div>

        <!-- Hero Graphic Showcase Photo -->
        <div class="lg:col-span-5 flex justify-center">
          <div class="relative w-full max-w-[460px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 group">
            <img
              :src="productInfo.showcaseImage"
              alt="Baut SDS Kencana High Tensile"
              class="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
              <span class="text-xs font-bold uppercase tracking-wider text-red-400 mb-1">
                Zinium® G550 High Tensile Steel
              </span>
              <h3 class="text-lg font-bold">
                Baut SDS Roofing + Ring Karet EPDM
              </h3>
              <p class="text-xs text-white/80 mt-1">
                Koneksi kedap air, anti karat hingga >1.000 jam salt spray.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section: 4 Varian Baut Kencana (Interactive Showcase) -->
    <section id="varian-baut" class="w-full bg-[#F8F9FA] py-16 border-y border-slate-200/80">
      <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
            VARIAN LENGKAP
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
            Tipe &amp; Aplikasi Fastener KENCANA®
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Pilihlah jenis baut yang sesuai dengan kebutuhan struktur rangka atap, dinding partisi drywall, maupun penutup atap metal Anda.
          </p>
        </div>

        <!-- 4 Variant Tabs Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <button
            v-for="v in variants"
            :key="v.id"
            @click="activeVariantId = v.id"
            class="flex flex-col text-left p-5 rounded-2xl transition-all duration-300 border focus:outline-none"
            :class="[
              activeVariantId === v.id
                ? 'bg-white border-[#E31E24] shadow-xl ring-2 ring-red-100 -translate-y-1'
                : 'bg-white/70 border-slate-200 hover:bg-white hover:border-slate-300 shadow-xs'
            ]"
          >
            <span class="text-[10px] font-extrabold px-2 py-0.5 rounded bg-red-50 text-[#E31E24] self-start mb-2">
              {{ v.type.split(' ')[0] }}
            </span>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 mb-1" :class="{'text-[#E31E24]': activeVariantId === v.id}">
              {{ v.name }}
            </h3>
            <p class="text-xs text-slate-500 line-clamp-2">
              {{ v.application }}
            </p>
          </button>
        </div>

        <!-- Active Variant Spotlight Detail Card -->
        <div class="w-full bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 shadow-md">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-8">
              <div class="inline-block px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold uppercase mb-2">
                {{ activeVariant.type }}
              </div>
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                {{ activeVariant.name }}
              </h3>
              <p class="text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
                {{ activeVariant.description }}
              </p>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-[11px] font-bold text-slate-400 uppercase block mb-1">Aplikasi Utama</span>
                  <span class="text-xs sm:text-sm font-semibold text-slate-800">{{ activeVariant.application }}</span>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-[11px] font-bold text-slate-400 uppercase block mb-1">Tipe Kepala (Head)</span>
                  <span class="text-xs sm:text-sm font-semibold text-slate-800">{{ activeVariant.headType }}</span>
                </div>
              </div>

              <div>
                <span class="text-xs font-bold text-slate-900 block mb-2">Pilihan Dimensi / Ukuran:</span>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="sz in activeVariant.sizes"
                    :key="sz"
                    class="px-3 py-1.5 rounded-lg bg-red-50 text-[#E31E24] text-xs font-bold border border-red-100"
                  >
                    {{ sz }}
                  </span>
                </div>
              </div>
            </div>

            <div class="lg:col-span-4 flex justify-center">
              <div class="w-full max-w-[280px] aspect-square rounded-2xl bg-[#F8F9FA] p-6 flex flex-col items-center justify-center border border-slate-100 shadow-inner text-center">
                <img
                  :src="activeVariant.image"
                  :alt="activeVariant.name"
                  class="w-full h-full object-contain drop-shadow-md mb-2"
                />
                <span class="text-xs font-bold text-slate-700">KENCANA® Genuine Fastener</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section: Spesifikasi Teknis -->
    <section id="spesifikasi-teknis" class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div class="lg:col-span-5">
          <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
            STANDARISASI NASIONAL
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
            Spesifikasi Mutu Material
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
            Baut KENCANA® menggunakan baja Zinium® G550 berdaya tarik tinggi dengan perlindungan lapisan Ruspert / Zinc yang lolos pengujian korosi kabut garam lebih dari 1.000 jam tanpa tanda karat.
          </p>

          <div class="p-5 rounded-2xl bg-gradient-to-br from-red-50 to-orange-50 border border-red-100">
            <h4 class="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <ShieldCheck class="w-5 h-5 text-[#E31E24]" />
              Ketahanan Korosi Bimetalik
            </h4>
            <p class="text-xs text-slate-600 leading-relaxed">
              Lapisan pelindung khusus mencegah reaksi elektrolisis antara sekrup dan rangka galvalum Zinium®, menjamin umur struktur atap puluhan tahun.
            </p>
          </div>
        </div>

        <div class="lg:col-span-7">
          <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="bg-gradient-to-r from-slate-900 to-slate-800 text-white px-6 py-4 flex items-center justify-between">
              <span class="font-bold text-sm tracking-wide">Data Parameter Fastener</span>
              <span class="text-xs px-2 py-0.5 rounded bg-[#E31E24] font-bold">SNI &amp; AS 3566</span>
            </div>
            <div class="divide-y divide-slate-100">
              <div
                v-for="(spec, index) in specifications"
                :key="index"
                class="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 transition-colors hover:bg-slate-50/80"
                :class="{'bg-red-50/30': spec.highlight}"
              >
                <span class="text-xs sm:text-sm font-semibold text-slate-600 mb-1 sm:mb-0">
                  {{ spec.label }}
                </span>
                <span
                  class="text-xs sm:text-sm font-bold"
                  :class="spec.highlight ? 'text-[#E31E24]' : 'text-slate-900'"
                >
                  {{ spec.value }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section: Fitur & Keunggulan -->
    <section class="w-full bg-[#F8F9FA] py-16 border-t border-slate-200/80">
      <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
            KEUNGGULAN UTAMA
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
            Kelebihan Baut SDS &amp; Fastener KENCANA®
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Menjamin kemudahan pemasangan oleh tukang dan keamanan maksimal terhadap goncangan angin kencang maupun getaran gempa.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="(feature, index) in features"
            :key="index"
            class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1"
          >
            <div class="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-[#E31E24] mb-4">
              <component :is="iconMap[feature.icon]" class="w-6 h-6" />
            </div>
            <h3 class="text-base font-bold text-slate-900 mb-2">
              {{ feature.title }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {{ feature.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Pre-Footer Banner Matching Live Site -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>

