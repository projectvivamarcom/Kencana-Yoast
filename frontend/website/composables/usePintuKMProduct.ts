import { ref } from 'vue'
import type {
  DoorModel,
  PintuColorSwatchItem,
  PintuProjectCard,
  PintuCategoryItem,
  PintuShowcaseItem,
  PintuAccessoryItem
} from '~/types/pintu'

const isTechnicalDrawingOpen = ref(false)
const activeNavSection = ref('Spesifikasi')
const selectedModelId = ref('frosta')
const activeSwatchId = ref<string | null>(null)

export function usePintuKMProduct() {
  const openTechnicalDrawing = (modelId?: string) => {
    if (modelId) selectedModelId.value = modelId
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const selectModel = (modelId: string) => {
    selectedModelId.value = modelId
  }

  const filterCategories: PintuCategoryItem[] = [
    { id: 'all', label: 'Semua Model' },
    { id: 'glass', label: 'Panel Kaca Buram' },
    { id: 'louver', label: 'Ventilasi & Louver' },
    { id: 'solid', label: 'Solid Minimalis' }
  ]

  const navSections = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' }
  ]

  const keyMetrics = [
    { label: 'Ketahanan Air', value: '100% Waterproof' },
    { label: 'Tebal Daun Pintu', value: '0.40 - 0.45 mm' },
    { label: 'Tebal Kusen Pintu', value: '0.60 - 0.70 mm' },
    { label: 'Standar Mutu SNI', value: 'SNI 4096:2007' }
  ]

  const productData = {
    title: 'Pintu Kamar Mandi',
    parentCategory: 'Pintu',
    category: 'Dekoratif',
    tagline:
      'Pintu Kamar Mandi KENCANA hadir sebagai solusi inovatif berbahan baja ringan yang kuat, tahan lama, dan cocok untuk area lembap.',
    secondaryTagline:
      'Memiliki daya tahan luar biasa terhadap kelembaban, karat, serta bebas dari rayap dan pelapukan',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    technicalBannerBg: '/assets/pintu/km-classic/Group-48096581-1-scaled.jpg',
    technicalBannerText: 'PINTU BAJA RINGAN MINIMALIS DENGAN KETAHANAN AIR MAKSIMAL',
    technicalDrawingImage: '/assets/pintu/spekpintukm.png',
    illustrationImage:
      '/assets/pintu/km-classic/Pintu-kamar-mandi-horizontal-kaca-samping-bukaan-kanan-coklat-ranayapu-3-5.png',
    featuresBanner: '/assets/pintu/km-classic/Group-48096501-1-scaled.png',
    typesBanner: '/assets/pintu/km-classic/Group-48096583-1-scaled.png',
    accessoriesImage: '/assets/pintu/km-classic/Group-48096474.png',
    installationVideoId: 'FpJ1VMfHloM',
    installationVideoUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM',
    navSections
  }

  const doorModels: DoorModel[] = [
    {
      id: 'velva',
      name: 'Velva',
      image: '/assets/pintu/km-classic/KM-Velva.webp',
      description: 'Desain modern dengan panel buram atas, menjaga privasi maksimal sekaligus meneruskan bias cahaya.',
      tag: 'Best Privacy',
      category: 'glass',
      categoryLabel: 'Panel Kaca Buram',
      specs: [
        'Material: Zinium® Tahan Lembap G550',
        'Fitur: Panel Kaca Buram Tempered',
        '100% Anti Karat & Lapuk'
      ]
    },
    {
      id: 'serra',
      name: 'Serra',
      image: '/assets/pintu/km-classic/KM-Serra.webp',
      description: 'Pintu kamar mandi bermotif kisi horizontal dengan celah ventilasi sirkulasi udara optimal.',
      tag: 'Ventilated',
      category: 'louver',
      categoryLabel: 'Ventilasi & Louver',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Fitur: Celah Sirkulasi Udara Segar',
        'Mencegah Bau & Lembap Berlebih'
      ]
    },
    {
      id: 'fuerte',
      name: 'Fuerte',
      image: '/assets/pintu/km-classic/KM-Fuerte.webp',
      description: 'Model solid minimalis dengan ketahanan maksimal terhadap cipratan air konstan setiap hari.',
      tag: 'Waterproof',
      category: 'solid',
      categoryLabel: 'Solid Minimalis',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Struktur: Daun Pintu Solid Kedap',
        'Tahan Paparan Air Sabun'
      ]
    },
    {
      id: 'fuerte-2',
      name: 'Fuerte 2',
      image: '/assets/pintu/km-classic/KM-Fuerte-2.webp',
      description: 'Varian Fuerte dengan aksen lis kontemporer untuk kamar mandi hotel, vila, dan residensial modern.',
      tag: 'Modern Line',
      category: 'solid',
      categoryLabel: 'Solid Minimalis',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Desain: Lis Aksen Minimalis Halus',
        'Stabilitas Dimensi Presisi'
      ]
    },
    {
      id: 'frosta',
      name: 'Frosta',
      image: '/assets/pintu/km-classic/KM-Frosta.webp',
      description: 'Dilengkapi kaca buram estetis yang meneruskan pencahayaan alami tanpa silau dan tetap privat.',
      tag: 'Recommended',
      category: 'glass',
      categoryLabel: 'Panel Kaca Buram',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Fitur: Kaca Buram Natural Transparan',
        'Hemat Energi Penerangan Siang'
      ]
    },
    {
      id: 'brisa',
      name: 'Brisa',
      image: '/assets/pintu/km-classic/KM-Brisa.webp',
      description: 'Pintu kamar mandi dengan louver sirkulasi bawah agar ruang selalu sejuk, segar, dan bebas jamur.',
      tag: 'Fresh Air',
      category: 'louver',
      categoryLabel: 'Ventilasi & Louver',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Fitur: Louver Airflow Bawah Khusus',
        'Anti Pengap & Cepat Kering'
      ]
    }
  ]

  const colorSwatches: PintuColorSwatchItem[] = [
    {
      id: 'coklat-ranayapu',
      name: 'Coklat Ranayapu',
      icon: '/assets/pintu/km-classic/Group-48096289-1-1.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-3-2.png'
    },
    {
      id: 'kayu-oak-km',
      name: 'Kayu Oak KM',
      icon: '/assets/pintu/km-classic/Group-48096290-2.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-1-5-300x216.png'
    },
    {
      id: 'putih-solid',
      name: 'Putih Solid',
      icon: '/assets/pintu/km-classic/Group-48096291-1.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-1-6-300x216.png'
    }
  ]

  const introCards = [
    {
      id: 'tahan-kelembapan',
      badge: 'Tahan Kelembapan Tinggi',
      title: 'Solusi Pintu Kamar Mandi Kebal Keropos & Air',
      description:
        'Dirancang khusus untuk area basah dan lembap ekstrem. Baja lapis Zinium® G550 tidak berkarat dan tidak keropos meskipun terpapar cipratan air sabun setiap hari.',
      image: '/assets/pintu/km-classic/intro-door-tall.webp',
      imageAlt: 'Detail Struktur Pintu Kamar Mandi KENCANA'
    },
    {
      id: 'anti-rayap',
      badge: '100% Anti Rayap',
      title: 'Bebas Rayap, Lapuk & Higienis Tanpa Jamur',
      description:
        'Material metal Zinium® higienis yang tidak disukai rayap dan jamur. Sangat mudah dibersihkan dan menjaga kebersihan serta kesehatan lingkungan kamar mandi Anda seumur hidup.',
      image: '/assets/pintu/km-classic/intro-door-top.webp',
      imageAlt: 'Detail Kusen & Panel Pintu Kamar Mandi'
    },
    {
      id: 'beragam-model',
      badge: 'Beragam Model & Warna',
      title: 'Tersedia Beragam Model Minimalis & Sirkulasi Udara',
      description:
        'Pilihan varian model modern mulai dari panel kaca buram privasi hingga kisi jalusi louver untuk sirkulasi udara alami yang segar dan mencegah bau apek.',
      image: '/assets/pintu/km-classic/intro-door-handle.webp',
      imageAlt: 'Detail Handle & Ventilasi Pintu Kamar Mandi'
    }
  ]
  const introShowcaseItems = introCards

  const features = [
    {
      id: 'f1',
      icon: '/assets/icons/8.png',
      title: '100% Tahan Air & Bebas Keropos',
      description: 'Material baja lapis Zinium® G550 tahan cipratan air konstan dan kelembapan tinggi tanpa keropos.'
    },
    {
      id: 'f2',
      icon: '/assets/icons/7.png',
      title: 'Bebas Jamur & Mudah Dibersihkan',
      description: 'Permukaan higienis anti lumut dan bakteri, cukup dibersihkan dengan kain basah biasa.'
    },
    {
      id: 'f3',
      icon: '/assets/icons/9.png',
      title: 'Presisi Kunci & Sirkulasi Higienis',
      description: 'Dilengkapi opsi jalusi louver untuk ventilasi udara segar agar kamar mandi tidak pengap dan bau.'
    },
    {
      id: 'f4',
      icon: '/assets/icons/4.png',
      title: 'Tahan Kimia & Sabun Pembersih',
      description: 'Lapisan coating protektif yang tangguh terhadap percikan busa sabun dan cairan pembersih lantai.'
    }
  ]

  const accessoriesList: PintuAccessoryItem[] = [
    {
      name: 'Kusen Baja Tahan Lembap',
      subtitle: 'Kusen Area Basah',
      image: '/assets/pintu/km-classic/KM-Velva.webp',
      description: 'Kusen presisi baja Zinium® dengan segel peredam kedap air dan anti keropos seumur hidup.',
      specs: [
        { label: 'Material', value: 'Baja Zinium® G550' },
        { label: 'Ketebalan', value: '0.60 – 0.70 mm' },
        { label: 'Keunggulan', value: '100% Tahan Air & Sabun' }
      ]
    },
    {
      name: 'Handle & Lockset Thumbturn',
      subtitle: 'Pengunci Darurat',
      image: '/assets/pintu/km-classic/Group-48096474.png',
      description: 'Dilengkapi knop putar dari dalam dan celah darurat dari luar demi keamanan dan kenyamanan penghuni.',
      specs: [
        { label: 'Bahan', value: 'Stainless Steel SUS 304' },
        { label: 'Fitur', value: 'Emergency Release Slot' },
        { label: 'Standar', value: 'Anti Karat Area Lembap' }
      ]
    },
    {
      name: 'Engsel Stainless Steel SUS 304',
      subtitle: 'Anti Korosi Kimia',
      image: '/assets/pintu/km-classic/Group-48096474.png',
      description: 'Tahan paparan asam dan deterjen pembersih kamar mandi, ayunan tetap lancar tanpa karat.',
      specs: [
        { label: 'Material', value: 'Full Stainless SUS 304' },
        { label: 'Karakteristik', value: 'Kebal Korosi Air Sabun' },
        { label: 'Beban', value: 'Hingga 50 kg' }
      ]
    },
    {
      name: 'Jalusi Louver Airflow',
      subtitle: 'Ventilasi Segar',
      image: '/assets/pintu/km-classic/KM-Serra.webp',
      description: 'Bilah kisi ventilasi aerodinamis yang mengalirkan udara segar tanpa mengorbankan privasi.',
      specs: [
        { label: 'Bahan', value: 'Baja Lapis Zinium®' },
        { label: 'Fungsi', value: 'Anti Bau & Lembap' },
        { label: 'Perawatan', value: 'Mudah Dibersihkan' }
      ]
    }
  ]

  const installationSteps = [
    'Ukur kesikuan dinding kamar mandi dan pastikan kemiringan lantai pas',
    'Pasang kusen baja anti karat KENCANA® dengan seal peredam air',
    'Pasang engsel stainless steel SUS 304 pada kusen dan daun pintu',
    'Pasang daun pintu, handle thumbturn darurat, dan tes kelancaran sirkulasi'
  ]

  return {
    filterCategories,
    navSections,
    keyMetrics,
    productData,
    doorModels,
    colorSwatches,
    introCards,
    introShowcaseItems,
    features,
    accessoriesList,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedModelId,
    activeSwatchId,
    selectModel,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}
