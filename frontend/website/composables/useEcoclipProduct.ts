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
  sublabel?: string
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
  ketebalan?: string
  aplikasi: string
  technicalImage?: string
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
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt: string
  fit?: string
  scale?: string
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
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-ecolip.png',
    sideImage: '/assets/roofing-walling/atap/ecoclip.png',
    showcaseImage: '/assets/roofing-walling/atap/detil-produk-ecoclip.webp',
    introBadge: 'KENCANA Boltless Roofing Series',
    introHeading: 'Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar',
    introDescription:
      'Menghadirkan sistem atap dan cladding modern dengan tampilan estetik tanpa sekrup terbuka. Sistem pengikatan tersembunyi memberikan pemasangan yang lebih rapi, kuat, dan tahan terhadap berbagai kondisi cuaca.',
    technicalBannerBg: '/assets/roofing-walling/atap/banner-ecoclip.jpg',
    technicalBannerText:
      'Sistem overlapping yang rapat membuat atap dapat dipasang tanpa melubangi lembarannya (boltless).',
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
    { label: 'Ketebalan', value: '0.45 - 0.50 mm' },
    { label: 'Panjang Maksimum', value: 'Custom' },
  ]

  const specDetails: EcoclipSpecDetail[] = [
    {
      label: 'Bahan',
      value: 'Zinium, Zincalume, Colorbond, Kirana, & Perisai'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: 'Sudut Kemiringan',
      value: 'Minimal 5° Maksimal 60°'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ]

  // Intro Showcase Items (matching live site graphics & structure)
  const showcaseItems: EcoclipShowcaseItem[] = [
    {
      id: 'tampungan-luas',
      title: 'Tampungan area atap efisien',
      image: '/assets/roofing-walling/atap/ecoclip-showcase-card1.webp',
      imageAlt: 'Tampungan area atap efisien Ecoclip',
      fit: 'cover'
    },
    {
      id: 'sambungan-rapat',
      title: 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/ecoclip-showcase-card2.webp',
      imageAlt: 'Sambungan rapat antibocor Ecoclip',
      fit: 'cover'
    },
    {
      id: 'cengkraman-kuat',
      title: 'Pengikat kuat dan ketahanan tinggi',
      image: '/assets/roofing-walling/atap/ecoclip-showcase-card3.webp',
      imageAlt: 'Pengikat kuat dan ketahanan tinggi Ecoclip',
      fit: 'cover'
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
      ketebalan: '0.25 - 0.70 mm',
      technicalImage: '/assets/roofing-walling/atap/ecoclip-690-tech.png',
      aplikasi: 'Atap bentang lebar, bangunan industri, pabrik, dan kanopi komersial dengan kemiringan sangat landai.'
    },
    {
      name: 'Ecoclip 1000',
      code: 'ECOCLIP-1000',
      lebarEfektif: '1000 mm (1 Meter)',
      tinggiGelombang: '37 mm',
      ketebalan: '0.30 - 0.70 mm',
      technicalImage: '/assets/roofing-walling/atap/ecoclip-1000-tech.png',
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
        { label: 'Bahan', value: 'Baja High Tensile Zinium' },
        { label: 'Tipe', value: 'Concealed Fixing Bracket' },
        { label: 'Fungsi', value: 'Klip pengunci tanpa melubangi atap' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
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
    }
  ]

  const installationSteps = [
    'Ukur dan tandai jarak penempatan klip fixing strap pada gording sesuai modul 690 mm atau 1000 mm.',
    'Kencangkan fixing strap ke rangka gording menggunakan Drilling Screw SDS.',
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

