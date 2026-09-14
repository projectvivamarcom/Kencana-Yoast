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
const selectedModelId = ref('calisto')
const activeSwatchId = ref<string | null>(null)

export function usePintuRuanganProduct() {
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
    { id: 'classic', label: 'Motif Kayu Solid' },
    { id: 'modern', label: 'Minimalis Kontemporer' }
  ]

  const navSections = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' }
  ]

  const keyMetrics = [
    { label: 'Tebal Daun Pintu', value: '0.40 - 0.45 mm' },
    { label: 'Tebal Kusen Pintu', value: '0.60 - 0.70 mm' },
    { label: 'Material Dasar', value: 'Baja Zinium® G550' },
    { label: 'Standar Mutu SNI', value: 'SNI 4096:2007' }
  ]

  const productData = {
    title: 'Pintu Ruangan',
    parentCategory: 'Pintu',
    category: 'Dekoratif',
    tagline:
      'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan, kuat dan cocok untuk berbagai desain bangunan.',
    secondaryTagline:
      'Memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    technicalBannerBg: '/assets/pintu/ruangan-classic/Group-48096569-1-scaled.jpg',
    technicalBannerText: 'FINISHING BERKUALITAS DENGAN MATERIAL TERBAIK',
    technicalDrawingImage: '/assets/pintu/spekpinturk.png',
    illustrationImage: '/assets/pintu/ruangan-classic/DSC8464-copy-5-1.png',
    featuresBanner: '/assets/pintu/ruangan-classic/fitur-keunggulan-detil-pintu-ruangan-17-scaled.png',
    typesBanner: '/assets/pintu/ruangan-classic/Group-48096571-1-scaled.png',
    accessoriesImage: '/assets/pintu/ruangan-classic/Group-48096474.png',
    installationVideoId: 'FpJ1VMfHloM',
    installationVideoUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM',
    navSections
  }

  const doorModels: DoorModel[] = [
    {
      id: 'sentinel',
      name: 'Sentinel',
      image: '/assets/pintu/ruangan-classic/R-Sentinel.webp',
      description: 'Aksen garis vertikal tegas modern dengan keteguhan profil baja ringan presisi.',
      tag: 'Best Design',
      category: 'modern',
      categoryLabel: 'Minimalis Kontemporer',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Finishing: Serat Kayu Tahan Gores',
        '100% Bebas Rayap & Karat'
      ]
    },
    {
      id: 'fuerte',
      name: 'Fuerte',
      image: '/assets/pintu/ruangan-classic/R-Fuerte.webp',
      description: 'Desain minimalis solid berbobot kokoh, pilihan sempurna untuk kamar tidur dan ruang privasi.',
      tag: 'Heavy Duty',
      category: 'classic',
      categoryLabel: 'Motif Kayu Solid',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Finishing: Tekstur Kayu Premium',
        'Peredam Suara Lebih Kedap'
      ]
    },
    {
      id: 'esencia',
      name: 'Esencia',
      image: '/assets/pintu/ruangan-classic/R-Esencia.webp',
      description: 'Sentuhan estetik kontemporer dengan lekukan aksen artistik yang halus dan berkelas.',
      tag: 'Contemporary',
      category: 'modern',
      categoryLabel: 'Minimalis Kontemporer',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Finishing: Serat Kayu Natural',
        'Struktur Presisi Anti Muai'
      ]
    },
    {
      id: 'cova',
      name: 'Cova',
      image: '/assets/pintu/ruangan-classic/R-Cova.webp',
      description: 'Pintu dengan profil permukaan dinamis berpadu dengan kehangatan motif serat kayu mewah.',
      tag: 'Popular Choice',
      category: 'classic',
      categoryLabel: 'Motif Kayu Solid',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Finishing: Kayu Jati / Walnut Mewah',
        'Kekuatan Mekanis Tinggi'
      ]
    },
    {
      id: 'celeste',
      name: 'Celeste',
      image: '/assets/pintu/ruangan-classic/R-Celeste.webp',
      description: 'Tampilan bersih dan minimalis modern, menghadirkan kesan ruangan lebih terang dan lapang.',
      tag: 'Minimalist',
      category: 'modern',
      categoryLabel: 'Minimalis Kontemporer',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Finishing: Kayu Oak Natural',
        'Ringan & Tahan Lama'
      ]
    },
    {
      id: 'calisto',
      name: 'Calisto',
      image: '/assets/pintu/ruangan-classic/R-Calisto.webp',
      description: 'Model klasik modern favorit keluarga Indonesia dengan ketahanan tinggi dan estetika abadi.',
      tag: 'Recommended',
      category: 'classic',
      categoryLabel: 'Motif Kayu Solid',
      specs: [
        'Material: Zinium® Baja Ringan G550',
        'Finishing: Serat Kayu Alami Mewah',
        'Awet Tanpa Perlu Plitur'
      ]
    }
  ]

  const colorSwatches: PintuColorSwatchItem[] = [
    {
      id: 'oak',
      name: 'Kayu Oak Natural',
      icon: '/assets/pintu/ruangan-classic/Group-48096289-3.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-3-1.png'
    },
    {
      id: 'teak',
      name: 'Jati Klasik',
      icon: '/assets/pintu/ruangan-classic/Group-48096290-1-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-2-2.png'
    },
    {
      id: 'walnut',
      name: 'Walnut Mewah',
      icon: '/assets/pintu/ruangan-classic/Group-48096291-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-2-1.png'
    },
    {
      id: 'mahogany',
      name: 'Mahoni Elegan',
      icon: '/assets/pintu/ruangan-classic/Group-48096292-1-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-1-2.png'
    }
  ]

  const introCards = [
    {
      id: 'perlindungan-maksimal',
      badge: 'Perlindungan Maksimal',
      title: 'Kekuatan Baja Ringan Berpadu Estetika Kayu Alami',
      description:
        'Pintu Ruangan KENCANA® menggunakan baja lapis Zinc-Aluminium berkekuatan tarik tinggi G550 berstandar SNI 4096:2007. Pintu kokoh, presisi, kebal rayap, dan tidak akan melengkung seumur hidup.',
      image: '/assets/pintu/ruangan-classic/intro-door-tall.webp',
      imageAlt: 'Detail Struktur Pintu Ruangan KENCANA'
    },
    {
      id: 'kuat-jangka-panjang',
      badge: 'Kuat Jangka Panjang',
      title: 'Presisi Sambungan Kusen & Ketahanan Jangka Panjang',
      description:
        'Fabrikasi berstandar industri memastikan daun pintu dan kusen terpasang rapat, kedap suara, tahan benturan harian, serta ayunan buka-tutup sangat senyap.',
      image: '/assets/pintu/ruangan-classic/intro-door-top.webp',
      imageAlt: 'Detail Sambungan Kusen Pintu Ruangan'
    },
    {
      id: 'tampilan-minimalist',
      badge: 'Tampilan Minimalis & Stylish',
      title: 'Finishing Tahan Gores & Desain Minimalis Stylish',
      description:
        'Lapisan dekoratif modern menghadirkan tekstur serat kayu alami yang tahan gores dan tidak memerlukan pelitur seumur hidup, berpadu dengan aksen louver dan handle ergonomis.',
      image: '/assets/pintu/ruangan-classic/intro-door-handle.webp',
      imageAlt: 'Detail Handle dan Jalusi Pintu Ruangan'
    }
  ]
  const introShowcaseItems = introCards

  const features = [
    {
      id: 'f1',
      icon: '/assets/icons/7.png',
      title: 'Anti Rayap & Anti Karat',
      description: 'Terbuat dari baja lapis Zinc-Aluminium berstandar SNI yang kebal terhadap rayap dan karat seumur hidup.'
    },
    {
      id: 'f2',
      icon: '/assets/icons/9.png',
      title: 'Tahan Cuaca & Bebas Muai',
      description: 'Dimensi presisi tidak menyusut atau melengkung meskipun suhu ruangan berubah ekstrem.'
    },
    {
      id: 'f3',
      icon: '/assets/icons/4.png',
      title: 'Beban Ringan & Struktur Kokoh',
      description: 'Bobot optimal meringankan beban engsel dan dinding bangunan dengan kekuatan mekanis tinggi.'
    },
    {
      id: 'f4',
      icon: '/assets/icons/6.png',
      title: 'Finishing Serat Kayu Natural',
      description: 'Tampilan estetis seindah kayu asli dengan perawatan mudah tanpa perlu pengecatan ulang berkala.'
    }
  ]

  const accessoriesList: PintuAccessoryItem[] = [
    {
      name: 'Kusen Baja Ringan Presisi',
      subtitle: 'Rangka Pintu Presisi',
      image: '/assets/pintu/ruangan-classic/DSC8464-copy-5-1.png',
      description: 'Didesain khusus pas dengan daun pintu untuk peredaman optimal dan kemudahan pemasangan knock-down.',
      specs: [
        { label: 'Material', value: 'Baja Zinium® G550' },
        { label: 'Ketebalan', value: '0.60 – 0.70 mm' },
        { label: 'Sistem', value: 'Knock-Down Presisi' }
      ]
    },
    {
      name: 'Sistem Handle & Kunci Lockset',
      subtitle: 'Keamanan Tangguh',
      image: '/assets/pintu/ruangan-classic/Group-48096474.png',
      description: 'Kompatibel dengan beragam model kunci standar residensial maupun komersial berbahan stainless steel.',
      specs: [
        { label: 'Bahan', value: 'Stainless Steel SUS 304' },
        { label: 'Model', value: 'Lever Handle / Cylinder Lock' },
        { label: 'Standar', value: 'Residensial & Komersial' }
      ]
    },
    {
      name: 'Engsel Heavy-Duty Stainless Steel',
      subtitle: 'Gerakan Halus & Senyap',
      image: '/assets/pintu/ruangan-classic/Group-48096474.png',
      description: 'Menjamin ayunan buka-tutup halus dan senyap tanpa gesekan berlebih seumur hidup.',
      specs: [
        { label: 'Bahan', value: 'Stainless Steel 304' },
        { label: 'Bantalan', value: '4 Ball Bearing Heavy-Duty' },
        { label: 'Kapasitas', value: 'Beban hingga 60 kg' }
      ]
    },
    {
      name: 'Karet Peredam (Rubber Seal)',
      subtitle: 'Peredam Suara & Debu',
      image: '/assets/pintu/ruangan-classic/Group-48096474.png',
      description: 'Menutup celah kusen untuk meredam benturan suara serta transmisi debu antar ruangan.',
      specs: [
        { label: 'Material', value: 'EPDM High Elasticity' },
        { label: 'Fungsi', value: 'Meredam Suara & Debu' },
        { label: 'Karakteristik', value: 'Elastis & Awet' }
      ]
    }
  ]

  const installationSteps = [
    'Ukur dan periksa kesikuan lubang dinding (opening) dengan waterpass',
    'Rakit kusen baja knock-down KENCANA® dan pasang angkur ke dinding',
    'Pasang engsel heavy-duty stainless steel pada daun pintu dan kusen',
    'Gantung daun pintu dan pasang lockset serta rubber seal hingga kedap sempurna'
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
