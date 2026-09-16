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

export const useKr5Product = () => {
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
    { label: 'Lebar Efektif', value: '750 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KR-5 (750) KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: '5 Gelombang Trapesium Simetris dengan Alur Pengaman' },
    { label: 'Lebar Efektif', value: '750 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '5°' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Favorit Proyek',
      title: 'Profil 5 Gelombang Simetris & Proporsional',
      description:
        'Pola 5 gelombang trapesium paling populer yang telah terbukti kuat, presisi, dan estetis pada ribuan proyek hunian dan gedung di seluruh Indonesia.',
      image: '/assets/roofing-walling/atap/kr5.png',
      imageAlt: 'Atap 5 Gelombang KR-5 750 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Pengaman',
      title: 'Talang Kapiler Anti-Bocor Terintegrasi',
      description:
        'Dilengkapi alur pengaman di sayap sambungan samping untuk mencegah rembesan air akibat kapilaritas dan terpaan hujan angin intensitas tinggi.',
      image: '/assets/roofing-walling/atap/spesifikasi-4-scaled.png',
      imageAlt: 'Gambar Teknis Profil KR-5 750 Kencana'
    }
  ]

  // Features converted from infographic into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Produk Terfavorit Arsitek & Kontraktor',
      description:
        'Profil atap 5 gelombang standar industri yang paling banyak diaplikasikan di proyek perumahan, pergudangan, ruko, dan fasilitas umum nasional.',
      iconName: 'Award'
    },
    {
      id: 'feat-2',
      title: 'Alur Pengaman Anti-Bocor',
      description:
        'Talang kapiler terintegrasi pada sayap sambungan menahan rembesan air hujan saat terjadi angin kencang bertekanan tinggi.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Bidang Aliran Air Lebih Lebar',
      description:
        'Bidang antargelombang yang lapang mempercepat laju air hujan mengalir tanpa hambatan menuju talang pembuangan.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-4',
      title: 'Presisi Roll-Forming SNI',
      description:
        'Diproduksi dengan mesin roll-forming presisi berkecepatan tinggi yang menjamin kelurusan dan kerapatan sambungan antar lembar.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: 'Daya Tahan Beban Angin & Gempa',
      description:
        'Distribusi beban gelombang yang seimbang memberikan ketahanan tinggi terhadap gaya hisap angin badai serta bobot yang ringan aman gempa.',
      iconName: 'Wind'
    },
    {
      id: 'feat-6',
      title: '7 Pilihan Warna Zinium® Color',
      description:
        'Tersedia dalam 7 pilihan warna cat UV-resistant bermutu tinggi yang cerah, elegan, dan tahan pudar bertahun-tahun.',
      iconName: 'Sparkles'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KR-5 (750)',
      code: 'KR-5-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Perumahan residensial, pergudangan modern, ruko komersial, gedung perkantoran, dan proyek infrastruktur publik.'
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
        'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording tanpa risiko kebocoran.',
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
        'Baut jahit pengunci sayap sambungan overlapping lembaran KR-5 agar saling mengait rapat tanpa celah renggang.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan serta meredam suara hujan.',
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
    'Gunakan penutup bubungan (Nok C-Ridge Zinium) yang kompatibel untuk hasil akhir yang kedap air.',
    'Pastikan ring karet EPDM terpasang pas tanpa terlampau ditekan agar tidak pecah atau bocor.'
  ]

  const productData = {
    title: 'KR-5 (750)',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Flagship Series',
    introHeading: 'Solusi Atap 5 Gelombang Terpopuler dengan Alur Pengaman Anti Bocor Teruji',
    introDescription:
      'Atap KR-5 (750) hadir sebagai solusi atap baja ringan tahan karat dengan profil 5 gelombang trapesium simetris dan bidang antargelombang yang lebar untuk menyalurkan air hujan secara terarah. Dilengkapi sistem alur pengaman overlapping untuk mencegah kebocoran.',
    sideImage: '/assets/roofing-walling/atap/kr5.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'KR5 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran pada pemakaian atap.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-4-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/KR5.glb',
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

