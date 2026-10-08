import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface ParaParaMetric {
  label: string
  value: string
  sublabel?: string
}

export interface ParaParaMaterialSpec {
  label: string
  value: string
  description?: string
  tag?: string
}

export interface ParaParaFeatureItem {
  id: string
  title: string
  description?: string
  iconName: string
}

export interface ParaParaColorSwatch {
  id: string
  name: string
  bgPattern: string
  maskImage: string
  renderImage: string
  description?: string
}

export interface ParaParaAccessoryItem {
  name: string
  subtitle: string
  image: string
  description: string
  specs: { label: string; value: string }[]
}

export interface ParaParaNavSection {
  id: string
  label: string
}

export const useParaParaProduct = () => {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const navSections = computed<ParaParaNavSection[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Benefits' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const keyMetrics = computed<ParaParaMetric[]>(() => [
    { label: isEn.value ? 'Flange Height' : 'Tinggi Sayap', value: '54 mm | 79 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.55 mm' },
    { label: isEn.value ? 'Lip Width' : 'Lebar Bibir', value: '7 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '30 mm' },
  ])

  const materialSpecs = computed<ParaParaMaterialSpec[]>(() => [
    { label: isEn.value ? 'Product Name' : 'Nama Produk', value: 'Para-Para' },
    { label: isEn.value ? 'Flange Height' : 'Tinggi Sayap', value: '54 mm | 79 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.55 mm' },
    { label: isEn.value ? 'Lip Width' : 'Lebar Bibir', value: '7 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '30 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: 'Custom' },
    { label: isEn.value ? 'Accessories' : 'Aksesori', value: 'Bracket, Tie Rod M4 + Mur, Hanger' },
  ])

  // 5 Official Colors inspected from the live website
  const colorSwatches = computed<ParaParaColorSwatch[]>(() => [
    {
      id: 'swatch-acacia',
      name: 'Acacia Wood Cherry',
      bgPattern: '/assets/img/color/Group-48096289-2.png',
      maskImage: '/assets/img/color/acacia.png',
      renderImage: '/images/products/para-para/para-para-acacia.png',
      description: isEn.value ? 'Warm exotic acacia wood grain finish' : 'Finishing serat kayu akasia eksotis nan hangat'
    },
    {
      id: 'swatch-black',
      name: isEn.value ? 'Black' : 'Hitam',
      bgPattern: '/assets/img/color/Group-48096290-1.png',
      maskImage: '/assets/img/color/hitam.png',
      renderImage: '/images/products/para-para/para-para-hitam.png',
      description: isEn.value ? 'Elegant modern charcoal finish' : 'Finishing arang modern nan elegan'
    },
    {
      id: 'swatch-grey',
      name: isEn.value ? 'Grey' : 'Abu-abu',
      bgPattern: '/assets/img/color/Group-48096292-1.png',
      maskImage: '/assets/img/color/abuabu.png',
      renderImage: '/images/products/para-para/para-para-abuabu.png',
      description: isEn.value ? 'Neutral contemporary minimalist grey finish' : 'Finishing abu-abu netral minimalis kontemporer'
    },
    {
      id: 'swatch-white',
      name: isEn.value ? 'White' : 'Putih',
      bgPattern: '/assets/img/color/Group-48096293-7.png',
      maskImage: '/assets/img/color/white.png',
      renderImage: '/images/products/para-para/para-para-putih.png',
      description: isEn.value ? 'Architectural clean white finish' : 'Finishing putih bersih berkelas arsitektural'
    },
    {
      id: 'swatch-cherry',
      name: 'Cherry Wood',
      bgPattern: '/assets/img/color/Group-48096295-1-1.png',
      maskImage: '/assets/img/color/cherry.png',
      renderImage: '/images/products/para-para/para-para-cherrywood.png',
      description: isEn.value ? 'Natural warm cherry wood finish' : 'Finishing serat kayu cherry bernuansa alami'
    }
  ])

  const activeColor = ref<ParaParaColorSwatch>(colorSwatches.value[0])
  const hoveredColor = ref<ParaParaColorSwatch | null>(null)

  const selectColor = (swatch: ParaParaColorSwatch) => {
    activeColor.value = swatch
  }

  // 8 Real HTML Features matching the official website
  const features = computed<ParaParaFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Aesthetics' : 'Estetika',
      description: isEn.value
        ? 'Can give an attractive and natural aesthetic touch to a building or room.'
        : 'Para-para dapat memberikan sentuhan estetika yang menarik dan alami pada bangunan atau ruangan.',
      iconName: 'star 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Air circulation' : 'Sirkulasi udara',
      description: isEn.value
        ? 'Can help maintain good air circulation, making the room feel more comfortable and healthy.'
        : 'Para-para dapat membantu menjaga sirkulasi udara yang baik, sehingga ruangan terasa lebih nyaman dan sehat.',
      iconName: 'air-conditioner 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Light regulation' : 'Pengaturan cahaya',
      description: isEn.value
        ? 'Can regulate the amount of light entering the room, so the room is not too hot.'
        : 'Para-para dapat mengatur jumlah cahaya yang masuk ke dalam ruangan, sehingga ruangan tidak terlalu panas.',
      iconName: 'brightness-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Energy efficiency' : 'Efisiensi energi',
      description: isEn.value
        ? 'Can help reduce energy bills because it can reduce heating and cooling intensity.'
        : 'Para-para dapat membantu mengurangi tagihan energi karena dapat mengurangi intensitas pemanasan dan pendinginan.',
      iconName: 'energy-saving 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Termite Resistant' : 'Anti Rayap',
      description: isEn.value
        ? 'Also termite resistant because it is made of galvalume material'
        : 'Para-para juga anti rayap karena terbuat dari bahan galvalume',
      iconName: 'bug_690870 1 [Vectorized].png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Visual barrier' : 'Penghalang visual',
      description: isEn.value
        ? 'Can function as a visual barrier without completely blocking natural lighting.'
        : 'Para-para dapat berfungsi sebagai penghalang visual tanpa sepenuhnya menghalangi pencahayaan alami.',
      iconName: 'witness 1.png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Color Variants Available' : 'Tersedia Varian Warna',
      description: isEn.value
        ? 'Can also be produced with color variants'
        : 'Para-para juga bisa diproduksi dengan varian warna',
      iconName: 'art 1.png'
    }
  ])

  // 4 Core Highlight Badges
  const highlightBadges = computed(() => [
    { label: isEn.value ? 'Rust Resistant' : 'Tidak Mudah Berkarat', icon: 'Shield', detail: 'Baja ZINIUM SNI' },
    { label: isEn.value ? 'Termite & Mold Proof' : 'Anti Rayap & Jamur', icon: 'BugOff', detail: isEn.value ? 'Maintenance Free' : 'Bebas Perawatan' },
    { label: isEn.value ? 'Lightweight Yet Sturdy' : 'Ringan Namun Kokoh', icon: 'Feather', detail: isEn.value ? 'High Precision' : 'Presisi Tinggi' },
    { label: isEn.value ? 'Rapid Installation' : 'Pemasangan Cepat', icon: 'Wrench', detail: isEn.value ? 'Interlocking Hanger System' : 'Sistem Hanger Interlocking' }
  ])

  // 5 Authentic Accessories matching the official catalog
  const accessories = computed<ParaParaAccessoryItem[]>(() => [
    {
      name: 'Drilling Screw',
      subtitle: isEn.value ? 'SDS TEK Fastener Screws' : 'Sekrup Pengencang SDS TEK',
      image: '/images/products/para-para/acc-screw-clean.png',
      description: isEn.value
        ? 'Self Drilling Screw (SDS) with special drill bit point for fast, rigid, and precise profile locking.'
        : 'Self Drilling Screw (SDS) atau sekrup TEK dengan ujung mata bor khusus untuk penguncian profil yang cepat, kuat, dan presisi.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '8×13 | 12×20 | 12×45 | 12×50' },
        { label: 'Material', value: isEn.value ? 'Anti-Corrosion Galvanized Carbon Steel' : 'Baja Karbon Galvanis Anti Korosi' },
        { label: isEn.value ? 'Feature' : 'Fitur', value: isEn.value ? 'Precision Self-Drilling Bit' : 'Mata Bor Self-Drilling Presisi' }
      ]
    },
    {
      name: isEn.value ? 'M4 Nut' : 'Mur M4',
      subtitle: isEn.value ? 'Hanger Frame Lock' : 'Pengunci Rangka Hanger',
      image: '/images/products/para-para/acc-mur-clean.png',
      description: isEn.value
        ? 'Precision threaded 4 mm nut to lock hanger rods (T-ROD) onto ceiling suspension structures.'
        : 'Mur drat presisi ukuran ulir 4 mm untuk mengunci batang penggantung (T-ROD) pada struktur rangka penggantung plafon.',
      specs: [
        { label: isEn.value ? 'Thread Size' : 'Ukuran Ulir', value: 'M4 (4 mm)' },
        { label: isEn.value ? 'Width Across Flats' : 'Lebar Sisi', value: '7 mm' },
        { label: isEn.value ? 'Height' : 'Tinggi Mur', value: '3.2 mm (Pitch 0.7 mm)' }
      ]
    },
    {
      name: 'T-ROD M4',
      subtitle: isEn.value ? 'Precision Suspension Rod' : 'Batang Penggantung Presisi',
      image: '/images/products/para-para/acc-trod-clean.png',
      description: isEn.value
        ? 'Threaded steel rod used to suspend hanger profiles from concrete slabs or roof frames firmly and evenly.'
        : 'Batang ulir drat baja yang digunakan untuk menggantung profil hanger pada dak atau rangka atap secara kokoh dan teratur.',
      specs: [
        { label: isEn.value ? 'Diameter' : 'Diameter', value: 'M4 (4 mm)' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom to Order' : 'Sesuai Kebutuhan (Custom)' },
        { label: 'Material', value: isEn.value ? 'Galvanized Threaded Steel' : 'Baja Ulir Lapis Galvanis' }
      ]
    },
    {
      name: isEn.value ? 'Concrete Nails' : 'Paku Beton',
      subtitle: isEn.value ? 'Structural Anchor Fixation' : 'Fiksasi Angkur Struktural',
      image: '/images/products/para-para/acc-paku-clean.png',
      description: isEn.value
        ? 'High-tensile nails designed specifically for corner and frame edge anchoring into concrete walls or slabs.'
        : 'Paku berkekuatan tinggi khusus untuk penjangkaran sudut dan tepi rangka ke struktur dinding atau dak beton.',
      specs: [
        { label: 'Material', value: isEn.value ? 'High-Grade Tested Carbon Steel' : 'Baja Karbon Tinggi Teruji' },
        { label: isEn.value ? 'Adhesion' : 'Daya Rekat', value: isEn.value ? 'Strong on Concrete & Stone' : 'Kuat pada Media Beton & Batu' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Frame Corner Anchoring' : 'Penjangkaran Sudut Rangka' }
      ]
    },
    {
      name: 'Flashing',
      subtitle: isEn.value ? 'Cover Profile & Edge Trims' : 'Profil Penutup & List Tepian',
      image: '/images/products/para-para/acc-flashing-clean.png',
      description: isEn.value
        ? 'Protective edge trim profile to deliver neat, sealed, and protected louver finish.'
        : 'Profil pelindung list tepi dinding untuk memberikan hasil akhir instalasi kisi-kisi yang rapi, rapat, dan terlindungi.',
      specs: [
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.75 – 1.00 mm' },
        { label: 'Material', value: 'ZINIUM G550' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'T-ROD Suspension & Edge Trim' : 'Gantungan T-ROD & List Tepi' }
      ]
    }
  ])

  const showcaseItems = computed(() => [
    {
      id: 'profil-bilah',
      title: isEn.value ? 'Modern & Aesthetic Design' : 'Desain modern & estetik',
      image: '/images/products/para-para/para-para-1-clean.png',
      imageAlt: isEn.value ? 'Modern & Aesthetic Design Para-Para KENCANA' : 'Desain modern & estetik Para-Para KENCANA'
    },
    {
      id: 'hanger-interlocking',
      title: isEn.value ? 'Termite Resistant' : 'Anti rayap',
      image: '/images/products/para-para/para-para-3-clean.png',
      imageAlt: isEn.value ? 'Termite Resistant Para-Para KENCANA' : 'Anti rayap Para-Para KENCANA'
    },
    {
      id: 'flashing-trod',
      title: isEn.value ? 'Strong & Long-Lasting' : 'Kuat & tahan lama',
      image: '/images/products/para-para/para-para-2-clean.png',
      imageAlt: isEn.value ? 'Strong & Long-Lasting Para-Para KENCANA' : 'Kuat & tahan lama Para-Para KENCANA'
    }
  ])

  const productData = computed(() => ({
    title: 'Para-para',
    category: 'Para-Para',
    parentCategory: isEn.value ? 'Decorative' : 'Dekoratif',
    introBadge: 'KENCANA Architectural Decorative Series',
    tagline: isEn.value
      ? 'Lightweight Steel Louver Ceiling Innovation for Modern Architecture Aesthetics'
      : 'Inovasi Plafon Kisi-Kisi Baja Ringan untuk Estetika Arsitektur Modern',
    description: isEn.value
      ? 'Beautifying rooms and buildings with a lightweight steel blade system that presents a modern look and flexibility for various design needs. Suitable for ceiling, facade, carport, and semi-outdoor applications.'
      : 'Mempercantik ruang dan bangunan dengan sistem bilah berbahan baja ringan yang menghadirkan tampilan modern serta fleksibel untuk berbagai kebutuhan desain. Cocok diaplikasikan pada plafon, fasad, carport, maupun area semi outdoor.',
    heroBgImage: '/images/products/para-para/Group-48096894-2-Medium.png',
    sideImage: '/images/products/para-para/Group-48096597-2.png',
    technicalBannerBg: '/images/products/para-para/Group-48096602-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Easier and faster installation with clip-lock system without visible screws.'
      : 'Lebih mudah dipasang dan lebih cepat dengan sistem klip-lock tanpa baut atau sekrup.',
    technicalDrawingImage: '/images/products/para-para/teknis-para-para.png',
    technicalProfileImage: '/images/products/para-para/para-para-spek.png',
    technicalHangerImage: '/images/products/para-para/hanger-spek.png',
    featuresGraphicImage: '/images/products/para-para/Group-48096547-scaled.png',
    model3dUrl: '/models/Para-para-30x54-1.glb',
    hangerModel3dUrl: '/models/Hanger-Plafon.glb',
    installationVideoUrl: 'https://www.youtube.com/embed/tYl9QA6iOfc?rel=0&autoplay=0',
    colorSwatches: colorSwatches.value,
    navSections: navSections.value,
    showcaseItems: showcaseItems.value
  }))

  return {
    productData,
    navSections,
    keyMetrics,
    materialSpecs,
    colorSwatches,
    activeColor,
    hoveredColor,
    selectColor,
    features,
    highlightBadges,
    accessories,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}
