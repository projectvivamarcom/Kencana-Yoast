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

export const useEcospanProduct = () => {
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

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '750 & 1.000 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ecospan (750 & 1000) KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: 'Trapesium Bentang Lebar dengan Alur Kapiler Overlap' },
    { label: 'Lebar Efektif', value: '750 mm (Ecospan 750) & 1.000 mm (Ecospan 1000)' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '3° (Sudut Kemiringan Landai)' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile Steel)' },
    { label: 'Aplikasi Khusus', value: 'Dapat Diproses Crimping Melengkung (Crimp Curved Roof)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Alur Kapiler Ganda',
      title: 'Proteksi Anti Bocor & Overlap Presisi',
      description:
        'Rusuk samping dilengkapi alur kapiler khusus yang memecah tegangan permukaan air hujan, mencegah rembesan ke dalam rongga atap akibat hembusan angin kencang.',
      image: '/assets/roofing-walling/atap/ecospan.png',
      imageAlt: 'Sistem Overlapping Alur Kapiler Ecospan Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Fleksibilitas Desain',
      title: 'Kemampuan Crimp Curve (Atap Melengkung)',
      description:
        'Profil trapesium Ecospan dapat diproses lekuk lengkung crimping pabrikasi secara presisi, sangat fleksibel untuk atap kubah stadion, kanopi ruko, dan hanggar industri.',
      image: '/assets/roofing-walling/atap/spesifikasi-ecospan-scaled.png',
      imageAlt: 'Penampang Spesifikasi Ecospan Kencana'
    }
  ]

  // 9 Features converted from Group-48096686-scaled.png infographic into pure HTML code cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Alur Kapiler Anti Bocor',
      description:
        'Alur kapiler ganda pada sambungan tumpangan samping mencegah rembesan air akibat daya kapilaritas dan terpaan badai hujan tropis.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-2',
      title: 'Efisiensi Bentang Lebar',
      description:
        'Pilihan lebar efektif 750 mm dan 1000 mm (1 meter penuh) memangkas jumlah sambungan overlapping, menghemat pemakaian material dan waktu perakitan.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-3',
      title: 'Hemat Biaya Rangka Gording',
      description:
        'Kekakuan profil rusuk trapesium memungkinkan jarak bentang antar gording lebih renggang tanpa mengorbankan lendutan struktural bangunan.',
      iconName: 'Coins'
    },
    {
      id: 'feat-4',
      title: 'Bisa Dibentuk Melengkung',
      description:
        'Dapat melalui proses crimping pabrikasi untuk atap melengkung tanpa risiko patah, ideal untuk kanopi modern, fasilitas olahraga, dan hanggar bandara.',
      iconName: 'Layers'
    },
    {
      id: 'feat-5',
      title: 'Baja Mutu Tinggi G550',
      description:
        'Bahan dasar baja mutu tinggi berkekuatan tarik leleh minimum 550 MPa, terbukti tangguh menghadapi beban dinamis dan terpaan angin badai.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-6',
      title: 'Tahan Terpaan Angin & Gempa',
      description:
        'Distribusi beban seimbang pada profil trapesium memberikan daya tahan cengkeram merata pada sekrup gording serta struktur yang sangat ringan.',
      iconName: 'Wind'
    },
    {
      id: 'feat-7',
      title: 'Ketahanan Korosi Zinium®',
      description:
        'Paduan 55% Aluminium, 43.5% Seng, dan 1.5% Silikon memberikan ketahanan karat superior hingga 4x lebih tahan lama dibandingkan pelat seng galvanis biasa.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-8',
      title: 'Sistem Overlap Presisi',
      description:
        'Pencetakan roll-forming presisi tinggi menjamin interlock pertemuan lembaran atap saling mengunci rapat, kokoh, dan rapi secara estetika.',
      iconName: 'Settings2'
    },
    {
      id: 'feat-9',
      title: '7 Pilihan Warna Tropis Tahan Pudar',
      description:
        'Tersedia dalam 7 pilihan warna Zinium® Color berteknologi pigmen UV-resistant premium yang cerah, tahan cuaca tropis, dan tidak mudah pudar.',
      iconName: 'Award'
    }
  ]

  // Modular types list (Ecospan 750 & Ecospan 1000)
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Ecospan 750',
      code: 'ECOSPAN-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Bangunan industri menengah, pabrik, gudang, kanopi ruko, workshop, dan gedung serbaguna berbentang sedang.'
    },
    {
      name: 'Ecospan 1000',
      code: 'ECOSPAN-1000',
      lebarEfektif: '1.000 mm (1 Meter)',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Proyek bentang ekstra lebar, hangar logistik, pabrik skala besar, dan struktur atap lengkung crimping dengan produktivitas tinggi.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description:
        'Sekrup pengebor mandiri bersertifikat dilengkapi washer ring karet sintetis EPDM elastis tahan cuaca tropis pencegah rembesan air baut.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    },
    {
      name: 'Baut Waferhead SDS Kencana',
      subtitle: 'Baut Jahit Sisi Overlap',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Overlap Stitching',
      description:
        'Baut jahit pengikat antar rusuk tumpangan (overlapping) samping untuk mencegah perenggangan akibat getaran angin.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan Rusuk' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium®',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap trapesium presisi yang menutup pertemuan puncak atap secara rapat dari terpaan air hujan deras.',
      specs: [
        { label: 'Material', value: 'Zinium® AZ100 SNI' },
        { label: 'Panjang', value: 'Standar 2.000 mm / Custom' }
      ]
    },
    {
      name: 'Flashing Penutup Zinium®',
      subtitle: 'Lisplang & Wall Flashing',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Proteksi Tampias',
      description:
        'Pelindung perbatasan tepi atap, lisplang samping, dan dinding sopi-sopi pencegah tempias air hujan dengan warna serasi.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium®' },
        { label: 'Finishing', value: 'Matching Profil Warna' }
      ]
    },
    {
      name: 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description:
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gudang/pabrik serta meredam suara hujan deras.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Mulai perakitan dari ujung bawah bidang atap dengan arah tumpangan (overlap) berlawanan dari arah datangnya angin dominan.',
    'Pasang lembaran pertama tegak lurus dengan garis tirisan dan kunci menggunakan baut SDS Kencana pada puncak rusuk gelombang.',
    'Tempatkan lembaran berikutnya dengan memastikan alur kapiler pada rusuk overlap saling menangkup tanpa terjepit.',
    'Pasang baut jahit waferhead pada setiap pertemuan overlap di antara gording untuk menjaga kekedapan jangka panjang.'
  ]

  const productData = {
    title: 'Ecospan (750 & 1000)',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Wide Span Rib Series',
    introHeading: 'Solusi Atap Bentang Lebar dengan Alur Pengaman Kapiler Anti-Bocor & Fleksibilitas Lengkung',
    introDescription:
      'Ecospan hadir sebagai jawaban atap baja ringan trapesium modern untuk bangunan berbidang luas dan sudut kemiringan landai. Didesain dengan pilihan lebar efektif 750 mm dan 1000 mm, Ecospan mempercepat waktu pemasangan dan menghemat rangka gording. Dilengkapi alur pengaman anti bocor kapiler serta kemampuan khusus dibentuk melengkung (crimp curved), menjadikannya pilihan ideal untuk pabrik, gudang logistik, gedung serbaguna, hingga kanopi modern.',
    sideImage: '/assets/roofing-walling/atap/ecospan.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Alur pengaman anti bocor serta sistem pengunci overlapping yang presisi untuk perlindungan maksimal bangunan bentang luas.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-ecospan-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecospan.glb',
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
