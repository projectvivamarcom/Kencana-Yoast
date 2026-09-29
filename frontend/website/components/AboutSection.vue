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
  <div class="w-full overflow-hidden font-sans">

    <!-- ===================================================== -->
    <!-- 1. BANNER DENGAN FLOATING DECORATIVE PRODUCTS -->
    <!-- ===================================================== -->
    <section
      class="relative bg-white pt-10 sm:pt-14 lg:pt-16 pb-20 sm:pb-28 lg:pb-36"
    >
      <!-- Floating Decorative Product - Left Side (1.png + 2.png) -->
      <!-- Anchored so elbow floats nicely beside center text and mouth stays cleanly above Kelebihan Produk -->
      <div
        class="floating-product-left pointer-events-none select-none absolute left-[-20px] sm:left-[-15px] lg:left-[-10px] top-[-35px] sm:top-[-30px] lg:top-[-25px] z-0"
        aria-hidden="true"
      >
        <div class="relative w-[130px] sm:w-[175px] md:w-[220px] lg:w-[260px]">
          <!-- Main Black Corrugated/Roofing Elbow (1.png) -->
          <img
            src="/assets/img/homepage/1.png"
            alt="Decorative Product Left"
            class="w-full h-auto object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.14)]"
            loading="lazy"
          />
          <!-- Matching Endcap (2.png) positioned at lower left below elbow -->
          <img
            src="/assets/img/homepage/2.png"
            alt=""
            class="absolute -bottom-6 sm:-bottom-8 lg:-bottom-10 left-4 sm:left-6 lg:left-8 w-[28%] sm:w-[30%] h-auto object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.18)]"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Floating Decorative Product - Right Side (4.png + 3.png) -->
      <!-- Anchored so bracket floats inside with breathing room and profile extends gracefully into Section 2 -->
      <div
        class="floating-product-right pointer-events-none select-none absolute right-[-20px] sm:right-[-10px] lg:right-0 top-1 sm:top-2 lg:top-3 z-0"
        aria-hidden="true"
      >
        <div class="relative w-[130px] sm:w-[185px] md:w-[240px] lg:w-[295px]">
          <!-- Companion Bracket (3.png) floating near top-right with margin from screen edge and below top boundary -->
          <img
            src="/assets/img/homepage/3.png"
            alt=""
            class="absolute top-2 sm:top-3 lg:top-4 right-8 sm:right-12 lg:right-16 w-[32%] sm:w-[34%] h-auto object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.12)]"
            loading="lazy"
          />
          <!-- Main Black Metal/Profile Element (4.png) starting below bracket and extending down into next section -->
          <img
            src="/assets/img/homepage/4.png"
            alt="Decorative Product Right"
            class="w-full h-auto object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.14)] mt-10 sm:mt-12 lg:mt-14"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Center Content: Matching layout in Figma reference -->
      <!-- Headline text on top, #tidak TIPU TIPU mascot underneath -->
      <div
        class="relative z-10 mx-auto flex max-w-[1300px]
               flex-col items-center justify-center
               px-6 text-center sm:px-10 lg:px-16"
      >
        <div class="flex flex-col items-center">

          <!-- Headline Text -->
          <h3
            class="text-xl sm:text-2xl lg:text-[27px] font-normal tracking-tight text-slate-800 leading-tight"
          >
            Ahli dalam Produk
          </h3>
          <p
            class="mt-1 text-xl sm:text-2xl lg:text-[27px] tracking-tight leading-tight text-slate-900"
          >
            <span class="font-bold">Baja Ringan</span>
            <span class="font-normal text-slate-800"> Sejak 1991</span>
          </p>

          <!-- #tidak TIPU TIPU Mascot Underneath -->
          <div
            class="mt-4 sm:mt-5 w-24 sm:w-28 lg:w-32"
          >
            <img
              src="/images/general/ttt-1.svg"
              alt="#tidak TIPU TIPU"
              class="block h-auto w-full object-contain mx-auto"
            />
          </div>

        </div>
      </div>
    </section>


    <!-- ===================================================== -->
    <!-- 2. KELEBIHAN PRODUK -->
    <!-- ===================================================== -->
    <section
      class="bg-white
             py-10 sm:py-12 lg:py-14"
    >
      <div
        class="mx-auto max-w-[1300px]
               px-6 sm:px-10 lg:px-16"
      >

        <!-- ===================== -->
        <!-- SECTION TITLE -->
        <!-- ===================== -->
        <div
          class="mb-6
                 sm:mb-7
                 lg:mb-8"
        >

          <!-- Kelebihan produk -->
          <h3
            class="text-xl font-bold leading-tight
                   text-red-600
                   sm:text-2xl"
          >
            Kelebihan produk
          </h3>

          <!-- LOGO KENCANA -->
          <div
            class="mt-2 w-[190px]
                  sm:w-[220px]
                  lg:w-[250px]"
          >
            <img
              src="/assets/img/logokmb.png"
              alt="KENCANA"
              class="block h-auto w-full object-contain object-left"
            />
          </div>
        </div>


        <!-- ===================== -->
        <!-- PRODUCT ADVANTAGES -->
        <!-- ===================== -->
        <div
          class="grid grid-cols-1
                 gap-8
                 sm:grid-cols-2
                 sm:gap-x-8
                 sm:gap-y-10
                 lg:grid-cols-4
                 lg:gap-x-10
                 lg:gap-y-0"
        >

          <div
            v-for="p in pillars"
            :key="p.title"
            class="flex flex-col items-start text-left"
          >

           <!-- LARGE ICON -->
              <div
                class="mb-3 flex
                      h-[72px] w-[72px]
                      items-center justify-start
                      sm:h-[82px] sm:w-[82px]
                      lg:h-[92px] lg:w-[92px]"
              >
                <img
                  :src="p.icon"
                  :alt="p.title"
                  class="block h-full w-full
                        object-contain object-left"
                />
              </div>

              <!-- TITLE -->
              <h3
                class="mb-1.5
                      text-base font-bold
                      leading-tight
                      tracking-wide
                      text-slate-900
                      sm:text-lg"
              >
                {{ p.title }}
              </h3>

              <!-- DESCRIPTION -->
              <div
                class="max-w-[260px]
                      space-y-1.5
                      text-xs
                      leading-[1.55]
                      text-slate-600
                      sm:text-[13px]"
              >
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
/* Floating Decorative Animations */
.floating-product-left {
  animation: floatLeftProduct 5s ease-in-out infinite alternate !important;
  will-change: transform;
}

.floating-product-right {
  animation: floatRightProduct 6.2s ease-in-out 0.8s infinite alternate !important;
  will-change: transform;
}

/* Desktop Keyframes: translate3d + rotate with infinite alternate */
@keyframes floatLeftProduct {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(0, -14px, 0) rotate(-2.5deg);
  }
}

@keyframes floatRightProduct {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(0, 15px, 0) rotate(2.2deg);
  }
}

/* Tablet adjustments (max-width: 1023px) */
@media (max-width: 1023px) {
  .floating-product-left {
    animation: floatLeftTablet 4.8s ease-in-out infinite alternate !important;
    opacity: 0.85;
  }
  .floating-product-right {
    animation: floatRightTablet 5.8s ease-in-out 0.8s infinite alternate !important;
    opacity: 0.85;
  }
}

@keyframes floatLeftTablet {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(0, -10px, 0) rotate(-1.8deg);
  }
}

@keyframes floatRightTablet {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(0, 10px, 0) rotate(1.6deg);
  }
}

/* Mobile adjustments (max-width: 639px) */
@media (max-width: 639px) {
  .floating-product-left {
    animation: floatLeftMobile 4.2s ease-in-out infinite alternate !important;
    opacity: 0.35;
  }
  .floating-product-right {
    animation: floatRightMobile 5.2s ease-in-out 0.6s infinite alternate !important;
    opacity: 0.35;
  }
}

@keyframes floatLeftMobile {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(0, -6px, 0) rotate(-1deg);
  }
}

@keyframes floatRightMobile {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(0, 6px, 0) rotate(1deg);
  }
}

/* Accessibility: Support for reduced motion (subtle, gentle floating without aggressive motion) */
@media (prefers-reduced-motion: reduce) {
  .floating-product-left {
    animation: floatLeftReduced 5.5s ease-in-out infinite alternate !important;
  }
  .floating-product-right {
    animation: floatRightReduced 6.5s ease-in-out 0.8s infinite alternate !important;
  }
}

@keyframes floatLeftReduced {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(0, -12px, 0) rotate(-1.8deg);
  }
}

@keyframes floatRightReduced {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(0, 12px, 0) rotate(1.8deg);
  }
}
</style>