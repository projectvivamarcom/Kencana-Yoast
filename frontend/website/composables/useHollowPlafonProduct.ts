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

export const useHollowPlafonProduct = () => {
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
    title: 'Hollow Plafon',
    category: 'Hollow Plafon',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/proyek-hollow-plafon.jpg',
    horizontalProductImage: '/assets/struktural/prod-sub-plafon-hollow.webp',
    model3dUrl: '/assets/struktural/Hollow-40x40-1.glb',
    introHeading: 'Hollow Plafon KENCANA® Rangka Batang Utama Penggantung Presisi',
    introDescription:
      'Hollow KENCANA hadir sebagai solusi rangka plafon baja ringan yang tahan terhadap karat, memiliki ketebalan presisi, serta sambungan yang kuat dan stabil. Memiliki profil yang kaku, ketebalan dan ukuran presisi, serta sambungan kuat bebas lendut.',
    technicalDrawingImage: '/assets/img/spesifikasi-rangka-plafon.png',
    technicalBannerBg: '/assets/struktural/exp-plafon-sambungan.jpg',
    technicalBannerText:
      'Hollow baja ringan tahan karat KENCANA® dengan motif rusuk emboss gelombang paten, memberikan kekakuan ekstra agar bidang plafon tetap rata sempurna tanpa melendut.'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Emboss Pengaku',
      title: 'Rusuk Gelombang Paten',
      description:
        'Dilengkapi motif emboss rusuk gelombang longitudinal paten Kencana yang meningkatkan daya dukung beban lentur plafon hingga 30% dibanding hollow polos.',
      image: '/assets/struktural/prod-sub-plafon-hollow.webp',
      imageAlt: 'Hollow Plafon Kencana Rusuk Gelombang'
    },
    {
      id: 'showcase-2',
      badge: 'Ketahanan Korosi',
      title: 'Tahan Karat & Anti Rayap',
      description:
        'Lapisan Zinium® Galvalum melindungi baja dari karat akibat kelembaban atap dan semen bocor, serta 100% kebal dari serangan rayap seumur bangunan.',
      image: '/assets/struktural/exp-plafon-sambungan.jpg',
      imageAlt: 'Hollow Plafon Tahan Karat'
    },
    {
      id: 'showcase-3',
      badge: 'Presisi Struktur',
      title: 'Lurus, Kaku & Bebas Lendut',
      description:
        'Diproduksi dengan mesin cold-forming berakurasi tinggi menghasilkan profil kotak siku 90° yang lurus sempurna, menjamin bidang plafon tidak bergelombang.',
      image: '/assets/struktural/proyek-hollow-plafon.jpg',
      imageAlt: 'Hollow Plafon Presisi Rata'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics: RoofingMetric[] = [
    { label: 'Ukuran Profil', value: '20×40 & 40×40 mm' },
    { label: 'Panjang Standar', value: '4.00 Meter' },
    { label: 'Pilihan Tebal', value: '0.25 – 0.60 mm' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Pilihan Ukuran', value: '15×30, 30×30, 14×36, 36×36 mm (20×40 & 40×40)' },
    { label: 'Panjang Maksimum', value: '4.00 Meter (*Custom potongan tersedia)' },
    { label: 'Fitur Khusus', value: 'Rusuk Pengaku Gelombang Paten (#TidakTipuTipu)', isHighlight: true }
  ]

  const coreSpecs = [
    { label: 'Material', value: 'Zinium® G550', sub: 'Tegangan leleh minimum 5500 kg/cm²' },
    { label: 'SNI Material', value: '4096:2007 & SNI 8399:2017' },
    { label: 'Panjang Standar', value: '4.00 Meter' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Hollow Plafon KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Plafon / Ceiling Batten' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® G550 Berkekuatan Tarik Tinggi' },
    { label: 'SNI Material', value: 'SNI 4096:2007 / SNI 8399:2017' },
    { label: 'Lapisan Pelindung', value: 'Aluminium-Zinc (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Pilihan Ukuran Profil', value: '13×33, 14×36, 15×30, 30×30, 33×33, 36×36 mm' },
    { label: 'Ukuran Nominal', value: '20×40 mm & 40×40 mm' },
    { label: 'Panjang Standar', value: '4.00 Meter' },
    { label: 'Pilihan Ketebalan', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.44 | 0.50 | 0.55 | 0.60 mm' },
    { label: 'Motif Permukaan', value: 'Rusuk Emboss Pengaku Gelombang KENCANA®' },
    { label: 'Aplikasi', value: 'Rangka utama dan pembagi plafon gypsum, kalsiboard, PVC, dan drop ceiling' }
  ]

  // The 8 EXACT Features from live site
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Pemasangan Lebih Praktis & Cepat',
      description:
        'Berbentuk profil kotak yang mudah disambung dan disekrup sehingga mempercepat waktu instalasi plafon ruangan.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-2',
      title: 'Biaya Pemasangan Lebih Efisien',
      description:
        'Pemasangan lebih cepat dengan kebutuhan aksesoris yang minimal, menekan biaya operasional proyek secara signifikan.',
      iconName: 'Coins'
    },
    {
      id: 'feat-3',
      title: 'Panjang Sesuai Kebutuhan',
      description:
        'Panjang standar 4 meter yang fleksibel disesuaikan dengan bentang modul ruangan tanpa banyak buangan sisa potongan.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-4',
      title: 'Umur Pakai Lebih Lama',
      description:
        'Terbuat dari bahan baja lapis Zinium® mutu tinggi yang tahan deformasi, tidak melengkung, dan awet puluhan tahun.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: 'Bebas Perawatan',
      description:
        'Struktur rangka kokoh dan stabil, bebas dari kekhawatiran plafon retak rambut atau melendut seiring berjalannya waktu.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-6',
      title: 'Tanpa Pengecatan Ulang',
      description:
        'Lapisan paduan Zinc-Aluminium memberikan proteksi korosi permanen tanpa perlu dilapisi cat anti-karat dasar.',
      iconName: 'Award'
    },
    {
      id: 'feat-7',
      title: 'Anti Jamur & Rayap',
      description:
        'Material anorganik 100% tidak diserang rayap dan tahan kelembaban sehingga plafon bebas jamur dan pembusukan.',
      iconName: 'Shield'
    },
    {
      id: 'feat-8',
      title: 'Tahan Karat Berkualitas',
      description:
        'Kandungan 55% Aluminium memberikan perlindungan karat superior di iklim tropis Indonesia yang lembab.',
      iconName: 'Scale'
    }
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Hollow Plafon 20×40 Standar (0.30 – 0.35 mm)',
      code: 'HOL-2040-STD',
      lebarEfektif: '40 mm (Lebar Sisi)',
      tinggiGelombang: '20 mm (Tinggi Profil)',
      aplikasi: 'Panjang 4.00 M — Batang pembagi rangka plafon gipsum, kalsiboard, dan triplek hunian tinggal.'
    },
    {
      name: 'Hollow Plafon 40×40 Utama (0.35 – 0.40 mm)',
      code: 'HOL-4040-MAIN',
      lebarEfektif: '40 mm (Lebar Sisi)',
      tinggiGelombang: '40 mm (Tinggi Profil)',
      aplikasi: 'Panjang 4.00 M — Batang penumpu utama penggantung plafon untuk bentang lebar gedung kantor dan ruko.'
    },
    {
      name: 'Hollow Plafon 40×40 Heavy Duty (0.45 – 0.60 mm)',
      code: 'HOL-4040-HD',
      lebarEfektif: '40 mm (Lebar Sisi)',
      tinggiGelombang: '40 mm (Tinggi Profil)',
      aplikasi: 'Panjang 4.00 M — Rangka ekstra kaku untuk drop ceiling bertingkat, mall, ballroom, dan rumah sakit.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Wall Angle KENCANA® 20×20',
      subtitle: 'Siku Penumpu Perimeter Dinding Plafon',
      image: '/assets/struktural/prod-sub-plafon-wall-angle.webp',
      badge: 'Perimeter Siku',
      description:
        'Profil siku L berdimensi presisi sebagai penumpu keliling hollow plafon pada tepi dinding bata/gypsum.',
      specs: [
        { label: 'Dimensi', value: '20 × 20 mm' },
        { label: 'Panjang', value: '3.00 Meter' },
        { label: 'Material', value: 'Zinium® G550' }
      ]
    },
    {
      name: 'Shadow Line KENCANA® 10×10',
      subtitle: 'Profil Tali Air Plafon Minimalis Modern',
      image: '/assets/struktural/prod-sub-plafon-shadow-line.webp',
      badge: 'Arsitektural',
      description:
        'Profil Z untuk menciptakan celah bayangan tali air (shadow gap) elegan pada batas plafon dan dinding.',
      specs: [
        { label: 'Celah', value: '10 × 10 mm' },
        { label: 'Panjang', value: '3.00 Meter' },
        { label: 'Fungsi', value: 'Anti Retak Sudut' }
      ]
    },
    {
      name: 'Drywall Screw / Sekrup Gypsum',
      subtitle: 'Sekrup Khusus Papan Partisi & Plafon',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Rangka',
      description:
        'Sekrup berkepala bugle berulir tajam dengan black phosphated coating, mencengkeram kuat ke hollow tanpa meleset.',
      specs: [
        { label: 'Pilihan Ukuran', value: '6 × 1" | 6 × 1¼" | 6 × 1⅝"' },
        { label: 'Tipe Kepala', value: 'Bugle Head Sharp Point' },
        { label: 'Finishing', value: 'Black Phosphate Coated' }
      ]
    },
    {
      name: 'Dynabolt & Ramset Anchor',
      subtitle: 'Angkur Pengikat Gantungan ke Dak Beton',
      image: '/assets/struktural/card-terkait-kanalum.png',
      badge: 'Base Anchor',
      description:
        'Baut angkur ekspansi baja berkekuatan tinggi untuk mengunci posisi kawat/rod penggantung plafon ke dak beton.',
      specs: [
        { label: 'Ukuran', value: 'M8 × 40 mm / M10 × 50 mm' },
        { label: 'Bahan', value: 'Baja Galvanis Tahan Getaran' },
        { label: 'Aplikasi', value: 'Anchor Penggantung Dak Beton' }
      ]
    }
  ]

  // 5-step installation
  const installationSteps: string[] = [
    'Tentukan garis elevasi ketinggian plafon pada dinding ruangan menggunakan waterpass selang atau laser level, lalu buat garis sipatan kapur keliling.',
    'Pasang profil Wall Angle Kencana mengikuti garis sipatan perimeter dinding menggunakan paku beton atau sekrup fischer setiap jarak 40-50 cm.',
    'Gantung batang utama Hollow 40x40 Kencana ke dak lantai beton menggunakan kawat gantungan atau rod drat dengan jarak interval 100-120 cm.',
    'Pasang batang pembagi Hollow 20x40 Kencana melintang di bawah batang utama dengan pola modul 60x60 cm atau 60x120 cm, lalu kencangkan titik temu dengan sekrup wafer head.',
    'Pasang lembaran penutup papan gypsum atau kalsiboard menggunakan sekrup drywall Kencana secara staggered (selang-seling), lalu tutup nat sambungan dengan paper tape dan compound.'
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

