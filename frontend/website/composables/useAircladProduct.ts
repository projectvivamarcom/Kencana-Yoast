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
    { label: 'Lebar Efektif', value: '905 mm' },
    { label: 'Tinggi Gelombang', value: '40 mm' },
    { label: 'Ketebalan', value: '0.30 - 0.60 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan' },
  ]

  // Parameter specifications (clean typography matching mockup)
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G300/G550',
      sublabel: 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: 'Panjang Standar',
      value: '6 M',
      sublabel: '*bisa custom'
    },
    {
      label: 'Sudut Kemiringan',
      value: '-'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Melindungi Dinding dari Kerusakan Cuaca & Polusi',
      image: '/assets/roofing-walling/atap/airclad.png',
      imageAlt: 'Dinding Metal Ventilasi Airclad Kencana'
    },
    {
      id: 'showcase-2',
      title: 'Fasad Bernapas dengan Ventilasi Udara Terarah',
      image: '/assets/roofing-walling/atap/airclad-card-ventilasi-clean.png',
      imageAlt: 'Ventilasi Udara Terarah Airclad Kencana'
    },
    {
      id: 'showcase-3',
      title: 'Aplikasi Dinding Cladding Industri Tahan Cuaca',
      image: '/assets/roofing-walling/atap/airclad-card-cladding-clean.png',
      imageAlt: 'Profil Dinding Cladding Airclad Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Ketahanan Super',
      description:
        'Terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Sistem Tali Air Pengaman',
      description:
        'Desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap',
      iconName: 'stack 1.png'
    },
    {
      id: 'feat-3',
      title: 'Pilihan Warna Beragam',
      description:
        'Hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan Anda',
      iconName: 'art 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tahan karat',
      description:
        'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      iconName: 'benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: 'Bisa dilengkung dengan sudut sesuai pesanan',
      description:
        'Fleksibilitas radius dan sudut lengkungan presisi sesuai kebutuhan arsitektural proyek',
      iconName: 'corner 1.png'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Airclad 905',
      code: 'AIRCLAD-905',
      lebarEfektif: '905 mm',
      tinggiGelombang: '40 mm',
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
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-airclad.webp',
    introBadge: 'KENCANA Architectural Cladding Series',
    introHeading: 'Dinding Metal Ventilasi Airclad Pelindung Fasad Bangunan & Sirkulasi Alami',
    introDescription:
      'Airclad berfungsi sebagai lapisan pelindung dinding bangunan dari berbagai elemen eksternal seperti cuaca buruk (hujan, panas, angin), polusi, dan kerusakan fisik. Mampu mengubah tampilan bangunan secara keseluruhan dan memberikan nilai estetika yang tinggi pada fasad modern.',
    sideImage: '/assets/roofing-walling/atap/airclad.png',
    technicalBannerBg: '/assets/roofing-walling/atap/airclad-banner.webp',
    technicalBannerText:
      'Melindungi dinding dari kerusakan, Airclad dapat mengurangi kebutuhan perbaikan dan perawatan rutin pada eksterior bangunan.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Airclad.png',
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

