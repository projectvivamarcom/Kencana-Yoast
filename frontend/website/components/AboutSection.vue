<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

// ─── Scroll Reveal ───────────────────────────────────────────────────────────
const sectionHeadingRef = ref<HTMLElement | null>(null)
const pillarGroupRef = ref<HTMLElement | null>(null)
let headingObserver: IntersectionObserver | null = null
let pillarsObserver: IntersectionObserver | null = null

onMounted(() => {
  if (typeof window === 'undefined') return
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) return

  const observerOptions: IntersectionObserverInit = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  }

  // Observe section heading
  if (sectionHeadingRef.value) {
    const el = sectionHeadingRef.value
    el.dataset.reveal = 'fade-up'
    el.classList.add('js-reveal-ready')
    headingObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            (entry.target as HTMLElement).classList.add('is-revealed')
          }, 0)
          headingObserver?.unobserve(entry.target)
        }
      })
    }, observerOptions)
    headingObserver.observe(el)
  }

  // Observe pillar cards with stagger 120ms
  if (pillarGroupRef.value) {
    const children = Array.from(pillarGroupRef.value.children) as HTMLElement[]
    pillarsObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement
          const delay = parseInt(el.dataset.revealDelay || '0')
          setTimeout(() => el.classList.add('is-revealed'), delay)
          pillarsObserver?.unobserve(el)
        }
      })
    }, observerOptions)
    children.forEach((child, idx) => {
      child.dataset.reveal = 'fade-up'
      child.dataset.revealDelay = String(idx * 120)
      child.classList.add('js-reveal-ready')
      pillarsObserver?.observe(child)
    })
  }
})

onUnmounted(() => {
  headingObserver?.disconnect()
  pillarsObserver?.disconnect()
})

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
      class="relative z-[45] min-h-[190px] h-[190px] sm:h-[220px] md:h-auto md:aspect-[1920/400] bg-gradient-to-b from-white to-[#efefef] flex items-center justify-center select-none"
    >
      <!-- 1.png : siku hitam kiri (menempel anggun naik ke area hero sesuai kotak penempatan) -->
      <div class="pointer-events-none absolute left-0 sm:left-[-0.5%] md:left-[-1%] top-[-45px] sm:top-[-65px] md:top-[-12.5vw] lg:top-[-13.5vw] z-0 w-[22%] sm:w-[19%] md:w-[15.5%] lg:w-[14.5%] max-w-[280px]" aria-hidden="true">
        <img
          src="/assets/img/homepage/1.png"
          alt=""
          loading="lazy"
          class="talang-float-1 block h-auto w-full select-none"
        />
      </div>

      <!-- 2.png : end cap kiri bawah (menempel di sisi kiri bawah) -->
      <div class="pointer-events-none absolute left-[-1.5%] sm:left-[-1%] md:left-[-0.8%] bottom-[-4px] sm:bottom-[-8px] md:bottom-[-1.2vw] lg:bottom-[-1.5vw] z-0 w-[11%] sm:w-[9.5%] md:w-[8%] lg:w-[7%] max-w-[130px]" aria-hidden="true">
        <img
          src="/assets/img/homepage/2.png"
          alt=""
          loading="lazy"
          class="talang-float-2 block h-auto w-full select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.15)]"
        />
      </div>

      <!-- 3.png : bracket kecil kanan atas (melayang anggun di kanan atas, terlindungi dari tepi) -->
      <div class="pointer-events-none absolute right-[7%] sm:right-[7.5%] md:right-[7%] lg:right-[6.5%] top-[14px] sm:top-[18px] md:top-[1.8vw] lg:top-[2.2vw] z-0 w-[8.5%] sm:w-[7%] md:w-[5.2%] lg:w-[4.4%] min-w-[28px] max-w-[85px]" aria-hidden="true">
        <img
          src="/assets/img/homepage/3.png"
          alt=""
          loading="lazy"
          class="talang-float-3 block h-auto w-full select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.10)]"
        />
      </div>

      <!-- 4.png : profil hitam kanan (menempel anggun di sisi kanan dengan bleed halus) -->
      <div class="pointer-events-none absolute right-[-2%] sm:right-[-1.5%] md:right-[-1.2%] lg:right-[-1%] top-[20px] sm:top-[30px] md:top-[4vw] lg:top-[4.5vw] z-0 w-[19%] sm:w-[16%] md:w-[13%] lg:w-[12%] max-w-[220px]" aria-hidden="true">
        <img
          src="/assets/img/homepage/4.png"
          alt=""
          loading="lazy"
          class="talang-float-4 block h-auto w-full select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.14)]"
        />
      </div>

      <!-- Teks + maskot di tengah -->
      <div class="relative z-10 flex items-center justify-center px-4 sm:px-6 text-center">
        <div class="flex flex-col items-center">
          <h3 class="text-base sm:text-2xl lg:text-[30px] font-normal leading-tight tracking-tight text-slate-800">
            {{ locale === 'en' ? 'Expert in Lightweight Steel' : 'Ahli dalam Produk' }}
          </h3>
          <p class="mt-1 text-base sm:text-2xl lg:text-[30px] leading-tight tracking-tight text-slate-900">
            <span class="font-bold">{{ locale === 'en' ? 'Products' : 'Baja Ringan' }}</span>
            <span class="font-normal text-slate-800">&nbsp;{{ locale === 'en' ? 'Since 1991' : 'Sejak 1991' }}</span>
          </p>
          <img
            src="/images/general/ttt-1.svg"
            alt="#tidak TIPU TIPU"
            class="mx-auto mt-3 sm:mt-4 lg:mt-5 block h-auto w-16 sm:w-24 lg:w-28 object-contain"
          />
        </div>
      </div>
    </section>


    <!-- ===================================================== -->
    <!-- 2. KELEBIHAN PRODUK -->
    <!-- ===================================================== -->
    <section class="bg-white py-8 sm:py-10 lg:py-12 border-b border-slate-100">
      <div class="mx-auto max-w-[1160px] px-4 sm:px-8 lg:px-10">

        <!-- SECTION TITLE -->
        <div ref="sectionHeadingRef" class="mb-6 sm:mb-8 select-none">
          <h3 class="text-xl sm:text-2xl font-bold leading-tight text-[#E3000F] select-none cursor-default [caret-color:transparent] tracking-tight">
            {{ t('home.about_advantages') }}
          </h3>

          <!-- LOGO KENCANA -->
          <div class="mt-2 w-[180px] sm:w-[210px] lg:w-[230px] -ml-[5px] sm:-ml-[6px]">
            <img
              src="/assets/img/logokmb.png"
              alt="KENCANA"
              class="block h-auto w-full object-contain object-left"
            />
          </div>
        </div>

        <!-- PRODUCT ADVANTAGES -->
        <div
          ref="pillarGroupRef"
          class="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-8 lg:gap-x-8 xl:gap-10 gap-y-6 sm:gap-y-8"
        >
          <div
            v-for="p in pillars"
            :key="p.title"
            class="flex flex-col items-start text-left"
          >
            <!-- ICON -->
            <div
              class="mb-2.5 sm:mb-3 flex h-[46px] w-[46px] sm:h-[64px] sm:w-[64px] lg:h-[70px] lg:w-[70px] items-center justify-start shrink-0"
            >
              <img
                :src="p.icon"
                :alt="p.title"
                class="block h-full w-full object-contain object-left transition-transform duration-300 hover:scale-105"
                loading="lazy"
              />
            </div>

            <!-- TITLE -->
            <h4 class="mb-1 sm:mb-1.5 text-sm sm:text-base lg:text-lg font-bold leading-snug tracking-wide text-slate-900">
              {{ p.title }}
            </h4>

            <!-- DESCRIPTION -->
            <div class="w-full space-y-1 sm:space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-600 max-w-none sm:max-w-[240px]">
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
  Animasi floating talang yang nyata, jelas terlihat bergerak, halus, dan elegan di SEMUA device.
  - Jarak translasi ~24px-30px dengan ritme 3.2s-4.2s agar gerakan mengapung terlihat jelas dan hidup.
  - Sisi kiri (talang 1 & 2) origin di sisi kiri agar potongan flat di tepi tidak tertarik ke dalam layar.
  - Sisi kanan (talang 4) origin di sisi kanan agar potongan flat tetap berada di luar layar.
*/
@keyframes floatA {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(-3px, -28px, 0) rotate(1.4deg);
  }
}

@keyframes floatB {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(-2px, 20px, 0) rotate(-1.2deg);
  }
}

@keyframes floatC {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(-3px, -24px, 0) rotate(3deg);
  }
}

@keyframes floatD {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(3px, -28px, 0) rotate(-1.2deg);
  }
}

/* Penerapan animasi pada masing-masing talang dengan durasi dan delay berbeda */
.talang-float-1 {
  -webkit-animation: floatA 3.8s ease-in-out infinite;
  animation: floatA 3.8s ease-in-out infinite;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  will-change: transform;
  transform-origin: 0% 40%;
  filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.45)) drop-shadow(0 10px 18px rgba(0, 0, 0, 0.12));
}

.talang-float-2 {
  -webkit-animation: floatB 3.5s ease-in-out -1.2s infinite;
  animation: floatB 3.5s ease-in-out -1.2s infinite;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  will-change: transform;
  transform-origin: 0% 100%;
}

.talang-float-3 {
  -webkit-animation: floatC 3.2s ease-in-out -0.6s infinite;
  animation: floatC 3.2s ease-in-out -0.6s infinite;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  will-change: transform;
  transform-origin: center center;
}

.talang-float-4 {
  -webkit-animation: floatD 4.2s ease-in-out -1.8s infinite;
  animation: floatD 4.2s ease-in-out -1.8s infinite;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  will-change: transform;
  transform-origin: 100% 50%;
}

/* =========================================================
   Mobile & Tablet (max-width: 767px): Gerakan terlihat jelas & bersahabat di HP
   ========================================================= */
@media (max-width: 767px) {
  @keyframes floatA {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    50%      { transform: translate3d(-1px, -18px, 0) rotate(1deg); }
  }

  @keyframes floatB {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    50%      { transform: translate3d(-1px, 14px, 0) rotate(-0.8deg); }
  }

  @keyframes floatC {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    50%      { transform: translate3d(0, -15px, 0) rotate(2deg); }
  }

  @keyframes floatD {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    50%      { transform: translate3d(1px, -18px, 0) rotate(-1deg); }
  }

  .talang-float-1 { animation-duration: 3.4s; }
  .talang-float-2 { animation-duration: 3.2s; }
  .talang-float-3 { animation-duration: 2.8s; }
  .talang-float-4 { animation-duration: 3.6s; }
}

</style>