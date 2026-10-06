<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

const pillars = computed(() => [
  {
    title: 'SNI',
    icon: '/images/general/icon-sni.png',
    descriptions: [
      'SNI Profil Rangka Baja Ringan No. 8399: 2017',
      'SNI Baja Lembaran dan Gulungan Lapis Paduan Aluminium - Seng (BJLAS) No. 4096: 2007/2019'
    ]
  },
  {
    title: 'TKDN',
    icon: '/images/general/icon-tkdn.png',
    descriptions: [
      locale.value === 'en'
        ? 'As the company\'s commitment to the Indonesian economy and building trust with stakeholders and consumers.'
        : 'Sebagai bentuk komitmen perusahaan dalam ekonomi Indonesia serta membangun kepercayaan dengan pemangku kepentingan dan konsumen.'
    ]
  },
  {
    title: 'MaxiCAD',
    icon: '/images/general/icon-maxicad.png',
    descriptions: [
      locale.value === 'en'
        ? 'A dedicated software designed for KENCANA lightweight steel trusses to ensure structural safety and efficiency.'
        : 'Program khusus yang dirancang untuk kuda kuda Baja Ringan KENCANA, guna menjamin keamanan dan efisiensi struktur.'
    ]
  },
  {
    title: locale.value === 'en' ? 'WARRANTY' : 'GARANSI',
    icon: '/images/general/icon-garansi.png',
    descriptions: [
      locale.value === 'en'
        ? 'KENCANA delivers premium quality products guaranteed with a WARRANTY up to *20 years.'
        : 'KENCANA menghadirkan produk berkualitas yang dijamin dengan GARANSI hingga *20 tahun.'
    ]
  }
])
</script>

<template>
  <div class="w-full font-sans">

    <!-- ===================================================== -->
    <!-- 1. BANNER DENGAN FLOATING DECORATIVE PRODUCTS -->
    <!-- ===================================================== -->
    <section
      class="relative z-[45] h-[180px] bg-gradient-to-b from-white to-[#efefef]
             sm:h-[220px] md:h-auto md:aspect-[1920/400]"
    >
      <!-- 1.png : siku hitam kiri (naik sedikit anggun ke area hero) -->
      <div class="pointer-events-none absolute left-0 top-[-33.6px] sm:top-[-42px] z-0 w-[16%] md:top-[-12.88vw] md:w-[14%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/1.png"
          alt=""
          loading="lazy"
          class="talang-float-1 block h-auto w-full select-none"
        />
      </div>

      <!-- 2.png : end cap kiri bawah (utuh di sisi kiri bawah) -->
      <div class="pointer-events-none absolute left-0 top-[153.6px] sm:top-[192px] z-0 w-[9%] md:left-0 md:top-[20.85vw] md:w-[7%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/2.png"
          alt=""
          loading="lazy"
          class="talang-float-2 block h-auto w-full select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.15)]"
        />
      </div>

      <!-- 3.png : bracket kecil kanan atas (melayang di kanan atas) -->
      <div class="pointer-events-none absolute left-[88%] top-[14.4px] sm:top-[18px] z-0 w-[6.5%] md:left-[92%] md:top-[1.53vw] md:w-[4.5%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/3.png"
          alt=""
          loading="lazy"
          class="talang-float-3 block h-auto w-full select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.10)]"
        />
      </div>

      <!-- 4.png : profil hitam kanan (turun sampai ke sisi kanan) -->
      <div class="pointer-events-none absolute right-0 top-[57.6px] sm:top-[72px] z-0 w-[15%] md:top-[8.28vw] md:w-[12%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/4.png"
          alt=""
          loading="lazy"
          class="talang-float-4 block h-auto w-full select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.14)]"
        />
      </div>

      <!-- Teks + maskot di tengah -->
      <div class="absolute inset-0 z-10 flex items-center justify-center px-6 pt-[3%] text-center">
        <div class="flex flex-col items-center">
          <h3 class="text-lg font-normal leading-tight tracking-tight text-slate-800 sm:text-2xl lg:text-[30px]">
            {{ locale === 'en' ? 'Expert in Lightweight Steel' : 'Ahli dalam Produk' }}
          </h3>
          <p class="mt-1 text-lg leading-tight tracking-tight text-slate-900 sm:text-2xl lg:text-[30px]">
            <span class="font-bold">{{ locale === 'en' ? 'Products' : 'Baja Ringan' }}</span>
            <span class="font-normal text-slate-800"> {{ locale === 'en' ? 'Since 1991' : 'Sejak 1991' }}</span>
          </p>
          <img
            src="/images/general/ttt-1.svg"
            alt="#tidak TIPU TIPU"
            class="mx-auto mt-4 block h-auto w-20 object-contain sm:w-24 lg:mt-5 lg:w-28"
          />
        </div>
      </div>
    </section>


    <!-- ===================================================== -->
    <!-- 2. KELEBIHAN PRODUK -->
    <!-- ===================================================== -->
    <section class="bg-white py-10 sm:py-12 lg:py-14">
      <div class="mx-auto max-w-[1300px] px-6 sm:px-10 lg:px-16">

        <!-- SECTION TITLE -->
        <div class="mb-6 sm:mb-7 lg:mb-8">
          <h3 class="text-xl font-bold leading-tight text-red-600 sm:text-2xl">
            {{ t('home.about_advantages') }}
          </h3>

          <!-- LOGO KENCANA -->
          <div class="mt-2 w-[190px] sm:w-[220px] lg:w-[250px]">
            <img
              src="/assets/img/logokmb.png"
              alt="KENCANA"
              class="block h-auto w-full object-contain object-left"
            />
          </div>
        </div>

        <!-- PRODUCT ADVANTAGES -->
        <div
          class="grid grid-cols-1 gap-8
                 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10
                 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-0"
        >
          <div
            v-for="p in pillars"
            :key="p.title"
            class="flex flex-col items-start text-left"
          >
            <!-- ICON -->
            <div
              class="mb-3 flex h-[72px] w-[72px] items-center justify-start
                     sm:h-[82px] sm:w-[82px]
                     lg:h-[92px] lg:w-[92px]"
            >
              <img
                :src="p.icon"
                :alt="p.title"
                class="block h-full w-full object-contain object-left"
              />
            </div>

            <!-- TITLE -->
            <h3 class="mb-1.5 text-base font-bold leading-tight tracking-wide text-slate-900 sm:text-lg">
              {{ p.title }}
            </h3>

            <!-- DESCRIPTION -->
            <div class="max-w-[260px] space-y-1.5 text-xs leading-[1.55] text-slate-600 sm:text-[13px]">
              <p v-for="(desc, dIdx) in p.descriptions" :key="dIdx">
                {{ desc }}
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>

  </div>
</template>

<style scoped>
/*
  Animasi floating talang yang halus, slow, tenang, dan stabil di SEMUA device (Mobile, Tablet, Desktop).
  - Menggunakan 1 transform tunggal per elemen (mencegah glitch nested transform & beat frequency).
  - Menggunakan kurva sinusoidal murni (0% -> 50% -> 100%) dengan durasi panjang (6.5s - 8.5s).
  - Tanpa kalkulasi dinamis calc() yang sering error / getar pada WebKit / Mobile Safari.
*/
@keyframes floatA {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(3px, -12px, 0) rotate(1.5deg);
  }
}

@keyframes floatB {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(-2px, 10px, 0) rotate(-1.5deg);
  }
}

@keyframes floatC {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(-2px, -8px, 0) rotate(2deg);
  }
}

@keyframes floatD {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(3px, -14px, 0) rotate(-1.5deg);
  }
}

/* Penerapan animasi pada masing-masing talang */
.talang-float-1 {
  animation: floatA 7s ease-in-out infinite;
  will-change: transform;
  transform-origin: center center;
  filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.45)) drop-shadow(0 8px 14px rgba(0, 0, 0, 0.10));
}

.talang-float-2 {
  animation: floatB 8s ease-in-out -2s infinite;
  will-change: transform;
  transform-origin: center center;
}

.talang-float-3 {
  animation: floatC 6.5s ease-in-out -1.2s infinite;
  will-change: transform;
  transform-origin: center center;
}

.talang-float-4 {
  animation: floatD 8.5s ease-in-out -3.5s infinite;
  will-change: transform;
  transform-origin: center center;
}

/* =========================================================
   Mobile & Tablet (max-width: 767px): Gerakan mikro agar tenang dan tidak bergetar di HP
   ========================================================= */
@media (max-width: 767px) {
  @keyframes floatA {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    50%      { transform: translate3d(1px, -5px, 0) rotate(0.8deg); }
  }

  @keyframes floatB {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    50%      { transform: translate3d(-1px, 4px, 0) rotate(-0.8deg); }
  }

  @keyframes floatC {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    50%      { transform: translate3d(-1px, -4px, 0) rotate(1deg); }
  }

  @keyframes floatD {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    50%      { transform: translate3d(1px, -6px, 0) rotate(-0.8deg); }
  }

  .talang-float-1 { animation-duration: 6s; }
  .talang-float-2 { animation-duration: 7s; }
  .talang-float-3 { animation-duration: 5.5s; }
  .talang-float-4 { animation-duration: 7.5s; }
}

/* Accessibility: nonaktifkan jika pengguna memilih reduce motion */
@media (prefers-reduced-motion: reduce) {
  .talang-float-1,
  .talang-float-2,
  .talang-float-3,
  .talang-float-4 {
    animation: none !important;
  }
}
</style>