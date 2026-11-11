import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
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

export const useGentengKlasikProduct = () => {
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
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '800 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '25 mm' },
    { label: isEn.value ? 'Dimensions' : 'Ukuran', value: '(770×800) mm\n(385×800) mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.25 – 0.40) mm' }
  ])

  // Parameter specifications
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G300',
      note: isEn.value ? '*All tile types can be customized with natural stone granule coating' : '*Semua tipe genteng dapat dicustom lapisan pasir batuan alam'
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Bahan',
      value: '4096:2007'
    },
    {
      label: isEn.value ? 'Leaf Type' : 'Tipe Daun',
      value: isEn.value ? '2x4 (8 Leaves) & 1x4 (4 Leaves)' : '2x4 (8 Daun) & 1x4 (4 Daun)'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Maximum 60°' : '5° Maksimal 60°'
    },
    {
      label: isEn.value ? 'Coating Protection' : 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: isEn.value ? 'Batten Spacing' : 'Jarak Reng',
      value: isEn.value ? '385 mm (Standard Precision Batten Spacing)' : '385 mm (Jarak Reng Standar Presisi)'
    }
  ])

  // Showcase Cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: 'Earthquake & Peat Soil Ready',
      title: isEn.value ? 'Dampens Noise and Heat' : 'Meredam suara dan panas',
      description: isEn.value
        ? 'Weighing only 1/10 of conventional concrete or ceramic tiles, KENCANA Classic Tiles significantly reduce building structural load, making them very safe for structures in earthquake-prone zones and peat soils.'
        : 'Dengan berat hanya 1/10 dari genteng beton atau keramik konvensional, Genteng Klasik KENCANA meringankan beban konstruksi bangunan secara signifikan, menjadikannya sangat aman untuk struktur di zona rawan gempa maupun tanah gambut.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card1.webp',
      imageAlt: isEn.value ? 'Wave Profile Detail of Kencana Classic Tile' : 'Detail Profil Gelombang Genteng Klasik Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Anti-Leak Capillary Groove' : 'Alur Kapiler Anti-Bocor',
      title: isEn.value ? 'Wider Water Drainage Capacity' : 'Tampungan air lebih luas',
      description: isEn.value
        ? 'Combines the beauty of traditional Indonesian roof curves with the reliability of modern steel roll-forming technology and side capillary grooves that stop rainwater seepage from capillary action.'
        : 'Menggabungkan keindahan lekuk atap tradisional Nusantara dengan keandalan teknologi pelipatan baja modern dan alur kapiler samping yang memutus rembesan air hujan akibat daya hisap kapilaritas.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card2.webp',
      imageAlt: isEn.value ? 'Interlocking Joint of Kencana Classic Tile' : 'Sambungan Interlocking Genteng Klasik Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Durability & Aesthetics',
      title: isEn.value ? 'Robustly Holds Water Load' : 'Kokoh menahan beban air',
      description: isEn.value
        ? 'Features distinctive curves of traditional Indonesian roof tiles combined with premium quality zinc-aluminium coated steel that is leak-proof and corrosion-resistant for decades.'
        : 'Hadir dengan lekukan khas genteng tradisional nusantara berpadu baja lapis seng-aluminium kualitas prima yang anti bocor dan tahan korosi puluhan tahun.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card3.webp',
      imageAlt: isEn.value ? 'Water Flow Discharge of Kencana Classic Tile' : 'Daya Alir Genteng Klasik Kencana',
      fit: 'cover'
    }
  ])

  // Features matching live site (Group-48096725-scaled.png)
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Fast & Practical Installation' : 'Pemasangan Cepat & Praktis',
      description: '',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Lighter & Structurally Economical' : 'Lebih Ringan & Hemat Struktur',
      description: isEn.value
        ? 'Concrete Tiles: ± 60 – 75 kg/m²\nKENCANA Classic Tiles: ± 10–15 kg/m²'
        : 'Genteng Beton: ± 60 – 75 kg/m²\nGenteng Klasik KENCANA: ± 10–15 kg/m²',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Leak-Proof & Rust-Resistant, Heat-Insulating, Noise-Dampening' : 'Anti Bocor & Tahan Karat, Tahan Panas, Redam Suara',
      description: '',
      icon: '/assets/img/icon/shield (6) 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Save Installation & Roof Truss Construction Costs by Up to 50%' : 'Hemat Biaya Pemasangan & Biaya Konstruksi Rangka Atap Hingga 50%',
      description: '',
      icon: '/assets/img/icon/money-2 1 [Vectorized].png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Genteng Klasik 1 Tier (1x4 Leaves)' : 'Genteng Klasik 1 Susun (1x4 Daun)',
      code: 'KLASIK-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '25 mm',
      aplikasi: isEn.value
        ? '385 x 800 mm — Flexible for various roof angles, residential housing, porch roofs, and canopies.'
        : '385 x 800 mm — Fleksibel untuk bidang atap bersudut bervariasi, perumahan, atap teras, dan kanopi.'
    },
    {
      name: isEn.value ? 'Genteng Klasik 2 Tiers (2x4 Leaves)' : 'Genteng Klasik 2 Susun (2x4 Daun)',
      code: 'KLASIK-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '25 mm',
      aplikasi: isEn.value
        ? '770 x 800 mm — Most popular standard size for main residential roofs, minimizing sheet joints and accelerating installation.'
        : '770 x 800 mm — Ukuran standar terfavorit untuk atap hunian utama, meminimalkan sambungan lembaran dan mempercepat pemasangan.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Kencana Metal Roof Ridge' : 'Nok Genteng Metal Kencana',
      subtitle: isEn.value ? 'Granule Coated / Plain Roof Ridge' : 'Bubungan Nok Atap Berpasir / Polos',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Matching Profile',
      description: isEn.value
        ? 'Metal tile ridge cap designed to snugly seal the peak junctions of Classic tiles from rainwater intrusion.'
        : 'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Klasik dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: isEn.value ? 'Type' : 'Tipe', value: isEn.value ? 'Classic Granule / Color Ridge' : 'Nok Klasik Berpasir / Color' }
      ]
    },
    {
      name: isEn.value ? 'Kencana Round Ridge' : 'Nok Bulat Kencana (Round Ridge)',
      subtitle: isEn.value ? 'Semi-Circular Ridge Cap' : 'Bubungan Nok Setengah Lingkaran',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Ridge',
      description: isEn.value
        ? 'Aerodynamic curved ridge option provides a neat and elegant traditional classic roof appearance.'
        : 'Pilihan nok melengkung aerodinamis memberikan kesan atap klasik tradisional yang rapi dan elegan.',
      specs: [
        { label: isEn.value ? 'Profile Width' : 'Lebar Profil', value: '230 mm' },
        { label: 'Finishing', value: isEn.value ? 'Matching Roof Color' : 'Matching Warna Atap' }
      ]
    },
    {
      name: 'Drywall Screw',
      subtitle: isEn.value ? 'Drywall / Gypsum Fastener Screw' : 'Sekrup Pengikat Drywall / Gypsum',
      image: '/assets/roofing-walling/aksesoris/drywall-screw.png',
      badge: 'Phosphate Coated',
      description: isEn.value
        ? 'These screws typically feature deeper threads and sharp points, often phosphate-coated to prevent corrosion.'
        : 'Sekrup ini biasanya memiliki ulir yang lebih dalam dan titik yang tajam, serta seringkali dilapis fosfat untuk mencegah korosi.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '8 x 3 | 6 x 1 1/2”\n6 x 2 | 6 x 1 1/4”' }
      ]
    }
  ])

  // Step-by-step installation instructions
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure Kencana lightweight steel battens are installed evenly with precision spacing of 385 mm center-to-center.',
    'Install Classic tile sheets starting from the bottom right towards the bottom left, then continue to the rows above.',
    'Ensure interlocking capillary grooves on side flanges nest snugly and securely on the adjacent tile wave.',
    'Fasten tile sheets to battens using SDS screws with EPDM washers into wave valleys evenly.',
    'Install Kencana Ridge Caps or Round Ridge Caps on roof peaks and outer hips with tightly sealed joints.'
  ] : [
    'Pastikan struktur reng baja ringan Kencana terpasang rata dengan jarak presisi 385 mm dari as ke as.',
    'Pemasangan lembaran Genteng Klasik dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke susunan baris di atasnya.',
    'Pastikan alur kapiler interlocking pada sayap samping menumpang dengan sempurna pada lekukan genteng di sebelahnya.',
    'Ikat lembaran genteng pada reng menggunakan sekrup SDS ber-ring EPDM pada dasar lembah gelombang genteng secara merata.',
    'Pasang Nok Genteng Kencana atau Nok Bulat pada pertemuan puncak atap dan jurai luar dengan sambungan yang tertutup rapat.'
  ])

  const productData = computed(() => ({
    title: 'Genteng Klasik',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    subCategory: isEn.value ? 'Roof Tiles' : 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-klasik.webp',
    introBadge: 'KENCANA Classic Metal Roof',
    introHeading: isEn.value
      ? 'Classic Elegant Metal Roof Tile Profile, Ultra-Lightweight & Reliable for Tropical Climates'
      : 'Genteng Metal Profil Klasik Elegan, Sangat Ringan & Andal untuk Iklim Tropis',
    introDescription: isEn.value
      ? 'Features deep corrugated valleys to facilitate rainwater drainage, with an overlapping system that helps minimize leakage risks.'
      : 'Hadir dengan profil cekungan besar untuk membantu mengalirkan air hujan, serta sistem overlapping yang membantu meminimalkan risiko kebocoran.',
    sideImage: '/assets/roofing-walling/genteng/genteng-klasik.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/banner-genteng-klasik.png',
    technicalBannerText: isEn.value
      ? 'Weighing only 1/10 of concrete tiles, KENCANA Classic Metal Tiles are ideal for homes in earthquake-prone areas and peat soils.'
      : 'Dengan bobot hanya 1/10 genteng beton, Genteng Metal Klasik KENCANA cocok untuk hunian di wilayah rawan gempa maupun tanah gambut.',
    technicalDrawingImage: '/assets/roofing-walling/genteng/spesifikasi-genteng-klasik.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Klasik.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  }))

  return {
    productData,
    navSections,
    colorSwatches,
    keyMetrics,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
