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

export const useGentengRockyProduct = () => {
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

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Finishing', value: 'Taburan Pasir Batu Alam' },
    { label: 'Ukuran Daun', value: '385 x 800 mm | 770 x 800 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Genteng Rocky (Klasik, Tora-Tora, Cakra)' },
    { label: 'Finishing', value: 'Taburan pasir dari batu alam' },
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Ukuran 1 Susun', value: '385 x 800 mm' },
    { label: 'Ukuran 2 Susun', value: '770 x 800 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
    { label: 'Tinggi Gelombang Klasik', value: '25 mm' },
    { label: 'Tinggi Gelombang Tora-Tora', value: '15 mm' },
    { label: 'Tinggi Gelombang Cakra', value: '20 mm' },
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Natural Stone Granule',
      title: 'Finishing Pasir Batu Alam Peredam Suara & Penahan Panas',
      description:
        'Lapisan butiran batu alam alami yang terikat kuat pada permukaan baja Zinium secara efektif mereduksi kebisingan rintik hujan lebat tropis serta menahan radiasi panas matahari, membuat ruangan di bawahnya jauh lebih sejuk dan hening.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-card-tampungan-clean.png',
      imageAlt: 'Genteng Metal Pasir Rocky Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Ganda',
      title: 'Profil Cekungan Besar dengan Sambungan Kedap Air',
      description:
        'Kombinasi lekukan gelombang yang mampu menampung debit air hujan berkapasitas tinggi serta sistem overlap dengan alur kapiler ganda menjamin atap bebas rembesan dan tidak bocor dalam kondisi cuaca paling ekstrem sekalipun.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-card-sambungan-clean.png',
      imageAlt: 'Sambungan Kedap Air Genteng Rocky Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Solid Wave Profile',
      title: 'Bentuk Gelombang Kokoh Tahan Beban & Anti Karat',
      description:
        'Struktur profil berkarakter kuat memberikan ketahanan terhadap beban lentur dan benturan, dilapisi Zinium berkualitas tinggi yang anti karat.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir dan Bentuk Gelombang Genteng Rocky Kencana'
    }
  ]

  // Features matching live site (Group-48096725-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Daya tampung air lebih besar',
      description:
        'Aliran pembuangan limpasan air hujan lebih optimal mencegah genangan dan luapan.',
      icon: '/assets/img/icon/rain (3) 1.png'
    },
    {
      id: 'feat-2',
      title: 'Pemasangan lebih praktis & cepat',
      description:
        'Bobot yang lebih ringan memudahkan pemasangan',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-3',
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-4',
      title: 'Jarak dan panjuang sesuai pesanan',
      description:
        'Jarak dan panjang dapat disesuaikan dengan kebutuhan rangka atap',
      icon: '/assets/img/icon/width 1.png'
    },
    {
      id: 'feat-5',
      title: 'Tahan Karat',
      description:
        'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-6',
      title: 'Bahan yang ringan',
      description:
        'Bobot ekstra ringan mengurangi beban mati struktur rangka bangunan.',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-7',
      title: 'Beragam pilihan warna',
      description:
        'Tersedia beragam pilihan warna elegan yang selaras dengan konsep hunian.',
      icon: '/assets/img/icon/art 1.png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Genteng Rocky 1 Susun (1x4 Daun)',
      code: 'RCK-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 – 25 mm',
      aplikasi: '385 x 800 mm — Praktis untuk atap sudut bervariasi, area kanopi, teras, dan bangunan bernuansa alam.'
    },
    {
      name: 'Genteng Rocky 2 Susun (2x4 Daun)',
      code: 'RCK-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 – 25 mm',
      aplikasi: '770 x 800 mm — Modul terpopuler untuk atap hunian premium, villa, dan perumahan modern, pemasangan lebih efisien.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Nok Genteng Rocky Berpasir Kencana',
      subtitle: 'Bubungan Nok Genteng Finishing Pasir',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Matching Granule',
      description:
        'Penutup bubungan genteng metal dengan taburan pasir batu alam yang serasi dan menutup rapat titik temu atap dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Finishing', value: 'Natural Stone Granules' }
      ]
    },
    {
      name: 'Nok Bulat Kencana Berpasir',
      subtitle: 'Bubungan Nok Setengah Lingkaran Berpasir',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Rocky Ridge',
      description:
        'Bubungan melengkung aerodinamis dengan tekstur taburan pasir alami memberikan sentuhan mewah dan elegan pada atap hunian.',
      specs: [
        { label: 'Lebar Profil', value: '230 mm' },
        { label: 'Finishing', value: 'Matching Warna Pasir' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Genteng Metal Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Baut pengikat berulir tajam dengan ring karet EPDM fleksibel kedap air dan anti-korosi Ruspert.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    },
    {
      name: 'Reng Baja Ringan Kencana (R30 / R32)',
      subtitle: 'Tumpuan Reng Presisi Genteng Metal',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'G550 High-Tensile',
      description:
        'Profil reng Zinium kuat tarik tinggi G550 dengan jarak presisi 385 mm sebagai tumpuan kokoh Genteng Rocky.',
      specs: [
        { label: 'Material', value: 'Baja Ringan G550 SNI' },
        { label: 'Tinggi', value: '30 mm / 32 mm' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan konstruksi reng baja ringan Kencana sudah terpasang lurus dan presisi dengan jarak as-ke-as 385 mm.',
    'Pemasangan Genteng Rocky dimulai dari sisi sudut kanan bawah, kemudian disusun ke arah kiri bawah, dan berlanjut ke baris atasnya.',
    'Rapatkan kuncian alur kapiler pada sayap samping lembaran genteng berpasir untuk mencegah infiltrasi air hujan.',
    'Kencangkan genteng ke reng menggunakan baut SDS ber-ring EPDM pada dasar profil gelombang secara merata dan tidak terlalu kencang.',
    'Tutup bubungan nok dan jurai luar dengan Nok Genteng Rocky Berpasir Kencana agar tercipta perlindungan atap yang rapi dan kedap sempurna.'
  ]

  const productData = {
    title: 'Genteng Rocky',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-rocky.webp',
    introBadge: 'KENCANA Stone Granule Metal Roof',
    introHeading: 'Genteng Metal Berpasir Alami Penahan Panas & Peredam Bising Hujan Tropis',
    introDescription:
      'Genteng Rocky KENCANA merupakan perpaduan antara genteng metal berbahan dasar baja lapis Zinium berkualitas tinggi dengan finishing taburan pasir batu alam alami. Lapisan pasir ini secara aktif meredam suara gemuruh hujan deras tropis dan memantulkan radiasi panas matahari, menciptakan ruangan yang lebih sejuk dan hening. Dilengkapi alur kapiler ganda pada overlapping untuk menjamin atap bebas rembesan dan tidak bocor.',
    sideImage: '/assets/roofing-walling/genteng/genteng-rocky.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/hero/hero-rocky.webp',
    technicalBannerText:
      'Perpaduan genteng metal dan taburan pasir batu alam BjLAS berkualitas dengan alur kapiler overlapping menjadikan Genteng Rocky aman dari kebocoran.',
    technicalDrawingImage: '/assets/img/spesifikasi-genteng-rocky-2.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Rocky.glb',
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
