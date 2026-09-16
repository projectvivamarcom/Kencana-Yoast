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

export const useAircladProduct = () => {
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
    { label: 'Lebar Modul', value: '200 – 300 mm' },
    { label: 'Celah Ventilasi', value: '25 mm' },
    { label: 'Tebal Standar', value: '0.40 – 0.70 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Airclad KENCANA® (Dinding Metal Ventilasi)' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: 'Interlocking Wall Cladding dengan Kisi Ventilasi' },
    { label: 'Lebar Efektif Modul', value: '200 mm – 300 mm per Panel' },
    { label: 'Bukaan Ventilasi', value: 'Kisi-Kisi Sirkulasi Udara Terarah (Louvered Gap)' },
    { label: 'Ketebalan Lembaran', value: '0.40 mm – 0.70 mm (BMT / TCT)' },
    { label: 'Fungsi Utama', value: 'Pelindung Dinding Eksterior & Fasad Berventilasi' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Proteksi Eksterior',
      title: 'Melindungi Dinding dari Kerusakan Cuaca & Polusi',
      description:
        'Airclad menjadi lapisan perisai tangguh untuk dinding bangunan dari hujan lebat, radiasi matahari terik, dan benturan fisik, mengurangi biaya perawatan rutin.',
      image: '/assets/roofing-walling/atap/airclad.png',
      imageAlt: 'Dinding Metal Ventilasi Airclad Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Sirkulasi Alami',
      title: 'Fasad Bernapas dengan Ventilasi Udara Terarah',
      description:
        'Kisi ventilasi terintegrasi mengalirkan udara segar di balik panel dinding, mencegah akumulasi panas dan kelembapan yang memicu jamur atau lumut.',
      image: '/assets/roofing-walling/atap/spek-airclad.png',
      imageAlt: 'Gambar Teknis Profil Airclad Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Proteksi Dinding dari Cuaca Ekstrem',
      description:
        'Melindungi dinding bata atau beton dari penetrasi air hujan, paparan panas terik matahari langsung, dan polusi udara perkotaan.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-2',
      title: 'Sirkulasi Udara & Ventilasi Alami',
      description:
        'Mekanisme louvered airflow menjaga rongga dinding tetap bersirkulasi lancar, mencegah kondensasi dan pelepasan panas dinding lebih cepat.',
      iconName: 'Wind'
    },
    {
      id: 'feat-3',
      title: 'Estetika Fasad Modern Kontemporer',
      description:
        'Menghadirkan tampilan fasad arsitektural vertikal/horizontal yang tegas, rapi, dan berkelas tinggi untuk bangunan modern.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-4',
      title: 'Mengurangi Biaya Perawatan Rutin',
      description:
        'Permukaan logam anti karat Zinium® mengeliminasi kebutuhan pengecatan ulang dinding plesteran secara berkala.',
      iconName: 'Coins'
    },
    {
      id: 'feat-5',
      title: 'Sistem Interlocking Sekrup Tersembunyi',
      description:
        'Sambungan antar modul saling mengunci dengan sekrup pengikat tertutup di balik lidah sambungan panel.',
      iconName: 'Layers'
    },
    {
      id: 'feat-6',
      title: 'Tahan Karat Zinium® SNI',
      description:
        'Paduan 55% Aluminium dan seng berstandar SNI memberikan ketahanan jangka panjang terhadap cuaca tropis Indonesia.',
      iconName: 'Sun'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Airclad 200',
      code: 'AIRCLAD-200',
      lebarEfektif: '200 mm',
      tinggiGelombang: '25 mm (Celah Kisi)',
      aplikasi:
        'Fasad gedung komersial, dinding luar pabrik modern, pelapis dinding ruko, dan dinding ventilasi ruang genset/mesin.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Sekrup Pengikat Sub-Rangka',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Coated',
      description:
        'Sekrup SDS anti karat untuk mengikat lidah panel Airclad ke rangka sub-girt hollow baja ringan secara kokoh.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Kepala Baut', value: 'Waferhead Low Profile' }
      ]
    },
    {
      name: 'Sub-Girt Rangka Hollow Kencana',
      subtitle: 'Rangka Penopang Cladding',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Sub-Girt Frame',
      description:
        'Besi hollow galvalum Kencana sebagai rangka perataan dinding untuk menopang panel Airclad secara presisi.',
      specs: [
        { label: 'Bahan', value: 'Zinium® G550 Hollow' },
        { label: 'Ukuran', value: '20x40 mm / 40x40 mm' }
      ]
    },
    {
      name: 'Corner Trim & Flashing Airclad',
      subtitle: 'Penutup Sudut & Lisplang',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Weatherproof Trim',
      description:
        'Profil penutup sudut luar, sudut dalam, dan perimeter tepi dinding Airclad untuk hasil akhir yang rapi dan serasi.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium®' },
        { label: 'Finishing', value: 'Matching Profil Warna' }
      ]
    },
    {
      name: 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal Barrier Tambahan',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Shield',
      description:
        'Insulasi bubble foil penolak panas di balik dinding Airclad untuk efisiensi pendingin ruangan gedung bertingkat.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu Dinding' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pasang sub-girt rangka hollow baja ringan Kencana pada dinding eksisting secara vertikal atau horizontal dengan jarak rata.',
    'Mulai pemasangan panel Airclad dari sudut bawah dengan mengunci sekrup pada lidah pengikat tersembunyi.',
    'Kaitkan panel berikutnya pada alur interlocking hingga terkunci rapat menutupi sekrup modul sebelumnya.',
    'Pasang corner trim dan flashing penutup pada sudut-sudut dinding untuk kerapian fasad arsitektural.'
  ]

  const productData = {
    title: 'Airclad',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Architectural Cladding Series',
    introHeading: 'Dinding Metal Ventilasi Airclad Pelindung Fasad Bangunan & Sirkulasi Alami',
    introDescription:
      'Airclad berfungsi sebagai lapisan pelindung dinding bangunan dari berbagai elemen eksternal seperti cuaca buruk (hujan, panas, angin), polusi, dan kerusakan fisik. Mampu mengubah tampilan bangunan secara keseluruhan dan memberikan nilai estetika yang tinggi pada fasad modern.',
    sideImage: '/assets/roofing-walling/atap/airclad.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Melindungi dinding dari kerusakan, Airclad dapat mengurangi kebutuhan perbaikan dan perawatan rutin pada eksterior bangunan.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-airclad.png',
    model3dUrl: '/assets/roofing-walling/atap/Airclad.glb',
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

