import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface BautVariant {
  id: string
  name: string
  type: string
  application: string
  sizes: string[]
  image: string
  description: string
  badge?: string
  headType?: string
  driveType?: string
  coating?: string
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
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const productInfo = computed(() => ({
    title: isEn.value ? 'Fasteners & Screws' : 'Baut',
    category: isEn.value ? 'SUPPORTING' : 'PENDUKUNG',
    parentCategory: isEn.value ? 'Supporting' : 'Pendukung',
    parentCategoryUrl: '/produk-pendukung',
    subCategory: isEn.value ? 'Fasteners' : 'Baut',
    subCategoryUrl: '/products?cat=baut',
    tagline: isEn.value
      ? 'High-Grip Self Drilling Screws & Waferhead Fasteners'
      : 'Self Drilling Screw & Waferhead Berdaya Cengkeram Tinggi',
    description: isEn.value
      ? 'KENCANA provides high-grade SDS and Waferhead screws with powerful gripping force to bind thin sheets without damaging surfaces.'
      : 'KENCANA juga menyediakan baut SDS dan Waferhead dengan daya cengkeram kuat untuk mengikat material tipis tanpa merusak permukaan.',
    heroBgImage: '/assets/pendukung/Group-48096834.jpg',
    horizontalProductImage: '/assets/pendukung/baut_showcase_hd_clean.png',
    productImage: '/assets/pendukung/baut_showcase_hd_clean.png',
    diagramImage: '/assets/pendukung/diagram_baut_hd.png',
    technicalBannerBg: '/assets/pendukung/Group-48096901-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Precision engineered for maximum locking torque on lightweight steel framing and roofing'
      : 'Didesain presisi untuk penguncian maksimal pada rangka baja ringan dan atap',
    model3dUrl: '/assets/pendukung/baut.glb',
    materialName: '',
    materialSub: '',
    sni: '',
    panjangMax: '13 – 75 mm',
    lapisanPelindung: 'Ruspert Coating / Class 3 Zinc Electroplate'
  }))

  const keyMetrics = computed<KeyMetric[]>(() => [
    { label: isEn.value ? 'Fastener Type' : 'Tipe Baut', value: 'SDS & Waferhead' },
    { label: isEn.value ? 'SDS Screw Sizes' : 'Ukuran Baut SDS', value: '10x16 s/d 12x75, 8x13' },
    { label: isEn.value ? 'Waferhead Sizes' : 'Ukuran Baut Waferhead', value: '10x16 | 10x22 | 10x25' },
    { label: isEn.value ? 'Gripping Power' : 'Daya Cengkram', value: isEn.value ? 'Broad grip without damaging surfaces' : 'Luas, tanpa merusak permukaan' },
  ])

  const coreSpecs = computed<SpecItem[]>(() => [
    { label: isEn.value ? 'Product Name' : 'Nama Produk', value: isEn.value ? 'SDS & Waferhead Screws' : 'Baut SDS & Baut Waferhead' },
    { label: isEn.value ? 'SDS Screw Sizes' : 'Ukuran Baut SDS', value: '10 x 16 | 10 x 19 | 12 x 20 | 12 x 45 | 12 x 50 | 12 x 75 | 8 x 13' },
    { label: isEn.value ? 'Waferhead Sizes' : 'Ukuran Baut Waferhead', value: '10 x 16 | 10 x 22 | 10 x 25' },
    { label: isEn.value ? 'Characteristics' : 'Karakteristik', value: isEn.value ? 'Broad gripping power, securing thin materials without surface damage' : 'Berdaya cengkram luas, mengamankan material tipis tanpa merusak permukaan' },
  ])

  const colorSwatches = computed(() => [
    { id: 'zinc-plated', name: isEn.value ? 'Zinc Silver Plated' : 'Zinc Silver Plated', color: '#CBD5E1' },
    { id: 'ruspert-grey', name: isEn.value ? 'Ruspert Coating (Grey)' : 'Ruspert Coating (Grey)', color: '#475569' }
  ])

  const variants = computed<BautVariant[]>(() => [
    {
      id: 'sds-truss-hex',
      badge: 'SDS Truss',
      name: isEn.value ? 'SDS Truss Screw (Hex Head)' : 'Baut SDS Truss (Hex Head)',
      type: 'Self Drilling Screw Hex Flange',
      headType: isEn.value ? 'Hex Flange Head' : 'Kepala Heksagonal Berflens (Hex Flange)',
      driveType: isEn.value ? '8 mm Magnetic Hex Socket' : 'Mata Sok Heksagonal 8 mm',
      coating: isEn.value ? 'Ruspert Coating / Class 3 Zinc Electroplate' : 'Ruspert Coating / Class 3 Zinc Electroplate',
      application: isEn.value
        ? 'Lightweight steel roof trusses, webs, and structural bracing connections.'
        : 'Kuda-kuda baja ringan (Truss), web, dan ikatan bracing struktural.',
      sizes: ['#10 x 16 mm', '#10 x 19 mm', '#12 x 20 mm'],
      image: '/assets/pendukung/baut_sds_hex_hd.png',
      description: isEn.value
        ? 'Hexagonal head screw with integrated flange delivering maximal tightening torque via cordless drills and magnetic socket adapters.'
        : 'Baut berkepala heksagonal dengan flens terintegrasi untuk memberikan torsi pengencangan maksimal menggunakan mesin bor dan magnetic socket adapter.'
    },
    {
      id: 'waferhead',
      badge: 'Waferhead Drywall',
      name: isEn.value ? 'Waferhead Screw (Drywall & Partition)' : 'Baut Waferhead (Drywall & Partisi)',
      type: 'Wafer Head Self Drilling Screw',
      headType: isEn.value ? 'Low-Profile Flat Wafer Head' : 'Kepala Ceper Rata Bidang (Flat Wafer Head)',
      driveType: isEn.value ? 'Philips PH2 Cross Driver Bit' : 'Mata Obeng Kembang Philips PH2',
      coating: isEn.value ? 'Zinc Silver Plated' : 'Zinc Silver Plated',
      application: isEn.value
        ? 'Gypsum partition framing, calcium silicate boards, hollow ceiling grids, and thin sheets.'
        : 'Rangka partisi gypsum, kalsiboard, plafon hollow, dan lembaran tipis.',
      sizes: ['#8 x 13 mm', '#8 x 16 mm', '#8 x 19 mm'],
      image: '/assets/pendukung/baut_waferhead_hd.png',
      description: isEn.value
        ? 'Low-profile flat round head that sits flush with gypsum or board surfaces for smooth plastering and paint finishing.'
        : 'Memiliki kepala bulat ceper (low-profile) yang rata dengan permukaan bidang partisi gypsum atau kalsiboard sehingga memudahkan proses plamir dan finishing cat.'
    },
    {
      id: 'sds-roofing-epdm',
      badge: 'Roofing + EPDM',
      name: isEn.value ? 'Roofing / Spandek Screw + EPDM Washer' : 'Baut Roofing / Spandek + Karet EPDM',
      type: 'Roofing Screw with Neoprene Washer',
      headType: isEn.value ? 'Hex Flange + UV-Resistant EPDM Washer' : 'Hex Flange + Ring Karet EPDM Kedap Air',
      driveType: isEn.value ? '8 mm / 10 mm Magnetic Hex Socket' : 'Mata Sok Heksagonal 8 mm / 10 mm',
      coating: isEn.value ? 'Class 3 Ruspert Anti-Corrosion Coating' : 'Ruspert Coating Kelas 3 Tahan Cuaca Ekstrem',
      application: isEn.value
        ? 'Metal tile mounting, corrugated sheets, spandek roofing, and wall cladding.'
        : 'Pemasangan genteng metal, seng gelombang, atap spandek, dan dinding cladding.',
      sizes: ['#12 x 25 mm', '#12 x 45 mm', '#12 x 50 mm', '#12 x 75 mm'],
      image: '/assets/pendukung/baut_roofing_epdm_hd.png',
      description: isEn.value
        ? 'Equipped with heat- and UV-resistant synthetic EPDM rubber washer that seals screw penetrations against rainwater seepage.'
        : 'Dilengkapi ring karet EPDM sintetis tahan panas dan ultraviolet untuk menyegel lubang sekrup secara sempurna, mencegah kebocoran air hujan pada atap gelombang.'
    },
    {
      id: 'dynabolt-anchor',
      badge: 'Concrete Anchor',
      name: 'Dynabolt / Expansion Anchor',
      type: 'Heavy Duty Concrete Anchor',
      headType: isEn.value ? 'Expansion Sleeve + Hex Nut & Washer' : 'Selongsong Ekspansi + Mur Flens & Ring',
      driveType: isEn.value ? 'Wrench / Spanner 10 - 17 mm' : 'Kunci Pas / Ring 10 - 17 mm',
      coating: isEn.value ? 'Yellow / White Zinc Plated' : 'Yellow Zinc Plated / White Zinc',
      application: isEn.value
        ? 'Anchoring lightweight steel column brackets to concrete beams or foundation ring balks.'
        : 'Penjangkaran dudukan bracket tiang baja ringan ke balok beton atau ring balk pondasi.',
      sizes: ['M8 x 65 mm', 'M10 x 75 mm', 'M12 x 100 mm'],
      image: '/assets/pendukung/baut_hub_card_hd.png',
      description: isEn.value
        ? 'Concrete expansion anchor bolt with extreme tensile and shear strength to anchor structural columns and baseplates to concrete.'
        : 'Baut jangkar ekspansi beton berkekuatan geser dan tarik ekstrem untuk mengunci kolom struktur dan base plate baja ringan ke fondasi beton bangunan.'
    }
  ])

  const features = computed<BautFeature[]>(() => [
    {
      title: isEn.value ? 'Jointing' : 'Penyambungan',
      description: isEn.value
        ? 'Facilitates fast, secure jointing without pre-drilling'
        : 'Memudahkan dalam penyambungan',
      icon: '/assets/img/icon/link 1.png'
    },
    {
      title: isEn.value ? 'Easy to Install' : 'Mudah dipasang',
      description: isEn.value
        ? 'Fast driving with high torque retention and no slippage'
        : 'Memudahkan dalam proses pemasangan',
      icon: '/assets/img/icon/setting 1.png'
    },
    {
      title: isEn.value ? 'Material Protection' : 'Plastik Tidak rusak',
      description: isEn.value
        ? 'Specialized fastener profile protects substrate and sheets from tearing'
        : 'Plastik UV tidak berlubang/rusak apabila menggunakan Spring clip-Penjepit Plastik UV',
      icon: '/assets/img/icon/textile 1.png'
    },
    {
      title: isEn.value ? 'More Practical & Durable' : 'Lebih praktis dan tahan lama',
      description: isEn.value
        ? 'Long-term tightening power with reusable fastening durability'
        : 'Lebih praktis dan tahan lama',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      title: isEn.value ? 'Rust Resistant & Long-Lasting' : 'Anti karat dan tahan lama',
      description: isEn.value
        ? 'High quality coated material for corrosion resistance'
        : 'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    }
  ])

  const accessories = computed(() => [
    {
      name: 'Hex Magnetic Nut Setter 8mm',
      subtitle: isEn.value ? 'Drill Socket Bit' : 'Mata Sok Bor',
      desc: isEn.value
        ? 'High-precision magnetic socket bit for cordless drill drivers, preventing screws from dropping during high-elevation work.'
        : 'Mata sok magnetik presisi tinggi untuk mesin bor cordless, mencegah baut oleng atau terlepas saat pemasangan di ketinggian.',
      image: '/assets/pendukung/baut_hub_card_hd.png'
    },
    {
      name: isEn.value ? 'Philips PH2 High Torque Driver Bit' : 'Mata Obeng Philips PH2 High Torque',
      subtitle: isEn.value ? 'Cross Driver Bit' : 'Mata Obeng Plus',
      desc: isEn.value
        ? 'Industrial cross-head driver bit with extra hardening for rapid waferhead screw driving in drywall partitions.'
        : 'Mata obeng plus berstandar industri dengan pengerasan ekstra untuk pemasangan baut waferhead pada rangka partisi.',
      image: '/assets/pendukung/baut_hub_card_hd.png'
    },
    {
      name: isEn.value ? 'EPDM Weather Seal Washer (Spare)' : 'Ring Karet EPDM Weather Seal (Spare)',
      subtitle: isEn.value ? 'Weatherproof Rubber Seal' : 'Seal Karet Weatherproof',
      desc: isEn.value
        ? 'Synthetic rubber washer ring resistant to ozone and heat, maintaining 100% waterproof seal under metal roof screws.'
        : 'Cincin karet sintetis tahan panas dan ozon untuk penggantian seal pada sekrup atap spandek agar kedap air 100%.',
      image: '/assets/pendukung/Group-48096834.jpg'
    }
  ])

  const installationTips = computed(() => isEn.value ? [
    {
      step: '01',
      title: 'Selecting the Appropriate Fastener',
      description: 'Use Hex SDS for main roof trusses, Waferhead for partitions/ceilings, and EPDM Roofing screws for corrugated roof sheets.'
    },
    {
      step: '02',
      title: 'Drill Speed & Torque Calibration',
      description: 'Use a cordless drill with calibrated torque clutch. Avoid extreme rotational speeds that burn drill tips before sheet penetration.'
    },
    {
      step: '03',
      title: 'Perpendicular 90° Driving Angle',
      description: 'Keep the drill bit perpendicular at 90 degrees to the sheet plane to prevent screw slip and avoid scratching the steel coating.'
    },
    {
      step: '04',
      title: 'EPDM Washer Compression Inspection',
      description: 'When fastening roofs, verify the EPDM rubber washer is firmly compressed and spreads evenly without bursting.'
    }
  ] : [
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
      ? 'Supporting Products / Fasteners & Screws - Kencana Lightweight Steel Expert'
      : 'Detail Produk Pendukung / Baut - Kencana Ahlinya Baja Ringan',
    description: isEn.value
      ? 'KENCANA SDS (Self Drilling Screw) and Waferhead fasteners: high-grade screws for steel framing, partitions, and roofing with Ruspert anti-rust coating.'
      : 'Baut SDS (Self Drilling Screw) dan Waferhead KENCANA: baut pengikat baja ringan, partisi, dan atap bermutu tinggi dengan lapisan anti karat Ruspert berstandar SNI.',
    ogImage: '/assets/pendukung/baut_hub_card_hd.png'
  }))

  const showcaseItems = computed(() => [
    {
      id: 'showcase-1',
      badge: 'Baut SDS Hex Flange',
      title: isEn.value ? 'High-Grip Precision SDS Fastener with Hex Head Flange' : 'Baut SDS Hex Flange Berdaya Cengkeram Kuat untuk Kuda-Kuda Baja Ringan',
      image: '/assets/pendukung/baut_showcase_hd_clean.png',
      imageAlt: 'Baut SDS Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Roofing EPDM Washer',
      title: isEn.value ? 'Weatherproof EPDM Rubber Washer Roofing Fastener' : 'Baut Roofing Hex Flange Dilengkapi Ring Karet EPDM Kedap Air',
      image: '/assets/pendukung/baut_roofing_epdm_hd.png',
      imageAlt: 'Baut Roofing EPDM Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Waferhead Drywall',
      title: isEn.value ? 'Flush Low-Profile Waferhead Screw for Drywall Framing' : 'Baut Waferhead Kepala Pipih Rata untuk Rangka Partisi & Plafon',
      image: '/assets/pendukung/baut_waferhead_hd.png',
      imageAlt: 'Baut Waferhead Kencana'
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
