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

export interface PipaVariant {
  id: string
  dimension: string
  name: string
  thickness: string
  length: string
  image: string
  cutoutImage?: string
  drawingImage: string
  alt: string
  description: string
  bestFor: string
  popular?: boolean
  labelPosition?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  imageScaleClass?: string
}

export interface PipaGalvanisFeature {
  title: string
  description: string
  icon: string
}

export const usePipaGalvanisProduct = () => {
  const { locale, t } = useI18n()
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
    { id: 'Tipe', label: isEn.value ? 'Profile Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = []

  const productData = computed(() => ({
    title: isEn.value ? 'Galvanized Hollow Pipe' : 'Pipa Hollow Galvanis',
    category: isEn.value ? 'Galvanized Pipe' : 'Pipa Galvanis',
    parentCategory: isEn.value ? 'Products' : 'Produk',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Structural' : 'Struktural',
    subCategoryUrl: '/products?cat=pipa-galvanis',
    heroBgImage: '/assets/img/pipa/pipagalv.jpg',
    productImage: '/assets/img/pipa/pipagalv.jpg',
    horizontalProductImage: '/assets/img/pipa/pipaG.png',
    model3dUrl: '/assets/struktural/pipa-galvanis.glb',
    has3dModel: true,
    introHeading: isEn.value ? 'Galvanized Hollow Pipe' : 'Pipa Hollow Galvanis',
    introDescription: isEn.value
      ? 'Galvanized Hollow Pipe consists of square and rectangular steel tubing coated with protective Zinc. The zinc coating shields the steel from corrosion for extended durability. Additionally, the sturdy steel construction makes galvanized pipes impact-resistant and long-lasting.'
      : 'Pipa Hollow Galvanis merupakan pipa berbentuk bulat dan kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc. Lapisan zinc tersebut ditujukan untuk melindungi baja dari korosi sehingga penggunaannya lebih awet. Selain itu, konstruksi baja yang kuat membuat pipa galvanis tahan banting dan tahan lama.',
    quoteHighlight: isEn.value
      ? 'Rectangular & square steel pipes coated with high-grade protective Zinc'
      : 'Pipa kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc',
    technicalDrawingImage: '/assets/struktural/Group-48096809-2.png',
    technicalBannerBg: '/assets/struktural/tech-banner-pipa-galvanis.png',
    technicalBannerText: isEn.value
      ? 'Square & rectangular steel pipes coated with high-grade protective Zinc'
      : 'Pipa kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc'
  }))

  // 6 Authentic Product Sizes from Kencana Factory matching Live Site
  const variants = computed<PipaVariant[]>(() => [
    {
      id: 'pipa-40x60',
      dimension: '40 × 60 mm',
      name: isEn.value ? 'Galvanized Pipe 40×60' : 'Pipa Galvanis 40×60',
      thickness: '0.80 - 2.30 mm',
      length: '6,000 mm (6 m)',
      image: '/assets/struktural/pipa-clean-40x60.png',
      cutoutImage: '/assets/struktural/pipa-cutout-40x60.webp',
      drawingImage: '/assets/struktural/Group-48096809-2.png',
      alt: isEn.value ? 'Galvanized Hollow Pipe 40x60 Kencana' : 'Pipa Hollow Galvanis 40x60 Kencana',
      description: isEn.value
        ? 'Heavy-duty rectangular dimensions for main canopy posts, wide-span beams, and load-bearing structural frames.'
        : 'Dimensi persegi panjang heavy-duty untuk tiang utama kanopi, balok bentang lebar, dan kerangka struktural pemikul beban.',
      bestFor: isEn.value ? 'Canopy Posts & Main Construction Beams' : 'Tiang Kanopi & Balok Utama Konstruksi',
      popular: true,
      labelPosition: 'bottom-right',
      imageScaleClass: 'object-bottom scale-[1.14] sm:scale-[1.18] translate-y-3 sm:translate-y-4 -translate-x-2 origin-bottom'
    },
    {
      id: 'pipa-20x20',
      dimension: '20 × 20 mm',
      name: isEn.value ? 'Galvanized Pipe 20×20' : 'Pipa Galvanis 20×20',
      thickness: '0.60 - 1.60 mm',
      length: '6,000 mm (6 m)',
      image: '/assets/struktural/pipa-clean-20x20.png',
      cutoutImage: '/assets/struktural/pipa-large-20x20.png',
      drawingImage: '/assets/struktural/Group-48096810.png',
      alt: isEn.value ? 'Galvanized Hollow Pipe 20x20 Kencana' : 'Pipa Hollow Galvanis 20x20 Kencana',
      description: isEn.value
        ? 'Compact square dimensions for fence infills, retail display racks, livestock cages, and minimalist interior crafts.'
        : 'Dimensi kotak kompak untuk pengisi jeruji pagar, rak etalase toko, kandang ternak, dan kreasi kerajinan interior minimalis.',
      bestFor: isEn.value ? 'Fence Infill Bars & Interior Crafts' : 'Jeruji Pengisi & Kerajinan Interior',
      labelPosition: 'bottom-right',
      imageScaleClass: 'object-left-bottom scale-[1.12] sm:scale-[1.16] translate-y-2 sm:translate-y-3 -translate-x-1 origin-bottom-left'
    },
    {
      id: 'pipa-20x40',
      dimension: '20 × 40 mm',
      name: isEn.value ? 'Galvanized Pipe 20×40' : 'Pipa Galvanis 20×40',
      thickness: '0.70 - 1.80 mm',
      length: '6,000 mm (6 m)',
      image: '/assets/struktural/pipa-clean-20x40.png',
      cutoutImage: '/assets/struktural/pipa-large-20x40.png',
      drawingImage: '/assets/struktural/Group-48096811.png',
      alt: isEn.value ? 'Galvanized Hollow Pipe 20x40 Kencana' : 'Pipa Hollow Galvanis 20x40 Kencana',
      description: isEn.value
        ? 'Most popular flat rectangular size for minimalist fence bars, canopy grilles, protective grates, and stair railing infills.'
        : 'Dimensi pipih persegi paling populer untuk jari-jari pagar minimalis, kisi kanopi, teralis pelindung, dan pengisi railing tangga.',
      bestFor: isEn.value ? 'Minimalist Fence Bars & Grilles' : 'Jari-Jari Pagar Minimalis & Teralis',
      popular: true,
      labelPosition: 'bottom-right',
      imageScaleClass: 'object-left-bottom scale-[1.14] sm:scale-[1.18] translate-y-2 sm:translate-y-3 -translate-x-1 origin-bottom-left'
    },
    {
      id: 'pipa-15x35',
      dimension: '15 × 35 mm',
      name: isEn.value ? 'Galvanized Pipe 15×35' : 'Pipa Galvanis 15×35',
      thickness: '0.60 - 1.40 mm',
      length: '6,000 mm (6 m)',
      image: '/assets/struktural/pipa-clean-15x35.png',
      cutoutImage: '/assets/struktural/pipa-cutout-15x35.webp',
      drawingImage: '/assets/struktural/Group-48096812.png',
      alt: isEn.value ? 'Galvanized Hollow Pipe 15x35 Kencana' : 'Pipa Hollow Galvanis 15x35 Kencana',
      description: isEn.value
        ? 'Slim aesthetic profile for air ventilation louvers, decorative facade moldings, gap trims, and architectural accents.'
        : 'Profil ramping estetis untuk kisi-kisi ventilasi udara, list dekoratif fasad, penutup celah, dan aksen arsitektural minimalis.',
      bestFor: isEn.value ? 'Ventilation Louvers & Facade Moldings' : 'Kisi Ventilasi & List Fasad Minimalis',
      labelPosition: 'top-right',
      imageScaleClass: 'object-left-bottom scale-[1.20] sm:scale-[1.26] translate-y-3 sm:translate-y-4 -translate-x-3 origin-bottom-left'
    },
    {
      id: 'pipa-35x35',
      dimension: '35 × 35 mm',
      name: isEn.value ? 'Galvanized Pipe 35×35' : 'Pipa Galvanis 35×35',
      thickness: '0.65 - 1.80 mm',
      length: '6,000 mm (6 m)',
      image: '/assets/struktural/pipa-clean-35x35.png',
      cutoutImage: '/assets/struktural/pipa-cutout-35x35.webp',
      drawingImage: '/assets/struktural/Group-48096813.png',
      alt: isEn.value ? 'Galvanized Hollow Pipe 35x35 Kencana' : 'Pipa Hollow Galvanis 35x35 Kencana',
      description: isEn.value
        ? 'Versatile medium square size for stair railing posts, modern facade grilles, and interior partition frameworks.'
        : 'Dimensi medium serbaguna untuk tiang railing tangga, kisi-kisi fasad arsitektur modern, dan kerangka partisi interior.',
      bestFor: isEn.value ? 'Stair Railing Posts & Facade Grilles' : 'Tiang Railing Tangga & Kisi Fasad',
      labelPosition: 'top-right',
      imageScaleClass: 'object-left-bottom scale-[1.25] sm:scale-[1.32] translate-y-3 sm:translate-y-4 -translate-x-3 origin-bottom-left'
    },
    {
      id: 'pipa-40x40',
      dimension: '40 × 40 mm',
      name: isEn.value ? 'Galvanized Pipe 40×40' : 'Pipa Galvanis 40×40',
      thickness: '0.80 - 2.30 mm',
      length: '6,000 mm (6 m)',
      image: '/assets/struktural/pipa-clean-40x40.png',
      cutoutImage: '/assets/struktural/pipa-cutout-40x40.webp',
      drawingImage: '/assets/struktural/Group-48096814-40x40.png',
      alt: isEn.value ? 'Galvanized Hollow Pipe 40x40 Kencana' : 'Pipa Hollow Galvanis 40x40 Kencana',
      description: isEn.value
        ? 'Symmetrical sturdy square dimensions for sliding gate posts, secondary canopy frames, and residential gate structures.'
        : 'Dimensi kotak simetris kokoh untuk tiang pagar dorong, rangka kanopi sekunder, dan struktur utama pintu gerbang perumahan.',
      bestFor: isEn.value ? 'Gate Frames & Canopy Structures' : 'Bingkai Pagar & Rangka Kanopi',
      popular: true,
      labelPosition: 'bottom-right',
      imageScaleClass: 'object-left-bottom scale-[1.25] sm:scale-[1.32] translate-y-3 sm:translate-y-4 -translate-x-3 origin-bottom-left'
    }
  ])

  // Bottom 4-Column Key Metrics Bar
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.60 - 2.30 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '6 m' },
    { label: isEn.value ? 'Rectangular Sizes' : 'Ukuran Persegi Panjang', value: '15x35 | 20x40 | 40x60 mm' },
    { label: isEn.value ? 'Square Sizes' : 'Ukuran Kotak', value: '20x20 | 35x35 | 40x40 mm' },
  ])

  // Compact 4-Row Specifications
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.60 - 2.30 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '6 m' },
    { label: isEn.value ? 'Size 1' : 'Ukuran 1', value: '15x35 | 20x40 | 40x60 mm' },
    { label: isEn.value ? 'Size 2' : 'Ukuran 2', value: '20x20 | 35x35 | 40x40 mm' },
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.60 - 2.30 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '6 m' },
    { label: isEn.value ? 'Size 1' : 'Ukuran 1', value: '15x35 | 20x40 | 40x60 mm' },
    { label: isEn.value ? 'Size 2' : 'Ukuran 2', value: '20x20 | 35x35 | 40x40 mm' },
  ])

  const specDetails = computed<RoofingSpecDetail[]>(() => [
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Galvanis (Z12)' },
    { label: isEn.value ? 'Material SNI' : 'SNI Bahan', value: 'SNI 07-2053-2006' }
  ])

  // Features
  const features = computed<PipaGalvanisFeature[]>(() => [
    {
      title: isEn.value ? 'Corrosion resistant with zinc protective coating' : 'Tahan korosi karena dilapisi dengan bahan zinc',
      description: isEn.value ? 'Maximum protection from high-quality zinc coating layer' : 'Perlindungan maksimal dari lapisan zinc berkualitas tinggi',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      title: isEn.value ? 'Applicable for diverse construction and decorative needs' : 'Dapat diaplikasikan untuk berbagai kebutuhan konstruksi dan dekoratif',
      description: isEn.value ? 'Flexible for structural framing and interior/exterior decorative projects' : 'Fleksibel untuk berbagai rangka konstruksi maupun aplikasi interior/eksterior dekoratif',
      icon: '/assets/img/icon/building 1.png'
    },
    {
      title: isEn.value ? 'Accurate dimensions and standard thickness' : 'Dimensi dan ketebalan yang sesuai',
      description: isEn.value ? 'Dimension precision adhering strictly to industry standards' : 'Presisi ukuran dan ketebalan sesuai standar industri #TidakTipuTipu',
      icon: '/assets/img/icon/3d-printer (2) 1.png'
    },
    {
      title: isEn.value ? 'Clean 90° pipe corners' : 'Sudut siku pipa',
      description: isEn.value ? 'Engineered with a 1mm radius corner for crisp perpendicular angles' : 'Memiliki dimensi radius sudut 1mm sehingga pipa benar-benar siku.',
      icon: '/assets/img/icon/corner (1) 1.png'
    },
    {
      title: isEn.value ? 'Fully coated with protective zinc' : 'Dilapisi oleh zinc',
      description: isEn.value ? 'Welded seams are shielded with equivalent zinc for uniform multi-sided protection' : 'Hasil pengelasan sambungan ditutup dengan lapisan zinc yang setara sehingga memberikan perlindungan yang sama di semua sisi',
      icon: '/assets/img/icon/overlay (1) 1.png'
    }
  ])

  // Compatible accessories
  const accessories = computed<(RoofingAccessoryItem & { type?: string })[]>(() => [
    {
      name: isEn.value ? 'KENCANA SDS (Self Drilling Screw) Fasteners' : 'Baut SDS (Self Drilling Screw) KENCANA',
      subtitle: isEn.value ? 'Light Steel & Pipe Fastener' : 'Baut Pengikat Baja Ringan & Pipa',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener SDS',
      type: 'Fastener SDS',
      description: isEn.value
        ? 'Hardened steel hex-head screws with corrosion-resistant coating for securing hollow pipes.'
        : 'Baut baja keras berkepala hex berlapis anti karat untuk pengikatan gording pipa hollow ke tiang atau rangka atap.',
      specs: [
        { label: isEn.value ? 'Type' : 'Tipe', value: 'Hex Washer Head' },
        { label: isEn.value ? 'Coating' : 'Lapisan', value: 'Zinc Ruspert' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: 'Canopy Framing' }
      ]
    },
    {
      name: isEn.value ? 'Plastic / Rubber End Cap' : 'Penutup Dop Plastik / Karet (End Cap)',
      subtitle: isEn.value ? 'Watertight Pipe Cavity Seal' : 'Tutup Ujung Rongga Pipa Kedap Air',
      image: '/assets/struktural/card-clean-endstop.png',
      badge: isEn.value ? 'Cavity Protection' : 'Proteksi Rongga',
      type: isEn.value ? 'Cavity Protection' : 'Proteksi Rongga',
      description: isEn.value
        ? 'Protective hollow pipe cap to prevent rainwater, dust, and insect intrusion into the interior profile.'
        : 'Tutup ujung pipa hollow untuk mencegah masuknya air hujan, debu, dan sarang serangga ke bagian dalam profil.',
      specs: [
        { label: isEn.value ? 'Material' : 'Bahan', value: 'HDPE / Solid Rubber' },
        { label: isEn.value ? 'Size' : 'Ukuran', value: 'Matches Pipe Size' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: 'Watertight & Aesthetics' }
      ]
    }
  ])

  // Applications
  const applications = computed(() => [
    {
      title: isEn.value ? 'Carport & Garage Canopy Frames' : 'Rangka Kanopi Carport & Garasi',
      subtitle: isEn.value ? 'Outdoor Roof Framework' : 'Struktur Rangka Atap Outdoor',
      description: isEn.value ? 'Ideal for main column posts (40x60) and canopy purlins (20x40 / 40x40).' : 'Ideal untuk tiang kolom utama (40×60) dan gording kisi kanopi (20×40 / 40×40) dengan perlindungan cuaca maksimal.'
    },
    {
      title: isEn.value ? 'Minimalist Fences & Entry Gates' : 'Pagar Minimalis & Pintu Gerbang',
      subtitle: isEn.value ? 'Residential & Commercial Exterior' : 'Eksterior Hunian & Komersial',
      description: isEn.value ? 'Accurate 1 mm corner radius delivers tight, tidy, and symmetrical fence welding results.' : 'Siku presisi radius 1 mm memberikan hasil las jeruji pagar (20×20 / 20×40) yang rapat, rapi, dan simetris.'
    }
  ])

  // 5-step installation
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Measure site span and draft working module drawings for canopy, fence, or partition framework.',
    'Cut galvanized hollow pipe accurately using a cut-off grinding machine to scheduled dimensions.',
    'Assemble pipe profiles verifying perpendicular 90° corner joints (1 mm radius) and perform electric welding.',
    'Clean weld slag and promptly apply cold galvanize spray paint across all weld areas to shield against rust.',
    'Anchor structural frame posts to concrete foundation with dynabolts and affix protective end caps to cavity ends.'
  ] : [
    'Lakukan pengukuran bentang lokasi dan buat perencanaan gambar kerja modul rangka kanopi, pagar, atau partisi.',
    'Lakukan pemotongan pipa hollow galvanis menggunakan mesin gerinda cut-off secara presisi sesuai ukuran rencana.',
    'Rangkai profil pipa dengan memastikan sudut pertemuan benar-benar siku 90° (radius 1 mm) lalu lakukan pengelasan listrik (tack weld lalu full weld).',
    'Bersihkan terak las (slag) dan segera semprotkan cat zinc cold galvanize pada seluruh area bekas pengelasan agar terlindung dari karat.',
    'Lakukan penjangkaran tiang rangka ke fondasi beton menggunakan dynabolt dan pasang penutup end cap pada ujung rongga pipa.'
  ])

  // Types list matching modular specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Galvanized Pipe 40×60 mm' : 'Pipa Galvanis 40×60 mm',
      code: 'PHG-4060',
      lebarEfektif: '40 × 60 mm',
      tinggiGelombang: isEn.value ? '0.80 – 2.30 mm (Thickness)' : '0.80 – 2.30 mm (Tebal)',
      aplikasi: isEn.value ? 'Canopy columns, wide span beams, and structural load frames.' : 'Tiang utama kanopi carport, balok bentang lebar, dan kerangka struktural pemikul beban berat.'
    },
    {
      name: isEn.value ? 'Galvanized Pipe 40×40 mm' : 'Pipa Galvanis 40×40 mm',
      code: 'PHG-4040',
      lebarEfektif: '40 × 40 mm',
      tinggiGelombang: isEn.value ? '0.80 – 2.30 mm (Thickness)' : '0.80 – 2.30 mm (Tebal)',
      aplikasi: isEn.value ? 'Gate frames, sliding fence posts, secondary canopy frames.' : 'Bingkai pintu gerbang, tiang pagar dorong, rangka kanopi sekunder, dan struktur utama railing.'
    },
    {
      name: isEn.value ? 'Galvanized Pipe 20×40 mm' : 'Pipa Galvanis 20×40 mm',
      code: 'PHG-2040',
      lebarEfektif: '20 × 40 mm',
      tinggiGelombang: isEn.value ? '0.70 – 1.80 mm (Thickness)' : '0.70 – 1.80 mm (Tebal)',
      aplikasi: isEn.value ? 'Minimalist fence bars, canopy grilles, window security grates.' : 'Jari-jari pagar minimalis, kisi kanopi, teralis jendela, dan pengisi railing tangga modern.'
    }
  ])

  const productInfo = computed(() => ({
    ...productData.value,
    badge: 'Standar SNI 07-2053-2006',
    tagline: isEn.value ? 'Zinc-Coated Anti-Rust Square & Rectangular Steel Pipe SNI Standard' : 'Pipa Baja Kotak & Persegi Panjang Berlapis Zinc Anti Karat Mutu SNI',
    description: productData.value.introDescription,
    heroImage: productData.value.heroBgImage,
    colorImage: '/assets/struktural/swatch-netral.png',
    youtubeUrl: 'https://www.youtube.com/watch?v=7X8h_2c5uL8',
    youtubeId: '7X8h_2c5uL8'
  }))

  // SEO metadata
  const seoData = computed(() => ({
    title: isEn.value
      ? 'Product Detail Structural / Galvanized Pipe - Kencana Lightweight Steel Expert'
      : 'Detail Produk Struktural / Pipa Galvanis - Kencana Ahlinya Baja Ringan',
    description: isEn.value
      ? 'KENCANA Galvanized Hollow Pipe. Square and rectangular steel tubing with SNI 07-2053-2006 standard, coated with Zinc Z12 for canopies, fences, and decorative structures.'
      : 'Pipa Hollow Galvanis KENCANA. Pipa baja kotak dan persegi panjang berstandar SNI 07-2053-2006 berlapis Zinc Z12 tahan korosi untuk konstruksi kanopi, pagar minimalis, dan dekoratif.',
    ogImage: '/assets/struktural/10-pipa-galvanis.webp'
  }))

  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Zinc Coating Protection' : 'Lapisan Pelindung Zinc',
      title: isEn.value ? 'Strong Anti-Corrosion Zinc Coating' : 'Proteksi Lapisan Zinc Anti Korosi Kuat',
      description: isEn.value
        ? 'Coated with high-grade Zinc protecting all steel surfaces from rust and corrosion, providing longer lifespan.'
        : 'Dilapisi Zinc berkualitas tinggi yang melindungi seluruh permukaan baja dari karat dan korosi, memberikan umur pakai lebih panjang.',
      image: '/assets/struktural/pipa-galvanis-2.png',
      imageAlt: 'Pipa Galvanis Lapisan Zinc'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Dimensional Precision' : 'Presisi Dimensi',
      title: isEn.value ? 'Precise SNI Square & Rectangular Dimensions' : 'Dimensi Kotak & Persegi Presisi SNI',
      description: isEn.value
        ? 'Available in high-accuracy square and rectangular profiles for effortless cutting and structural joinery.'
        : 'Tersedia dalam varian profil kotak dan persegi berakurasi tinggi untuk kemudahan pemotongan dan penyambungan konstruksi.',
      image: '/assets/struktural/pipa-clean-40x60.png',
      imageAlt: 'Dimensi Pipa Hollow Galvanis Kencana'
    }
  ])

  return {
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    navSections,
    colorSwatches,
    productData,
    productInfo,
    variants,
    keyMetrics,
    compactSpecs,
    coreSpecs,
    specDetails,
    specifications: specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    applications,
    installationSteps,
    seoData,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
