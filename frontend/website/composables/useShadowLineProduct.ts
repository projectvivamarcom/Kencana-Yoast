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

export const useShadowLineProduct = () => {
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
    title: 'Shadow Line',
    category: 'Shadow Line',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Ceiling Framing' : 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/hero-shadow-line.webp',
    horizontalProductImage: '/assets/struktural/card-clean-shadow-line.png',
    sideImage: '/assets/struktural/card-clean-shadow-line.png',
    introBadge: isEn.value ? 'KENCANA Ceiling System' : 'KENCANA Plafond System',
    model3dUrl: '/assets/struktural/Shadow-Line.glb',
    introHeading: isEn.value
      ? 'Shadow Line KENCANA Precision Ceiling Shadow Gap Profile Solution'
      : 'Shadow Line KENCANA Solusi Rangka Plafon Celah Tali Air Presisi',
    introDescription: isEn.value
      ? 'KENCANA Shadow Line is a Z-shaped light steel profile specially designed to create a neat, modern shadow gap (reveal effect) around ceiling perimeter walls. It helps prevent hairline cracks caused by wall expansion and contraction, while creating a luxurious floating ceiling appearance.'
      : 'Dirancang untuk menciptakan transisi antara plafon dan dinding yang rapi, dengan celah presisi yang menghadirkan efek bayangan elegan dan tampilan modern.',
    technicalDrawingImage: '/assets/struktural/spek-shadow-line.png',
    technicalBannerBg: '/assets/struktural/banner-shadow-line.jpg',
    technicalBannerText: isEn.value
      ? 'Precision Z-profile presents a neat architectural shadow accent, resists corrosion, and helps reduce the risk of cracking in the perimeter area.'
      : 'Profil Z presisi menghadirkan aksen bayangan arsitektural yang rapi, tahan korosi, dan membantu mengurangi risiko retak pada area perimeter.',
    installationVideoUrl: 'https://youtu.be/IYDWEcEQcGw?si=XL1eSRwnmNrGWT50'
  }))

  // 3 HTML Anatomy cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Shadow Gap Accent' : 'Aksen Tali Air',
      title: isEn.value ? '10x10 mm Shadow Line Effect' : 'Efek bayangan modern',
      description: isEn.value
        ? 'Creates a uniform 1 cm aesthetic reveal gap around the room, delivering a modern and minimalist floating ceiling appearance.'
        : 'Menghasilkan celah estetis 1 cm seragam di sekeliling ruangan, menciptakan kesan plafon melayang yang modern dan minimalis.',
      image: '/assets/struktural/part-shadow-line-efek.webp',
      imageAlt: isEn.value ? 'Shadow Line Kencana Shadow Gap Reveal' : 'Shadow Line Kencana Celah Tali Air',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Anti Corner Cracks' : 'Anti Retak Sudut',
      title: isEn.value ? 'Prevents Hairline Cracks' : 'Perlindungan sudut presisi',
      description: isEn.value
        ? 'Eliminates direct contact between gypsum boards and plastered masonry walls, preventing hairline cracks at perimeter joints caused by vibration or structural movement.'
        : 'Mengeliminir pertemuan langsung antara papan gypsum dengan dinding acian, mencegah retak rambut pada sambungan perimeter akibat getaran atau pergerakan struktur.',
      image: '/assets/struktural/part-shadow-line-anti-retak.webp',
      imageAlt: isEn.value ? 'Shadow Line Anti Corner Cracks' : 'Shadow Line Anti Retak Sudut',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      title: isEn.value ? 'Zinium G550 Steel Coating' : 'Pemasangan lebih praktis',
      description: isEn.value
        ? 'Manufactured from high-durability aluminum-zinc coated steel that does not expand, rot-proof, and corrosion-resistant in high humidity.'
        : 'Terbuat dari baja lapis aluminium-zinc berdaya tahan tinggi yang tidak memuai, anti lapuk, dan tahan korosi dalam kelembaban tinggi.',
      image: '/assets/struktural/part-shadow-line-zinium.webp',
      imageAlt: isEn.value ? 'Shadow Line Rust Resistant' : 'Shadow Line Tahan Karat',
      fit: 'cover'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching specification image
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Reveal Gap Size' : 'Ukuran Celah', value: '(10 x 10) mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3.00 Meters' : '3.00 Meter' },
    { label: isEn.value ? 'Profile Shape' : 'Bentuk Profil', value: isEn.value ? 'Precision Z-Profile' : 'Profil Z Presisi' }
  ])

  // Compact 4-Row Specifications
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Reveal Size' : 'Ukuran Celah', value: '(10 x 10) mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium® G550' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3 m' : '3 m' },
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Reveal Size' : 'Ukuran Celah', value: '(10 x 10) mm' },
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
      label: isEn.value ? 'Architectural Effect' : 'Efek Arsitektural',
      value: isEn.value ? 'Modern Shadow Gap (Floating Ceiling)' : 'Celah Tali Air Modern & Anti Retak Sudut'
    },
    {
      label: isEn.value ? 'Ceiling Interface' : 'Aplikasi Pertemuan',
      value: isEn.value ? 'Gypsum Board to Masonry Wall Border' : 'Batas Pertemuan Plafon Gypsum & Dinding'
    }
  ])

  // 8 pure-code Features matching Gambar 2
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

  // Types list matching modular specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Shadow Line 10×10 Standard (0.35 mm)' : 'Shadow Line 10×10 Standar (0.35 mm)',
      code: 'SHAD-1010-STD',
      lebarEfektif: isEn.value ? '10 mm (Shadow Gap)' : '10 mm (Celah Tali Air)',
      tinggiGelombang: isEn.value ? '10 mm (Gap Depth)' : '10 mm (Kedalaman Celah)',
      aplikasi: isEn.value
        ? 'Length 3.00 M — Minimalist choice for residential homes, bedrooms, and apartments.'
        : 'Panjang 3.00 M — Pilihan minimalis untuk rumah tinggal, kamar tidur, dan apartemen.'
    },
    {
      name: isEn.value ? 'Shadow Line 10×10 Medium (0.40 – 0.45 mm)' : 'Shadow Line 10×10 Medium (0.40 – 0.45 mm)',
      code: 'SHAD-1010-MED',
      lebarEfektif: isEn.value ? '10 mm (Shadow Gap)' : '10 mm (Celah Tali Air)',
      tinggiGelombang: isEn.value ? '10 mm (Gap Depth)' : '10 mm (Kedalaman Celah)',
      aplikasi: isEn.value
        ? 'Length 3.00 M — Rigid profile for commercial areas, office buildings, shophouses, and corridors.'
        : 'Panjang 3.00 M — Profil kokoh untuk area komersial, gedung kantor, ruko, dan koridor ruang publik.'
    },
    {
      name: isEn.value ? 'Shadow Line 10×10 Heavy Duty (0.50 mm)' : 'Shadow Line 10×10 Heavy Duty (0.50 mm)',
      code: 'SHAD-1010-HD',
      lebarEfektif: isEn.value ? '10 mm (Shadow Gap)' : '10 mm (Celah Tali Air)',
      tinggiGelombang: isEn.value ? '10 mm (Gap Depth)' : '10 mm (Kedalaman Celah)',
      aplikasi: isEn.value
        ? 'Length 3.00 M — Extra-rigid profile for 5-star hotels, malls, auditoriums, and high-rise buildings.'
        : 'Panjang 3.00 M — Profil ekstra rigid untuk hotel bintang lima, mall, auditorium, dan bangunan bertingkat.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Hollow KENCANA 20×40' : 'Hollow KENCANA 20×40',
      subtitle: isEn.value ? 'Precision Ceiling Main Furring Runner' : 'Rangka Batang Utama Penggantung Presisi',
      image: '/assets/struktural/card-clean-hollow.png',
      badge: isEn.value ? 'Main Frame' : 'Rangka Utama',
      description: isEn.value
        ? 'Stiffening hollow runner and spacing channel connected flush to the Shadow Line lip.'
        : 'Batang hollow pengaku dan pembagi jarak rangka plafon yang disambung secara presisi ke bibir Shadow Line.',
      specs: [
        { label: isEn.value ? 'Dimensions' : 'Dimensi', value: '(20 × 40) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 – 0.60 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '4.00 Meters' : '4.00 Meter' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'Wall Angle KENCANA (20×20) mm' : 'Wall Angle KENCANA (20×20) mm',
      subtitle: isEn.value ? 'Alternative Perimeter Angle Without Gap' : 'Siku Perimeter Alternatif Tanpa Celah',
      image: '/assets/struktural/card-clean-wall-angle.png',
      badge: isEn.value ? 'Perimeter Angle' : 'Perimeter Siku',
      description: isEn.value
        ? 'Wall perimeter support angle for rooms or areas not utilizing shadow reveal gaps.'
        : 'Siku penumpu perimeter dinding untuk bagian ruangan atau area plafon yang tidak menggunakan celah tali air.',
      specs: [
        { label: isEn.value ? 'Dimensions' : 'Ukuran', value: '(20 × 20) mm' },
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
        ? 'Sharp bugle-head screws with black phosphate coating, securely fastening gypsum boards to steel frames.'
        : 'Sekrup berkepala bugle tajam dengan black phosphated coating, mengikat kuat papan gypsum ke rangka tanpa meleset.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '6 × 1" | 6 × 1¼"' },
        { label: isEn.value ? 'Head Type' : 'Tipe Kepala', value: 'Bugle Head Sharp' },
        { label: isEn.value ? 'Finishing' : 'Finishing', value: 'Black Phosphate' }
      ]
    },
    {
      name: isEn.value ? 'Joint Tape & Gypsum Compound' : 'Joint Tape & Compound Gypsum',
      subtitle: isEn.value ? 'Joint Finishing Tape & Putty' : 'Pita & Pasta Perapian Sambungan',
      image: '/assets/struktural/exp-plafon-sambungan.jpg',
      badge: isEn.value ? 'Ceiling Finishing' : 'Finishing Plafon',
      description: isEn.value
        ? 'Perforated paper tape and smoothing compound to perfect gypsum joints and shadow line reveals.'
        : 'Pita kertas berpori dan compound kompon perata untuk menyempurnakan pertemuan batas gypsum dan celah shadow line.',
      specs: [
        { label: isEn.value ? 'Tape Type' : 'Tipe Pita', value: 'Perforated Paper Tape' },
        { label: isEn.value ? 'Paste' : 'Pasta', value: isEn.value ? 'Fine Fiber Compound' : 'Compound Serat Halus' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Joint Seam Smoothing' : 'Perapian Nat Sambungan' }
      ]
    }
  ])

  // 5 Installation Steps
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Determine ceiling elevation lines along the room walls using a laser level or waterpass hose, then mark the shadow gap placement.',
    'Install KENCANA Shadow Line profiles along the wall elevation line using Fischer wall plugs or concrete nails every 40-50 cm.',
    'Assemble KENCANA 40x40 main hollow runners and 20x40 furring channels in standard 60x60 cm module grids, then hook channel ends onto Shadow Line supports.',
    'Attach gypsum boards to the hollow frame using drywall screws. Position board edges flush against the inner lip of the Shadow Line profile.',
    'Finish gypsum board joints with joint tape & compound. Protect the 10x10 mm shadow gap using masking tape before final painting.'
  ] : [
    'Tentukan garis elevasi ketinggian plafon pada sekeliling dinding ruangan menggunakan laser level atau waterpass selang, lalu tandai batas penempatan celah.',
    'Pasang profil Shadow Line KENCANA mengikuti garis elevasi dinding menggunakan sekrup fischer atau paku beton pada setiap jarak interval 40-50 cm.',
    'Rakit rangka utama Hollow 40x40 dan hollow pembagi 20x40 KENCANA dengan pola modul standar 60x60 cm, lalu kaitkan ujung batang ke penumpu Shadow Line.',
    'Pasang lembaran papan gypsum ke rangka hollow menggunakan drywall screw. Posisikan tepi papan tepat bersandar pada bibir dalam profil Shadow Line.',
    'Rapikan pertemuan papan gypsum dengan joint tape & compound. Lindungi celah tali air 10x10 mm menggunakan masking tape sebelum pengecatan akhir.'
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
