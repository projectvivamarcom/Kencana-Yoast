import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { ref } from 'vue'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem,
  RoofingShowcaseItem
} from '~/types/roofing'

export const useKr3Product = () => {
  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')
  const selectedColor = ref<ColorSwatchItem | null>(null)

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const selectColor = (swatch: ColorSwatchItem) => {
    selectedColor.value = swatch
  }

  const navSections: NavSectionItem[] = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Tinggi Gelombang', value: '30 mm' },
    { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G550',
      sublabel: 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: 'Panjang Max',
      value: '14 Meter',
      sublabel: '*>14 M dapat menggunakan ROS'
    },
    {
      label: 'Sudut Kemiringan',
      value: '5° Maksimal 60°'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: '',
      sublabel: '*Produk ini dapat dipesan dengan laminasi (alumunium foil) / dengan lapisan pasir',
      sublabelClass: 'mt-2 text-slate-600 text-xs font-normal'
    }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Kapasitas Debit Limpasan Air Ekstra Besar',
      image: '/assets/roofing-walling/atap/kr3-card-tampungan-clean.png',
      imageAlt: 'Atap KR3 760 Kencana'
    },
    {
      id: 'showcase-2',
      title: 'Sambungan Overlap Rapat & Anti-Bocor',
      image: '/assets/roofing-walling/atap/kr3-card-sambungan-clean.png',
      imageAlt: 'Sistem Overlap KR3 760 Kencana'
    },
    {
      id: 'showcase-3',
      title: 'Kekakuan Struktur & Momen Inersia Tinggi',
      image: '/assets/roofing-walling/atap/kr3-card-dayaalir-clean.png',
      imageAlt: 'Kekakuan Struktur KR3 760 Kencana'
    }
  ]

  // Features matching live website graphic (Group-48096691-1-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Sesuai untuk bentangan lebar',
      description: 'Sesuai untuk bangunan dengan bentangan lebar dan landai (sudut kecil)',
      iconName: 'Warehouse'
    },
    {
      id: 'feat-2',
      title: 'Sistem tumpangan',
      description: 'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      iconName: 'Layers'
    },
    {
      id: 'feat-3',
      title: 'Pengikat tersembunyi',
      description: 'Sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan',
      iconName: 'EyeOff'
    },
    {
      id: 'feat-4',
      title: 'Pemasangan Cepat',
      description: 'Pemasangan cepat dengan hasil akhir rapi dan sejajar',
      iconName: 'Wrench'
    },
    {
      id: 'feat-5',
      title: 'Tahan bocor',
      description: 'Memberikan ketahanan tinggi terhadap kebocoran',
      iconName: 'Umbrella'
    },
    {
      id: 'feat-6',
      title: 'Menahan beban angin yang cukup kuat',
      description: 'Dirancang kokoh menahan terpaan dan beban angin yang cukup kuat',
      iconName: 'Wind'
    },
    {
      id: 'feat-7',
      title: 'Tahan Karat',
      description: 'Memakai bahan yang berkualitas',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-8',
      title: 'Fasilitas Roll On Site (ROS)',
      description: '> 14 M dapat menggunakan ROS',
      iconName: 'Truck'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KR3 760',
      code: 'KR-3-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '30 mm (Deep Rib)',
      aplikasi:
        'Bangunan industri bentang lebar, gudang logistik, pabrik dengan debit curah hujan tinggi, dan kanopi komersial sudut landai.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description:
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording rangka atap tanpa rembesan.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    },
    {
      name: 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description:
        'Peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu gudang/pabrik serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan jarak gording diperhitungkan secara akurat sesuai ketebalan BMT dan bentang bidang atap KR-3.',
    'Pasang lembaran pertama tegak lurus dengan garis tirisan dan kunci baut SDS pada puncak rusuk gelombang.',
    'Cek alur kapiler sambungan overlap agar tidak terjepit atau melintir saat sekrup dikencangkan.',
    'Pasang sekrup jahit waferhead di antara bentang gording untuk memastikan sambungan tumpangan terkunci rapat.'
  ]

  const productData = {
    title: 'KR3 760',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-kr3.webp',
    introBadge: 'KENCANA Deep Rib Series',
    introHeading: 'Tinggi Gelombang 30 mm dengan Kapasitas Debit Air Sangat Besar & Rusuk Penguat Tengah',
    introDescription:
      'Memiliki tinggi gelombang 30 mm dengan 3 rusuk utama membuat KR-3 memiliki daya tampung air limpasan yang sangat lega. Dilengkapi profil garis penguat pada bagian tengah bidang bawah gelombang sehingga struktur atap jauh lebih kaku dan tahan lendut. Alur pengaman pada bagian overlapping mencegah kebocoran air secara optimal.',
    sideImage: '/assets/roofing-walling/atap/kr3.png',
    technicalBannerBg: '/assets/roofing-walling/atap/kr3-760-banner.webp',
    technicalBannerText:
      'Memiliki profil garis pada bagian tengah sehingga membuat profil atap ini lebih kuat dan aman dari limpasan debit air hujan deras.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-KR3-760.png',
    model3dUrl: '/assets/roofing-walling/atap/kr3.png',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  }

  return {
    productData,
    navSections,
    colorSwatches,
    keyMetrics,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
