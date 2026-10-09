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

export const useEcodeckNtProduct = () => {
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
    { id: 'Tipe', label: 'Tipe & Spesifikasi' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'ProdukTerkait', label: 'Produk Terkait' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '1000 mm' },
    { label: 'Tinggi', value: '45 mm' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.75 - 1.00 mm' },
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ecodeck NT 1000' },
    { label: 'Lebar Efektif', value: '1000 mm' },
    { label: 'Tinggi', value: '45 mm' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.75 - 1.00 mm' },
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Rigid Technology',
      title: 'Teknologi Terkini Lebih Rigid Menggantikan Bekisting Kayu',
      description:
        'Ecodeck NT dirancang dengan geometri profil gelombang baru yang lebih kaku (rigid), mampu menahan beban adukan semen basah dan aktivitas pekerja saat pengecoran tanpa memerlukan tiang penopang scaffolding kayu yang rapat.',
      image: '/assets/struktural/spek-ecodeck-nt.png',
      imageAlt: 'Diagram Profil Ecodeck NT Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Instalasi Cepat',
      title: 'Pemasangan Praktis Mempercepat Proyek Lantai Bertingkat',
      description:
        'Sistem interlocking antar sambungan lembaran saling mengunci rapat, mencegah kebocoran air semen (bleeding) dan menghasilkan permukaan bawah plat dak lantai beton yang rapi, mulus, dan kokoh.',
      image: '/assets/struktural/prod-sub-decking-ecodeck-nt.webp',
      imageAlt: 'Ecodeck NT Floordeck Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Interlocking Presisi',
      title: 'Sambungan Overlap Rapat Mencegah Kebocoran Air Semen',
      description:
        'Profil geometri presisi memastikan penguncian antar lembaran tanpa celah sehingga adukan beton tidak merembes ke bawah.',
      image: '/assets/struktural/card-clean-ecodeck-nt.png',
      imageAlt: 'Profil Bersih Ecodeck NT Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Motif sirip pengaku sebagai connector',
      description:
        'Dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah di cor. Dapat mencegah adanya getaran atau pergeseran beton',
      iconName: 'right 1.png'
    },
    {
      id: 'feat-2',
      title: 'Menahan luberan air beton cor',
      description: 'menghasilkan beton lebih rapi dan sempurna',
      iconName: 'concrete 1.png'
    },
    {
      id: 'feat-3',
      title: 'Hemat beton hingga 18.31%',
      description: 'Mengurangi kubikasi cor beton secara signifikan',
      iconName: 'money-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Zero Waste Bekisting dan Irit Perancah',
      description: 'Mengurangi kebutuhan kayu bekisting dan tiang perancah',
      iconName: 'house (1) 1.png'
    },
    {
      id: 'feat-5',
      title: 'Sistem sambungan anti rembes ketika pengecoran beton',
      description: 'Mencegah kebocoran pasta semen saat proses pengecoran',
      iconName: 'leaking 1.png'
    },
    {
      id: 'feat-6',
      title: 'Tahan korosi karena dilapisi dengan bahan zinc',
      description: 'Perlindungan maksimal dari lapisan zinc berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Ecodeck NT Tebal 0.65 - 0.75 mm',
      code: 'ECODECK-NT-STD',
      lebarEfektif: '1000 mm (1.00 Meter)',
      tinggiGelombang: '45 mm (Rigid System)',
      aplikasi: 'Panjang Custom — Paling populer untuk lantai 2 rumah tinggal, ruko 2-3 lantai, dan mezanin toko.'
    },
    {
      name: 'Ecodeck NT Heavy Duty 1.00 mm',
      code: 'ECODECK-NT-HD',
      lebarEfektif: '1000 mm (1.00 Meter)',
      tinggiGelombang: '45 mm (Rigid System)',
      aplikasi: 'Panjang Custom — Kekakuan lentur maksimal untuk bentang tumpuan lebih jauh pada bangunan komersial & showroom.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'End Stop Ecodeck NT',
      subtitle: 'Pelat Penutup Ujung Lembaran Cor',
      image: '/assets/struktural/card-clean-endstop.png',
      badge: 'Stop Edge',
      description: 'Pelat penutup tepi floordeck untuk menahan cairan semen beton basah saat proses pengecoran lantai.',
      specs: [
        { label: 'Ukuran', value: '80x100 s/d 80x200 mm' },
        { label: 'Finishing', value: 'Galvanis Presisi' }
      ]
    },
    {
      name: 'Wire Mesh KENCANA U-50',
      subtitle: 'Tulangan Pelat Lantai Las Listrik SNI',
      image: '/assets/struktural/card-clean-wiremesh.png',
      badge: 'Reinforcement',
      description: 'Jaring kawat baja las mutu tinggi U-50 untuk tulangan susut dan penyebar beban retak pada lantai cor.',
      specs: [
        { label: 'Tegangan Batas', value: '5000 kg/cm² (U-50)' },
        { label: 'Standar', value: 'SNI 07-0663' }
      ]
    },
    {
      name: 'Paku Ramset / SDS Floordeck',
      subtitle: 'Pengencang Penetrasi Cepat ke Balok',
      image: '/assets/pendukung/baut.webp',
      badge: 'Fastener',
      description: 'Pengencang mekanis untuk mengunci lembaran Ecodeck NT ke balok baja WF atau balok beton tumpuan.',
      specs: [
        { label: 'Aplikasi', value: 'Fixing ke Balok Tumpuan' },
        { label: 'Daya Ikat', value: 'Tinggi & Anti Geser' }
      ]
    },
    {
      name: 'Balok Tumpuan Baja WF',
      subtitle: 'Balok Rangka Portal Pemikul Lantai',
      image: '/assets/struktural/prod-sub-wide-flange.webp',
      badge: 'Structure Beam',
      description: 'Struktur balok pemikul utama lantai bertingkat tempat lembaran floordeck dibentangkan.',
      specs: [
        { label: 'Standar', value: 'SNI Baja Struktural' },
        { label: 'Kualitas', value: 'High Strength Steel' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan balok struktur pemikul lantai telah rata waterpass dan siap menerima beban kerja cor.',
    'Gelar lembaran Ecodeck NT KENCANA melintang terhadap arah balok tumpuan secara sejajar.',
    'Kunci overlapping antar lembaran dengan sambungan interlocking hingga klik rapat.',
    'Pasang pelat End Stop di bagian ujung lembaran floordeck agar campuran beton tidak meluber ke luar.',
    'Letakkan wire mesh di atas ganjal tahu beton setinggi 2.5 cm, kemudian lakukan penuangan beton cor secara merata.'
  ]

  const productData = {
    title: 'Ecodeck NT',
    category: 'Ecodeck NT',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/hero-decking-ecodeck_nt.png',
    introBadge: 'SISTEM FLOORDECK RIGID MODERN & BEKISTING PERMANEN',
    introHeading: 'Ecodeck NT KENCANA',
    introDescription:
      'KENCANA menghadirkan sistem floordeck dengan teknologi terbaru yang lebih rigid, dirancang untuk menggantikan fungsi bekisting tradisional secara permanen. Dirancang sedemikian rupa dengan lebar efektif 1000 mm, membuat plat lantai ini mudah dipasang, hemat waktu kerja, dan memiliki kekuatan penopang yang andal.',
    sideImage: '/assets/struktural/prod-decking-ecodeck-nt-raw.png',
    technicalBannerBg: '/assets/struktural/tech-banner-ecodeck_nt.jpg',
    technicalBannerText:
      'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang',
    technicalDrawingImage: '/assets/struktural/spek-ecodeck-nt.png',
    model3dUrl: '/assets/struktural/Ecodeck-Reborn.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    keyMetrics,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
