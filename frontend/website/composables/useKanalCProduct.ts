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

export const useKanalCProduct = () => {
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

  // Exact 5 navigation tabs matching live website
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
      name: 'Netral (Natural Zinium®)',
      bgPattern: '/assets/struktural/warna-kanal-c.png',
      maskImage: '/assets/struktural/warna-kanal-c.png',
      description: 'Warna standar Zinium® Galvalum KENCANA (55% Al, 43.5% Zn, 1.5% Si)'
    }
  ]

  // Showcase items (replacing anatomy image with text - 3 HTML cards)
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Berstandar Nasional Indonesia',
      title: 'SNI Resmi – Ketebalan & Lapisan Terjamin',
      description:
        'Kanal C KENCANA® diproduksi sesuai SNI 4096:2019 (BjLAS) dan SNI 8399:2017 (Rangka Baja Ringan). Setiap profil diuji kekuatan tarik di laboratorium terakreditasi. Ketebalan presisi #TidakTipuTipu — tidak ditipiskan untuk meraup keuntungan.',
      image: '/assets/struktural/Group-48096767-scaled.png',
      imageAlt: 'Kanal C KENCANA SNI Berstandar'
    },
    {
      id: 'showcase-2',
      badge: 'Berlapis Zinium® AZ 100',
      title: 'Lapisan Zinium® – Anti Karat Optimal',
      description:
        'Dilapisi paduan Zinc-Aluminium (55% Al + 43.5% Zn + 1.5% Si) dengan massa AZ 100 / AZ 150. Pola spangle (bunga baja) yang rapat dan mengkilap menandakan kualitas pelapisan prima yang tahan iklim tropis puluhan tahun.',
      image: '/assets/struktural/warna-kanal-c.png',
      imageAlt: 'Lapisan Zinium AZ 100 Kanal C'
    },
    {
      id: 'showcase-3',
      badge: 'Tahan Karat',
      title: 'Rusuk Pengaku – Lebih Kuat & Kokoh',
      description:
        'Profil Kanal C KENCANA® dilengkapi rusuk pengaku emboss longitudinal yang mencegah tekuk puntir saat perakitan kuda-kuda. Material G550 dengan tegangan leleh minimum 5500 kg/cm² untuk daya pikul beban atap optimal.',
      image: '/assets/struktural/detil-produk-kanal-c-1.webp',
      imageAlt: 'Kanal C Tahan Karat Rusuk Pengaku'
    }
  ]

  // Top 4-Column Dimension Metrics Bar matching live website Screenshot 5 exactly
  const dimensionMetrics = [
    { label: 'Lebar Efektif', value: '30 cm' },
    { label: 'Tinggi', value: '28 cm' },
    { label: 'Panjang', value: '6 M' },
    { label: 'Ketebalan', value: '0.45 | 0.50 | 0.55 | 0.60 | 0.65 | 0.70 | 0.75 | 0.80 | 0.85 | 1.00 mm' }
  ]

  // Key core specs matching right column in Screenshot 5
  const coreSpecs = [
    { label: 'Material', value: 'Zinium® G550', sub: 'Tegangan leleh minimum 5500 kg/cm2' },
    { label: 'SNI Material', value: '4096:2019' },
    { label: 'Panjang Max', value: '6 Meter' },
    { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
  ]

  // Key metrics for components requiring RoofingMetric[] - dimension bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '30 cm' },
    { label: 'Tinggi Sayap', value: '28 cm' },
    { label: 'Panjang Max', value: '6 Meter' },
    { label: 'Pilihan Tebal', value: '0.45 – 1.00 mm' }
  ]

  // Complete Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Kanal C (Truss) KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Baja Ringan / Rangka Atap' },
    { label: 'Bahan Baku', value: 'Zinium® G550 (Tegangan leleh minimum 5500 kg/cm²)' },
    { label: 'SNI Material', value: '4096:2019 (BjLAS) & SNI 8399:2017 (Rangka Baja Ringan)' },
    { label: 'Rekomendasi Resmi', value: 'HAKI (Himpunan Ahli Konstruksi Indonesia)' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium (AZ 100 / AZ 150)' },
    { label: 'Panjang Max', value: '6.00 Meter' },
    { label: 'Lebar Efektif Profil', value: '30 cm / Profil C75 (75 mm) & Profil C80 (80 mm)' },
    { label: 'Tinggi Sayap (Flange)', value: '28 cm / Flens 30 – 35 mm & Bibir Lip 6 – 9 mm' },
    { label: 'Pilihan Ketebalan', value: '0.45 | 0.50 | 0.55 | 0.60 | 0.65 | 0.70 | 0.75 | 0.80 | 0.85 | 1.00 mm (#TidakTipuTipu)' },
    { label: 'Fitur Penguat', value: 'Profil Memiliki Rusuk Pengaku Emboss KENCANA®' },
    { label: 'Perangkat Lunak Desain', value: 'Software Rekayasa MaxiCAD Kencana' },
    { label: 'Uji Laboratorium', value: 'Lolos Uji Tarik & Beban Uji Lab Terakreditasi' },
    { label: 'Aplikasi Utama', value: 'Kuda-kuda rangka atap baja ringan, batang tarik & tekan, tiang struktur, rangka partisi' }
  ]

  // The 8 EXACT Features from original infographic Group-48096761-scaled.png
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Ketebalan dan AZ Pasti terjamin',
      description:
        'Sesuai UU SNI NO. 8399 2017. Menjamin toleransi ketebalan profil baja dan massa lapisan pelindung paduan Zinc-Aluminium terukur presisi #TidakTipuTipu.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-2',
      title: 'Material G.550 (Tensile Strength)',
      description:
        'Sudah memiliki SNI BjLAS 4096:2007/2019. Baja bermutu tinggi dengan tegangan leleh minimum 5500 kg/cm² untuk kapasitas pikul beban atap optimal.',
      iconName: 'Scale'
    },
    {
      id: 'feat-3',
      title: 'Profil memiliki rusuk pengaku',
      description:
        'Sehingga kekuatan produk lebih kuat dan kokoh. Rusuk pengaku longitudinal timbul (emboss) mencegah terjadinya tekuk puntir saat perakitan kuda-kuda.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-4',
      title: 'Produk sudah mendapatkan rekomendasi HAKI',
      description:
        'Resmi memperoleh rekomendasi teknis dari Himpunan Ahli Konstruksi Indonesia (HAKI) sebagai profil rangka baja ringan yang terbukti handal.',
      iconName: 'Award'
    },
    {
      id: 'feat-5',
      title: 'Memiliki software MaxiCAD',
      description:
        'Untuk perhitungan struktur rangka dan beban. Didukung software khusus MaxiCAD Kencana untuk mendesain geometri kuda-kuda dan beban angin secara presisi.',
      iconName: 'Monitor'
    },
    {
      id: 'feat-6',
      title: 'Memiliki uji kekuatan tarik (Lab)',
      description:
        'Telah melewati rangkaian uji mekanikal kekuatan tarik di laboratorium independen terakreditasi untuk menjamin kepastian batas elastisitas produk.',
      iconName: 'FlaskConical'
    },
    {
      id: 'feat-7',
      title: 'Spangle/bunga baja nampak jelas',
      description:
        'Pola kristal spangle (bunga baja) nampak jelas, rapat, dan mengkilap cerah pada permukaan, menandakan kualitas pelapisan baja Zinium® yang prima.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-8',
      title: 'Tahan Karat',
      description:
        'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi. Paduan 55% Aluminium dan 43.5% Seng awet bertahun-tahun di iklim tropis.',
      iconName: 'ShieldCheck'
    }
  ]

  // Types list matching original dimensional specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Kanal C75 Standar (0.45 – 1.00 mm)',
      code: 'TRUSS-C75-STD',
      lebarEfektif: '75 mm (Lebar Badan / Web)',
      tinggiGelombang: '30 / 35 mm (Sayap Flens) & Bibir 6–8 mm',
      aplikasi: 'Panjang 6.00 Meter — Pilihan ideal untuk rangka kuda-kuda utama rumah tinggal, ruko, perumahan, dan gedung berbentang standar.'
    },
    {
      name: 'Kanal C75 Klasik Sayap Lebar (0.45 – 1.00 mm)',
      code: 'TRUSS-C75-KLS',
      lebarEfektif: '75 mm (Lebar Badan / Web)',
      tinggiGelombang: '35 mm (Sayap Flens Ekstra) & Bibir 8 mm',
      aplikasi: 'Panjang 6.00 Meter — Flens sayap ekstra lebar memberikan ruang pemasangan sekrup SDS yang lebih leluasa dan cengkeraman mantap.'
    },
    {
      name: 'Kanal C80 Heavy Duty (0.70 – 1.00 mm)',
      code: 'TRUSS-C80-HD',
      lebarEfektif: '80 mm (Lebar Badan / Web)',
      tinggiGelombang: '30 / 35 mm (Sayap Flens) & Bibir 9 mm',
      aplikasi: 'Panjang 6.00 Meter — Profil ekstra kokoh untuk struktur rangka kuda-kuda bentang lebar, gedung olahraga, dan tumpuan genteng berat (keramik/beton).'
    }
  ]

  // Compatible accessories matching original Group-48096589.png
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Drilling Screw (Self Drilling Screw)',
      subtitle: 'Sekrup TEK Kepala Hex / Wafer Khusus Baja Ringan',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Resmi',
      description:
        'Self Drilling Screw (SDS), juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung \'model mata bor\' yang mengebor sendiri lubang pilotnya.',
      specs: [
        { label: 'Pilihan Ukuran', value: '8 x 13 | 12 x 20 | 12 x 45 | 12 x 50' },
        { label: 'Mata Bor', value: 'Self-Drilling Point Presisi' },
        { label: 'Fitur', value: 'Ulir Tajam Ruspert Coated Anti Seleb' }
      ]
    },
    {
      name: 'Reng Asimetris KENCANA®',
      subtitle: 'Profil Dudukan Genteng Sudut Kunci Presisi',
      image: '/assets/struktural/prod-sub-reng-asimetris.webp',
      badge: 'Reng Match',
      description:
        'Profil tumpuan genteng asimetris penahan geser agar genteng terpasang rapi, rapat, dan tidak merosot di atas kasau Kanal C.',
      specs: [
        { label: 'Panjang', value: '6.00 Meter' },
        { label: 'Varian Tipe', value: 'TH 25, TH 30, TH 45' }
      ]
    },
    {
      name: 'Bracket L & Dynabolt Kencana',
      subtitle: 'Plat Siku Pengikat Kaki Kuda-kuda ke Ring Balk',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Anchor Base',
      description:
        'Plat siku pengikat sambungan kaki kuda-kuda Kanal C ke balok cincin beton (ring balk) dengan dynabolt kuat angkur anti geser.',
      specs: [
        { label: 'Material', value: 'Baja Galvanis Tebal Mutu Tinggi' },
        { label: 'Aplikasi', value: 'Angkur Balok Beton Ring Balk' }
      ]
    },
    {
      name: 'Bubble Thermal Insulation',
      subtitle: 'Peredam Panas & Suara Hujan Tropis',
      image: '/assets/struktural/acc-bubble-insulation.png',
      badge: 'Insulasi Termal',
      description:
        'Aluminium foil penolak radiasi matahari hingga 97% yang dipasang membentang di atas kasau Kanal C sebelum penutup atap dipasang.',
      specs: [
        { label: 'Tipe', value: 'Double Side Foil + Bubble' },
        { label: 'Reflektansi', value: 'Hingga 97% Panas Radiasi' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan balok tumpuan ring balk beton telah rata (waterpass) dan mencapai kuat tekan optimal sebelum perakitan rangka dimulai.',
    'Rakit profil Kanal C sesuai gambar rencana kerja truss engineering menggunakan sekrup Drilling Screw (SDS) ukuran standar yang tepat.',
    'Dirikan rangka kuda-kuda dan pasang pengaku sementara (bracing) sebelum memasang ikatan angin (wind bracing) permanen.',
    'Kencangkan kaki kuda-kuda ke balok cincin beton menggunakan bracket plat L dan dynabolt berkualitas berstandar konstruksi.',
    'Pasang reng asimetris secara tegak lurus melintang di atas kasau Kanal C dengan modul jarak reng sesuai tipe penutup atap yang digunakan.'
  ]

  // Core Product Data strictly reflecting original page assets
  const productData = {
    title: 'Kanal C',
    category: 'Kanal C',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Rangka Baja Ringan',
    subCategoryUrl: '/produk-struktural-rangkaatap',
    heroBgImage: '/assets/struktural/Group-48096922.png',
    horizontalProductImage: '/assets/struktural/Group-48096767-scaled.png',
    introBadge: 'KENCANA® STRUCTURAL SERIES — SNI 4096:2019 & SNI 8399:2017',
    introHeading: 'Kanal C (Truss) KENCANA®',
    introDescription:
      'Kanal C KENCANA hadir sebagai solusi rangka baja ringan bangunan dengan ketebalan pasti dan tahan terhadap karat. Produk ini umum digunakan untuk rangka atap dan kuda-kuda baja ringan.',
    sideImage: '/assets/struktural/prod-kanal-c-raw.png',
    technicalBannerBg: '/assets/struktural/Group-48096767_page-0001-1-scaled.jpg',
    technicalBannerText:
      'Profil memiliki rusuk pengaku, sehingga kekuatan produk lebih kuat dan kokoh',
    technicalDrawingImage: '/assets/struktural/Group-48096758-1.png',
    model3dUrl: '/assets/struktural/Kanal-C.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    showcaseItems,
    dimensionMetrics,
    coreSpecs,
    keyMetrics,
    specDetails,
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
