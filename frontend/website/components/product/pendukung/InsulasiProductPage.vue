<script setup lang="ts">
import { ref } from 'vue'
import {
  ChevronRight,
  Sun,
  VolumeX,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Ruler,
  Layers,
  ArrowRight
} from 'lucide-vue-next'
import { useInsulasiProduct } from '~/composables/useInsulasiProduct'

const {
  productInfo,
  variants,
  specifications,
  features,
  installationTips,
  seoData
} = useInsulasiProduct()

const activeVariantId = ref(variants[0].id)
const activeVariant = computed(() => variants.find(v => v.id === activeVariantId.value) || variants[0])

const iconMap: Record<string, any> = {
  Sun,
  VolumeX,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Ruler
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
  <div class="insulasi-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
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
          Bubble Insulation
        </span>
      </nav>

      <!-- Hero Main Content -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div class="lg:col-span-7">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold tracking-wider uppercase mb-4 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-[#E31E24]"></span>
            THERMAL &amp; ACOUSTIC SHIELD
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
              href="#varian-insulasi"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] text-white text-xs sm:text-sm font-bold shadow-md hover:bg-[#c7171d] transition-all hover:scale-105"
            >
              <span>Bandingkan 3 Varian</span>
              <ArrowRight class="w-4 h-4" />
            </a>
            <a
              href="#spesifikasi-teknis"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold hover:bg-slate-200 transition-colors"
            >
              <span>Spesifikasi Termal</span>
            </a>
          </div>
        </div>

        <!-- Hero Graphic Showcase Photo -->
        <div class="lg:col-span-5 flex justify-center">
          <div class="relative w-full max-w-[420px] aspect-[4/5] rounded-3xl bg-gradient-to-b from-[#F8F9FA] to-[#EDEFF2] border border-slate-200/80 p-6 flex flex-col items-center justify-center shadow-lg overflow-hidden group">
            <img
              :src="productInfo.heroImage"
              alt="Bubble Insulation Kencana Roll"
              class="w-full h-full object-contain drop-shadow-xl transition-transform duration-500 group-hover:scale-105"
            />
            <div class="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-xs rounded-xl p-3 border border-slate-200/60 shadow-xs text-center">
              <span class="text-xs font-bold text-slate-900 block">Reflective Foil Double Side</span>
              <span class="text-[11px] text-slate-500">Daya Pantul Panas Radiasi 97%</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section: 3 Varian Bubble Insulation (Interactive Comparison) -->
    <section id="varian-insulasi" class="w-full bg-[#F8F9FA] py-16 border-y border-slate-200/80">
      <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
            PILIHAN TIPE
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
            3 Varian Bubble Insulation KENCANA®
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Disesuaikan secara spesifik untuk kebutuhan hunian residensial, fasilitas komersial, maupun bangunan industri bentang lebar.
          </p>
        </div>

        <!-- 3 Variant Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            v-for="v in variants"
            :key="v.id"
            @click="activeVariantId = v.id"
            class="flex flex-col text-left p-6 rounded-3xl transition-all duration-300 border focus:outline-none"
            :class="[
              activeVariantId === v.id
                ? 'bg-white border-[#E31E24] shadow-xl ring-2 ring-red-100 -translate-y-1'
                : 'bg-white/70 border-slate-200 hover:bg-white hover:border-slate-300 shadow-xs'
            ]"
          >
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-red-50 text-[#E31E24]">
                {{ v.badge }}
              </span>
              <span class="text-xs font-bold text-slate-400 font-mono">{{ v.size }}</span>
            </div>
            <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-1" :class="{'text-[#E31E24]': activeVariantId === v.id}">
              {{ v.name }}
            </h3>
            <p class="text-xs text-slate-500 mb-4 line-clamp-2">
              {{ v.subType }}
            </p>

            <div class="mt-auto pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <div class="flex justify-between">
                <span class="text-slate-400">Spesifikasi:</span>
                <span class="font-semibold text-slate-800">{{ v.spec }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">Luas Roll:</span>
                <span class="font-semibold text-slate-800">{{ v.area }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">Tebal / Berat:</span>
                <span class="font-semibold text-slate-800">{{ v.thicknessWeight }}</span>
              </div>
            </div>
          </button>
        </div>

        <!-- Active Variant Spotlight Card -->
        <div class="w-full bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 shadow-md">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-8">
              <div class="inline-block px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold uppercase mb-2">
                {{ activeVariant.subType }}
              </div>
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                {{ activeVariant.name }}
              </h3>
              <p class="text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
                {{ activeVariant.application }}
              </p>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-[10px] font-bold text-slate-400 uppercase block mb-1">Struktur Lapisan</span>
                  <span class="text-xs font-bold text-slate-900">{{ activeVariant.spec }}</span>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-[10px] font-bold text-slate-400 uppercase block mb-1">Dimensi Gulungan</span>
                  <span class="text-xs font-bold text-slate-900">{{ activeVariant.size }}</span>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-[10px] font-bold text-slate-400 uppercase block mb-1">Cakupan Luas</span>
                  <span class="text-xs font-bold text-slate-900">{{ activeVariant.area }}</span>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-[10px] font-bold text-slate-400 uppercase block mb-1">Tebal &amp; Berat</span>
                  <span class="text-xs font-bold text-slate-900">{{ activeVariant.thicknessWeight }}</span>
                </div>
              </div>
            </div>

            <div class="lg:col-span-4 flex justify-center">
              <div class="w-full max-w-[280px] aspect-square rounded-2xl bg-[#F8F9FA] p-6 flex flex-col items-center justify-center border border-slate-100 shadow-inner text-center">
                <img
                  :src="productInfo.heroImage"
                  :alt="activeVariant.name"
                  class="w-full h-full object-contain drop-shadow-md mb-2"
                />
                <span class="text-xs font-bold text-slate-700">100% Fiberglass-Free</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section: Spesifikasi Teknis & Kinerja Termal -->
    <section id="spesifikasi-teknis" class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div class="lg:col-span-5">
          <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
            DATA TEKNIS TERUJI
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
            Kinerja Termal &amp; Akustik
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
            Menahan radiasi panas matahari secara optimal dengan daya pantul 97% serta mereduksi transmisi kebisingan tetesan air hujan pada atap seng atau galvalum.
          </p>

          <!-- Project Application Photo -->
          <div class="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-3">
            <img
              :src="productInfo.projectImage"
              alt="Aplikasi Bubble Insulation di Bawah Atap Industri Kencana"
              class="w-full h-auto object-cover rounded-xl"
              loading="lazy"
            />
            <span class="text-[11px] text-slate-500 text-center block mt-2 font-medium">
              Aplikasi Bubble Insulation pada Rangka Atap Baja Bentang Lebar
            </span>
          </div>
        </div>

        <div class="lg:col-span-7">
          <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="bg-gradient-to-r from-slate-900 to-slate-800 text-white px-6 py-4 flex items-center justify-between">
              <span class="font-bold text-sm tracking-wide">Parameter Efisiensi Insulasi</span>
              <span class="text-xs px-2 py-0.5 rounded bg-[#E31E24] font-bold">97% HEAT REFLECTION</span>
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
            SOLUSI CERDAS
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
            Keunggulan Bubble Insulation KENCANA®
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Menghadirkan lingkungan interior yang lebih sejuk, tenang saat hujan lebat, dan aman bagi kesehatan pernapasan.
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

    <!-- Section: Panduan Pemasangan -->
    <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="max-w-2xl mb-12">
        <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
          METODE INSTALASI
        </span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
          Panduan Pemasangan Bubble Insulation
        </h2>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Pemasangan rapi dan tepat memastikan performa pemantulan panas dan peredaman suara bekerja pada efisiensi maksimal.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          v-for="tip in installationTips"
          :key="tip.step"
          class="relative bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <span class="text-3xl font-black text-[#E31E24]/20 block mb-3 font-mono">
              {{ tip.step }}
            </span>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 mb-2">
              {{ tip.title }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {{ tip.description }}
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

