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
    { label: 'Nama Produk', value: 'Ecotrim 1060' },
    { label: 'Lebar Efektif', value: '1060 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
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
      badge: 'Tampungan Luas',
      title: 'Tampungan Area Atap Lebih Luas',
      description:
        'Cakupan modul lebar ekstra 1.060 mm dengan rusuk pengaku mikro memberikan kapasitas tampungan air hujan yang optimal untuk bangunan komersial.',
      image: '/assets/roofing-walling/atap/ecotrim-card-tampungan-clean.webp',
      imageAlt: 'Tampungan area atap lebih luas - Ecotrim 1060'
    },
    {
      id: 'showcase-2',
      badge: 'Sambungan Rapat',
      title: 'Sambungan Rapat Anti-Bocor',
      description:
        'Sistem overlap presisi mencegah rembesan air hujan dan tempias angin kencang.',
      image: '/assets/roofing-walling/atap/ecotrim-card-sambungan-clean.webp',
      imageAlt: 'Sambungan rapat antibocor - Ecotrim 1060'
    },
    {
      id: 'showcase-3',
      badge: 'Aliran Maksimal',
      title: 'Daya Alir Optimal',
      description:
        'Profil lembah gelombang yang dirancang untuk mengalirkan debit curah hujan deras secara cepat dan lancar.',
      image: '/assets/roofing-walling/atap/ecotrim-card-dayaalir-clean.webp',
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
      name: 'Self Drilling Screw (SDS) Kencana',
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
      name: 'Baut Waferhead SDS Kencana',
      subtitle: 'Baut Jahit Sisi Overlap',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Overlap Stitching',
      description:
        'Baut jahit pengunci sayap sambungan overlapping lembaran Ecotrim agar saling mengait rapat tanpa renggang.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan Rusuk' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap trapesium presisi yang menutup pertemuan puncak atap secara kedap dari curah hujan deras.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Panjang', value: 'Standar 2.000 mm / Custom' }
      ]
    },
    {
      name: 'Flashing Penutup Zinium',
      subtitle: 'Lisplang & Wall Flashing',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Proteksi Tampias',
      description:
        'Pelindung perbatasan tepi atap, lisplang samping, dan dinding sopi-sopi pencegah tempias air hujan dengan estetika seragam.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium' },
        { label: 'Finishing', value: 'Matching Profil Warna' }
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
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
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
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-ecotrim.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecotrim.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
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
