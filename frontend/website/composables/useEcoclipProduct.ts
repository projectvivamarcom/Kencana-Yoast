import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { ref } from 'vue'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'

export interface EcoclipMetric {
  label: string
  value: string
  unit?: string
}

export interface EcoclipSpecDetail {
  label: string
  value: string
  highlight?: boolean
}

export interface EcoclipFeatureItem {
  id: string
  title: string
  description: string
  iconName: string
}

export interface EcoclipTypeItem {
  name: string
  code: string
  lebarEfektif: string
  tinggiGelombang: string
  aplikasi: string
}

export interface EcoclipAccessoryItem {
  name: string
  subtitle: string
  image: string
  description: string
  badge: string
  specs: { label: string; value: string }[]
}

export interface EcoclipShowcaseItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  imageAlt: string
}

export const useEcoclipProduct = () => {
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

  const productData = {
    title: 'Ecoclip (690 & 1000)',
    category: 'ATAP',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    sideImage: '/assets/roofing-walling/atap/ecoclip.png',
    introBadge: 'KENCANA® Boltless Roofing Series',
    introHeading: 'Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar',
    introDescription:
      'Ecoclip hadir sebagai solusi atap baja ringan dan cladding modern dengan tampilan rapi dan estetik tanpa sekrup terbuka (boltless). Sistem pengikatan tersembunyi (concealed fixing) serta penjepitan (fixing strap) memperkuat pemasangan dan meningkatkan ketahanan terhadap kebocoran serta beban angin tinggi.',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless)',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png',
    model3dUrl: '/assets/roofing-walling/atap/ecoclip-690.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok',
    navSections,
    colorSwatches
  }

  // 4-Column Key Metrics Bar (converting spesifikasi-ecoclip-scaled.png into pure HTML code)
  const keyMetrics: EcoclipMetric[] = [
    { label: 'Lebar Efektif', value: '690 mm & 1000 mm' },
    { label: 'Tinggi Gelombang', value: '37 mm' },
    { label: 'Ketebalan', value: '0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' },
    { label: 'Panjang Maksimum', value: '14 M (*>14 M ROS)' }
  ]

  // Detailed Specifications (converting Spek-atap1-.png into pure HTML code)
  const specDetails: EcoclipSpecDetail[] = [
    { label: 'Material', value: 'Zinium® G550', highlight: true },
    { label: 'Kuat Tarik Baja', value: 'G550 (Tegangan Leleh Min 5500 kg/cm²)', highlight: true },
    { label: 'SNI Material', value: '4096:2007, SNI 8399:2017', highlight: true },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Panjang Max', value: '14 Meter (*>14 M dapat menggunakan Roll On Site / ROS)' },
    { label: 'Sudut Kemiringan', value: '5° Maksimal 60° (Sudut Sangat Landai Mulai 1°)' },
    { label: 'Tipe Sambungan', value: 'Boltless (Klip Pengunci Tersembunyi / Concealed Fixing)' }
  ]

  // Intro Showcase Items (Pure HTML Code, like in Louvre/Ceiling)
  const showcaseItems: EcoclipShowcaseItem[] = [
    {
      id: 'boltless-overlapping',
      badge: 'Sistem Overlapping Presisi',
      title: 'Tidak Mengalami Pelubangan Sekrup Luar (Boltless)',
      description:
        'Lembaran atap dipasang tanpa pelubangan sekrup terbuka, mengeliminasi risiko kebocoran dan memberikan tampilan permukaan atap yang bersih, mulus, dan mewah.',
      image: '/assets/roofing-walling/atap/ecoclip.png',
      imageAlt: 'Sistem Overlapping Boltless Ecoclip'
    },
    {
      id: 'fixing-strap-wind',
      badge: 'Tahan Beban Angin Kuat',
      title: 'Sistem Penjepitan Fixing Strap Baja High Tensile',
      description:
        'Klip pengunci concealed fixing menahan lembaran atap secara menyeluruh dan seragam, teruji kokoh menghadapi gaya hisap angin kencang.',
      image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png',
      imageAlt: 'Fixing Strap Baja High Tensile Ecoclip'
    },
    {
      id: 'low-slope-efficiency',
      badge: 'Efisiensi Sudut Landai',
      title: 'Aplikasi Kemiringan Sangat Landai (Mulai 1°)',
      description:
        'Ketinggian rusuk 37 mm mengalirkan debit air hujan deras secara cepat dan lancar tanpa resiko luapan, ideal untuk bangunan berbentang panjang.',
      image: '/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png',
      imageAlt: 'Potongan Profil Rusuk Ecoclip'
    }
  ]

  // All 7 Features converted from Group-48096594-scaled.png into pure HTML code!
  const features: EcoclipFeatureItem[] = [
    {
      id: 'f1',
      title: 'Tidak mengalami pelubangan( Boltless )',
      description: 'Lembaran atap tidak mengalami pelubangan( Boltless ) sehingga memberikan penampilan yang indah dan 100% bebas bocor.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'f2',
      title: 'Profil pengunci',
      description: 'Terdapat profil pengunci pada bibir overlapping yang mengunci rapat lembaran atap secara presisi.',
      iconName: 'Layers'
    },
    {
      id: 'f3',
      title: 'Pengikat tersembunyi',
      description: 'Sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan fixing strap yang kokoh.',
      iconName: 'EyeOff'
    },
    {
      id: 'f4',
      title: 'Tahan bocor',
      description: 'Memberikan ketahanan tinggi terhadap kebocoran air hujan deras dan rembesan tampias angin samping.',
      iconName: 'Droplets'
    },
    {
      id: 'f5',
      title: 'Fasilitas Roll On Site (ROS)',
      description: '>14 M dapat menggunakan fasilitas Roll On Site (ROS) langsung di lokasi proyek tanpa sambungan memanjang.',
      iconName: 'Truck'
    },
    {
      id: 'f6',
      title: 'Menahan beban angin yang cukup kuat',
      description: 'Sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.',
      iconName: 'Wind'
    },
    {
      id: 'f7',
      title: 'Mengurangi biaya perawatan atap',
      description: 'Bebas dari risiko sekrup luar yang berkarat, menghemat biaya perbaikan dan pemeliharaan atap jangka panjang.',
      iconName: 'Coins'
    }
  ]

  // Types list for #Tipe section
  const typesList: EcoclipTypeItem[] = [
    {
      name: 'Ecoclip 690',
      code: 'ECOCLIP-690',
      lebarEfektif: '690 mm',
      tinggiGelombang: '37 mm',
      aplikasi: 'Atap bentang lebar, bangunan industri, pabrik, dan kanopi komersial dengan kemiringan sangat landai.'
    },
    {
      name: 'Ecoclip 1000',
      code: 'ECOCLIP-1000',
      lebarEfektif: '1000 mm (1 Meter)',
      tinggiGelombang: '37 mm',
      aplikasi: 'Gudang logistik dan pabrik manufaktur skala besar dengan kecepatan pemasangan dan produktivitas tinggi.'
    }
  ]

  // Accessories with pure HTML typography and clean cropped product photos
  const accessories: EcoclipAccessoryItem[] = [
    {
      name: 'Fixing Strap',
      subtitle: 'Sistem Penjepitan Baja High Tensile',
      image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png',
      badge: 'Baja High Tensile',
      description:
        'Sistem penjepitan dari bahan baja "High Tensile" (Fixing Strap) memberikan ketahanan tinggi terhadap kebocoran dan beban angin yang kuat.',
      specs: [
        { label: 'Bahan', value: 'Baja High Tensile Zinium®' },
        { label: 'Tipe', value: 'Concealed Fixing Bracket' },
        { label: 'Fungsi', value: 'Klip pengunci tanpa melubangi atap' }
      ]
    },
    {
      name: 'Drilling Screw',
      subtitle: 'Self Drilling Screw (SDS) / Sekrup TEK',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Self Drilling Screw',
      description:
        'Self Drilling Screw (SDS), juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung "model mata bor" yang mengebor sendiri lubang pilotnya.',
      specs: [
        { label: 'Ukuran', value: '8 x 13 | 12 x 20 | 12 x 45 | 12 x 50' },
        { label: 'Ujung', value: 'Mata Bor Self-Drilling' },
        { label: 'Lapisan', value: 'Ruspert Anti Karat ber-Ring EPDM' }
      ]
    },
    {
      name: 'Baut Waferhead',
      subtitle: 'Baut Kepala Datar Flange Lebar',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Kepala Datar Lebar',
      description:
        'Baut yang memiliki kepala datar dengan permukaan sedikit melebar ini dirancang untuk mengencangkan berbagai jenis bahan, terutama logam tipis, lembaran logam, atap, dan rangka kayu.',
      specs: [
        { label: 'Ukuran', value: '10 x 35 | 10 x 22 | 10 x 16' },
        { label: 'Kepala', value: 'Wafer Head / Flange Lebar' },
        { label: 'Aplikasi', value: 'Pengikatan klip strap ke gording' }
      ]
    },
    {
      name: 'Nok Standar C-Ridge & Flashing Zinium®',
      subtitle: 'Bubungan & Flashing Tepi Zinium®',
      image: '/assets/roofing-walling/atap/Group-48096589.png',
      badge: 'Zinium® Steel Ridge',
      description:
        'Penutup nok bubungan puncak dan penutup sudut tepi dinding yang presisi serta menjamin kerapatan terhadap tempias hujan angin badai.',
      specs: [
        { label: 'Bahan', value: 'Baja Lapis Zinium® SNI 4096:2007' },
        { label: 'Profil', value: 'C-Ridge / Flashing Sudut Tepi' },
        { label: 'Panjang', value: 'Custom Sesuai Kebutuhan Proyek' }
      ]
    }
  ]

  const installationSteps = [
    'Ukur dan tandai jarak penempatan klip fixing strap pada gording sesuai modul 690 mm atau 1000 mm.',
    'Kencangkan fixing strap ke rangka gording menggunakan Baut Waferhead atau Drilling Screw SDS.',
    'Kaitkan rusuk pertama lembaran Ecoclip pada klip hingga terdengar bunyi klik interlocking rapat dan kencang.',
    'Gunakan alat penekan (crimping tool) pada sambungan overlap untuk memastikan penguncian sempurna di sepanjang bentang atap.'
  ]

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

