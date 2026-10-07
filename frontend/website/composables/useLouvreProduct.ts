import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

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

export const useLouvreProduct = () => {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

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

  const productData = computed(() => ({
    title: 'Louvre',
    category: isEn.value ? 'Decorative' : 'Dekoratif',
    parentCategory: isEn.value ? 'Decorative' : 'Dekoratif',
    heroBgImage: '/images/products/louvre/Group-48096522-2-1-scaled.png',
    introBadge: 'KENCANA Architectural Louvre Series',
    introHeading: isEn.value
      ? 'Modern Lightweight Steel Window Grille System for Natural Airflow & Light'
      : 'Sistem Kisi Jendela Baja Ringan Modern untuk Sirkulasi Udara & Cahaya Alami',
    introDescription: isEn.value
      ? 'Presents a lightweight steel louver system that helps optimize air circulation and natural lighting to create a more comfortable space. Its functional design blends building durability and aesthetics.'
      : 'Menghadirkan sistem jalusi berbahan baja ringan yang membantu mengoptimalkan sirkulasi udara dan pencahayaan alami untuk menciptakan ruang yang lebih nyaman. Desain fungsionalnya memadukan ketahanan dan estetika bangunan.',
    sideImage: '/images/products/louvre/louvre-standing-clean.png',
    technicalBannerBg: '/images/products/louvre/Group-48096510-1-scaled.png',
    technicalBannerText: isEn.value
      ? 'Used for simple filtration in buildings while enhancing aesthetic value.'
      : 'Digunakan untuk penyaringan sederhana pada bangunan serta menambah nilai estetika.',
    technicalDrawingImage: '/images/products/louvre/Group-48096536.png',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/FpJ1VMfHloM',
    model3dUrl: '/images/products/louvre/Louvre.glb',
    prefooterImage: '/assets/img/prefoot.png'
  }))

  const showcaseItems = computed<LouvreShowcaseItem[]>(() => [
    {
      id: 'air-circulation',
      title: isEn.value ? 'Optimal Air Circulation' : 'Sirkulasi udara lebih optimal',
      image: '/images/products/louvre/louvre-feature-panel-clean.png',
      imageAlt: isEn.value ? 'Optimal Air Circulation Louvre KENCANA' : 'Sirkulasi udara lebih optimal Louvre KENCANA'
    },
    {
      id: 'rain-protection',
      title: isEn.value ? 'Save Electricity & Energy' : 'Hemat listrik & energi',
      image: '/images/products/louvre/louvre-feature-multi-clean.png',
      imageAlt: isEn.value ? 'Save Electricity & Energy Louvre KENCANA' : 'Hemat listrik & energi Louvre KENCANA'
    },
    {
      id: 'custom-dimension',
      title: isEn.value ? 'Minimal Maintenance' : 'Minim perawatan',
      image: '/images/products/louvre/louvre-feature-closeup-clean.png',
      imageAlt: isEn.value ? 'Minimal Maintenance Louvre KENCANA' : 'Minim perawatan Louvre KENCANA'
    }
  ])

  const navSections = computed<LouvreNavSection[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur', label: isEn.value ? 'Features & Benefits' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesori', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const keyMetrics = computed<LouvreMetric[]>(() => [
    { label: isEn.value ? 'Width' : 'Lebar', value: '150 cm' },
    { label: isEn.value ? 'Height' : 'Tinggi', value: '250 cm' },
    { label: isEn.value ? 'Dimension' : 'Dimensi', value: 'Custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
  ])

  const materialSpecs = computed<LouvreMaterialSpec[]>(() => [
    { label: isEn.value ? 'Product Name' : 'Nama Produk', value: 'Louvre' },
    { label: isEn.value ? 'Width' : 'Lebar', value: '150 cm' },
    { label: isEn.value ? 'Height' : 'Tinggi', value: '250 cm' },
    { label: isEn.value ? 'Dimension' : 'Dimensi', value: 'Custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
  ])

  const colorSwatches = computed<LouvreColorSwatch[]>(() => [
    {
      id: 'swatch-1',
      name: 'Titanium',
      bgPattern: '/images/products/louvre/Group-48096289-4.png',
      maskImage: '/images/products/louvre/Mask-group-5-300x216.png',
      description: isEn.value ? 'Dark brushed metal titanium grey finish' : 'Finishing abu-abu titanium gelap bertekstur brushed metal'
    },
    {
      id: 'swatch-2',
      name: isEn.value ? 'Neutral' : 'Netral',
      bgPattern: '/images/products/louvre/Group-48096290-2.png',
      maskImage: '/images/products/louvre/Mask-group-1-5-300x216.png',
      description: isEn.value ? 'Clean & modern natural metallic Zinium silver finish' : 'Finishing perak metalik alami Zinium yang bersih & modern'
    },
    {
      id: 'swatch-3',
      name: 'White',
      bgPattern: '/images/products/louvre/Group-48096291-1.png',
      maskImage: '/images/products/louvre/Mask-group-2-1-300x216.png',
      description: isEn.value ? 'Bright and elegant architectural white finish' : 'Finishing putih arsitektural yang elegan dan terang'
    },
    {
      id: 'swatch-4',
      name: 'Mintsea Green',
      bgPattern: '/images/products/louvre/Group-48096292-2.png',
      maskImage: '/images/products/louvre/Mask-group-2-3-300x216.png',
      description: isEn.value ? 'Fresh mint green finish with natural modern tones' : 'Finishing hijau mint segar bernuansa asri dan modern'
    },
    {
      id: 'swatch-5',
      name: 'Coral Blue',
      bgPattern: '/images/products/louvre/Group-48096293-1.png',
      maskImage: '/images/products/louvre/Mask-group-3-2-300x216.png',
      description: isEn.value ? 'Cool, distinctive coral blue finish' : 'Finishing biru coral bernuansa sejuk dan berkarakter'
    }
  ])

  const features = computed<LouvreFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Faster & easier installation' : 'Pemasangan lebih praktis & cepat',
      description: isEn.value ? 'Panel modular structure for rapid assembly' : 'Berbentuk panel yang mudah untuk pemasangan',
      iconName: 'wrench'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Cost-efficient installation' : 'Biaya pemasangan lebih efisien',
      description: isEn.value ? 'Faster assembly due to minimal accessories' : 'Pemasangan lebih cepat karena minim aksesoris',
      iconName: 'coins'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Custom size upon request' : 'Ukuran sesuai permintaan',
      description: isEn.value ? 'Custom-tailored to building opening dimensions' : 'Custom sesuai dimensi bukaan bangunan',
      iconName: 'ruler'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Minimalist & aesthetic design' : 'Desain minimalis dan estetik',
      description: isEn.value ? 'Enhances exterior facade and interior appeal' : 'Meningkatkan nilai tampilan fasad eksterior dan interior',
      iconName: 'sparkles'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Minimizes rain splash intrusion' : 'Desain meminimalkan tampias air hujan',
      description: isEn.value ? 'Precision-angled louver blades deflect rainfall' : 'Bilah kisi bersudut presisi menahan cipratan hujan masuk',
      iconName: 'umbrella'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Engineered for optimal natural airflow' : 'Dirancang untuk memperoleh sistem sirkulasi udara yang baik',
      description: isEn.value ? 'Promotes continuous cross-ventilation and natural lighting' : 'Mendukung sirkulasi udara alami dan pencahayaan optimal',
      iconName: 'wind'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'No painting required' : 'Tidak perlu dicat',
      description: isEn.value ? 'Durable factory coating resistant to peeling' : 'Lapisan warna pabrik tahan lama dan tidak mudah terkelupas',
      iconName: 'palette'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'Rust resistant' : 'Tahan Karat',
      description: isEn.value ? 'Premium anti-corrosion materials' : 'Memakai bahan yang berkualitas anti korosi',
      iconName: 'shield-check'
    },
    {
      id: 'feat-9',
      title: isEn.value ? 'Certified quality materials' : 'Bahan yang berkualitas',
      description: isEn.value ? 'Crafted from SNI-certified Zinium G550 steel' : 'Dibuat dari baja ringan Zinium G550 bersertifikat SNI',
      iconName: 'award'
    }
  ])

  if (!activeColor.value && colorSwatches.value.length > 1) {
    activeColor.value = colorSwatches.value[1]
  }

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