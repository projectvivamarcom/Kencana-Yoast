<script setup lang="ts">
const pillars = [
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
      'Sebagai bentuk komitmen perusahaan dalam ekonomi Indonesia serta membangun kepercayaan dengan pemangku kepentingan dan konsumen.'
    ]
  },
  {
    title: 'MaxiCAD',
    icon: '/images/general/icon-maxicad.png',
    descriptions: [
      'Program khusus yang dirancang untuk kuda kuda Baja Ringan KENCANA, guna menjamin keamanan dan efisiensi struktur.'
    ]
  },
  {
    title: 'GARANSI',
    icon: '/images/general/icon-garansi.png',
    descriptions: [
      'KENCANA menghadirkan produk berkualitas yang dijamin dengan GARANSI hingga *20 tahun.'
    ]
  }
]
</script>

<template>
  <div class="w-full font-sans">

    <!-- ===================================================== -->
    <!-- 1. BANNER DENGAN FLOATING DECORATIVE PRODUCTS -->
    <!-- ===================================================== -->
    <section
      class="relative z-[45] h-[240px] bg-gradient-to-b from-white to-[#efefef]
             sm:h-[300px] md:h-auto md:aspect-[662/203]"
    >
      <!-- 1.png : siku hitam kiri (naik sedikit ke area hero) -->
      <div class="fy fy-a pointer-events-none absolute left-0 top-[-14%] z-0 w-[24%] md:top-[-42%] md:w-[21%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/1.png"
          alt=""
          loading="lazy"
          class="fx fx-a block h-auto w-full select-none"
        />
      </div>

      <!-- 2.png : end cap kiri bawah (sisi kiri terpotong tepi layar, atas tetap utuh) -->
      <div class="fy fy-b pointer-events-none absolute left-[-5%] top-[64%] z-0 w-[13%] md:left-[-4%] md:top-[68%] md:w-[10%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/2.png"
          alt=""
          loading="lazy"
          class="fx fx-b block h-auto w-full select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.15)]"
        />
      </div>

      <!-- 3.png : bracket kecil kanan atas -->
      <div class="fy fy-c pointer-events-none absolute left-[88%] top-[6%] z-0 w-[9%] md:left-[91.5%] md:top-[5%] md:w-[6.5%]" aria-hidden="true">
        <img
          src="/assets/img/homepage/3.png"
          alt=""
          loading="lazy"
          class="fx fx-c block h-auto w-full select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.10)]"
        />
      </div>

      <!-- 4.png : profil hitam kanan (turun sampai ke section 2) -->
      <div class="fy fy-d pointer-events-none absolute right-0 top-[24%] z-0 w-[22%] md:top-[27%] md:w-[18%]" aria-hidden="true">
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
            Ahli dalam Produk
          </h3>
          <p class="mt-1 text-lg leading-tight tracking-tight text-slate-900 sm:text-2xl lg:text-[30px]">
            <span class="font-bold">Baja Ringan</span>
            <span class="font-normal text-slate-800"> Sejak 1991</span>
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
            Kelebihan produk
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
/* Gerak naik-turun saja (tanpa miring, tanpa geser samping) */
@keyframes floatY {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(0, var(--dy), 0); }
}

.fy {
  animation: floatY var(--dur-y) ease-in-out var(--delay, 0s) infinite alternate;
  will-change: transform;
}

.fx {
  backface-visibility: hidden;
}

/* Siku hitam kiri: rim light tipis supaya siluetnya tetap terbaca di atas foto hero yang gelap */
.fx-a { filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.55)) drop-shadow(0 10px 18px rgba(0, 0, 0, 0.12)); }

/* Tiap elemen beda jarak, durasi & delay supaya tidak bergerak serempak */
.fy-a { --dy: 60px;  --dur-y: 3.4s; --delay: 0s; }     /* Siku hitam kiri */
.fy-b { --dy: -46px; --dur-y: 2.8s; --delay: -1.5s; }  /* End cap kiri bawah */
.fy-c { --dy: 52px;  --dur-y: 2.6s; --delay: -0.8s; }  /* Bracket kecil kanan atas */
.fy-d { --dy: -64px; --dur-y: 4s;   --delay: -2.4s; }  /* Profil hitam kanan */

/* Mobile & tablet kecil: gerak lebih pendek, disesuaikan per elemen */
@media (max-width: 767px) {
  .fy-a { --dy: 16px; }
  .fy-b { --dy: -12px; }
  .fy-c { --dy: 14px; }
  .fy-d { --dy: -18px; }
}

/* Reduce motion: dikurangi jadi sangat halus (bukan dimatikan) */
@media (prefers-reduced-motion: reduce) {
  .fy {
    --dy: 10px !important;
  }
}
</style>