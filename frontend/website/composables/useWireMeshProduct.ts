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

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  const productData = {
    title: 'Wire Mesh',
    category: 'Wire Mesh',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Struktural Decking',
    subCategoryUrl: '/produk-sub-struktural-struktural-decking',
    heroBgImage: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    horizontalProductImage: '/assets/struktural/prod-sub-decking-wiremesh.webp',
    model3dUrl: '/assets/struktural/Floordeck.glb',
    introHeading: 'Wire Mesh KENCANA® Jaring Baja Las Tulangan Pelat Beton SNI',
    introDescription:
      'Kawat baja yang dilas listrik membentuk jaring (Wire Mesh) berfungsi sebagai tulangan untuk Beton atau yang sering dikenal dengan istilah Cor (Concrete). Menghadirkan kekuatan tarik tinggi, kerapian spasi jaring presisi, serta memangkas waktu pengerjaan pembesian tulangan pelat lantai hingga 50% dibanding anyaman manual.',
    technicalDrawingImage: '/assets/struktural/spek-wiremesh.png',
    technicalBannerBg: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    technicalBannerText:
      'Wire Mesh KENCANA® bersertifikasi SNI 07-0663-1995 berbahan baja mutu tinggi U-50, memberikan kekuatan tulangan tarik dan anti retak susut pelat lantai beton optimal.'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Mutu Baja U-50',
      title: 'Tegangan Leleh Karakteristik Tinggi',
      description:
        'Dibuat dari kawat baja berkekuatan tarik tinggi mutu U-50 (tegangan leleh minimum 5000 kg/cm²), menjamin ketahanan lentur dan kapasitas beban pelat lantai beton.',
      image: '/assets/struktural/prod-sub-decking-wiremesh.webp',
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

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics: RoofingMetric[] = [
    { label: 'Diameter Kawat', value: 'M4 – M12 (4–12 mm)' },
    { label: 'Ukuran Lembar', value: '2.10 × 5.40 Meter' },
    { label: 'Spasi Anyaman', value: '150 × 150 mm' },
    { label: 'Mutu Baja', value: 'Baja U-50 SNI' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Standar Mutu', value: 'SNI 07-0663-1995 (Jaring Kawat Baja Las)' },
    { label: 'Tegangan Leleh', value: 'Minimum 5000 kg/cm² (Baja Mutu Tinggi U-50)' },
    { label: 'Format Pasokan', value: 'Lembaran (Sheet 2.1×5.4 m) & Gulungan (Roll)' },
    { label: 'Fungsi Struktural', value: 'Tulangan Negatif & Anti Retak Susut Pelat Cor', isHighlight: true }
  ]

  const coreSpecs = [
    { label: 'Material', value: 'Baja U-50', sub: 'Tegangan leleh minimum 5000 kg/cm²' },
    { label: 'SNI Material', value: 'SNI 07-0663-1995' },
    { label: 'Ukuran Lembar', value: '2.10 × 5.40 Meter' },
    { label: 'Spasi Anyaman', value: '150 × 150 mm' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Wire Mesh KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Struktural Decking / Welded Wire Mesh' },
    { label: 'Bahan Baku', value: 'Kawat Baja Ulir / Polos Mutu Tinggi U-50' },
    { label: 'SNI Material', value: 'SNI 07-0663-1995 / SNI 03-0720-1989' },
    { label: 'Tegangan Leleh (fy)', value: 'Minimum 5000 kg/cm² (500 MPa)' },
    { label: 'Pilihan Diameter (d)', value: 'M4 | M5 | M6 | M7 | M8 | M9 | M10 | M11 | M12' },
    { label: 'Ukuran Lembaran', value: '2.10 Meter × 5.40 Meter' },
    { label: 'Ukuran Gulungan (Roll)', value: '2.10 Meter × 54.00 Meter (Khusus M4 – M6)' },
    { label: 'Jarak Spasi Jaring', value: '150 mm × 150 mm (Presisi Pengelasan Elektrik)' },
    { label: 'Aplikasi Proyek', value: 'Tulangan pelat lantai cor floordeck, jalan beton, saluran air & dinding penahan' }
  ]

  // 8 pure-code Features matching Gambar 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Kawat Baja Mutu Tinggi U-50',
      description:
        'Tegangan leleh karakteristik 5000 kg/cm² memberikan kapasitas lentur dan daya tarik tinggi pada struktur pelat beton.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-2',
      title: 'Pengelasan Elektrik Presisi SNI',
      description:
        'Setiap titik persilangan kawat dilas listrik otomatis berdaya tinggi yang tahan terhadap gaya geser puntir beton.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Hemat Waktu Kerja hingga 50%',
      description:
        'Tinggal digelar langsung di atas floordeck tanpa perlu proses potong dan anyam kawat manual yang lambat.',
      iconName: 'Coins'
    },
    {
      id: 'feat-4',
      title: 'Mencegah Retak Rambut Pelat',
      description:
        'Menyerap tegangan susut termal beton basah saat proses pengerasan sehingga pelat lantai bebas dari retak susut.',
      iconName: 'Layers'
    },
    {
      id: 'feat-5',
      title: 'Akurasi Spasi 150×150 mm',
      description:
        'Jarak antar kawat konsisten dan presisi, memastikan distribusi beban struktural merata di seluruh bentang lantai.',
      iconName: 'Settings2'
    },
    {
      id: 'feat-6',
      title: 'Mengurangi Kawat Bendrat',
      description:
        'Mengurangi pemakaian kawat ikat bendrat hingga 80%, menghemat anggaran material pembantu dan tenaga kerja.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-7',
      title: 'Format Lembar & Gulungan',
      description:
        'Tersedia format lembaran (sheet 2.1×5.4 m) untuk lantai bertingkat dan gulungan (roll 2.1×54 m) untuk area luas.',
      iconName: 'Award'
    },
    {
      id: 'feat-8',
      title: 'Teruji Beban & Bersertifikat SNI',
      description:
        'Memenuhi ketentuan standar SNI 07-0663-1995 untuk jaring kawat baja las sebagai tulangan beton teruji.',
      iconName: 'FileCheck'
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
      image: '/assets/struktural/card-terkait-kanalum.png',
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

