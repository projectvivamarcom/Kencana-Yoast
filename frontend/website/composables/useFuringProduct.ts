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

  const colorSwatches = computed<ColorSwatchItem[]>(() => [
    {
      id: 'netral-zinium',
      name: isEn.value ? 'Neutral' : 'Netral',
      description: isEn.value ? 'Natural Zinium Neutral Finish KENCANA' : 'Warna Netral Alami Zinium KENCANA',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
      maskImage: '/assets/struktural/swatch-netral.png'
    }
  ])

  const productData = computed(() => ({
    title: 'Furing System',
    category: 'Furing System',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Ceiling Frame' : 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/hero-furing.webp',
    horizontalProductImage: '/assets/struktural/card-clean-furing.png',
    model3dUrl: '/assets/struktural/Furing-35x15-1.glb',
    introBadge: isEn.value ? 'Modular Ceiling Frame' : 'Rangka Plafon Modular',
    introHeading: isEn.value
      ? 'KENCANA Furing System Precision Modular Suspension Ceiling Frame'
      : 'Furing System KENCANA Rangka Plafon Modular Suspensi Presisi',
    introDescription: isEn.value
      ? 'Metal framework for ceiling systems designed to be sturdy and durable, helping support the ceiling structure for superior stability.'
      : 'Rangka logam untuk sistem plafon yang dirancang kokoh dan tahan lama, membantu menopang struktur plafon agar lebih stabil.',
    technicalDrawingImage: '',
    technicalBannerBg: '/assets/struktural/banner-furing-tech.webp',
    technicalBannerText: isEn.value
      ? 'KENCANA ceiling furring frame system with modular hanger components and Zinium G550 furring profiles, delivering suspended ceiling structures that are sturdy, straight, and corrosion-resistant.'
      : 'Sistem rangka plafon furing KENCANA dengan komponen hanger modular dan batang furing Zinium G550, menghadirkan struktur gantung plafon yang kokoh, lurus, dan tahan karat.',
    installationVideoUrl: 'https://youtu.be/0yAiYbOEU84?si=YWsGeqw7ahtbBmjO'
  }))

  // 3 HTML Anatomy cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Modular System' : 'Sistem Modular',
      title: isEn.value ? 'Strong clamping hanger' : 'Hanger pengikat kuat',
      description: isEn.value
        ? 'The furring system is secured with ceiling hangers and threaded T-Rods, facilitating accurate suspended ceiling flatness leveling.'
        : 'Sistem furing dikunci dengan hanger plafon dan batang T-Rod berulir, mempermudah leveling kerataan bidang plafon gantung secara akurat.',
      image: '/assets/struktural/showcase-furing-suspensi-klip.webp',
      imageAlt: isEn.value ? 'Kencana Modular Clip Furring System' : 'Furing System Kencana Modular Klip',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Structural Strength' : 'Kekuatan Struktural',
      title: isEn.value ? 'Precision furring' : 'Furing presisi',
      description: isEn.value
        ? 'Manufactured from lightweight high-grade G550 steel with extraordinary deflection resistance, ductile, and supports ceiling hanging loads.'
        : 'Dibuat dari baja mutu tinggi G550 yang ringan namun memiliki ketahanan lendut luar biasa, tidak rapuh dan tahan beban gantung plafon.',
      image: '/assets/struktural/showcase-furing-profil.webp',
      imageAlt: isEn.value ? 'Furing System Zinium G550 Embossed Profile' : 'Furing System Zinium G550 Profil Embos',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Corrosion & Termite Resistant' : 'Tahan Korosi & Rayap',
      title: isEn.value ? 'Sturdy L bracket' : 'Braket L yang kokoh',
      description: isEn.value
        ? 'Zinium protective coating guarantees rust-free framework and 100% protection from subterranean termite decay throughout building lifetime.'
        : 'Lapisan pelindung Zinium menjamin rangka bebas karat dan 100% bebas dari risiko keropos akibat serangan rayap tanah seumur bangunan.',
      image: '/assets/struktural/showcase-furing-bracket.webp',
      imageAlt: isEn.value ? 'Furing Bracket Zinium Hanger' : 'Furing Bracket Penggantung Zinium',
      fit: 'cover'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Furring Profile Height' : 'Tinggi Profil Furing', value: '33 | 35 mm' },
    { label: isEn.value ? 'Flange Height' : 'Tinggi Sayap', value: '15 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.60 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom' : 'Custom' }
  ])

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Furring Profile Height' : 'Tinggi Profil Furing', value: '33 | 35 mm' },
    { label: isEn.value ? 'Furring Lip Width' : 'Lebar Bibir Furing', value: '8.5 | 9.6 mm' },
    { label: isEn.value ? 'Flange Height' : 'Tinggi Sayap', value: '15 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.60 mm' }
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Furring Profile Height' : 'Tinggi Profil Furing', value: '33 | 35 mm' },
    { label: isEn.value ? 'Furring Lip Width' : 'Lebar Bibir Furing', value: '8.5 | 9.6 mm' },
    { label: isEn.value ? 'Flange Height' : 'Tinggi Sayap', value: '15 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.60 mm' }
  ])

  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material' : 'Material',
      value: 'Zinium® G550',
      sublabel: isEn.value ? 'Minimum yield strength 5500 kg/cm2' : 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: isEn.value ? 'SNI Standard' : 'SNI Material',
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
      title: isEn.value ? 'Custom Length Available' : 'Panjang sesuai pesanan',
      description: isEn.value
        ? 'Order lengths for furring can be customized according to site requirements.'
        : 'Panjang pesanan untuk furing bisa custom (sesuai kebutuhan dilapangan)',
      iconName: 'width 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Cost & Time Efficient' : 'Efisiensi biaya dan waktu',
      description: isEn.value
        ? 'Metal ceiling furring reduces construction time and costs.'
        : 'Furing plafon metal dapat mengurangi biaya dan waktu pembangunan.',
      iconName: 'money 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Design Flexibility' : 'Fleksibilitas desain',
      description: isEn.value
        ? 'Metal ceiling furring can be disassembled and reassembled with knock-down system.'
        : 'Furing plafon metal dapat dibongkar pasang dengan sistem knock down.',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Easy Installation' : 'Pemasangan mudah',
      description: isEn.value
        ? 'Metal ceiling furring offers a simple and efficient installation process.'
        : 'Furing plafon metal memiliki sistem pemasangan yang sederhana dan efisien.',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Lightweight yet Strong' : 'Ringan namun kuat',
      description: isEn.value
        ? 'Metal ceiling furring has the necessary strength and rigidity to support heavy loads.'
        : 'Furing plafon metal memiliki kekuatan dan kekakuan yang dibutuhkan untuk menopang beban berat.',
      iconName: 'fabric 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Termite Resistant' : 'Anti Rayap',
      description: isEn.value
        ? 'Metal ceiling furring is completely immune to termite infestation.'
        : 'Furing plafon metal tidak rentan terhadap serangan rayap.',
      iconName: 'bug_690870 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Metal ceiling furring is made of galvalume metal that is resistant to corrosion and rust.'
        : 'Furing plafon metal terbuat dari galvalume metal yang tahan terhadap korosi dan karat.',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list matching modular specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Furring 33×15 Standard (0.35 mm)' : 'Furing 33×15 Standar (0.35 mm)',
      code: 'FUR-3315-STD',
      lebarEfektif: isEn.value ? '33 mm (Side Width)' : '33 mm (Lebar Sisi)',
      tinggiGelombang: isEn.value ? '15 mm (Profile Height)' : '15 mm (Tinggi Profil)',
      aplikasi: isEn.value
        ? 'Length 4.00 M — Suspended ceiling framework for residential homes, housing complexes, and bedrooms.'
        : 'Panjang 4.00 M — Rangka plafon gantung rumah tinggal, perumahan, dan kamar tidur.'
    },
    {
      name: isEn.value ? 'Furring 35×15 Medium (0.40 – 0.45 mm)' : 'Furing 35×15 Medium (0.40 – 0.45 mm)',
      code: 'FUR-3515-MED',
      lebarEfektif: isEn.value ? '35 mm (Side Width)' : '35 mm (Lebar Sisi)',
      tinggiGelombang: isEn.value ? '15 mm (Profile Height)' : '15 mm (Tinggi Profil)',
      aplikasi: isEn.value
        ? 'Length 4.00 M — Rigid profile for commercial areas, shophouses, office buildings, and wide corridors.'
        : 'Panjang 4.00 M — Profil kaku untuk area komersial, ruko, gedung kantor, dan koridor luas.'
    },
    {
      name: isEn.value ? 'Modular Ceiling Hanger 31×35 (0.50 – 0.75 mm)' : 'Hanger Plafon Modular 31×35 (0.50 – 0.75 mm)',
      code: 'HANGER-3135',
      lebarEfektif: isEn.value ? '31 mm (Clip Width)' : '31 mm (Lebar Klip)',
      tinggiGelombang: isEn.value ? '35 mm (Clip Height)' : '35 mm (Tinggi Klip)',
      aplikasi: isEn.value
        ? 'High precision suspension clip to connect furring bars to threaded T-Rod M4 wire rods.'
        : 'Klip suspensi presisi tinggi untuk mengaitkan batang furing ke batang kawat drat T-Rod M4.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'KENCANA Ceiling Hanger 31×35' : 'Hanger Plafon KENCANA 31×35',
      subtitle: isEn.value ? 'Precision Snap-On Modular Suspension Clip' : 'Klip Suspensi Modular Snap-On Presisi',
      image: '/assets/struktural/card-clean-furing.png',
      badge: isEn.value ? 'Suspension Clip' : 'Klip Suspensi',
      description: isEn.value
        ? 'High precision steel clamp clip to hook furring bars to concrete slab hanging T-Rods.'
        : 'Klip penjepit baja berpresisi tinggi untuk mengaitkan batang furing ke batang drat T-Rod penggantung dak beton.',
      specs: [
        { label: isEn.value ? 'Dimension' : 'Dimensi', value: '31 × 35 mm' },
        { label: isEn.value ? 'Thickness' : 'Tebal', value: '0.50 – 0.75 mm' },
        { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'M4 Threaded T-Rod Bar' : 'Batang Drat T-Rod M4 Berulir',
      subtitle: isEn.value ? 'Concrete Slab Suspension Hanging Rod' : 'Batang Suspensi Gantung Dak Beton',
      badge: isEn.value ? 'Hanging Rod' : 'Batang Gantung',
      description: isEn.value
        ? 'Fully threaded steel rod connecting concrete slabs or steel structures to ceiling hangers with accurate level adjustment.'
        : 'Batang baja berulir penuh untuk menghubungkan dak beton atau baja ke hanger plafon dengan pengaturan level akurat.',
      specs: [
        { label: isEn.value ? 'Diameter' : 'Diameter', value: 'M4 (4 mm)' },
        { label: isEn.value ? 'Thread' : 'Ulir', value: isEn.value ? 'Full Thread' : 'Full Thread Drat' },
        { label: isEn.value ? 'Finishing' : 'Finishing', value: isEn.value ? 'Zinc Plated Galvanized' : 'Zinc Plated Galvanis' }
      ]
    },
    {
      name: isEn.value ? 'M4 Nut & Level Lock Ring' : 'Mur M4 & Ring Pengunci Level',
      subtitle: isEn.value ? 'Height Adjuster & Suspension Lock' : 'Pengatur Ketinggian & Pengunci Suspensi',
      badge: isEn.value ? 'Nut Fastener' : 'Fastener Mur',
      description: isEn.value
        ? 'Hexagonal nuts and retaining washers to calibrate height and lock level flatness of suspended ceiling framework.'
        : 'Mur heksagonal dan washer penahan untuk menyetel ketinggian dan mengunci level kerataan rangka plafon gantung.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: 'Hex Nut M4' },
        { label: isEn.value ? 'Material' : 'Material', value: isEn.value ? 'Compression-Resistant Galvanized Steel' : 'Baja Galvanis Tahan Tekan' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Height Leveling' : 'Leveling Ketinggian' }
      ]
    },
    {
      name: 'Wall Angle / Flashing 20×20',
      subtitle: isEn.value ? 'Wall Perimeter Support Angle' : 'Siku Penumpu Perimeter Dinding',
      badge: isEn.value ? 'Perimeter Angle' : 'Perimeter Siku',
      description: isEn.value
        ? 'L-shaped profile for perimeter support of the furring framework at room wall junctions.'
        : 'Profil siku L untuk dudukan tepi keliling rangka furing pada pertemuan batas dinding ruangan.',
      specs: [
        { label: isEn.value ? 'Dimension' : 'Dimensi', value: '20 × 20 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3.00 Meters' : '3.00 Meter' },
        { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinium G550' }
      ]
    }
  ])

  // 5 Installation Steps
  const installationSteps = computed<string[]>(() =>
    isEn.value
      ? [
          'Determine ceiling elevation height along room perimeter walls using a laser level, and mark concrete ceiling suspension points at 80-100 cm intervals.',
          'Install drop-in anchors / dynabolts on the concrete slab, then hang vertical threaded M4 T-Rods downward according to target ceiling height.',
          'Attach KENCANA Ceiling Hangers at the tip of the T-Rods and lock their positions using double M4 nuts to ensure a rigid and stable suspension.',
          'Snap KENCANA Furring bars into the Ceiling Hanger clamps at standard 60 cm intervals (or 40 cm for double drywall loads).',
          'Attach gypsum plasterboards or ceiling panels perpendicular to furring direction using drywall screws spaced 20-30 cm apart.'
        ]
      : [
          'Tentukan ketinggian elevasi plafon pada sekeliling dinding ruangan dengan laser level, serta tandai titik gantung suspensi pada dak beton dengan jarak 80-100 cm.',
          'Pasang angkur ramset / dynabolt pada dak beton, lalu gantungkan batang drat T-Rod M4 vertikal ke bawah sesuai tinggi rencana plafon.',
          'Pasang Hanger Plafon KENCANA pada ujung batang T-Rod dan kunci posisinya menggunakan mur M4 ganda untuk memastikan gantungan stabil dan kaku.',
          'Kaitkan batang Furing KENCANA ke dalam jepitan Hanger Plafon dengan jarak interval antar furing standar 60 cm (atau 40 cm untuk beban gipsum dobel).',
          'Pasang lembaran papan gypsum atau panel plafon melintang terhadap arah furing menggunakan drywall screw dengan jarak antar sekrup 20-30 cm.'
        ]
  )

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
