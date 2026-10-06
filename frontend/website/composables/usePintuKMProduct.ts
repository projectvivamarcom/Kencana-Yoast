import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type {
  DoorModel,
  PintuColorSwatchItem,
  PintuCategoryItem,
  PintuAccessoryItem
} from '~/types/pintu'

const isTechnicalDrawingOpen = ref(false)
const activeNavSection = ref('Spesifikasi')
const selectedModelId = ref('frosta')
const activeSwatchId = ref<string | null>(null)

export function usePintuKMProduct() {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const openTechnicalDrawing = (modelId?: string) => {
    if (modelId) selectedModelId.value = modelId
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const selectModel = (modelId: string) => {
    selectedModelId.value = modelId
  }

  const filterCategories = computed<PintuCategoryItem[]>(() => [
    { id: 'all', label: isEn.value ? 'All Models' : 'Semua Model' },
    { id: 'glass', label: isEn.value ? 'Frosted Glass Panel' : 'Panel Kaca Buram' },
    { id: 'louver', label: isEn.value ? 'Ventilation & Louver' : 'Ventilasi & Louver' },
    { id: 'solid', label: isEn.value ? 'Minimalist Solid' : 'Solid Minimalis' }
  ])

  const navSections = computed(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' }
  ])

  const keyMetrics = computed(() => [
    { label: isEn.value ? 'Width' : 'Lebar', value: '70 cm' },
    { label: isEn.value ? 'Height' : 'Tinggi', value: '200 cm' },
    { label: isEn.value ? 'Dimensions' : 'Dimensi', value: isEn.value ? 'Custom' : 'Custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 mm' },
  ])

  const productData = computed(() => ({
    title: isEn.value ? 'Bathroom Door' : 'Pintu Kamar Mandi',
    parentCategory: isEn.value ? 'Doors' : 'Pintu',
    category: isEn.value ? 'Decorative' : 'Dekoratif',
    tagline: isEn.value
      ? 'KENCANA Bathroom Doors provide innovative lightweight steel solutions that are strong, durable, and ideal for humid spaces.'
      : 'Pintu Kamar Mandi KENCANA hadir sebagai solusi inovatif berbahan baja ringan yang kuat, tahan lama, dan cocok untuk area lembap.',
    secondaryTagline: isEn.value
      ? 'Exceptional resistance against humidity, corrosion, termites, and rotting for life'
      : 'Memiliki daya tahan luar biasa terhadap kelembaban, karat, serta bebas dari rayap dan pelapukan',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    technicalBannerBg: '/assets/pintu/km-classic/Group-48096581-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'MINIMALIST LIGHTWEIGHT STEEL DOORS WITH MAXIMUM WATERPROOFING'
      : 'PINTU BAJA RINGAN MINIMALIS DENGAN KETAHANAN AIR MAKSIMAL',
    technicalDrawingImage: '/assets/pintu/spekpintukm.png',
    illustrationImage:
      '/assets/pintu/km-classic/Pintu-kamar-mandi-horizontal-kaca-samping-bukaan-kanan-coklat-ranayapu-3-5.png',
    featuresBanner: '/assets/pintu/km-classic/Group-48096501-1-scaled.png',
    typesBanner: '/assets/pintu/km-classic/Group-48096583-1-scaled.png',
    accessoriesImage: '/assets/pintu/km-classic/Group-48096474.png',
    installationVideoId: 'FpJ1VMfHloM',
    installationVideoUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM',
    navSections: navSections.value
  }))

  const doorModels = computed<DoorModel[]>(() => [
    {
      id: 'velva',
      name: 'Velva',
      image: '/assets/pintu/km-classic/KM-Velva.webp',
      category: 'glass',
      description: isEn.value
        ? 'Dual-section vertical groove panels with a central crossbar, offering a solid and aesthetic look.'
        : 'Dua bidang panel alur vertikal berpalang tengah memberikan kesan kokoh, rapi, dan estetis.'
    },
    {
      id: 'serra',
      name: 'Serra',
      image: '/assets/pintu/km-classic/KM-Serra.webp',
      category: 'louver',
      description: isEn.value
        ? 'Dual independent upper and lower louver zones accelerate steam dissipation after showers.'
        : 'Dua zona ventilasi independen atas dan bawah mempercepat sirkulasi uap air panas setelah mandi.'
    },
    {
      id: 'fuerte',
      name: 'Fuerte',
      image: '/assets/pintu/km-classic/KM-Fuerte.webp',
      category: 'solid',
      description: isEn.value
        ? 'Full louver ventilation keeps bathrooms continuously dry, cool, mold-free, and odorless.'
        : 'Ventilasi jalusi louver penuh menjaga kamar mandi selalu kering, sejuk, bebas jamur dan bau lembap.'
    },
    {
      id: 'fuerte-2',
      name: 'Fuerte 2',
      image: '/assets/pintu/km-classic/KM-Fuerte-2.webp',
      category: 'solid',
      description: isEn.value
        ? 'Solid vertical groove panel gives total privacy without line of sight and absolute rust immunity.'
        : 'Panel solid alur vertikal memberi privasi total tanpa celah pandang dengan ketahanan karat absolut.'
    },
    {
      id: 'frosta',
      name: 'Frosta',
      image: '/assets/pintu/km-classic/KM-Frosta.webp',
      category: 'glass',
      description: isEn.value
        ? 'Maximum natural lighting from top frosted glass paired with bottom louvers for fresh wet areas.'
        : 'Penerangan alami maksimal dari panel kaca buram atas dipadu kisi ventilasi bawah untuk area basah segar.'
    },
    {
      id: 'brisa',
      name: 'Brisa',
      image: '/assets/pintu/km-classic/KM-Brisa.webp',
      category: 'louver',
      description: isEn.value
        ? 'Optimal air circulation via dual louvers combined with private vertical frosted glass strips.'
        : 'Sirkulasi udara optimal melalui kisi jalusi louver ganda dipadu privasi strip kaca buram vertikal.'
    }
  ])

  const colorSwatches = computed<PintuColorSwatchItem[]>(() => [
    {
      id: 'coklat-ranayapu',
      name: isEn.value ? 'Ranayapu Brown' : 'Coklat Ranayapu',
      icon: '/assets/pintu/km-classic/Group-48096289-1-1.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-3-2.png'
    },
    {
      id: 'kayu-oak-km',
      name: isEn.value ? 'Bathroom Oak Wood' : 'Kayu Oak KM',
      icon: '/assets/pintu/km-classic/Group-48096290-2.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-1-5-300x216.png'
    },
    {
      id: 'putih-solid',
      name: isEn.value ? 'Solid White' : 'Putih Solid',
      icon: '/assets/pintu/km-classic/Group-48096291-1.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-1-6-300x216.png'
    }
  ])

  const introCards = computed(() => [
    {
      id: 'tahan-kelembapan',
      badge: isEn.value ? 'High Moisture Resistance' : 'Tahan Kelembapan Tinggi',
      title: isEn.value
        ? 'Bathroom Door Solution Immune to Rot & Water Damage'
        : 'Solusi Pintu Kamar Mandi Kebal Keropos & Air',
      description: isEn.value
        ? 'Specially designed for wet and extremely humid areas. Zinium G550 steel will not rust or rot even with daily exposure to soapy water.'
        : 'Dirancang khusus untuk area basah dan lembap ekstrem. Baja lapis Zinium G550 tidak berkarat dan tidak keropos meskipun terpapar cipratan air sabun setiap hari.',
      image: '/assets/pintu/km-classic/intro-door-tall.webp',
      imageAlt: isEn.value ? 'KENCANA Bathroom Door Structural Detail' : 'Detail Struktur Pintu Kamar Mandi KENCANA'
    },
    {
      id: 'anti-rayap',
      badge: isEn.value ? '100% Termite Proof' : '100% Anti Rayap',
      title: isEn.value
        ? 'Termite-Free, Rot-Free & Hygienic Without Mold'
        : 'Bebas Rayap, Lapuk & Higienis Tanpa Jamur',
      description: isEn.value
        ? 'Hygienic inorganic Zinium metal repels termites and fungi. Easy to clean and maintains a sanitary, healthy bathroom environment for life.'
        : 'Material metal Zinium higienis yang tidak disukai rayap dan jamur. Sangat mudah dibersihkan dan menjaga kebersihan serta kesehatan lingkungan kamar mandi Anda seumur hidup.',
      image: '/assets/pintu/km-classic/intro-door-top.webp',
      imageAlt: isEn.value ? 'Bathroom Door Frame & Panel Detail' : 'Detail Kusen & Panel Pintu Kamar Mandi'
    },
    {
      id: 'beragam-model',
      badge: isEn.value ? 'Various Models & Colors' : 'Beragam Model & Warna',
      title: isEn.value
        ? 'Minimalist Models Available with Air Circulation Louvers'
        : 'Tersedia Beragam Model Minimalis & Sirkulasi Udara',
      description: isEn.value
        ? 'Modern design variations from privacy frosted glass panels to louver slats for natural airflow that prevents damp odors.'
        : 'Pilihan varian model modern mulai dari panel kaca buram privasi hingga kisi jalusi louver untuk sirkulasi udara alami yang segar dan mencegah bau apek.',
      image: '/assets/pintu/km-classic/intro-door-handle.webp',
      imageAlt: isEn.value ? 'Bathroom Door Handle & Ventilation Detail' : 'Detail Handle & Ventilasi Pintu Kamar Mandi'
    }
  ])
  const introShowcaseItems = introCards

  const features = computed(() => [
    {
      id: 'f1',
      icon: '/assets/icons/8.png',
      title: isEn.value ? '100% Waterproof & Non-Porous' : '100% Tahan Air & Bebas Keropos',
      description: isEn.value
        ? 'Zinium G550 coated steel resists constant water splashes and high humidity without decomposing.'
        : 'Material baja lapis Zinium G550 tahan cipratan air konstan dan kelembapan tinggi tanpa keropos.'
    },
    {
      id: 'f2',
      icon: '/assets/icons/7.png',
      title: isEn.value ? 'Mold-Free & Easy to Clean' : 'Bebas Jamur & Mudah Dibersihkan',
      description: isEn.value
        ? 'Hygienic surface repels moss and bacteria, easily wiped down with a simple damp cloth.'
        : 'Permukaan higienis anti lumut dan bakteri, cukup dibersihkan dengan kain basah biasa.'
    },
    {
      id: 'f3',
      icon: '/assets/icons/9.png',
      title: isEn.value ? 'Precision Lock & Fresh Airflow' : 'Presisi Kunci & Sirkulasi Higienis',
      description: isEn.value
        ? 'Equipped with louver vent options for natural ventilation, preventing stuffy, stagnant bathroom air.'
        : 'Dilengkapi opsi jalusi louver untuk ventilasi udara segar agar kamar mandi tidak pengap dan bau.'
    },
    {
      id: 'f4',
      icon: '/assets/icons/4.png',
      title: isEn.value ? 'Chemical & Detergent Resistant' : 'Tahan Kimia & Sabun Pembersih',
      description: isEn.value
        ? 'Tough protective coating withstands soap foam splashes and floor cleaning chemicals.'
        : 'Lapisan coating protektif yang tangguh terhadap percikan busa sabun dan cairan pembersih lantai.'
    }
  ])

  const accessoriesList = computed<PintuAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Moisture-Resistant Steel Frame' : 'Kusen Baja Tahan Lembap',
      subtitle: isEn.value ? 'Wet Area Frame' : 'Kusen Area Basah',
      image: '/assets/pintu/km-classic/KM-Velva.webp',
      description: isEn.value
        ? 'Precision Zinium steel frame with watertight acoustic seals and lifetime corrosion resistance.'
        : 'Kusen presisi baja Zinium dengan segel peredam kedap air dan anti keropos seumur hidup.',
      specs: [
        { label: isEn.value ? 'Material' : 'Material', value: 'Baja Zinium G550' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.60 – 0.70 mm' },
        { label: isEn.value ? 'Advantage' : 'Keunggulan', value: isEn.value ? '100% Water & Soap Resistant' : '100% Tahan Air & Sabun' }
      ]
    },
    {
      name: isEn.value ? 'Thumbturn Handle & Emergency Lockset' : 'Handle & Lockset Thumbturn',
      subtitle: isEn.value ? 'Emergency Release' : 'Pengunci Darurat',
      image: '/assets/pintu/km-classic/Group-48096474.png',
      description: isEn.value
        ? 'Equipped with an interior turn-knob and exterior emergency slot for occupant safety and ease.'
        : 'Dilengkapi knop putar dari dalam dan celah darurat dari luar demi keamanan dan kenyamanan penghuni.',
      specs: [
        { label: isEn.value ? 'Material' : 'Bahan', value: 'Stainless Steel SUS 304' },
        { label: isEn.value ? 'Feature' : 'Fitur', value: 'Emergency Release Slot' },
        { label: isEn.value ? 'Standard' : 'Standar', value: isEn.value ? 'Anti-Rust Wet Area' : 'Anti Karat Area Lembap' }
      ]
    },
    {
      name: isEn.value ? 'SUS 304 Stainless Steel Hinges' : 'Engsel Stainless Steel SUS 304',
      subtitle: isEn.value ? 'Chemical Corrosion Resistant' : 'Anti Korosi Kimia',
      image: '/assets/pintu/km-classic/Group-48096474.png',
      description: isEn.value
        ? 'Resists acidic bathroom cleaners and detergents; hinges swing smoothly without rusting.'
        : 'Tahan paparan asam dan deterjen pembersih kamar mandi, ayunan tetap lancar tanpa karat.',
      specs: [
        { label: isEn.value ? 'Material' : 'Material', value: 'Full Stainless SUS 304' },
        { label: isEn.value ? 'Characteristics' : 'Karakteristik', value: isEn.value ? 'Immune to Soapy Water Corrosion' : 'Kebal Korosi Air Sabun' },
        { label: isEn.value ? 'Load Capacity' : 'Beban', value: isEn.value ? 'Up to 50 kg' : 'Hingga 50 kg' }
      ]
    },
    {
      name: isEn.value ? 'Airflow Louver Slats' : 'Jalusi Louver Airflow',
      subtitle: isEn.value ? 'Fresh Ventilation' : 'Ventilasi Segar',
      image: '/assets/pintu/km-classic/KM-Serra.webp',
      description: isEn.value
        ? 'Aerodynamic ventilation slats circulate fresh air without compromising occupant privacy.'
        : 'Bilah kisi ventilasi aerodinamis yang mengalirkan udara segar tanpa mengorbankan privasi.',
      specs: [
        { label: isEn.value ? 'Material' : 'Bahan', value: 'Baja Lapis Zinium' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Anti-Odor & Anti-Humidity' : 'Anti Bau & Lembap' },
        { label: isEn.value ? 'Maintenance' : 'Perawatan', value: isEn.value ? 'Easy to Clean' : 'Mudah Dibersihkan' }
      ]
    }
  ])

  const installationSteps = computed(() => isEn.value ? [
    'Measure the bathroom wall opening and verify floor slope compatibility',
    'Install KENCANA corrosion-resistant steel frame with waterproof acoustic seal',
    'Mount SUS 304 stainless steel hinges onto the frame and door leaf',
    'Hang door leaf, attach emergency thumbturn lockset, and verify smooth circulation'
  ] : [
    'Ukur kesikuan dinding kamar mandi dan pastikan kemiringan lantai pas',
    'Pasang kusen baja anti karat KENCANA dengan seal peredam air',
    'Pasang engsel stainless steel SUS 304 pada kusen dan daun pintu',
    'Pasang daun pintu, handle thumbturn darurat, dan tes kelancaran sirkulasi'
  ])

  return {
    filterCategories,
    navSections,
    keyMetrics,
    productData,
    doorModels,
    colorSwatches,
    introCards,
    introShowcaseItems,
    features,
    accessoriesList,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedModelId,
    activeSwatchId,
    selectModel,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}
