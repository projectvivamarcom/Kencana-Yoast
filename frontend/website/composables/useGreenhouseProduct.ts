import { ref } from 'vue'

export interface GreenhouseMetric {
  label: string
  value: string
  unit?: string
  sublabel?: string
}

export interface GreenhouseMaterialSpec {
  label: string
  value: string
  description?: string
  tag?: string
}

export interface GreenhouseFeatureItem {
  id: string
  title: string
  description: string
  iconName: string
}

export interface GreenhouseColorSwatch {
  id: string
  name: string
  image: string
  code: string
  description: string
}

export interface GreenhouseNavSection {
  id: string
  label: string
}

export interface GreenhouseShowcaseItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  imageAlt: string
}

export interface GreenhouseAccessoryItem {
  id: string
  name: string
  badge: string
  description: string
  specs: string
  image: string
}

export function useGreenhouseProduct() {
  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('spesifikasi')

  const productData = {
    title: 'Spring Clip',
    category: 'Kerangka Green House',
    parentCategory: 'Struktural',
    heroBgImage: '/assets/greenhouse/greenhouse-hero-clean.jpg',
    sideImage: '/assets/greenhouse/Group-48096603-1-scaled.png',
    introBadge: 'KENCANA® Kerangka Green House Series',
    introHeading: 'Spring Clip Penjepit Plastik UV & Paranet Greenhouse',
    introDescription:
      'Spring clip hadir sebagai alat bantu untuk memasang plastik UV atau paranet pada proses pembuatan greenhouse (pembangunan rangkanya). Dengan spring clip, Anda bisa memasang plastik UV dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.',
    technicalBannerBg: '/assets/img/banner-tek.png',
    technicalBannerText:
      'Dengan spring clip, Anda bisa memasang plastik UV dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.',
    technicalDrawingImage: '/assets/greenhouse/Group-48096794-3.png',
    model3dUrl: '/assets/greenhouse/Spring-Clip.glb',
    installationVideoUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM'
  }

  const navSections: GreenhouseNavSection[] = [
    { id: 'spesifikasi', label: 'Spesifikasi' },
    { id: 'fitur', label: 'Fitur & Keunggulan' },
    { id: 'aksesoris', label: 'Aksesoris' },
    { id: 'instalasi', label: 'Panduan Instalasi' }
  ]

  const keyMetrics: GreenhouseMetric[] = [
    {
      label: 'Lebar',
      value: '30',
      unit: 'mm',
      sublabel: 'Lebar profil rel presisi'
    },
    {
      label: 'Tinggi',
      value: '11',
      unit: 'mm',
      sublabel: 'Kedalaman kuncian rel'
    },
    {
      label: 'Panjang',
      value: 'Custom',
      sublabel: 'Sesuai kebutuhan bentang'
    },
    {
      label: 'Ketebalan',
      value: '0.35 - 0.50',
      unit: 'mm',
      sublabel: 'Baja struktural Zinium®'
    }
  ]

  const materialSpecs: GreenhouseMaterialSpec[] = [
    {
      label: 'Material',
      value: 'Zinium® G300 / G550',
      description: 'Tegangan leleh minimum 5500 kg/cm²',
      tag: 'Baja Mutu Tinggi'
    },
    {
      label: 'SNI Material',
      value: '4096:2007',
      description: 'Standar Nasional Indonesia baja lapis paduan aluminium-seng',
      tag: 'Tersertifikasi SNI'
    },
    {
      label: 'Panjang Maksimal',
      value: 'Custom',
      description: 'Dapat disesuaikan dengan dimensi struktur rangka greenhouse',
      tag: 'Custom Order'
    },
    {
      label: 'Lapisan Pelindung',
      value: 'Zinc - Aluminium',
      description: 'Proteksi superior anti karat terhadap kelembapan tinggi dan paparan pupuk',
      tag: 'Anti Korosi'
    }
  ]

  const colorSwatches: GreenhouseColorSwatch[] = [
    {
      id: 'silver-zinium',
      name: 'Silver Zinium',
      code: 'SILVER-ZINIUM',
      image: '/assets/greenhouse/Mask-group-1-5-300x216.png',
      description: 'Permukaan kilau spangle khas Zinium® dengan lapisan pasivasi anti karat'
    }
  ]

  const introCards: GreenhouseShowcaseItem[] = [
    {
      id: 'cengkraman-kuat',
      badge: 'Kuncian Presisi',
      title: 'Cengkraman Lebih Kuat',
      description:
        'Sistem kuncian kawat spring wire zig-zag mencengkeram lembaran plastik UV dan paranet secara seragam, merata, dan bebas selip tanpa melubangi lembaran plastik.',
      image: '/assets/greenhouse/spring-clip-detail-cengkraman.webp',
      imageAlt: 'Cengkraman Lebih Kuat Spring Clip'
    },
    {
      id: 'pemasangan-efisien',
      badge: 'Instalasi Cepat',
      title: 'Pemasangan Efisien',
      description:
        'Profil kanal U dengan lekukan kuncian presisi memudahkan pemasangan ke rangka tiang maupun gording lengkung greenhouse dengan baut waferhead.',
      image: '/assets/greenhouse/spring-clip-detail-pemasangan.webp',
      imageAlt: 'Pemasangan Efisien Spring Clip'
    },
    {
      id: 'tahan-karat',
      badge: 'Daya Tahan Tinggi',
      title: 'Tahan Karat & Awet',
      description:
        'Bahan baja lapis Zinc-Aluminium Zinium® tahan terhadap kelembapan tinggi, kabut embun greenhouse, dan semprotan pupuk kimia pertanian.',
      image: '/assets/greenhouse/spring-clip-detail-tahan-karat.webp',
      imageAlt: 'Tahan Karat Spring Clip'
    }
  ]

  const features: GreenhouseFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Penyambungan',
      description: 'Memudahkan dalam penyambungan plastik UV tanpa celah angin, menjaga iklim mikro greenhouse tetap optimal.',
      iconName: 'link'
    },
    {
      id: 'feat-2',
      title: 'Mudah Dipasang',
      description: 'Memudahkan dalam pemasangan dan perakitan pada gording rangka atap lengkung maupun dinding samping greenhouse.',
      iconName: 'wrench'
    },
    {
      id: 'feat-3',
      title: 'Plastik Tidak Rusak',
      description: 'Plastik UV tidak berlubang/rusak apabila menggunakan Spring clip-Penjepit Plastik UV dibanding sistem paku konvensional.',
      iconName: 'shield-check'
    },
    {
      id: 'feat-4',
      title: 'Lebih Praktis & Tahan Lama',
      description: 'Sistem pegas kawat dan rel dapat dibongkar pasang kembali saat perawatan berkala atau penggantian plastik UV.',
      iconName: 'clock'
    },
    {
      id: 'feat-5',
      title: 'Anti Karat & Tahan Cuaca',
      description: 'Memakai bahan yang berkualitas baja lapis paduan Zinc-Aluminium Zinium® yang tahan lama terhadap cuaca tropis basah.',
      iconName: 'sparkles'
    }
  ]

  const accessories: GreenhouseAccessoryItem[] = [
    {
      id: 'acc-baut-waferhead',
      name: 'Baut Waferhead',
      badge: 'Fastener Hardware',
      description:
        'Baut yang memiliki kepala datar dengan permukaan sedikit melebar ini dirancang untuk mengencangkan berbagai jenis bahan, terutama logam tipis, lembaran logam, atap, dan rangka kayu.',
      specs: 'Ukuran: 10×35, 10×22, 10×16',
      image: '/assets/greenhouse/acc-baut-waferhead.webp'
    },
    {
      id: 'acc-kawat-las',
      name: 'Kawat Las RD-260 2mm',
      badge: 'Welding Material',
      description:
        'Kawat las adalah material logam yang digunakan dalam proses pengelasan untuk menyatukan dua atau lebih bagian logam dengan cara melelehkan dan menambahkan material logam tambahan.',
      specs: 'NB: Digunakan jika rangka greenhouse terbuat dari hollow galvanis',
      image: '/assets/greenhouse/acc-kawat-las.webp'
    },
    {
      id: 'acc-drilling-screw',
      name: 'Drilling Screw',
      badge: 'Self-Drilling Screw',
      description:
        'Self Drilling Screw (SDS), juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung "model mata bor" yang mengebor sendiri lubang pilotnya.',
      specs: 'Ukuran: 8×13 | 12×20 | 12×45 | 12×50',
      image: '/assets/greenhouse/acc-drilling-screw.webp'
    }
  ]

  const installationSteps = [
    'Pasang profil rel Spring Clip pada tiang atau lengkungan gording kerangka greenhouse menggunakan baut waferhead atau drilling screw setiap 30–50 cm.',
    'Bentangkan plastik UV atau paranet melintasi permukaan kerangka hingga rata, kencang, dan tidak bergelombang.',
    'Masukkan kawat spring wire (kawat zig-zag) ke dalam celah rel Spring Clip dengan menekan secara perlahan dan bertahap dari satu ujung ke ujung lainnya.',
    'Periksa kuncian sepanjang bentangan rel untuk memastikan plastik terjepit sempurna, kedap angin, dan tidak berkerut.'
  ]

  function openTechnicalDrawing() {
    isTechnicalDrawingOpen.value = true
  }

  function closeTechnicalDrawing() {
    isTechnicalDrawingOpen.value = false
  }

  return {
    productData,
    navSections,
    keyMetrics,
    materialSpecs,
    colorSwatches,
    introCards,
    features,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}
