<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { Download, FileText, ChevronLeft, ChevronRight } from 'lucide-vue-next'

definePageMeta({
  alias: ['/perusahaan']
})

useHead({
  title: 'Profil Perusahaan | PT Kencana Maju Bersama - Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content: 'PT Kencana Maju Bersama adalah distributor produk-produk bahan bangunan terutama baja ringan berkualitas merek KENCANA berstandar SNI di Indonesia.'
    },
    { property: 'og:title', content: 'Profil Perusahaan | PT Kencana Maju Bersama' },
    { property: 'og:description', content: 'Distributor bahan bangunan baja ringan terpercaya di Indonesia dengan jaringan cabang luas.' },
    { property: 'og:image', content: '/assets/img/Group-48096996.png' }
  ],
  script: [
    {
      type: 'module',
      src: 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'
    }
  ]
})

// 3D Models Configuration for Keunggulan Produk (Ceiling Cherry Wood, Atap Merah Merapi di tengah, Airclad Coklat Bengkalis)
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
    id: 'atap',
    name: 'Atap Econine',
    src: '/assets/roofing-walling/atap/Econine.glb',
    alt: '3D Model Keunggulan Produk Atap Baja Ringan KENCANA Econine Merah Merapi',
    cameraOrbit: '40deg 60deg auto',
    factor: [0.85, 0.08, 0.08, 1.0],
    roughness: 0.35,
    metallic: 0.15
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

const mobileIndex = ref(1) // Default to center red Atap Econine

const prevModel = () => {
  mobileIndex.value = (mobileIndex.value - 1 + keunggulanModels.length) % keunggulanModels.length
  nextTick(() => {
    applyAllModelColors()
  })
}

const nextModel = () => {
  mobileIndex.value = (mobileIndex.value + 1) % keunggulanModels.length
  nextTick(() => {
    applyAllModelColors()
  })
}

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
  nextTick(() => {
    applyAllModelColors()
  })

  const timer = setInterval(() => {
    applyAllModelColors()
  }, 350)
  setTimeout(() => clearInterval(timer), 8000)
})

useSeoMeta({
  title: 'Profil Perusahaan | PT Kencana Maju Bersama - Ahlinya Baja Ringan',
  ogTitle: 'PT Kencana Maju Bersama | Profil Perusahaan',
  ogDescription: 'Perusahaan distributor bahan bangunan baja ringan terpercaya dengan merek KENCANA Ahlinya Baja Ringan, TIDAK TIPU-TIPU.',
  ogImage: '/assets/img/Group-48096996.png'
})

const misiList = [
  {
    text: 'Mendistribusikan produk secara merata di seluruh wilayah Indonesia',
    icon: '/assets/img/misi4.png'
  },
  {
    text: 'Mendistribusikan produk bahan bangunan berkualitas',
    icon: '/assets/img/misi2.png'
  },
  {
    text: 'Menjaga kontinuitas pasokan',
    icon: '/assets/img/misi3.png'
  },
  {
    text: 'Menjaga kepuasan pelanggan',
    icon: '/assets/img/misi1.png'
  }
]

const nilaiPerusahaan = [
  {
    judul: 'INTEGRITAS',
    img: '/assets/img/nilai1.png',
  },
  {
    judul: 'KUALITAS',
    img: '/assets/img/nilai2.png',
  },
  {
    judul: 'HARMONI',
    img: '/assets/img/nilai3.png',
  },
  {
    judul: 'DINAMIS',
    img: '/assets/img/nilai4.png',
  },
  {
    judul: 'INOVATIF',
    img: '/assets/img/nilai5.png',
  }
]

const keunggulanPillars = [
  {
    title: 'STANDARISASI SNI',
    desc: 'Semua produk KENCANA telah lulus uji dan bersertifikasi SNI Profil Rangka Baja Ringan No. 8399:2017 serta SNI BJLAS No. 4096:2007/2019 demi keselamatan bangunan Anda.'
  },
  {
    title: 'KOMITMEN TKDN',
    desc: 'Tingkat Komponen Dalam Negeri (TKDN) tinggi membuktikan dedikasi penuh KENCANA dalam memajukan industri manufaktur baja ringan serta perekonomian nasional.'
  },
  {
    title: 'SOFTWARE MAXICAD',
    desc: 'Sistem software MaxiCAD dirancang khusus untuk perhitungan kuda-kuda baja ringan KENCANA secara presisi, akurat, hemat waktu, dan terjamin keamanannya.'
  },
  {
    title: 'GARANSI HINGGA 20 TAHUN',
    desc: 'KENCANA memberikan jaminan perlindungan garansi resmi hingga 20 tahun terhadap ketahanan karat dan integritas struktural produk untuk ketenangan jangka panjang.'
  }
]
</script>

<template>
  <div class="font-sans bg-white overflow-x-hidden w-full">

<!-- ========== HERO SECTION ========== -->
<section class="relative w-full aspect-[1.53] min-h-[480px] sm:min-h-[580px] md:min-h-[680px] lg:min-h-[800px] xl:min-h-[920px] 2xl:min-h-[1100px] max-h-[1259px] bg-neutral-900 overflow-hidden group/hero animate-hero-down flex flex-col justify-center">
  <!-- Hero Background Image -->
  <img
    src="/assets/img/Group-48096996.png"
    alt="Profil Perusahaan PT Kencana Maju Bersama"
    class="absolute inset-0 w-full h-full object-cover object-center aspect-[1.53] pointer-events-none select-none transition-transform duration-700 ease-out"
    loading="eager"
  />
  <!-- Figma Standard Overlay #00000066 -->
  <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

  <!-- Hero Content Overlay -->
  <div class="relative z-10 w-full max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16 pt-20 sm:pt-24 pb-12 sm:pb-16 animate-hero-content-down">
    <div class="max-w-full sm:max-w-md md:max-w-xl text-white">
      <h1 class="hero-anim hero-anim-1 text-4xl xs:text-5xl sm:text-6xl lg:text-[64px] font-normal text-white leading-[1.25] tracking-normal mb-6 drop-shadow-sm">
        Profil<br />Perusahaan
      </h1>
      <p class="hero-anim hero-anim-2 text-xs xs:text-sm sm:text-base font-bold text-white uppercase tracking-[0.2em] sm:tracking-[0.25em] drop-shadow">
        PT <strong class="font-bold">KENCANA</strong> MAJU BERSAMA
      </p>
    </div>
  </div>
</section>


    <!-- ========== BREADCRUMB ========== -->
<div class="bg-white px-5 sm:px-8 md:px-10 lg:px-16 pt-3 pb-3">
        <div class="max-w-[1340px] mx-auto flex flex-wrap items-center gap-2 text-xs sm:text-sm text-white/80">
        <NuxtLink to="/" class="hover:text-white transition-colors font-medium">Home Page</NuxtLink>
        <span class="text-white/40">/</span>
        <span class="text-white font-bold">Perusahaan</span>
      </div>
    </div>


  <!-- ========== SEJARAH SINGKAT ========== -->
<section id="sejarah" class="pt-4 sm:pt-6 pb-12 sm:pb-16 md:pb-20 bg-white text-[#1A1A1A]">
  <div class="max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-12 items-start">

      <!-- Title -->
      <div class="md:col-span-4 lg:col-span-3">
        <span class="block w-10 h-[3px] bg-[#dc0404] mb-4 sm:mb-6"></span>
        <h2 class="text-2xl sm:text-3xl md:text-3xl lg:text-[2.6rem] font-extrabold text-[#1A1A1A] leading-[1.25] sm:leading-[1.3] tracking-normal mb-4">
          Sejarah<br class="hidden sm:block" /> Singkat
        </h2>
      </div>

      <!-- Description + Download & View PDF Buttons -->
      <div class="md:col-span-8 lg:col-span-5 space-y-4 text-sm sm:text-[15px] text-[#1A1A1A]/85 leading-relaxed">
        <p class="text-justify leading-relaxed">
          <strong class="font-bold text-[#1A1A1A]">KENCANA</strong> tumbuh sebagai brand baja ringan yang menghadirkan solusi material konstruksi berkualitas untuk berbagai kebutuhan pembangunan di Indonesia.
          Dengan produk berstandar SNI dan ber-TKDN, <strong class="font-bold text-[#1A1A1A]">KENCANA</strong> terus menjaga kualitas melalui proses produksi, dukungan material, hingga jaringan distribusi yang terintegrasi.
        </p>
        <p class="text-justify leading-relaxed">
          Sunrise Steel turut menemani perjalanan <strong class="font-bold text-[#1A1A1A]">KENCANA</strong> sebagai penyedia material baja yang menjadi bagian dari rantai pasok untuk mendukung konsistensi kualitas
          produk. Dukungan ini memperkuat komitmen <strong class="font-bold text-[#1A1A1A]">KENCANA</strong> dalam menghadirkan produk baja ringan yang berkualitas, mudah dijangkau, dan relevan bagi kebutuhan konstruksi masa kini.
        </p>
      </div>

      <!-- Video Player Embed -->
      <div class="md:col-span-12 lg:col-span-4 w-full">
        <div class="relative w-full overflow-hidden rounded-2xl shadow-2xl border-2 border-black/10 bg-slate-900 aspect-video max-w-full">
          <iframe
            src="https://www.youtube.com/embed/DxtZaGCl2yY"
            title="KENCANA Ahlinya Baja Ringan, TIDAK TIPU-TIPU!"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
            loading="lazy"
            class="absolute inset-0 w-full h-full border-0"
          ></iframe>
        </div>
      </div>

    </div>
  </div>
</section>


<!-- ========== VISI & MISI (COMPACT, DIVIDED-LIST STYLE) ========== -->
<section id="visi-misi" class="pt-2 sm:pt-4 pb-8 sm:pb-12 md:pb-16 bg-white">
  <div class="max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 md:gap-8 items-stretch">

      <!-- VISI: kartu foto, compact -->
      <div class="md:col-span-5 relative rounded-2xl overflow-hidden shadow-lg group min-h-[240px] xs:min-h-[280px] sm:min-h-[320px] md:min-h-[340px] lg:min-h-[360px]">
        <img
          src="/assets/img/visi.jpeg"
          alt="Visi PT Kencana Maju Bersama"
          class="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35"></div>

        <div class="relative z-10 h-full flex flex-col justify-between p-5 xs:p-6 sm:p-8 lg:p-10">
        <span class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1.5 text-white text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] w-fit">
          <span class="w-4 h-[2px] bg-[#E4231C]"></span>
          Visi Perusahaan
        </span>

         <h3 class="text-base xs:text-lg sm:text-xl lg:text-[22px] font-semibold text-white leading-[1.45] tracking-[-0.005em] max-w-[260px] drop-shadow-sm">
          Menjadi perusahaan distribusi bahan bangunan terbesar di Indonesia
        </h3>
        </div>
      </div>

        <!-- MISI: panel terang, divided list -->
    <div class="md:col-span-7 rounded-2xl bg-[#F7F5F2] border border-black/5 p-5 xs:p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
      <span class="inline-flex items-center gap-2 text-[#1A1A1A]/60 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] mb-5 sm:mb-6">
        <span class="w-5 h-[2px] bg-[#E4231C]"></span>
        Misi Perusahaan
      </span>

      <ol class="divide-y divide-black/10">
      <li
        v-for="(misi, i) in misiList"
        :key="i"
        class="flex items-start gap-3 sm:gap-4 py-3.5 sm:py-4 first:pt-0 last:pb-0"
      >
        <img
          :src="misi.icon"
          :alt="`Ikon misi ${i + 1}`"
          class="shrink-0 w-7 h-7 sm:w-8 sm:h-8 object-contain"
          loading="lazy"
        />
        <p class="text-[#1A1A1A] text-sm lg:text-[15px] font-medium leading-relaxed pt-1">
          {{ misi.text }}
        </p>
      </li>
    </ol>
    </div>

    </div>
  </div>
</section>

   <!-- ========== TRANSITION DIVIDER: WHITE TO GRAY (SHARP V-WEDGE) ========== -->
<div class="relative w-full overflow-hidden leading-none -mb-1">
  <svg
    viewBox="0 0 1440 120"
    fill="none"
    preserveAspectRatio="none"
    class="w-full h-10 sm:h-14 md:h-20 lg:h-28 block"
  >
    <!-- Base Gray Chevron Polygon -->
    <path d="M0,0 L720,120 L1440,0 L1440,120 L0,120 Z" fill="#EEEEEE" />
    <!-- Subtle Top Darker Wings for dimension -->
    <path d="M0,0 L720,120 L0,25 Z" fill="rgba(0,0,0,0.06)" />
    <path d="M1440,0 L720,120 L1440,25 Z" fill="rgba(0,0,0,0.06)" />
  </svg>
</div>


<!-- ========== NILAI-NILAI PERUSAHAAN ========== -->
<section id="nilai" class="bg-[#EEEEEE] text-[#363636] pt-10 sm:pt-14 md:pt-16 pb-14 sm:pb-20">
  <div class="max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">

    <!-- Heading -->
    <div class="mb-10 sm:mb-12 md:mb-16">
      <span class="block w-10 h-[3px] bg-[#363636] mb-6"></span>
      <h2 class="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black leading-[1.25] sm:leading-[1.3] tracking-normal">
        Nilai - nilai<br />Perusahaan
      </h2>
    </div>

    <!-- Daftar nilai: list di mobile, 5 kolom di desktop -->
    <ul class="grid grid-cols-1 lg:grid-cols-5">
      <li
        v-for="(nilai, i) in nilaiPerusahaan"
        :key="nilai.judul"
        class="group relative flex items-center lg:flex-col lg:justify-center gap-4 lg:gap-6 px-2 lg:px-6 py-5 lg:py-14 transition-colors duration-300 hover:bg-black/[0.04]"
      >
        <!-- Ikon -->
        <img
          :src="nilai.img"
          :alt="nilai.judul"
          class="w-14 h-14 lg:w-24 lg:h-24 object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />

        <!-- Judul -->
        <h3 class="text-sm lg:text-[15px] font-bold text-black uppercase tracking-[0.18em] lg:text-center">
          {{ nilai.judul }}
        </h3>

        <!-- Garis aksen bawah (desktop) -->
        <span class="hidden lg:block absolute bottom-0 left-0 h-[3px] w-0 bg-[#363636] transition-all duration-500 group-hover:w-full"></span>
      </li>
    </ul>

  </div>
</section>


<!-- ========== KEUNGGULAN PRODUK (GRAY BACKGROUND: #EEEEEE) ========== -->
<section id="keunggulan" class="bg-[#EEEEEE] text-[#363636] pt-12 sm:pt-16 md:pt-20 pb-16 sm:pb-24">
  <div class="max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">

    <!-- Left Subtitle -->
    <div class="mb-6 sm:mb-8">
      <span class="block w-10 h-[3px] bg-[#363636] mb-4"></span>
      <h3 class="text-xl xs:text-2xl sm:text-3xl font-extrabold text-black leading-snug sm:leading-normal tracking-normal">
        Keunggulan<br />Produk
      </h3>
    </div>

    <!-- Center Big Heading with normal letter spacing -->
    <div class="text-center my-8 sm:my-10 md:my-14">
      <h2 class="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black text-black tracking-normal uppercase leading-normal">
        KEUNGGULAN PRODUK
      </h2>
    </div>

    <!-- Center Product 3D Interactive Models: HANYA 3D SAJA TANPA ELEMEN LAIN, TANPA TOMBOL RESET ATAU PERBESAR -->
    <div class="relative w-full max-w-[440px] md:max-w-none mx-auto my-6 sm:my-8 md:my-12">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-center">
        <!-- 1. Ceiling 3D (Cherry Wood) -->
        <div
          class="w-full h-[280px] xs:h-[320px] sm:h-[350px] md:h-[400px] items-center justify-center"
          :class="mobileIndex === 0 ? 'flex' : 'hidden md:flex'"
        >
          <model-viewer
            data-model-id="ceiling"
            src="/models/Ceiling-3D-Embos.glb"
            alt="3D Model Keunggulan Produk Ceiling 3D KENCANA Cherry Wood"
            loading="eager"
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
            @load="(e: Event) => handleModelLoad(keunggulanModels[0], e)"
            class="w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
            style="--poster-color: transparent;"
          >
          </model-viewer>
        </div>

        <!-- 2. Atap Econine (Merah Merapi) - DITENGAH -->
        <div
          class="w-full h-[280px] xs:h-[320px] sm:h-[350px] md:h-[400px] items-center justify-center"
          :class="mobileIndex === 1 ? 'flex' : 'hidden md:flex'"
        >
          <model-viewer
            data-model-id="atap"
            src="/assets/roofing-walling/atap/Econine.glb"
            alt="3D Model Keunggulan Produk Atap Baja Ringan KENCANA Econine Merah Merapi"
            loading="eager"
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
            @load="(e: Event) => handleModelLoad(keunggulanModels[1], e)"
            class="w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
            style="--poster-color: transparent;"
          >
          </model-viewer>
        </div>

        <!-- 3. Airclad (Coklat Bengkalis) -->
        <div
          class="w-full h-[280px] xs:h-[320px] sm:h-[350px] md:h-[400px] items-center justify-center"
          :class="mobileIndex === 2 ? 'flex' : 'hidden md:flex'"
        >
          <model-viewer
            data-model-id="airclad"
            src="/assets/roofing-walling/atap/Airclad.glb"
            alt="3D Model Keunggulan Produk Dinding Ventilasi KENCANA Airclad Coklat Bengkalis"
            loading="eager"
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

      <!-- Mobile Prev & Next Navigation Buttons -->
      <button
        type="button"
        @click="prevModel"
        class="md:hidden absolute -left-1 sm:left-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md border border-gray-200/80 flex items-center justify-center transition-all active:scale-90 z-10"
        aria-label="Model Sebelumnya"
      >
        <ChevronLeft class="w-5 h-5" />
      </button>
      <button
        type="button"
        @click="nextModel"
        class="md:hidden absolute -right-1 sm:right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md border border-gray-200/80 flex items-center justify-center transition-all active:scale-90 z-10"
        aria-label="Model Selanjutnya"
      >
        <ChevronRight class="w-5 h-5" />
      </button>

      <!-- Mobile Pagination Dots -->
      <div class="flex md:hidden items-center justify-center gap-2 mt-3">
        <button
          v-for="(_, idx) in keunggulanModels"
          :key="idx"
          type="button"
          @click="mobileIndex = idx; nextTick(() => applyAllModelColors())"
          class="h-2 rounded-full transition-all duration-300"
          :class="mobileIndex === idx ? 'w-6 bg-[#C90000]' : 'w-2 bg-gray-300 hover:bg-gray-400'"
          :aria-label="`Pilih 3D model ${idx + 1}`"
        />
      </div>
    </div>

    <!-- 4 Feature Columns -->
    <div class="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 md:gap-8 pt-6 sm:pt-8 md:pt-12 text-left">
      <div
        v-for="(item, idx) in keunggulanPillars"
        :key="idx"
        class="space-y-2 border-t border-black/15 pt-4"
      >
        <h4 class="text-sm sm:text-base font-extrabold text-black tracking-wide uppercase">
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
    <section id="sertifikat" class="bg-[#C90000] text-white py-12 sm:py-16 md:py-24">
      <div class="max-w-[1100px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-12 md:gap-16 items-start">

        <!-- Certificate 1: SNI -->
        <div class="flex flex-col items-center text-center space-y-4">
          <div>
            <h3 class="text-xl xs:text-2xl sm:text-3xl font-extrabold text-white tracking-widest uppercase">
              SERTIFIKAT
            </h3>
            <p class="text-xs sm:text-sm font-semibold text-white/90 uppercase tracking-wider mt-1">
              STANDAR NASIONAL INDONESIA
            </p>
          </div>

          <!-- Framed Certificate Image -->
          <div class="w-full max-w-[280px] sm:max-w-[340px] transition-transform duration-300 hover:scale-[1.02]">
            <img
              src="/assets/img/sertif1.webp"
              alt="Sertifikat Standar Nasional Indonesia Kencana"
              class="w-full h-auto object-contain mx-auto drop-shadow-2xl"
              loading="lazy"
            />
          </div>

          <!-- Download Button -->
          <div class="pt-2 w-full flex justify-center">
            <a
              href="/docs/SERTIFIKAT-SNI-1.pdf"
              download="Sertifikat-SNI-Kencana.pdf"
              target="_blank"
              class="inline-flex items-center justify-center gap-2 bg-[#E32828] hover:bg-white hover:text-[#E32828] text-white border-2 border-white font-extrabold text-xs sm:text-sm px-8 py-3 sm:py-2.5 min-h-[44px] rounded-full transition-all duration-200 shadow-lg active:scale-95 w-full xs:w-auto"
            >
              <Download class="w-4 h-4" />
              <span>DOWNLOAD</span>
            </a>
          </div>

          <p class="text-white/90 text-xs sm:text-[13px] max-w-xs leading-relaxed">
            <strong class="font-bold">KENCANA</strong> telah memperoleh sertifikat SNI dari Badan Sertifikat SNI.
          </p>
        </div>

        <!-- Certificate 2: ISO 9001:2015 -->
        <div class="flex flex-col items-center text-center space-y-4">
          <div>
            <h3 class="text-xl xs:text-2xl sm:text-3xl font-extrabold text-white tracking-widest uppercase">
              SERTIFIKAT
            </h3>
            <p class="text-xs sm:text-sm font-semibold text-white/90 uppercase tracking-wider mt-1">
              STANDAR MUTU ISO
            </p>
          </div>

          <!-- Framed Certificate Image -->
          <div class="w-full max-w-[280px] sm:max-w-[340px] transition-transform duration-300 hover:scale-[1.02]">
            <img
              src="/assets/img/sertif2.webp"
              alt="Sertifikat ISO 9001:2015 LRQA Kencana"
              class="w-full h-auto object-contain mx-auto drop-shadow-2xl"
              loading="lazy"
            />
          </div>

          <!-- Download Button -->
          <div class="pt-2 w-full flex justify-center">
            <a
              href="/docs/SERTIFIKAT-ISO.pdf"
              download="Sertifikat-ISO-Kencana.pdf"
              target="_blank"
              class="inline-flex items-center justify-center gap-2 bg-[#E32828] hover:bg-white hover:text-[#E32828] text-white border-2 border-white font-extrabold text-xs sm:text-sm px-8 py-3 sm:py-2.5 min-h-[44px] rounded-full transition-all duration-200 shadow-lg active:scale-95 w-full xs:w-auto"
            >
              <Download class="w-4 h-4" />
              <span>DOWNLOAD</span>
            </a>
          </div>

          <p class="text-white/90 text-xs sm:text-[13px] max-w-xs leading-relaxed">
            PT Kepuh Kencana Arum memberikan jaminan mutu produk melalui standar mutu internasional ISO.
          </p>
        </div>

      </div>
      </div>
    </section>


    <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block m-0 p-0">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block m-0 p-0"
        loading="lazy"
      />
    </section>

  </div>
</template>