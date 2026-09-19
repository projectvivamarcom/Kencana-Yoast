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

export const useShadowLineProduct = () => {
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
    title: 'Shadow Line',
    category: 'Shadow Line',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/proyek-hollow-plafon.jpg',
    horizontalProductImage: '/assets/struktural/prod-sub-plafon-shadow-line.webp',
    model3dUrl: '/assets/struktural/Shadow-Line.glb',
    introHeading: 'Shadow Line KENCANA® Solusi Rangka Plafon Celah Tali Air Presisi',
    introDescription:
      'Shadow Line KENCANA® adalah profil baja ringan berbentuk Z yang dirancang khusus untuk menciptakan efek celah tali air (shadow line) rapi dan modern di sekeliling dinding tepi plafon. Membantu mencegah retak rambut akibat muai susut dinding dan memberikan kesan plafon melayang (floating ceiling) yang mewah.',
    technicalDrawingImage: '/assets/img/spesifikasi-rangka-plafon.png',
    technicalBannerBg: '/assets/struktural/exp-plafon-shadow.jpg',
    technicalBannerText:
      'Profil Z presisi tinggi KENCANA® memberikan aksen bayangan arsitektural yang konsisten, tahan korosi, dan mempercantik interior tanpa risiko retak perimeter.'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Aksen Tali Air',
      title: 'Efek Shadow Line 10x10 mm',
      description:
        'Menghasilkan celah estetis 1 cm seragam di sekeliling ruangan, menciptakan kesan plafon melayang yang modern dan minimalis.',
      image: '/assets/struktural/prod-sub-plafon-shadow-line.webp',
      imageAlt: 'Shadow Line Kencana Celah Tali Air'
    },
    {
      id: 'showcase-2',
      badge: 'Anti Retak Sudut',
      title: 'Mencegah Retak Rambut',
      description:
        'Mengeliminir pertemuan langsung antara papan gypsum dengan dinding acian, mencegah retak rambut pada sambungan perimeter akibat getaran atau pergerakan struktur.',
      image: '/assets/struktural/exp-plafon-shadow.jpg',
      imageAlt: 'Shadow Line Anti Retak Sudut'
    },
    {
      id: 'showcase-3',
      badge: 'Tahan Karat',
      title: 'Lapisan Baja Zinium® G550',
      description:
        'Terbuat dari baja lapis aluminium-zinc berdaya tahan tinggi yang tidak memuai, anti lapuk, dan tahan korosi dalam kelembaban tinggi.',
      image: '/assets/struktural/proyek-hollow-plafon.jpg',
      imageAlt: 'Shadow Line Tahan Karat'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics: RoofingMetric[] = [
    { label: 'Celah Tali Air', value: '10 × 10 mm' },
    { label: 'Panjang Standar', value: '3.00 Meter' },
    { label: 'Pilihan Tebal', value: '0.35 – 0.50 mm' },
    { label: 'Bentuk Penampang', value: 'Profil Z Presisi' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Dimensi Celah', value: '10 mm × 10 mm (Efek Bayangan Melayang)' },
    { label: 'Panjang Standar', value: '3.00 Meter (*Custom potongan tersedia)' },
    { label: 'Fungsi Arsitektural', value: 'Mencegah Retak Sudut Perimeter Dinding', isHighlight: true }
  ]

  const coreSpecs = [
    { label: 'Material', value: 'Zinium® G550', sub: 'Tegangan leleh minimum 5500 kg/cm²' },
    { label: 'SNI Material', value: '4096:2007 & SNI 8399:2017' },
    { label: 'Panjang Standar', value: '3.00 Meter' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Shadow Line KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Plafon / Shadow Line Z Profile' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® G550 Berkekuatan Tarik Tinggi' },
    { label: 'SNI Material', value: 'SNI 4096:2007 / SNI 8399:2017' },
    { label: 'Lapisan Pelindung', value: 'Aluminium-Zinc (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Dimensi Penampang', value: 'Profil Z (Celah Tali Air 10 mm x 10 mm)' },
    { label: 'Panjang Standar', value: '3.00 Meter' },
    { label: 'Pilihan Ketebalan', value: '0.35 mm | 0.40 mm | 0.45 mm | 0.50 mm' },
    { label: 'Aplikasi Pemasangan', value: 'Perimeter keliling tepi dinding untuk gypsum / board' },
    { label: 'Sifat Material', value: 'Anti rayap, anti lapuk, tahan api, tidak memuai/susut' }
  ]

  // 8 pure-code Features matching Gambar 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Celah Tali Air Presisi',
      description:
        'Menciptakan celah bayangan 10×10 mm yang seragam dan lurus tanpa perlu pengerjaan manual acian yang rumit.',
      iconName: 'Settings2'
    },
    {
      id: 'feat-2',
      title: 'Mencegah Retak Sudut',
      description:
        'Memisahkan bidang plafon dari pergerakan dinding struktural sehingga mencegah retak rambut di sepanjang sudutan.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Tahan Karat & Korosi',
      description:
        'Lapisan Zinium® Galvalum memberikan perlindungan maksimal dari kelembaban dinding dan tetesan air atap.',
      iconName: 'Layers'
    },
    {
      id: 'feat-4',
      title: 'Kuat & Kokoh (G550)',
      description:
        'Menggunakan baja berkekuatan tarik tinggi G550 sehingga profil tetap kaku, lurus, dan tidak mudah bengkok.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-5',
      title: 'Instalasi Mudah & Cepat',
      description:
        'Pemasangan cukup dibaut dynabolt / sekrup ke dinding, menghemat waktu tukang dan mempermudah leveling.',
      iconName: 'Wrench'
    },
    {
      id: 'feat-6',
      title: 'Anti Rayap & Jamur',
      description:
        'Material 100% baja yang kebal dari serbuan rayap, kutu kayu, dan tidak lapuk oleh rembesan jamur air.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-7',
      title: 'Tampilan Minimalis Modern',
      description:
        'Menghilangkan kebutuhan lis profil konvensional gips yang tebal, memberikan nuansa arsitektur modern.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-8',
      title: 'Presisi Sudut Roll-Forming',
      description:
        'Diproduksi dengan mesin roll-forming berakurasi tinggi dengan toleransi tekukan sangat ketat.',
      iconName: 'Award'
    }
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Shadow Line 10×10 Standar (0.35 mm)',
      code: 'SHAD-1010-STD',
      lebarEfektif: '10 mm (Celah Tali Air)',
      tinggiGelombang: '10 mm (Kedalaman Celah)',
      aplikasi: 'Panjang 3.00 M — Pilihan minimalis untuk rumah tinggal, kamar tidur, dan apartemen.'
    },
    {
      name: 'Shadow Line 10×10 Medium (0.40 – 0.45 mm)',
      code: 'SHAD-1010-MED',
      lebarEfektif: '10 mm (Celah Tali Air)',
      tinggiGelombang: '10 mm (Kedalaman Celah)',
      aplikasi: 'Panjang 3.00 M — Profil kokoh untuk area komersial, gedung kantor, ruko, dan koridor ruang publik.'
    },
    {
      name: 'Shadow Line 10×10 Heavy Duty (0.50 mm)',
      code: 'SHAD-1010-HD',
      lebarEfektif: '10 mm (Celah Tali Air)',
      tinggiGelombang: '10 mm (Kedalaman Celah)',
      aplikasi: 'Panjang 3.00 M — Profil ekstra rigid untuk hotel bintang lima, mall, auditorium, dan bangunan bertingkat.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Hollow Plafon KENCANA® 20×40',
      subtitle: 'Rangka Batang Utama Penggantung Presisi',
      image: '/assets/struktural/prod-sub-plafon-hollow.webp',
      badge: 'Rangka Utama',
      description:
        'Batang hollow pengaku dan pembagi jarak rangka plafon yang disambung secara presisi ke bibir Shadow Line.',
      specs: [
        { label: 'Dimensi', value: '20 × 40 mm' },
        { label: 'Panjang', value: '4.00 Meter' },
        { label: 'Material', value: 'Zinium® G550' }
      ]
    },
    {
      name: 'Wall Angle KENCANA® 20×20',
      subtitle: 'Siku Perimeter Alternatif Tanpa Celah',
      image: '/assets/struktural/prod-sub-plafon-wall-angle.webp',
      badge: 'Perimeter Siku',
      description:
        'Siku penumpu perimeter dinding untuk bagian ruangan atau area plafon yang tidak menggunakan celah tali air.',
      specs: [
        { label: 'Dimensi', value: '20 × 20 mm' },
        { label: 'Panjang', value: '3.00 Meter' },
        { label: 'Material', value: 'Zinium® G550' }
      ]
    },
    {
      name: 'Drywall Screw / Sekrup Gypsum',
      subtitle: 'Sekrup Khusus Papan Partisi & Plafon',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Rangka',
      description:
        'Sekrup berkepala bugle tajam dengan black phosphated coating, mengikat kuat papan gypsum ke rangka tanpa meleset.',
      specs: [
        { label: 'Ukuran', value: '6 × 1" | 6 × 1¼"' },
        { label: 'Tipe Kepala', value: 'Bugle Head Sharp' },
        { label: 'Finishing', value: 'Black Phosphate' }
      ]
    },
    {
      name: 'Joint Tape & Compound Gypsum',
      subtitle: 'Pita & Pasta Perapian Sambungan',
      image: '/assets/struktural/exp-plafon-sambungan.jpg',
      badge: 'Finishing Plafon',
      description:
        'Pita kertas berpori dan compound kompon perata untuk menyempurnakan pertemuan batas gypsum dan celah shadow line.',
      specs: [
        { label: 'Tipe Pita', value: 'Perforated Paper Tape' },
        { label: 'Pasta', value: 'Compound Serat Halus' },
        { label: 'Aplikasi', value: 'Perapian Nat Sambungan' }
      ]
    }
  ]

  // 5 Installation Steps
  const installationSteps: string[] = [
    'Tentukan garis elevasi ketinggian plafon pada sekeliling dinding ruangan menggunakan laser level atau waterpass selang, lalu tandai batas penempatan celah.',
    'Pasang profil Shadow Line KENCANA® mengikuti garis elevasi dinding menggunakan sekrup fischer atau paku beton pada setiap jarak interval 40-50 cm.',
    'Rakit rangka utama Hollow 40x40 dan hollow pembagi 20x40 KENCANA® dengan pola modul standar 60x60 cm, lalu kaitkan ujung batang ke penumpu Shadow Line.',
    'Pasang lembaran papan gypsum ke rangka hollow menggunakan drywall screw. Posisikan tepi papan tepat bersandar pada bibir dalam profil Shadow Line.',
    'Rapikan pertemuan papan gypsum dengan joint tape & compound. Lindungi celah tali air 10x10 mm menggunakan masking tape sebelum pengecatan akhir.'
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

