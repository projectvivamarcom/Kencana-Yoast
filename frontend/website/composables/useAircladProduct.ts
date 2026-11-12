import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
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
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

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

  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '905 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '40 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.30 - 0.60) mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' }
  ])

  // Parameter specifications (clean typography matching mockup)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G300/G550'
    },
    {
      label: isEn.value ? 'Material SNI' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Main Application' : 'Aplikasi Utama',
      value: isEn.value ? 'Vertical Wall Cladding & Modern Facades' : 'Cladding Dinding Vertikal & Fasad Modern'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan pelindung',
      value: isEn.value ? 'Zinc – Aluminium (Zinium)' : 'Zinc – Aluminium'
    }
  ])

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Modern Panel Design' : 'Desain panel modern',
      image: '/assets/roofing-walling/atap/airclad-showcase-card1.webp',
      imageAlt: isEn.value ? 'Airclad Ventilated Metal Wall Kencana' : 'Dinding Metal Ventilasi Airclad Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Creates a Cooler Indoor Environment' : 'Menciptakan ruangan lebih sejuk',
      image: '/assets/roofing-walling/atap/airclad-showcase-card2.webp',
      imageAlt: isEn.value ? 'Airclad Directed Air Ventilation Kencana' : 'Ventilasi Udara Terarah Airclad Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Minimal Maintenance' : 'Minim perawatan',
      image: '/assets/roofing-walling/atap/airclad-showcase-card3.webp',
      imageAlt: isEn.value ? 'Airclad Wall Cladding Profile Kencana' : 'Profil Dinding Cladding Airclad Kencana',
      fit: 'cover'
    }
  ])

  // Features converted into pure HTML cards with Lucide icons
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Superior Durability' : 'Ketahanan Super',
      description: isEn.value
        ? 'Crafted from premium lightweight steel with anti-corrosion coating to withstand heat, rain, and high humidity.'
        : 'Terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.',
      icon: '/assets/img/icon/courage 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Safety Capillary Groove System' : 'Sistem Tali Air Pengaman',
      description: isEn.value
        ? 'Innovative design preventing leaks and ensuring water does not penetrate joints'
        : 'Desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap',
      icon: '/assets/img/icon/stack 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Diverse Color Options' : 'Pilihan Warna Beragam',
      description: isEn.value
        ? 'Available in various elegant colors tailored to match your building architectural aesthetic'
        : 'Hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan Anda',
      icon: '/assets/img/icon/art 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Rust Resistant' : 'Tahan karat',
      description: isEn.value
        ? 'Manufactured with high-grade premium materials that resist rust'
        : 'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Custom Dimensions to Order' : 'Bisa dilengkung dengan sudut sesuai pesanan',
      description: isEn.value
        ? 'Flexible lengths and precise module dimensions tailored to project architectural requirements'
        : 'Fleksibilitas radius dan sudut lengkungan presisi sesuai kebutuhan arsitektural proyek',
      icon: '/assets/img/icon/corner 1.png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Airclad 905',
      code: 'AIRCLAD-905',
      lebarEfektif: '905 mm',
      tinggiGelombang: '40 mm',
      aplikasi: isEn.value
        ? 'Commercial building facades, modern factory exterior walls, shophouse wall cladding, and generator/mechanical room ventilation screens.'
        : 'Fasad gedung komersial, dinding luar pabrik modern, pelapis dinding ruko, dan dinding ventilasi ruang genset/mesin.'
    }
  ])

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Sub-Framing Fastener Screw' : 'Sekrup Pengikat Sub-Rangka',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Coated',
      description: isEn.value
        ? 'Anti-rust SDS screw to securely attach Airclad panel flanges to lightweight steel hollow sub-girt framing.'
        : 'Sekrup SDS anti karat untuk mengikat lidah panel Airclad ke rangka sub-girt hollow baja ringan secara kokoh.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '10-16 x 20 mm' },
        { label: isEn.value ? 'Screw Head' : 'Kepala Baut', value: 'Low Profile' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Install Kencana lightweight steel hollow sub-girts onto the existing wall vertically or horizontally at uniform spacing.',
    'Begin Airclad panel installation from the lower corner, driving screws through the concealed fastening tongue.',
    'Interlock subsequent panels along the matching groove until tightly nested over the previous module fasteners.',
    'Install corner trim and perimeter flashings at wall edges for a clean architectural facade finish.'
  ] : [
    'Pasang sub-girt rangka hollow baja ringan Kencana pada dinding eksisting secara vertikal atau horizontal dengan jarak rata.',
    'Mulai pemasangan panel Airclad dari sudut bawah dengan mengunci sekrup pada lidah pengikat tersembunyi.',
    'Kaitkan panel berikutnya pada alur interlocking hingga terkunci rapat menutupi sekrup modul sebelumnya.',
    'Pasang corner trim dan flashing penutup pada sudut-sudut dinding untuk kerapian fasad arsitektural.'
  ])

  const productData = computed(() => ({
    title: 'Airclad',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-2',
    subCategory: 'Walling',
    subCategoryUrl: '/produk-roofing-wailling-2',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-airclad.webp',
    introBadge: 'KENCANA Architectural Cladding Series',
    introHeading: isEn.value
      ? 'Airclad Ventilated Metal Wall for Building Facade Protection & Natural Airflow'
      : 'Dinding Metal Ventilasi Airclad Pelindung Fasad Bangunan & Sirkulasi Alami',
    introDescription: isEn.value
      ? 'Lightweight steel wall system to support air circulation, protect buildings from pollution and extreme weather, and enhance facade architectural aesthetics.'
      : 'Sistem dinding baja ringan untuk mendukung sirkulasi udara, membantu melindungi bangunan dari polusi dan cuaca ekstrem, serta memperindah tampilan fasad.',
    sideImage: '/assets/roofing-walling/atap/airclad.png',
    technicalBannerBg: '/assets/roofing-walling/atap/airclad-banner.webp',
    technicalBannerText: isEn.value
      ? 'Protecting walls from structural damage, Airclad helps minimize routine exterior maintenance and repair expenses.'
      : 'Melindungi dinding dari kerusakan, Airclad dapat mengurangi kebutuhan perbaikan dan perawatan rutin pada eksterior bangunan.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Airclad.png',
    model3dUrl: '/assets/roofing-walling/atap/Airclad.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  }))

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
