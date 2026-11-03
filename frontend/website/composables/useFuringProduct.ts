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

export const useFuringProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'netral-zinium',
      name: 'Netral',
      description: 'Warna Netral Alami Zinium KENCANA',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
      maskImage: '/assets/struktural/swatch-netral.png'
    }
  ]

  const productData = computed(() => ({
    title: 'Furing System',
    category: 'Furing System',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Ceiling Framing' : 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/hero-furing.webp',
    horizontalProductImage: '/assets/struktural/card-clean-furing.png',
    model3dUrl: '/assets/struktural/Furing-35x15-1.glb',
    introHeading: isEn.value
      ? 'Furing System KENCANA Precision Modular Suspended Ceiling Framing'
      : 'Furing System KENCANA Rangka Plafon Modular Suspensi Presisi',
    introDescription: isEn.value
      ? 'Metal framing system for suspended ceilings designed to be strong and durable, providing optimal structural stability for commercial and residential installations.'
      : 'Rangka logam untuk sistem plafon yang dirancang kokoh dan tahan lama, membantu menopang struktur plafon agar lebih stabil.',
    technicalDrawingImage: '/assets/struktural/spesifikasi-hollow-furing-sistem.jpg',
    technicalBannerBg: '/assets/struktural/banner-furing-tech.webp',
    technicalBannerText: isEn.value
      ? 'KENCANA suspended ceiling furring system with modular hanger components and Zinium G550 furring channels, delivering a sturdy, level, and corrosion-resistant grid.'
      : 'Sistem rangka plafon furing KENCANA dengan komponen hanger modular dan batang furing Zinium G550, menghadirkan struktur gantung plafon yang kokoh, lurus, dan tahan karat.',
    installationVideoUrl: 'https://youtu.be/0yAiYbOEU84?si=YWsGeqw7ahtbBmjO'
  }))

  // 3 HTML Anatomy cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Modular System' : 'Sistem Modular',
      title: isEn.value ? 'Rigid Fastener Hanger' : 'Hanger pengikat kuat',
      description: isEn.value
        ? 'The furring grid locks securely with ceiling hangers and threaded T-Rods, simplifying accurate ceiling leveling.'
        : 'Sistem furing dikunci dengan hanger plafon dan batang T-Rod berulir, mempermudah leveling kerataan bidang plafon gantung secara akurat.',
      image: '/assets/struktural/showcase-furing-suspensi-klip.png',
      imageAlt: 'Furing System Kencana Modular Klip',
      align: 'left'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Structural Strength' : 'Kekuatan Struktural',
      title: isEn.value ? 'Precision Furring Channel' : 'Furing presisi',
      description: isEn.value
        ? 'Engineered from high-tensile G550 steel that is lightweight yet possesses remarkable anti-sag resistance under heavy ceiling loads.'
        : 'Dibuat dari baja mutu tinggi G550 yang ringan namun memiliki ketahanan lendut luar biasa, tidak rapuh dan tahan beban gantung plafon.',
      image: '/assets/struktural/showcase-furing-profil.png',
      imageAlt: 'Furing System Zinium G550 Profil Embos',
      layout: 'image-left'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Corrosion & Termite Proof' : 'Tahan Korosi & Rayap',
      title: isEn.value ? 'Sturdy L-Bracket' : 'Braket L yang kokoh',
      description: isEn.value
        ? 'Zinium protective coating guarantees rust-free framing and 100% immunity to termite damage for the building lifetime.'
        : 'Lapisan pelindung Zinium menjamin rangka bebas karat dan 100% bebas dari risiko keropos akibat serangan rayap tanah seumur bangunan.',
      image: '/assets/struktural/showcase-furing-bracket.png',
      imageAlt: 'Furing Bracket Penggantung Zinium'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching specification image
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Furring Size' : 'Ukuran Furing', value: '33x15 | 35x15 mm' },
    { label: isEn.value ? 'Furring Thickness' : 'Ketebalan Furing', value: '0.35 - 0.55 mm' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium G550' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom / 4 m' : 'Custom / 4 m' },
  ])

  // Compact 4-Row Specifications
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Furring Size' : 'Ukuran Furing', value: '(33 x 15) mm | (35 x 15) mm' },
    { label: isEn.value ? 'Furring Thickness' : 'Ketebalan Furing', value: '0.35 - 0.55 mm' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium® G550' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom / 4 Meter' : 'Custom / 4 Meter' }
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Furring Size' : 'Ukuran Furing', value: '(33 x 15) mm | (35 x 15) mm' },
    { label: isEn.value ? 'Furring Thickness' : 'Ketebalan Furing', value: '0.35 - 0.55 mm' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium® G550' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom / 4 Meter' : 'Custom / 4 Meter' }
  ])

  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Furring Size' : 'Ukuran Furing',
      value: '(33 x 15) mm & (35 x 15) mm'
    },
    {
      label: isEn.value ? 'Furring Thickness' : 'Ketebalan Furing',
      value: '0.35 - 0.55 mm'
    },
    {
      label: isEn.value ? 'Material' : 'Bahan',
      value: 'Zinium® G550',
      sublabel: isEn.value ? 'Minimum yield strength 5500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm²'
    },
    {
      label: isEn.value ? 'Suspension System Components' : 'Komponen Sistem Furing',
      entries: [
        {
          value: isEn.value ? 'Furring: (33 x 15) mm & (35 x 15) mm (Thickness: 0.35 - 0.55 mm)' : 'Furing: (33 x 15) mm & (35 x 15) mm (Ketebalan: 0.35 - 0.55 mm)'
        },
        {
          value: isEn.value ? 'Hanger: (31 x 35) mm (Thickness: 0.50 - 0.75 mm)' : 'Hanger: (31 x 35) mm (Ketebalan: 0.50 - 0.75 mm)'
        },
        {
          value: isEn.value ? 'L Bracket: (30 x 30 x 46) mm (Thickness: 0.75 mm)' : 'Braket L: (30 x 30 x 46) mm (Ketebalan: 0.75 mm)'
        },
        {
          value: isEn.value ? 'Tie Rod: M4 + Nut' : 'Tie Rod M4 + Mur'
        },
        {
          value: isEn.value ? 'Wall Angle: (20 x 20) mm (Thickness: 0.35 - 0.50 mm)' : 'Wall Angle: (20 x 20) mm (Ketebalan: 0.35 - 0.50 mm)'
        },
        {
          value: isEn.value ? 'Shadow Line: (10 x 10) mm (Thickness: 0.35 - 0.50 mm)' : 'Shadow Line: (10 x 10) mm (Ketebalan: 0.35 - 0.50 mm)'
        }
      ]
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan Pelindung',
      value: 'Zinc – Aluminium'
    }
  ])

  // 8 pure-code Features matching Gambar 2
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Custom Length' : 'Panjang sesuai pesanan',
      description: isEn.value
        ? 'Custom furring channel lengths tailored specifically to site span requirements.'
        : 'Panjang pesanan untuk furing bisa custom (sesuai kebutuhan dilapangan)',
      iconName: 'width 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Cost & Time Efficiency' : 'Efisiensi biaya dan waktu',
      description: isEn.value
        ? 'Metal ceiling furring significantly reduces construction costs and installation timeline.'
        : 'Furing plafon metal dapat mengurangi biaya dan waktu pembangunan.',
      iconName: 'money 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Design Flexibility' : 'Fleksibilitas desain',
      description: isEn.value
        ? 'Metal furring can be disassembled and repositioned easily using knock-down suspension clips.'
        : 'Furing plafon metal dapat dibongkar pasang dengan sistem knock down.',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Easy Installation' : 'Pemasangan mudah',
      description: isEn.value
        ? 'Features a simple and efficient interlocking installation system.'
        : 'Furing plafon metal memiliki sistem pemasangan yang sederhana dan efisien.',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Lightweight yet Strong' : 'Ringan namun kuat',
      description: isEn.value
        ? 'Delivers optimal rigidity and structural stiffness needed to support ceiling loads.'
        : 'Furing plafon metal memiliki kekuatan dan kekakuan yang dibutuhkan untuk menopang beban berat.',
      iconName: 'fabric 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Anti-Termite' : 'Anti Rayap',
      description: isEn.value
        ? '100% invulnerable to termite destruction and decay.'
        : 'Furing plafon metal tidak rentan terhadap serangan rayap.',
      iconName: 'bug_690870 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Manufactured from corrosion-resistant Zinium metal alloy.'
        : 'Furing plafon metal terbuat dari galvalume metal yang tahan terhadap korosi dan karat.',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list matching modular specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Furing (33×15) mm (0.35 – 0.55 mm)' : 'Furing (33×15) mm Standar (0.35 – 0.55 mm)',
      code: 'FUR-3315',
      lebarEfektif: '33 mm (Lebar Sisi)',
      tinggiGelombang: '15 mm (Tinggi Sayap)',
      aplikasi: isEn.value
        ? 'Length 4.00 M / Custom — Suspended ceiling framing for residential homes, housing complexes, and bedrooms.'
        : 'Panjang 4.00 M / Custom — Rangka plafon gantung rumah tinggal, perumahan, dan kamar tidur.'
    },
    {
      name: isEn.value ? 'Furing (35×15) mm (0.35 – 0.55 mm)' : 'Furing (35×15) mm Medium (0.35 – 0.55 mm)',
      code: 'FUR-3515',
      lebarEfektif: '35 mm (Lebar Sisi)',
      tinggiGelombang: '15 mm (Tinggi Sayap)',
      aplikasi: isEn.value
        ? 'Length 4.00 M / Custom — Rigid profile for commercial areas, shophouses, office buildings, and corridors.'
        : 'Panjang 4.00 M / Custom — Profil kaku untuk area komersial, ruko, gedung kantor, dan koridor luas.'
    },
    {
      name: isEn.value ? 'Modular Hanger (31×35) mm (0.50 – 0.75 mm)' : 'Hanger Plafon Modular (31×35) mm (0.50 – 0.75 mm)',
      code: 'HANGER-3135',
      lebarEfektif: '31 mm (Lebar Klip)',
      tinggiGelombang: '35 mm (Tinggi Klip)',
      aplikasi: isEn.value
        ? 'High-precision suspension clip connecting furring channels to threaded Tie Rod M4 hangers.'
        : 'Klip suspensi presisi tinggi untuk mengaitkan batang furing ke batang kawat drat Tie Rod M4.'
    },
    {
      name: isEn.value ? 'L-Bracket (30×30×46) mm (0.75 mm)' : 'Braket L (30×30×46) mm (0.75 mm)',
      code: 'BRAKET-L-3046',
      lebarEfektif: '30 × 30 mm',
      tinggiGelombang: '46 mm',
      aplikasi: isEn.value
        ? 'Structural L-bracket anchoring suspension rods securely to upper concrete slabs or steel roof frames.'
        : 'Braket siku L penambat batang suspensi ke dak beton atas atau rangka atap.'
    }
  ])

  // Compatible accessories matching Furing System diagram
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'KENCANA Ceiling Hanger (31×35) mm' : 'Hanger Plafon KENCANA (31×35) mm',
      subtitle: isEn.value ? 'Precision Snap-On Suspension Clip' : 'Klip Suspensi Modular Snap-On Presisi',
      image: '/assets/struktural/card-clean-furing.png',
      badge: 'Klip Suspensi',
      description: isEn.value
        ? 'High-precision steel clip gripping furring channels securely to suspension rods anchored in concrete.'
        : 'Klip penjepit baja berpresisi tinggi untuk mengaitkan batang furing ke batang Tie Rod M4 penggantung dak beton.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '(31 × 35) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.50 – 0.75 mm' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'KENCANA L-Bracket (30×30×46) mm' : 'Braket L KENCANA (30×30×46) mm',
      subtitle: isEn.value ? 'Concrete Slab Anchor Bracket' : 'Braket Penambat Gantungan Dak Beton',
      image: '/assets/struktural/showcase-furing-bracket.png',
      badge: 'Braket L',
      description: isEn.value
        ? 'Heavy-duty galvanized L-bracket anchoring Tie Rod suspension assemblies to upper concrete slabs.'
        : 'Braket siku L galvanis kokoh untuk menambat batang Tie Rod ke dak beton lantai atas dengan kaku.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '(30 × 30 × 46) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.75 mm' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'Tie Rod M4 + Nut' : 'Tie Rod M4 + Mur',
      subtitle: isEn.value ? 'Suspension Threaded Rod & Leveling Nut' : 'Batang Suspensi Gantung Drat & Mur Pengatur Level',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Batang Gantung',
      description: isEn.value
        ? 'Full-thread M4 rod paired with hex lock nuts for precise height adjustment of suspended furring.'
        : 'Batang baja berulir penuh M4 lengkap dengan mur pengunci level untuk penyetelan ketinggian plafon secara presisi.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: 'Tie Rod M4 + Mur' },
        { label: isEn.value ? 'Thread' : 'Ulir', value: 'Full Thread Drat M4' },
        { label: isEn.value ? 'Finishing' : 'Finishing', value: 'Zinc Plated Galvanis' }
      ]
    },
    {
      name: isEn.value ? 'Wall Angle KENCANA (20×20) mm' : 'Wall Angle KENCANA (20×20) mm',
      subtitle: isEn.value ? 'Ceiling Wall Perimeter Support Angle' : 'Siku Penumpu Perimeter Dinding',
      image: '/assets/struktural/card-clean-wall-angle.png',
      badge: 'Perimeter Siku',
      description: isEn.value
        ? 'L-profile providing perimeter boundary seating for furring framing along masonry/drywall walls.'
        : 'Profil siku L untuk dudukan tepi keliling rangka furing pada pertemuan batas dinding ruangan.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '(20 × 20) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 – 0.50 mm' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'Shadow Line KENCANA (10×10) mm' : 'Shadow Line KENCANA (10×10) mm',
      subtitle: isEn.value ? 'Modern Minimalist Ceiling Shadow Gap Profile' : 'Profil Tali Air Plafon Minimalis Modern',
      image: '/assets/struktural/card-clean-shadow-line.png',
      badge: 'Arsitektural',
      description: isEn.value
        ? 'Z-profile creating crisp architectural shadow reveals along perimeter ceiling walls.'
        : 'Profil Z untuk menciptakan celah bayangan tali air (shadow gap) rapi pada batas plafon dan dinding.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '(10 × 10) mm' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 – 0.50 mm' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    }
  ])

  // 5 Installation Steps
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Determine ceiling elevation lines along room walls using a laser level, and mark suspension anchor points on the concrete slab at 80-100 cm intervals.',
    'Install dynabolt or Ramset anchors into the concrete slab alongside L-Brackets, then suspend threaded Tie Rod M4 rods vertically down to planned ceiling height.',
    'Attach KENCANA Ceiling Hangers onto the lower end of the Tie Rods and lock firmly with dual M4 nuts to ensure a rigid and level suspension assembly.',
    'Snap KENCANA Furring channels into the grip slots of the Ceiling Hangers at standard 60 cm intervals (or 40 cm for double plasterboard loading).',
    'Install plasterboard sheets perpendicularly across the furring channels using drywall screws with 20-30 cm spacing.'
  ] : [
    'Tentukan ketinggian elevasi plafon pada sekeliling dinding ruangan dengan laser level, serta tandai titik gantung suspensi pada dak beton dengan jarak 80-100 cm.',
    'Pasang angkur ramset / dynabolt pada dak beton bersama Braket L, lalu gantungkan batang drat Tie Rod M4 vertikal ke bawah sesuai tinggi rencana plafon.',
    'Pasang Hanger Plafon KENCANA pada ujung batang Tie Rod dan kunci posisinya menggunakan mur M4 ganda untuk memastikan gantungan stabil dan kaku.',
    'Kaitkan batang Furing KENCANA ke dalam jepitan Hanger Plafon dengan jarak interval antar furing standar 60 cm (atau 40 cm untuk beban gipsum dobel).',
    'Pasang lembaran papan gypsum atau panel plafon melintang terhadap arah furing menggunakan drywall screw dengan jarak antar sekrup 20-30 cm.'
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
