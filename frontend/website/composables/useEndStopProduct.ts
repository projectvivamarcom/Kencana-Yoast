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

export const useEndStopProduct = () => {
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
    title: 'End Stop',
    category: 'End Stop',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Struktural Decking',
    subCategoryUrl: '/produk-sub-struktural-struktural-decking',
    heroBgImage: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    horizontalProductImage: '/assets/struktural/prod-sub-decking-endstop.webp',
    model3dUrl: '/assets/struktural/Floordeck.glb',
    introHeading: 'End Stop KENCANA® Pelat Penutup Ujung Cor Floordeck Presisi',
    introDescription:
      'End Stop KENCANA hadir sebagai komponen pendukung dek lantai yang berfungsi untuk menutup bagian ujung gelombang plat floordeck. Komponen ini mencegah adukan beton cor agar tidak tumpah atau merembes keluar saat proses pengecoran berlangsung, sehingga hasil pengecoran menjadi lebih rapi, efisien, dan sesuai dengan volume yang diinginkan.',
    technicalDrawingImage: '/assets/struktural/spek-endstop.png',
    technicalBannerBg: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    technicalBannerText:
      'Pelat End Stop KENCANA® berbahan Zinium® G550, dirancang presisi untuk menutup rongga gelombang floordeck dan mencegah luberan semen cor.'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Penutup Ujung',
      title: 'Mencegah Luberan Semen Cor',
      description:
        'Menutup rapat celah ujung gelombang floordeck pada perbatasan balok, mencegah cairan semen beton basah merembes atau tumpah ke lantai bawah.',
      image: '/assets/struktural/prod-sub-decking-endstop.webp',
      imageAlt: 'End Stop Kencana Penutup Ujung'
    },
    {
      id: 'showcase-2',
      badge: 'Kerapian Tepi',
      title: 'Hasil Pengecoran Rapi & Presisi',
      description:
        'Memberikan batas tepi cor beton yang rata, lurus, dan padat sempurna tanpa perlu pembongkaran bekisting papan kayu tepi yang rumit.',
      image: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
      imageAlt: 'End Stop Hasil Pengecoran Rapi'
    },
    {
      id: 'showcase-3',
      badge: 'Anti Karat Zinium®',
      title: 'Material Baja Zinium® G550',
      description:
        'Dibuat dari baja lapis seng-aluminium mutu tinggi yang tahan korosi dan memiliki kekakuan prima menahan tekanan beton basah.',
      image: '/assets/struktural/exp-decking-lantai-dua.jpg',
      imageAlt: 'End Stop Tahan Karat Zinium'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Sisi', value: '1000 mm & 620 mm' },
    { label: 'Tinggi Penutup', value: '45 mm & 54 mm' },
    { label: 'Panjang Standar', value: 'Sesuai Profil Decking' },
    { label: 'Pilihan Tebal', value: '0.60 – 1.00 mm' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Lapisan Pelindung', value: 'Zinium® G550 Tahan Karat' },
    { label: 'Fungsi Utama', value: 'Penutup Ujung Gelombang Floordeck' },
    { label: 'Kompatibilitas', value: 'Ecodeck 1000 & KF-620 Kencana' },
    { label: 'Keunggulan Kerja', value: 'Mencegah Luberan Semen Cor & Hasil Rapi', isHighlight: true }
  ]

  const coreSpecs = [
    { label: 'Material', value: 'Zinium® G550', sub: 'Tegangan leleh minimum 5500 kg/cm²' },
    { label: 'SNI Material', value: '4096:2007 & SNI 8399:2017' },
    { label: 'Tinggi Penutup', value: '45 mm & 54 mm' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'End Stop Floordeck KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Struktural Decking / Endstop Profil' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® G550 Berkekuatan Tarik Tinggi' },
    { label: 'SNI Material', value: 'SNI 4096:2007 / SNI 8399:2017' },
    { label: 'Pilihan Tinggi Profil', value: '45 mm (Ecodeck 1000) & 54 mm (KF-620)' },
    { label: 'Pilihan Lebar', value: '1000 mm & 620 mm (Custom)' },
    { label: 'Pilihan Ketebalan', value: '0.60 mm | 0.65 mm | 0.70 mm | 0.75 mm | 1.00 mm' },
    { label: 'Fungsi Aplikasi', value: 'Penyekat tepi batas cor pelat floordeck pada balok' },
    { label: 'Sifat Material', value: 'Tahan korosi, kaku, presisi lekuk 90°, tidak berkarat' }
  ]

  // 8 pure-code Features matching Gambar 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Penutup Ujung Gelombang Presisi',
      description:
        'Ditekuk dengan profil yang pas menutup celah gelombang floordeck secara sempurna tanpa celah longgar.',
      iconName: 'Settings2'
    },
    {
      id: 'feat-2',
      title: 'Mencegah Semen Cor Tumpah / Bocor',
      description:
        'Menahan adukan semen beton basah agar tidak merembes atau tumpah ke celah balok saat pemadatan vibrator.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Hemat Beton & Minimalkan Ceceran',
      description:
        'Memastikan seluruh volume semen cor tetap berada di atas pelat floordeck sesuai takaran rencana struktural.',
      iconName: 'Coins'
    },
    {
      id: 'feat-4',
      title: 'Pemasangan Sangat Cepat & Mudah',
      description:
        'Cukup diselipkan dan disekrup menggunakan SDS ke ujung lembar floordeck, hanya butuh hitungan menit.',
      iconName: 'Wrench'
    },
    {
      id: 'feat-5',
      title: 'Hilangkan Bekisting Kayu Tepi',
      description:
        'Menghilangkan kebutuhan papan bekisting kayu tepi yang memakan waktu pembuatan dan pembongkaran.',
      iconName: 'Layers'
    },
    {
      id: 'feat-6',
      title: 'Tahan Karat Lapisan Zinium®',
      description:
        'Lapisan aluminium seng Zinium® melindungi pelat dari oksidasi dan kelembaban adukan beton cor basah.',
      iconName: 'Award'
    },
    {
      id: 'feat-7',
      title: 'Presisi Siku Tekukan Roll-Forming',
      description:
        'Diproduksi mesin roll-forming presisi tinggi menghasilkan ketegaklurusan siku 90° yang lurus sempurna.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-8',
      title: 'Kuat Menahan Beban Tekan Beton',
      description:
        'Material baja keras G550 tidak melembung atau bengkok saat menahan dorongan tekanan beton basah.',
      iconName: 'FileCheck'
    }
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'End Stop 45 (Untuk Ecodeck 1000)',
      code: 'ENDSTOP-45',
      lebarEfektif: '1000 mm (Lebar Lembar)',
      tinggiGelombang: '45 mm (Tinggi Gelombang)',
      aplikasi: 'Penutup ujung gelombang pelat bondek Ecodeck 1000 pada batas balok tepi beton/baja.'
    },
    {
      name: 'End Stop 54 (Untuk KF-620)',
      code: 'ENDSTOP-54',
      lebarEfektif: '620 mm (Lebar Lembar)',
      tinggiGelombang: '54 mm (Tinggi Gelombang)',
      aplikasi: 'Penutup ujung gelombang pelat floordeck KF-620 bentang lebar beban berat.'
    },
    {
      name: 'End Stop Custom Profil',
      code: 'ENDSTOP-CUST',
      lebarEfektif: 'Sesuai Pesanan Proyek',
      tinggiGelombang: 'Custom 45 – 60 mm',
      aplikasi: 'Dibuat khusus mengikuti dimensi penampang balok atau tepi cantilever khusus proyek.'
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
        'Plat floordeck berprofil sirip pengaku lebar efektif 1000 mm yang dipasangi End Stop 45 pada ujungnya.',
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
        'Plat floordeck berkekuatan tinggi dengan tinggi gelombang 54 mm yang dipasangi End Stop 54.',
      specs: [
        { label: 'Lebar', value: '620 mm' },
        { label: 'Tinggi', value: '54 mm' },
        { label: 'Hemat Cor', value: 'Hingga 18.31%' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) 8×13 / 10×16',
      subtitle: 'Sekrup Pengunci End Stop ke Floordeck',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Sekrup',
      description:
        'Sekrup berkepala wafer atau truss head dengan mata bor tajam untuk mengunci bibir End Stop ke floordeck.',
      specs: [
        { label: 'Ukuran', value: '8 × 13 mm / 10 × 16 mm' },
        { label: 'Mata Bor', value: 'Sharp Point SDS' },
        { label: 'Finishing', value: 'Zinc Plated Coated' }
      ]
    },
    {
      name: 'Wire Mesh M6 – M8',
      subtitle: 'Jaring Kawat Tulangan Cor Pelat',
      image: '/assets/struktural/prod-sub-decking-wiremesh.webp',
      badge: 'Tulangan Cor',
      description:
        'Jaring kawat baja las sebagai tulangan atas pelat beton cor yang dipasang di atas floordeck.',
      specs: [
        { label: 'Diameter', value: 'M6 | M7 | M8' },
        { label: 'Spasi', value: '150 × 150 mm' },
        { label: 'Mutu', value: 'Baja U-50 SNI' }
      ]
    }
  ]

  // 5-step installation
  const installationSteps: string[] = [
    'Pastikan seluruh lembaran floordeck (Ecodeck atau KF-620) telah terpasang dan terkunci kencang pada balok penumpu.',
    'Posisikan pelat End Stop KENCANA® pada ujung lembaran floordeck yang menghadap ke luar tepi balok.',
    'Rapatkan lekukan End Stop tepat mengikuti bentuk profil lembah dan puncak gelombang floordeck.',
    'Kencangkan End Stop ke rusuk floordeck menggunakan sekrup SDS pada setiap jarak 30-40 cm agar terkunci rapat.',
    'Periksa kembali sambungan tepi untuk memastikan tidak ada celah terbuka sebelum adukan beton cor dituang.'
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

