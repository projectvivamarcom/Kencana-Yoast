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

export const useKr5Product = () => {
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
    { label: 'Lebar Efektif', value: '750 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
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
    }
  ]

  // 3-Column Showcase Cards matching Excel & RoofingIntroSection
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Tampungan Area Atap Lebih Luas & Kokoh',
      image: '/assets/roofing-walling/atap/kr5-card-tampungan-clean.png',
      imageAlt: 'Atap KR5 750 Kencana'
    },
    {
      id: 'showcase-2',
      title: 'Sambungan Rapat Anti-Bocor',
      image: '/assets/roofing-walling/atap/kr5-card-sambungan-clean.png',
      imageAlt: 'Sambungan Rapat KR5 750 Kencana'
    },
    {
      id: 'showcase-3',
      title: 'Daya Alir Optimal Tanpa Genangan',
      image: '/assets/roofing-walling/atap/kr5-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Optimal KR5 750 Kencana'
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
      name: 'KR5 750',
      code: 'KR-5-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Perumahan residensial, pergudangan modern, ruko komersial, gedung perkantoran, dan proyek infrastruktur publik.'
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
        'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording tanpa risiko kebocoran.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.',
    'Kunci sambungan overlap samping dengan sekrup SDS Kencana setiap tumpuan gording reng.',
    'Gunakan penutup bubungan (Nok C-Ridge Zinium) yang kompatibel untuk hasil akhir yang kedap air.',
    'Pastikan ring karet EPDM terpasang pas tanpa terlampau ditekan agar tidak pecah atau bocor.'
  ]

  const productData = {
    title: 'KR5 750',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-kr5.png',
    introBadge: 'KENCANA Flagship Series',
    introHeading: 'Solusi Atap 5 Gelombang Terpopuler dengan Alur Pengaman Anti Bocor Teruji',
    introDescription:
      'Dirancang sebagai solusi atap baja ringan tahan karat dengan profil lima gelombang yang memberikan tampilan rapi dan aliran air hujan yang lebih optimal. Cocok untuk berbagai kebutuhan hunian dan bangunan modern.',
    sideImage: '/assets/roofing-walling/atap/kr5.png',
    technicalBannerBg: '/assets/roofing-walling/atap/kr5-750-banner.webp',
    technicalBannerText:
      'KR5 750 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran pada pemakaian atap.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-KR5-750.png',
    model3dUrl: '/assets/roofing-walling/atap/KR5.glb',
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

