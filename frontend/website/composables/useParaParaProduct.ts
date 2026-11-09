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
  sublabel?: string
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
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Hanger Specs' : 'Spesifikasi Hanger' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  // 4 Official Profiles matching Brochure Image 2:
  // (30 x 54) mm | (30 x 79) mm | (72 x 24) mm | (114 x 24) mm
  const keyMetrics = computed<ParaParaMetric[]>(() => [
    { label: isEn.value ? 'Type (30 x 54)' : 'Tipe (30 x 54)', value: '(30 x 54) mm' },
    { label: isEn.value ? 'Type (30 x 79)' : 'Tipe (30 x 79)', value: '(30 x 79) mm' },
    { label: isEn.value ? 'Type (72 x 24)' : 'Tipe (72 x 24)', value: '(72 x 24) mm' },
    { label: isEn.value ? 'Type (114 x 24)' : 'Tipe (114 x 24)', value: '(114 x 24) mm' },
  ])

  // Detailed Specifications matching Brochure Image 2:
  // Tipe: (30 x 54) mm, (30 x 79) mm, (72 x 24) mm, (114 x 24) mm
  // Ketebalan: (0.35 – 0.55) mm
  // Bahan Dasar: Zinium G550 (Tegangan leleh minimum 5500 kg/cm2)
  const materialSpecs = computed<ParaParaMaterialSpec[]>(() => [
    {
      label: isEn.value ? 'Thickness' : 'Ketebalan',
      value: '(0.35 – 0.55) mm'
    },
    {
      label: isEn.value ? 'Base Material' : 'Bahan Dasar',
      value: 'Zinium® G550',
      sublabel: isEn.value ? 'Minimum yield strength 5500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm²'
    },
    {
      label: isEn.value ? 'Length' : 'Panjang',
      value: isEn.value ? 'Custom' : 'Custom'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan Pelindung',
      value: 'Zinc – Aluminium'
    }
  ])

  // 9 Official Colors from Brochure Image 2:
  // Cherry Wood, Acacia Wood Cherry, Cherry Wood Bubble, Tobac Brown,
  // Angsana Stone, Armour Grey, Coklat Konoweha, Putih Patanu, Hitam Riam
  const colorSwatches = computed<ParaParaColorSwatch[]>(() => [
    {
      id: 'swatch-cherry-wood',
      name: 'Cherry Wood',
      bgPattern: '/images/products/para-para/colors/pattern-cherry-wood.png',
      maskImage: '/assets/img/color/cherry.png',
      renderImage: '/images/products/para-para/para-para-cherrywood.png',
      description: isEn.value ? 'Warm golden cherry natural wood grain' : 'Finishing serat kayu cherry bernuansa alami cerah'
    },
    {
      id: 'swatch-acacia-wood-cherry',
      name: 'Acacia Wood Cherry',
      bgPattern: '/images/products/para-para/colors/pattern-acacia-wood-cherry.png',
      maskImage: '/assets/img/color/acacia.png',
      renderImage: '/images/products/para-para/para-para-acacia.png',
      description: isEn.value ? 'Warm exotic acacia wood grain finish' : 'Finishing serat kayu akasia eksotis nan hangat'
    },
    {
      id: 'swatch-cherry-wood-bubble',
      name: 'Cherry Wood Bubble',
      bgPattern: '/images/products/para-para/colors/pattern-cherry-wood-bubble.png',
      maskImage: '/assets/img/color/cherrywood.png',
      renderImage: '/images/products/para-para/para-para-acacia.png',
      description: isEn.value ? 'Elegant dark espresso bubble wood grain' : 'Finishing serat kayu espresso bubble berkarakter elegan'
    },
    {
      id: 'swatch-tobac-brown',
      name: 'Tobac Brown',
      bgPattern: '/images/products/para-para/colors/pattern-tobac-brown.png',
      maskImage: '/assets/img/color/tobac-brown.png',
      renderImage: '/images/products/para-para/para-para-acacia.png',
      description: isEn.value ? 'Deep luxurious tobacco brown tone' : 'Finishing warna cokelat tembakau bernuansa mewah'
    },
    {
      id: 'swatch-angsana-stone',
      name: 'Angsana Stone',
      bgPattern: '/images/products/para-para/colors/pattern-angsana-stone.png',
      maskImage: '/assets/img/color/angsana-stone.png',
      renderImage: '/images/products/para-para/para-para-abuabu.png',
      description: isEn.value ? 'Natural earth-toned stone grey accent' : 'Finishing aksen batu angsana bernuansa bumi yang tenang'
    },
    {
      id: 'swatch-armour-grey',
      name: 'Armour Grey',
      bgPattern: '/images/products/para-para/colors/pattern-armour-grey.png',
      maskImage: '/assets/img/color/armour-grey.png',
      renderImage: '/images/products/para-para/para-para-abuabu.png',
      description: isEn.value ? 'Sturdy modern contemporary grey finish' : 'Finishing abu-abu modern kontemporer yang kokoh'
    },
    {
      id: 'swatch-coklat-konoweha',
      name: 'Coklat Konoweha',
      bgPattern: '/images/products/para-para/colors/pattern-coklat-konoweha.png',
      maskImage: '/assets/img/color/coklat-konoweha.png',
      renderImage: '/images/products/para-para/para-para-cherrywood.png',
      description: isEn.value ? 'Soft warm aesthetic camel konoweha brown' : 'Finishing cokelat lembut konoweha nan estetik'
    },
    {
      id: 'swatch-putih-patanu',
      name: 'Putih Patanu',
      bgPattern: '/images/products/para-para/colors/pattern-putih-patanu.png',
      maskImage: '/assets/img/color/putih-patanu.png',
      renderImage: '/images/products/para-para/para-para-putih.png',
      description: isEn.value ? 'Architectural clean white patanu finish' : 'Finishing putih bersih patanu berkelas arsitektural'
    },
    {
      id: 'swatch-hitam-riam',
      name: 'Hitam Riam',
      bgPattern: '/images/products/para-para/colors/pattern-hitam-riam.png',
      maskImage: '/assets/img/color/hitam-riam.png',
      renderImage: '/images/products/para-para/para-para-hitam.png',
      description: isEn.value ? 'Solid modern charcoal riam black finish' : 'Finishing hitam pekat riam modern dan tegas'
    }
  ])

  const activeColor = ref<ParaParaColorSwatch>(colorSwatches.value[0])
  const hoveredColor = ref<ParaParaColorSwatch | null>(null)

  const selectColor = (swatch: ParaParaColorSwatch) => {
    activeColor.value = swatch
  }

  // 4 Core Keunggulan verbatim from Image 1:
  // 1. Anti Rayap: Anti rayap karena terbuat dari bahan galvalum.
  // 2. Sirkulasi Udara: Membantu menjaga sirkulasi udara yang baik, sehingga ruangan terasa lebih nyaman dan sehat.
  // 3. Efisiensi Energi: Membantu meminimalisir tagihan energi karena dapat mengurangi intensitas pemanasan dan pendinginan.
  // 4. Pengaturan Cahaya: Mengatur jumlah cahaya yang masuk ke dalam ruangan, sehingga ruangan tidak terlalu panas.
  const features = computed<ParaParaFeatureItem[]>(() => [
    {
      id: 'feat-anti-rayap',
      title: isEn.value ? 'Anti-Termite' : 'Anti Rayap',
      description: isEn.value
        ? 'Anti-termite because it is made of galvalume material.'
        : 'Anti rayap karena terbuat dari bahan galvalum.',
      iconName: 'bug_690870 1 [Vectorized].png'
    },
    {
      id: 'feat-sirkulasi-udara',
      title: isEn.value ? 'Air Circulation' : 'Sirkulasi Udara',
      description: isEn.value
        ? 'Helps maintain good air circulation, making the room feel more comfortable and healthy.'
        : 'Membantu menjaga sirkulasi udara yang baik, sehingga ruangan terasa lebih nyaman dan sehat.',
      iconName: 'air-conditioner 1.png'
    },
    {
      id: 'feat-efisiensi-energi',
      title: isEn.value ? 'Energy Efficiency' : 'Efisiensi Energi',
      description: isEn.value
        ? 'Helps minimize energy bills because it can reduce heating and cooling intensity.'
        : 'Membantu meminimalisir tagihan energi karena dapat mengurangi intensitas pemanasan dan pendinginan.',
      iconName: 'energy-saving 1.png'
    },
    {
      id: 'feat-pengaturan-cahaya',
      title: isEn.value ? 'Light Regulation' : 'Pengaturan Cahaya',
      description: isEn.value
        ? 'Regulates the amount of light entering the room, so the room is not too hot.'
        : 'Mengatur jumlah cahaya yang masuk ke dalam ruangan, sehingga ruangan tidak terlalu panas.',
      iconName: 'brightness-2 1 [Vectorized].png'
    }
  ])

  // 4 Core Highlight Badges
  const highlightBadges = computed(() => [
    { label: isEn.value ? 'Rust Resistant' : 'Tidak Mudah Berkarat', icon: 'Shield', detail: 'Baja ZINIUM SNI' },
    { label: isEn.value ? 'Termite & Mold Proof' : 'Anti Rayap & Jamur', icon: 'BugOff', detail: isEn.value ? 'Maintenance Free' : 'Bebas Perawatan' },
    { label: isEn.value ? 'Lightweight Yet Sturdy' : 'Ringan Namun Kokoh', icon: 'Feather', detail: isEn.value ? 'High Precision' : 'Presisi Tinggi' },
    { label: isEn.value ? 'Rapid Installation' : 'Pemasangan Cepat', icon: 'Wrench', detail: isEn.value ? 'Interlocking Hanger System' : 'Sistem Hanger Interlocking' }
  ])

  // Authentic Accessories matching the official catalog
  const accessories = computed<ParaParaAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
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
      name: isEn.value ? 'Para-Para End Cap' : 'Penutup Para-Para',
      subtitle: isEn.value ? 'Embossed Aesthetic End Closure' : 'Penutup Ujung Bilah Ber-Emboss',
      image: '/images/products/para-para/acc-penutup-parapara.png',
      description: isEn.value
        ? 'Authentic KENCANA end caps with signature emboss for a seamless, aesthetic finish on Para-Para grille ends.'
        : 'Penutup ujung bilah profil kisi-kisi Para-Para berlogo timbul khas KENCANA untuk kerapian dan estetika visual maksimal.',
      specs: [
        { label: isEn.value ? 'Compatibility' : 'Kompatibilitas', value: isEn.value ? 'Matching Para-Para Profiles' : 'Sesuai Profil Para-Para' },
        { label: isEn.value ? 'Feature' : 'Fitur', value: isEn.value ? 'Embossed KENCANA Logo & Snap-Lock' : 'Emboss Logo K & Presisi Snap-Lock' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'End Closure & Protection' : 'Menutup Ujung Bilah Kisi-Kisi' }
      ]
    }
  ])

  const showcaseItems = computed(() => [
    {
      id: 'profil-bilah',
      title: isEn.value ? 'Modern & Aesthetic Design' : 'Desain panel modern',
      image: '/images/products/para-para/para-para-showcase-card1-bilah.webp',
      fit: 'contain',
      imageAlt: isEn.value ? 'Modern & Aesthetic Design Para-Para KENCANA' : 'Desain modern & estetik Para-Para KENCANA'
    },
    {
      id: 'hanger-interlocking',
      title: isEn.value ? 'Strong & Secure Hanger' : 'Cengkraman kuat',
      image: '/images/products/para-para/para-para-showcase-card2-hanger.webp',
      fit: 'contain',
      imageAlt: isEn.value ? 'Strong & Secure Hanger Para-Para KENCANA' : 'Cengkraman kuat Para-Para KENCANA'
    },
    {
      id: 'flashing-trod',
      title: isEn.value ? 'Precise L-Bracket' : 'Braket L presisi',
      image: '/images/products/para-para/para-para-showcase-card3-bracket.webp',
      fit: 'contain',
      imageAlt: isEn.value ? 'Precise L-Bracket Para-Para KENCANA' : 'Braket L presisi Para-Para KENCANA'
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
    sideImage: '/images/products/para-para/para-para-standing-clean.png?v=2',
    technicalBannerBg: '/images/products/para-para/Group-48096602-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Installation of KENCANA Parapara is faster and more practical thanks to the clip-lock system, without requiring bolts or screws.'
      : 'Pemasangan Parapara KENCANA menjadi lebih cepat dan praktis berkat sistem klip-lock, tanpa memerlukan baut atau sekrup.',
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
