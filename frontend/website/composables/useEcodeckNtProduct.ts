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

export const useEcodeckNtProduct = () => {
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
    { id: 'Tipe', label: isEn.value ? 'Types & Specifications' : 'Tipe & Spesifikasi' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'ProdukTerkait', label: isEn.value ? 'Related Products' : 'Produk Terkait' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = []

  // Key metrics 4-column bar
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '1000 mm' },
    { label: isEn.value ? 'Height' : 'Tinggi', value: '45 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom' : 'Custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.75 - 1.00 mm' },
  ])

  // Parameter specifications table
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    { label: 'Material', value: 'Zinium® G550' },
    { label: 'SNI Material', value: '4096:2017' }
  ])

  // Showcase Cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: 'Rigid Technology',
      title: isEn.value
        ? 'Rigid Modern Technology Replacing Timber Formwork'
        : 'Teknologi Terkini Lebih Rigid Menggantikan Bekisting Kayu',
      description: isEn.value
        ? 'Ecodeck NT is engineered with an innovative, more rigid profile corrugation, capable of supporting wet mortar loads and worker traffic during pouring without dense timber scaffolding.'
        : 'Ecodeck NT dirancang dengan geometri profil gelombang baru yang lebih kaku (rigid), mampu menahan beban adukan semen basah dan aktivitas pekerja saat pengecoran tanpa memerlukan tiang penopang scaffolding kayu yang rapat.',
      image: '/assets/struktural/showcase-ecodeck-nt-rigid.png',
      imageAlt: isEn.value ? 'Rigid Technology Ecodeck NT Kencana' : 'Teknologi Rigid Ecodeck NT Kencana'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Fast Installation' : 'Instalasi Cepat',
      title: isEn.value
        ? 'Fast Installation Accelerating Multi-Story Projects'
        : 'Pemasangan Praktis Mempercepat Proyek Lantai Bertingkat',
      description: isEn.value
        ? 'Tight interlocking joint seams lock sheets together, preventing cement slurry leakage (bleeding) and producing a neat, smooth, and solid floor slab bottom surface.'
        : 'Sistem interlocking antar sambungan lembaran saling mengunci rapat, mencegah kebocoran air semen (bleeding) dan menghasilkan permukaan bawah plat dak lantai beton yang rapi, mulus, dan kokoh.',
      image: '/assets/struktural/showcase-ecodeck-nt-praktis.png',
      imageAlt: isEn.value ? 'Fast Installation Ecodeck NT Floordeck Kencana' : 'Pemasangan Praktis Ecodeck NT Floordeck Kencana'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Precision Interlocking' : 'Interlocking Presisi',
      title: isEn.value
        ? 'Tight Overlap Seams Prevent Concrete Slurry Leakage'
        : 'Sambungan Overlap Rapat Mencegah Kebocoran Air Semen',
      description: isEn.value
        ? 'Precision geometry ensures gap-free sheet interlocks so wet concrete slurry does not seep or drip downwards during pouring.'
        : 'Profil geometri presisi memastikan penguncian antar lembaran tanpa celah sehingga adukan beton tidak merembes ke bawah.',
      image: '/assets/struktural/showcase-ecodeck-nt-sambungan-overlap.png',
      imageAlt: isEn.value ? 'Overlap Joint Ecodeck NT Kencana' : 'Sambungan Overlap Ecodeck NT Kencana'
    }
  ])

  // Features list
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Embossed stiffener ribs as mechanical connectors' : 'Motif sirip pengaku sebagai connector',
      description: isEn.value
        ? 'Provides significantly stronger grip on concrete once cured than alternative products. Prevents concrete vibration or shifting.'
        : 'Dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah di cor. Dapat mencegah adanya getaran atau pergeseran beton',
      iconName: 'right 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Prevents wet concrete slurry leakage' : 'Menahan luberan air beton cor',
      description: isEn.value
        ? 'Delivers neater and more flawless concrete slab results.'
        : 'menghasilkan beton lebih rapi dan sempurna',
      iconName: 'concrete 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Saves concrete volume up to 18.31%' : 'Hemat beton hingga 18.31%',
      description: isEn.value
        ? 'Significantly reduces concrete casting cubic volume.'
        : 'Mengurangi kubikasi cor beton secara signifikan',
      iconName: 'money-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Zero formwork waste & reduced scaffolding' : 'Zero Waste Bekisting dan Irit Perancah',
      description: isEn.value
        ? 'Reduces timber formwork props and scaffolding requirements.'
        : 'Mengurangi kebutuhan kayu bekisting dan tiang perancah',
      iconName: 'house (1) 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Anti-leak seam system during concrete pouring' : 'Sistem sambungan anti rembes ketika pengecoran beton',
      description: isEn.value
        ? 'Prevents cement slurry loss during concrete placement.'
        : 'Mencegah kebocoran pasta semen saat proses pengecoran',
      iconName: 'leaking 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Corrosion resistant with protective zinc coating' : 'Tahan korosi karena dilapisi dengan bahan zinc',
      description: isEn.value
        ? 'Maximum protection from high-quality zinc protective layer.'
        : 'Perlindungan maksimal dari lapisan zinc berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Ecodeck NT Thickness 0.65 - 0.75 mm' : 'Ecodeck NT Tebal 0.65 - 0.75 mm',
      code: 'ECODECK-NT-STD',
      lebarEfektif: isEn.value ? '1000 mm (1.00 Meter)' : '1000 mm (1.00 Meter)',
      tinggiGelombang: isEn.value ? '45 mm (Rigid System)' : '45 mm (Rigid System)',
      aplikasi: isEn.value
        ? 'Custom Length — Most popular for residential 2nd floor, 2-3 story shophouses, and shop mezzanines.'
        : 'Panjang Custom — Paling populer untuk lantai 2 rumah tinggal, ruko 2-3 lantai, dan mezanin toko.'
    },
    {
      name: isEn.value ? 'Ecodeck NT Heavy Duty 1.00 mm' : 'Ecodeck NT Heavy Duty 1.00 mm',
      code: 'ECODECK-NT-HD',
      lebarEfektif: isEn.value ? '1000 mm (1.00 Meter)' : '1000 mm (1.00 Meter)',
      tinggiGelombang: isEn.value ? '45 mm (Rigid System)' : '45 mm (Rigid System)',
      aplikasi: isEn.value
        ? 'Custom Length — Maximum bending rigidity for larger support spans in commercial buildings & showrooms.'
        : 'Panjang Custom — Kekakuan lentur maksimal untuk bentang tumpuan lebih jauh pada bangunan komersial & showroom.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'End Stop Ecodeck',
      subtitle: isEn.value ? 'Floordeck Edge Concrete Closure Plate' : 'Pelat Penutup Tepi Cor Floordeck',
      image: '/assets/struktural/card-clean-endstop.png',
      badge: 'Stop Edge',
      description: isEn.value
        ? 'Floordeck edge closure plate to retain wet concrete mix from spilling and produce neat slab edges.'
        : 'Pelat penutup tepi floordeck untuk menahan adukan cor semen agar tidak tumpah dan menghasilkan sisi cor rapi.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '80x100 s/d 80x200 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Max 4.00 Meters' : 'Maksimum 4.00 Meter' }
      ]
    },
    {
      name: 'Drilling Screw',
      titleColor: 'text-[#C90000]',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: isEn.value ? 'Official Fastener' : 'Fastener Resmi',
      description: isEn.value
        ? "Self Drilling Screw (SDS), also called TEK screw, similar to sheet metal screws but with a drill-point tip that self-drills its pilot hole."
        : "Self Drilling Screw (SDS),juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung 'model mata bor' yang mengebor sendiri lubang pilotnya.",
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '8 x 13 | 12 x 20\n12 x 45 | 12 x 50' }
      ]
    }
  ])

  // Installation steps
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure floor supporting structural beams are level and ready to bear concrete pouring loads.',
    'Lay KENCANA Ecodeck NT sheets parallel across the supporting beams.',
    'Lock sheet overlapping seams with interlocking joints until firmly clicked shut.',
    'Install End Stop plates at floordeck sheet ends to prevent concrete mix from spilling out.',
    'Place wire mesh on 2.5 cm concrete spacers, then pour wet concrete mix evenly.'
  ] : [
    'Pastikan balok struktur pemikul lantai telah rata waterpass dan siap menerima beban kerja cor.',
    'Gelar lembaran Ecodeck NT KENCANA melintang terhadap arah balok tumpuan secara sejajar.',
    'Kunci overlapping antar lembaran dengan sambungan interlocking hingga klik rapat.',
    'Pasang pelat End Stop di bagian ujung lembaran floordeck agar campuran beton tidak meluber ke luar.',
    'Letakkan wire mesh di atas ganjal tahu beton setinggi 2.5 cm, kemudian lakukan penuangan beton cor secara merata.'
  ])

  const productData = computed(() => ({
    title: 'Ecodeck NT',
    category: 'Ecodeck NT',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Structural Decking' : 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/hero-decking-ecodeck_nt.png',
    introBadge: isEn.value
      ? 'Modern Rigid Floordeck System & Permanent Formwork'
      : 'Sistem Floordeck Rigid Modern & Bekisting Permanen',
    introHeading: 'Ecodeck NT KENCANA',
    introDescription: isEn.value
      ? 'KENCANA presents a floordeck system with the latest, more rigid technology, designed to replace traditional timber formwork permanently. Specially engineered with an effective 1000 mm width, making this floor deck easy to install, saving labor time, and delivering dependable structural support.'
      : 'KENCANA menghadirkan sistem floordeck dengan teknologi terbaru yang lebih rigid, dirancang untuk menggantikan fungsi bekisting tradisional secara permanen. Dirancang sedemikian rupa dengan lebar efektif 1000 mm, membuat plat lantai ini mudah dipasang, hemat waktu kerja, dan memiliki kekuatan penopang yang andal.',
    sideImage: '/assets/struktural/prod-decking-ecodeck-nt-raw.png',
    technicalBannerBg: '/assets/struktural/tech-banner-ecodeck_nt.png',
    technicalBannerBgPosition: 'center right',
    technicalBannerText: isEn.value
      ? 'Specially engineered with an effective 1000 mm coverage width, making this decking fast and easy to install.'
      : 'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang',
    technicalDrawingImage: '/assets/struktural/spek-ecodeck-nt.png',
    model3dUrl: '/assets/struktural/Ecodeck-Reborn.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }))

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    keyMetrics,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
