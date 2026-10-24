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

export const useEcodeckProduct = () => {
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
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.60 - 1.00 mm' },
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
      badge: isEn.value ? 'Connector Ribs' : 'Sirip Connector',
      title: isEn.value
        ? 'Embossed Stiffener Ribs Lock Concrete Slabs More Rigidly'
        : 'Emboss Sirip Pengaku Mengunci Adukan Beton Cor Lebih Rigid',
      description: isEn.value
        ? 'Raised rib emboss patterns along Ecodeck corrugations provide extraordinary mechanical grip between the steel plate and concrete slab, preventing slippage or deflection from dynamic loads.'
        : 'Motif sirip timbul di sepanjang rusuk gelombang Ecodeck memberikan daya lekat (grip) mekanis yang luar biasa kuat antara plat baja dan beton padat, mencegah terjadinya slip atau lendutan akibat getaran dinamis.',
      image: '/assets/struktural/showcase-ecodeck-sirip-pengaku.png',
      imageAlt: isEn.value ? 'Embossed Stiffener Ribs Ecodeck 1000 Kencana' : 'Emboss Sirip Pengaku Ecodeck 1000 Kencana'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Saves Concrete Volume' : 'Hemat Volume Beton',
      title: isEn.value
        ? 'Saves Concrete ±0.0235 m³/m² & Eliminates Complex Wooden Props'
        : 'Hemat Cor Beton ±0.0235 m³/m² & Tanpa Perancah Kayu Rumit',
      description: isEn.value
        ? 'Ecodeck valley geometry is engineered to reduce wasted wet concrete volume without compromising structural load capacity. Laying directly on beams eliminates dense timber propping.'
        : 'Bentuk lembah gelombang Ecodeck dirancang khusus untuk mengurangi volume semen cor yang terbuang tanpa mengurangi kekuatan kapasitas beban lantai. Pemasangan langsung di atas balok meniadakan kebutuhan tiang bekisting kayu yang banyak.',
      image: '/assets/struktural/showcase-ecodeck-plat-zinium.png',
      imageAlt: isEn.value ? 'Ecodeck 1000 Kencana Profile Sheet' : 'Profil Lembar Ecodeck 1000 Kencana'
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
      image: '/assets/struktural/showcase-ecodeck-sambungan-overlap.png',
      imageAlt: isEn.value ? 'Interlocking Overlap Joint Ecodeck 1000 Kencana' : 'Sambungan Overlap Interlocking Ecodeck 1000 Kencana'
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
      name: isEn.value ? 'Ecodeck 1000 Thickness 0.65 - 0.75 mm' : 'Ecodeck 1000 Tebal 0.65 - 0.75 mm',
      code: 'ECODECK-1000-STD',
      lebarEfektif: isEn.value ? '1000 mm (1.00 Meter)' : '1000 mm (1.00 Meter)',
      tinggiGelombang: isEn.value ? '45 mm (Connector Ribs)' : '45 mm (Sirip Connector)',
      aplikasi: isEn.value
        ? 'Custom Length — Residential 2nd floor, 3-story shophouses, and concrete-saving commercial mezzanines.'
        : 'Panjang Custom — Lantai 2 rumah tinggal, ruko 3 lantai, dan mezanin komersial hemat cor beton.'
    },
    {
      name: isEn.value ? 'Ecodeck 1000 Heavy Duty 1.00 mm' : 'Ecodeck 1000 Heavy Duty 1.00 mm',
      code: 'ECODECK-1000-HD',
      lebarEfektif: isEn.value ? '1000 mm (1.00 Meter)' : '1000 mm (1.00 Meter)',
      tinggiGelombang: isEn.value ? '45 mm (Connector Ribs)' : '45 mm (Sirip Connector)',
      aplikasi: isEn.value
        ? 'Custom Length — High-rise buildings, heavy industrial factory floors, and forklift moving load areas.'
        : 'Panjang Custom — Gedung bertingkat tinggi, lantai pabrik industri berat, dan area beban bergerak forklift.'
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
    'Ensure supporting beams (steel WF beams or reinforced concrete beams) are level and ready to bear concrete pouring loads.',
    'Lay KENCANA Ecodeck 1000 sheets perpendicular across the supporting beams.',
    'Fasten sheet joints to supporting beams using powder-actuated fasteners (Ramset), stud bolts, or puddle welds.',
    'Install End Stop plates at sheet ends to prevent wet concrete slurry overflow during casting.',
    'Place Wire Mesh U-50 reinforcement on concrete spacers (tahu beton) before pouring and leveling wet concrete.'
  ] : [
    'Pastikan balok pemikul (balok baja WF atau balok beton) telah terpasang sejajar dan siap menahan beban kerja cor.',
    'Hamparkan lembaran Ecodeck 1000 KENCANA tegak lurus terhadap arah bentang balok tumpuan.',
    'Kunci sambungan tumpuan lembaran ke balok tumpuan menggunakan paku ramset, stud bolt, atau las cantum.',
    'Pasang End Stop pada tepi ujung lembaran untuk mencegah tumpahan spesi beton cair saat pengecoran.',
    'Gelar jaring Wire Mesh U-50 dengan ganjal tahu beton (concrete spacer) sebelum beton cor dituangkan dan diratakan.'
  ])

  const productData = computed(() => ({
    title: 'Ecodeck 1000',
    category: 'Ecodeck',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Structural Decking' : 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/decking-hero-bg.png',
    introBadge: isEn.value
      ? 'COMPOSITE FLOORDECK WITH STIFFENER RIBS & CONCRETE SAVINGS'
      : 'FLOORDECK KOMPOSIT SIRIP PENGAKU & HEMAT COR BETON',
    introHeading: 'Ecodeck 1000 KENCANA',
    introDescription: isEn.value
      ? 'KENCANA Ecodeck features embossed stiffener ribs functioning as mechanical shear connectors that provide substantially stronger concrete bond strength than other products once cured. This prevents concrete slippage or vibration while significantly reducing required wet concrete pouring volume.'
      : 'Ecodeck KENCANA memiliki motif sirip pengaku sebagai connector yang dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah dicor. Produk ini dapat mencegah adanya getaran atau pergeseran beton, serta menghemat penggunaan adukan cor beton secara signifikan.',
    sideImage: '/assets/struktural/prod-decking-ecodeck-raw.png',
    technicalBannerBg: '/assets/struktural/tech-banner-ecodeck.png',
    technicalBannerText: isEn.value
      ? 'Specially engineered with an effective 1000 mm coverage width, making this composite decking fast and easy to install.'
      : 'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang',
    technicalDrawingImage: '/assets/struktural/spek-ecodeck-teknis.png',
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
