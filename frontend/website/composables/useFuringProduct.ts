import { ref } from 'vue'
import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem
} from '~/types/roofing'

export const useFuringProduct = () => {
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
    title: 'Furing System',
    category: 'Furing System',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/proyek-furing-system.jpg',
    horizontalProductImage: '/assets/struktural/card-clean-furing.png',
    model3dUrl: '/assets/struktural/Furing-35x15-1.glb',
    introHeading: 'Furing System KENCANA Rangka Plafon Modular Suspensi Presisi',
    introDescription:
      'Sistem Rangka Furing Kencana adalah solusi rangka plafon modular berbahan baja ringan Zinium yang dirancang untuk kepraktisan, kecepatan pemasangan, dan kekuatan optimal. Menggunakan sistem suspensi klip (Hanger Plafon & T-Rod) yang fleksibel dan presisi, sistem furing Kencana menghasilkan bidang plafon gantung yang rata sempurna dan kokoh.',
    technicalDrawingImage: '/assets/img/spesifikasi-rangka-plafon.png',
    technicalBannerBg: '/assets/struktural/exp-plafon-furing-modern.jpg',
    technicalBannerText:
      'Sistem rangka plafon furing KENCANA dengan komponen hanger modular dan batang furing Zinium G550, menghadirkan struktur gantung plafon yang kokoh, lurus, dan tahan karat.'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Sistem Modular',
      title: 'Suspensi Klip Cepat & Presisi',
      description:
        'Sistem furing dikunci dengan hanger plafon dan batang T-Rod berulir, mempermudah leveling kerataan bidang plafon gantung secara akurat.',
      image: '/assets/struktural/card-clean-furing.png',
      imageAlt: 'Furing System Kencana Modular Klip'
    },
    {
      id: 'showcase-2',
      badge: 'Kekuatan Struktural',
      title: 'Baja Zinium G550 Berkekuatan Tinggi',
      description:
        'Dibuat dari baja mutu tinggi G550 yang ringan namun memiliki ketahanan lendut luar biasa, tidak rapuh dan tahan beban gantung plafon.',
      image: '/assets/struktural/exp-plafon-furing-modern.jpg',
      imageAlt: 'Furing System Zinium G550'
    },
    {
      id: 'showcase-3',
      badge: 'Tahan Korosi & Rayap',
      title: 'Perlindungan Seng-Aluminium',
      description:
        'Lapisan pelindung Zinium menjamin rangka bebas karat dan 100% bebas dari risiko keropos akibat serangan rayap tanah seumur bangunan.',
      image: '/assets/struktural/proyek-furing-system.jpg',
      imageAlt: 'Furing System Tahan Karat Rayap'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics: RoofingMetric[] = [
    { label: 'Ukuran Profil', value: '33×15 & 35×15 mm' },
    { label: 'Panjang Standar', value: 'Custom' },
    { label: 'Pilihan Tebal', value: '0.35 – 0.60 mm' },
    { label: 'Sistem Rangka', value: 'Modular Suspensi Klip' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Pilihan Profil', value: 'Tinggi Profil 33 | 35 mm, Tinggi Sayap 15 mm' },
    { label: 'Panjang Standar', value: 'Custom Sesuai Kebutuhan' },
    { label: 'Pasangan Komponen', value: 'Hanger Plafon, Bracket, Tie Rod M4 + Mur', isHighlight: true }
  ]

  const coreSpecs = [
    { label: 'Material', value: 'Zinium G550', sub: 'Tegangan leleh minimum 5500 kg/cm²' },
    { label: 'SNI Material', value: '4096:2007 & SNI 8399:2017' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.35 – 0.60 mm' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Furing System KENCANA' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Plafon / Furring Channel System' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium G550 Berkekuatan Tarik Tinggi' },
    { label: 'SNI Material', value: 'SNI 4096:2007 / SNI 8399:2017' },
    { label: 'Lapisan Pelindung', value: 'Aluminium-Zinc (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Dimensi Batang Furing', value: 'Tinggi Profil 33 | 35 mm, Lebar Bibir 8.5 | 9.6 mm, Tinggi Sayap 15 mm' },
    { label: 'Dimensi Hanger Plafon', value: 'Tinggi Profil 35 mm, Lebar Bibir 31 mm' },
    { label: 'Panjang Standar', value: 'Custom Sesuai Permintaan' },
    { label: 'Pilihan Ketebalan Furing', value: '0.35 – 0.60 mm' },
    { label: 'Sistem Penggantung', value: 'Tie Rod M4 + Mur + Hanger + Bracket' },
    { label: 'Sifat Material', value: 'Anti rayap, anti lapuk, tahan lentur tinggi, tidak merambatkan api' }
  ]

  // 8 pure-code Features matching Gambar 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Panjang Sesuai Pesanan',
      description:
        'Dapat dipesan dengan panjang custom sesuai kebutuhan bentang ruangan untuk meminimalkan sisa potongan terbuang.',
      iconName: 'Ruler'
    },
    {
      id: 'feat-2',
      title: 'Efisiensi Biaya & Waktu',
      description:
        'Sistem suspensi modular memangkas durasi perakitan hingga 40% dan menghemat biaya tenaga kerja di proyek.',
      iconName: 'Coins'
    },
    {
      id: 'feat-3',
      title: 'Fleksibilitas Desain',
      description:
        'Sangat mudah disesuaikan untuk drop ceiling, up ceiling, plafon bertingkat, maupun bidang plafon miring.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-4',
      title: 'Pemasangan Mudah & Cepat',
      description:
        'Komponen hanger plafon langsung mengunci batang furing tanpa perlu proses pengelasan atau pembautan rumit.',
      iconName: 'Wrench'
    },
    {
      id: 'feat-5',
      title: 'Ringan Namun Sangat Kuat',
      description:
        'Baja mutu tinggi G550 menghasilkan struktur penggantung yang berbobot enteng tetapi berkekuatan tumpu tinggi.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-6',
      title: 'Anti Rayap & Karat',
      description:
        'Lapisan Zinium mencegah timbulnya karat dan material baja 100% tahan dari serangga perusak kayu.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-7',
      title: 'Kerapian Bidang Datar',
      description:
        'Pengaturan elevasi dengan memutar mur T-Rod memudahkan penyesuaian level sehingga permukaan plafon rata sempurna.',
      iconName: 'Layers'
    },
    {
      id: 'feat-8',
      title: 'Presisi Sambungan Modular',
      description:
        'Setiap komponen klip diproduksi presisi tinggi untuk cengkeraman kuat yang tidak goyang atau berderik.',
      iconName: 'Award'
    }
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Furing 33×15 Standar (0.35 mm)',
      code: 'FUR-3315-STD',
      lebarEfektif: '33 mm (Lebar Sisi)',
      tinggiGelombang: '15 mm (Tinggi Profil)',
      aplikasi: 'Panjang 4.00 M — Rangka plafon gantung rumah tinggal, perumahan, dan kamar tidur.'
    },
    {
      name: 'Furing 35×15 Medium (0.40 – 0.45 mm)',
      code: 'FUR-3515-MED',
      lebarEfektif: '35 mm (Lebar Sisi)',
      tinggiGelombang: '15 mm (Tinggi Profil)',
      aplikasi: 'Panjang 4.00 M — Profil kaku untuk area komersial, ruko, gedung kantor, dan koridor luas.'
    },
    {
      name: 'Hanger Plafon Modular 31×35 (0.50 – 0.75 mm)',
      code: 'HANGER-3135',
      lebarEfektif: '31 mm (Lebar Klip)',
      tinggiGelombang: '35 mm (Tinggi Klip)',
      aplikasi: 'Klip suspensi presisi tinggi untuk mengaitkan batang furing ke batang kawat drat T-Rod M4.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Hanger Plafon KENCANA 31×35',
      subtitle: 'Klip Suspensi Modular Snap-On Presisi',
      image: '/assets/struktural/card-clean-furing.png',
      badge: 'Klip Suspensi',
      description:
        'Klip penjepit baja berpresisi tinggi untuk mengaitkan batang furing ke batang drat T-Rod penggantung dak beton.',
      specs: [
        { label: 'Dimensi', value: '31 × 35 mm' },
        { label: 'Tebal', value: '0.50 – 0.75 mm' },
        { label: 'Bahan', value: 'Zinium G550' }
      ]
    },
    {
      name: 'Batang Drat T-Rod M4 Berulir',
      subtitle: 'Batang Suspensi Gantung Dak Beton',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Batang Gantung',
      description:
        'Batang baja berulir penuh untuk menghubungkan dak beton atau baja ke hanger plafon dengan pengaturan level akurat.',
      specs: [
        { label: 'Diameter', value: 'M4 (4 mm)' },
        { label: 'Ulir', value: 'Full Thread Drat' },
        { label: 'Finishing', value: 'Zinc Plated Galvanis' }
      ]
    },
    {
      name: 'Mur M4 & Ring Pengunci Level',
      subtitle: 'Pengatur Ketinggian & Pengunci Suspensi',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Fastener Mur',
      description:
        'Mur heksagonal dan washer penahan untuk menyetel ketinggian dan mengunci level kerataan rangka plafon gantung.',
      specs: [
        { label: 'Ukuran', value: 'Hex Nut M4' },
        { label: 'Material', value: 'Baja Galvanis Tahan Tekan' },
        { label: 'Fungsi', value: 'Leveling Ketinggian' }
      ]
    },
    {
      name: 'Wall Angle / Flashing 20×20',
      subtitle: 'Siku Penumpu Perimeter Dinding',
      image: '/assets/struktural/card-clean-wall-angle.png',
      badge: 'Perimeter Siku',
      description:
        'Profil siku L untuk dudukan tepi keliling rangka furing pada pertemuan batas dinding ruangan.',
      specs: [
        { label: 'Dimensi', value: '20 × 20 mm' },
        { label: 'Panjang', value: '3.00 Meter' },
        { label: 'Bahan', value: 'Zinium G550' }
      ]
    }
  ]

  // 5 Installation Steps
  const installationSteps: string[] = [
    'Tentukan ketinggian elevasi plafon pada sekeliling dinding ruangan dengan laser level, serta tandai titik gantung suspensi pada dak beton dengan jarak 80-100 cm.',
    'Pasang angkur ramset / dynabolt pada dak beton, lalu gantungkan batang drat T-Rod M4 vertikal ke bawah sesuai tinggi rencana plafon.',
    'Pasang Hanger Plafon KENCANA pada ujung batang T-Rod dan kunci posisinya menggunakan mur M4 ganda untuk memastikan gantungan stabil dan kaku.',
    'Kaitkan batang Furing KENCANA ke dalam jepitan Hanger Plafon dengan jarak interval antar furing standar 60 cm (atau 40 cm untuk beban gipsum dobel).',
    'Pasang lembaran papan gypsum atau panel plafon melintang terhadap arah furing menggunakan drywall screw dengan jarak antar sekrup 20-30 cm.'
  ]

  return {
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    navSections,
    colorSwatches,
    productData,
    showcaseItems,
    keyMetrics,
    compactSpecs,
    coreSpecs,
    specDetails,
    features,
    typesList,
    accessories,
    installationSteps,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}

