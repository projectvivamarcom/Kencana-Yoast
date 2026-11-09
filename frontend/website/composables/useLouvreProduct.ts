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
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt: string
  fit?: string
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
    introHeading: isEn.value
      ? 'Free the Airflow in Every Room'
      : 'Bebaskan Aliran Udara di Setiap Ruang',
    introDescription: isEn.value
      ? 'KENCANA Louvre is presented as lightweight steel grilles designed to optimize air circulation and temperature.'
      : 'Louvre KENCANA hadir sebagai kisi-kisi berbahan baja ringan yang dirancang untuk mengatur sirkulasi udara dan suhu menjadi optimal.',
    sideImage: '/images/products/louvre/louvre-standing-clean.png',
    technicalBannerBg: '/images/products/louvre/Group-48096510-1-scaled.png',
    technicalBannerText: isEn.value
      ? 'Strengthen building character with modern and functional KENCANA Louvre.'
      : 'Perkuat karakter bangunan dengan Louvre KENCANA yang modern dan fungsional.',
    technicalBannerHighlight: '',
    technicalDrawingImage: '/images/products/louvre/Group-48096536.png',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/FpJ1VMfHloM',
    model3dUrl: '/images/products/louvre/Louvre.glb',
    prefooterImage: '/assets/img/prefoot.png'
  }))

  const showcaseItems = computed<LouvreShowcaseItem[]>(() => [
    {
      id: 'air-circulation',
      title: isEn.value ? 'Optimal Air Circulation' : 'Sirkulasi udara lebih optimal',
      image: '/images/products/louvre/louvre-showcase-card1-panel.webp',
      imageAlt: isEn.value ? 'Optimal Air Circulation Louvre KENCANA' : 'Sirkulasi udara lebih optimal Louvre KENCANA'
    },
    {
      id: 'custom-dimension',
      title: isEn.value ? 'Custom Sizes to Fit Needs' : 'Custom ukuran sesuai kebutuhan',
      image: '/images/products/louvre/louvre-showcase-card2-multi.webp',
      imageAlt: isEn.value ? 'Custom Sizes to Fit Needs Louvre KENCANA' : 'Custom ukuran sesuai kebutuhan Louvre KENCANA'
    },
    {
      id: 'rain-protection',
      title: isEn.value ? 'Minimizes Rain Splash' : 'Meminimalkan tampias air hujan',
      image: '/images/products/louvre/louvre-showcase-card3-closeup.webp',
      imageAlt: isEn.value ? 'Minimizes Rain Splash Louvre KENCANA' : 'Meminimalkan tampias air hujan Louvre KENCANA',
      fit: 'cover'
    }
  ])

  const navSections = computed<LouvreNavSection[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur', label: isEn.value ? 'Features & Benefits' : 'Fitur & Keunggulan' },
    { id: 'Aksesori', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const keyMetrics = computed<LouvreMetric[]>(() => [
    { label: isEn.value ? 'Blade Length' : 'Panjang Blade', value: '1500 mm' },
    { label: isEn.value ? 'Blade Width' : 'Lebar Blade', value: '100 mm' },
    { label: isEn.value ? 'Blade Height' : 'Tinggi Blade', value: '160 mm' },
    { label: isEn.value ? 'Size' : 'Ukuran', value: 'Custom' },
  ])

  const materialSpecs = computed<LouvreMaterialSpec[]>(() => [
    {
      label: isEn.value ? 'Standard Product Sizes' : 'Tipe Ukuran Standar',
      value: '1200×1000 | 600×800 | 1000×800 mm'
    },
    {
      label: isEn.value ? 'Material' : 'Material',
      value: 'Baja Ringan Zinium® G550'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan Pelindung',
      value: 'Aluminium-Zinc'
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Bahan',
      value: '4096:2007'
    }
  ])

  const colorSwatches = computed<LouvreColorSwatch[]>(() => [
    {
      id: 'swatch-1',
      name: 'Titanium',
      bgPattern: '/images/products/louvre/Group-48096289-4.png',
      maskImage: '/images/products/louvre/Mask-group-5-300x216.png',
      description: isEn.value ? 'Modern metallic titanium grey finish' : 'Finishing abu-abu titanium metalik modern'
    },
    {
      id: 'swatch-2',
      name: 'Off White',
      bgPattern: '/images/products/louvre/Group-48096291-1.png',
      maskImage: '/images/products/louvre/Mask-group-2-1-300x216.png',
      description: isEn.value ? 'Clean, bright architectural off-white finish' : 'Finishing putih off-white bersih dan elegan'
    },
    {
      id: 'swatch-3',
      name: 'Netral',
      bgPattern: '/images/products/louvre/Group-48096290-2.png',
      maskImage: '/images/products/louvre/Mask-group-1-5-300x216.png',
      description: isEn.value ? 'Natural Zinium aluminium-zinc metallic silver finish' : 'Finishing perak metalik alami Zinium aluminium-zinc'
    },
    {
      id: 'swatch-4',
      name: 'Coral Blue',
      bgPattern: '/images/products/louvre/Group-48096293-1.png',
      maskImage: '/images/products/louvre/Mask-group-3-2-300x216.png',
      description: isEn.value ? 'Distinctive architectural coral blue finish' : 'Finishing biru coral arsitektural yang sejuk dan tegas'
    },
    {
      id: 'swatch-5',
      name: 'Mintsea Green',
      bgPattern: '/images/products/louvre/Group-48096292-2.png',
      maskImage: '/images/products/louvre/Mask-group-2-3-300x216.png',
      description: isEn.value ? 'Fresh mintsea green finish with vibrant modern tone' : 'Finishing hijau mintsea segar bernuansa asri dan modern'
    },
    {
      id: 'swatch-6',
      name: 'Cape Charcoal',
      bgPattern: '/images/products/louvre/swatch-cape-charcoal.png',
      maskImage: '/images/products/louvre/Mask-group-cape-charcoal-300x216.png',
      description: isEn.value ? 'Deep premium cape charcoal dark slate finish' : 'Finishing abu-abu gelap arang cape charcoal premium'
    },
    {
      id: 'swatch-7',
      name: 'Heritage Red',
      bgPattern: '/images/products/louvre/swatch-heritage-red.png',
      maskImage: '/images/products/louvre/Mask-group-heritage-red-300x216.png',
      description: isEn.value ? 'Classic rich architectural heritage red finish' : 'Finishing merah klasik heritage red yang mewah dan berani'
    },
    {
      id: 'swatch-8',
      name: 'Tobac Brown',
      bgPattern: '/images/products/louvre/swatch-tobac-brown.png',
      maskImage: '/images/products/louvre/Mask-group-tobac-brown-300x216.png',
      description: isEn.value ? 'Warm earthy tobacco brown architectural finish' : 'Finishing cokelat tembakau hangat bernuansa natural dan elegan'
    },
    {
      id: 'swatch-9',
      name: 'Night Sky',
      bgPattern: '/images/products/louvre/swatch-night-sky.png',
      maskImage: '/images/products/louvre/Mask-group-night-sky-300x216.png',
      description: isEn.value ? 'Intense midnight black finish' : 'Finishing hitam pekat bernuansa malam yang elegan dan maskulin'
    }
  ])

  const features = computed<LouvreFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Practical & Fast Installation' : 'Pemasangan Praktis & Cepat',
      description: isEn.value
        ? 'Precision profile supports faster and more efficient installation.'
        : 'Profil yang presisi mendukung pemasangan lebih cepat dan efisien.',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Prevents Rain Splash' : 'Cegah Tampias Hujan',
      description: isEn.value
        ? 'Blade design helps minimize rainwater entry.'
        : 'Desain bilah membantu mengurangi masuknya air hujan.',
      iconName: 'leaking 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'With Aluminium-Zinc protective coating.'
        : 'Dengan Lapisan Aluminium-Zinc.',
      iconName: 'shield (6) 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Custom Size' : 'Ukuran Custom',
      description: isEn.value
        ? 'Dimensions can be customized according to building opening requirements.'
        : 'Dimensi dapat disesuaikan dengan kebutuhan bukaan bangunan.',
      iconName: 'width 1.png'
    }
  ])

  if (!activeColor.value && colorSwatches.value.length > 0) {
    activeColor.value = colorSwatches.value.find(s => s.id === 'swatch-4') || colorSwatches.value[0]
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
