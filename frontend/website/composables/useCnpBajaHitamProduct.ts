import { getNeutralColorSwatches } from '~/composables/useRoofingColors'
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

export const useCnpBajaHitamProduct = () => {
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
    { id: 'ProdukTerkait', label: isEn.value ? 'Related Products' : 'Produk Terkait' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getNeutralColorSwatches()

  // Key metrics 4-column bar matching live site
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Profile Dimensions' : 'Dimensi Profil', value: isEn.value ? 'C100 to C150' : 'C100 s/d C150' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '1.75 – 2.50 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '6 Meters' : '6 Meter' },
    { label: isEn.value ? 'Material' : 'Bahan', value: isEn.value ? 'Black Steel' : 'Baja Hitam' }
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material' : 'Bahan',
      value: isEn.value ? 'Black Steel (Black CNP)' : 'Baja Hitam (CNP Hitam)'
    },
    {
      label: isEn.value ? 'Thickness' : 'Ketebalan',
      value: '1.75 | 1.80 | 2.00 | 2.20 | 2.25 | 2.30 | 2.50 mm'
    },
    {
      label: isEn.value ? 'Profile Dimensions' : 'Profil Dimensi',
      value: 'C100 (100×30×15), C120 (100×50×20), C125 (125×50×20), C150 (150×50×20) mm'
    },
    {
      label: isEn.value ? 'Length' : 'Panjang',
      value: isEn.value ? '6 Meters' : '6 Meter'
    },
    {
      label: isEn.value ? 'Standard Specification' : 'SNI Standar',
      value: 'SNI 07-0052'
    }
  ])

  // Showcase Cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Sag Rod Holes' : 'Lubang Trekstang',
      title: isEn.value ? 'Precision Profile Details' : 'Detail profil presisi',
      description: isEn.value
        ? 'KENCANA Black Steel CNP is produced with factory-made sag rod hole options, eliminating risky and time-consuming manual drilling at heights.'
        : 'CNP Baja Hitam KENCANA diproduksi dengan opsi lubang trekstang bawaan pabrik, meniadakan pekerjaan bor manual di ketinggian yang berisiko dan memakan waktu lama.',
      image: '/assets/struktural/showcase-cnp-baja-lubang-trekstang.webp',
      imageAlt: isEn.value ? 'Factory Precision Sag Rod Holes of KENCANA Black Steel CNP' : 'Dilengkapi Lubang Trekstang Pabrikasi Presisi CNP Baja Hitam KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Industrial Structure' : 'Struktur Industri',
      title: isEn.value ? 'Sturdy & Compression Resistant' : 'Kokoh dan tahan tekan',
      description: isEn.value
        ? 'Cross-sectional rigidity and mild steel thickness up to 3.20 mm ensure roof purlin safety in bearing industrial roof loads, storm winds, and mechanical installations.'
        : 'Kekakuan penampang dan ketebalan baja mild steel hingga 3.20 mm memastikan keamanan gording atap dalam menahan beban atap industri, angin badai, serta beban instalasi mekanikal.',
      image: '/assets/struktural/showcase-cnp-baja-beban-berat.webp',
      imageAlt: isEn.value ? 'Heavy Load Bearing Capacity of KENCANA Black Steel CNP' : 'Daya Dukung Beban Berat Konstruksi Pergudangan CNP Baja Hitam KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Precision C-Profile' : 'Profil C Presisi',
      title: isEn.value ? 'High Load-Bearing Capacity' : 'Daya dukung tinggi',
      description: isEn.value
        ? 'High-quality cold-formed C-channel steel for roof purlin and warehouse wall beam applications.'
        : 'Baja profil C cold-formed berkualitas tinggi untuk aplikasi gording atap dan balok dinding pergudangan.',
      image: '/assets/struktural/showcase-cnp-baja-profil-c.webp',
      imageAlt: isEn.value ? 'Sturdy & Compression Resistant C-Channel Purlin Profile' : 'Profil Gording C-Channel Kokoh & Tahan Tekan CNP Baja Hitam KENCANA',
      fit: 'cover'
    }
  ])

  // Features list
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'More Practical & Faster Installation' : 'Pemasangan lebih praktis & cepat',
      description: isEn.value ? 'Easy installation and speeds up completion time' : 'Pemasangan mudah dan mempercepat waktu pengerjaan',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Economical' : 'Ekonomis',
      description: isEn.value ? 'Due to minimal maintenance' : 'Karena minim perawatan',
      iconName: 'benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'No Painting Required' : 'Tidak perlu dicat',
      description: isEn.value ? 'Because it is already coated with Aluminium-Zinc 100 g/m²' : 'karena sudah dilapisi oleh Aluminium-Seng 100 gram/M2',
      iconName: 'paint 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value ? 'Manufactured with high-quality materials' : 'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Support Holes Available' : 'Terdapat lubang support',
      description: isEn.value ? 'For bolt and sag rod installation (by request)' : 'Untuk pemasangan baut dan trestang (by request)',
      iconName: 'hole 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Weldable Like Conventional CNP' : 'Dapat dilas seperti CNP Konvensional',
      description: isEn.value ? 'Facilitates on-site fabrication using conventional methods' : 'Memudahkan fabrikasi di lapangan sesuai metode konvensional',
      iconName: 'welding-mask 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Complies with SII Standards' : 'Sudah memenuhi standart SII',
      description: isEn.value ? 'For C150 and C120 sizes' : 'Untuk ukuran C150 dan C120',
      iconName: 'certificate 1.png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'CNP 100 (100×30×15 mm)',
      code: 'CNP-100',
      lebarEfektif: isEn.value ? 'Height 100 mm | Flange 30 mm' : 'Tinggi 100 mm | Sayap 30 mm',
      tinggiGelombang: isEn.value ? 'Lip 15 mm' : 'Bibir 15 mm',
      aplikasi: isEn.value ? '6-meter length — Short-span roof purlins and wall framing.' : 'Panjang 6 Meter — Gording atap bentang pendek dan rangka dinding.'
    },
    {
      name: 'CNP 120 (100×50×20 mm)',
      code: 'CNP-120',
      lebarEfektif: isEn.value ? 'Height 100 mm | Flange 50 mm' : 'Tinggi 100 mm | Sayap 50 mm',
      tinggiGelombang: isEn.value ? 'Lip 20 mm' : 'Bibir 20 mm',
      aplikasi: isEn.value ? '6-meter length — Wide-flange purlins for canopies and industrial buildings.' : 'Panjang 6 Meter — Gording sayap lebar untuk kanopi dan gedung industri.'
    },
    {
      name: 'CNP 125 (125×50×20 mm)',
      code: 'CNP-125',
      lebarEfektif: isEn.value ? 'Height 125 mm | Flange 50 mm' : 'Tinggi 125 mm | Sayap 50 mm',
      tinggiGelombang: isEn.value ? 'Lip 20 mm' : 'Bibir 20 mm',
      aplikasi: isEn.value ? '6-meter length — Medium-span purlins for shophouses and warehousing.' : 'Panjang 6 Meter — Gording bentang menengah untuk ruko dan pergudangan.'
    },
    {
      name: 'CNP 150 (150×50×20 mm)',
      code: 'CNP-150',
      lebarEfektif: isEn.value ? 'Height 150 mm | Flange 50 mm' : 'Tinggi 150 mm | Sayap 50 mm',
      tinggiGelombang: isEn.value ? 'Lip 20 mm' : 'Bibir 20 mm',
      aplikasi: isEn.value ? '6-meter length — Main purlin structure for wide-span warehouses and factories.' : 'Panjang 6 Meter — Struktur utama gording pergudangan bentang lebar dan pabrik.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Sag Rod (Trekstang)',
      subtitle: isEn.value ? 'Purlin Weak-Axis Tension Tie Rod' : 'Batang Pengaku Tarik Sumbu Gording',
      image: '/images/products/para-para/acc-trod-clean.png',
      badge: 'Bracing',
      description: isEn.value ? 'Tension rod to maintain straightness along the weak axis of CNP purlin profiles.' : 'Batang pengikat tarik untuk menjaga kelurusan sumbu lemah profil CNP gording.',
      specs: [
        { label: 'Finishing', value: isEn.value ? 'Precision Threaded Steel' : 'Baja Ulir Presisi' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Anti-Deflection Tie Rod' : 'Tie Rod Anti Defleksi' }
      ]
    },
    {
      name: isEn.value ? 'Wide Flange Beam (WF)' : 'Balok Wide Flange (WF)',
      subtitle: isEn.value ? 'Main Structural Steel Frame Portal' : 'Portal Rangka Struktur Baja Utama',
      image: '/assets/struktural/prod-sub-wide-flange.webp',
      badge: 'Portal Frame',
      description: isEn.value ? 'Primary portal frame structure supporting CNP purlins fastened by cleat plates.' : 'Struktur rangka portal utama tempat dudukan CNP bertumpu dan diikat plat cleat.',
      specs: [
        { label: isEn.value ? 'Standard' : 'Standar', value: isEn.value ? 'Structural SNI' : 'SNI Struktural' },
        { label: isEn.value ? 'Type' : 'Tipe', value: 'I-Beam / WF' }
      ]
    },
    {
      name: isEn.value ? 'Grade 8.8 High-Tensile Bolt & Nut' : 'Baut Mur High Tensile Grade 8.8',
      subtitle: isEn.value ? 'High Tightening Torque Structural Bolt' : 'Baut Struktural Torsi Pengencangan Tinggi',
      image: '/assets/pendukung/baut_sds_hex_hd.png',
      badge: 'Fastener',
      description: isEn.value ? 'High-tensile structural bolts to fasten CNP profiles to WF beam cleat plates.' : 'Baut struktural kuat tarik tinggi untuk mengikat profil CNP ke plat kupingan WF.',
      specs: [
        { label: 'Grade', value: 'Grade 8.8 High Tensile' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Steel Construction Joint' : 'Sambungan Konstruksi Baja' }
      ]
    },
    {
      name: isEn.value ? 'Anti-Rust Primer Coating' : 'Cat Primer Meni Anti Karat',
      subtitle: isEn.value ? 'Black Mild Steel Oxidation Protector' : 'Pelindung Oksidasi Mild Steel Hitam',
      image: '/assets/greenhouse/acc-kawat-las.webp',
      badge: 'Anti-Rust',
      description: isEn.value ? 'Base protective coating to prevent oxidation on black mild steel surfaces.' : 'Lapisan pelindung dasar untuk mencegah oksidasi pada permukaan mild steel hitam.',
      specs: [
        { label: isEn.value ? 'Material' : 'Bahan', value: 'Zinc Chromate Primer' },
        { label: isEn.value ? 'Color' : 'Warna', value: isEn.value ? 'Grey / Red Oxide' : 'Abu-Abu / Merah Meni' }
      ]
    }
  ])

  // Installation steps
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure the entire CNP surface has been coated with anti-rust primer before erection begins.',
    'Install purlin cleat plates on the top flange of the WF rafter beam according to design module spacing.',
    'Position KENCANA Black Steel CNP on top of the cleat plates and align sag rod hole directions.',
    'Tighten purlin-to-cleat bolts with standard structural engineering torque.',
    'Install sag rods through support holes and tighten nuts until the purlins are completely level and aligned.'
  ] : [
    'Pastikan seluruh permukaan CNP telah dilapisi cat dasar primer meni sebelum erection dimulai.',
    'Pasang plat kupingan gording (cleat) pada sayap atas balok rafter WF sesuai jarak modul desain.',
    'Posisikan CNP Baja Hitam KENCANA di atas plat cleat dan pastikan arah lubang trekstang sejajar.',
    'Kencangkan baut pengikat gording ke cleat dengan torsi pengencangan standar konstruksi.',
    'Pasang batang trekstang melalui lubang support dan kencangkan mur hingga gording benar-benar lurus waterpass.'
  ])

  const productData = computed(() => ({
    title: 'CNP Baja Hitam',
    category: 'CNP Baja',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Heavy Steel Structure' : 'Rangka Baja Berat',
    subCategoryUrl: '/produk-sub-struktural-rangka-baja-berat',
    heroBgImage: '/assets/struktural/hero-cnp-baja-hitam.webp',
    introBadge: isEn.value ? 'Structural C-Profile with Precision Sag Rod Holes' : 'Profil C Struktural dengan Lubang Trekstang Presisi',
    introHeading: 'CNP Baja',
    introDescription: isEn.value
      ? 'KENCANA Black Steel CNP provides a heavy C-channel steel solution for various construction needs, equipped with sag rod holes for more practical and efficient installation.'
      : 'CNP Baja Hitam KENCANA hadir sebagai solusi baja berat berprofil C untuk berbagai kebutuhan konstruksi, dilengkapi lubang trekstang agar pemasangan lebih praktis dan efisien.',
    sideImage: '/assets/struktural/prod-cnp-baja-clean.png',
    horizontalProductImage: '/assets/struktural/prod-cnp-baja-clean.png',
    technicalBannerBg: '/assets/struktural/exp-kanalum-praktis.jpg',
    technicalBannerText: isEn.value
      ? 'Can be fabricated and adapted to various roof construction requirements.'
      : 'Dapat dibentuk disesuaikan dengan berbagai kebutuhan konstruksi atap.',
    technicalDrawingImage: '/assets/struktural/spek-cnp-baja-hitam.png',
    model3dUrl: '/assets/struktural/Kanal-C.glb',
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
