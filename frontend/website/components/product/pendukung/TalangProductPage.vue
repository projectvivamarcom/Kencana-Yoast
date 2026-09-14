<script setup lang="ts">
import { ref } from 'vue'
import {
  ChevronRight,
  ShieldCheck,
  Zap,
  BadgePercent,
  Ruler,
  Feather,
  Droplets,
  Layers,
  ArrowRight,
  CheckCircle2
} from 'lucide-vue-next'
import { useTalangProduct } from '~/composables/useTalangProduct'

const {
  productInfo,
  components,
  specifications,
  features,
  installationTips,
  seoData
} = useTalangProduct()

const activeCompId = ref(components[0].id)
const activeComp = computed(() => components.find(c => c.id === activeCompId.value) || components[0])

const iconMap: Record<string, any> = {
  ShieldCheck,
  Zap,
  BadgePercent,
  Ruler,
  Feather,
  Droplets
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
  <div class="talang-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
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
          Talang System
        </span>
      </nav>

      <!-- Hero Main Content (Two Columns: Text & 3D Illustration) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div class="lg:col-span-7">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold tracking-wider uppercase mb-4 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-[#E31E24]"></span>
            ZINIUM® DRAINAGE SYSTEM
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
              href="#komponen-sistem"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] text-white text-xs sm:text-sm font-bold shadow-md hover:bg-[#c7171d] transition-all hover:scale-105"
            >
              <span>Jelajahi 6 Komponen</span>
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

        <!-- Hero Graphic -->
        <div class="lg:col-span-5 flex justify-center">
          <div class="relative w-full max-w-[420px] aspect-[4/5] rounded-3xl bg-gradient-to-b from-[#F8F9FA] to-[#EDEFF2] border border-slate-200/80 p-6 flex flex-col items-center justify-center shadow-lg overflow-hidden">
            <img
              :src="productInfo.elbowImage"
              alt="Talang System Kencana Elbow Downpipe"
              class="w-full h-full object-contain drop-shadow-xl transition-transform duration-500 hover:scale-105"
            />
            <div class="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-xs rounded-xl p-3 border border-slate-200/60 shadow-xs text-center">
              <span class="text-xs font-bold text-slate-900 block">Zinium® Galvalum Coating</span>
              <span class="text-[11px] text-slate-500">Tahan Karat &amp; Tahan Cuaca Tropis</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section: 6 Komponen Sistem Talang (Interactive Showcase) -->
    <section id="komponen-sistem" class="w-full bg-[#F8F9FA] py-16 border-y border-slate-200/80">
      <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
            INTEGRASI LENGKAP
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
            6 Komponen Sistem Talang KENCANA®
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Setiap komponen diproduksi dengan presisi tinggi untuk memastikan perakitan cepat, sambungan rapat tanpa rembes, dan debit drainase maksimal.
          </p>
        </div>

        <!-- 6 Component Cards Grid -->
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 mb-10">
          <button
            v-for="comp in components"
            :key="comp.id"
            @click="activeCompId = comp.id"
            class="flex flex-col items-center text-center p-4 rounded-2xl transition-all duration-300 border focus:outline-none"
            :class="[
              activeCompId === comp.id
                ? 'bg-white border-[#E31E24] shadow-xl ring-2 ring-red-100 -translate-y-1'
                : 'bg-white/70 border-slate-200 hover:bg-white hover:border-slate-300 shadow-xs'
            ]"
          >
            <div class="w-full aspect-[4/3] flex items-center justify-center mb-3 bg-[#F4F5F7] rounded-xl p-2 overflow-hidden">
              <img
                :src="comp.image"
                :alt="comp.name"
                class="w-full h-full object-contain transition-transform duration-300 hover:scale-110"
                loading="lazy"
              />
            </div>
            <h3 class="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1 mb-1" :class="{'text-[#E31E24]': activeCompId === comp.id}">
              {{ comp.name.split('(')[0] }}
            </h3>
            <span class="text-[10px] text-slate-500 font-medium line-clamp-1">
              {{ comp.name.includes('(') ? '(' + comp.name.split('(')[1] : 'Komponen' }}
            </span>
          </button>
        </div>

        <!-- Active Component Spotlight Detail Banner -->
        <div class="w-full bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 shadow-md">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div class="md:col-span-4 flex justify-center">
              <div class="w-full max-w-[240px] aspect-square rounded-2xl bg-[#F8F9FA] p-4 flex items-center justify-center border border-slate-100">
                <img
                  :src="activeComp.image"
                  :alt="activeComp.name"
                  class="w-full h-full object-contain drop-shadow-md"
                />
              </div>
            </div>
            <div class="md:col-span-8">
              <div class="inline-block px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold uppercase mb-2">
                Fungsi &amp; Karakteristik
              </div>
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                {{ activeComp.name }}
              </h3>
              <p class="text-sm sm:text-base text-slate-700 leading-relaxed mb-4">
                {{ activeComp.description }}
              </p>
              <div class="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 class="w-5 h-5 text-[#E31E24] shrink-0 mt-0.5" />
                <p class="text-xs sm:text-sm text-slate-600">
                  <strong class="text-slate-800">Peran Sistem:</strong> {{ activeComp.functionText }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section: Spesifikasi Teknis & Data Dimensi -->
    <section id="spesifikasi-teknis" class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div class="lg:col-span-5">
          <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
            STANDAR MUTU
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
            Spesifikasi Teknis
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
            Dibuat menggunakan bahan Zinium® G300 berstandar SNI 4096:2007 dengan paduan seng dan aluminium untuk daya tahan optimal terhadap korosi asam air hujan.
          </p>

          <!-- Diagram Preview -->
          <div class="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-4">
            <img
              :src="productInfo.diagramImage"
              alt="Diagram Perakitan Talang Air Kencana"
              class="w-full h-auto object-contain rounded-xl"
              loading="lazy"
            />
            <span class="text-[11px] text-slate-500 text-center block mt-3 font-medium">
              Ilustrasi Rangkaian Lengkap Talang System KENCANA®
            </span>
          </div>
        </div>

        <div class="lg:col-span-7">
          <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="bg-gradient-to-r from-slate-900 to-slate-800 text-white px-6 py-4 flex items-center justify-between">
              <span class="font-bold text-sm tracking-wide">Data Parameter Profil</span>
              <span class="text-xs px-2 py-0.5 rounded bg-[#E31E24] font-bold">SNI CERTIFIED</span>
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
            KEUNGGULAN PRODUK
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
            Mengapa Memilih Talang KENCANA®?
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Perlindungan maksimal dari risiko rembesan air ke dinding dan plafon dengan material bermutu tinggi dan pengerjaan presisi.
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

    <!-- Section: Panduan Instalasi -->
    <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="max-w-2xl mb-12">
        <span class="text-xs font-bold uppercase tracking-widest text-[#E31E24] block mb-2">
          PANDUAN PEMASANGAN
        </span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
          Langkah Instalasi Talang yang Benar
        </h2>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Ikuti tata cara pemasangan standar rekomendasi tim teknis KENCANA® untuk menjamin sistem drainase bebas bocor dan tahan lama.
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

