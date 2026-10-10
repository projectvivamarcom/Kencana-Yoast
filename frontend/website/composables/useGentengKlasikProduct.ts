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

export const useGentengKlasikProduct = () => {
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
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ukuran Daun', value: '385 x 800 mm | 770 x 800 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Genteng Klasik' },
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ukuran 1 Susun', value: '385 x 800 mm' },
    { label: 'Ukuran 2 Susun', value: '770 x 800 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Earthquake & Peat Soil Ready',
      title: 'Bobot Ekstra Ringan, Solusi Wilayah Gempa & Lahan Gambut',
      description:
        'Dengan berat hanya 1/10 dari genteng beton atau keramik konvensional, Genteng Klasik KENCANA meringankan beban konstruksi bangunan secara signifikan, menjadikannya sangat aman untuk struktur di zona rawan gempa maupun tanah gambut.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-card-tampungan-clean.png',
      imageAlt: 'Detail Profil Gelombang Genteng Klasik Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Anti-Bocor',
      title: 'Desain Klasik dengan Presisi Interlocking Kedap Air',
      description:
        'Menggabungkan keindahan lekuk atap tradisional Nusantara dengan keandalan teknologi pelipatan baja modern dan alur kapiler samping yang memutus rembesan air hujan akibat daya hisap kapilaritas.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-card-sambungan-clean.png',
      imageAlt: 'Sambungan Interlocking Genteng Klasik Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Durability & Aesthetics',
      title: 'Estetika Tradisional Elegan & Perlindungan Tahan Karat',
      description:
        'Hadir dengan lekukan khas genteng tradisional nusantara berpadu baja lapis seng-aluminium kualitas prima yang anti bocor dan tahan korosi puluhan tahun.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Genteng Klasik Kencana'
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
      name: 'Genteng Klasik 1 Susun (1x4 Daun)',
      code: 'KLASIK-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '25 mm',
      aplikasi: '385 x 800 mm — Fleksibel untuk bidang atap bersudut bervariasi, perumahan, atap teras, dan kanopi.'
    },
    {
      name: 'Genteng Klasik 2 Susun (2x4 Daun)',
      code: 'KLASIK-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '25 mm',
      aplikasi: '770 x 800 mm — Ukuran standar terfavorit untuk atap hunian utama, meminimalkan sambungan lembaran dan mempercepat pemasangan.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Nok Genteng Metal Kencana',
      subtitle: 'Bubungan Nok Genteng Matching Profile',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Matching Profile',
      description:
        'Penutup bubungan genteng metal dengan lekukan presisi menutup pertemuan puncak bidang genteng Klasik dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tipe', value: 'Nok Klasik Color Coated' }
      ]
    },
    {
      name: 'Nok Bulat Kencana (Round Ridge)',
      subtitle: 'Bubungan Nok Bentuk Setengah Lingkaran',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Ridge',
      description:
        'Pilihan bubungan setengah lingkaran aerodinamis yang memberikan aksen klasik tradisional pada atap genteng.',
      specs: [
        { label: 'Lebar Profil', value: '230 mm' },
        { label: 'Finishing', value: 'Matching Warna Atap' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Genteng Metal Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Sekrup khusus dengan seal washer EPDM elastis anti bocor dan lapisan anti karat Ruspert.',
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
        'Profil reng baja ringan Zinium berkekuatan tinggi G550 dengan jarak presisi 385 mm dudukan genteng Klasik.',
      specs: [
        { label: 'Material', value: 'Baja Ringan G550 SNI' },
        { label: 'Tinggi', value: '30 mm / 32 mm' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan struktur reng baja ringan Kencana terpasang rata dengan jarak presisi 385 mm dari as ke as.',
    'Pemasangan lembaran Genteng Klasik dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke susunan baris di atasnya.',
    'Pastikan alur kapiler interlocking pada sayap samping menumpang dengan sempurna pada lekukan genteng di sebelahnya.',
    'Ikat lembaran genteng pada reng menggunakan sekrup SDS Kencana ber-ring EPDM pada dasar lembah gelombang genteng secara merata.',
    'Pasang Nok Genteng Kencana atau Nok Bulat pada pertemuan puncak atap dan jurai luar dengan sambungan yang tertutup rapat.'
  ]

  const productData = {
    title: 'Genteng Klasik',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-klasik.webp',
    introBadge: 'KENCANA Classic Metal Roof',
    introHeading: 'Genteng Metal Profil Klasik Elegan, Sangat Ringan & Andal untuk Iklim Tropis',
    introDescription:
      'Genteng Klasik KENCANA adalah genteng metal berkualitas tinggi dengan profil gelombang tradisional yang elegan dan tak lekang oleh waktu. Dibuat dari baja lapis Zinium bersertifikasi SNI 4096:2007, genteng ini memiliki bobot hanya 1/10 dari genteng beton konvensional, menjadikannya pilihan paling aman untuk wilayah rawan gempa dan kawasan bertanah gambut. Dilengkapi alur kapiler anti-bocor serta daya tahan terhadap karat, rayap, dan cuaca ekstrem.',
    sideImage: '/assets/roofing-walling/genteng/genteng-klasik.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/hero/hero-klasik.webp',
    technicalBannerText:
      'Genteng metal klasik ini sangat cocok digunakan di daerah rawan gempa atau tanah gambut dengan bobot ringan hanya 1/10 genteng beton.',
    technicalDrawingImage: '/assets/img/detil-produk-genteng-klasik.webp',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Klasik.glb',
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
