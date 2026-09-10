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
      name: 'Mur M4',
      subtitle: 'Pengunci Rangka Hanger',
      image: '/images/products/para-para/acc-mur-clean.png',
      description: 'Mur drat presisi untuk mengunci batang penggantung (T-ROD) pada struktur rangka penggantung plafon.',
      specs: [
        { label: 'Ukuran', value: 'M4' },
        { label: 'Material', value: 'Baja Galvanis Berkualitas' },
        { label: 'Aplikasi', value: 'Penguncian Drat T-ROD' }
      ]
    },
    {
      name: 'T-ROD M4',
      subtitle: 'Batang Penggantung Presisi',
      image: '/images/products/para-para/acc-trod-clean.png',
      description: 'Batang ulir drat baja yang digunakan untuk menggantung profil hanger pada dak atau rangka atap secara kokoh dan teratur.',
      specs: [
        { label: 'Ukuran', value: 'M4' },
        { label: 'Panjang', value: 'Standar / Custom Proyek' },
        { label: 'Material', value: 'Baja Ulir Berpelindung Seng' }
      ]
    },
    {
      name: 'Paku Beton',
      subtitle: 'Fiksasi Angkur Struktural',
      image: '/images/products/para-para/acc-paku-clean.png',
      description: 'Paku berkekuatan tinggi khusus untuk penjangkaran sudut dan tepi rangka ke struktur dinding atau dak beton.',
      specs: [
        { label: 'Material', value: 'Baja Karbon Tinggi Teruji' },
        { label: 'Daya Lekat', value: 'Optimal pada media beton' }
      ]
    },
    {
      name: 'Flashing',
      subtitle: 'Profil Penutup & List Tepian',
      image: '/images/products/para-para/acc-flashing-clean.png',
      description: 'Profil pelindung list tepi dinding untuk memberikan hasil akhir instalasi kisi-kisi yang rapi, rapat, dan elegan.',
      specs: [
        { label: 'Material', value: 'ZINIUM® G550' },
        { label: 'Finishing', value: 'Matching Warna Profil Kisi' }
      ]
    },
    {
      name: 'Drilling Screw',
      subtitle: 'Sekrup Pengencang Presisi',
      image: '/assets/img/produk-baut-waferhead.png',
      description: 'Sekrup self-drilling dengan daya penetrasi cepat dan tajam untuk perakitan profil kisi-kisi ke hanger.',
      specs: [
        { label: 'Tipe Kepala', value: 'Wafer / Hex Head' },
        { label: 'Material', value: 'Baja Karbon Galvanis Anti Korosi' }
      ]
    }
  ]

  const productData = {
    title: 'Para-Para',
    category: 'Para-Para',
    parentCategory: 'Dekoratif',
    tagline: 'Inovasi Kisi-Kisi Baja Ringan Dekoratif untuk Estetika, Ventilasi & Sirkulasi Cahaya Optimal',
    description:
      'KENCANA® Para-Para hadir sebagai solusi kisi-kisi arsitektural berbahan baja lapis paduan aluminium-seng berstandar SNI. Dirancang khusus untuk memberikan perlindungan terhadap sinar matahari langsung (sun-shading), memperlancar sirkulasi udara alami, serta menambah aksen visual geometris modern pada langit-langit interior maupun fasad bangunan.',
    heroBgImage: '/images/produk-dekoratif/proyek-para-para.webp',
    sideImage: '/images/products/para-para/para-para-standing-clean.png',
    technicalBannerBg: '/assets/img/Group-48096920-1.jpg',
    technicalBannerText:
      'Dibuat dari material baja ringan berkualitas tinggi dengan presisi pabrikasi modern, KENCANA® Para-Para menghadirkan solusi kisi-kisi dekoratif yang tahan cuaca, anti karat, dan bebas perawatan.',
    technicalDrawingImage: '/images/products/para-para/spek-hanger-plafon-para-para.png',
    technicalProfileImage: '/images/products/para-para/para-para-spek.png',
    technicalHangerImage: '/images/products/para-para/hanger-spek.png',
    installationVideoUrl: 'https://www.youtube.com/embed/tYl9QA6iOfc?rel=0&autoplay=0',
    colorSwatches,
    navSections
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
