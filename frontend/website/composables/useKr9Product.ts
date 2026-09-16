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

export const useKr9Product = () => {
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
    { label: 'Lebar Efektif', value: '680 mm' },
    { label: 'Tinggi Gelombang', value: '18 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KR-9 (680) KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: '9 Gelombang Trapesium Rapat Simetris' },
    { label: 'Lebar Efektif', value: '680 mm' },
    { label: 'Tinggi Gelombang', value: '18 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '5°' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: '9 Jalur Aliran',
      title: 'Distribusi Aliran Air Hujan Cepat & Terarah',
      description:
        'Profil 9 gelombang rapat membagi limpasan curah hujan ke dalam jalur aliran teratur sehingga mengalir deras ke talang tanpa hambatan.',
      image: '/assets/roofing-walling/atap/kr9.png',
      imageAlt: 'Atap 9 Gelombang KR-9 680 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Pengaman',
      title: 'Talang Kapiler Anti-Bocor Overlapping',
      description:
        'Sistem sambungan samping dilengkapi alur pengaman kapiler yang menghalangi air merembes akibat tiupan angin kencang.',
      image: '/assets/roofing-walling/atap/spek-kr9-kr10-kr12.png',
      imageAlt: 'Gambar Teknis Profil KR Series Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: '9 Gelombang Rapat Simetris',
      description:
        'Kerapatan 9 gelombang meningkatkan kekakuan struktural lembaran dan menyalurkan air hujan secara terarah ke talang pembuangan.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Alur Pengaman Anti-Bocor',
      description:
        'Dilengkapi alur pengaman ganda pada sayap tumpangan samping untuk mencegah kebocoran akibat rembesan kapilaritas angin.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Baja High-Tensile G550',
      description:
        'Terbuat dari baja mutu tinggi berkekuatan tarik leleh minimum 550 MPa yang kokoh menahan beban hisap angin badai.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-4',
      title: 'Daya Tahan Angin & Gempa',
      description:
        'Geometri gelombang yang seimbang memberikan daya cengkeram merata pada sekrup gording serta struktur atap yang ringan.',
      iconName: 'Wind'
    },
    {
      id: 'feat-5',
      title: 'Ekonomis & Efisien Pemasangan',
      description:
        'Dimensi modular yang praktis mempermudah mobilitas aplikator di atap dan mempercepat durasi penyelesaian proyek konstruksi.',
      iconName: 'Coins'
    },
    {
      id: 'feat-6',
      title: 'Ketahanan Karat Zinium® Tropis',
      description:
        'Paduan 55% Aluminium, 43.5% Seng, dan 1.5% Silikon memberikan perlindungan korosi superior terhadap asam air hujan Indonesia.',
      iconName: 'Sparkles'
    }
  ]

  // Modular types list (KR-9, KR-10, KR-12)
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KR-9 (680)',
      code: 'KR-9-680',
      lebarEfektif: '680 mm',
      tinggiGelombang: '18 mm',
      aplikasi:
        'Atap hunian perumahan, ruko, garasi carport, shelter fasilitas umum, dan kanopi minimalis modern.'
    },
    {
      name: 'KR-10 (760)',
      code: 'KR-10-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '20 mm',
      aplikasi:
        'Bangunan bentangan lebar, gudang komersial, pabrik, dan perumahan sudut landai.'
    },
    {
      name: 'KR-12 (930)',
      code: 'KR-12-930',
      lebarEfektif: '930 mm',
      tinggiGelombang: '15 mm',
      aplikasi:
        'Proyek skala luas industri, kanopi ekstra lebar, dan pergudangan logistik dengan produktivitas perakitan tinggi.'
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
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording tanpa merusak lembaran.',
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
        'Baut jahit pengunci sayap sambungan overlap lembaran KR-9 agar saling mengait rapat tanpa celah renggang.',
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
    title: 'KR-9 (680)',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Multi-Rib Series',
    introHeading: 'Solusi Atap 9 Gelombang Rapat untuk Distribusi Aliran Air Hujan Optimal',
    introDescription:
      'Atap KR-9 (680) hadir sebagai solusi atap baja ringan tahan karat dengan profil sembilan gelombang yang lebih rapat untuk membagi aliran air hujan ke lebih banyak jalur. Dilengkapi alur pengaman pada sambungan overlapping, menjadikan produk ini aman dari risiko kebocoran.',
    sideImage: '/assets/roofing-walling/atap/kr9.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Dilengkapi pula dengan alur pengaman, menjadikan produk ini aman dari kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-kr9-kr10-kr12.png',
    model3dUrl: '/assets/roofing-walling/atap/KR9.glb',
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

