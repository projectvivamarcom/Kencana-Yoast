<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { Download, FileText, Volume2, VolumeX, Play, Pause } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'
import { useHeroFan } from '~/composables/useHeroFan'

const { t, locale } = useI18n()
useHeroScroll('#about-content')

definePageMeta({
  alias: ['/about']
})

const historyVideoRef = ref<HTMLVideoElement | null>(null)
const isVideoMuted = ref(true)
const isVideoPlaying = ref(true)
const activeVisiMisiTab = ref<'visi' | 'misi'>('visi')

const toggleVideoMute = () => {
  if (!historyVideoRef.value) return
  historyVideoRef.value.muted = !historyVideoRef.value.muted
  isVideoMuted.value = historyVideoRef.value.muted
}

const toggleVideoPlay = () => {
  if (!historyVideoRef.value) return
  if (historyVideoRef.value.paused) {
    historyVideoRef.value.play().catch(() => {})
    isVideoPlaying.value = true
  } else {
    historyVideoRef.value.pause()
    isVideoPlaying.value = false
  }
}

useHead({
  title: computed(() => locale.value === 'en'
    ? 'Company Profile | PT Kencana Maju Bersama - Lightweight Steel Expert'
    : 'Profil Perusahaan | PT Kencana Maju Bersama - Ahlinya Baja Ringan'
  ),
  meta: [
    {
      name: 'description',
      content: computed(() => locale.value === 'en'
        ? 'PT Kencana Maju Bersama is the distributor of SNI-certified premium lightweight steel building materials under the KENCANA brand in Indonesia.'
        : 'PT Kencana Maju Bersama adalah distributor produk-produk bahan bangunan terutama baja ringan berkualitas merek KENCANA berstandar SNI di Indonesia.'
      )
    },
    { property: 'og:title', content: computed(() => locale.value === 'en' ? 'Company Profile | PT Kencana Maju Bersama' : 'Profil Perusahaan | PT Kencana Maju Bersama') },
    { property: 'og:description', content: computed(() => locale.value === 'en' ? 'Trusted lightweight steel distributor in Indonesia with an extensive branch network.' : 'Distributor bahan bangunan baja ringan terpercaya di Indonesia dengan jaringan cabang luas.') },
    { property: 'og:image', content: '/assets/img/herocompany.jpg' }
  ],
  link: [
    { rel: 'preload', as: 'image', href: '/assets/img/herocompany.webp' },
    { rel: 'preload', as: 'image', href: '/assets/img/visi.webp' }
  ],
  script: [
    {
      type: 'module',
      src: 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'
    }
  ]
})

// 3D Models Configuration for Keunggulan Produk (Atap, Ceiling Cherry Wood, Airclad Coklat Bengkalis)
interface KeunggulanModelItem {
  id: string
  name: string
  src: string
  alt: string
  cameraOrbit: string
  factor?: [number, number, number, number]
  roughness?: number
  metallic?: number
}

const keunggulanModels: KeunggulanModelItem[] = [
  {
    id: 'atap',
    name: 'Atap Econine',
    src: '/assets/roofing-walling/atap/Econine.glb',
    alt: '3D Model Keunggulan Produk Atap Baja Ringan KENCANA Econine',
    cameraOrbit: '40deg 60deg auto',
    factor: [0.85, 0.08, 0.08, 1.0],
    roughness: 0.35,
    metallic: 0.15
  },
  {
    id: 'ceiling',
    name: 'Ceiling 3D',
    src: '/models/Ceiling-3D-Embos.glb',
    alt: '3D Model Keunggulan Produk Ceiling 3D KENCANA Cherry Wood',
    cameraOrbit: '40deg 65deg auto',
    factor: [1.0, 1.0, 1.0, 1.0],
    roughness: 0.45,
    metallic: 0.05
  },
  {
    id: 'airclad',
    name: 'Airclad',
    src: '/assets/roofing-walling/atap/Airclad.glb',
    alt: '3D Model Keunggulan Produk Dinding Ventilasi KENCANA Airclad Coklat Bengkalis',
    cameraOrbit: '40deg 60deg auto',
    factor: [0.55, 0.30, 0.16, 1.0],
    roughness: 0.42,
    metallic: 0.18
  }
]

const applyColorToModelElement = (mv: any, item: KeunggulanModelItem) => {
  if (!mv || !mv.model) return false
  const materials = mv.model.materials || []
  if (!materials.length) return false
  try {
    for (const m of materials) {
      if (m.pbrMetallicRoughness) {
        if (item.factor && typeof m.pbrMetallicRoughness.setBaseColorFactor === 'function') {
          m.pbrMetallicRoughness.setBaseColorFactor(item.factor)
        }
        if (item.roughness !== undefined && typeof m.pbrMetallicRoughness.setRoughnessFactor === 'function') {
          m.pbrMetallicRoughness.setRoughnessFactor(item.roughness)
        }
        if (item.metallic !== undefined && typeof m.pbrMetallicRoughness.setMetallicFactor === 'function') {
          m.pbrMetallicRoughness.setMetallicFactor(item.metallic)
        }
      }
    }
    return true
  } catch (e) {
    console.error('Error applying color to 3D model:', item.id, e)
    return false
  }
}

const handleModelLoad = (item: KeunggulanModelItem, event: Event) => {
  const mv = event.target as any
  if (mv) {
    applyColorToModelElement(mv, item)
  }
}

const applyAllModelColors = () => {
  if (typeof document === 'undefined') return
  const mvs = document.querySelectorAll('#keunggulan model-viewer')
  mvs.forEach((mv: any) => {
    const modelId = mv.getAttribute('data-model-id')
    const item = keunggulanModels.find(m => m.id === modelId)
    if (item && mv.model) {
      applyColorToModelElement(mv, item)
    }
  })
}

onMounted(() => {
  if (historyVideoRef.value) {
    historyVideoRef.value.play().catch(() => {})
  }

  nextTick(() => {
    applyAllModelColors()
  })

  setTimeout(() => {
    applyAllModelColors()
  }, 1200)
})

useSeoMeta({
  title: computed(() => locale.value === 'en'
    ? 'Company Profile | PT Kencana Maju Bersama - Lightweight Steel Expert'
    : 'Profil Perusahaan | PT Kencana Maju Bersama - Ahlinya Baja Ringan'
  ),
  ogTitle: computed(() => locale.value === 'en'
    ? 'PT Kencana Maju Bersama | Company Profile'
    : 'PT Kencana Maju Bersama | Profil Perusahaan'
  ),
  ogDescription: computed(() => locale.value === 'en'
    ? 'Trusted building material distributor of genuine KENCANA lightweight steel with verified quality.'
    : 'Perusahaan distributor bahan bangunan baja ringan terpercaya dengan merek KENCANA Ahlinya Baja Ringan, TIDAK TIPU-TIPU.'
  ),
  ogImage: '/assets/img/herocompany.jpg'
})

const misiList = computed(() => [
  {
    text: t('company.mission_1'),
    icon: '/assets/img/misi4.png'
  },
  {
    text: t('company.mission_2'),
    icon: '/assets/img/misi2.png'
  },
  {
    text: t('company.mission_3'),
    icon: '/assets/img/misi3.png'
  },
  {
    text: t('company.mission_4'),
    icon: '/assets/img/misi1.png'
  }
])

const nilaiPerusahaan = computed(() => [
  {
    judul: t('company.val_integrity'),
    img: '/assets/img/nilai1.png',
  },
  {
    judul: t('company.val_quality'),
    img: '/assets/img/nilai2.png',
  },
  {
    judul: t('company.val_harmony'),
    img: '/assets/img/nilai3.png',
  },
  {
    judul: t('company.val_dynamic'),
    img: '/assets/img/nilai4.png',
  },
  {
    judul: t('company.val_innovative'),
    img: '/assets/img/nilai5.png',
  }
])

const keunggulanPillars = computed(() => [
  {
    title: t('company.pillar_sni_title'),
    desc: t('company.pillar_sni_desc')
  },
  {
    title: t('company.pillar_tkdn_title'),
    desc: t('company.pillar_tkdn_desc')
  },
  {
    title: t('company.pillar_maxicad_title'),
    desc: t('company.pillar_maxicad_desc')
  },
  {
    title: t('company.pillar_warranty_title'),
    desc: t('company.pillar_warranty_desc')
  }
])
const { heroFanRef: heroFan, isPlaying } = useHeroFan()

// ===== FAN DIVIDER: Animasi mekar seperti kipas saat discroll ke arahnya =====
const scrollFanDividerRef = ref<HTMLElement | null>(null)
const isFanDividerOpen = ref(false)

const handleDividerScroll = () => {
  if (typeof window === 'undefined') return
  const el = scrollFanDividerRef.value
  if (!el) return

  const rect = el.getBoundingClientRect()
  const windowHeight = window.innerHeight || document.documentElement.clientHeight

  // Trigger HANYA saat user scroll ke arah divider dan divider mulai masuk layar
  // (rect.top <= windowHeight * 0.88 artinya divider sudah berada 12% di atas batas bawah layar)
  if (rect.top <= windowHeight * 0.88 && rect.bottom >= 0) {
    if (!isFanDividerOpen.value) {
      isFanDividerOpen.value = true
    }
  } else if (rect.top > windowHeight + 120) {
    // Reset jika user scroll kembali jauh ke atas, sehingga animasinya bisa dinikmati kembali
    isFanDividerOpen.value = false
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return
  window.addEventListener('scroll', handleDividerScroll, { passive: true })
  nextTick(() => {
    handleDividerScroll()
  })
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', handleDividerScroll)
  }
})
</script>
<style scoped>
/* ===== GELOMBANG BAWAH ===== */
.fan-blade {
  transform-box: fill-box;
  -webkit-transform-origin: 50% 100%;
  transform-origin: 50% 100%;
  will-change: transform;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}
.is-playing .fan-blade {
  -webkit-animation: fan-wave 4.5s ease-in-out infinite;
  animation: fan-wave 4.5s ease-in-out infinite;
}
.is-playing .fan-blade-2 {
  animation-delay: 0.3s;
}

@-webkit-keyframes fan-wave {
  0%, 100% { -webkit-transform: scaleY(1) skewX(0deg); transform: scaleY(1) skewX(0deg); }
  50%      { -webkit-transform: scaleY(1.08) skewX(-1.2deg); transform: scaleY(1.08) skewX(-1.2deg); }
}
@keyframes fan-wave {
  0%, 100% { -webkit-transform: scaleY(1) skewX(0deg); transform: scaleY(1) skewX(0deg); }
  50%      { -webkit-transform: scaleY(1.08) skewX(-1.2deg); transform: scaleY(1.08) skewX(-1.2deg); }
}

/* ===== KIPAS TERBUKA: kondisi awal diatur dinamis via useHeroFan (menjaga LCP dari CSS statis) ===== */
.hero-fan {
  will-change: clip-path;
}

/* ===== FOTO HERO: KETAJAMAN TINGGI & EFEK GELAP KE TERANG DRAMATIS ===== */
.hero-img {
  image-rendering: -webkit-optimize-contrast;
  image-rendering: crisp-edges;
  backface-visibility: hidden;
  transform: translateZ(0);
}

.is-playing .hero-img {
  animation: hero-photo-brighten 2.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  will-change: filter;
}

@keyframes hero-photo-brighten {
  0% {
    /* 1. Mulai Gelap: Foto berawal dari nuansa gelap pekat */
    filter: brightness(0.22) contrast(1.15);
  }
  30% {
    /* 2. Cahaya Menyala: Penerangan mulai memancar */
    filter: brightness(0.48) contrast(1.1);
  }
  65% {
    /* 3. Semakin Terang: Detail gambar dan warna mulai muncul jernih */
    filter: brightness(0.85) contrast(1.04);
  }
  100% {
    /* 4. Selesai: Kecerahan 100% normal dan tajam */
    filter: brightness(1) contrast(1);
  }
}

/* ===== FADE-IN FROM DARK / LIGHTS-ON EFFECT (FOTO GELAP KE TERANG, TIDAK STAY) ===== */
.hero-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    ellipse 130% 95% at 50% 100%,
    rgba(15, 12, 10, 0.6) 0%,
    rgba(10, 10, 15, 0.85) 45%,
    rgba(0, 0, 0, 0.96) 100%
  );
}

.is-playing .hero-glow {
  opacity: 1;
  animation: lights-on 2.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  will-change: opacity;
}

@keyframes lights-on {
  0% {
    /* 1. Mulai Gelap: Foto di hero diselimuti kegelapan dramatis */
    opacity: 1;
  }
  30% {
    /* 2. Lights-on: Pendar cahaya menyala dari bawah ke atas seiring kipas mekar */
    opacity: 0.92;
  }
  65% {
    /* 3. Perlahan Terang: Kegelapan terangkat menyinari foto */
    opacity: 0.45;
  }
  100% {
    /* 4. Selesai: Pudar total ke tampilan foto normal (TIDAK STAY) */
    opacity: 0;
  }
}

/* ===== TEKS MUNCUL SETELAH KIPAS HAMPIR TERBUKA ===== */
.hero-text {
  opacity: 1;
  transform: translateY(0);
}

.is-playing .hero-text {
  opacity: 0;
  transform: translateY(24px);
  animation: hero-text-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) 1.1s forwards;
  will-change: opacity, transform;
}
.is-playing .hero-text-2 {
  animation-delay: 1.3s;
}

@keyframes hero-text-in {
  to { opacity: 1; transform: translateY(0); }
}

/* ===== GELOMBANG PUTIH NAIK SETELAH KIPAS TERBUKA ===== */
.hero-wave {
  opacity: 1;
  transform: translateY(0);
}

.is-playing .hero-wave {
  animation: wave-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) 1.5s both;
  will-change: transform, opacity;
}

@keyframes wave-in {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}

/* ===== DIVIDER KIPAS ANIMASI (ANTARA VISI-MISI & NILAI-NILAI) ===== */

/* Animator: Membuka seperti kipas lipat dari titik tengah (50% 100%) ke kiri & kanan */
.fan-divider-animator {
  transform-origin: 50% 100%;
  will-change: clip-path, transform, opacity;
  transition:
    clip-path 1.35s cubic-bezier(0.16, 1, 0.3, 1),
    transform 1.35s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.7s ease-out;
}

/* State awal (sebelum discroll): Kipas tertutup rapat di garis tengah */
.fan-divider-animator:not(.is-open) {
  clip-path: polygon(50% 100%, 50% 0%, 50% 0%, 50% 100%);
  opacity: 0;
  transform: scaleY(0.4) scaleX(0.7);
}

/* State mekar (saat discroll ke arahnya): Kipas terbuka penuh ke kedua sisi */
.fan-divider-animator.is-open {
  clip-path: polygon(-40% 100%, -40% -20%, 140% -20%, 140% 100%);
  opacity: 1;
  transform: scaleY(1) scaleX(1);
}

/* Gelombang dinamis pada bilah kipas (persis fan-wave di hero) */
.divider-fan-blade {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  will-change: transform;
  backface-visibility: hidden;
  animation: divider-fan-wave 4.5s ease-in-out infinite;
}
.divider-fan-blade-2 {
  animation-delay: 0.25s;
}
.divider-fan-blade-3 {
  animation-delay: 0.5s;
}

@keyframes divider-fan-wave {
  0%, 100% {
    transform: scaleY(1) skewX(0deg);
  }
  50% {
    transform: scaleY(1.08) skewX(-1.2deg);
  }
}

/* ===== REDUCED MOTION ===== */
@media (prefers-reduced-motion: reduce) {
  .accent-line, .accent-line-dark { width: 44px !important; transition: none !important; }
  .fan-divider-animator { clip-path: none !important; transform: none !important; opacity: 1 !important; transition: none !important; }
  .divider-fan-blade { animation: none !important; }
  .interactive-media, .visi-card, .nilai-item, .pillar-card, .cert-card, .btn-compro-shine, .misi-item {
    transform: none !important;
    transition: none !important;
  }
}

/* ===== LIGHTWEIGHT ANIMATIONS (ANIMASI RINGAN PERUSAHAAN) ===== */

/* 1. Dynamic Expanding Accent Lines (Garis merah/abu memanjang halus saat di-scroll) */
.accent-line {
  display: block;
  width: 14px;
  height: 3px;
  background-color: #dc0404;
  border-radius: 9999px;
  transition: width 0.75s cubic-bezier(0.16, 1, 0.3, 1) 0.15s;
}
[data-reveal].is-revealed .accent-line,
.is-revealed .accent-line {
  width: 44px;
}

.accent-line-dark {
  display: block;
  width: 14px;
  height: 3px;
  background-color: #363636;
  border-radius: 9999px;
  transition: width 0.75s cubic-bezier(0.16, 1, 0.3, 1) 0.15s;
}
[data-reveal].is-revealed .accent-line-dark,
.is-revealed .accent-line-dark {
  width: 44px;
}

/* 2. Interactive Video Preview Card */
.interactive-media {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.4s ease;
}
.interactive-media:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.16);
  border-color: rgba(220, 4, 4, 0.35);
}

/* 3. CTA Button Shimmer & Lift */
.btn-compro-shine {
  position: relative;
  overflow: hidden;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease;
}
.btn-compro-shine:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 22px -5px rgba(228, 35, 28, 0.4);
}
.btn-compro-shine::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -75%;
  width: 50%;
  height: 200%;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.28) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: rotate(25deg);
  transition: left 0.65s ease;
}
.btn-compro-shine:hover::after {
  left: 125%;
}

/* 4. Visi Card Micro Elevation */
.visi-card {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.visi-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.18);
}

/* 5. Misi Items Interactive Glide */
.misi-item {
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.28s ease;
  padding: 0.625rem 0.625rem;
  border-radius: 0.625rem;
}
.misi-item:hover {
  transform: translateX(6px);
  background-color: rgba(0, 0, 0, 0.035);
}
.misi-item-icon {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.misi-item:hover .misi-item-icon {
  transform: scale(1.15) rotate(4deg);
}

/* 6. Nilai-Nilai Perusahaan Floating Icons */
.nilai-item {
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.3s ease;
  border-radius: 1rem;
}
.nilai-item:hover {
  transform: translateY(-4px);
  background-color: rgba(0, 0, 0, 0.04);
}
.nilai-icon {
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), filter 0.35s ease;
}
.nilai-item:hover .nilai-icon {
  transform: scale(1.1) translateY(-3px);
  filter: drop-shadow(0 10px 18px rgba(228, 35, 28, 0.28));
}

/* 7. Keunggulan Pillars Hover Accent */
.pillar-card {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease;
}
.pillar-card:hover {
  transform: translateY(-3px);
  border-color: #E4231C;
}

/* 8. Certificate Card Float */
.cert-card {
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), filter 0.35s ease;
}
.cert-card:hover {
  transform: translateY(-4px);
  filter: drop-shadow(0 12px 20px rgba(0, 0, 0, 0.1));
}

</style>

<template>
  <div class="font-sans bg-white overflow-x-hidden w-full">

<!-- ========== HERO SECTION ========== -->
<section
  class="relative w-full h-[480px] xs:h-[520px] sm:h-[580px] md:h-screen md:min-h-[580px] bg-white overflow-hidden group/hero"
  :class="{ 'is-playing': isPlaying }"
>

  <!-- Wrapper kipas -->
  <div ref="heroFan" class="hero-fan absolute inset-0 bg-white">
    <img
      src="/assets/img/herocompany.webp"
      alt="Profil Perusahaan PT Kencana Maju Bersama"
      class="hero-img absolute inset-0 w-full h-full object-cover object-[center_20%] sm:object-[center_25%] md:object-center pointer-events-none select-none"
      loading="eager"
    />
    <div class="absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-black/15" aria-hidden="true"></div>

<!-- Efek cahaya: gelap ke terang -->
<div class="hero-glow absolute inset-0 pointer-events-none" aria-hidden="true"></div>

    <!-- Hero Content Overlay -->
    <div class="absolute inset-0 z-10 flex flex-col justify-center">
      <div class="w-full max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8 pt-20 sm:pt-24 pb-4 sm:pb-16">
        <div class="max-w-full sm:max-w-md md:max-w-xl text-white">
          <h1 class="hero-text text-2xl xs:text-3xl sm:text-5xl lg:text-[64px] font-normal text-white leading-[1.2] sm:leading-[1.25] tracking-normal mb-2 sm:mb-5 drop-shadow-sm">
            {{ locale === 'en' ? 'Company' : 'Profil' }}<br />{{ locale === 'en' ? 'Profile' : 'Perusahaan' }}
          </h1>
            <p class="hero-text hero-text-2 text-[10px] xs:text-xs sm:text-base font-bold text-white tracking-[0.18em] sm:tracking-[0.25em] drop-shadow">
              PT <strong class="font-bold">Kencana Maju Bersama</strong>
            </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Gelombang bawah -->
  <svg
    class="hero-wave absolute bottom-[-1px] left-0 w-full h-[28px] xs:h-[36px] sm:h-[80px] lg:h-[110px] z-20 pointer-events-none overflow-visible"
    viewBox="0 0 1440 150"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path class="fan-blade fan-blade-1"
      d="M-120,-15 Q480,95 720,150 Q960,95 1560,-15 V160 H-120 Z"
      fill="#ffffff" fill-opacity="0.35" />
    <path class="fan-blade fan-blade-2"
      d="M-120,20 Q480,110 720,150 Q960,110 1560,20 V160 H-120 Z"
      fill="#e9e9e9" fill-opacity="0.9" />
    <path
      d="M-120,55 Q480,125 720,150 Q960,125 1560,55 V160 H-120 Z"
      fill="#ffffff" />
  </svg>
</section>


    <!-- ========== BREADCRUMB ========== -->
<div id="about-content" class="bg-white px-5 sm:px-8 md:px-10 lg:px-16 pt-3 pb-3">
        <div class="max-w-[1200px] mx-auto flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
        <NuxtLink to="/" class="hover:text-red-600 transition-colors font-medium">{{ t('breadcrumb.home') }}</NuxtLink>
        <span class="text-slate-300">/</span>
        <span class="text-slate-900 font-bold">{{ t('breadcrumb.company') }}</span>
      </div>
    </div>


  <!-- ========== SEJARAH SINGKAT ========== -->
<section id="sejarah" class="pt-5 sm:pt-8 md:pt-10 pb-8 sm:pb-16 md:pb-20 bg-white text-[#1A1A1A]">
  <div class="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 lg:gap-6 xl:gap-8 items-start">

      <!-- Title -->
      <div data-reveal="fade-up" class="md:col-span-4 lg:col-span-2 order-1 md:order-1 self-start">
        <span class="accent-line mb-3.5 sm:mb-6"></span>
        <h2 class="text-2xl sm:text-3xl md:text-3xl lg:text-[2.35rem] xl:text-[2.6rem] font-normal text-[#1A1A1A] leading-snug sm:leading-[1.38] lg:leading-[1.42] tracking-normal mb-1 sm:mb-4">
          {{ locale === 'en' ? 'Brief' : 'Sejarah' }}<br class="hidden sm:block" /> {{ locale === 'en' ? 'History' : 'Singkat' }}
        </h2>
      </div>

      <!-- Video Profil / Sejarah Singkat (Di mobile tampil langsung di bawah Judul agar lebih visual & hemat scroll) -->
      <div data-reveal="fade-up" data-reveal-delay="100" class="md:col-span-12 lg:col-span-5 w-full order-2 md:order-3">
        <div class="relative w-full overflow-hidden rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl border border-black/10 bg-slate-900 aspect-video group/video interactive-media">
          <video
            ref="historyVideoRef"
            autoplay
            muted
            loop
            playsinline
            preload="metadata"
            poster="/assets/img/vid/sejarah-kencana-poster.webp"
            class="w-full h-full object-cover cursor-pointer select-none"
            @click="toggleVideoPlay"
          >
            <source src="/assets/img/vid/sejarah-kencana.mp4" type="video/mp4" />
          </video>

          <!-- Subtle bottom gradient for controls readability -->
          <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none opacity-0 group-hover/video:opacity-100 transition-opacity duration-300"></div>

          <!-- Video Controls Overlay -->
          <div class="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 flex items-center gap-1.5 sm:gap-2 z-10 opacity-90 group-hover/video:opacity-100 transition-opacity">
            <!-- Mute / Unmute Button -->
            <button
              type="button"
              @click.stop="toggleVideoMute"
              :aria-label="isVideoMuted ? 'Nyalakan Suara' : 'Matikan Suara'"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 shadow-md border border-white/20"
              :title="isVideoMuted ? 'Nyalakan suara' : 'Bisukan suara'"
            >
              <VolumeX v-if="isVideoMuted" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              <Volume2 v-else class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
            </button>

            <!-- Play / Pause Button -->
            <button
              type="button"
              @click.stop="toggleVideoPlay"
              :aria-label="isVideoPlaying ? 'Jeda Video' : 'Putar Video'"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 shadow-md border border-white/20"
              :title="isVideoPlaying ? 'Jeda video' : 'Putar video'"
            >
              <Pause v-if="isVideoPlaying" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              <Play v-else class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white fill-current translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>

      <!-- Description + Download & View PDF Buttons -->
      <div data-reveal="fade-up" data-reveal-delay="180" class="md:col-span-8 lg:col-span-5 space-y-3 sm:space-y-4 text-xs xs:text-sm sm:text-[14.5px] text-[#1A1A1A]/85 leading-relaxed order-3 md:order-2">
        <p class="text-left leading-relaxed">
          {{ t('company.history_desc_1') }}
        </p>
        <p class="text-left leading-relaxed">
          {{ t('company.history_desc_2') }}
        </p>

        <!-- Button Download Company Profile -->
        <div class="pt-2 sm:pt-3">
          <a
            href="/docs/Company-Profile.pdf"
            download="Company-Profile-Kencana.pdf"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-figma btn-figma-red btn-compro-shine min-h-[44px] sm:min-h-[48px] !py-2.5 sm:!py-3 !px-5 sm:!px-7 !text-xs xs:!text-sm sm:!text-[0.9375rem] group w-full xs:w-auto inline-flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
          >
            <Download class="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5" />
            <span>{{ t('company.download_compro', 'Download Profile') }}</span>
          </a>
        </div>
      </div>

    </div>
  </div>
</section>


<!-- ========== VISI & MISI (MOBILE-FRIENDLY TAB + COMPACT STYLE) ========== -->
<section id="visi-misi" class="pt-1 sm:pt-4 pb-8 sm:pb-12 md:pb-16 bg-white">
  <div class="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8">

    <!-- Mobile Segmented Tab Switcher (Mengurangi scroll panjang di mobile) -->
    <div class="flex md:hidden items-center justify-center p-1 bg-[#F0EDE8] rounded-full mb-5 w-full max-w-[320px] mx-auto border border-black/5">
      <button
        type="button"
        @click="activeVisiMisiTab = 'visi'"
        class="flex-1 py-2 px-3 rounded-full text-xs font-bold transition-all duration-300 text-center"
        :class="activeVisiMisiTab === 'visi' ? 'bg-[#E4231C] text-white shadow-md' : 'text-[#1A1A1A]/70 hover:text-black'"
      >
        {{ locale === 'en' ? 'Vision' : 'Visi Perusahaan' }}
      </button>
      <button
        type="button"
        @click="activeVisiMisiTab = 'misi'"
        class="flex-1 py-2 px-3 rounded-full text-xs font-bold transition-all duration-300 text-center"
        :class="activeVisiMisiTab === 'misi' ? 'bg-[#E4231C] text-white shadow-md' : 'text-[#1A1A1A]/70 hover:text-black'"
      >
        {{ locale === 'en' ? 'Company Mission' : 'Misi Perusahaan' }}
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 md:gap-8 items-stretch">

      <!-- VISI: kartu foto, compact -->
      <div
        data-reveal="fade-right"
        class="md:col-span-5 relative rounded-2xl overflow-hidden shadow-lg group visi-card min-h-[190px] xs:min-h-[220px] sm:min-h-[300px] md:min-h-[340px] lg:min-h-[360px] bg-neutral-900 transition-all duration-300"
        :class="activeVisiMisiTab === 'visi' ? 'block' : 'hidden md:block'"
      >
        <img
          src="/assets/img/visi.webp"
          alt="Visi PT Kencana Maju Bersama"
          class="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
          loading="eager"
          decoding="async"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35"></div>

        <div class="relative z-10 h-full flex flex-col justify-end md:justify-between p-4 xs:p-6 sm:p-8 lg:p-10">
          <span class="hidden md:inline-flex items-center bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1 text-white text-[10px] xs:text-[11px] sm:text-xs font-bold tracking-[0.14em] w-fit">
            {{ locale === 'en' ? 'Company Vision' : 'Visi Perusahaan' }}
          </span>

          <h3 class="text-sm xs:text-base sm:text-xl lg:text-[22px] font-semibold text-white leading-[1.45] tracking-[-0.005em] max-w-[280px] drop-shadow-sm mt-6 sm:mt-0">
            {{ locale === 'en' ? 'To be the largest building material distribution company in Indonesia' : 'Menjadi perusahaan distribusi bahan bangunan terbesar di Indonesia' }}
          </h3>
        </div>
      </div>

      <!-- MISI: panel terang, divided list -->
      <div
        data-reveal="fade-left"
        data-reveal-delay="120"
        class="md:col-span-7 rounded-2xl bg-[#F7F5F2] border border-black/5 p-4 xs:p-6 sm:p-8 lg:p-10 flex flex-col justify-center transition-all duration-300"
        :class="activeVisiMisiTab === 'misi' ? 'block' : 'hidden md:block'"
      >
        <span class="hidden md:inline-flex items-center text-[#1A1A1A]/60 text-[11px] sm:text-xs font-semibold tracking-[0.14em] mb-5 sm:mb-6">
          {{ locale === 'en' ? 'Company Mission' : 'Misi Perusahaan' }}
        </span>

        <ol class="divide-y divide-black/10">
          <li
            v-for="(misi, i) in misiList"
            :key="i"
            class="misi-item flex items-start gap-3 sm:gap-4 py-2 sm:py-3.5 first:pt-0 last:pb-0"
          >
            <img
              :src="misi.icon"
              :alt="`Ikon misi ${i + 1}`"
              class="misi-item-icon shrink-0 w-6 h-6 sm:w-8 sm:h-8 object-contain"
              loading="lazy"
            />
            <p class="text-[#1A1A1A] text-xs xs:text-sm lg:text-[15px] font-medium leading-relaxed pt-0.5 sm:pt-1">
              {{ misi.text }}
            </p>
          </li>
        </ol>
      </div>

    </div>
  </div>
</section>

   <!-- ========== TRANSITION DIVIDER: WHITE TO GRAY (ANIMATED FAN REVEAL & WAVE) ========== -->
<div
  ref="scrollFanDividerRef"
  class="relative w-full overflow-hidden leading-none -mb-1 select-none pointer-events-none"
>
  <div
    class="fan-divider-animator w-full"
    :class="{ 'is-open': isFanDividerOpen }"
  >
    <svg
      viewBox="0 0 1440 120"
      fill="none"
      preserveAspectRatio="none"
      class="w-full h-10 sm:h-14 md:h-20 lg:h-28 block"
      aria-hidden="true"
    >
      <!-- Shadow layer 1: paling lebar & transparan -->
      <path
        class="divider-fan-blade divider-fan-blade-1"
        d="M-80,-20 Q480,80 720,120 Q960,80 1520,-20 L1440,120 L0,120 Z"
        fill="rgba(0,0,0,0.06)"
      />
      <!-- Shadow layer 2: lebih sempit -->
      <path
        class="divider-fan-blade divider-fan-blade-2"
        d="M-80,8 Q480,98 720,120 Q960,98 1520,8 L1440,120 L0,120 Z"
        fill="#E2E2E2"
      />
      <!-- Solid foreground: warna dasar #EEEEEE -->
      <path
        class="divider-fan-blade divider-fan-blade-3"
        d="M-80,35 Q480,112 720,120 Q960,112 1520,35 L1440,120 L0,120 Z"
        fill="#EEEEEE"
      />
    </svg>
  </div>
</div>

<!-- ========== NILAI-NILAI PERUSAHAAN ========== -->
<section id="nilai" class="bg-[#EEEEEE] text-[#363636] pt-10 sm:pt-14 md:pt-16 pb-14 sm:pb-20">
  <div class="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8">

    <!-- Heading -->
    <div data-reveal="fade-up" class="mb-10 sm:mb-12 md:mb-16">
      <span class="accent-line-dark mb-6"></span>
      <h2 class="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-normal text-black leading-[1.25] sm:leading-[1.3] tracking-normal">
        {{ locale === 'en' ? 'Company' : 'Nilai - nilai' }}<br />{{ locale === 'en' ? 'Core Values' : 'Perusahaan' }}
      </h2>
    </div>

    <!-- Daftar nilai: 2 kolom di mobile, 5 kolom di desktop -->
    <ul data-reveal-group="fade-up" data-reveal-stagger="90" class="grid grid-cols-2 lg:grid-cols-5 gap-x-4 xs:gap-x-6 gap-y-4 sm:gap-y-6 lg:gap-0">
      <li
        v-for="(nilai, i) in nilaiPerusahaan"
        :key="nilai.judul"
        class="nilai-item group relative flex items-center lg:flex-col lg:justify-center gap-2.5 xs:gap-3 lg:gap-6 px-1 xs:px-2 lg:px-6 py-2.5 sm:py-3 lg:py-14 transition-colors duration-300"
      >
        <!-- Ikon -->
        <img
          :src="nilai.img"
          :alt="nilai.judul"
          class="nilai-icon w-11 h-11 xs:w-12 xs:h-12 sm:w-14 sm:h-14 lg:w-24 lg:h-24 object-contain shrink-0 transition-transform duration-300"
          loading="lazy"
        />

        <!-- Judul -->
        <h3 class="text-xs xs:text-sm lg:text-[15px] font-bold text-black tracking-wider lg:tracking-[0.18em] lg:text-center">
          {{ nilai.judul }}
        </h3>

        <!-- Garis aksen bawah (desktop) -->
        <span class="hidden lg:block absolute bottom-0 left-0 h-[3px] w-0 bg-[#363636] transition-all duration-500 group-hover:w-full"></span>
      </li>
    </ul>

  </div>
</section>


<!-- ========== KEUNGGULAN PRODUK (GRAY BACKGROUND: #EEEEEE) ========== -->
<section id="keunggulan" class="bg-[#EEEEEE] text-[#363636] pt-12 sm:pt-16 md:pt-20 pb-10 sm:pb-12">
  <div class="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8">

    <!-- Left Subtitle -->
    <div data-reveal="fade-up" class="mb-6 sm:mb-8">
      <span class="accent-line-dark mb-4"></span>
      <h3 class="text-xl xs:text-2xl sm:text-3xl font-normal text-black leading-snug sm:leading-normal tracking-normal">
        {{ locale === 'en' ? 'Product' : 'Keunggulan' }}<br />{{ locale === 'en' ? 'Advantages' : 'Produk' }}
      </h3>
    </div>


    <!-- Center Product 3D Interactive Models: HANYA 3D SAJA TANPA ELEMEN LAIN, TETAP DIJEJER 3 DI MOBILE -->
    <div data-reveal-group="zoom-in" data-reveal-stagger="120" class="grid grid-cols-3 gap-2 sm:gap-6 lg:gap-8 my-4 sm:my-8 md:my-12 items-center">
      <!-- 1. Atap Econine (Merah Merapi) -->
      <!-- 2. Ceiling 3D (Cherry Wood) -->
      <div class="w-full h-[150px] xs:h-[180px] sm:h-[280px] md:h-[350px] lg:h-[400px] flex items-center justify-center">
        <model-viewer
          data-model-id="ceiling"
          src="/models/Ceiling-3D-Embos.glb"
          alt="3D Model Keunggulan Produk Ceiling 3D KENCANA Cherry Wood"
          loading="lazy"
          camera-controls
          auto-rotate
          auto-rotate-delay="0"
          rotation-per-second="18deg"
          shadow-intensity="1.2"
          shadow-softness="0.8"
          exposure="1.15"
          camera-orbit="40deg 65deg auto"
          min-camera-orbit="auto auto auto"
          max-camera-orbit="auto auto auto"
          touch-action="pan-y"
          interaction-prompt="none"
          @load="(e: Event) => handleModelLoad(keunggulanModels[1], e)"
          class="w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
          style="--poster-color: transparent;"
        >
        </model-viewer>
      </div>
      <div class="w-full h-[150px] xs:h-[180px] sm:h-[280px] md:h-[350px] lg:h-[400px] flex items-center justify-center">
        <model-viewer
          data-model-id="atap"
          src="/assets/roofing-walling/atap/Econine.glb"
          alt="3D Model Keunggulan Produk Atap Baja Ringan KENCANA Econine"
          loading="lazy"
          camera-controls
          auto-rotate
          auto-rotate-delay="0"
          rotation-per-second="18deg"
          shadow-intensity="1.2"
          shadow-softness="0.8"
          exposure="1.15"
          camera-orbit="40deg 60deg auto"
          min-camera-orbit="auto auto auto"
          max-camera-orbit="auto auto auto"
          touch-action="pan-y"
          interaction-prompt="none"
          @load="(e: Event) => handleModelLoad(keunggulanModels[0], e)"
          class="w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
          style="--poster-color: transparent;"
        >
        </model-viewer>
      </div>
      <!-- 3. Airclad (Coklat Bengkalis) -->
      <div class="w-full h-[150px] xs:h-[180px] sm:h-[280px] md:h-[350px] lg:h-[400px] flex items-center justify-center">
        <model-viewer
          data-model-id="airclad"
          src="/assets/roofing-walling/atap/Airclad.glb"
          alt="3D Model Keunggulan Produk Dinding Ventilasi KENCANA Airclad Coklat Bengkalis"
          loading="lazy"
          camera-controls
          auto-rotate
          auto-rotate-delay="0"
          rotation-per-second="18deg"
          shadow-intensity="1.2"
          shadow-softness="0.8"
          exposure="1.15"
          camera-orbit="40deg 60deg auto"
          min-camera-orbit="auto auto auto"
          max-camera-orbit="auto auto auto"
          touch-action="pan-y"
          interaction-prompt="none"
          @load="(e: Event) => handleModelLoad(keunggulanModels[2], e)"
          class="w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
          style="--poster-color: transparent;"
        >
        </model-viewer>
      </div>
    </div>

    <!-- 4 Feature Columns -->
    <div data-reveal-group="fade-up" data-reveal-stagger="80" class="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 md:gap-8 pt-6 sm:pt-8 md:pt-12 text-left">
      <div
        v-for="(item, idx) in keunggulanPillars"
        :key="idx"
        class="pillar-card space-y-2 border-t border-black/15 pt-4"
      >
        <h4 class="text-sm sm:text-base font-normal text-black tracking-wide">
          {{ item.title }}
        </h4>
        <p class="text-[#363636]/90 text-xs sm:text-[13px] leading-relaxed">
          {{ item.desc }}
        </p>
      </div>
    </div>

  </div>
</section>


    <!-- ========== SERTIFIKAT ========== -->
    <!-- FIX: bg dipasang langsung di section ini (bukan cuma di div pembungkus luar),
         supaya sama persis polanya dengan section banner di halaman Berita yang sudah terbukti tidak ada gap -->
    <section id="sertifikat" class="bg-[#e5e5e5] text-[#363636] py-10 sm:py-16 md:py-24">
      <div class="max-w-[1100px] mx-auto px-4 xs:px-5 sm:px-8 md:px-10 lg:px-16">
      <div class="grid grid-cols-2 gap-3 xs:gap-6 sm:gap-12 md:gap-16 items-start">

        <!-- Certificate 1: SNI -->
        <div data-reveal="fade-up" class="cert-card flex flex-col items-center text-center space-y-2.5 sm:space-y-4">
          <div>
            <h3 class="text-sm xs:text-base sm:text-2xl md:text-3xl font-normal text-black tracking-wider sm:tracking-widest">
              {{ t('company.cert_title') }}
            </h3>
            <p class="text-[10px] xs:text-xs sm:text-sm font-semibold text-black/80 tracking-normal sm:tracking-wider mt-0.5 sm:mt-1">
              {{ t('company.cert_sni_sub') }}
            </p>
          </div>

          <!-- Framed Certificate Image -->
          <div class="w-full max-w-[140px] xs:max-w-[190px] sm:max-w-[280px] md:max-w-[340px] transition-transform duration-300 hover:scale-[1.02]">
            <img
              src="/assets/img/sertif1.webp"
              :alt="locale === 'en' ? 'Indonesian National Standard Certificate Kencana' : 'Sertifikat Standar Nasional Indonesia Kencana'"
              class="w-full h-auto object-contain mx-auto drop-shadow-2xl"
              loading="lazy"
            />
          </div>

          <!-- Download Button -->
          <div class="pt-1 sm:pt-2 w-full flex justify-center">
            <a
              href="/docs/SERTIFIKAT-SNI-1.pdf"
              download="Sertifikat-SNI-Kencana.pdf"
              target="_blank"
              class="btn-figma btn-figma-black w-full max-w-[160px] sm:max-w-none !px-2.5 xs:!px-4 sm:!px-7 !py-2 sm:!py-3 !text-[11px] xs:!text-xs sm:!text-[0.9375rem] gap-1.5 sm:gap-2"
            >
              <Download class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{{ t('company.download_btn') }}</span>
            </a>
          </div>

          <p class="text-[#363636] text-[10px] xs:text-xs sm:text-[13px] max-w-xs leading-relaxed">
            {{ t('company.cert_sni_desc') }}
          </p>
        </div>

        <!-- Certificate 2: ISO 9001:2015 -->
        <div data-reveal="fade-up" data-reveal-delay="120" class="cert-card flex flex-col items-center text-center space-y-2.5 sm:space-y-4">
          <div>
            <h3 class="text-sm xs:text-base sm:text-2xl md:text-3xl font-normal text-black tracking-wider sm:tracking-widest">
              {{ t('company.cert_title') }}
            </h3>
            <p class="text-[10px] xs:text-xs sm:text-sm font-semibold text-black/80 tracking-normal sm:tracking-wider mt-0.5 sm:mt-1">
              {{ t('company.cert_iso_sub') }}
            </p>
          </div>

          <!-- Framed Certificate Image -->
          <div class="w-full max-w-[140px] xs:max-w-[190px] sm:max-w-[280px] md:max-w-[340px] transition-transform duration-300 hover:scale-[1.02]">
            <img
              src="/assets/img/sertif2.webp"
              :alt="locale === 'en' ? 'ISO 9001:2015 LRQA Certificate Kencana' : 'Sertifikat ISO 9001:2015 LRQA Kencana'"
              class="w-full h-auto object-contain mx-auto drop-shadow-2xl"
              loading="lazy"
            />
          </div>

          <!-- Download Button -->
          <div class="pt-1 sm:pt-2 w-full flex justify-center">
            <a
              href="/docs/SERTIFIKAT-ISO.pdf"
              download="Sertifikat-ISO-Kencana.pdf"
              target="_blank"
              class="btn-figma btn-figma-black w-full max-w-[160px] sm:max-w-none !px-2.5 xs:!px-4 sm:!px-7 !py-2 sm:!py-3 !text-[11px] xs:!text-xs sm:!text-[0.9375rem] gap-1.5 sm:gap-2"
            >
              <Download class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{{ t('company.download_btn') }}</span>
            </a>
          </div>

          <p class="text-[#363636] text-[10px] xs:text-xs sm:text-[13px] max-w-xs leading-relaxed">
            {{ t('company.cert_iso_desc') }}
          </p>
        </div>

      </div>
      </div>
    </section>


    <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full overflow-hidden leading-none block m-0 p-0">
      <img
        src="/assets/img/prefoot.png"
        :alt="locale === 'en' ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block m-0 p-0"
        loading="lazy"
      />
    </section>

  </div>
</template>