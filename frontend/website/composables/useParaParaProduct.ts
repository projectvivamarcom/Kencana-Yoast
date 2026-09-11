import { ref } from 'vue'

export interface ParaParaMetric {
  label: string
  value: string
  sublabel?: string
}

export interface ParaParaMaterialSpec {
  label: string
  value: string
  description?: string
  tag?: string
}

export interface ParaParaFeatureItem {
  id: string
  title: string
  description?: string
  iconName: string
}

export interface ParaParaColorSwatch {
  id: string
  name: string
  bgPattern: string
  maskImage: string
  renderImage: string
  description?: string
}

export interface ParaParaAccessoryItem {
  name: string
  subtitle: string
  image: string
  description: string
  specs: { label: string; value: string }[]
}

export interface ParaParaNavSection {
  id: string
  label: string
}

export const useParaParaProduct = () => {
  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const navSections: ParaParaNavSection[] = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const keyMetrics: ParaParaMetric[] = [
    { label: 'Pilihan Lebar x Tinggi', value: '30×54 | 30×79 | 72×24 | 114×24 mm' },
    { label: 'Rentang Ketebalan', value: '0.35 – 0.55 mm' },
    { label: 'Panjang Profil', value: 'Sesuai Kebutuhan (Custom)' },
    { label: 'Dimensi Rangka Hanger', value: '31×35 mm (0.75 mm)' }
  ]

  const materialSpecs: ParaParaMaterialSpec[] = [
    {
      label: 'Material Utama',
      value: 'ZINIUM® G550',
      description: 'Baja paduan lapis seng dan aluminium berkualitas tinggi tahan korosi',
      tag: 'Baja Ringan'
    },
    {
      label: 'Standar Mutu SNI',
      value: 'SNI 4096:2007',
      description: 'Baja Lembaran Lapis Paduan Aluminium-Seng (BjLAS)',
      tag: 'Resmi'
    },
    {
      label: 'Proteksi Tahan Cuaca',
      value: 'Zinc-Aluminium Anti Korosi',
      description: 'Tahan terpaan cuaca tropis, tidak lapuk, dan kebal serangan rayap'
    },
    {
      label: 'Sistem Rangka Hanger',
      value: 'Hanger Presisi 0.75 mm',
      description: 'Sistem kuncian interlocking modular yang rapi dan kuat'
    }
  ]

  // 5 Official Colors inspected from the live website
  const colorSwatches: ParaParaColorSwatch[] = [
    {
      id: 'swatch-acacia',
      name: 'Acacia Wood Cherry',
      bgPattern: '/assets/img/color/Group-48096289-2.png',
      maskImage: '/assets/img/color/acacia.png',
      renderImage: '/images/products/para-para/para-para-acacia.png',
      description: 'Finishing serat kayu akasia eksotis nan hangat'
    },
    {
      id: 'swatch-black',
      name: 'Hitam',
      bgPattern: '/assets/img/color/Group-48096290-1.png',
      maskImage: '/assets/img/color/hitam.png',
      renderImage: '/images/products/para-para/para-para-hitam.png',
      description: 'Finishing arang modern nan elegan'
    },
    {
      id: 'swatch-grey',
      name: 'Abu-abu',
      bgPattern: '/assets/img/color/Group-48096292-1.png',
      maskImage: '/assets/img/color/abuabu.png',
      renderImage: '/images/products/para-para/para-para-abuabu.png',
      description: 'Finishing abu-abu netral minimalis kontemporer'
    },
    {
      id: 'swatch-white',
      name: 'Putih',
      bgPattern: '/assets/img/color/Group-48096293-7.png',
      maskImage: '/assets/img/color/white.png',
      renderImage: '/images/products/para-para/para-para-putih.png',
      description: 'Finishing putih bersih berkelas arsitektural'
    },
    {
      id: 'swatch-cherry',
      name: 'Cherry Wood',
      bgPattern: '/assets/img/color/Group-48096295-1-1.png',
      maskImage: '/assets/img/color/cherry.png',
      renderImage: '/images/products/para-para/para-para-cherrywood.png',
      description: 'Finishing serat kayu cherry bernuansa alami'
    }
  ]

  const activeColor = ref<ParaParaColorSwatch>(colorSwatches[0])
  const hoveredColor = ref<ParaParaColorSwatch | null>(null)

  const selectColor = (swatch: ParaParaColorSwatch) => {
    activeColor.value = swatch
  }

  // 7 Real HTML Features matching the official website
  const features: ParaParaFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Estetika Modern & Elegan',
      description: 'Menghadirkan sentuhan visual arsitektural kontemporer pada langit-langit interior maupun eksterior bangunan.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-2',
      title: 'Sirkulasi Udara Lancar',
      description: 'Pola kisi-kisi terbuka memberikan ruang ventilasi alami silang yang optimal untuk kenyamanan ruangan.',
      iconName: 'Wind'
    },
    {
      id: 'feat-3',
      title: 'Pengaturan Cahaya Alami',
      description: 'Efektif mereduksi silau dan menyaring terik matahari tanpa menghilangkan pencahayaan alami.',
      iconName: 'SunMedium'
    },
    {
      id: 'feat-4',
      title: 'Efisiensi Energi Bangunan',
      description: 'Meredam beban panas termal secara alami sehingga konsumsi energi pendingin ruangan (AC) lebih efisien.',
      iconName: 'Zap'
    },
    {
      id: 'feat-5',
      title: 'Anti Rayap & Tahan Karat',
      description: 'Bahan dasar baja lapis paduan seng-aluminium ZINIUM® kebal dari gigitan rayap, jamur, dan karat.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-6',
      title: 'Penghalang Visual Elegan',
      description: 'Dapat difungsikan sebagai partisi ruang terbuka atau kanopi dekoratif dengan privasi yang tetap estetik.',
      iconName: 'EyeOff'
    },
    {
      id: 'feat-7',
      title: 'Varian Warna Eksklusif',
      description: 'Tersedia pilihan motif serat kayu alami hingga warna solid modern sesuai rancangan desain proyek.',
      iconName: 'Palette'
    },
    {
      id: 'feat-8',
      title: 'Bebas Perawatan & Tahan Lama',
      description: 'Material baja ringan berstandar SNI tidak memerlukan pengecatan ulang berkala dan memiliki umur pakai yang panjang.',
      iconName: 'Wrench'
    }
  ]

  // 4 Core Highlight Badges
  const highlightBadges = [
    { label: 'Tidak Mudah Berkarat', icon: 'Shield', detail: 'Baja ZINIUM® SNI' },
    { label: 'Anti Rayap & Jamur', icon: 'BugOff', detail: 'Bebas Perawatan' },
    { label: 'Ringan Namun Kokoh', icon: 'Feather', detail: 'Presisi Tinggi' },
    { label: 'Pemasangan Cepat', icon: 'Wrench', detail: 'Sistem Hanger Interlocking' }
  ]

  // 5 Authentic Accessories matching the official catalog
  const accessories: ParaParaAccessoryItem[] = [
    {
      name: 'Drilling Screw',
      subtitle: 'Sekrup Pengencang SDS TEK',
      image: '/images/products/para-para/acc-screw-clean.png',
      description: 'Self Drilling Screw (SDS) atau sekrup TEK dengan ujung mata bor khusus untuk penguncian profil yang cepat, kuat, dan presisi.',
      specs: [
        { label: 'Ukuran', value: '8×13 | 12×20 | 12×45 | 12×50' },
        { label: 'Material', value: 'Baja Karbon Galvanis Anti Korosi' },
        { label: 'Fitur', value: 'Mata Bor Self-Drilling Presisi' }
      ]
    },
    {
      name: 'Mur M4',
      subtitle: 'Pengunci Rangka Hanger',
      image: '/images/products/para-para/acc-mur-clean.png',
      description: 'Mur drat presisi ukuran ulir 4 mm untuk mengunci batang penggantung (T-ROD) pada struktur rangka penggantung plafon.',
      specs: [
        { label: 'Ukuran Ulir', value: 'M4 (4 mm)' },
        { label: 'Lebar Sisi', value: '7 mm' },
        { label: 'Tinggi Mur', value: '3.2 mm (Pitch 0.7 mm)' }
      ]
    },
    {
      name: 'T-ROD M4',
      subtitle: 'Batang Penggantung Presisi',
      image: '/images/products/para-para/acc-trod-clean.png',
      description: 'Batang ulir drat baja yang digunakan untuk menggantung profil hanger pada dak atau rangka atap secara kokoh dan teratur.',
      specs: [
        { label: 'Diameter', value: 'M4 (4 mm)' },
        { label: 'Panjang', value: 'Sesuai Kebutuhan (Custom)' },
        { label: 'Material', value: 'Baja Ulir Lapis Galvanis' }
      ]
    },
    {
      name: 'Paku Beton',
      subtitle: 'Fiksasi Angkur Struktural',
      image: '/images/products/para-para/acc-paku-clean.png',
      description: 'Paku berkekuatan tinggi khusus untuk penjangkaran sudut dan tepi rangka ke struktur dinding atau dak beton.',
      specs: [
        { label: 'Material', value: 'Baja Karbon Tinggi Teruji' },
        { label: 'Daya Rekat', value: 'Kuat pada Media Beton & Batu' },
        { label: 'Aplikasi', value: 'Penjangkaran Sudut Rangka' }
      ]
    },
    {
      name: 'Flashing',
      subtitle: 'Profil Penutup & List Tepian',
      image: '/images/products/para-para/acc-flashing-clean.png',
      description: 'Profil pelindung list tepi dinding untuk memberikan hasil akhir instalasi kisi-kisi yang rapi, rapat, dan terlindungi.',
      specs: [
        { label: 'Ketebalan', value: '0.75 – 1.00 mm' },
        { label: 'Material', value: 'ZINIUM® G550' },
        { label: 'Aplikasi', value: 'Gantungan T-ROD & List Tepi' }
      ]
    }
  ]

  const showcaseItems = [
    {
      id: 'profil-bilah',
      badge: 'Profil Bilah Presisi SNI',
      title: 'Profil Bilah Kisi-Kisi Baja Ringan Para-Para',
      description:
        'Didesain secara presisi dengan varian dimensi 30×54 mm hingga 114×24 mm berbahan ZINIUM® G550 berstandar SNI 4096:2007. Memberikan tampilan tekstur serat kayu alami yang elegan, berbobot ringan, tahan cuaca tropis, serta tidak membebani konstruksi struktur bangunan.',
      image: '/images/products/para-para/para-para-1-clean.png',
      imageAlt: 'Profil Bilah Kisi-Kisi Para-Para KENCANA'
    },
    {
      id: 'hanger-interlocking',
      badge: 'Sistem Kuncian Presisi',
      title: 'Hanger Plafon Interlocking',
      description:
        'Rangka penggantung presisi tebal 0.75 mm dengan sistem kuncian klip-lock modular tanpa bor baut atau sekrup tampak, menjamin pemasangan cepat, kokoh, dan presisi.',
      image: '/images/products/para-para/para-para-3-clean.png',
      imageAlt: 'Hanger Plafon Interlocking Para-Para KENCANA'
    },
    {
      id: 'flashing-trod',
      badge: 'Aksesoris Tepi & Penggantung',
      title: 'Flashing List & Struktur Penggantung T-ROD',
      description:
        'Melindungi sambungan sudut dan tepi dinding agar hasil instalasi tampak rapi dan tertutup, diperkuat batang drat ulir presisi T-ROD M4 anti-getar untuk stabilitas elevasi plafon maksimal.',
      image: '/images/products/para-para/para-para-2-clean.png',
      imageAlt: 'Flashing dan Gantungan Para-Para KENCANA'
    }
  ]

  const productData = {
    title: 'Para-Para',
    category: 'Para-Para',
    parentCategory: 'Dekoratif',
    introBadge: 'KENCANA® Architectural Decorative Series',
    tagline: 'Inovasi Plafon Kisi-Kisi Baja Ringan untuk Estetika Arsitektur Modern',
    description:
      'Para-Para KENCANA merupakan sistem plafon bilah logam kisi-kisi inovatif berstandar SNI yang dirancang sebagai elemen estetika arsitektur interior maupun eksterior bangunan modern. Menggunakan material baja lapis paduan aluminium-seng Zinium® G550 Pre-Painted berkualitas tinggi yang tahan api, anti rayap, tahan korosi cuaca tropis, serta bebas perawatan.',
    heroBgImage: '/images/products/para-para/Group-48096894-2-Medium.png',
    sideImage: '/images/products/para-para/Group-48096597-2.png',
    technicalBannerBg: '/images/products/para-para/Group-48096602-1-scaled.jpg',
    technicalBannerText:
      'Lebih mudah dipasang dan lebih cepat dengan sistem klip-lock tanpa baut atau sekrup.',
    technicalDrawingImage: '/images/products/para-para/teknis-para-para.png',
    technicalProfileImage: '/images/products/para-para/para-para-spek.png',
    technicalHangerImage: '/images/products/para-para/hanger-spek.png',
    featuresGraphicImage: '/images/products/para-para/Group-48096547-scaled.png',
    model3dUrl: '/models/Para-para-30x54-1.glb',
    hangerModel3dUrl: '/models/Hanger-Plafon.glb',
    installationVideoUrl: 'https://www.youtube.com/embed/tYl9QA6iOfc?rel=0&autoplay=0',
    colorSwatches,
    navSections,
    showcaseItems
  }

  return {
    productData,
    navSections,
    keyMetrics,
    materialSpecs,
    colorSwatches,
    activeColor,
    hoveredColor,
    selectColor,
    features,
    highlightBadges,
    accessories,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}
