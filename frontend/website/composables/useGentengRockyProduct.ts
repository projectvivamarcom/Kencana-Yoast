import { getGentengRockyColorSwatches } from '~/composables/useRoofingColors'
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

export const useGentengRockyProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = getGentengRockyColorSwatches()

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
      label: 'Finishing',
      value: isEn.value ? 'Authentic Natural Stone Granule Coating' : 'Taburan Pasir Batu Alam Asli'
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Bahan',
      value: '4096:2007'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Maximum 60°' : '5° Maksimal 60°'
    },
    {
      label: isEn.value ? 'Coating Protection' : 'Lapisan Pelindung',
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
      badge: 'Natural Stone Granule',
      title: isEn.value ? 'Dampens Noise and Heat' : 'Meredam suara dan panas',
      description: isEn.value
        ? 'The natural stone granule coating firmly bonded to the Zinium steel surface effectively reduces tropical heavy rainfall noise and resists solar heat radiation, making the interior cooler and quieter.'
        : 'Lapisan butiran batu alam alami yang terikat kuat pada permukaan baja Zinium secara efektif mereduksi kebisingan rintik hujan lebat tropis serta menahan radiasi panas matahari, membuat ruangan di bawahnya jauh lebih sejuk dan hening.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card1.webp',
      imageAlt: isEn.value ? 'Kencana Rocky Stone-Coated Metal Tile' : 'Genteng Metal Pasir Rocky Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Dual Capillary Grooves' : 'Alur Kapiler Ganda',
      title: isEn.value ? 'Wider Water Drainage Capacity' : 'Tampungan air lebih luas',
      description: isEn.value
        ? 'A combination of wave contours capable of carrying high rainwater discharge volumes and an overlapping system with dual capillary grooves ensures leak-free roofing even in the most extreme weather.'
        : 'Kombinasi lekukan gelombang yang mampu menampung debit air hujan berkapasitas tinggi serta sistem overlap dengan alur kapiler ganda menjamin atap bebas rembesan dan tidak bocor dalam kondisi cuaca paling ekstrem sekalipun.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card2.webp',
      imageAlt: isEn.value ? 'Watertight Overlap Joint of Kencana Rocky Tile' : 'Sambungan Kedap Air Genteng Rocky Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Solid Wave Profile',
      title: isEn.value ? 'Robustly Holds Water Load' : 'Kokoh menahan beban air',
      description: isEn.value
        ? 'A distinctively strong profile provides resilience against bending loads and impacts, coated with high-quality rust-resistant Zinium.'
        : 'Struktur profil berkarakter kuat memberikan ketahanan terhadap beban lentur dan benturan, dilapisi Zinium berkualitas tinggi yang anti karat.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card3.webp',
      imageAlt: isEn.value ? 'Water Flow Discharge and Wave Shape of Kencana Rocky Tile' : 'Daya Alir dan Bentuk Gelombang Genteng Rocky Kencana',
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
        ? 'Concrete Tiles: ± 60 – 75 kg/m²\nGenteng Rocky KENCANA: ± 10–15 kg/m²'
        : 'Genteng Beton: ± 60 – 75 kg/m²\nGenteng Rocky KENCANA: ± 10–15 kg/m²',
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
      name: isEn.value ? 'Genteng Rocky 1 Tier (1x4 Leaves)' : 'Genteng Rocky 1 Susun (1x4 Daun)',
      code: 'RCK-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 – 25 mm',
      aplikasi: isEn.value
        ? '385 x 800 mm — Practical for varied roof angles, canopy areas, porches, and nature-themed structures.'
        : '385 x 800 mm — Praktis untuk atap sudut bervariasi, area kanopi, teras, dan bangunan bernuansa alam.'
    },
    {
      name: isEn.value ? 'Genteng Rocky 2 Tiers (2x4 Leaves)' : 'Genteng Rocky 2 Susun (2x4 Daun)',
      code: 'RCK-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 – 25 mm',
      aplikasi: isEn.value
        ? '770 x 800 mm — Most popular module for premium residences, villas, and modern housing, offering more efficient installation.'
        : '770 x 800 mm — Modul terpopuler untuk atap hunian premium, villa, dan perumahan modern, pemasangan lebih efisien.'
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
        ? 'Metal tile ridge cap with matching natural stone granules that tightly seals roof ridge junctions against wind-driven rainwater.'
        : 'Penutup bubungan genteng metal dengan taburan pasir batu alam yang serasi dan menutup rapat titik temu atap dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: isEn.value ? 'Type' : 'Tipe', value: isEn.value ? 'Rocky Granule / Color Ridge' : 'Nok Rocky Berpasir / Color' }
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
        { label: 'Finishing', value: isEn.value ? 'Matching Granule Color' : 'Matching Warna Pasir' }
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
    'Ensure Kencana lightweight steel battens are installed straight and precisely with 385 mm center-to-center spacing.',
    'Installation of Rocky Tiles starts from the bottom right corner, progressing towards the bottom left, and continuing to the rows above.',
    'Tighten the capillary groove interlocking on side flanges of stone-coated sheets to prevent rainwater infiltration.',
    'Fasten tiles to battens using SDS screws with EPDM washers into wave valleys evenly without overtightening.',
    'Cap ridges and external hips with Kencana Stone-Coated Rocky Ridge to create neat and perfectly watertight roof protection.'
  ] : [
    'Pastikan konstruksi reng baja ringan Kencana sudah terpasang lurus dan presisi dengan jarak as-ke-as 385 mm.',
    'Pemasangan Genteng Rocky dimulai dari sisi sudut kanan bawah, kemudian disusun ke arah kiri bawah, dan berlanjut ke baris atasnya.',
    'Rapatkan kuncian alur kapiler pada sayap samping lembaran genteng berpasir untuk mencegah infiltrasi air hujan.',
    'Kencangkan genteng ke reng menggunakan baut SDS ber-ring EPDM pada dasar profil gelombang secara merata dan tidak terlalu kencang.',
    'Tutup bubungan nok dan jurai luar dengan Nok Genteng Rocky Berpasir Kencana agar tercipta perlindungan atap yang rapi dan kedap sempurna.'
  ])

  const productData = computed(() => ({
    title: 'Genteng Rocky',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    subCategory: isEn.value ? 'Roof Tiles' : 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-rocky.webp',
    introBadge: 'KENCANA Stone Granule Metal Roof',
    introHeading: isEn.value
      ? 'Natural Stone-Coated Metal Roof Tile Resisting Heat & Dampening Tropical Rain Noise'
      : 'Genteng Metal Berpasir Alami Penahan Panas & Peredam Bising Hujan Tropis',
    introDescription: isEn.value
      ? 'Finishing pasir batu alam memberikan tekstur khas dan tampilan elegan, sekaligus membantu meredam suara hujan dan panas matahari.'
      : 'Finishing pasir batu alam memberikan tekstur khas dan tampilan elegan, sekaligus membantu meredam suara hujan dan panas matahari.',
    sideImage: '/assets/roofing-walling/genteng/genteng-rocky.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/genteng-rocky-banner.jpg',
    technicalBannerText: isEn.value
      ? 'Genteng Rocky combines metal tiles with premium natural stone granules and overlapping capillary grooves to deliver optimal leak protection.'
      : 'Genteng Rocky memadukan genteng metal dengan taburan pasir batu alam berkualitas serta sistem alur kapiler overlapping untuk memberikan perlindungan optimal dari risiko kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/genteng/spesifikasi-genteng-rocky.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Rocky.glb',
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
