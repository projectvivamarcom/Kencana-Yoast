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

export const useHollowPlafonProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = getNeutralColorSwatches()

  const productData = computed(() => ({
    title: 'Hollow',
    category: 'Hollow',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Ceiling Framing' : 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/hero-hollow-plafon.webp',
    horizontalProductImage: '/assets/struktural/prod-clean-plafon-hollow.png',
    model3dUrl: '/assets/struktural/Hollow-40x40-1.glb',
    introHeading: isEn.value
      ? 'Hollow KENCANA High-Precision Primary Ceiling Suspension Framing'
      : 'Hollow KENCANA Rangka Batang Utama Penggantung Presisi',
    introDescription: isEn.value
      ? 'Used as ceiling support framing with precision profiles to maintain stability and installation neatness. Ideal for interior needs such as ceilings and partitions with neater and more durable results.'
      : 'Digunakan sebagai rangka pendukung plafon dengan profil yang presisi untuk menjaga kestabilan dan kerapian pemasangan. Cocok diaplikasikan pada berbagai kebutuhan interior seperti plafon dan partisi dengan hasil akhir yang lebih rapi dan tahan lama.',
    technicalDrawingImage: '/assets/struktural/spek-hollow-teknis.png',
    technicalBannerBg: '/assets/struktural/banner-hollow-tech.jpg',
    technicalBannerText: isEn.value
      ? 'KENCANA Lightweight Steel Hollow creates a strong and sturdy ceiling frame with rust-resistant material and embossed rib motif.'
      : 'Hollow Baja Ringan KENCANA menciptakan rangka plafon yang kuat dan kokoh dengan material tahan karat serta motif rusuk emboss timbul.'
  }))

  // 3 HTML Anatomy cards matching Figma
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Stiffener Emboss' : 'Emboss Pengaku',
      title: isEn.value ? 'Stable Ceiling Framing' : 'Rangka plafon stabil',
      description: isEn.value
        ? 'Equipped with patented longitudinal wave stiffener embossing that increases flexural load bearing capacity up to 30% compared to plain hollow.'
        : 'Dilengkapi motif emboss rusuk gelombang longitudinal paten Kencana yang meningkatkan daya dukung beban lentur plafon hingga 30% dibanding hollow polos.',
      image: '/assets/struktural/showcase-hollow-menopang-beban.webp',
      imageAlt: isEn.value ? 'Stable Load Bearing' : 'Menopang Beban dengan Stabil',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Corrosion Resistance' : 'Ketahanan Korosi',
      title: isEn.value ? 'Aluminium-Zinc Coated' : 'Lapisan pelindung optimal',
      description: isEn.value
        ? 'Zinium Galvalume coating protects steel from rust caused by roof humidity and moisture, and 100% immune to termite attacks.'
        : 'Lapisan Zinium Galvalum melindungi baja dari karat akibat kelembaban atap dan semen bocor, serta 100% kebal dari serangan rayap seumur bangunan.',
      image: '/assets/struktural/showcase-hollow-az100.webp',
      imageAlt: isEn.value ? 'Aluminum-Zinc (AZ) 100 Coated' : 'Berlapis Aluminium-Zinc (AZ) 100',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Structural Precision' : 'Presisi Struktur',
      title: isEn.value ? 'Precision Profile & Rust Resistant' : 'Profil presisi tahan karat',
      description: isEn.value
        ? 'Produced with high-accuracy cold-forming machines producing 90° square profiles that are straight, ensuring ripple-free ceiling planes.'
        : 'Diproduksi dengan mesin cold-forming berakurasi tinggi menghasilkan profil kotak siku 90° yang lurus sempurna, menjamin bidang plafon tidak bergelombang.',
      image: '/assets/struktural/showcase-hollow-tahan-karat.webp',
      imageAlt: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      fit: 'cover'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching specification image
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Square Sizes' : 'Ukuran Kotak', value: '(30x30) s/d (40x40) mm' },
    { label: isEn.value ? 'Rectangular Sizes' : 'Ukuran Persegi', value: '(13x33) s/d (20x40) mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.60 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '4 Meters' : '4 Meter' }
  ])

  // Compact 4-Row Specifications
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '4 Meters' : '4 Meter' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.60 mm' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium® G550' },
    { label: isEn.value ? 'Rectangular Sizes' : 'Ukuran Persegi Panjang', value: '(13x33), (15x30), (14x36), (20x40) mm' },
    { label: isEn.value ? 'Square Sizes' : 'Ukuran Kotak', value: '(30x30), (33x33), (36x36), (40x40) mm' }
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '4 Meters' : '4 Meter' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.60 mm' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium® G550' },
    { label: isEn.value ? 'Rectangular Sizes' : 'Ukuran Persegi Panjang', value: '(13x33), (15x30), (14x36), (20x40) mm' },
    { label: isEn.value ? 'Square Sizes' : 'Ukuran Kotak', value: '(30x30), (33x33), (36x36), (40x40) mm' }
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
      label: isEn.value ? 'Profile Pattern' : 'Motif Profil',
      value: isEn.value ? 'Patented Wave Stiffener Emboss' : 'Full Emboss Pengaku Rusuk Gelombang'
    },
    {
      label: isEn.value ? 'Framing Application' : 'Aplikasi Rangka',
      value: isEn.value ? 'Suspended Ceiling & Partition Grid' : 'Gantungan Plafon Gypsum, PVC, & Partisi'
    }
  ])

  // The 8 EXACT Features from live site
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'More Practical & Fast Installation' : 'Pemasangan Lebih Praktis & Cepat',
      description: isEn.value
        ? 'Square profile easily connected and screwed, accelerating room ceiling installation time.'
        : 'Berbentuk profil kotak yang mudah disambung dan disekrup sehingga mempercepat waktu instalasi plafon ruangan.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'More Efficient Installation Cost' : 'Biaya Pemasangan Lebih Efisien',
      description: isEn.value
        ? 'Faster installation with minimal accessory requirements, significantly lowering project operational costs.'
        : 'Pemasangan lebih cepat dengan kebutuhan aksesoris yang minimal, menekan biaya operasional proyek secara signifikan.',
      iconName: 'Coins'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Custom Length Available' : 'Panjang Sesuai Kebutuhan',
      description: isEn.value
        ? 'Standard length of 4 meters flexibly adaptable to room module spans with minimal waste cuts.'
        : 'Panjang standar 4 meter yang fleksibel disesuaikan dengan bentang modul ruangan tanpa banyak buangan sisa potongan.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Longer Service Life' : 'Umur Pakai Lebih Lama',
      description: isEn.value
        ? 'Crafted from high-grade Zinium coated steel that resists deformation, does not bend, and lasts decades.'
        : 'Terbuat dari bahan baja lapis Zinium mutu tinggi yang tahan deformasi, tidak melengkung, dan awet puluhan tahun.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Maintenance Free' : 'Bebas Perawatan',
      description: isEn.value
        ? 'Rigid and stable framing structure, free from hairline cracks or ceiling sagging over time.'
        : 'Struktur rangka kokoh dan stabil, bebas dari kekhawatiran plafon retak rambut atau melendut seiring berjalannya waktu.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'No Repainting Required' : 'Tanpa Pengecatan Ulang',
      description: isEn.value
        ? 'Zinc-Aluminum alloy layer provides permanent corrosion protection without requiring anti-rust primer.'
        : 'Lapisan paduan Zinc-Aluminium memberikan proteksi korosi permanen tanpa perlu dilapisi cat anti-karat dasar.',
      iconName: 'Award'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Anti Mold & Termites' : 'Anti Jamur & Rayap',
      description: isEn.value
        ? 'Inorganic material is 100% termite-proof and moisture-resistant so ceilings remain free from fungus.'
        : 'Material anorganik 100% tidak diserang rayap dan tahan kelembaban sehingga plafon bebas jamur dan pembusukan.',
      iconName: 'Shield'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'High Quality Rust Resistance' : 'Tahan Karat Berkualitas',
      description: isEn.value
        ? '55% Aluminum content provides superior rust defense in humid tropical climates.'
        : 'Kandungan 55% Aluminium memberikan perlindungan karat superior di iklim tropis Indonesia yang lembab.',
      iconName: 'Scale'
    }
  ])

  // Types list matching modular specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Hollow 20×40 Standard (0.25 – 0.35 mm)' : 'Hollow (20×40) mm Standar (0.25 – 0.35 mm)',
      code: 'HOL-2040-STD',
      lebarEfektif: '40 mm (Lebar Sisi)',
      tinggiGelombang: '20 mm (Tinggi Profil)',
      aplikasi: isEn.value
        ? 'Length 4.00 M — Ceiling divider framing for gypsum, calcium silicate board, and residential plywood.'
        : 'Panjang 4.00 M — Batang pembagi rangka plafon gipsum, kalsiboard, dan triplek hunian tinggal.'
    },
    {
      name: isEn.value ? 'Hollow 40×40 Main (0.35 – 0.45 mm)' : 'Hollow (40×40) mm Utama (0.35 – 0.45 mm)',
      code: 'HOL-4040-MAIN',
      lebarEfektif: '40 mm (Lebar Sisi)',
      tinggiGelombang: '40 mm (Tinggi Profil)',
      aplikasi: isEn.value
        ? 'Length 4.00 M — Primary suspension support runner for wide spans in office buildings and shophouses.'
        : 'Panjang 4.00 M — Batang penumpu utama penggantung plafon untuk bentang lebar gedung kantor dan ruko.'
    },
    {
      name: isEn.value ? 'Hollow 40×40 Heavy Duty (0.50 – 0.60 mm)' : 'Hollow (40×40) mm Heavy Duty (0.50 – 0.60 mm)',
      code: 'HOL-4040-HD',
      lebarEfektif: '40 mm (Lebar Sisi)',
      tinggiGelombang: '40 mm (Tinggi Profil)',
      aplikasi: isEn.value
        ? 'Length 4.00 M — Extra-rigid framing for stepped drop ceilings, shopping malls, ballrooms, and hospitals.'
        : 'Panjang 4.00 M — Rangka ekstra kaku untuk drop ceiling bertingkat, mall, ballroom, dan rumah sakit.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Wall Angle KENCANA (20×20) mm' : 'Wall Angle KENCANA (20×20) mm',
      subtitle: isEn.value ? 'Ceiling Wall Perimeter Support Angle' : 'Siku Penumpu Perimeter Dinding Plafon',
      image: '/assets/struktural/card-clean-wall-angle.png',
      badge: 'Perimeter Siku',
      description: isEn.value
        ? 'Precision L-shaped angle profile serving as perimeter seating for hollow framing along masonry/drywall boundaries.'
        : 'Profil siku L berdimensi presisi sebagai penumpu keliling hollow pada tepi dinding bata/gypsum.',
      specs: [
        { label: isEn.value ? 'Dimensions' : 'Ukuran', value: '(20 × 20) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 – 0.50 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3.00 Meters' : '3.00 Meter' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'Shadow Line KENCANA (10×10) mm' : 'Shadow Line KENCANA (10×10) mm',
      subtitle: isEn.value ? 'Modern Minimalist Ceiling Shadow Gap Profile' : 'Profil Tali Air Plafon Minimalis Modern',
      image: '/assets/struktural/card-clean-shadow-line.png',
      badge: 'Arsitektural',
      description: isEn.value
        ? 'Z-profile designed to create elegant architectural shadow gaps at ceiling perimeter wall boundaries.'
        : 'Profil Z untuk menciptakan celah bayangan tali air (shadow gap) elegan pada batas plafon dan dinding.',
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
      badge: 'Fastener Rangka',
      description: isEn.value
        ? 'Bugle-head sharp screws with black phosphated coating, gripping securely into hollow profiles without slipping.'
        : 'Sekrup berkepala bugle berulir tajam dengan black phosphated coating, mencengkeram kuat ke hollow tanpa meleset.',
      specs: [
        { label: isEn.value ? 'Size Options' : 'Pilihan Ukuran', value: '6 × 1" | 6 × 1¼" | 6 × 1⅝"' },
        { label: isEn.value ? 'Head Type' : 'Tipe Kepala', value: 'Bugle Head Sharp Point' },
        { label: isEn.value ? 'Finishing' : 'Finishing', value: 'Black Phosphate Coated' }
      ]
    },
    {
      name: isEn.value ? 'Dynabolt & Ramset Anchor' : 'Dynabolt & Ramset Anchor',
      subtitle: isEn.value ? 'Anchor Fastener for Concrete Slab Suspension' : 'Angkur Pengikat Gantungan ke Dak Beton',
      image: '/assets/pendukung/baut_dynabolt_hd.png',
      badge: 'Base Anchor',
      description: isEn.value
        ? 'High-tensile steel expansion anchor bolts to lock suspension wires or rods securely to concrete floor slabs.'
        : 'Baut angkur ekspansi baja berkekuatan tinggi untuk mengunci posisi kawat/rod penggantung plafon ke dak beton.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: 'M8 × 40 mm / M10 × 50 mm' },
        { label: isEn.value ? 'Material' : 'Bahan', value: 'Baja Galvanis Tahan Getaran' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: 'Anchor Penggantung Dak Beton' }
      ]
    }
  ])

  // 5-step installation
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Determine ceiling elevation lines along the room walls using a laser level or waterpass hose, then snap a chalk line around the perimeter.',
    'Install KENCANA Wall Angle profiles following the wall chalk line using concrete nails or Fischer screws every 40-50 cm.',
    'Suspend KENCANA Hollow 40x40 main runners from the concrete floor slab using suspension wires or threaded rods at 100-120 cm intervals.',
    'Install KENCANA Hollow 20x40 cross-divider channels perpendicularly beneath main runners with 60x60 cm or 60x120 cm grid spacing, fastening junctions with wafer-head screws.',
    'Install gypsum boards or calcium silicate sheets using KENCANA drywall screws staggered, then tape and compound joints smoothly.'
  ] : [
    'Tentukan garis elevasi ketinggian plafon pada dinding ruangan menggunakan waterpass selang atau laser level, lalu buat garis sipatan kapur keliling.',
    'Pasang profil Wall Angle Kencana mengikuti garis sipatan perimeter dinding menggunakan paku beton atau sekrup fischer setiap jarak 40-50 cm.',
    'Gantung batang utama Hollow 40x40 Kencana ke dak lantai beton menggunakan kawat gantungan atau rod drat dengan jarak interval 100-120 cm.',
    'Pasang batang pembagi Hollow 20x40 Kencana melintang di bawah batang utama dengan pola modul 60x60 cm atau 60x120 cm, lalu kencangkan titik temu dengan sekrup wafer head.',
    'Pasang lembaran penutup papan gypsum atau kalsiboard menggunakan sekrup drywall Kencana secara staggered (selang-seling), lalu tutup nat sambungan dengan paper tape dan compound.'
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
