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

export const useKr12Product = () => {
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
    { label: 'Lebar Efektif', value: '930 mm' },
    { label: 'Tinggi Gelombang', value: '15 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KR-12 (930) KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: '12 Gelombang Trapesium Ekstra Lebar Simetris' },
    { label: 'Lebar Efektif', value: '930 mm (Lebar Ekstra Ekonomis)' },
    { label: 'Tinggi Gelombang', value: '15 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '5°' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Lebar 930 mm',
      title: 'Efisiensi Luasan Ekstra & Paling Ekonomis',
      description:
        'Cakupan modul lebar efektif 930 mm memangkas kebutuhan lembaran atap dan jumlah sambungan overlap samping, memaksimalkan efisiensi anggaran konstruksi.',
      image: '/assets/roofing-walling/atap/kr12.png',
      imageAlt: 'Atap 12 Gelombang KR-12 930 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Pengaman',
      title: 'Penyaluran Air 12 Jalur & Bebas Bocor',
      description:
        'Profil 12 gelombang membagi aliran curah hujan secara merata ke seluruh penampang lembaran dengan alur pengaman samping pencegah rembesan.',
      image: '/assets/roofing-walling/atap/spek-kr9-kr10-kr12.png',
      imageAlt: 'Gambar Teknis Profil KR-12 930 Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: '12 Gelombang Ekstra Lebar',
      description:
        'Mengoptimalkan penyaluran air hujan melalui 12 jalur aliran teratur, mencegah genangan lokal pada bidang atap luas.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Alur Pengaman Anti-Bocor',
      description:
        'Alur pengaman kapiler terintegrasi pada sayap sambungan menahan rembesan air hujan saat terjadi angin kencang bertekanan tinggi.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Efisiensi Luasan Maksimal',
      description:
        'Lebar efektif 930 mm menghasilkan jumlah lembaran yang lebih sedikit per meter persegi dan mempercepat penyelesaian proyek.',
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
      title: 'Daya Tahan Angin & Gempa',
      description:
        'Distribusi beban gelombang yang seimbang memberikan ketahanan tinggi terhadap gaya hisap angin badai serta bobot yang ringan aman gempa.',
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
      name: 'KR-12 (930)',
      code: 'KR-12-930',
      lebarEfektif: '930 mm',
      tinggiGelombang: '15 mm',
      aplikasi:
        'Proyek bentang lebar industri, pabrik manufaktur, gudang logistik, ruko komersial, dan kanopi ekstra luas.'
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
        'Baut jahit pengunci sayap sambungan overlap lembaran KR-12 agar saling mengait rapat tanpa celah renggang.',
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
    title: 'KR-12 (930)',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Multi-Rib Series',
    introHeading: 'Solusi Atap 12 Gelombang Ekstra Lebar 930 mm untuk Efisiensi Maksimal',
    introDescription:
      'Atap KR-12 (930) hadir sebagai solusi atap baja ringan tahan karat dengan profil 12 gelombang ekstra lebar yang mengoptimalkan penyaluran air hujan melalui lebih banyak jalur aliran. Dilengkapi sistem alur pengaman overlapping untuk mencegah kebocoran.',
    sideImage: '/assets/roofing-walling/atap/kr12.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Dilengkapi pula dengan alur pengaman, menjadikan produk ini aman dari kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-kr9-kr10-kr12.png',
    model3dUrl: '/assets/roofing-walling/atap/KR12.glb',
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

