import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { RoofingSpecDetail, RoofingMetric } from '~/types/roofing'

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
    title: isEn.value ? 'Talang System' : 'Talang Sistem',
    category: isEn.value ? 'SUPPORTING' : 'PENDUKUNG',
    parentCategory: isEn.value ? 'Supporting' : 'Pendukung',
    parentCategoryUrl: '/produk-pendukung',
    subCategory: isEn.value ? 'Talang System' : 'Talang Sistem',
    subCategoryUrl: '/products?cat=talang',
    tagline: isEn.value
      ? 'Precision Roof Rainwater Drainage System & Seepage-Free'
      : 'Sistem Pembuangan Air Hujan Atap Presisi & Bebas Rembesan',
    description: isEn.value
      ? 'Gutters are a vital part of a building drainage system. This product consists of a trough or channel extending around the roof perimeter. Its function is to collect rainwater runoff from the roof and channel it to the downpipes directed to the drainage system.'
      : 'Talang merupakan bagian dari sistem pembuangan air suatu bangunan. Produk ini berupa palung atau saluran yang membentang di sekeliling atap. Fungsinya mengumpulkan limpasan air hujan dari atap kemudian menyalurkannya ke pipa bawah air hujan yang dialirkan ke sistem drainase.',
    heroBgImage: '/assets/pendukung/Group-48096458-2-1.png',
    horizontalProductImage: '/assets/pendukung/talang_showcase_hd_clean.png',
    productImage: '/assets/pendukung/talang_showcase_hd_clean.png',
    diagramImage: '/assets/pendukung/pop-up-detail-produk-8.png',
    technicalBannerBg: '/assets/pendukung/Group-48096616-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Featuring lightweight construction, aluminium guttering facilitates effortless installation'
      : 'Memiliki berat yang ringan, talang air bahan aluminium memudahkan pemasangan',
    model3dUrl: '/assets/talang/glb/Talang.glb',
    materialName: 'Zinium® G300',
    materialSub: isEn.value ? '55% Aluminium, 43.5% Zinc, 1.5% Silicon' : '55% Aluminium, 43.5% Seng, 1.5% Silikon',
    sni: '4096:2017',
    panjangMax: isEn.value ? '4 Meters' : '4 Meter',
    lapisanPelindung: 'Zinc – Aluminium',
    youtubeUrl: 'https://www.youtube.com/embed/FpJ1VMfHloM'
  }))

  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '90 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '83 mm' },
    { label: isEn.value ? 'Standard Length' : 'Panjang Standar', value: '4 m' },
    { label: isEn.value ? 'Thickness Options' : 'Pilihan Ketebalan', value: '0.45 | 0.50 mm' },
  ])

  const components = computed(() => [
    {
      id: 'talang',
      name: isEn.value ? 'Gutter (Talang)' : 'Talang (Gutter)',
      subType: isEn.value ? 'Main Roof Gutter Trough' : 'Palung Saluran Utama Atap',
      dimension: '90 mm x 83 mm x 4 m',
      thickness: '0.30 - 0.50 mm',
      role: isEn.value ? 'Collects rainwater runoff smoothly from the roof slopes.' : 'Menampung limpasan air hujan dari bidang atap secara merata.',
      description: isEn.value
        ? 'Trough channel running along the roof perimeter that collects rainwater runoff.'
        : 'Palung atau saluran yang membentang di sekeliling atap, dan mengumpulkan limpasan air hujan dari atap.',
      image: '/assets/talang/talang_main.png'
    },
    {
      id: 'downpipe',
      name: 'Downpipe',
      subType: isEn.value ? 'Vertical Drainage Pipe' : 'Pipa Tegak Saluran Pembuangan',
      dimension: 'Dia. 75 mm / 3" x 4 m',
      thickness: '0.30 - 0.50 mm',
      role: isEn.value ? 'Channels water vertically down from roof gutter to ground drainage.' : 'Menyalurkan air tegak lurus dari talang atas menuju drainase tanah.',
      description: isEn.value
        ? 'Creates a conduit for rainwater to flow from the gutter down to ground drainage.'
        : 'Menciptakan jalur bagi air untuk mengalir dari selokan ke tanah.',
      image: '/assets/talang/down_pipe.png'
    },
    {
      id: 'support-downpipe',
      name: 'Support Downpipe',
      subType: isEn.value ? 'Outlet Funnel Adapter' : 'Corong Adaptor Sambungan',
      dimension: 'Adaptor 90 mm ke 75 mm',
      thickness: '0.30 - 0.50 mm',
      role: isEn.value ? 'Connector adapter bridging gutter trough and vertical downpipe.' : 'Penghubung presisi antara dasar saluran talang dan pipa downpipe.',
      description: isEn.value
        ? 'Adapter connector linking the gutter trough and vertical downpipe.'
        : 'Penghubung antara talang dan downpipe.',
      image: '/assets/talang/down_support.png'
    },
    {
      id: 'elbow',
      name: 'Elbow',
      subType: isEn.value ? 'L-Shaped Pipe Bend' : 'Siku Belokan Pipa 90°',
      dimension: 'Sudut 90° / 45°',
      thickness: '0.30 - 0.50 mm',
      role: isEn.value ? 'Directs water flow smoothly around building corners and walls.' : 'Membelokkan arah aliran air agar merapat rapi ke dinding struktur.',
      description: isEn.value
        ? 'L-shaped elbow fitting directs fluid flow smoothly toward drainage outlets.'
        : 'Menggunakan elbow berbentuk L akan membuat fluida mengalir dengan lancar dan sesuai keinginan.',
      image: '/assets/talang/talang_elbow.png'
    },
    {
      id: 'hanger',
      name: 'Hanger',
      subType: isEn.value ? 'Gutter Locking Clamp' : 'Klem Gantungan Pengunci Rangka',
      dimension: 'Interval 60–80 cm',
      thickness: 'Baja Kokoh Presisi',
      role: isEn.value ? 'Mounts and locks gutter trough firmly to purlins or fascia.' : 'Mengunci palung talang kokoh ke purlin/gording tanpa melendut.',
      description: isEn.value
        ? 'Mounting bracket to firmly secure and lock gutters onto the purlin.'
        : 'Komponen untuk memasang / mengunci talang pada purlin.',
      image: '/assets/talang/hanger.png'
    },
    {
      id: 'endcap',
      name: 'Endcap',
      subType: isEn.value ? 'Side End Closure' : 'Penutup Ujung Saluran',
      dimension: 'Kiri & Kanan (Sepasang)',
      thickness: '0.30 - 0.50 mm',
      role: isEn.value ? 'Caps the left and right gutter ends to prevent leaks and overflows.' : 'Menutup ujung saluran agar air tidak meluap ke lisplang bangunan.',
      description: isEn.value
        ? 'Channel end-stop capping the right and left edges of the gutter.'
        : 'Penutup talang dibagian ujung kanan dan ujung kiri.',
      image: '/assets/talang/endcap.png'
    }
  ])

  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G300'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: 'Panjang Max',
      value: '4 Meter'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ])

  const coreSpecs = computed<SpecItem[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '90 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '83 mm' },
    { label: isEn.value ? 'Standard Length' : 'Panjang Standar', value: '4 m' },
    { label: isEn.value ? 'Thickness Options' : 'Pilihan Ketebalan', value: '0.45 | 0.50 mm', highlight: true },
    { label: isEn.value ? 'Protective Coating' : 'Lapisan Pelindung', value: 'Zinc – Aluminium' },
    { label: isEn.value ? 'Base Material' : 'Bahan Dasar', value: 'Baja Lapis Paduan Aluminium - Seng (BJLAS)' },
    { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Roof Rainwater Drainage System' : 'Sistem Saluran Air Hujan Bangunan' }
  ])

  const colorSwatches = computed(() => [
    { id: 'natural-zinium', name: isEn.value ? 'Natural Zinium (Silver)' : 'Natural Zinium (Silver)', color: '#D1D5DB' },
    { id: 'black-coated', name: isEn.value ? 'Black / Dark Coated' : 'Hitam / Dark Coated', color: '#1E293B' }
  ])

  const features = computed<TalangFeature[]>(() => [
    {
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Galvalume material known for high resistance to rust and corrosion'
        : 'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      title: isEn.value ? 'More Practical & Faster Installation' : 'Pemasangan lebih praktis & cepat',
      description: isEn.value
        ? 'Lighter weight makes installation easier and faster'
        : 'Bobot yang lebih ringan memudahkan pemasangan',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      title: isEn.value ? 'Affordable Price' : 'Harga yang terjangkau',
      description: isEn.value
        ? 'Cost-effective and high-value long-term building investment'
        : 'Ekonomis dan efisien untuk investasi bangunan jangka panjang',
      icon: '/assets/img/icon/money 1.png'
    },
    {
      title: isEn.value ? 'Custom Size Upon Request' : 'Ukuran sesuai permintaan',
      description: 'Custom',
      icon: '/assets/img/icon/width 1.png'
    },
    {
      title: isEn.value ? 'Lightweight Material' : 'Bahan yang ringan',
      description: isEn.value
        ? 'Lightweight material eases installation without overloading structural fascia'
        : 'Bahan yang ringan memudahkan pemasangan dan tidak membebani struktur lisplang',
      icon: '/assets/img/icon/fabric 1.png'
    }
  ])

  const accessories = computed(() => [
    {
      name: isEn.value ? 'Gutter Hanger' : 'Gantungan Talang (Hanger)',
      subtitle: isEn.value ? 'Locking Component' : 'Komponen Pengunci',
      desc: isEn.value
        ? 'Locking bracket securing horizontal gutter channels to roof purlins, preventing sagging under full water loads.'
        : 'Komponen pengunci palung talang horizontal ke rangka purlin/gording atap agar tidak lendut saat terisi volume air penuh.',
      image: '/assets/talang/hanger.png'
    },
    {
      name: isEn.value ? 'Downpipe Nozzle (Support)' : 'Corong Downpipe (Support)',
      subtitle: isEn.value ? 'Drain Connector' : 'Penghubung Saluran',
      desc: isEn.value
        ? 'Funnel adapter bridging the horizontal gutter trough and vertical downpipe for directed rainwater drainage.'
        : 'Corong penghubung antara palung talang horizontal dan pipa tegak downpipe untuk menyalurkan air secara terarah.',
      image: '/assets/talang/down_support.png'
    },
    {
      name: isEn.value ? 'Endcap' : 'Penutup Ujung (Endcap)',
      subtitle: isEn.value ? 'Side End Cap' : 'Tutup Ujung Samping',
      desc: isEn.value
        ? 'Left and right end covers preventing rainwater overflow onto fascia boards and exterior walls.'
        : 'Penutup ujung kiri dan kanan saluran talang untuk mencegah luapan air hujan ke lisplang dan dinding bangunan.',
      image: '/assets/talang/endcap.png'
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
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' }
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

  const showcaseItems = computed(() => [
    {
      id: 'showcase-1',
      badge: 'Palung Saluran Utama',
      title: isEn.value ? 'Main Roof Gutter Trough for High Flow Rainwater Runoff' : 'Palung Saluran Talang Utama Penampung Limpasan Air Hujan Deras',
      image: '/assets/talang/talang_main.png',
      imageAlt: 'Talang Air Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Downpipe Tegak',
      title: isEn.value ? 'Vertical Downpipe Conduit to Ground Drainage' : 'Downpipe Pipa Tegak Penyalur Limpasan Air Menuju Saluran Tanah',
      image: '/assets/talang/down_pipe.png',
      imageAlt: 'Downpipe Talang Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Elbow & Fitting',
      title: isEn.value ? 'Precision L-Shaped Elbow & Gutter Fitting System' : 'Siku Elbow Presisi & Sistem Pengunci Sambungan Anti Bocor',
      image: '/assets/talang/talang_elbow.png',
      imageAlt: 'Elbow Talang Kencana'
    }
  ])

  const talang3dModels = computed(() => [
    {
      id: 'talang',
      name: isEn.value ? 'Talang (Gutter)' : 'Talang (Gutter)',
      nameEn: 'Gutter (Talang)',
      sublabel: isEn.value ? 'Main Roof Gutter Trough' : 'Palung Saluran Utama Atap',
      sublabelEn: 'Main Roof Gutter Trough',
      url: '/assets/talang/glb/Talang.glb',
      specDetails: [
        { label: 'Material', value: 'Zinium® G300' },
        { label: 'SNI Material', value: '4096:2017' },
        { label: 'Panjang Max', value: isEn.value ? '4 Meters' : '4 Meter' },
        { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
      ]
    },
    {
      id: 'downpipe',
      name: 'Downpipe',
      nameEn: 'Downpipe',
      sublabel: isEn.value ? 'Vertical Drainage Pipe' : 'Pipa Tegak Saluran Pembuangan',
      sublabelEn: 'Vertical Drainage Pipe',
      url: '/assets/talang/glb/Downpipe.glb',
      specDetails: [
        { label: 'Material', value: 'Zinium® G300' },
        { label: 'SNI Material', value: '4096:2017' },
        { label: 'Panjang Max', value: isEn.value ? '4 Meters' : '4 Meter' },
        { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
      ]
    },
    {
      id: 'support-downpipe',
      name: 'Support Downpipe',
      nameEn: 'Support Downpipe',
      sublabel: isEn.value ? 'Outlet Funnel Adapter' : 'Corong Adaptor Sambungan',
      sublabelEn: 'Outlet Funnel Adapter',
      url: '/assets/talang/glb/Support%20Downpipe.glb',
      specDetails: [
        { label: 'Material', value: 'Zinium® G300' },
        { label: 'SNI Material', value: '4096:2017' },
        { label: 'Tipe Koneksi', value: 'Adaptor 90 mm ke 75 mm' },
        { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
      ]
    },
    {
      id: 'elbow',
      name: 'Elbow',
      nameEn: 'Elbow',
      sublabel: isEn.value ? 'L-Shaped Pipe Bend' : 'Siku Belokan Pipa 90°',
      sublabelEn: 'L-Shaped Pipe Bend',
      url: '/assets/talang/glb/Elbow.glb',
      specDetails: [
        { label: 'Material', value: 'Zinium® G300' },
        { label: 'SNI Material', value: '4096:2017' },
        { label: 'Sudut Belokan', value: '90°' },
        { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
      ]
    },
    {
      id: 'klem',
      name: isEn.value ? 'Pipe Clamp (Klem)' : 'Klem Pipa (Clamp)',
      nameEn: 'Pipe Clamp (Klem)',
      sublabel: isEn.value ? 'Downpipe Wall Bracket' : 'Pengunci Dinding Pipa Downpipe',
      sublabelEn: 'Downpipe Wall Bracket',
      url: '/assets/talang/glb/Klem.glb',
      specDetails: [
        { label: 'Material', value: 'Zinium® G300' },
        { label: 'SNI Material', value: '4096:2017' },
        { label: 'Fungsi', value: isEn.value ? 'Downpipe Wall Bracket' : 'Klem Pengunci Dinding Pipa' },
        { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
      ]
    },
    {
      id: 'fixing-talang',
      name: isEn.value ? 'Fixing Talang (Hanger)' : 'Fixing Talang (Hanger)',
      nameEn: 'Fixing Talang (Hanger)',
      sublabel: isEn.value ? 'Gutter Purlin Hanger' : 'Klem Gantungan Rangka Talang',
      sublabelEn: 'Gutter Purlin Hanger',
      url: '/assets/talang/glb/Fixing%20Talang.glb',
      specDetails: [
        { label: 'Material', value: 'Zinium® G300' },
        { label: 'SNI Material', value: '4096:2017' },
        { label: 'Fungsi', value: isEn.value ? 'Purlin Mounting Clamp' : 'Gantungan Rangka Purlin' },
        { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
      ]
    },
    {
      id: 'cap-kanan',
      name: isEn.value ? 'Right Endcap (Cap Kanan)' : 'Cap Kanan (Endcap)',
      nameEn: 'Right Endcap (Cap Kanan)',
      sublabel: isEn.value ? 'Right Channel End Stop' : 'Penutup Talang Ujung Kanan',
      sublabelEn: 'Right Channel End Stop',
      url: '/assets/talang/glb/Cap%20Kanan.glb',
      specDetails: [
        { label: 'Material', value: 'Zinium® G300' },
        { label: 'SNI Material', value: '4096:2017' },
        { label: 'Posisi', value: isEn.value ? 'Right End Closure' : 'Penutup Ujung Kanan' },
        { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
      ]
    },
    {
      id: 'cap-kiri',
      name: isEn.value ? 'Left Endcap (Cap Kiri)' : 'Cap Kiri (Endcap)',
      nameEn: 'Left Endcap (Cap Kiri)',
      sublabel: isEn.value ? 'Left Channel End Stop' : 'Penutup Talang Ujung Kiri',
      sublabelEn: 'Left Channel End Stop',
      url: '/assets/talang/glb/Cap%20Kiri.glb',
      specDetails: [
        { label: 'Material', value: 'Zinium® G300' },
        { label: 'SNI Material', value: '4096:2017' },
        { label: 'Posisi', value: isEn.value ? 'Left End Closure' : 'Penutup Ujung Kiri' },
        { label: 'Lapisan pelindung', value: 'Zinc – Aluminium' }
      ]
    }
  ])

  return {
    productInfo,
    keyMetrics,
    specDetails,
    talang3dModels,
    components,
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
