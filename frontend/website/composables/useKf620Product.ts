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

export const useKf620Product = () => {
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
    title: 'KF-620',
    category: 'KF-620',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Struktural Decking',
    subCategoryUrl: '/produk-sub-struktural-struktural-decking',
    heroBgImage: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    horizontalProductImage: '/assets/struktural/prod-sub-decking-kf620.webp',
    model3dUrl: '/assets/struktural/Ecodeck-Reborn.glb',
    has3dModel: true,
    productImage: '/assets/struktural/prod-sub-decking-kf620.webp',
    introHeading: 'KF-620 KENCANA® Floordeck Bentang Lebar Beban Berat',
    introDescription:
      'Dek Lantai Kencana memiliki motif sirip pengaku sebagai connnector yang dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah dicor. Dapat mencegah adanya getaran atau pergeseran beton. Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang.',
    technicalDrawingImage: '/assets/struktural/spek-kf-620.png',
    technicalBannerBg: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    technicalBannerText:
      'Floordeck KF-620 KENCANA® dengan motif sirip pengaku embossed connector, memberikan cengkeraman mekanis beton optimal dan menghemat volume cor hingga 18.31%.'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Sirip Connector',
      title: 'Emboss Sirip Pengaku Antigeser',
      description:
        'Motif sirip timbul di sepanjang rusuk gelombang KF 620 memberikan daya gigit mekanis kuat antara plat baja dan beton padat, mencegah slip dan lendutan getaran.',
      image: '/assets/struktural/prod-sub-decking-kf620.webp',
      imageAlt: 'KF 620 Kencana Sirip Pengaku'
    },
    {
      id: 'showcase-2',
      badge: 'Hemat Beton',
      title: 'Hemat Cor Beton hingga 18.31%',
      description:
        'Desain profil gelombang yang presisi mereduksi kubikasi semen cor tanpa mengurangi kapasitas daya dukung beban pelat lantai.',
      image: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
      imageAlt: 'KF 620 Hemat Cor Beton'
    },
    {
      id: 'showcase-3',
      badge: 'Zero Waste Bekisting',
      title: 'Tanpa Perancah Kayu Rumit',
      description:
        'KF 620 berfungsi ganda sebagai bekisting permanen sekaligus tulangan positif bawah pelat lantai, menghemat ratusan tiang perancah proyek.',
      image: '/assets/struktural/exp-decking-lantai-dua.jpg',
      imageAlt: 'KF 620 Tanpa Perancah Kayu'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2 & WordPress spesifikasi-18
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '620 mm' },
    { label: 'Tinggi Gelombang', value: '54 mm' },
    { label: 'Panjang Standar', value: 'Custom' },
    { label: 'Pilihan Tebal', value: '0.60 | 0.65 | 0.70 | 0.75 | 1.00 mm' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Lapisan Pelindung', value: 'Zinium® / Galvanis High-Tensile G550' },
    { label: 'Profil Permukaan', value: 'Motif Sirip Pengaku Embossed Connector' },
    { label: 'Efisiensi Cor', value: 'Hemat Beton hingga 18.31%' },
    { label: 'Kapasitas Beban', value: 'Heavy Duty Bentang Lebar Beban Berat (High-Rise)', isHighlight: true }
  ]

  const coreSpecs = [
    { label: 'Material', value: 'Zinium® G550', sub: 'Tegangan leleh minimum 5500 kg/cm²' },
    { label: 'SNI Material', value: '4096:2007 & SNI 8399:2017' },
    { label: 'Lebar Efektif', value: '620 mm' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KF 620 Floordeck KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Struktural Decking / Floordeck Plat Bondek' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® / Galvanis High Tensile G550 SNI' },
    { label: 'SNI Material', value: 'SNI 4096:2007 / SNI 8399:2017' },
    { label: 'Lebar Efektif', value: '620 mm' },
    { label: 'Tinggi Gelombang', value: '54 mm' },
    { label: 'Panjang Lembaran', value: 'Custom sesuai bentang balok proyek (Maksimum 12.00 Meter)' },
    { label: 'Pilihan Ketebalan', value: '0.60 mm | 0.65 mm | 0.70 mm | 0.75 mm | 1.00 mm' },
    { label: 'Profil Permukaan', value: 'Motif Sirip Pengaku Embossed Connector Penahan Geser Beton' },
    { label: 'Efisiensi Cor', value: 'Mereduksi kubikasi cor beton hingga 18.31%' },
    { label: 'Aplikasi Proyek', value: 'Gedung bertingkat tinggi, pabrik, pergudangan berat, jembatan & mezanin' }
  ]

  // 8 pure-code Features matching Gambar 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Motif Sirip Pengaku Connector',
      description:
        'Memberikan gigitan mekanis pada beton jauh lebih kuat dibanding produk lain, mencegah slip dan pergeseran pelat cor.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Menahan Luberan Air Beton Cor',
      description:
        'Kerapian lekukan profil menahan semen beton tidak bocor ke bawah sehingga hasil pengeringan beton padat sempurna.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Hemat Beton hingga 18.31%',
      description:
        'Lembah gelombang yang diperhitungkan secara presisi memangkas volume cor beton yang terbuang sia-sia.',
      iconName: 'Coins'
    },
    {
      id: 'feat-4',
      title: 'Zero Waste Bekisting & Irit Perancah',
      description:
        'Berfungsi sebagai bekisting permanen tanpa perlu banyak tiang penyangga kayu sehingga area bawah tetap bersih.',
      iconName: 'Building2'
    },
    {
      id: 'feat-5',
      title: 'Sistem Sambungan Anti Rembes',
      description:
        'Interlocking sambungan tepi antar lembar sangat rapat sehingga air semen tidak merembes saat proses pengecoran.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-6',
      title: 'Tahan Korosi Lapisan Zinium®',
      description:
        'Perlindungan paduan aluminium-seng menjamin ketahanan karat jangka panjang di bawah lantai yang tertutup.',
      iconName: 'Award'
    },
    {
      id: 'feat-7',
      title: 'Profil Kuat Bentang Lebar',
      description:
        'Tinggi gelombang 54 mm memberikan momen inersia tinggi yang andal untuk jarak bentang balok yang lebih panjang.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-8',
      title: 'Lulus Uji Pembebanan Struktur SNI',
      description:
        'Telah melalui pengujian lentur struktural resmi laboratorium teknik sipil dengan kapasitas beban sesuai standar.',
      iconName: 'FileCheck'
    }
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KF 620 Standar (0.60 – 0.70 mm)',
      code: 'KF620-STD',
      lebarEfektif: '620 mm (Lebar Lembar)',
      tinggiGelombang: '54 mm (Tinggi Gelombang)',
      aplikasi: 'Panjang Custom s/d 12 M — Lantai 2 rumah tinggal, ruko bertingkat, dan gedung sekolah.'
    },
    {
      name: 'KF 620 Medium (0.75 mm)',
      code: 'KF620-MED',
      lebarEfektif: '620 mm (Lebar Lembar)',
      tinggiGelombang: '54 mm (Tinggi Gelombang)',
      aplikasi: 'Panjang Custom s/d 12 M — Gedung perkantoran, rumah sakit, hotel, dan pusat perbelanjaan.'
    },
    {
      name: 'KF 620 Heavy Duty (1.00 mm)',
      code: 'KF620-HD',
      lebarEfektif: '620 mm (Lebar Lembar)',
      tinggiGelombang: '54 mm (Tinggi Gelombang)',
      aplikasi: 'Panjang Custom s/d 12 M — Mezanin pabrik industri berat, gudang logistik, dan fasilitas parkir gedung.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'End Stop KENCANA® 54',
      subtitle: 'Pelat Penutup Ujung Gelombang Floordeck',
      image: '/assets/struktural/card-clean-endstop.png',
      badge: 'Penutup Tepi',
      description:
        'Pelat penutup ujung gelombang KF 620 untuk mencegah tumpahnya adukan semen cor pada batas balok tepi.',
      specs: [
        { label: 'Tinggi', value: '54 mm' },
        { label: 'Material', value: 'Zinium® G550' },
        { label: 'Fungsi', value: 'Anti Luberan Semen' }
      ]
    },
    {
      name: 'Wire Mesh Tulangan Pelat M6 – M10',
      subtitle: 'Jaring Kawat Baja Las Tulangan Susut',
      image: '/assets/struktural/card-clean-wiremesh.png',
      badge: 'Tulangan Atas',
      description:
        'Jaring kawat baja mutu tinggi U-50 sebagai tulangan atas penahan susut dan retak pada pelat beton komposit.',
      specs: [
        { label: 'Diameter', value: 'M6 | M8 | M10' },
        { label: 'Ukuran', value: '2.1 × 5.4 Meter' },
        { label: 'Standar', value: 'SNI 07-0663-1995' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) 12×20 / 12×45',
      subtitle: 'Sekrup Pengikat Floordeck ke Balok Baja',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Baja',
      description:
        'Sekrup berkepala heksagonal dengan ujung bor tajam untuk mengunci lembaran KF 620 ke balok baja profil WF / Kanalum.',
      specs: [
        { label: 'Ukuran', value: '12 × 20 mm / 12 × 45 mm' },
        { label: 'Kepala', value: 'Hex Washer Head' },
        { label: 'Bahan', value: 'Baja Galvanis Kuat Geser' }
      ]
    },
    {
      name: 'Shear Connector / Stud Bolt',
      subtitle: 'Baut Angkur Geser Balok Komposit',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Angkur Komposit',
      description:
        'Baut stud baja yang dilas tembus melintasi floordeck ke sayap balok untuk menyatukan kerja struktur balok-pelat beton.',
      specs: [
        { label: 'Diameter', value: '16 mm / 19 mm' },
        { label: 'Panjang', value: '100 mm / 120 mm' },
        { label: 'Aplikasi', value: 'Struktur Komposit Gedung' }
      ]
    }
  ]

  // 5-step installation
  const installationSteps: string[] = [
    'Letakkan lembaran KF-620 KENCANA® di atas balok penumpu (baja atau beton) dengan arah bentang tegak lurus terhadap arah balok.',
    'Kunci lembaran ke balok struktur menggunakan Self Drilling Screw (SDS) atau las stud bolt pada setiap lembah gelombang yang bertumpu pada balok.',
    'Pasang End Stop KENCANA® pada ujung-ujung lembaran gelombang untuk menutup rongga dan mencegah beton cor tumpah ke celah bawah.',
    'Gelar jaring Wire Mesh KENCANA® di atas lembaran KF-620 dengan bantalan spacer (beton tahu) setinggi 2-3 cm untuk posisi selimut beton.',
    'Lakukan pengecoran adukan beton (minimum mutu K-250) secara merata, padatkan dengan vibrator, lalu ratakan permukaan pelat lantai.'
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

