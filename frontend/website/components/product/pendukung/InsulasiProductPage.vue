<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useInsulasiProduct } from '~/composables/useInsulasiProduct'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productInfo,
  variants,
  seoData
} = useInsulasiProduct()

useHead({
  title: () => seoData.value.title,
  meta: [
    { name: 'description', content: () => seoData.value.description },
    { property: 'og:title', content: () => seoData.value.title },
    { property: 'og:description', content: () => seoData.value.description },
    { property: 'og:image', content: () => seoData.value.ogImage },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
  ]
})
</script>

<template>
  <div class="insulasi-catalog-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E3000F] selection:text-white">
    <!-- ======================================================== -->
    <!-- SECTION 1: HERO / BANNER (100% Sesuai Halaman Katalog)    -->
    <!-- ======================================================== -->
    <header class="relative w-full overflow-hidden bg-slate-900 min-h-[380px] sm:min-h-[440px] md:min-h-[480px] flex flex-col justify-between pt-24 sm:pt-28 pb-12 sm:pb-16 text-center text-white">
      <!-- Background Texture Bubble Wrap Asli -->
      <img
        :src="productInfo.heroBgImage"
        alt="Bubble Insulation KENCANA"
        class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />
      <!-- Subtle Overlay agar teks putih terbaca sangat kontras & jernih -->
      <div class="absolute inset-0 bg-black/40 backdrop-blur-[0.5px]" aria-hidden="true" />

      <!-- Breadcrumbs Navigasi Website -->
      <div class="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8 text-left">
        <nav
          aria-label="Breadcrumb"
          class="inline-flex flex-wrap items-center px-4 py-1.5 sm:px-5 sm:py-2 rounded-full border border-white/40 bg-white/15 backdrop-blur-md text-white text-[11px] sm:text-xs font-medium shadow-sm transition-all hover:bg-white/25 max-w-full"
        >
          <NuxtLink to="/produk" class="hover:text-white/80 transition-colors">
            {{ isEn ? 'Products' : 'Produk' }}
          </NuxtLink>
          <span class="mx-1.5 sm:mx-2 text-white/60">/</span>
          <NuxtLink :to="productInfo.parentCategoryUrl" class="hover:text-white/80 transition-colors">
            {{ isEn ? 'Supporting' : 'Pendukung' }}
          </NuxtLink>
          <span class="mx-1.5 sm:mx-2 text-white/60">/</span>
          <span class="text-white font-semibold">
            Bubble Insulation
          </span>
        </nav>
      </div>

      <!-- Teks Utama Header: Judul & Deskripsi Sesuai Brosur -->
      <div class="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 my-auto text-center space-y-4 sm:space-y-5">
        <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white drop-shadow-md">
          {{ productInfo.heroTitle }}
        </h1>
        <p class="text-xs sm:text-sm md:text-base lg:text-[17px] text-white/95 leading-relaxed font-normal max-w-3xl mx-auto drop-shadow-sm px-2">
          {{ productInfo.heroDescription }}
        </p>
      </div>
    </header>

    <!-- ======================================================== -->
    <!-- SECTION 2: MENGAPA MEMILIH BUBBLE INSULATION?            -->
    <!-- ======================================================== -->
    <section class="w-full bg-white py-12 sm:py-16 lg:py-20 overflow-hidden">
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <!-- Kolom Kiri: Teks -->
          <div class="lg:col-span-6 space-y-4 sm:space-y-6 text-left">
            <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-extrabold tracking-tight leading-tight">
              <span class="text-slate-900 block">{{ productInfo.whyChooseHeading1 }}</span>
              <span class="text-[#E3000F] block">{{ productInfo.whyChooseHeading2 }}</span>
            </h2>
            <p class="text-xs sm:text-sm md:text-base text-slate-700 leading-relaxed font-normal text-justify sm:text-left">
              {{ productInfo.whyChooseDescription }}
            </p>
          </div>

          <!-- Kolom Kanan: Visual Roll Terbuka -->
          <div class="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <div class="w-full max-w-[540px] flex items-center justify-center">
              <img
                :src="productInfo.rollImage"
                alt="Roll Bubble Insulation KENCANA"
                class="w-full h-auto object-contain transition-transform duration-500 hover:scale-105"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ======================================================== -->
    <!-- SECTION 3: TABEL SPESIFIKASI 3 TIPE (100% PERSIS KATALOG) -->
    <!-- ======================================================== -->
    <section class="w-full bg-[#EAEAEA] py-12 sm:py-16">
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-3 shadow-xs rounded-xl overflow-hidden border border-slate-300/40">
          <!-- Kolom 1: KI-01 BM -->
          <div class="bg-[#ECECEC] p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-300/60">
            <div>
              <!-- Kode Produk -->
              <h3 class="text-xl sm:text-2xl font-bold text-[#E3000F] tracking-tight mb-1">
                KI-01 BM
              </h3>
              <!-- Subtipe -->
              <div class="text-xs sm:text-sm text-slate-800 leading-snug mb-8 min-h-[38px]">
                <p>Foil Laminated Air Bubble (FLAB)</p>
                <p>Bubble Metalizing Double Side</p>
              </div>

              <!-- Data Spesifikasi -->
              <div class="space-y-6 text-xs sm:text-sm">
                <!-- Spec -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Spec</h4>
                  <p class="text-slate-700">MPET + Bubble + MPET</p>
                </div>

                <!-- Size (PxL) -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">{{ isEn ? 'Size (LxW)' : 'Size (PxL)' }}</h4>
                  <p class="text-slate-700">+/- (25 m x 1,2 m)</p>
                  <p class="text-slate-700">+/- 30 m²</p>
                </div>

                <!-- Diameter -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Diameter</h4>
                  <p class="text-slate-700">+/- 34 cm</p>
                </div>

                <!-- Thck | Wgt -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Thck | Wgt</h4>
                  <p class="text-slate-700">4 mm | +/- 5 kg (per roll)</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Kolom 2: KI-01 BAC (Glossy/Doff) - Background Abu Sedikit Lebih Gelap Seperti Katalog -->
          <div class="bg-[#DFE1E5] p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-300/60">
            <div>
              <!-- Kode Produk -->
              <h3 class="text-xl sm:text-2xl font-bold text-[#E3000F] tracking-tight mb-1">
                KI-01 BAC (Glossy/Doff)
              </h3>
              <!-- Subtipe -->
              <div class="text-xs sm:text-sm text-slate-800 leading-snug mb-8 min-h-[38px]">
                <p>Foil Laminated Air Bubble (FLAB)</p>
                <p>Bubble Aluminium Coating Double Side</p>
              </div>

              <!-- Data Spesifikasi -->
              <div class="space-y-6 text-xs sm:text-sm">
                <!-- Spec -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Spec</h4>
                  <p class="text-slate-700">Alu Co. + Bubble + Alu Co.</p>
                </div>

                <!-- Size (PxL) -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">{{ isEn ? 'Size (LxW)' : 'Size (PxL)' }}</h4>
                  <p class="text-slate-700">+/- (25 m x 1,2 m)</p>
                  <p class="text-slate-700">+/- 30 m²</p>
                </div>

                <!-- Diameter -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Diameter</h4>
                  <p class="text-slate-700">+/- 34 cm</p>
                </div>

                <!-- Thck | Wgt -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Thck | Wgt</h4>
                  <p class="text-slate-700">4 mm | +/- 9 kg (per roll)</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Kolom 3: KIA-1000 (Lite) -->
          <div class="bg-[#ECECEC] p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <!-- Kode Produk -->
              <h3 class="text-xl sm:text-2xl font-bold text-[#E3000F] tracking-tight mb-1">
                KIA-1000 (Lite)
              </h3>
              <!-- Subtipe -->
              <div class="text-xs sm:text-sm text-slate-800 leading-snug mb-8 min-h-[38px]">
                <p>Bubble Aluminium Insulation FR</p>
              </div>

              <!-- Data Spesifikasi -->
              <div class="space-y-6 text-xs sm:text-sm">
                <!-- Spec -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Spec</h4>
                  <p class="text-slate-700">AL Foil - Bubble - AL Foil</p>
                  <div class="text-slate-600 text-xs flex justify-between max-w-[210px] mt-0.5">
                    <span>(7 mic)</span>
                    <span>(7 mic)</span>
                  </div>
                </div>

                <!-- Size (PxL) -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">{{ isEn ? 'Size (LxW)' : 'Size (PxL)' }}</h4>
                  <p class="text-slate-700">+/- (30 m x 1,2 m)</p>
                  <p class="text-slate-700">+/- 36 m²</p>
                </div>

                <!-- Diameter -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Diameter</h4>
                  <p class="text-slate-700">+/- 3,5 cm</p>
                </div>

                <!-- Thck | Wgt -->
                <div>
                  <h4 class="font-bold text-slate-900 mb-0.5">Thck | Wgt</h4>
                  <p class="text-slate-700">10 mm | +/- 350 gsm</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ======================================================== -->
    <!-- SECTION 4: SCAN QR & FOTO APLIKASI ATAP KENCANA          -->
    <!-- ======================================================== -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <!-- Kolom Kiri: QR Code & Teks Brosur -->
          <div class="md:col-span-5 flex items-center gap-4 sm:gap-6">
            <div class="w-24 sm:w-28 md:w-32 flex-shrink-0">
              <img
                :src="productInfo.qrImage"
                alt="QR Code Bubble Insulation KENCANA"
                class="w-full h-auto object-contain border border-slate-200 rounded-lg p-1.5 bg-white shadow-2xs"
                loading="lazy"
              />
            </div>
            <p class="text-xs sm:text-sm md:text-base font-semibold text-slate-800 leading-snug">
              {{ isEn ? 'Scan QR to get more detailed information' : 'Scan QR untuk dapatkan informasi lebih lengkap' }}
            </p>
          </div>

          <!-- Kolom Kanan: Foto Pemasangan Atap Nyata Sesuai Brosur -->
          <div class="md:col-span-7 flex justify-center md:justify-end">
            <div class="w-full max-w-[560px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
              <img
                :src="productInfo.roofImage"
                alt="Aplikasi Bubble Insulation KENCANA pada Atap"
                class="w-full h-auto object-cover transition-transform duration-500 hover:scale-105"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Pre-Footer Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>
