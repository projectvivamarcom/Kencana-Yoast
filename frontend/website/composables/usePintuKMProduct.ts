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
const selectedModelId = ref('fuerte')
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
      ? 'Designed for humid areas with strong and durable lightweight steel material. Provides optimal durability and comfortable long-term use.'
      : 'Dirancang untuk area lembap dengan material baja ringan yang kuat dan tahan lama. Memberikan ketahanan optimal serta kenyamanan penggunaan dalam jangka panjang.',
    secondaryTagline: isEn.value
      ? 'Exceptional resistance against humidity, corrosion, termites, and rotting for life'
      : 'Memiliki daya tahan luar biasa terhadap kelembaban, karat, serta bebas dari rayap dan pelapukan',
    heroBgImage: '/assets/pintu/herokm.png',
    technicalBannerBg: '/assets/pintu/km-classic/Group-48096581-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Minimalist Lightweight Steel Doors with Maximum Waterproofing'
      : 'Pintu Baja Ringan Minimalis dengan Ketahanan Air Maksimal',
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
      id: 'fuerte',
      name: 'Fuerte',
      image: '/assets/pintu/km-classic/KM-Fuerte.webp',
      category: 'louver',
      categoryLabel: isEn.value ? 'Full Louver' : 'Louver Penuh',
      specs: isEn.value ? [
        'Zinium G550 Steel 0.35 mm',
        'Full top-to-bottom louvers',
        'Continuous natural airflow',
        'Zero moisture retention'
      ] : [
        'Baja Zinium G550 0.35 mm',
        'Kisi jalusi penuh atas ke bawah',
        'Sirkulasi udara alami kontinu',
        'Bebas hawa pengap & lembap'
      ],
      description: isEn.value
        ? 'Full louver ventilation keeps bathrooms continuously dry, cool, mold-free, and odorless.'
        : 'Ventilasi jalusi louver penuh menjaga kamar mandi selalu kering, sejuk, bebas jamur dan bau lembap.'
    },
    {
      id: 'brisa',
      name: 'Brisa',
      image: '/assets/pintu/km-classic/KM-Brisa.webp',
      category: 'glass',
      categoryLabel: isEn.value ? 'Side Glass & Louver' : 'Kaca Samping & Louver',
      specs: isEn.value ? [
        'Zinium G550 Steel 0.35 mm',
        'Left side frosted glass panel',
        'Upper & lower louver airflow',
        '100% Waterproof & rust-proof'
      ] : [
        'Baja Zinium G550 0.35 mm',
        'Panel strip kaca buram samping',
        'Ventilasi kisi jalusi louver ganda',
        '100% Tahan air & anti karat'
      ],
      description: isEn.value
        ? 'Optimal air circulation via dual louvers combined with private vertical frosted glass strips.'
        : 'Sirkulasi udara optimal melalui kisi jalusi louver ganda dipadu privasi strip kaca buram vertikal.'
    },
    {
      id: 'frosta',
      name: 'Frosta',
      image: '/assets/pintu/km-classic/KM-Frosta.webp',
      category: 'glass',
      categoryLabel: isEn.value ? 'Top Glass & Louver' : 'Kaca Atas & Louver',
      specs: isEn.value ? [
        'Zinium G550 Steel 0.35 mm',
        'Upper frosted daylight glass',
        'Bottom airflow louver slats',
        'Easy to clean & anti-mildew'
      ] : [
        'Baja Zinium G550 0.35 mm',
        'Kaca buram atas pencahayaan alami',
        'Kisi ventilasi louver bawah',
        'Mudah dibersihkan & anti lumut'
      ],
      description: isEn.value
        ? 'Maximum natural lighting from top frosted glass paired with bottom louvers for fresh wet areas.'
        : 'Penerangan alami maksimal dari panel kaca buram atas dipadu kisi ventilasi bawah untuk area basah segar.'
    },
    {
      id: 'serra',
      name: 'Serra',
      image: '/assets/pintu/km-classic/KM-Serra.webp',
      category: 'louver',
      categoryLabel: isEn.value ? 'Dual Louver' : 'Jalusi Ganda',
      specs: isEn.value ? [
        'Zinium G550 Steel 0.35 mm',
        'Upper & lower independent louvers',
        'Rapid steam and odor release',
        'Long-term durability'
      ] : [
        'Baja Zinium G550 0.35 mm',
        'Louver independen atas & bawah',
        'Pelepas uap air panas cepat',
        'Tahan banting jangka panjang'
      ],
      description: isEn.value
        ? 'Dual independent upper and lower louver zones accelerate steam dissipation after showers.'
        : 'Dua zona ventilasi independen atas dan bawah mempercepat sirkulasi uap air panas setelah mandi.'
    },
    {
      id: 'fuerte-2',
      name: 'Fuerte 2',
      image: '/assets/pintu/km-classic/KM-Fuerte-2.webp',
      category: 'solid',
      categoryLabel: isEn.value ? 'Solid Minimalist' : 'Solid Minimalis',
      specs: isEn.value ? [
        'Zinium G550 Steel 0.35 mm',
        'Solid vertical emboss grooves',
        '100% Visual and sound privacy',
        'Corrosion immune steel'
      ] : [
        'Baja Zinium G550 0.35 mm',
        'Alur vertikal solid rapi',
        'Privasi visual & suara maksimal',
        'Baja kebal korosi & karat'
      ],
      description: isEn.value
        ? 'Solid vertical groove panel gives total privacy without line of sight and absolute rust immunity.'
        : 'Panel solid alur vertikal memberi privasi total tanpa celah pandang dengan ketahanan karat absolut.'
    },
    {
      id: 'velva',
      name: 'Velva',
      image: '/assets/pintu/km-classic/KM-Velva.webp',
      category: 'solid',
      categoryLabel: isEn.value ? 'Crossbar Solid' : 'Solid Palang Tengah',
      specs: isEn.value ? [
        'Zinium G550 Steel 0.35 mm',
        'Dual vertical embossed fields',
        'Reinforced central crossbar',
        'Rigid & durable structure'
      ] : [
        'Baja Zinium G550 0.35 mm',
        'Dua bidang alur vertikal simetris',
        'Palang penguat di bagian tengah',
        'Struktur kokoh & presisi'
      ],
      description: isEn.value
        ? 'Dual-section vertical groove panels with a central crossbar, offering a solid and aesthetic look.'
        : 'Dua bidang panel alur vertikal berpalang tengah memberikan kesan kokoh, rapi, dan estetis.'
    }
  ])

  const colorSwatches = computed<PintuColorSwatchItem[]>(() => [
    {
      id: 'coklat-ranayapu',
      name: isEn.value ? 'Ranayapu Brown' : 'Coklat Ranayapu',
      icon: '/assets/pintu/km-classic/Group-48096289-1-1.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-6-300x216.png'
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
      title: isEn.value
        ? 'Resistant to Humidity'
        : 'Tahan terhadap kelembapan',
      image: '/assets/pintu/km-classic/intro-door-tall.webp',
      imageAlt: isEn.value ? 'Resistant to Humidity Bathroom Door' : 'Tahan terhadap kelembapan Pintu Kamar Mandi KENCANA'
    },
    {
      id: 'siku-pintu-presisi',
      title: isEn.value
        ? 'Precise Door Sills'
        : 'Siku pintu presisi',
      image: '/assets/pintu/km-classic/intro-door-top.webp',
      imageAlt: isEn.value ? 'Precise Door Sills Bathroom Door' : 'Siku pintu presisi Pintu Kamar Mandi KENCANA'
    },
    {
      id: 'handle-pintu-stylish',
      title: isEn.value
        ? 'Stylish Door Handles'
        : 'Handle pintu stylish',
      image: '/assets/pintu/km-classic/intro-door-handle.webp',
      imageAlt: isEn.value ? 'Stylish Door Handles Bathroom Door' : 'Handle pintu stylish Pintu Kamar Mandi KENCANA'
    }
  ])
  const introShowcaseItems = introCards

  const features = computed(() => [
    {
      id: 'f1',
      icon: '/assets/img/icon/courage 1 [Vectorized].png',
      title: isEn.value ? 'Strong & Durable' : 'Kuat & tahan lama',
      description: isEn.value
        ? 'Made from high-grade lightweight steel (BjLAS G550) with tensile strength up to 550 MPa'
        : 'Terbuat dari baja ringan mutu tinggi (BjLAS G550) dengan kekuatan tarik hingga 550 MPa'
    },
    {
      id: 'f2',
      icon: '/assets/img/icon/bug_690870 1 [Vectorized].png',
      title: isEn.value ? 'Termite Resistant' : 'Anti rayap',
      description: isEn.value
        ? 'Free from termite infestation issues, far more durable than wood'
        : 'Bebas dari masalah serangan rayap, lebih awet dibandingkan kayu'
    },
    {
      id: 'f3',
      icon: '/assets/img/icon/width 1.png',
      title: isEn.value ? 'Custom Size Upon Request' : 'Ukuran sesuai permintaan',
      description: 'Custom'
    },
    {
      id: 'f4',
      icon: '/assets/img/icon/house 1.png',
      title: isEn.value ? 'Minimalist & Modern Design' : 'Desain minimalis dan modern',
      description: isEn.value
        ? 'Can be finished in various colors and textures to match preferences'
        : 'Bisa difinishing dengan berbagai warna dan tekstur sesuai selera'
    },
    {
      id: 'f5',
      icon: '/assets/img/icon/practice 1.png',
      title: isEn.value ? 'More Practical & Faster Installation' : 'Pemasangan lebih praktis & cepat',
      description: isEn.value
        ? 'Lighter weight makes installation easier and faster'
        : 'Bobot yang lebih ringan memudahkan pemasangan'
    },
    {
      id: 'f6',
      icon: '/assets/img/icon/technical-support 1.png',
      title: isEn.value ? 'Low Maintenance' : 'Minim perawatan',
      description: isEn.value
        ? 'Simply clean periodically to keep it looking brand new'
        : 'Cukup dibersihkan secara berkala agar tetap terlihat seperti baru'
    },
    {
      id: 'f7',
      icon: '/assets/img/icon/paint 1.png',
      title: isEn.value ? 'No Painting Required' : 'Tidak perlu dicat',
      description: isEn.value ? 'Pre-finished colors do not require repainting' : 'Warna tahan lama tanpa perlu pengecatan ulang'
    },
    {
      id: 'f8',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Made from high quality materials'
        : 'Memakai bahan yang berkualitas'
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
