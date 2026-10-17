import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface InsulasiVariant {
  id: string
  name: string
  code?: string
  badge?: string
  subType: string
  subTypeDetail?: string
  spec: string
  specDetail?: string
  size: string
  area: string
  diameter: string
  thicknessWeight: string
  application: string
  image?: string
}

export interface InsulasiFeature {
  title: string
  description: string
  icon: string
}

export interface KeyMetric {
  label: string
  value: string
}

export interface SpecItem {
  label: string
  value: string
  highlight?: boolean
}

export const useInsulasiProduct = () => {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const productInfo = computed(() => ({
    title: 'Bubble Insulation',
    category: isEn.value ? 'SUPPORTING' : 'PENDUKUNG',
    parentCategory: isEn.value ? 'Supporting' : 'Pendukung',
    parentCategoryUrl: '/produk-pendukung',
    subCategory: 'Bubble Insulation',
    subCategoryUrl: '/products?cat=insulasi',
    tagline: isEn.value
      ? 'High-Efficiency Thermal & Acoustic Insulation'
      : 'Insulasi Termal & Akustik Berefisiensi Tinggi',
    description: isEn.value
      ? 'Functions to prevent heat transfer from high-temperature areas to lower-temperature areas, keeping room temperature stable and comfortable all day long. Compared to glass wool which is increasingly phased out, KENCANA Bubble Insulation is a Green-Earth solution that is safer, durable, and environmentally friendly.'
      : 'Berfungsi mencegah perpindahan panas dari area bersuhu tinggi ke area bersuhu lebih rendah, menjaga suhu ruangan tetap stabil dan nyaman sepanjang hari. Dibandingkan dengan Glass Wool yang mulai ditinggalkan, Bubble Insulation KENCANA adalah solusi Green-Earth yang lebih aman, tahan lama, dan ramah lingkungan.',
    whyChooseTitle: isEn.value ? 'Why Choose Bubble Insulation?' : 'Mengapa Memilih Bubble Insulation?',
    whyChooseDescription: isEn.value
      ? 'KENCANA Bubble Insulation is engineered with advanced technology, comprising thousands of sealed air bubbles enclosed between two layers of high-grade reflective foil to effectively block heat transfer. Featuring an R-Value of up to 15.4 and heat reduction capability of 20°C–30°C, it is an optimal choice to enhance cooling efficiency and room comfort.'
      : 'Bubble Insulation KENCANA dirancang dengan teknologi canggih, terdiri dari ribuan kantong udara yang terperangkap di antara dua lapisan reflective foil berkualitas tinggi, sehingga efektif menghalangi perpindahan panas. Dengan R-Value hingga 15.4 dan kemampuan mengurangi suhu hingga 20°C - 30°C, insulasi ini menjadi pilihan ideal untuk meningkatkan efisiensi pendinginan dan kenyamanan ruangan.',
    whyChooseImage: '/assets/pendukung/bubble_insulation_catalog.png',
    heroBgImage: '/assets/pendukung/Group-48096834-1.png',
    horizontalProductImage: '/assets/pendukung/bubble_insulation_catalog.png',
    productImage: '/assets/pendukung/bubble_insulation_catalog.png',
    projectImage: '/assets/pendukung/Group-48096834-1.png',
    diagramImage: '/assets/pendukung/diagram_bubble_insulation_hd.png',
    technicalBannerBg: '/assets/pendukung/Group-48096863-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Boost your building thermal efficiency with KENCANA Bubble Insulation – The smart choice for maximum comfort!'
      : 'Tingkatkan efisiensi termal bangunan Anda dengan Bubble Insulation KENCANA – Pilihan cerdas untuk kenyamanan maksimal!',
    materialName: 'Bubble Insulation',
    materialSub: 'Double-Sided Reflective Foil & Sealed Air Pockets',
    sni: 'Standar Mutu Termal KENCANA®',
    panjangMax: isEn.value ? 'Roll 25 M / 30 M' : 'Roll 25 M / 30 M',
    lapisanPelindung: 'Double Sided Reflective Aluminium Foil'
  }))

  const keyMetrics = computed<KeyMetric[]>(() => [
    { label: isEn.value ? 'Thermal R-Value' : 'Nilai Insulasi R-Value', value: 'Hingga 15.4' },
    { label: isEn.value ? 'Heat Reduction' : 'Penurunan Suhu', value: '20°C - 30°C' },
    { label: isEn.value ? 'Eco Standard' : 'Standar Mutu', value: 'Green-Earth' },
    { label: isEn.value ? 'Thickness Options' : 'Pilihan Ketebalan', value: '4 mm & 10 mm' },
  ])

  const coreSpecs = computed<SpecItem[]>(() => [
    { label: 'KI-01 BM Spec', value: 'MPET + Bubble + MPET' },
    { label: isEn.value ? 'KI-01 BM Size (LxW)' : 'KI-01 BM Size (PxL)', value: '+/- (25 m x 1,2 m) +/- 30 m²' },
    { label: 'KI-01 BM Diameter', value: '+/- 34 cm' },
    { label: isEn.value ? 'KI-01 BM Thk | Wgt' : 'KI-01 BM Thck | Wgt', value: '4 mm | +/- 5 kg (per roll)' },
    { label: 'KI-01 BAC (Glossy/Doff) Spec', value: 'Alu Co. + Bubble + Alu Co.' },
    { label: isEn.value ? 'KI-01 BAC (Glossy/Doff) Size (LxW)' : 'KI-01 BAC (Glossy/Doff) Size (PxL)', value: '+/- (25 m x 1,2 m) +/- 30 m²' },
    { label: 'KI-01 BAC (Glossy/Doff) Diameter', value: '+/- 34 cm' },
    { label: isEn.value ? 'KI-01 BAC (Glossy/Doff) Thk | Wgt' : 'KI-01 BAC (Glossy/Doff) Thck | Wgt', value: '4 mm | +/- 9 kg (per roll)' },
    { label: 'KIA-1000 (Lite) Spec', value: 'AL Foil - Bubble - AL Foil (7 mic)' },
    { label: isEn.value ? 'KIA-1000 (Lite) Size (LxW)' : 'KIA-1000 (Lite) Size (PxL)', value: '+/- (30 m x 1,2 m) +/- 36 m²' },
    { label: 'KIA-1000 (Lite) Diameter', value: '+/- 3,5 cm' },
    { label: isEn.value ? 'KIA-1000 (Lite) Thk | Wgt' : 'KIA-1000 (Lite) Thck | Wgt', value: '10 mm | +/- 350 gsm' },
  ])

  const colorSwatches = computed(() => [
    { id: 'silver-reflective', name: isEn.value ? 'Aluminium Foil Pure Reflective' : 'Aluminium Foil Pure Reflective', color: '#E2E8F0' },
    { id: 'metalizing-glossy', name: isEn.value ? 'MPET Metalizing Glossy' : 'MPET Metalizing Glossy', color: '#94A3B8' }
  ])

  const variants = computed<InsulasiVariant[]>(() => [
    {
      id: 'ki-01-bm',
      code: 'KI-01 BM',
      badge: 'FLAB Metalizing',
      name: 'KI-01 BM',
      subType: 'Foil Laminated Air Bubble (FLAB)',
      subTypeDetail: 'Bubble Metalizing Double Side',
      spec: 'MPET + Bubble + MPET',
      size: '+/- (25 m x 1,2 m)',
      area: '+/- 30 m²',
      diameter: '+/- 34 cm',
      thicknessWeight: '4 mm | +/- 5 kg (per roll)',
      application: isEn.value
        ? 'Ideal for residential housing, terrace canopies, shophouses, and multi-story buildings.'
        : 'Sangat cocok untuk rumah tinggal, kanopi teras, ruko, dan bangunan bertingkat.',
      image: '/assets/pendukung/bubble_insulation_catalog.png'
    },
    {
      id: 'ki-01-bac',
      code: 'KI-01 BAC (Glossy/Doff)',
      badge: 'FLAB Alu Coating',
      name: 'KI-01 BAC (Glossy/Doff)',
      subType: 'Foil Laminated Air Bubble (FLAB)',
      subTypeDetail: 'Bubble Aluminium Coating Double Side',
      spec: 'Alu Co. + Bubble + Alu Co.',
      size: '+/- (25 m x 1,2 m)',
      area: '+/- 30 m²',
      diameter: '+/- 34 cm',
      thicknessWeight: '4 mm | +/- 9 kg (per roll)',
      application: isEn.value
        ? 'Ideal for sports arenas, multipurpose halls, restaurants, and commercial workshops.'
        : 'Ideal untuk gedung olahraga, aula serbaguna, restoran, dan workshop komersial.',
      image: '/assets/pendukung/insulasi_roll_upright_hd.png'
    },
    {
      id: 'kia-1000-lite',
      code: 'KIA-1000 (Lite)',
      badge: 'Fire Retardant (FR)',
      name: 'KIA-1000 (Lite)',
      subType: 'Bubble Aluminium Insulation FR',
      subTypeDetail: 'Bubble Aluminium Insulation FR (7 mic)',
      spec: 'AL Foil - Bubble - AL Foil',
      specDetail: '(7 mic)               (7 mic)',
      size: '+/- (30 m x 1,2 m)',
      area: '+/- 36 m²',
      diameter: '+/- 3,5 cm',
      thicknessWeight: '10 mm | +/- 350 gsm',
      application: isEn.value
        ? 'Recommended for industrial complexes, wide-span warehouses, and large-scale manufacturing plants requiring fire resistance.'
        : 'Direkomendasikan untuk kawasan industri, pergudangan bentang lebar, dan manufaktur berskala besar yang mensyaratkan standar tahan api.',
      image: '/assets/pendukung/insulasi_roll_horizontal_hd.png'
    }
  ])

  const features = computed<InsulasiFeature[]>(() => [
    {
      title: isEn.value ? 'Reflects Heat up to 97%' : 'Pantul Panas Hingga 97%',
      description: isEn.value
        ? 'High-purity aluminium foil layers block and reflect thermal solar radiation before entering ceilings.'
        : 'Lapisan aluminium foil kemurnian tinggi memblokir dan memantulkan kembali radiasi termal sinar matahari sebelum masuk ke dalam plafon.',
      icon: 'Sun'
    },
    {
      title: isEn.value ? 'Muffles Metal Rain Noise' : 'Redam Suara Hujan Metal',
      description: isEn.value
        ? 'Sealed air pockets serve as effective acoustic buffers against the roar of rainfall on metal roof sheets.'
        : 'Kantong udara (air bubbles) berfungsi sebagai peredam akustik efektif dari dentuman rintik air hujan pada atap seng gelombang atau spandek.',
      icon: 'VolumeX'
    },
    {
      title: isEn.value ? 'Safe for Health (Fiberglass-Free)' : 'Aman untuk Kesehatan (Fiberglass Free)',
      description: isEn.value
        ? 'Free from glass fibers that cause itchiness or respiratory allergies, exceptionally clean and hygienic.'
        : 'Bebas serat kaca yang menyebabkan gatal atau alergi pernapasan pada tukang dan penghuni, sangat bersih dan higienis.',
      icon: 'ShieldCheck'
    },
    {
      title: isEn.value ? 'Saves AC Electricity Bills' : 'Hemat Tagihan Listrik AC',
      description: isEn.value
        ? 'Stabilizes indoor room temperatures, lowering air conditioner workload and cutting electricity consumption.'
        : 'Menjaga temperatur ruangan tetap stabil sehingga kerja mesin pendingin udara (AC) lebih ringan dan konsumsi listrik lebih hemat.',
      icon: 'Zap'
    },
    {
      title: isEn.value ? 'Strong, Flexible & Tear-Resistant' : 'Kuat, Ulet & Tahan Sobek',
      description: isEn.value
        ? 'High-tech laminated construction will not tear easily when pulled over purlins and withstands high moisture.'
        : 'Material laminasi berteknologi tinggi tidak mudah robek saat ditarik di atas gording serta tahan terhadap kelembapan tinggi.',
      icon: 'CheckCircle2'
    },
    {
      title: isEn.value ? 'Fast & Flexible Installation' : 'Pemasangan Cepat & Fleksibel',
      description: isEn.value
        ? 'Flexible roll format facilitates unrolling and cutting to match truss and purlin modular spacing.'
        : 'Format gulungan (roll) fleksibel mempermudah bentangan dan pemotongan sesuai modul jarak kuda-kuda dan gording atap.',
      icon: 'Ruler'
    }
  ])

  const accessories = computed(() => [
    {
      name: isEn.value ? 'KENCANA Aluminium Foil Tape' : 'Aluminium Foil Tape KENCANA',
      subtitle: isEn.value ? 'Joint Seam Tape' : 'Lakban Perekat Sambungan',
      desc: isEn.value
        ? 'Pure aluminium adhesive tape with high tack to seal insulation sheet overlaps airtight.'
        : 'Pita perekat aluminium murni dengan daya rekat tinggi untuk menyambung celah sambungan (overlapping) lembaran insulasi agar kedap udara.',
      image: '/assets/pendukung/insulasi_roll_horizontal_hd.png'
    },
    {
      name: isEn.value ? 'Galvanized Wiremesh Support' : 'Kawat Loket / Wiremesh Galvanis',
      subtitle: isEn.value ? 'Span Support Netting' : 'Jaring Penopang Bentangan',
      desc: isEn.value
        ? 'Galvanized wire netting installed beneath purlins to support insulation spans from sagging.'
        : 'Jaring kawat galvanis penopang bentangan lembaran insulasi di bawah gording agar tidak kendur dan melendut saat terpasang.',
      image: '/assets/pendukung/Group-48096834-1.png'
    },
    {
      name: isEn.value ? 'Roofing Screws + EPDM Washers' : 'Baut Roofing + Ring EPDM KENCANA',
      subtitle: isEn.value ? 'Watertight Fasteners' : 'Sekrup Pengencang Kedap Air',
      desc: isEn.value
        ? 'Fastener screws securing battens and insulation to purlins with leak-proof rubber washers.'
        : 'Sekrup pengunci reng dan insulasi ke gording dengan seal karet kedap air anti bocor.',
      image: '/assets/pendukung/baut_hub_card_hd.png'
    }
  ])

  const installationTips = computed(() => isEn.value ? [
    {
      step: '01',
      title: 'Support Wiremesh Installation',
      description: 'For wide-span warehouses or factories, stretch galvanized wiremesh over purlins as the base support for insulation rolls.'
    },
    {
      step: '02',
      title: 'Unrolling Insulation Sheets',
      description: 'Roll out Bubble Insulation sheets perpendicular to purlins or along the roof slope, keeping it taut and neat.'
    },
    {
      step: '03',
      title: 'Overlapping & Aluminium Taping',
      description: 'Allow at least 5–10 cm overlap at each sheet edge, and seal joints tightly using KENCANA Aluminium Foil Tape.'
    },
    {
      step: '04',
      title: 'Batten & Roof Sheet Fastening',
      description: 'Mount roof battens or metal sheets directly over insulation and secure with SDS screws fitted with EPDM washers.'
    }
  ] : [
    {
      step: '01',
      title: 'Pemasangan Kawat Penopang (Mesh)',
      description: 'Pada konstruksi gudang atau industri bentang lebar, bentangkan kawat loket / wire mesh galvanis di atas gording sebagai penopang dasar insulasi.'
    },
    {
      step: '02',
      title: 'Penarikan Roll Insulasi',
      description: 'Gelar lembaran Bubble Insulation tegak lurus terhadap arah gording atau searah kemiringan atap dengan tarikan yang kencang dan rapi.'
    },
    {
      step: '03',
      title: 'Overlapping & Aluminium Tape',
      description: 'Berikan jarak tumpukan (overlapping) minimal 5–10 cm pada setiap sambungan lembaran, lalu rekatkan secara rapat menggunakan Aluminium Foil Tape KENCANA.'
    },
    {
      step: '04',
      title: 'Pemasangan Reng / Penutup Atap',
      description: 'Pasang profil reng atau lembaran atap metal di atas insulasi dan kencangkan menggunakan baut SDS roofing screw yang dilengkapi karet EPDM.'
    }
  ])

  const navSections = computed(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const seoData = computed(() => ({
    title: isEn.value
      ? 'Supporting Products / Bubble Insulation - Kencana Lightweight Steel Expert'
      : 'Detail Produk Pendukung / Bubble Insulation - Kencana Ahlinya Baja Ringan',
    description: isEn.value
      ? 'KENCANA Bubble Insulation: high-efficiency roof thermal and acoustic barrier with 97% heat reflectance, fiberglass-free, reducing room temperature by 5-15°C.'
      : 'Bubble Insulation KENCANA: peredam panas dan suara atap berefisiensi tinggi dengan daya pantul 97%, bebas serat kaca fiberglass, menurunkan suhu ruang 5-15°C.',
    ogImage: '/assets/pendukung/insulasi_hub_card_hd.png'
  }))

  const showcaseItems = computed(() => [
    {
      id: 'showcase-1',
      badge: 'Thermal Barrier 97%',
      title: isEn.value ? 'Double-Sided Pure Aluminium Foil Thermal Barrier' : 'Insulasi Peredam Panas Aluminium Foil Ganda R-Value Tinggi',
      image: '/assets/pendukung/insulasi_showcase_hd_clean.png',
      imageAlt: 'Bubble Insulation Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Air Bubble Cells',
      title: isEn.value ? 'Durable Sealed Air Bubbles Trapping Heat Radiation' : 'Ribuan Kantong Udara Terjebak Menahan Laju Radiasi Termal',
      image: '/assets/pendukung/insulasi_roll_horizontal_hd.png',
      imageAlt: 'Air Bubble Cell Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Roll Format',
      title: isEn.value ? 'Flexible Roll Format for Rapid Roof & Ceiling Installation' : 'Format Gulungan Fleksibel Mempercepat Pemasangan di Bawah Reng',
      image: '/assets/pendukung/insulasi_roll_upright_hd.png',
      imageAlt: 'Roll Bubble Insulation Kencana'
    }
  ])

  return {
    productInfo,
    keyMetrics,
    variants,
    showcaseItems,
    coreSpecs,
    colorSwatches,
    features,
    accessories,
    installationTips,
    navSections,
    seoData
  }
}
