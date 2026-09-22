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
  const productInfo = {
    title: 'Talang System',
    category: 'PENDUKUNG',
    parentCategory: 'Pendukung',
    parentCategoryUrl: '/produk-pendukung',
    subCategory: 'Talang System',
    subCategoryUrl: '/products?cat=talang',
    tagline: 'Sistem Pembuangan Air Hujan Atap Presisi & Bebas Rembesan',
    description:
      'Talang merupakan bagian vital dari sistem pembuangan air suatu bangunan. Produk ini berupa palung atau saluran presisi yang membentang di sekeliling atap, berfungsi mengumpulkan limpasan air hujan dari bidang atap lalu menyalurkannya secara lancar melalui pipa bawah (downpipe) ke sistem drainase tanah, mencegah rembesan air ke dinding dan pondasi bangunan.',
    heroBgImage: '/assets/pendukung/Group-48096458-2-1.png',
    horizontalProductImage: '/assets/pendukung/talang_showcase_hd_clean.png',
    productImage: '/assets/pendukung/talang_showcase_hd_clean.png',
    diagramImage: '/assets/pendukung/pop-up-detail-produk-8.png',
    technicalBannerBg: '/assets/pendukung/Group-48096616-1-scaled.jpg',
    technicalBannerText:
      'Memiliki berat yang ringan, talang air bahan aluminium memudahkan pemasangan',
    model3dUrl: '/assets/pendukung/talang.glb',
    materialName: 'Zinium® G300',
    materialSub: 'Baja Lapis Zinc-Aluminium Berstandar Mutu Tinggi',
    sni: 'SNI 4096:2007',
    panjangMax: '4 Meter',
    lapisanPelindung: 'Zinc – Aluminium'
  }

  const keyMetrics: KeyMetric[] = [
    { label: 'Lebar Efektif', value: '90 mm' },
    { label: 'Tinggi', value: '87 mm' },
    { label: 'Panjang', value: '4 M' },
    { label: 'Ketebalan', value: '0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' }
  ]

  const components: TalangComponent[] = [
    {
      id: 'talang',
      name: 'Talang',
      description: 'Palung atau saluran yang membentang di sekeliling atap, dan mengumpulkan limpasan air hujan dari atap.',
      image: '/assets/pendukung/talang_saluran_hd.png'
    },
    {
      id: 'downpipe',
      name: 'Downpipe',
      description: 'Menciptakan jalur bagi air untuk mengalir dari selokan ke tanah.',
      image: '/assets/pendukung/talang_downpipe_hd.png'
    },
    {
      id: 'support-downpipe',
      name: 'Support Downpipe',
      description: 'Penghubung antara talang dan downpipe.',
      image: '/assets/pendukung/talang_support_downpipe_hd.png'
    },
    {
      id: 'elbow',
      name: 'Elbow',
      description: 'Menggunakan elbow berbentuk L akan membuat fluida mengalir dengan lancar dan sesuai keinginan.',
      image: '/assets/pendukung/talang_elbow_hd.png'
    },
    {
      id: 'hanger',
      name: 'Hanger',
      description: 'Komponen untuk memasang / mengunci talang pada purlin.',
      image: '/assets/pendukung/talang_hanger_hd.png'
    },
    {
      id: 'endcap',
      name: 'Endcap',
      description: 'Penutup talang dibagian ujung kanan dan ujung kiri.',
      image: '/assets/pendukung/talang_endcap_hd.png'
    }
  ]

  const coreSpecs: SpecItem[] = [
    { label: 'Material', value: 'Zinium® G300', highlight: true },
    { label: 'SNI Material', value: '4096:2007', highlight: true },
    { label: 'Panjang Max', value: '4 Meter' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium' }
  ]

  const colorSwatches = [
    { id: 'natural-zinium', name: 'Natural Zinium® (Silver)', color: '#D1D5DB' },
    { id: 'black-coated', name: 'Hitam / Dark Coated', color: '#1E293B' }
  ]

  const features: TalangFeature[] = [
    {
      title: 'Tahan Karat & Korosi',
      description: 'Berbahan dasar Zinium® G300 lapis Zinc-Aluminium berstandar SNI 4096:2007 yang tahan terhadap genangan air hujan asam dan cuaca ekstrem.',
      icon: 'ShieldCheck'
    },
    {
      title: 'Aliran Air Lancar & Anti Rembes',
      description: 'Profil palung dan kemiringan presisi mencegah genangan air dan risiko rembesan ke lisplang, plafon, maupun dinding pondasi.',
      icon: 'Droplets'
    },
    {
      title: 'Bobot Ringan & Kuat',
      description: 'Material baja ringan berkualitas tinggi meminimalkan beban tambahan pada struktur atap dan purlin bangunan.',
      icon: 'Feather'
    },
    {
      title: 'Sistem Penguncian Rapi',
      description: 'Dilengkapi gantungan hanger dan corong support downpipe yang pas, kokoh, dan rapi secara estetika arsitektur.',
      icon: 'Zap'
    },
    {
      title: 'Pemasangan Mudah & Cepat',
      description: 'Komponen modular (elbow, endcap, downpipe) dapat dipasang dan disambung dengan cepat dan efisien di lapangan.',
      icon: 'Ruler'
    },
    {
      title: 'Ramah Lingkungan & Higienis',
      description: 'Lapisan permukaan aman, higienis, dan tidak mencemari sistem penampungan air hujan rumah tangga maupun industri.',
      icon: 'CheckCircle2'
    }
  ]

  const accessories = [
    {
      name: 'Gantungan Talang (Hanger)',
      subtitle: 'Komponen Pengunci',
      desc: 'Komponen pengunci palung talang horizontal ke rangka purlin/gording atap agar tidak lendut saat terisi volume air penuh.',
      image: '/assets/pendukung/talang_hanger_hd.png'
    },
    {
      name: 'Corong Downpipe (Support)',
      subtitle: 'Penghubung Saluran',
      desc: 'Corong penghubung antara palung talang horizontal dan pipa tegak downpipe untuk menyalurkan air secara terarah.',
      image: '/assets/pendukung/talang_support_downpipe_hd.png'
    },
    {
      name: 'Penutup Ujung (Endcap)',
      subtitle: 'Tutup Ujung Samping',
      desc: 'Penutup ujung kiri dan kanan saluran talang untuk mencegah luapan air hujan ke lisplang dan dinding bangunan.',
      image: '/assets/pendukung/talang_endcap_hd.png'
    }
  ]

  const installationTips = [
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
  ]

  const navSections = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesori&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const seoData = {
    title: 'Detail Produk Pendukung / Talang - Kencana Ahlinya Baja Ringan',
    description:
      'Talang System KENCANA® berbahan Zinium® G300 anti karat: saluran pembuangan air hujan atap lengkap dengan pipa downpipe, elbow, support, dan hanger berstandar SNI.',
    ogImage: '/assets/pendukung/talang-3.png'
  }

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
