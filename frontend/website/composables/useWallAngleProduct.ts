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

export const useWallAngleProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = []

  const productData = computed(() => ({
    title: 'Wall Angle',
    category: 'Wall Angle',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Ceiling Framing' : 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/hero-wall-angle.webp',
    horizontalProductImage: '/assets/struktural/card-clean-wall-angle.png',
    sideImage: '/assets/struktural/card-clean-wall-angle.png',
    introBadge: isEn.value ? 'KENCANA Ceiling System' : 'KENCANA Plafond System',
    model3dUrl: '/assets/struktural/Wall-Angle-Lipat-Dengan-Embos.glb',
    introHeading: isEn.value
      ? 'Wall Angle KENCANA High-Precision Ceiling Perimeter Angle'
      : 'Wall Angle KENCANA Siku Penumpu Tepi Dinding Plafon Presisi',
    introDescription: isEn.value
      ? 'Optimize your ceiling design with Wall Angle, a ceiling framing support solution engineered for durability, precision, and a flawless finish. As an essential component in ceiling systems, Wall Angle functions as a perimeter corner angle that supports and aligns ceiling installations, ensuring strong and neat results.'
      : 'Dirancang untuk menopang tepi rangka plafon pada dinding, menjaga susunan rangka tetap rata dan sejajar agar hasil plafon lebih presisi dan rapi.',
    technicalDrawingImage: '/assets/struktural/spesifikasi-hollow-furing-sistem.jpg',
    technicalBannerBg: '/assets/struktural/banner-wall-angle-tech.webp',
    technicalBannerAlign: 'center',
    technicalBannerText: isEn.value
      ? 'Engineered with a rust-resistant coating for maximum durability, resistant to corrosion even in humid environments.'
      : 'Didesain dengan lapisan anti karat untuk ketahanan maksimal, tidak mudah korosi meskipun dalam lingkungan lembap.'
  }))

  // 3 HTML Anatomy cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Angle Precision' : 'Presisi Sudut',
      title: isEn.value ? '90° Precision L-Angle' : 'Siku L presisi 90*',
      description: isEn.value
        ? 'Roll-formed with modern machinery to produce consistent 90° angles that support ceiling perimeter framing evenly without waves.'
        : 'Ditekuk dengan mesin roll-forming modern menghasilkan sudut siku 90° konsisten yang menopang rangka keliling plafon secara rata tanpa gelombang.',
      image: '/assets/struktural/showcase-wall-angle-presisi.png',
      imageAlt: isEn.value ? 'Wall Angle Precision L-Angle' : 'Wall Angle Siku L Presisi',
      align: 'left'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Rust Resistant' : 'Anti Karat',
      title: isEn.value ? 'Corrosion & Moisture Resistant' : 'Penopang rangka kuat',
      description: isEn.value
        ? 'Zinium Galvalume coating protects the steel from wall water seepage and wet mortar, keeping ceiling perimeters rust-stain free.'
        : 'Lapisan Zinium Galvalum melindungi baja dari rembesan air dinding dan semen basah, menjaga perimeter plafon bebas bercak karat.',
      image: '/assets/struktural/showcase-wall-angle-tahan-korosi.png',
      imageAlt: isEn.value ? 'Wall Angle Corrosion & Moisture Resistant' : 'Wall Angle Tahan Korosi & Lembab',
      layout: 'image-left'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Neat Finishing' : 'Finishing Rapi',
      title: isEn.value ? 'Neat Wall Junction' : 'Sudut dindin lebih rapi',
      description: isEn.value
        ? 'Provides straight and level ceiling perimeter boundary lines, simplifying edge trim installation and gypsum compound finishing.'
        : 'Memberikan garis batas perimeter plafon yang lurus dan rata, mempermudah pemasangan lis tepi maupun perapian compound gypsum.',
      image: '/assets/struktural/showcase-wall-angle-rapi.png',
      imageAlt: isEn.value ? 'Wall Angle Neat Wall Junction' : 'Wall Angle Pertemuan Dinding Rapi'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching specification image
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Corner Angle Size' : 'Ukuran Siku', value: '(20 x 20) mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3.00 Meters' : '3.00 Meter' },
    { label: isEn.value ? 'Corner Angle' : 'Sudut Siku', value: isEn.value ? '90° Precision Angle' : 'Siku 90° Presisi' }
  ])

  // Compact 4-Row Specifications
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Profile Size' : 'Ukuran Profil', value: '(20 x 20) mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium® G550' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3 m' : '3 m' },
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Profile Size' : 'Ukuran Profil', value: '(20 x 20) mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium® G550' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3 m' : '3 m' },
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material' : 'Bahan',
      value: 'Zinium® G550',
      sublabel: isEn.value ? 'Minimum yield strength 5500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm²'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan Pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: isEn.value ? 'Perimeter Function' : 'Fungsi Perimeter',
      value: isEn.value ? 'Ceiling Framing Edge Support along Wall' : 'Penumpu Tepi Rangka Plafon pada Dinding'
    },
    {
      label: isEn.value ? 'Surface Feature' : 'Fitur Permukaan',
      value: isEn.value ? 'Textured Knurling for Non-Slip Fastening' : 'Bertekstur Grip Sekrup Anti-Slip'
    }
  ])

  // The 8 EXACT Features from live site
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Premium Quality' : 'Kualitas Premium',
      description: isEn.value
        ? 'Made from high-quality materials that are sturdy, rigid, and precise for flawless installation results.'
        : 'Terbuat dari material berkualitas tinggi yang kuat, kokoh, dan presisi untuk hasil pemasangan yang sempurna.',
      iconName: 'premium-quality 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'High Precision' : 'Presisi tinggi',
      description: isEn.value
        ? 'Accurate and consistent dimensions ensure easier and neat installation with zero gaps.'
        : 'Ukuran yang akurat dan konsisten memastikan pemasangan lebih mudah dan rapi tanpa celah.',
      iconName: 'measure 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Easy to Install' : 'Mudah dipasang',
      description: isEn.value
        ? 'Designed to simplify ceiling installation, suitable for various construction projects.'
        : 'Dirancang untuk mempermudah proses instalasi plafon, cocok untuk berbagai jenis proyek konstruksi.',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Professional Appearance' : 'Tampilan profesional',
      description: isEn.value
        ? 'Smooth and neat finishing delivers a more aesthetic and premium touch to the final installation.'
        : 'Finishing halus dan rapi memberikan kesan lebih estetik dan premium pada hasil akhir pemasangan.',
      iconName: 'premium-quality 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Rust Resistant & Durable' : 'Anti karat dan tahan lama',
      description: isEn.value
        ? 'Crafted using certified high-grade raw materials.'
        : 'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Wall Angle 20×20 Standard (0.35 mm)' : 'Wall Angle 20×20 Standar (0.35 mm)',
      code: 'WA-2020-035',
      lebarEfektif: isEn.value ? '20 mm (Base Flange)' : '20 mm (Sayap Dasar)',
      tinggiGelombang: isEn.value ? '20 mm (Vertical Flange)' : '20 mm (Sayap Tegak)',
      aplikasi: isEn.value
        ? 'Length 3.00 M — Economical ceiling perimeter support for residential homes, shophouses, and interior partitions.'
        : 'Panjang 3.00 M — Batang penumpu tepi plafon ekonomis untuk rumah tinggal, ruko, dan partisi interior.'
    },
    {
      name: isEn.value ? 'Wall Angle 20×20 Medium (0.40 – 0.45 mm)' : 'Wall Angle 20×20 Medium (0.40 – 0.45 mm)',
      code: 'WA-2020-040',
      lebarEfektif: isEn.value ? '20 mm (Base Flange)' : '20 mm (Sayap Dasar)',
      tinggiGelombang: isEn.value ? '20 mm (Vertical Flange)' : '20 mm (Sayap Tegak)',
      aplikasi: isEn.value
        ? 'Length 3.00 M — Optimal thickness for office partitions, hospitality, and hospital building walls.'
        : 'Panjang 3.00 M — Ketebalan optimal untuk dinding sekat gedung kantor, perhotelan, dan rumah sakit.'
    },
    {
      name: isEn.value ? 'Wall Angle 20×20 Heavy Duty (0.50 mm)' : 'Wall Angle 20×20 Heavy Duty (0.50 mm)',
      code: 'WA-2020-050',
      lebarEfektif: isEn.value ? '20 mm (Base Flange)' : '20 mm (Sayap Dasar)',
      tinggiGelombang: isEn.value ? '20 mm (Vertical Flange)' : '20 mm (Sayap Tegak)',
      aplikasi: isEn.value
        ? 'Length 3.00 M — Extra-rigid profile for heavy ceiling perimeters, drop ceilings, and expansive lobby areas.'
        : 'Panjang 3.00 M — Profil ekstra kaku untuk perimeter plafon berbobot berat, drop ceiling, dan area lobi luas.'
    }
  ])

  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Hollow KENCANA 20×40' : 'Hollow KENCANA 20×40',
      subtitle: isEn.value ? 'Main Runner & Furring Channel' : 'Rangka Batang Utama & Pembagi Plafon',
      image: '/assets/struktural/card-clean-hollow.png',
      badge: isEn.value ? 'Official Pair' : 'Pasangan Resmi',
      description: isEn.value
        ? 'Corrosion-resistant light steel hollow with patented embossed stiffening ribs for flat, sag-free ceiling planes.'
        : 'Hollow baja ringan tahan karat dengan rusuk emboss gelombang paten untuk bidang plafon yang rata dan bebas lendut.',
      specs: [
        { label: isEn.value ? 'Dimensions' : 'Dimensi', value: '(20 × 40) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 – 0.60 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '4.00 Meters' : '4.00 Meter' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'Shadow Line KENCANA (10×10) mm' : 'Shadow Line KENCANA (10×10) mm',
      subtitle: isEn.value ? 'Modern Minimalist Ceiling Shadow Gap Profile' : 'Profil Tali Air Plafon Minimalis Modern',
      image: '/assets/struktural/card-clean-shadow-line.png',
      badge: isEn.value ? 'Architectural' : 'Arsitektural',
      description: isEn.value
        ? 'Special Z-profile designed to create elegant shadow reveals at ceiling perimeter wall boundaries.'
        : 'Profil Z khusus untuk menciptakan efek tali air (shadow gap) elegan pada batas pertemuan plafon dengan dinding.',
      specs: [
        { label: isEn.value ? 'Reveal Gap' : 'Ukuran Celah', value: '(10 × 10) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 – 0.50 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3.00 Meters' : '3.00 Meter' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'Drywall Screw / Gypsum Screws' : 'Drywall Screw / Sekrup Gypsum',
      subtitle: isEn.value ? 'Special Screws for Ceiling & Partition Boards' : 'Sekrup Khusus Papan Partisi & Plafon',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: isEn.value ? 'Frame Fastener' : 'Fastener Rangka',
      description: isEn.value
        ? 'Sharp bugle-head screws with black phosphated anti-rust coating, firmly fastening boards to steel profiles.'
        : 'Sekrup berkepala bugle tajam dengan lapisan black phosphated anti karat, mencengkeram kuat ke profil baja.',
      specs: [
        { label: isEn.value ? 'Size Options' : 'Pilihan Ukuran', value: '6 × 1" | 6 × 1¼" | 6 × 1⅝"' },
        { label: isEn.value ? 'Head Type' : 'Tipe Kepala', value: 'Bugle Head Sharp Point' },
        { label: isEn.value ? 'Finishing' : 'Finishing', value: 'Black Phosphate Coated' }
      ]
    },
    {
      name: isEn.value ? 'Concrete Nails & Wall Plugs' : 'Paku Beton & Fischer',
      subtitle: isEn.value ? 'Fasteners to Brick / Plaster Walls' : 'Pengencang Siku ke Dinding Bata / Plesteran',
      image: '/images/products/para-para/acc-paku-clean.png',
      badge: 'Wall Fastener',
      description: isEn.value
        ? 'High-tensile steel fasteners to secure the vertical flange of the Wall Angle permanently to masonry walls.'
        : 'Paku baja berkekuatan tinggi untuk mengunci posisi sayap tegak Wall Angle pada dinding bata plesteran secara permanen.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '1" – 1½"' },
        { label: isEn.value ? 'Material' : 'Bahan', value: isEn.value ? 'Hardened Carbon Steel' : 'Baja Karbon Keras' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Fastening Angle to Wall' : 'Pengikatan Siku ke Dinding' }
      ]
    }
  ])

  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Determine ceiling elevation using a laser level or waterpass hose, then snap a chalk line around the room perimeter walls.',
    'Position the horizontal flange of the KENCANA Wall Angle flush with the wall reference line.',
    'Install concrete nails or Fischer screws every 40-50 cm to ensure the angle is securely anchored without vibration.',
    'At every 90° room corner, miter cut the bottom flange at 45° for neat corner junctions without overlapping.',
    'Rest the ends of KENCANA Hollow or Furring channels onto the Wall Angle horizontal flange and fasten with wafer-head screws.'
  ] : [
    'Tentukan garis ketinggian plafon menggunakan laser level atau selang timbang air, lalu buat garis sipatan kapur keliling dinding ruangan.',
    'Posisikan sayap horizontal Wall Angle Kencana tepat sejajar pada garis acuan elevasi dinding.',
    'Pasang paku beton atau sekrup fischer setiap jarak 40-50 cm untuk memastikan siku terikat kencang dan tidak bergetar.',
    'Pada setiap sudut ruangan 90°, potong sayap bawah Wall Angle dengan sudut miter 45° agar pertemuan sudut rapi tanpa celah menumpuk.',
    'Letakkan ujung rangka Hollow atau Furing Kencana di atas sayap horizontal Wall Angle, lalu kencangkan dengan sekrup wafer head.'
  ])

  return {
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    navSections,
    colorSwatches,
    productData,
    showcaseItems,
    keyMetrics,
    compactSpecs,
    coreSpecs,
    specDetails,
    features,
    typesList,
    accessories,
    installationSteps,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
