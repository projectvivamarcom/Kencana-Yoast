export interface InsulasiVariant {
  id: string
  name: string
  subType: string
  spec: string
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
  const productInfo = {
    title: 'Bubble Insulation',
    category: 'PENDUKUNG',
    parentCategory: 'Pendukung',
    parentCategoryUrl: '/produk-pendukung',
    subCategory: 'Bubble Insulation',
    subCategoryUrl: '/products?cat=insulasi',
    tagline: 'Insulasi Termal & Akustik Berefisiensi Tinggi',
    description:
      'Bubble Insulation KENCANA dirancang dengan teknologi canggih, terdiri dari ribuan kantong udara yang terperangkap di antara dua lapisan reflective foil berkualitas tinggi, sehingga efektif menghalangi perpindahan panas.. Dengan R-Value hingga 15.4 dan kemampuan mengurangi suhu hingga 20°C-30°C, insulasi ini menjadi pilihan ideal untuk meningkatkan efisiensi pendinginan dan kenyamanan ruangan.',
    heroBgImage: '/assets/pendukung/Group-48096834-1.png',
    horizontalProductImage: '/assets/pendukung/insulasi_showcase_hd_clean.png',
    productImage: '/assets/pendukung/insulasi_showcase_hd_clean.png',
    projectImage: '/assets/pendukung/Group-48096834-1.png',
    diagramImage: '/assets/pendukung/diagram_bubble_insulation_hd.png',
    technicalBannerBg: '/assets/pendukung/Group-48096863-1-scaled.jpg',
    technicalBannerText:
      'Tingkatkan efisiensi termal bangunan Anda dengan Bubble Insulation KENCANA – Pilihan cerdas untuk kenyamanan maksimal!',
    model3dUrl: '/assets/pendukung/bubble-insulation.glb',
    materialName: 'Reflective Foil + Air Bubble Core',
    materialSub: 'Laminasi Aluminium Foil Kemurnian Tinggi Bebas Serat Kaca',
    sni: 'Standar Mutu Uji Termal & Akustik',
    panjangMax: 'Roll 25 M / 30 M',
    lapisanPelindung: 'Double Sided Reflective Aluminium Foil'
  }

  const keyMetrics: KeyMetric[] = [
    { label: 'KI-01 BM Tebal | Berat', value: '4 mm | +/- 5 kg/roll' },
    { label: 'KI-01 BAC Tebal | Berat', value: '4 mm | +/- 9 kg/roll' },
    { label: 'KIA-1000 Lite Tebal | Berat', value: '10 mm | +/- 350 gsm' },
    { label: 'Ukuran Roll', value: '(25 m x 1,2 m) | (30 m x 1,2 m)' },
  ]

  const coreSpecs: SpecItem[] = [
    { label: 'KI-01 BM Spec', value: 'MPET + Bubble + MPET' },
    { label: 'KI-01 BM Size (PxL)', value: '+/- (25 m x 1,2 m) +/- 30 m²' },
    { label: 'KI-01 BM Diameter', value: '+/- 34 cm' },
    { label: 'KI-01 BM Thck | Wgt', value: '4 mm | +/- 5 kg (per roll)' },
    { label: 'KI-01 BAC Spec', value: 'Alu Co. + Bubble + Alu Co.' },
    { label: 'KI-01 BAC Size (PxL)', value: '+/- (25 m x 1,2 m) +/- 30 m²' },
    { label: 'KI-01 BAC Diameter', value: '+/- 34 cm' },
    { label: 'KI-01 BAC Thck | Wgt', value: '4 mm | +/- 9 kg (per roll)' },
    { label: 'KIA-1000 Lite Spec', value: 'AL Foil - Bubble - AL Foil (7 mic)' },
    { label: 'KIA-1000 Lite Size (PxL)', value: '+/- (30 m x 1,2 m) +/- 36 m²' },
    { label: 'KIA-1000 Lite Diameter', value: '+/- 3,5 cm' },
    { label: 'KIA-1000 Lite Thck | Wgt', value: '10 mm | +/- 350 gsm' },
  ]

  const colorSwatches = [
    { id: 'silver-reflective', name: 'Aluminium Foil Pure Reflective', color: '#E2E8F0' },
    { id: 'metalizing-glossy', name: 'MPET Metalizing Glossy', color: '#94A3B8' }
  ]

  const variants: InsulasiVariant[] = [
    {
      id: 'efisiensi-termal-maksimal',
      name: 'Efisiensi Termal Maksimal',
      subType: 'Foil Laminated Air Bubble (FLAB) Bubble Metalizing Double Side',
      spec: 'MPET + Air Bubble + MPET',
      size: '+/- (25 m x 1,2 m)',
      area: '+/- 30 m² / roll',
      diameter: '+/- 34 cm',
      thicknessWeight: '4 mm | +/- 5 kg (per roll)',
      application: 'Sangat cocok untuk rumah tinggal, kanopi teras, ruko, dan bangunan bertingkat.',
      image: '/assets/pendukung/insulasi_showcase_hd_clean.png'
    },
    {
      id: 'ki-01-bac',
      name: 'KI-01 BAC (Glossy / Doff)',
      subType: 'Foil Laminated Air Bubble (FLAB) Heavy Duty Double Side',
      spec: 'Alu Co. + Air Bubble + Alu Co.',
      size: '+/- (25 m x 1,2 m)',
      area: '+/- 30 m² / roll',
      diameter: '+/- 34 cm',
      thicknessWeight: '4 mm | +/- 9 kg (per roll)',
      application: 'Ideal untuk gedung olahraga, aula serbaguna, restoran, dan workshop komersial.',
      image: '/assets/pendukung/insulasi_roll_upright_hd.png'
    },
    {
      id: 'kia-1000-lite',
      name: 'KIA-1000 (Lite FR)',
      subType: 'Bubble Aluminium Insulation FR (Fire Retardant)',
      spec: 'Pure AL Foil (7 mic) + Thick Bubble + Pure AL Foil (7 mic)',
      size: '+/- (30 m x 1,2 m)',
      area: '+/- 36 m² / roll',
      diameter: '+/- 35 cm',
      thicknessWeight: '10 mm | +/- 350 gsm',
      application: 'Direkomendasikan untuk kawasan industri, pergudangan bentang lebar, dan manufaktur berskala besar.',
      image: '/assets/pendukung/insulasi_roll_horizontal_hd.png'
    }
  ]

  const features: InsulasiFeature[] = [
    {
      title: 'Pantul Panas Hingga 97%',
      description: 'Lapisan aluminium foil kemurnian tinggi memblokir dan memantulkan kembali radiasi termal sinar matahari sebelum masuk ke dalam plafon.',
      icon: 'Sun'
    },
    {
      title: 'Redam Suara Hujan Metal',
      description: 'Kantong udara (air bubbles) berfungsi sebagai peredam akustik efektif dari dentuman rintik air hujan pada atap seng gelombang atau spandek.',
      icon: 'VolumeX'
    },
    {
      title: 'Aman untuk Kesehatan (Fiberglass Free)',
      description: 'Bebas serat kaca yang menyebabkan gatal atau alergi pernapasan pada tukang dan penghuni, sangat bersih dan higienis.',
      icon: 'ShieldCheck'
    },
    {
      title: 'Hemat Tagihan Listrik AC',
      description: 'Menjaga temperatur ruangan tetap stabil sehingga kerja mesin pendingin udara (AC) lebih ringan dan konsumsi listrik lebih hemat.',
      icon: 'Zap'
    },
    {
      title: 'Kuat, Ulet & Tahan Sobek',
      description: 'Material laminasi berteknologi tinggi tidak mudah robek saat ditarik di atas gording serta tahan terhadap kelembapan tinggi.',
      icon: 'CheckCircle2'
    },
    {
      title: 'Pemasangan Cepat & Fleksibel',
      description: 'Format gulungan (roll) fleksibel mempermudah bentangan dan pemotongan sesuai modul jarak kuda-kuda dan gording atap.',
      icon: 'Ruler'
    }
  ]

  const accessories = [
    {
      name: 'Aluminium Foil Tape KENCANA',
      subtitle: 'Lakban Perekat Sambungan',
      desc: 'Pita perekat aluminium murni dengan daya rekat tinggi untuk menyambung celah sambungan (overlapping) lembaran insulasi agar kedap udara.',
      image: '/assets/pendukung/insulasi_roll_horizontal_hd.png'
    },
    {
      name: 'Kawat Loket / Wiremesh Galvanis',
      subtitle: 'Jaring Penopang Bentangan',
      desc: 'Jaring kawat galvanis penopang bentangan lembaran insulasi di bawah gording agar tidak kendur dan melendut saat terpasang.',
      image: '/assets/pendukung/Group-48096834-1.png'
    },
    {
      name: 'Baut Roofing + Ring EPDM KENCANA',
      subtitle: 'Sekrup Pengencang Kedap Air',
      desc: 'Sekrup pengunci reng dan insulasi ke gording dengan seal karet kedap air anti bocor.',
      image: '/assets/pendukung/baut_hub_card_hd.png'
    }
  ]

  const installationTips = [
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
  ]

  const navSections = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesori&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const seoData = {
    title: 'Detail Produk Pendukung / Bubble Insulation - Kencana Ahlinya Baja Ringan',
    description:
      'Bubble Insulation KENCANA: peredam panas dan suara atap berefisiensi tinggi dengan daya pantul 97%, bebas serat kaca fiberglass, menurunkan suhu ruang 5-15°C.',
    ogImage: '/assets/pendukung/insulasi_hub_card_hd.png'
  }

  return {
    productInfo,
    keyMetrics,
    variants,
    coreSpecs,
    colorSwatches,
    features,
    accessories,
    installationTips,
    navSections,
    seoData
  }
}
