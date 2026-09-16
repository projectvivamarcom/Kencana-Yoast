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

export const useKr10Product = () => {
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
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Tinggi Gelombang', value: '20 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KR-10 (760) KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: '10 Gelombang Trapesium Simetris dengan Alur Pengaman' },
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Tinggi Gelombang', value: '20 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '5°' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: '10 Rusuk Trapesium',
      title: 'Ideal untuk Bangunan Bentang Lebar & Landai',
      description:
        'Profil 10 gelombang trapesium dirancang untuk struktur bentangan lebar dengan distribusi kekuatan merata dan perakitan cepat di proyek.',
      image: '/assets/roofing-walling/atap/kr10.png',
      imageAlt: 'Atap 10 Gelombang KR-10 760 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Pengaman',
      title: 'Proteksi Anti Bocor Sambungan Samping',
      description:
        'Dilengkapi alur pengaman kapiler terintegrasi pada sayap sambungan overlapping untuk menjamin bebas rembesan dari angin kencang.',
      image: '/assets/roofing-walling/atap/spek-kr9-kr10-kr12.png',
      imageAlt: 'Gambar Teknis Profil KR-10 760 Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: '10 Gelombang Simetris Presisi',
      description:
        'Kerapatan 10 gelombang meningkatkan kekakuan lembaran dan memberikan distribusi beban yang seragam di sepanjang bidang atap.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Alur Pengaman Anti-Bocor',
      description:
        'Alur pengaman kapiler ganda pada sambungan samping mencegah rembesan air akibat daya kapilaritas dan terpaan angin badai tropis.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Efisiensi Bentang Lebar',
      description:
        'Lebar efektif 760 mm memberikan fleksibilitas pemasangan bentang sedang hingga lebar secara efisien dan ekonomis.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-4',
      title: 'Baja High-Tensile G550',
      description:
        'Dibuat dari baja mutu tinggi bertegangan leleh minimum 550 MPa standar SNI yang kokoh menahan beban hisap angin badai.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: 'Daya Tahan Beban Angin & Gempa',
      description:
        'Geometri profil yang proporsional memberikan cengkeraman sekrup kokoh serta bobot konstruksi yang sangat ringan aman gempa.',
      iconName: 'Wind'
    },
    {
      id: 'feat-6',
      title: 'Ketahanan Karat Zinium® Tropis',
      description:
        'Lapisan paduan 55% Aluminium dan seng memberikan ketahanan karat prima terhadap cuaca panas dan curah hujan tropis Indonesia.',
      iconName: 'Sparkles'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KR-10 (760)',
      code: 'KR-10-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '20 mm',
      aplikasi:
        'Bangunan industri bentangan lebar, gudang komersial, pabrik manufaktur, ruko, dan perumahan sudut landai.'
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
        'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording tanpa merusak lembaran.',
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
        'Baut jahit pengunci sayap sambungan overlap lembaran KR-10 agar saling mengait rapat tanpa celah renggang.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium®',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap trapesium presisi berdaya tahan korosi tinggi menjamin kerapatan puncak bidang atap.',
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
        'Pelindung sudut tepi dan dinding sopi-sopi untuk estetika rapi dan proteksi tempias air hujan.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu ruangan serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.',
    'Kunci sambungan overlap samping dengan sekrup SDS Kencana setiap tumpuan gording reng.',
    'Pastikan alur pengaman sambungan overlap saling menangkup rapat tanpa terpuntir.',
    'Gunakan baut jahit waferhead di antara jarak gording untuk memastikan sambungan terkunci sempurna.'
  ]

  const productData = {
    title: 'KR-10 (760)',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Multi-Rib Series',
    introHeading: 'Solusi Atap 10 Gelombang Simetris untuk Bangunan Bentangan Lebar & Sudut Landai',
    introDescription:
      'Atap 10 gelombang (KR10) ini sesuai untuk bangunan dengan bentangan lebar dan sudut kemiringan landai. Atap KR9, KR10, dan KR12 dapat dipesan sesuai kebutuhan ukuran proyek sehingga lebih hemat material dan cepat dalam pemasangan. Dilengkapi alur pengaman yang menjadikan produk ini aman dari kebocoran.',
    sideImage: '/assets/roofing-walling/atap/kr10.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Atap 10 gelombang (KR10) ini sesuai untuk bangunan dengan bentangan lebar dan landai, dilengkapi alur pengaman anti kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-kr9-kr10-kr12.png',
    model3dUrl: '/assets/roofing-walling/atap/KR10.glb',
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

