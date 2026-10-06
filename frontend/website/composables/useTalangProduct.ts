import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface TalangComponent {
  id: string
  name: string
  description: string
  image: string
}

export interface TalangFeature {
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

export const useTalangProduct = () => {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const productInfo = computed(() => ({
    title: 'Talang System',
    category: isEn.value ? 'SUPPORTING' : 'PENDUKUNG',
    parentCategory: isEn.value ? 'Supporting' : 'Pendukung',
    parentCategoryUrl: '/produk-pendukung',
    subCategory: 'Talang System',
    subCategoryUrl: '/products?cat=talang',
    tagline: isEn.value
      ? 'Precision Roof Rainwater Drainage System & Seepage-Free'
      : 'Sistem Pembuangan Air Hujan Atap Presisi & Bebas Rembesan',
    description: isEn.value
      ? 'Gutters are a vital element of any building drainage system. This product consists of a precision trough running around the perimeter of the roof, designed to collect rainwater runoff from roof slopes and channel it smoothly via downpipes to the ground drainage system, preventing seepage into walls and foundations.'
      : 'Talang merupakan bagian vital dari sistem pembuangan air suatu bangunan. Produk ini berupa palung atau saluran presisi yang membentang di sekeliling atap, berfungsi mengumpulkan limpasan air hujan dari bidang atap lalu menyalurkannya secara lancar melalui pipa bawah (downpipe) ke sistem drainase tanah, mencegah rembesan air ke dinding dan pondasi bangunan.',
    heroBgImage: '/assets/pendukung/Group-48096458-2-1.png',
    horizontalProductImage: '/assets/pendukung/talang_showcase_hd_clean.png',
    productImage: '/assets/pendukung/talang_showcase_hd_clean.png',
    diagramImage: '/assets/pendukung/pop-up-detail-produk-8.png',
    technicalBannerBg: '/assets/pendukung/Group-48096616-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Featuring lightweight construction, aluminium guttering facilitates effortless installation'
      : 'Memiliki berat yang ringan, talang air bahan aluminium memudahkan pemasangan',
    model3dUrl: '/assets/pendukung/talang.glb',
    materialName: '',
    materialSub: '',
    sni: '',
    panjangMax: isEn.value ? '4 Meters' : '4 Meter',
    lapisanPelindung: 'Zinc – Aluminium'
  }))

  const keyMetrics = computed<KeyMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '90 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '83 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '4 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' },
  ])

  const components = computed<TalangComponent[]>(() => [
    {
      id: 'talang',
      name: isEn.value ? 'Gutter' : 'Talang',
      description: isEn.value
        ? 'Trough channel running along the roof perimeter that collects rainwater runoff.'
        : 'Palung atau saluran yang membentang di sekeliling atap, dan mengumpulkan limpasan air hujan dari atap.',
      image: '/assets/pendukung/talang_saluran_hd.png'
    },
    {
      id: 'downpipe',
      name: 'Downpipe',
      description: isEn.value
        ? 'Creates a conduit for rainwater to flow from the gutter down to ground drainage.'
        : 'Menciptakan jalur bagi air untuk mengalir dari selokan ke tanah.',
      image: '/assets/pendukung/talang_downpipe_hd.png'
    },
    {
      id: 'support-downpipe',
      name: 'Support Downpipe',
      description: isEn.value
        ? 'Adapter connector linking the gutter trough and vertical downpipe.'
        : 'Penghubung antara talang dan downpipe.',
      image: '/assets/pendukung/talang_support_downpipe_hd.png'
    },
    {
      id: 'elbow',
      name: 'Elbow',
      description: isEn.value
        ? 'L-shaped elbow fitting directs fluid flow smoothly toward drainage outlets.'
        : 'Menggunakan elbow berbentuk L akan membuat fluida mengalir dengan lancar dan sesuai keinginan.',
      image: '/assets/pendukung/talang_elbow_hd.png'
    },
    {
      id: 'hanger',
      name: 'Hanger',
      description: isEn.value
        ? 'Mounting bracket to firmly secure and lock gutters onto the purlin.'
        : 'Komponen untuk memasang / mengunci talang pada purlin.',
      image: '/assets/pendukung/talang_hanger_hd.png'
    },
    {
      id: 'endcap',
      name: 'Endcap',
      description: isEn.value
        ? 'Channel end-stop capping the right and left edges of the gutter.'
        : 'Penutup talang dibagian ujung kanan dan ujung kiri.',
      image: '/assets/pendukung/talang_endcap_hd.png'
    }
  ])

  const coreSpecs = computed<SpecItem[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '90 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '83 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '4 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' },
  ])

  const colorSwatches = computed(() => [
    { id: 'natural-zinium', name: isEn.value ? 'Natural Zinium (Silver)' : 'Natural Zinium (Silver)', color: '#D1D5DB' },
    { id: 'black-coated', name: isEn.value ? 'Black / Dark Coated' : 'Hitam / Dark Coated', color: '#1E293B' }
  ])

  const features = computed<TalangFeature[]>(() => [
    {
      title: isEn.value ? 'Rust & Corrosion Resistant' : 'Tahan Karat & Korosi',
      description: isEn.value
        ? 'Crafted from Zinium G300 Zinc-Aluminium coated steel SNI 4096:2007, resisting acidic rainwater puddles and extreme weather.'
        : 'Berbahan dasar Zinium G300 lapis Zinc-Aluminium berstandar SNI 4096:2007 yang tahan terhadap genangan air hujan asam dan cuaca ekstrem.',
      icon: 'ShieldCheck'
    },
    {
      title: isEn.value ? 'Smooth Water Flow & Leak-Free' : 'Aliran Air Lancar & Anti Rembes',
      description: isEn.value
        ? 'Precision trough geometry and slope prevent water stagnation and eliminate leakage risks to fascia, ceilings, and foundations.'
        : 'Profil palung dan kemiringan presisi mencegah genangan air dan risiko rembesan ke lisplang, plafon, maupun dinding pondasi.',
      icon: 'Droplets'
    },
    {
      title: isEn.value ? 'Lightweight & Sturdy' : 'Bobot Ringan & Kuat',
      description: isEn.value
        ? 'High-grade lightweight steel minimizes additional structural loads on roof rafters and purlins.'
        : 'Material baja ringan berkualitas tinggi meminimalkan beban tambahan pada struktur atap dan purlin bangunan.',
      icon: 'Feather'
    },
    {
      title: isEn.value ? 'Neat Locking System' : 'Sistem Penguncian Rapi',
      description: isEn.value
        ? 'Equipped with precision hangers and support downpipes that fit securely and maintain clean architectural aesthetics.'
        : 'Dilengkapi gantungan hanger dan corong support downpipe yang pas, kokoh, dan rapi secara estetika arsitektur.',
      icon: 'Zap'
    },
    {
      title: isEn.value ? 'Quick & Easy Installation' : 'Pemasangan Mudah & Cepat',
      description: isEn.value
        ? 'Modular components (elbow, endcap, downpipe) can be assembled and connected efficiently on site.'
        : 'Komponen modular (elbow, endcap, downpipe) dapat dipasang dan disambung dengan cepat dan efisien di lapangan.',
      icon: 'Ruler'
    },
    {
      title: isEn.value ? 'Eco-Friendly & Hygienic' : 'Ramah Lingkungan & Higienis',
      description: isEn.value
        ? 'Safe, non-toxic surface coating that does not contaminate domestic or industrial rainwater harvesting systems.'
        : 'Lapisan permukaan aman, higienis, dan tidak mencemari sistem penampungan air hujan rumah tangga maupun industri.',
      icon: 'CheckCircle2'
    }
  ])

  const accessories = computed(() => [
    {
      name: isEn.value ? 'Gutter Hanger' : 'Gantungan Talang (Hanger)',
      subtitle: isEn.value ? 'Locking Component' : 'Komponen Pengunci',
      desc: isEn.value
        ? 'Locking bracket securing horizontal gutter channels to roof purlins, preventing sagging under full water loads.'
        : 'Komponen pengunci palung talang horizontal ke rangka purlin/gording atap agar tidak lendut saat terisi volume air penuh.',
      image: '/assets/pendukung/talang_hanger_hd.png'
    },
    {
      name: isEn.value ? 'Downpipe Nozzle (Support)' : 'Corong Downpipe (Support)',
      subtitle: isEn.value ? 'Drain Connector' : 'Penghubung Saluran',
      desc: isEn.value
        ? 'Funnel adapter bridging the horizontal gutter trough and vertical downpipe for directed rainwater drainage.'
        : 'Corong penghubung antara palung talang horizontal dan pipa tegak downpipe untuk menyalurkan air secara terarah.',
      image: '/assets/pendukung/talang_support_downpipe_hd.png'
    },
    {
      name: isEn.value ? 'Endcap' : 'Penutup Ujung (Endcap)',
      subtitle: isEn.value ? 'Side End Cap' : 'Tutup Ujung Samping',
      desc: isEn.value
        ? 'Left and right end covers preventing rainwater overflow onto fascia boards and exterior walls.'
        : 'Penutup ujung kiri dan kanan saluran talang untuk mencegah luapan air hujan ke lisplang dan dinding bangunan.',
      image: '/assets/pendukung/talang_endcap_hd.png'
    }
  ])

  const installationTips = computed(() => isEn.value ? [
    {
      step: '01',
      title: 'Slope Measurement & Alignment',
      description: 'Run a guide string from the gutter end toward the outlet funnel with a 1-2% slope for rapid, puddle-free water flow.'
    },
    {
      step: '02',
      title: 'Hanger Bracket Mounting',
      description: 'Install hanger clamps onto purlins/fascia at 60–80 cm intervals to ensure the gutter can withstand heavy torrential rainfall.'
    },
    {
      step: '03',
      title: 'Gutter Profile Fitting & Sealant',
      description: 'Seat the gutter channels in the hangers, overlap modules by 5 cm, and apply neutral waterproof sealant at each joint.'
    },
    {
      step: '04',
      title: 'Downpipe & Elbow Connection',
      description: 'Connect the gutter outlet nozzle to the vertical downpipe using elbows to angle the pipe neatly along the drainage wall.'
    }
  ] : [
    {
      step: '01',
      title: 'Pengukuran & Penentuan Kemiringan',
      description: 'Tarik benang acuan dari ujung talang menuju corong pembuangan dengan tingkat kemiringan minimal 1-2% agar air mengalir deras tanpa menggenang.'
    },
    {
      step: '02',
      title: 'Pemasangan Gantungan Hanger',
      description: 'Pasang klem gantungan hanger pada purlin/lisplang dengan interval jarak 60–80 cm untuk menjamin talang mampu menahan beban curahan hujan lebat.'
    },
    {
      step: '03',
      title: 'Pemasangan Profil Talang & Sealant',
      description: 'Letakkan palung talang pada deretan hanger, sambungkan antarmodul dengan overlap 5 cm, dan aplikasikan sealant netral tahan air pada sambungan.'
    },
    {
      step: '04',
      title: 'Penyambungan Downpipe & Elbow',
      description: 'Hubungkan corong support talang ke pipa tegak downpipe menggunakan siku elbow untuk membelokkan arah pipa merapat ke dinding drainase.'
    }
  ])

  const navSections = computed(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesori&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const seoData = computed(() => ({
    title: isEn.value
      ? 'Supporting Products / Talang System - Kencana Lightweight Steel Expert'
      : 'Detail Produk Pendukung / Talang - Kencana Ahlinya Baja Ringan',
    description: isEn.value
      ? 'KENCANA Talang System made from rust-resistant Zinium G300: complete roof rainwater drainage with downpipes, elbows, supports, and hangers compliant with SNI.'
      : 'Talang System KENCANA berbahan Zinium G300 anti karat: saluran pembuangan air hujan atap lengkap dengan pipa downpipe, elbow, support, dan hanger berstandar SNI.',
    ogImage: '/assets/pendukung/talang-3.png'
  }))

  return {
    productInfo,
    keyMetrics,
    components,
    coreSpecs,
    colorSwatches,
    features,
    accessories,
    installationTips,
    navSections,
    seoData
  }
}
