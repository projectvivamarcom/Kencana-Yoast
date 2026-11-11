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

export const useGentengToraToraProduct = () => {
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
      badge: 'Deep Wave 25 mm',
      title: isEn.value ? 'Wider Roof Area Drainage Capacity' : 'Tampungan area atap lebih luas',
      description: isEn.value
        ? 'Featuring a curved wave profile with 25 mm depth, KENCANA Tora-Tora Tile provides the highest rainwater holding capacity and discharge flow rate to prevent water overflow on large roof planes during tropical rainy seasons.'
        : 'Memiliki profil lengkung gelombang dengan kedalaman 25 mm, Genteng Tora-Tora KENCANA memberikan kapasitas tampung dan laju alir air hujan terbesar untuk mencegah luapan air pada bidang atap luas di musim hujan tropis.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card1.webp',
      imageAlt: isEn.value ? 'Wave Profile Detail of Kencana Tora-Tora Tile' : 'Detail Profil Gelombang Genteng Tora-Tora Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Interlock Capillary Groove' : 'Alur Kapiler Interlock',
      title: isEn.value ? 'Ultra-Lightweight Profile' : 'Memiliki profil yang ringan',
      description: isEn.value
        ? 'High-precision interlocking capillary groove design on side overlaps withstands strong wind pressure while halting capillary water penetration, keeping residential roofs perfectly protected.'
        : 'Desain alur kapiler interlocking presisi tinggi pada sambungan samping menahan tekanan angin kencang sekaligus menghentikan penetrasi air kapiler, menjadikan atap hunian terlindungi sempurna.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card2.webp',
      imageAlt: isEn.value ? 'Overlap Joint of Kencana Tora-Tora Tile' : 'Sambungan Overlap Genteng Tora-Tora Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Extra Rigid Profile',
      title: isEn.value ? 'Optimal Flow Rate' : 'Daya alir optimal',
      description: isEn.value
        ? 'The combination of robust deep corrugations with Zinium alloy steel delivers exceptional mechanical strength along with rust protection.'
        : 'Kombinasi lekuk gelombang dalam yang kokoh dengan baja paduan Zinium memberikan kekuatan mekanis tinggi sekaligus perlindungan terhadap karat.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card3.webp',
      imageAlt: isEn.value ? 'Water Flow Discharge of Kencana Tora-Tora Tile' : 'Daya Alir Genteng Tora-Tora Kencana',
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
        ? 'Concrete Tiles: ± 60 – 75 kg/m²\nGenteng Tora KENCANA: ± 10–15 kg/m²'
        : 'Genteng Beton: ± 60 – 75 kg/m²\nGenteng Tora KENCANA: ± 10–15 kg/m²',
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
      name: isEn.value ? 'Genteng Tora-Tora 1 Tier (1x4 Leaves)' : 'Genteng Tora-Tora 1 Susun (1x4 Daun)',
      code: 'TRT-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 mm',
      aplikasi: isEn.value
        ? '385 x 800 mm — Ideal for varied roof angles, porch roofs, stepped canopies, and dormer areas.'
        : '385 x 800 mm — Ideal untuk bidang atap sudut variatif, atap teras, kanopi bertingkat, dan area dormer.'
    },
    {
      name: isEn.value ? 'Genteng Tora-Tora 2 Tiers (2x4 Leaves)' : 'Genteng Tora-Tora 2 Susun (2x4 Daun)',
      code: 'TRT-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 mm',
      aplikasi: isEn.value
        ? '770 x 800 mm — Most efficient format for residential roofs and modern housing, enabling faster installation with fewer seams.'
        : '770 x 800 mm — Format paling efisien untuk atap rumah tinggal dan perumahan modern, pemasangan lebih cepat dengan sedikit sambungan.'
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
        ? 'Metal tile ridge cap designed to snugly seal the peak junctions of Tora-Tora tiles from rainwater intrusion.'
        : 'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Tora-Tora dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: isEn.value ? 'Type' : 'Tipe', value: isEn.value ? 'Tora-Tora Granule / Color Ridge' : 'Nok Tora-Tora Berpasir / Color' }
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
    'Ensure Kencana lightweight steel battens are installed straight and rigid with 385 mm center-to-center spacing.',
    'Installation of Tora-Tora tile sheets starts from the bottom right corner towards the bottom left, continuing to the rows above.',
    'Ensure the interlocking capillary groove profile on side flanges nests accurately on the adjacent tile wave.',
    'Fasten tiles to battens using SDS screws with EPDM washers into wave valleys evenly.',
    'Install Kencana Ridge Caps on roof peak lines and external hips to ensure protection against rainwater seepage.'
  ] : [
    'Pastikan struktur reng baja ringan Kencana sudah terpasang lurus dan kaku dengan jarak as-ke-as 385 mm.',
    'Pemasangan lembaran Genteng Tora-Tora dimulai dari sudut kanan bawah menuju kiri bawah, kemudian dilanjutkan ke susunan baris atasnya.',
    'Pastikan profil alur kapiler interlocking pada sayap samping menumpang dengan tepat pada gelombang genteng sebelahnya.',
    'Ikat genteng pada reng menggunakan baut SDS ber-ring EPDM pada dasar lembah gelombang genteng secara merata.',
    'Pasang Nok Genteng Kencana pada garis puncak atap dan jurai luar untuk memastikan perlindungan terhadap rembesan air hujan.'
  ])

  const productData = computed(() => ({
    title: 'Genteng Tora - Tora',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    subCategory: isEn.value ? 'Roof Tiles' : 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-tora-tora.webp',
    introBadge: 'KENCANA Deep Wave High-Capacity Metal Roof',
    introHeading: isEn.value
      ? 'Extra-Deep Valley Metal Roof Tile, Maximum Water Flow & Storm-Lock System'
      : 'Genteng Metal Cekungan Ekstra Besar, Aliran Air Maksimal & Kuncian Anti-Badai',
    introDescription: isEn.value
      ? 'Metal tile weighing 1/10 of concrete tiles, with an interlock overlap system to help prevent leaks. Ideal for earthquake-prone areas and peat soils.'
      : 'Genteng metal berbobot 1/10 dari genteng beton, dengan sistem interlock overlap untuk membantu mencegah kebocoran. Cocok untuk daerah rawan gempa dan bertanah gambut.',
    sideImage: '/assets/roofing-walling/genteng/genteng-toratora.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/banner-genteng-tora-tora.webp',
    technicalBannerText: isEn.value
      ? 'Profiles with deeper valleys discharge larger rainwater volumes, supported by overlapping capillary grooves that help prevent leaks.'
      : 'Profil dengan cekungan lebih besar mampu mengalirkan debit air hujan lebih banyak, didukung alur kapiler overlapping yang membantu mencegah kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/genteng/spek-genteng-tora-tora.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Tora.glb',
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
