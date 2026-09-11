import { ref } from 'vue'

export interface LouvreMetric {
  label: string
  value: string
  unit?: string
  sublabel?: string
}

export interface LouvreMaterialSpec {
  label: string
  value: string
  description?: string
  tag?: string
}

export interface LouvreFeatureItem {
  id: string
  title: string
  description?: string
  iconName: string
}

export interface LouvreColorSwatch {
  id: string
  name: string
  bgPattern: string
  maskImage: string
  description?: string
}

export interface LouvreNavSection {
  id: string
  label: string
}

export interface LouvreShowcaseItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  imageAlt: string
}

// Moved out to top-level: exports are not allowed inside another function's body
export function useLouvreFeatures(): LouvreFeatureItem[] {
  return [
    {
      id: 'feat-1',
      title: 'Pemasangan lebih praktis & cepat',
      description: 'Berbentuk panel yang mudah untuk pemasangan',
      iconName: 'wrench'
    },
    {
      id: 'feat-2',
      title: 'Biaya pemasangan lebih efisien',
      description: 'Pemasangan lebih cepat karena minim aksesoris',
      iconName: 'coins'
    },
    {
      id: 'feat-3',
      title: 'Ukuran sesuai permintaan',
      description: 'Custom sesuai dimensi bukaan bangunan',
      iconName: 'ruler'
    },
    {
      id: 'feat-4',
      title: 'Desain minimalis dan estetik',
      description: 'Meningkatkan nilai tampilan fasad eksterior dan interior',
      iconName: 'sparkles'
    },
    {
      id: 'feat-5',
      title: 'Desain meminimalkan tampias air hujan',
      description: 'Bilah kisi bersudut presisi menahan cipratan hujan masuk',
      iconName: 'umbrella'
    },
    {
      id: 'feat-6',
      title: 'Dirancang untuk memperoleh sistem sirkulasi udara yang baik',
      description: 'Mendukung sirkulasi udara alami dan pencahayaan optimal',
      iconName: 'wind'
    },
    {
      id: 'feat-7',
      title: 'Tidak perlu dicat',
      description: 'Lapisan warna pabrik tahan lama dan tidak mudah terkelupas',
      iconName: 'palette'
    },
    {
      id: 'feat-8',
      title: 'Tahan Karat',
      description: 'Memakai bahan yang berkualitas anti korosi',
      iconName: 'shield-check'
    },
    {
      id: 'feat-9',
      title: 'Bahan yang berkualitas',
      description: 'Dibuat dari baja ringan Zinium® G550 bersertifikat SNI',
      iconName: 'award'
    }
  ]
}

export const useLouvreProduct = () => {
  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')
  const hoveredColor = ref<LouvreColorSwatch | null>(null)
  const activeColor = ref<LouvreColorSwatch | null>(null)

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const setHoveredColor = (swatch: LouvreColorSwatch | null) => {
    hoveredColor.value = swatch
  }

  const setActiveColor = (swatch: LouvreColorSwatch) => {
    activeColor.value = swatch
  }

  const productData = {
    title: 'Louvre',
    category: 'Dekoratif',
    parentCategory: 'Dekoratif',
    heroBgImage: '/images/products/louvre/Group-48096522-2-1-scaled.png',
    introBadge: 'KENCANA® Architectural Louvre Series',
    introHeading: 'Sistem Kisi Jendela Baja Ringan Modern untuk Sirkulasi Udara & Cahaya Alami',
    introDescription:
      'Solusi kisi-kisi jendela inovatif berbahan baja lapis paduan aluminium-seng Zinium® G550 berstandar SNI. Dirancang secara presisi untuk mengoptimalkan ventilasi silang alami, mencegah tampias air hujan, dan menyempurnakan estetika fasad arsitektur kontemporer.',
    sideImage: '/images/products/louvre/louvre-standing-clean.png',
    technicalBannerBg: '/images/products/louvre/Group-48096510-1-scaled.png',
    technicalBannerText:
      'Digunakan untuk penyaringan sederhana pada bangunan serta menambah nilai estetika.',
    technicalDrawingImage: '/images/products/louvre/Group-48096536.png',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/FpJ1VMfHloM',
    model3dUrl: '/images/products/louvre/Louvre.glb',
    prefooterImage: '/assets/img/prefoot.png'
  }

  const showcaseItems: LouvreShowcaseItem[] = [
    {
      id: 'air-circulation',
      badge: 'Sirkulasi Alami Optimal',
      title: 'Mendukung Sirkulasi Udara yang Baik',
      description:
        'Dirancang dengan kisi-kisi bersudut aerodinamis presisi yang memaksimalkan aliran udara silang secara konstan, menjaga ruangan tetap sejuk, segar, dan menekan konsumsi listrik pendingin udara.',
      image: '/images/products/louvre/louvre-feature-panel-clean.png',
      imageAlt: 'Sirkulasi Udara Optimal Louvre KENCANA'
    },
    {
      id: 'rain-protection',
      badge: 'Proteksi Cuaca Tropis',
      title: 'Meminimalkan Tampias Air Hujan',
      description:
        'Geometri bilah kisi dirancang khusus untuk membelokkan dan menahan percikan air hujan agar tidak masuk ke interior ruangan sekalipun saat diterpa angin kencang.',
      image: '/images/products/louvre/louvre-feature-multi-clean.png',
      imageAlt: 'Meminimalkan Tampias Air Hujan Louvre KENCANA'
    },
    {
      id: 'custom-dimension',
      badge: 'Fleksibilitas Arsitektur',
      title: 'Bisa Custom Sesuai Ukuran',
      description:
        'Sistem fabrikasi modular presisi memungkinkan penyesuaian dimensi lebar, tinggi, serta jumlah kolom sesuai kebutuhan bukaan arsitektural proyek bangunan Anda.',
      image: '/images/products/louvre/louvre-feature-closeup-clean.png',
      imageAlt: 'Custom Ukuran Louvre KENCANA'
    }
  ]

  const navSections: LouvreNavSection[] = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesori', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  // Pure HTML/Vue data transformed from raster spek-louvre.png
  const keyMetrics: LouvreMetric[] = [
    {
      label: 'Lebar Max / Kolom',
      value: '1,5 M',
      unit: 'M',
      sublabel: 'Lebar maksimum per kolom'
    },
    {
      label: 'Tinggi Max / Kolom',
      value: '2,5 M',
      unit: 'M',
      sublabel: 'Tinggi maksimum per kolom'
    },
    {
      label: 'Panjang',
      value: 'Custom',
      unit: '',
      sublabel: 'Disesuaikan dengan pesanan'
    },
    {
      label: 'Ketebalan',
      value: '0.35 – 0.60 mm',
      unit: 'mm',
      sublabel: 'Ketebalan profil baja ringan'
    }
  ]

  // Pure HTML/Vue data transformed from raster Group-48096474.png
  const materialSpecs: LouvreMaterialSpec[] = [
    {
      label: 'Material',
      value: 'Zinium® G550',
      description: 'Baja lapis paduan aluminium-seng mutu tinggi 550 MPa kokoh & presisi.',
      tag: 'Baja Mutu Tinggi'
    },
    {
      label: 'SNI Material',
      value: '4096:2007',
      description: 'Bersertifikat Standar Nasional Indonesia untuk lembaran baja lapis aluminium-seng.',
      tag: 'SNI Resmi'
    },
    {
      label: 'Lapisan Pelindung',
      value: 'Zinc – Aluminium',
      description: 'Perlindungan ganda ekstra terhadap oksidasi karat dan paparan cuaca tropis ekstrem.',
      tag: 'Anti Karat'
    }
  ]

  // 5 Authentic Louvre Color Swatches matching official site
  const colorSwatches: LouvreColorSwatch[] = [
    {
      id: 'swatch-1',
      name: 'Titanium',
      bgPattern: '/images/products/louvre/Group-48096289-4.png',
      maskImage: '/images/products/louvre/Mask-group-5-300x216.png',
      description: 'Finishing abu-abu titanium gelap bertekstur brushed metal'
    },
    {
      id: 'swatch-2',
      name: 'Netral',
      bgPattern: '/images/products/louvre/Group-48096290-2.png',
      maskImage: '/images/products/louvre/Mask-group-1-5-300x216.png',
      description: 'Finishing perak metalik alami Zinium® yang bersih & modern'
    },
    {
      id: 'swatch-3',
      name: 'White',
      bgPattern: '/images/products/louvre/Group-48096291-1.png',
      maskImage: '/images/products/louvre/Mask-group-2-1-300x216.png',
      description: 'Finishing putih arsitektural yang elegan dan terang'
    },
    {
      id: 'swatch-4',
      name: 'Mintsea Green',
      bgPattern: '/images/products/louvre/Group-48096292-2.png',
      maskImage: '/images/products/louvre/Mask-group-2-3-300x216.png',
      description: 'Finishing hijau mint segar bernuansa asri dan modern'
    },
    {
      id: 'swatch-5',
      name: 'Coral Blue',
      bgPattern: '/images/products/louvre/Group-48096293-1.png',
      maskImage: '/images/products/louvre/Mask-group-3-2-300x216.png',
      description: 'Finishing biru coral bernuansa sejuk dan berkarakter'
    }
  ]

  // Now correctly defined: calls the top-level function
  const features: LouvreFeatureItem[] = useLouvreFeatures()

  activeColor.value = colorSwatches[1]

  return {
    productData,
    navSections,
    keyMetrics,
    materialSpecs,
    colorSwatches,
    features,
    showcaseItems,
    isTechnicalDrawingOpen,
    activeNavSection,
    hoveredColor,
    activeColor,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    setHoveredColor,
    setActiveColor
  }
}