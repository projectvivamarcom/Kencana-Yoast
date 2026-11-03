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
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Key Advantages' : 'Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Hanger Specs' : 'Spesifikasi Hanger' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Supporting Products' : 'Produk Pendukung' },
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
      label: isEn.value ? 'Profile Types' : 'Tipe Para - Para',
      value: '(30 x 54) mm | (30 x 79) mm | (72 x 24) mm | (114 x 24) mm',
      description: isEn.value ? '4 modular profile dimensions' : '4 dimensi profil kisi-kisi modular'
    },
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
      maskImage: '/assets/img/color/cherry.png',
      renderImage: '/images/products/para-para/para-para-acacia.png',
      description: isEn.value ? 'Elegant dark espresso bubble wood grain' : 'Finishing serat kayu espresso bubble berkarakter elegan'
    },
    {
      id: 'swatch-tobac-brown',
      name: 'Tobac Brown',
      bgPattern: '/images/products/para-para/colors/pattern-tobac-brown.png',
      maskImage: '/assets/img/color/cherry.png',
      renderImage: '/images/products/para-para/para-para-acacia.png',
      description: isEn.value ? 'Deep luxurious tobacco brown tone' : 'Finishing warna cokelat tembakau bernuansa mewah'
    },
    {
      id: 'swatch-angsana-stone',
      name: 'Angsana Stone',
      bgPattern: '/images/products/para-para/colors/pattern-angsana-stone.png',
      maskImage: '/assets/img/color/abuabu.png',
      renderImage: '/images/products/para-para/para-para-abuabu.png',
      description: isEn.value ? 'Natural earth-toned stone grey accent' : 'Finishing aksen batu angsana bernuansa bumi yang tenang'
    },
    {
      id: 'swatch-armour-grey',
      name: 'Armour Grey',
      bgPattern: '/images/products/para-para/colors/pattern-armour-grey.png',
      maskImage: '/assets/img/color/abuabu.png',
      renderImage: '/images/products/para-para/para-para-abuabu.png',
      description: isEn.value ? 'Sturdy modern contemporary grey finish' : 'Finishing abu-abu modern kontemporer yang kokoh'
    },
    {
      id: 'swatch-coklat-konoweha',
      name: 'Coklat Konoweha',
      bgPattern: '/images/products/para-para/colors/pattern-coklat-konoweha.png',
      maskImage: '/assets/img/color/cherrywood.png',
      renderImage: '/images/products/para-para/para-para-cherrywood.png',
      description: isEn.value ? 'Soft warm aesthetic camel konoweha brown' : 'Finishing cokelat lembut konoweha nan estetik'
    },
    {
      id: 'swatch-putih-patanu',
      name: 'Putih Patanu',
      bgPattern: '/images/products/para-para/colors/pattern-putih-patanu.png',
      maskImage: '/assets/img/color/white.png',
      renderImage: '/images/products/para-para/para-para-putih.png',
      description: isEn.value ? 'Architectural clean white patanu finish' : 'Finishing putih bersih patanu berkelas arsitektural'
    },
    {
      id: 'swatch-hitam-riam',
      name: 'Hitam Riam',
      bgPattern: '/images/products/para-para/colors/pattern-hitam-riam.png',
      maskImage: '/assets/img/color/hitam.png',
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

  // 4 Supporting Products matching Brochure Image 2:
  // 1. Hanger (31 x 35 mm, 0.75 mm, Zinium G550)
  // 2. Bracket L
  // 3. T-ROD M4
  // 4. Penutup Para-Para
  const accessories = computed<ParaParaAccessoryItem[]>(() => [
    {
      name: 'Hanger',
      subtitle: isEn.value ? 'Ceiling Interlocking Hanger Frame' : 'Rangka Penggantung Interlocking',
      image: '/images/products/para-para/acc-hanger.png',
      description: isEn.value
        ? 'Modular interlocking ceiling hanger profile designed for rapid clip-on locking of Para-Para blades.'
        : 'Rangka penggantung profil para-para dengan sistem kait interlocking presisi tanpa baut untuk kemudahan instalasi.',
      specs: [
        { label: isEn.value ? 'Type' : 'Tipe', value: '(31 x 35) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.75 mm' },
        { label: isEn.value ? 'Base Material' : 'Bahan Dasar', value: 'Zinium G550' }
      ]
    },
    {
      name: 'Bracket L',
      subtitle: isEn.value ? 'Precision L-Bracket Support' : 'Siku Pengikat Dudukan Presisi',
      image: '/images/products/para-para/acc-bracket-l.png',
      description: isEn.value
        ? 'Precision drilled galvanized L-bracket to anchor hanger profiles firmly to walls or supporting structures.'
        : 'Braket siku berlubang presisi untuk mengunci dudukan hanger pada dinding atau struktur pendukung secara kokoh.',
      specs: [
        { label: 'Material', value: isEn.value ? 'Galvanized Anti-Corrosion Steel' : 'Baja Galvanis Anti Korosi' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Hanger Frame Anchor Mount' : 'Pengikat Dudukan Rangka Hanger' },
        { label: isEn.value ? 'Feature' : 'Fitur', value: isEn.value ? 'Precision Mounting Holes' : 'Lubang Baut Presisi' }
      ]
    },
    {
      name: 'T-ROD M4',
      subtitle: isEn.value ? 'Precision Suspension Rod & Nut' : 'Batang Penggantung Presisi & Mur M4',
      image: '/images/products/para-para/acc-trod-m4.png',
      description: isEn.value
        ? 'Galvanized threaded steel rod complete with M4 locking nuts to suspend hanger profiles evenly.'
        : 'Batang ulir drat baja presisi lengkap dengan mur pengunci M4 untuk menggantung profil hanger pada dak atau rangka atap.',
      specs: [
        { label: 'Diameter', value: 'M4 (4 mm)' },
        { label: isEn.value ? 'Components' : 'Kelengkapan', value: isEn.value ? 'Threaded Rod + M4 Precision Nut' : 'Batang Ulir Drat + Mur M4' },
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
      image: '/images/products/para-para/para-para-panjang.png',
      fit: 'panjang',
      imageAlt: isEn.value ? 'Modern & Aesthetic Design Para-Para KENCANA' : 'Desain modern & estetik Para-Para KENCANA'
    },
    {
      id: 'hanger-interlocking',
      title: isEn.value ? 'Strong & Secure Hanger' : 'Cengkraman kuat',
      image: '/images/products/para-para/para-para-3-clean.png',
      imageAlt: isEn.value ? 'Strong & Secure Hanger Para-Para KENCANA' : 'Cengkraman kuat Para-Para KENCANA'
    },
    {
      id: 'flashing-trod',
      title: isEn.value ? 'Precise L-Bracket' : 'Braket L presisi',
      image: '/images/products/para-para/para-para-2-clean.png',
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
    technicalDrawingImage: '/images/products/para-para/teknis-para-para-lengkap.svg',
    technicalProfileImage: '/images/products/para-para/teknis-para-para-partisi.svg',
    technicalHangerImage: '/images/products/para-para/teknis-hanger.svg',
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
