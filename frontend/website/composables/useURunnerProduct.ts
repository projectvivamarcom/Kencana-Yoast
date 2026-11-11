import { getNeutralColorSwatches } from '~/composables/useRoofingColors'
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

export const useURunnerProduct = () => {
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

  // Exact 4 navigation tabs matching standard template & live site
  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getNeutralColorSwatches()

  // 3 Pure HTML Anatomy cards replacing baked text graphic
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Sturdy Base' : 'Dudukan Kokoh',
      title: isEn.value ? 'Sturdy Stud Base' : 'Dudukan tiang kokoh',
      description: isEn.value
        ? 'The precision U-channel flange embraces Kencana Metal Stud studs snugly, stabilizing vertical alignment so partition walls remain rigid and vibration-free.'
        : 'Flange kanal U dirancang presisi memeluk tiang Metal Stud Kencana dengan pas, menstabilkan posisi vertikal tiang partisi agar dinding sekat kokoh dan tidak bergetar.',
      image: '/assets/struktural/part-u-runner-dudukan.webp',
      imageAlt: isEn.value ? 'KENCANA U-Runner Sturdy Partition Stud Base' : 'U Runner Dudukan Kokoh Tiang Partisi KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Structural Precision' : 'Presisi Struktur',
      title: isEn.value ? 'Precision U-Profile' : 'Profil U presisi',
      description: isEn.value
        ? 'Lightweight profile with millimeter-accurate bends simplifies cutting and straight assembly along floor and ceiling reference lines without warping.'
        : 'Profil berbobot enteng dengan akurasi tekukan milimeter memudahkan pemotongan serta perakitan lurus pada garis acuan lantai dan langit-langit tanpa defleksi bengkok.',
      image: '/assets/struktural/part-u-runner-tahanapi.webp',
      imageAlt: isEn.value ? 'KENCANA U-Runner Precision Profile' : 'U Runner Profil Presisi KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Maximum Protection' : 'Proteksi Maksimal',
      title: isEn.value ? 'Lightweight & Practical' : 'Ringan dan praktis',
      description: isEn.value
        ? 'Non-combustible lightweight steel material does not spread flame and is 100% termite and rot free, providing lifetime partition structural security.'
        : 'Material baja ringan non-combustible tidak menyebarkan kobaran api dan 100% bebas dari risiko rayap serta keropos, memberikan keamanan struktural sekat ruangan seumur hidup.',
      image: '/assets/struktural/part-u-runner-ringan.webp',
      imageAlt: isEn.value ? 'KENCANA U-Runner Lightweight & Practical' : 'U Runner Ringan & Praktis KENCANA',
      fit: 'cover'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '75 mm' },
    { label: isEn.value ? 'Width' : 'Lebar', value: '31 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '3 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' }
  ])

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '75 mm' },
    { label: isEn.value ? 'Width' : 'Lebar', value: '31 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '3 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' }
  ])

  // Key core specs matching live website
  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '75 mm' },
    { label: isEn.value ? 'Width' : 'Lebar', value: '31 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '3 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' }
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550'
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Material',
      value: '4096:2017'
    }
  ])

  // The 8 EXACT Features from live site
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Lightweight & practical' : 'Ringan dan praktis',
      description: isEn.value ? 'Light weight simplifies partition installation' : 'Bobot ringan mempermudah pemasangan partisi',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Fire resistant' : 'Tahan api',
      description: isEn.value ? 'Non-combustible steel material prevents flame spread' : 'Material baja tahan rambatan api non-combustible',
      iconName: 'fire-prevention 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'No repainting needed' : 'Tanpa pengecetan ulang',
      description: isEn.value ? 'Galvalume coating finish requires no repainting' : 'Finishing lapisan galvalum tidak perlu dicat ulang',
      iconName: 'paint 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Easy installation' : 'Pemasangan mudah',
      description: isEn.value ? 'Precision interlocking system accelerates partition wall construction' : 'Sistem interlocking presisi mempercepat pengerjaan dinding partisi',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Stiff & rigid' : 'Kaku & rigid',
      description: isEn.value ? 'Rigid cross-section maintains vertical wall alignment' : 'Profil berpenampang kaku menjaga dinding partisi tetap tegak lurus',
      iconName: 'collapse 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Termite proof' : 'Anti rayap',
      description: isEn.value ? 'Immune to termite infestation for life' : 'Tahan serangan hama rayap seumur hidup',
      iconName: 'bug_690870 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Visible steel spangle pattern' : 'Spangle/bunga baja nampak jelas',
      description: isEn.value ? 'Clear spangle crystallization indicates optimal coating quality' : 'Kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal',
      iconName: 'pattern-2 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'Rust resistant' : 'Tahan karat',
      description: isEn.value ? 'Zinc-Aluminium coating provides maximum corrosion protection' : 'Lapisan Zinc-Aluminium memberikan proteksi maksimal dari karat',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list matching original dimensional specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'U Runner 75×31 Standar (0.35 mm)',
      code: 'RUNNER-75-035',
      lebarEfektif: isEn.value ? '75 mm (Track Width / Web)' : '75 mm (Lebar Bantalan / Web)',
      tinggiGelombang: isEn.value ? '31 mm (Flange Width)' : '31 mm (Sayap Flange)',
      aplikasi: isEn.value
        ? '3.00 M Length — Efficient choice for dry interior partition tracks, shophouses, and residential non-structural dividers.'
        : 'Panjang 3.00 M — Pilihan efisien untuk trek partisi ruangan kering, ruko, dan penyekat non-struktural hunian.'
    },
    {
      name: 'U Runner 75×31 Medium (0.40 – 0.45 mm)',
      code: 'RUNNER-75-040',
      lebarEfektif: isEn.value ? '75 mm (Track Width / Web)' : '75 mm (Lebar Bantalan / Web)',
      tinggiGelombang: isEn.value ? '31 mm (Flange Width)' : '31 mm (Sayap Flange)',
      aplikasi: isEn.value
        ? '3.00 M Length — Optimal thickness for office dividing walls, hospitality, and hospitals.'
        : 'Panjang 3.00 M — Ketebalan optimal untuk dinding sekat gedung kantor, perhotelan, dan rumah sakit.'
    },
    {
      name: 'U Runner 75×31 Heavy Duty (0.50 mm)',
      code: 'RUNNER-75-050',
      lebarEfektif: isEn.value ? '75 mm (Track Width / Web)' : '75 mm (Lebar Bantalan / Web)',
      tinggiGelombang: isEn.value ? '31 mm (Flange Width)' : '31 mm (Sayap Flange)',
      aplikasi: isEn.value
        ? '3.00 M Length — Extra rigid profile for high-ceiling partition walls, heavy partitions, and soundproof recording studios.'
        : 'Panjang 3.00 M — Profil ekstra rigid untuk partisi dinding tinggi (high ceiling), partisi berbobot berat, dan studio kedap suara.'
    }
  ])

  // Compatible accessories matching partition drywall system
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Metal Stud KENCANA 73×26',
      subtitle: isEn.value ? 'Vertical Partition Wall Stud with Utility Cable Holes' : 'Rangka Tiang Vertikal Dinding Partisi dengan Jalur Kabel',
      image: '/assets/struktural/prod-sub-metal-stud.webp',
      badge: isEn.value ? 'Official Pair' : 'Pasangan Resmi',
      description: isEn.value
        ? 'Lightweight vertical stud profile with integrated pipe/cable utility holes and knurled ribs for gripping drywall screws.'
        : 'Profil tiang vertikal berbobot ringan dengan lubang utilitas pipa/kabel terintegrasi dan rusuk knurling pengunci sekrup gypsum.',
      specs: [
        { label: isEn.value ? 'Dimensions' : 'Dimensi', value: '73 × 26 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3.00 Meters' : '3.00 Meter' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: 'Dynabolt & Ramset Anchor',
      subtitle: isEn.value ? 'Anchors for Securing U-Runner Track to Concrete Floors & Beams' : 'Angkur Pengikat Track U Runner ke Lantai & Balok Beton',
      image: '/assets/pendukung/baut_dynabolt_hd.png',
      badge: 'Base Anchor',
      description: isEn.value
        ? 'High-strength steel expansion anchor bolts to permanently lock U-Runner tracks to concrete floors or slabs.'
        : 'Baut angkur ekspansi baja berkekuatan tinggi untuk mengunci posisi track U-Runner ke lantai screed semen atau dak beton secara permanen.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: 'M8 × 40 mm / M10 × 50 mm' },
        { label: isEn.value ? 'Material' : 'Bahan', value: isEn.value ? 'Vibration-Resistant Galvanized Steel' : 'Baja Galvanis Tahan Getaran' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Base & Top Track Anchor' : 'Penguncian Track Bawah & Atas' }
      ]
    },
    {
      name: 'Wafer Head SDS Screw',
      subtitle: isEn.value ? 'Fasteners for Stud-to-Runner Connections' : 'Sekrup Pengikat Sambungan Stud ke Runner',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: isEn.value ? 'Framing Fastener' : 'Fastener Rangka',
      description: isEn.value
        ? 'Thin wafer head screws that fasten Metal Stud to U-Runner flanges flat without bulging behind wallboards.'
        : 'Sekrup berkepala tipis wafer yang mengikat pertemuan sayap Metal Stud dan U-Runner dengan rata tanpa membuat gundukan saat ditutup papan gipsum.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '10 × 16 mm / 8 × 13 mm' },
        { label: isEn.value ? 'Point' : 'Mata Bor', value: 'Self Drilling Wafer Head' },
        { label: isEn.value ? 'Finishing' : 'Finishing', value: isEn.value ? 'Zinc Plated Anti-Corrosion' : 'Zinc Plated Anti Karat' }
      ]
    }
  ])

  // 5-step installation steps matching string[]
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Establish partition wall boundary lines on the floor and ceiling slab using a laser level or chalk line.',
    'Position Kencana U-Runner profiles along reference lines and anchor to floor and ceiling with dynabolts or ramset fasteners every 50-60 cm.',
    'Insert Kencana Metal Stud ends into lower and upper U-Runner channels, rotating profiles to lock squarely at 90°.',
    'Fasten Stud-to-Runner flange intersections using self-drilling wafer head screws to avoid surface bumps under wallboards.',
    'Install partition boards in a staggered pattern and finish joints with compound for a smooth flat wall.'
  ] : [
    'Tentukan garis lurus batas dinding sekat ruangan pada permukaan lantai dan dak plafon menggunakan laser level atau sipatan benang kapur.',
    'Letakkan profil U-Runner Kencana mengikuti garis acuan dan kunci ke lantai serta langit-langit menggunakan dynabolt atau paku ramset setiap interval 50-60 cm.',
    'Selipkan ujung tiang Metal Stud Kencana ke dalam kanal U-Runner bagian bawah dan atas, lalu putar posisi profil hingga mengunci presisi pada sudut siku 90°.',
    'Kencangkan sambungan pertemuan sayap Stud dan Runner menggunakan sekrup wafer head self-drilling agar tidak membentuk gundukan saat ditutup papan dinding.',
    'Pasang penutup papan dinding partisi secara selang-seling (staggered) dan lakukan finishing pengomponan sambungan hingga rata halus.'
  ])

  const productData = computed(() => ({
    title: 'U Runner',
    category: 'U Runner',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Partition Framing' : 'Rangka Partisi',
    subCategoryUrl: '/produk-sub-struktural-rangka-partisi',
    heroBgImage: '/assets/struktural/hero-u-runner.webp',
    horizontalProductImage: '/assets/struktural/part-u-runner-dudukan.png',
    model3dUrl: '/assets/struktural/U-Runner-1.glb',
    has3dModel: true,
    productImage: '/assets/struktural/part-u-runner-dudukan.png',
    introHeading: isEn.value
      ? 'KENCANA U-Runner, Flexible Wall Framing Track Solution'
      : 'U Runner KENCANA Solusi Bantalan Rangka Dinding Fleksibel',
    introDescription: isEn.value
      ? 'Flexible lightweight steel wall framing track to pair with various KENCANA cladding products, Ceilings, and covering materials including gypsum, cement board, and plywood.'
      : 'Solusi rangka dinding baja ringan yang fleksibel untuk dipadukan dengan berbagai produk cladding KENCANA, termasuk Ceiling, serta material penutup lain seperti papan gypsum, papan semen, dan triplek.',
    technicalDrawingImage: '/assets/struktural/spek-u-runner.png',
    technicalBannerBg: '/assets/struktural/banner-u-runner-tech.jpg',
    technicalBannerText: isEn.value
      ? 'High-precision U-Runner serves as top and bottom runners for Metal Stud, keeping partition walls sturdy, plumb, and square at 90°.'
      : 'U Runner memiliki presisi tinggi berfungsi sebagai dudukan atas dan bawah Metal Stud, membantu menjaga dinding partisi tetap kokoh, tegak, dan presisi pada sudut 90°.'
  }))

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
