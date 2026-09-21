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

export const useWireMeshProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'netral-zinium',
      name: 'Netral',
      description: 'Warna Netral Alami Zinium® KENCANA®',
      bgPattern: '/assets/struktural/swatch-netral.png',
      maskImage: '/assets/struktural/swatch-netral.png'
    }
  ]

  const productData = {
    title: 'Wire Mesh',
    category: 'Wire Mesh',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Struktural Decking',
    subCategoryUrl: '/produk-sub-struktural-struktural-decking',
    heroBgImage: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    horizontalProductImage: '/assets/struktural/card-clean-wiremesh.png',
    model3dUrl: '/assets/struktural/wiremesh.glb',
    has3dModel: true,
    productImage: '/assets/struktural/wiremesh-3d.png',
    introHeading: 'Wire Mesh',
    introDescription:
      'Kawat baja yang dilas listrik membentuk jaring (Wire Mesh) Wiremesh berfungsi sebagai tulangan untuk Beton atau yang sering dikenal dengan istilah "Cor" (Concrete). Sebagai tulangan untuk Beton atau yang sering dikenal dengan istilah "Cor" (Concrete).',
    technicalDrawingImage: '/assets/struktural/spek-wiremesh.png',
    technicalBannerBg: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    technicalBannerText:
      'Sebagai tulangan untuk Beton atau yang sering dikenal dengan istilah "Cor" (Concrete)'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Mutu Baja U-50',
      title: 'Tegangan Leleh Karakteristik Tinggi',
      description:
        'Dibuat dari kawat baja berkekuatan tarik tinggi mutu U-50 (tegangan leleh minimum 5000 kg/cm²), menjamin ketahanan lentur dan kapasitas beban pelat lantai beton.',
      image: '/assets/struktural/wiremesh-3d.png',
      imageAlt: 'Wire Mesh Kencana Mutu U-50'
    },
    {
      id: 'showcase-2',
      badge: 'Las Elektrik Presisi',
      title: 'Spasi Anyaman Presisi 150×150 mm',
      description:
        'Proses pengelasan listrik otomatis di setiap titik silang menghasilkan ikatan geser las kuat sesuai standar SNI dan jarak antar kawat seragam.',
      image: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
      imageAlt: 'Wire Mesh Las Elektrik Presisi'
    },
    {
      id: 'showcase-3',
      badge: 'Efisiensi Waktu',
      title: 'Hemat Waktu Kerja hingga 50%',
      description:
        'Format lembaran siap pasang langsung digelar di atas floordeck tanpa perlu menganyam dan mengikat kawat bendrat satu per satu secara manual.',
      image: '/assets/struktural/exp-decking-lantai-dua.jpg',
      imageAlt: 'Wire Mesh Hemat Waktu Kerja'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2 & WordPress spesifikasi
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '-' },
    { label: 'Tinggi', value: '-' },
    { label: 'Panjang', value: '-' },
    { label: 'Diameter', value: '4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box & WordPress
  const compactSpecs = [
    { label: 'Material', value: 'Zinium® G550' },
    { label: 'SNI Material', value: '4096:2007' },
    { label: 'Fungsi Utama', value: 'Tulangan Beton / Cor (Concrete)', isHighlight: true },
    { label: 'Pilihan Diameter', value: '4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12' }
  ]

  const coreSpecs = [
    { label: 'Material', value: 'Zinium® G550', sub: 'Baja Mutu Tinggi KENCANA®' },
    { label: 'SNI Material', value: '4096:2007' },
    { label: 'Fungsi', value: 'Tulangan untuk Beton / Cor (Concrete)' },
    { label: 'Diameter', value: '4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Wire Mesh KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Struktural Decking / Wire Mesh' },
    { label: 'Material', value: 'Zinium® G550' },
    { label: 'SNI Material', value: '4096:2007' },
    { label: 'Standar Fabrikasi', value: 'SNI 07-0663-1995 (Jaring Kawat Baja Las)' },
    { label: 'Pilihan Diameter', value: '4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12' },
    { label: 'Ukuran Lembaran', value: '2.10 Meter × 5.40 Meter' },
    { label: 'Ukuran Gulungan (Roll)', value: '2.10 Meter × 54.00 Meter' },
    { label: 'Jarak Spasi Jaring', value: '150 mm × 150 mm (Las Elektrik Otomatis)' },
    { label: 'Aplikasi Proyek', value: 'Tulangan untuk Beton / Cor (Concrete), pelat lantai floordeck, jalan, saluran air' }
  ]

  // 8 pure-code Features matching WordPress live content & Gambar 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Penyambungan',
      description:
        'Memudahkan dalam proses penyambungan dan penataan tulangan antar lembaran pada pelat lantai beton.',
      iconName: 'Link2'
    },
    {
      id: 'feat-2',
      title: 'Mudah Dipasang',
      description:
        'Praktis dan cepat digelar di atas floordeck atau bekisting tanpa perlu merangkai tulangan secara manual.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-3',
      title: 'Lebih Praktis dan Tahan Lama',
      description:
        'Menghemat waktu pengerjaan proyek dan memberikan daya tahan struktural jangka panjang yang andal.',
      iconName: 'Clock'
    },
    {
      id: 'feat-4',
      title: 'Anti Karat dan Tahan Lama',
      description:
        'Memakai bahan baku berkualitas tinggi standar SNI yang tahan terhadap korosi dan oksidasi lingkungan.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: 'Kawat Baja Las Listrik',
      description:
        'Kawat baja yang dilas listrik presisi membentuk jaring (Wire Mesh) dengan ikatan geser kuat di setiap persilangan.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-6',
      title: 'Tulangan Beton / Cor',
      description:
        'Wiremesh berfungsi sebagai tulangan utama untuk Beton atau yang sering dikenal dengan istilah Cor (Concrete).',
      iconName: 'Layers'
    },
    {
      id: 'feat-7',
      title: 'Pilihan Diameter 4 - 12 mm',
      description:
        'Tersedia pilihan diameter kawat lengkap (4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12) sesuai perhitungan struktur.',
      iconName: 'Settings2'
    },
    {
      id: 'feat-8',
      title: 'Mencegah Retak Susut Beton',
      description:
        'Menyerap tegangan susut beton basah saat hidrasi semen untuk mencegah timbulnya retak rambut pada permukaan lantai.',
      iconName: 'Award'
    }
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Wire Mesh M6 (Diameter 6.0 mm)',
      code: 'WM-M6-SNI',
      lebarEfektif: '2.10 Meter (Lebar Lembar)',
      tinggiGelombang: '6.0 mm (Diameter Kawat)',
      aplikasi: 'Ukuran 2.1×5.4 M — Tulangan pelat lantai cor rumah tinggal 2 lantai, ruko bertingkat, dan garasi.'
    },
    {
      name: 'Wire Mesh M8 (Diameter 8.0 mm)',
      code: 'WM-M8-SNI',
      lebarEfektif: '2.10 Meter (Lebar Lembar)',
      tinggiGelombang: '8.0 mm (Diameter Kawat)',
      aplikasi: 'Ukuran 2.1×5.4 M — Gedung perkantoran bertingkat, hotel, rumah sakit, dan pelat lantai beban menengah.'
    },
    {
      name: 'Wire Mesh M10 (Diameter 10.0 mm)',
      code: 'WM-M10-SNI',
      lebarEfektif: '2.10 Meter (Lebar Lembar)',
      tinggiGelombang: '10.0 mm (Diameter Kawat)',
      aplikasi: 'Ukuran 2.1×5.4 M — Mezanin pabrik industri berat, jalan beton pergudangan logistik, dan lantai basement.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Ecodeck 1000 Floordeck',
      subtitle: 'Plat Bondek Komposit Sirip Pengaku',
      image: '/assets/struktural/prod-sub-decking-ecodeck.webp',
      badge: 'Floordeck 1000',
      description:
        'Plat floordeck gelombang komposit sebagai dudukan dasar pengecoran yang dipasangi wire mesh di atasnya.',
      specs: [
        { label: 'Lebar', value: '1000 mm' },
        { label: 'Tinggi', value: '45 mm' },
        { label: 'Material', value: 'Zinium® G550' }
      ]
    },
    {
      name: 'KF-620 Floordeck',
      subtitle: 'Floordeck Bentang Lebar Beban Berat',
      image: '/assets/struktural/prod-sub-decking-kf620.webp',
      badge: 'Floordeck 620',
      description:
        'Plat floordeck bentang lebar beban berat dengan tinggi gelombang 54 mm yang hemat cor beton hingga 18.31%.',
      specs: [
        { label: 'Lebar', value: '620 mm' },
        { label: 'Tinggi', value: '54 mm' },
        { label: 'Hemat Cor', value: '18.31%' }
      ]
    },
    {
      name: 'Beton Tahu / Cakar Ayam Spacer',
      subtitle: 'Pengatur Selimut Beton Tulangan',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Spacer Pelat',
      description:
        'Dudukan penopang untuk menjaga posisi wire mesh tetap berada di elevasi atas (selimut beton 2-3 cm).',
      specs: [
        { label: 'Tinggi', value: '20 – 30 mm' },
        { label: 'Bahan', value: 'Mortar Beton Padat' },
        { label: 'Fungsi', value: 'Jarak Selimut Cor' }
      ]
    },
    {
      name: 'Kawat Bendrat Pengikat Sambungan',
      subtitle: 'Kawat Pengikat Overlap Jaring',
      image: '/assets/greenhouse/acc-kawat-las.webp',
      badge: 'Kawat Pengikat',
      description:
        'Kawat lunak hitam untuk mengikat sambungan lewatan (overlapping 15 cm) antar lembar wire mesh.',
      specs: [
        { label: 'Diameter', value: 'BWG 21 (0.8 mm)' },
        { label: 'Sifat', value: 'Lunak & Ulet' },
        { label: 'Aplikasi', value: 'Overlap Sambungan' }
      ]
    }
  ]

  // 5-step installation
  const installationSteps: string[] = [
    'Pastikan lembaran floordeck telah terpasang rapi di atas balok penumpu dan area kerja telah bersih dari kotoran.',
    'Gelar lembaran Wire Mesh KENCANA® di atas floordeck secara melintang terhadap arah gelombang plat.',
    'Pasang sambungan lewatan (overlapping) antar lembar wire mesh minimum 1-2 spasi kotak (15 cm) lalu ikat dengan kawat bendrat.',
    'Pasang beton tahu atau cakar ayam spacer pada jarak teratur agar posisi wire mesh terangkat setinggi selimut beton rencana (2-3 cm).',
    'Lakukan penuangan adukan beton cor secara merata sambil memastikan lembaran wire mesh tidak terinjak sampai menempel ke dasar plat.'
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

