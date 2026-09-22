export interface BautVariant {
  id: string
  name: string
  type: string
  application: string
  headType: string
  sizes: string[]
  image: string
  description: string
}

export interface BautFeature {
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

export const useBautProduct = () => {
  const productInfo = {
    title: 'Baut',
    category: 'PENDUKUNG',
    parentCategory: 'Pendukung',
    parentCategoryUrl: '/produk-pendukung',
    subCategory: 'Baut',
    subCategoryUrl: '/products?cat=baut',
    tagline: 'Self Drilling Screw & Waferhead Berdaya Cengkeram Tinggi',
    description:
      'KENCANA juga menyediakan baut SDS dan Waferhead dengan daya cengkeram kuat untuk mengikat material tipis tanpa merusak permukaan.',
    heroBgImage: '/assets/pendukung/Group-48096834.jpg',
    horizontalProductImage: '/assets/pendukung/baut_showcase_hd_clean.png',
    productImage: '/assets/pendukung/baut_showcase_hd_clean.png',
    diagramImage: '/assets/pendukung/diagram_baut_hd.png',
    technicalBannerBg: '/assets/pendukung/Group-48096901-scaled.jpg',
    technicalBannerText:
      'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang',
    model3dUrl: '/assets/pendukung/baut.glb',
    materialName: 'Baja High Tensile Zinium® G550',
    materialSub: 'Baja Mutu Tinggi Tahan Geser & Tarik Ekstrem',
    sni: 'SNI 4096:2007 / AS 3566',
    panjangMax: '13 – 75 mm',
    lapisanPelindung: 'Ruspert Coating / Class 3 Zinc Electroplate'
  }

  const keyMetrics: KeyMetric[] = [
    { label: 'Diameter Baut', value: '#8 | #10 | #12' },
    { label: 'Panjang', value: '13 – 50 mm' },
    { label: 'Bahan Baku', value: 'High Tensile G550' },
    { label: 'Lapisan Pelindung', value: 'Ruspert / Zinc' }
  ]

  const coreSpecs: SpecItem[] = [
    { label: 'Material', value: 'Baja High Tensile Zinium® G550', highlight: true },
    { label: 'Standar Mutu SNI', value: 'SNI 4096:2007 / AS 3566', highlight: true },
    { label: 'Uji Korosi', value: '> 1.000 Jam Salt Spray Test', highlight: true },
    { label: 'Tingkat Kekerasan', value: 'Case Hardened (HRC 55+)' },
    { label: 'Tipe Ulir', value: 'Full Thread Presisi Berdaya Cengkeram Tinggi' },
    { label: 'Drive Type', value: 'Hex Socket 8mm / Philips #2' },
    { label: 'Kemasan Standar', value: 'Box isi 500 pcs / 1.000 pcs' }
  ]

  const colorSwatches = [
    { id: 'zinc-plated', name: 'Zinc Silver Plated', color: '#CBD5E1' },
    { id: 'ruspert-grey', name: 'Ruspert Coating (Grey)', color: '#475569' }
  ]

  const variants: BautVariant[] = [
    {
      id: 'sds-truss-hex',
      name: 'Baut SDS Truss (Hex Head)',
      type: 'Self Drilling Screw Hex Flange',
      application: 'Kuda-kuda baja ringan (Truss), web, dan ikatan bracing struktural.',
      headType: 'Hexagon Flange 8mm',
      sizes: ['#10 x 16 mm', '#10 x 19 mm', '#12 x 20 mm'],
      image: '/assets/pendukung/baut_sds_hex_hd.png',
      description:
        'Baut berkepala heksagonal dengan flens terintegrasi untuk memberikan torsi pengencangan maksimal menggunakan mesin bor dan magnetic socket adapter.'
    },
    {
      id: 'waferhead',
      name: 'Baut Waferhead (Drywall & Partisi)',
      type: 'Wafer Head Self Drilling Screw',
      application: 'Rangka partisi gypsum, kalsiboard, plafon hollow, dan lembaran tipis.',
      headType: 'Wafer / Truss Flat Head (Philips PH2)',
      sizes: ['#8 x 13 mm', '#8 x 16 mm', '#8 x 19 mm'],
      image: '/assets/pendukung/baut_waferhead_hd.png',
      description:
        'Memiliki kepala bulat ceper (low-profile) yang rata dengan permukaan bidang partisi gypsum atau kalsiboard sehingga memudahkan proses plamir dan finishing cat.'
    },
    {
      id: 'sds-roofing-epdm',
      name: 'Baut Roofing / Spandek + Karet EPDM',
      type: 'Roofing Screw with Neoprene Washer',
      application: 'Pemasangan genteng metal, seng gelombang, atap spandek, dan dinding cladding.',
      headType: 'Hex Head 8mm + EPDM Weather Seal',
      sizes: ['#12 x 25 mm', '#12 x 45 mm', '#12 x 50 mm', '#12 x 75 mm'],
      image: '/assets/pendukung/baut_roofing_epdm_hd.png',
      description:
        'Dilengkapi ring karet EPDM sintetis tahan panas dan ultraviolet untuk menyegel lubang sekrup secara sempurna, mencegah kebocoran air hujan pada atap gelombang.'
    },
    {
      id: 'dynabolt-anchor',
      name: 'Dynabolt / Expansion Anchor',
      type: 'Heavy Duty Concrete Anchor',
      application: 'Penjangkaran dudukan bracket tiang baja ringan ke balok beton atau ring balk pondasi.',
      headType: 'Hex Nut with Expansion Sleeve',
      sizes: ['M8 x 65 mm', 'M10 x 75 mm', 'M12 x 100 mm'],
      image: '/assets/pendukung/baut_hub_card_hd.png',
      description:
        'Baut jangkar ekspansi beton berkekuatan geser dan tarik ekstrem untuk mengunci kolom struktur dan base plate baja ringan ke fondasi beton bangunan.'
    }
  ]

  const features: BautFeature[] = [
    {
      title: 'Mata Bor Cepat & Tajam',
      description: 'Ujung drill point tajam mampu menembus pelat baja ringan dalam hitungan detik tanpa perlu pembuatan lubang awal (pre-drilling).',
      icon: 'Zap'
    },
    {
      title: 'Ulir Cengkeram Maksimal',
      description: 'Geometri ulir presisi mengunci erat pelat profil baja ringan tanpa membuat material menjadi longgar, dol, ataupun sobek.',
      icon: 'Layers'
    },
    {
      title: 'Perlindungan Anti Karat Ekstra',
      description: 'Lapisan pelindung Ruspert / Zinc bermutu tinggi mencegah korosi bimetalik antara baut pengikat dan rangka Zinium®.',
      icon: 'ShieldCheck'
    },
    {
      title: 'Kepala Baut Presisi & Anti Selip',
      description: 'Dimensi kepala hex dan socket presisi tinggi meminimalkan risiko selip saat dikencangkan menggunakan cordless drill berkecepatan tinggi.',
      icon: 'Crosshair'
    },
    {
      title: 'Kekuatan Geser & Tarik Tinggi',
      description: 'Diproduksi melalui proses heat treatment khusus sehingga memiliki elastisitas dan ketahanan beban gempa maupun angin kencang.',
      icon: 'Activity'
    },
    {
      title: 'Aksesori Driver Kompatibel',
      description: 'Tersedia mata obeng magnetik Hex Nut Setter 8mm yang pas untuk meningkatkan produktivitas pemasangan di lokasi proyek.',
      icon: 'Wrench'
    }
  ]

  const accessories = [
    {
      name: 'Hex Magnetic Nut Setter 8mm',
      subtitle: 'Mata Sok Bor',
      desc: 'Mata sok magnetik presisi tinggi untuk mesin bor cordless, mencegah baut oleng atau terlepas saat pemasangan di ketinggian.',
      image: '/assets/pendukung/baut_hub_card_hd.png'
    },
    {
      name: 'Mata Obeng Philips PH2 High Torque',
      subtitle: 'Mata Obeng Plus',
      desc: 'Mata obeng plus berstandar industri dengan pengerasan ekstra untuk pemasangan baut waferhead pada rangka partisi.',
      image: '/assets/pendukung/baut_hub_card_hd.png'
    },
    {
      name: 'Ring Karet EPDM Weather Seal (Spare)',
      subtitle: 'Seal Karet Weatherproof',
      desc: 'Cincin karet sintetis tahan panas dan ozon untuk penggantian seal pada sekrup atap spandek agar kedap air 100%.',
      image: '/assets/pendukung/Group-48096834.jpg'
    }
  ]

  const installationTips = [
    {
      step: '01',
      title: 'Pemilihan Tipe Baut yang Sesuai',
      description: 'Gunakan baut SDS Hex untuk rangka utama truss, Waferhead untuk partisi/plafon, dan Baut Roofing EPDM untuk penutup atap seng/spandek.'
    },
    {
      step: '02',
      title: 'Pengaturan Torsi & Kecepatan Mesin Bor',
      description: 'Gunakan bor obeng (cordless drill) dengan setelan torsi terkalibrasi. Hindari kecepatan putar berlebihan agar mata bor tidak terbakar sebelum melubangi pelat.'
    },
    {
      step: '03',
      title: 'Sudut Pemasangan Tegak Lurus (90°)',
      description: 'Posisikan mata bor tegak lurus 90 derajat terhadap bidang material untuk mencegah ujung sekrup meleset dan merusak permukaan lapisan pelindung baja.'
    },
    {
      step: '04',
      title: 'Pengecekan Kerapatan Ring EPDM',
      description: 'Pada pemasangan atap, pastikan ring karet EPDM tertekan pas dan sedikit melebar rata tanpa pecah untuk menyegel celah air secara optimal.'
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
    title: 'Detail Produk Pendukung / Baut - Kencana Ahlinya Baja Ringan',
    description:
      'Baut SDS (Self Drilling Screw) dan Waferhead KENCANA®: baut pengikat baja ringan, partisi, dan atap bermutu tinggi dengan lapisan anti karat Ruspert berstandar SNI.',
    ogImage: '/assets/pendukung/baut_hub_card_hd.png'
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
