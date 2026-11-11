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

export const useEcospanProduct = () => {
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
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '1000 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '25 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.25 - 0.35) mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' }
  ])

  // Parameter specifications (pure HTML table)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550'
    },
    {
      label: isEn.value ? 'Material SNI' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Minimum – 60° Maximum' : 'Minimal 5° Maksimal 60°'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan pelindung',
      value: isEn.value ? 'Zinc – Aluminium (Zinium)' : 'Zinc – Aluminium'
    }
  ])

  // 3-Card Showcase Cards matching live site (editable code typography & transparent images)
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Efficient Roof Drainage Area' : 'Tampungan area atap efisien',
      image: '/assets/roofing-walling/atap/ecospan-showcase-card1.webp',
      imageAlt: isEn.value ? 'Ecospan Efficient Roof Drainage Area' : 'Tampungan area atap efisien Ecospan',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Watertight Leak-Proof Seam' : 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/ecospan-showcase-card2.webp',
      imageAlt: isEn.value ? 'Ecospan Watertight Leak-Proof Seam' : 'Sambungan rapat antibocor Ecospan',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Heavy Duty Fastening & High Strength' : 'Pengikat kuat dan ketahanan tinggi',
      image: '/assets/roofing-walling/atap/ecospan-showcase-card3.webp',
      imageAlt: isEn.value ? 'Ecospan Heavy Duty Fastening & High Strength' : 'Pengikat kuat dan ketahanan tinggi Ecospan',
      fit: 'cover'
    }
  ])

  // 9 Features matching live site (Group-48096686-scaled.png)
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Suitable for Wide Spans' : 'Sesuai untuk bentangan lebar',
      description: isEn.value
        ? 'Engineered for long-span structures and low-pitch roof designs without compromising structural integrity.'
        : 'Sesuai untuk bangunan dengan bentangan lebar dan landai (sudut kecil)',
      icon: '/assets/img/icon/warehouse 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Interlocking Overlap System' : 'Sistem tumpangan',
      description: isEn.value
        ? 'Interlocking capillary overlap system with sealed angle seams ensuring zero water penetration.'
        : 'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      icon: '/assets/img/icon/Union-1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Concealed Fastener System' : 'Pengikat tersembunyi',
      description: isEn.value
        ? 'Concealed fastening beneath the rib profile using secure clips, eliminating exterior hole leak risks.'
        : 'Sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan',
      icon: '/assets/img/icon/no-vision 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? '100% Leak Resistant' : 'Tahan bocor',
      description: isEn.value
        ? 'Engineered profile geometry provides superior protection against water seepage and wind-driven rain.'
        : 'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Fast & Easy Installation' : 'Pemasangan Cepat',
      description: isEn.value
        ? 'Rapid modular assembly ensuring a straight, uniform, and aesthetically clean roof surface.'
        : 'Pemasangan cepat dengan hasil akhir rapi dan sejajar',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'High Wind Load Resistance' : 'Menahan beban angin yang cukup kuat',
      description: isEn.value
        ? 'Concealed fixing strap system holds sheets securely across the entire span, verified storm suction safe.'
        : 'Sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.',
      icon: '/assets/img/icon/wind-shield 1.png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Crimp Curving Available' : 'Dapat Melengkung',
      description: isEn.value
        ? 'Product can naturally curve (without crimping) with a minimum length of 10 meters.'
        : 'Produk dapat melengkung (tanpa proses crimping) dengan minimal panjang 10 meter',
      icon: '/assets/img/icon/asbestos 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'Roll On Site (ROS) Available' : 'Fasilitas Roll On Site (ROS)',
      description: isEn.value
        ? 'Lengths >14 M can be rolled on site via Roll On Site (ROS) facility.'
        : '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    },
    {
      id: 'feat-9',
      title: isEn.value ? 'Anti-Corrosion Zinium Steel' : 'Tahan Karat',
      description: isEn.value
        ? 'Manufactured using premium Zinium 55% Al-Zn steel providing up to 4x corrosion resistance over standard galvanized.'
        : 'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    }
  ])

  // Modular types list (Ecospan 750 & Ecospan 1000)
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Ecospan 750',
      code: 'ECOSPAN-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      technicalImage: '/assets/roofing-walling/atap/ecospan-750-tech.png',
      route: '/detail-produk-roofingwailing-atap-ecospan-7501000',
      aplikasi: isEn.value
        ? 'Medium industrial buildings, factories, warehouses, shophouse canopies, workshops, and multipurpose halls.'
        : 'Bangunan industri menengah, pabrik, gudang, kanopi ruko, workshop, dan gedung serbaguna berbentang sedang.'
    },
    {
      name: 'Ecospan 1000',
      code: 'ECOSPAN-1000',
      lebarEfektif: isEn.value ? '1,000 mm (1 Meter)' : '1.000 mm (1 Meter)',
      tinggiGelombang: '25 mm',
      technicalImage: '/assets/roofing-walling/atap/ecospan-1000-tech.png',
      route: '/detail-produk-roofingwailing-atap-ecospan-7501000',
      aplikasi: isEn.value
        ? 'Extra-wide span projects, logistics hangars, mega-factories, and crimped curved roof structures with high efficiency.'
        : 'Proyek bentang ekstra lebar, hangar logistik, pabrik skala besar, dan struktur atap lengkung crimping dengan produktivitas tinggi.'
    }
  ])

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Fastener Screws with EPDM Ring Washers' : 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description: isEn.value
        ? 'Certified self-drilling screws with elastic EPDM synthetic rubber washers resisting tropical weather to prevent leaks.'
        : 'Sekrup pengebor mandiri bersertifikat dilengkapi washer ring karet sintetis EPDM elastis tahan cuaca tropis pencegah rembesan air baut.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    },
    {
      name: isEn.value ? 'Thermal & Acoustic Shield Insulation' : 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description: isEn.value
        ? 'Double-sided aluminium bubble foil insulation to keep warehouses cool and dampen heavy rain noise.'
        : 'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gudang/pabrik serta meredam suara hujan deras.',
      specs: [
        { label: isEn.value ? 'Type' : 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: isEn.value ? 'Efficiency' : 'Efisiensi', value: isEn.value ? 'Reduces Temp up to 8°C' : 'Meredam Suhu s/d 8°C' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value
    ? [
        'Begin assembly from the lower edge of the roof plane with the overlap direction facing away from the prevailing wind.',
        'Install the first sheet perpendicular to the eave line and fasten using SDS screws on the wave rib crests.',
        'Position the next sheet ensuring the capillary grooves on the overlapping ribs nest cleanly without pinching.',
        'Install stitching screws at every overlap seam between purlins to maintain long-term watertight sealing.'
      ]
    : [
        'Mulai perakitan dari ujung bawah bidang atap dengan arah tumpangan (overlap) berlawanan dari arah datangnya angin dominan.',
        'Pasang lembaran pertama tegak lurus dengan garis tirisan dan kunci menggunakan baut SDS pada puncak rusuk gelombang.',
        'Tempatkan lembaran berikutnya dengan memastikan alur kapiler pada rusuk overlap saling menangkup tanpa terjepit.',
        'Pasang baut jahit pada setiap pertemuan overlap di antara gording untuk menjaga kekedapan jangka panjang.'
      ]
  )

  const productData = computed(() => ({
    title: 'Ecospan (750 & 1000)',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-ecospan.png',
    introBadge: 'KENCANA Wide Span Rib Series',
    introHeading: 'Ecospan (750 & 1000)',
    introDescription: isEn.value
      ? 'Delivers lightweight steel roof design flexibility for wide-span buildings and low-slope pitches. Equipped with safety capillary grooves that enhance leak protection and can be curved to match architectural design requirements.'
      : 'Menghadirkan fleksibilitas desain atap baja ringan untuk bangunan berbentang luas dan kemiringan landai. Dilengkapi alur pengaman yang membantu meningkatkan perlindungan terhadap kebocoran serta dapat dibentuk melengkung sesuai kebutuhan desain.',
    sideImage: '/assets/img/ecospann.png',
    technicalBannerBg: '/assets/roofing-walling/atap/banner-ecospan.png',
    technicalBannerText: isEn.value
      ? 'Equipped with a tight interlocking overlap system, providing optimal protection for wide-span buildings.'
      : 'Dilengkapi sistem pengunci overlapping yang rapat, memberikan perlindungan optimal untuk bangunan bentang luas.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-2D-ecospan.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecospan.glb',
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
