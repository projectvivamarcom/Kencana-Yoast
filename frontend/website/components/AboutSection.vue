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
      <!-- 1.png : siku hitam kiri (naik sedikit ke area hero) -->
      <div class="fy fy-a pointer-events-none absolute left-0 top-[-33.6px] sm:top-[-42px] z-0 w-[16%] md:top-[-12.88vw] md:w-[14%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/1.png"
          alt=""
          loading="lazy"
          class="fx fx-a block h-auto w-full select-none"
        />
      </div>

      <!-- 2.png : end cap kiri bawah (sisi kiri terpotong tepi layar, atas tetap utuh) -->
      <div class="fy fy-b pointer-events-none absolute left-[-5%] top-[153.6px] sm:top-[192px] z-0 w-[9%] md:left-[-3%] md:top-[20.85vw] md:w-[7%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/2.png"
          alt=""
          loading="lazy"
          class="fx fx-b block h-auto w-full select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.15)]"
        />
      </div>

      <!-- 3.png : bracket kecil kanan atas -->
      <div class="fy fy-c pointer-events-none absolute left-[88%] top-[14.4px] sm:top-[18px] z-0 w-[6.5%] md:left-[92%] md:top-[1.53vw] md:w-[4.5%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/3.png"
          alt=""
          loading="lazy"
          class="fx fx-c block h-auto w-full select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.10)]"
        />
      </div>

      <!-- 4.png : profil hitam kanan (turun sampai ke section 2) -->
      <div class="fy fy-d pointer-events-none absolute right-0 top-[57.6px] sm:top-[72px] z-0 w-[15%] md:top-[8.28vw] md:w-[12%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/4.png"
          alt=""
          loading="lazy"
          class="fx fx-d block h-auto w-full select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.14)]"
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
/* Gerak lebih hidup: naik-turun besar + geser samping + miring halus */
/* Dua lapis supaya mulus: wrapper (.fy) gerak vertikal, gambar (.fx) goyang samping + miring.
   Masing-masing hanya 1 segmen (0% -> 100%) dengan easing sinus, jadi tidak ada "berhenti" di tengah. */
@keyframes floatY {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(0, var(--dy), 0); }
}

@keyframes sway {
  from { transform: translate3d(calc(var(--dx) * -1), 0, 0) rotate(calc(var(--rot) * -1)); }
  to   { transform: translate3d(var(--dx), 0, 0) rotate(var(--rot)); }
}

.fy {
  animation: floatY var(--dur-y) cubic-bezier(0.45, 0, 0.55, 1) var(--delay, 0s) infinite alternate;
  will-change: transform;
}

.fx {
  animation: sway calc(var(--dur-y) * 1.35) cubic-bezier(0.45, 0, 0.55, 1) var(--delay, 0s) infinite alternate;
  will-change: transform;
  backface-visibility: hidden;
  transform-origin: center;
}

/* Siku hitam kiri: rim light tipis supaya siluetnya tetap terbaca di atas foto hero yang gelap */
.fx-a { filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.55)) drop-shadow(0 10px 18px rgba(0, 0, 0, 0.12)); }

/* Tiap elemen beda jarak, durasi, rotasi & delay supaya tidak bergerak serempak */
.fy-a { --dy: 170px;  --dx: 34px;  --rot: 12deg;  --dur-y: 2s;   --delay: 0s; }     /* Siku hitam kiri */
.fy-b { --dy: -140px; --dx: -28px; --rot: -16deg; --dur-y: 1.7s; --delay: -1s; }    /* End cap kiri bawah */
.fy-c { --dy: 150px;  --dx: -30px; --rot: 18deg;  --dur-y: 1.6s; --delay: -0.5s; }  /* Bracket kecil kanan atas */
.fy-d { --dy: -180px; --dx: 36px;  --rot: -10deg; --dur-y: 2.3s; --delay: -1.4s; }  /* Profil hitam kanan */

/* Mobile & tablet kecil: tetap terlihat jelas tapi disesuaikan ukuran layar */
@media (max-width: 767px) {
  .fy-a { --dy: 56px;  --dx: 14px;  --rot: 9deg; }
  .fy-b { --dy: -46px; --dx: -10px; --rot: -12deg; }
  .fy-c { --dy: 50px;  --dx: -10px; --rot: 14deg; }
  .fy-d { --dy: -60px; --dx: 14px;  --rot: -8deg; }
}

/* Reduce motion: dikurangi jadi halus (bukan dimatikan) */
@media (prefers-reduced-motion: reduce) {
  .fy {
    --dy: 12px !important;
    --dx: 0px !important;
    --rot: 0deg !important;
  }
}
</style>