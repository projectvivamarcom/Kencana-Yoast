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

export const useEcotrimProduct = () => {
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
    { label: 'Lebar Efektif', value: '1060 mm' },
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

  // 3 Visual Feature Cards (Matching live site detil-produk-ecotrim without raster text)
  const visualCards = [
    {
      id: 'tampungan',
      title: 'Tampungan area atap lebih luas',
      image: '/assets/roofing-walling/atap/ecotrim-card-tampungan-clean.webp',
      alt: 'Tampungan area atap lebih luas - Ecotrim 1060'
    },
    {
      id: 'sambungan',
      title: 'Sambungan\nrapat\nantibocor',
      image: '/assets/roofing-walling/atap/ecotrim-card-sambungan-clean.webp',
      alt: 'Sambungan rapat antibocor - Ecotrim 1060'
    },
    {
      id: 'daya-alir',
      title: 'Daya Alir\nOptimal',
      image: '/assets/roofing-walling/atap/ecotrim-card-dayaalir-clean.webp',
      alt: 'Daya Alir Optimal - Ecotrim 1060'
    }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Tampungan Area Atap Lebih Luas',
      image: '/assets/roofing-walling/atap/ecotrim-card-tampungan-clean.png',
      imageAlt: 'Tampungan area atap lebih luas - Ecotrim 1060'
    },
    {
      id: 'showcase-2',
      title: 'Sambungan Rapat Anti-Bocor',
      image: '/assets/roofing-walling/atap/ecotrim-card-sambungan-clean.png',
      imageAlt: 'Sambungan rapat antibocor - Ecotrim 1060'
    },
    {
      id: 'showcase-3',
      title: 'Daya Alir Optimal',
      image: '/assets/roofing-walling/atap/ecotrim-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Optimal - Ecotrim 1060'
    }
  ]

  // Features matching live site (Group-48096647-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Mudah Cepat',
      description:
        'Pemasangan cepat dengan hasil akhir rapi dan sejajar',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-2',
      title: 'Profil pengunci',
      description:
        'Terdapat profil pengunci pada bibir overlapping',
      icon: '/assets/img/icon/Union.png'
    },
    {
      id: 'feat-3',
      title: 'Tahan Karat',
      description:
        'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-5',
      title: 'Fasilitas Roll On Site (ROS)',
      description:
        '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Ecotrim 1060',
      code: 'ECOTRIM-1060',
      lebarEfektif: '1.060 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Atap pabrik, pergudangan modern, kanopi fasilitas publik, gedung komersial, dan dinding cladding industri.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw',
      subtitle: 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description:
        'Baut SDS berkualitas tinggi berpelapis anti karat dilengkapi washer EPDM elastis anti bocor untuk mengikat puncak rusuk ke gording rangka.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gedung/pabrik serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan struktur rangka atap atau gording telah terpasang sejajar dengan jarak bentang rekomendasi teknisi KENCANA.',
    'Pasang lembaran Ecotrim pertama tegak lurus terhadap garis talang dan pasang sekrup SDS pada rusuk gelombang puncak.',
    'Posisikan lembaran berikutnya dengan menumpangkan sisi rusuk overlapping hingga saling mengunci rapat.',
    'Perkuat pertemuan sayap overlap dengan baut jahit waferhead setiap jarak 50 cm untuk mencegah celah kapilaritas akibat tiupan angin.'
  ]

  const productData = {
    title: 'Ecotrim 1060',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-ecotrim.jpg',
    introBadge: 'KENCANA 5-Rib Anti-Dent Series',
    introHeading: 'Inovasi Atap 5 Gelombang Ekstra Lebar 1060 mm dengan Profil Kaku Tidak Mudah Penyok',
    introDescription:
      'Atap dengan 5 gelombang ini tidak hanya dilengkapi dengan overlapping yang saling mengunci dan alur pengaman, sehingga aman dari kebocoran. Inovasi profil pada Ecotrim pun membuat produk ini tidak mudah penyok. Dilengkapi pula dengan berbagai pilihan warna, menjadikan Ecotrim siap untuk mempercantik tampilan bangunan.',
    sideImage: '/assets/roofing-walling/atap/ecotrim.png',
    technicalBannerBg: '/assets/roofing-walling/atap/banner-ecotrim.jpg',
    technicalBannerText:
      'Inovasi profil pada Ecotrim pun membuat produk ini tidak mudah penyok dan aman dari kebocoran berkat sistem overlapping yang saling mengunci.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Ecotrim-1060.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecotrim.glb',
    installationVideoUrl: 'https://youtu.be/ZFsiq30lcuk?si=UgGiVr4mFdfkmOZ_'
  }

  return {
    productData,
    navSections,
    colorSwatches,
    keyMetrics,
    specDetails,
    visualCards,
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
