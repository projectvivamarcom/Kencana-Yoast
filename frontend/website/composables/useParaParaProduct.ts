import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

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
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const navSections = computed<ParaParaNavSection[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Benefits' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const keyMetrics = computed<ParaParaMetric[]>(() => [
    { label: isEn.value ? 'Flange Height' : 'Tinggi Sayap', value: '54 mm | 79 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.55 mm' },
    { label: isEn.value ? 'Lip Width' : 'Lebar Bibir', value: '7 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '30 mm' },
  ])

  const materialSpecs = computed<ParaParaMaterialSpec[]>(() => [
    { label: isEn.value ? 'Product Name' : 'Nama Produk', value: 'Para-Para' },
    { label: isEn.value ? 'Flange Height' : 'Tinggi Sayap', value: '54 mm | 79 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.55 mm' },
    { label: isEn.value ? 'Lip Width' : 'Lebar Bibir', value: '7 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '30 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: 'Custom' },
    { label: isEn.value ? 'Accessories' : 'Aksesori', value: 'Bracket, Tie Rod M4 + Mur, Hanger' },
  ])

  // 5 Official Colors inspected from the live website
  const colorSwatches = computed<ParaParaColorSwatch[]>(() => [
    {
      id: 'swatch-acacia',
      name: 'Acacia Wood Cherry',
      bgPattern: '/assets/img/color/Group-48096289-2.png',
      maskImage: '/assets/img/color/acacia.png',
      renderImage: '/images/products/para-para/para-para-acacia.png',
      description: isEn.value ? 'Warm exotic acacia wood grain finish' : 'Finishing serat kayu akasia eksotis nan hangat'
    },
    {
      id: 'swatch-black',
      name: isEn.value ? 'Black' : 'Hitam',
      bgPattern: '/assets/img/color/Group-48096290-1.png',
      maskImage: '/assets/img/color/hitam.png',
      renderImage: '/images/products/para-para/para-para-hitam.png',
      description: isEn.value ? 'Elegant modern charcoal finish' : 'Finishing arang modern nan elegan'
    },
    {
      id: 'swatch-grey',
      name: isEn.value ? 'Grey' : 'Abu-abu',
      bgPattern: '/assets/img/color/Group-48096292-1.png',
      maskImage: '/assets/img/color/abuabu.png',
      renderImage: '/images/products/para-para/para-para-abuabu.png',
      description: isEn.value ? 'Neutral contemporary minimalist grey finish' : 'Finishing abu-abu netral minimalis kontemporer'
    },
    {
      id: 'swatch-white',
      name: isEn.value ? 'White' : 'Putih',
      bgPattern: '/assets/img/color/Group-48096293-7.png',
      maskImage: '/assets/img/color/white.png',
      renderImage: '/images/products/para-para/para-para-putih.png',
      description: isEn.value ? 'Architectural clean white finish' : 'Finishing putih bersih berkelas arsitektural'
    },
    {
      id: 'swatch-cherry',
      name: 'Cherry Wood',
      bgPattern: '/assets/img/color/Group-48096295-1-1.png',
      maskImage: '/assets/img/color/cherry.png',
      renderImage: '/images/products/para-para/para-para-cherrywood.png',
      description: isEn.value ? 'Natural warm cherry wood finish' : 'Finishing serat kayu cherry bernuansa alami'
    }
  ])

  const activeColor = ref<ParaParaColorSwatch>(colorSwatches.value[0])
  const hoveredColor = ref<ParaParaColorSwatch | null>(null)

  const selectColor = (swatch: ParaParaColorSwatch) => {
    activeColor.value = swatch
  }

  // 8 Real HTML Features matching the official website
  const features = computed<ParaParaFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Modern & Elegant Aesthetics' : 'Estetika Modern & Elegan',
      description: isEn.value
        ? 'Delivers a contemporary architectural accent to interior ceilings and building exteriors.'
        : 'Menghadirkan sentuhan visual arsitektural kontemporer pada langit-langit interior maupun eksterior bangunan.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Smooth Air Circulation' : 'Sirkulasi Udara Lancar',
      description: isEn.value
        ? 'Open grille pattern provides optimal natural cross-ventilation for interior thermal comfort.'
        : 'Pola kisi-kisi terbuka memberikan ruang ventilasi alami silang yang optimal untuk kenyamanan ruangan.',
      iconName: 'Wind'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Natural Light Regulation' : 'Pengaturan Cahaya Alami',
      description: isEn.value
        ? 'Effectively reduces glare and filters harsh sunlight without compromising daylighting.'
        : 'Efektif mereduksi silau dan menyaring terik matahari tanpa menghilangkan pencahayaan alami.',
      iconName: 'SunMedium'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Building Energy Efficiency' : 'Efisiensi Energi Bangunan',
      description: isEn.value
        ? 'Naturally lowers thermal heat loads, reducing air conditioner (AC) electricity usage.'
        : 'Meredam beban panas termal secara alami sehingga konsumsi energi pendingin ruangan (AC) lebih efisien.',
      iconName: 'Zap'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Termite Proof & Rust Resistant' : 'Anti Rayap & Tahan Karat',
      description: isEn.value
        ? 'Made from ZINIUM aluminium-zinc coated steel, immune to termites, mold, and corrosion.'
        : 'Bahan dasar baja lapis paduan seng-aluminium ZINIUM kebal dari gigitan rayap, jamur, dan karat.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Elegant Visual Screen' : 'Penghalang Visual Elegan',
      description: isEn.value
        ? 'Can be configured as open space partitions or decorative canopies with aesthetic privacy.'
        : 'Dapat difungsikan sebagai partisi ruang terbuka atau kanopi dekoratif dengan privasi yang tetap estetik.',
      iconName: 'EyeOff'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Exclusive Color Palette' : 'Varian Warna Eksklusif',
      description: isEn.value
        ? 'Available in natural wood grain motifs to modern solid colors matching project specifications.'
        : 'Tersedia pilihan motif serat kayu alami hingga warna solid modern sesuai rancangan desain proyek.',
      iconName: 'Palette'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'Maintenance Free & Long Lasting' : 'Bebas Perawatan & Tahan Lama',
      description: isEn.value
        ? 'SNI-certified lightweight steel requires no periodic repainting with long service life.'
        : 'Material baja ringan berstandar SNI tidak memerlukan pengecatan ulang berkala dan memiliki umur pakai yang panjang.',
      iconName: 'Wrench'
    }
  ])

  // 4 Core Highlight Badges
  const highlightBadges = computed(() => [
    { label: isEn.value ? 'Rust Resistant' : 'Tidak Mudah Berkarat', icon: 'Shield', detail: 'Baja ZINIUM SNI' },
    { label: isEn.value ? 'Termite & Mold Proof' : 'Anti Rayap & Jamur', icon: 'BugOff', detail: isEn.value ? 'Maintenance Free' : 'Bebas Perawatan' },
    { label: isEn.value ? 'Lightweight Yet Sturdy' : 'Ringan Namun Kokoh', icon: 'Feather', detail: isEn.value ? 'High Precision' : 'Presisi Tinggi' },
    { label: isEn.value ? 'Rapid Installation' : 'Pemasangan Cepat', icon: 'Wrench', detail: isEn.value ? 'Interlocking Hanger System' : 'Sistem Hanger Interlocking' }
  ])

  // 5 Authentic Accessories matching the official catalog
  const accessories = computed<ParaParaAccessoryItem[]>(() => [
    {
      name: 'Drilling Screw',
      subtitle: isEn.value ? 'SDS TEK Fastener Screws' : 'Sekrup Pengencang SDS TEK',
      image: '/images/products/para-para/acc-screw-clean.png',
      description: isEn.value
        ? 'Self Drilling Screw (SDS) with special drill bit point for fast, rigid, and precise profile locking.'
        : 'Self Drilling Screw (SDS) atau sekrup TEK dengan ujung mata bor khusus untuk penguncian profil yang cepat, kuat, dan presisi.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '8×13 | 12×20 | 12×45 | 12×50' },
        { label: 'Material', value: isEn.value ? 'Anti-Corrosion Galvanized Carbon Steel' : 'Baja Karbon Galvanis Anti Korosi' },
        { label: isEn.value ? 'Feature' : 'Fitur', value: isEn.value ? 'Precision Self-Drilling Bit' : 'Mata Bor Self-Drilling Presisi' }
      ]
    },
    {
      name: isEn.value ? 'M4 Nut' : 'Mur M4',
      subtitle: isEn.value ? 'Hanger Frame Lock' : 'Pengunci Rangka Hanger',
      image: '/images/products/para-para/acc-mur-clean.png',
      description: isEn.value
        ? 'Precision threaded 4 mm nut to lock hanger rods (T-ROD) onto ceiling suspension structures.'
        : 'Mur drat presisi ukuran ulir 4 mm untuk mengunci batang penggantung (T-ROD) pada struktur rangka penggantung plafon.',
      specs: [
        { label: isEn.value ? 'Thread Size' : 'Ukuran Ulir', value: 'M4 (4 mm)' },
        { label: isEn.value ? 'Width Across Flats' : 'Lebar Sisi', value: '7 mm' },
        { label: isEn.value ? 'Height' : 'Tinggi Mur', value: '3.2 mm (Pitch 0.7 mm)' }
      ]
    },
    {
      name: 'T-ROD M4',
      subtitle: isEn.value ? 'Precision Suspension Rod' : 'Batang Penggantung Presisi',
      image: '/images/products/para-para/acc-trod-clean.png',
      description: isEn.value
        ? 'Threaded steel rod used to suspend hanger profiles from concrete slabs or roof frames firmly and evenly.'
        : 'Batang ulir drat baja yang digunakan untuk menggantung profil hanger pada dak atau rangka atap secara kokoh dan teratur.',
      specs: [
        { label: isEn.value ? 'Diameter' : 'Diameter', value: 'M4 (4 mm)' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom to Order' : 'Sesuai Kebutuhan (Custom)' },
        { label: 'Material', value: isEn.value ? 'Galvanized Threaded Steel' : 'Baja Ulir Lapis Galvanis' }
      ]
    },
    {
      name: isEn.value ? 'Concrete Nails' : 'Paku Beton',
      subtitle: isEn.value ? 'Structural Anchor Fixation' : 'Fiksasi Angkur Struktural',
      image: '/images/products/para-para/acc-paku-clean.png',
      description: isEn.value
        ? 'High-tensile nails designed specifically for corner and frame edge anchoring into concrete walls or slabs.'
        : 'Paku berkekuatan tinggi khusus untuk penjangkaran sudut dan tepi rangka ke struktur dinding atau dak beton.',
      specs: [
        { label: 'Material', value: isEn.value ? 'High-Grade Tested Carbon Steel' : 'Baja Karbon Tinggi Teruji' },
        { label: isEn.value ? 'Adhesion' : 'Daya Rekat', value: isEn.value ? 'Strong on Concrete & Stone' : 'Kuat pada Media Beton & Batu' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Frame Corner Anchoring' : 'Penjangkaran Sudut Rangka' }
      ]
    },
    {
      name: 'Flashing',
      subtitle: isEn.value ? 'Cover Profile & Edge Trims' : 'Profil Penutup & List Tepian',
      image: '/images/products/para-para/acc-flashing-clean.png',
      description: isEn.value
        ? 'Protective edge trim profile to deliver neat, sealed, and protected louver finish.'
        : 'Profil pelindung list tepi dinding untuk memberikan hasil akhir instalasi kisi-kisi yang rapi, rapat, dan terlindungi.',
      specs: [
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.75 – 1.00 mm' },
        { label: 'Material', value: 'ZINIUM G550' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'T-ROD Suspension & Edge Trim' : 'Gantungan T-ROD & List Tepi' }
      ]
    }
  ])

  const showcaseItems = computed(() => [
    {
      id: 'profil-bilah',
      badge: isEn.value ? 'SNI Precision Blade Profile' : 'Profil Bilah Presisi SNI',
      title: isEn.value ? 'Para-Para Lightweight Steel Louver Blade Profile' : 'Profil Bilah Kisi-Kisi Baja Ringan Para-Para',
      description: isEn.value
        ? 'Precisely dimensioned from 30×54 mm to 114×24 mm using SNI 4096:2007 certified ZINIUM G550 steel. Brings natural wood grain elegance with lightweight structure resistant to tropical climates.'
        : 'Didesain secara presisi dengan varian dimensi 30×54 mm hingga 114×24 mm berbahan ZINIUM G550 berstandar SNI 4096:2007. Memberikan tampilan tekstur serat kayu alami yang elegan, berbobot ringan, tahan cuaca tropis, serta tidak membebani konstruksi struktur bangunan.',
      image: '/images/products/para-para/para-para-1-clean.png',
      imageAlt: isEn.value ? 'KENCANA Para-Para Grille Blade Profile' : 'Profil Bilah Kisi-Kisi Para-Para KENCANA'
    },
    {
      id: 'hanger-interlocking',
      badge: isEn.value ? 'Precision Locking System' : 'Sistem Kuncian Presisi',
      title: isEn.value ? 'Interlocking Ceiling Hanger' : 'Hanger Plafon Interlocking',
      description: isEn.value
        ? '0.75 mm thick precision suspension frame with clip-lock system without visible drill screws, ensuring fast, sturdy, and accurate installation.'
        : 'Rangka penggantung presisi tebal 0.75 mm dengan sistem kuncian klip-lock modular tanpa bor baut atau sekrup tampak, menjamin pemasangan cepat, kokoh, dan presisi.',
      image: '/images/products/para-para/para-para-3-clean.png',
      imageAlt: isEn.value ? 'KENCANA Para-Para Interlocking Ceiling Hanger' : 'Hanger Plafon Interlocking Para-Para KENCANA'
    },
    {
      id: 'flashing-trod',
      badge: isEn.value ? 'Edge Accessories & Suspension' : 'Aksesoris Tepi & Penggantung',
      title: isEn.value ? 'Flashing Trim & T-ROD Suspension Frame' : 'Flashing List & Struktur Penggantung T-ROD',
      description: isEn.value
        ? 'Protects corner and edge joints for neat coverage, reinforced with vibration-damping T-ROD M4 threaded rods for maximum ceiling elevation stability.'
        : 'Melindungi sambungan sudut dan tepi dinding agar hasil instalasi tampak rapi dan tertutup, diperkuat batang drat ulir presisi T-ROD M4 anti-getar untuk stabilitas elevasi plafon maksimal.',
      image: '/images/products/para-para/para-para-2-clean.png',
      imageAlt: isEn.value ? 'KENCANA Para-Para Flashing and Suspension' : 'Flashing dan Gantungan Para-Para KENCANA'
    }
  ])

  const productData = computed(() => ({
    title: 'Para-Para',
    category: 'Para-Para',
    parentCategory: isEn.value ? 'Decorative' : 'Dekoratif',
    introBadge: 'KENCANA Architectural Decorative Series',
    tagline: isEn.value
      ? 'Lightweight Steel Louver Ceiling Innovation for Modern Architecture Aesthetics'
      : 'Inovasi Plafon Kisi-Kisi Baja Ringan untuk Estetika Arsitektur Modern',
    description: isEn.value
      ? 'KENCANA Para-Para is an SNI-certified innovative metal blade louver ceiling system designed as an aesthetic architectural element for modern building interiors and exteriors. Utilizing high-grade Pre-Painted Zinium G550 aluminium-zinc coated steel, it is fire-resistant, termite-proof, tropical weather corrosion resistant, and maintenance-free.'
      : 'Para-Para KENCANA merupakan sistem plafon bilah logam kisi-kisi inovatif berstandar SNI yang dirancang sebagai elemen estetika arsitektur interior maupun eksterior bangunan modern. Menggunakan material baja lapis paduan aluminium-seng Zinium G550 Pre-Painted berkualitas tinggi yang tahan api, anti rayap, tahan korosi cuaca tropis, serta bebas perawatan.',
    heroBgImage: '/images/products/para-para/Group-48096894-2-Medium.png',
    sideImage: '/images/products/para-para/Group-48096597-2.png',
    technicalBannerBg: '/images/products/para-para/Group-48096602-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Easier and faster installation with clip-lock system without visible screws.'
      : 'Lebih mudah dipasang dan lebih cepat dengan sistem klip-lock tanpa baut atau sekrup.',
    technicalDrawingImage: '/images/products/para-para/teknis-para-para.png',
    technicalProfileImage: '/images/products/para-para/para-para-spek.png',
    technicalHangerImage: '/images/products/para-para/hanger-spek.png',
    featuresGraphicImage: '/images/products/para-para/Group-48096547-scaled.png',
    model3dUrl: '/models/Para-para-30x54-1.glb',
    hangerModel3dUrl: '/models/Hanger-Plafon.glb',
    installationVideoUrl: 'https://www.youtube.com/embed/tYl9QA6iOfc?rel=0&autoplay=0',
    colorSwatches: colorSwatches.value,
    navSections: navSections.value,
    showcaseItems: showcaseItems.value
  }))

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
