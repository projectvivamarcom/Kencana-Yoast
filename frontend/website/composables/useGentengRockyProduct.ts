import { getGentengRockyColorSwatches } from '~/composables/useRoofingColors'
import { ref } from 'vue'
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

  const navSections: NavSectionItem[] = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getGentengRockyColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ukuran', value: '(770×800) mm\n(385×800) mm' },
    { label: 'Ketebalan', value: '(0.25 – 0.40) mm' },
  ]

  // Parameter specifications
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G300',
      note: '*Semua tipe genteng dapat dicustom lapisan pasir batuan alam'
    },
    {
      label: 'Finishing',
      value: 'Taburan Pasir Batu Alam Asli'
    },
    {
      label: 'SNI Bahan',
      value: '4096:2007'
    },
    {
      label: 'Sudut Kemiringan',
      value: '5° Maksimal 60°'
    },
    {
      label: 'Lapisan Pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: 'Jarak Reng',
      value: '385 mm (Jarak Reng Standar Presisi)'
    }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Natural Stone Granule',
      title: 'Meredam suara dan panas',
      description:
        'Lapisan butiran batu alam alami yang terikat kuat pada permukaan baja Zinium secara efektif mereduksi kebisingan rintik hujan lebat tropis serta menahan radiasi panas matahari, membuat ruangan di bawahnya jauh lebih sejuk dan hening.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card1.webp',
      imageAlt: 'Genteng Metal Pasir Rocky Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Ganda',
      title: 'Tampungan air lebih luas',
      description:
        'Kombinasi lekukan gelombang yang mampu menampung debit air hujan berkapasitas tinggi serta sistem overlap dengan alur kapiler ganda menjamin atap bebas rembesan dan tidak bocor dalam kondisi cuaca paling ekstrem sekalipun.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card2.webp',
      imageAlt: 'Sambungan Kedap Air Genteng Rocky Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Solid Wave Profile',
      title: 'Kokoh menahan beban air',
      description:
        'Struktur profil berkarakter kuat memberikan ketahanan terhadap beban lentur dan benturan, dilapisi Zinium berkualitas tinggi yang anti karat.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card3.webp',
      imageAlt: 'Daya Alir dan Bentuk Gelombang Genteng Rocky Kencana',
      fit: 'cover'
    }
  ]

  // Features matching live site (Group-48096725-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Pemasangan Cepat & Praktis',
      description: '',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-2',
      title: 'Lebih Ringan & Hemat Struktur',
      description: 'Genteng Beton: ± 60 – 75 kg/m²\nGenteng Rocky KENCANA: ± 10–15 kg/m²',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-3',
      title: 'Anti Bocor & Tahan Karat, Tahan Panas, Redam Suara',
      description: '',
      icon: '/assets/img/icon/shield (6) 1.png'
    },
    {
      id: 'feat-4',
      title: 'Hemat Biaya Pemasangan & Biaya Konstruksi Rangka Atap Hingga 50%',
      description: '',
      icon: '/assets/img/icon/money-2 1 [Vectorized].png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Genteng Rocky 1 Susun (1x4 Daun)',
      code: 'RCK-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 – 25 mm',
      aplikasi: '385 x 800 mm — Praktis untuk atap sudut bervariasi, area kanopi, teras, dan bangunan bernuansa alam.'
    },
    {
      name: 'Genteng Rocky 2 Susun (2x4 Daun)',
      code: 'RCK-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 – 25 mm',
      aplikasi: '770 x 800 mm — Modul terpopuler untuk atap hunian premium, villa, dan perumahan modern, pemasangan lebih efisien.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Nok Genteng Metal Kencana',
      subtitle: 'Bubungan Nok Atap Berpasir / Polos',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Matching Profile',
      description:
        'Penutup bubungan genteng metal dengan taburan pasir batu alam yang serasi dan menutup rapat titik temu atap dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tipe', value: 'Nok Rocky Berpasir / Color' }
      ]
    },
    {
      name: 'Nok Bulat Kencana (Round Ridge)',
      subtitle: 'Bubungan Nok Setengah Lingkaran',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Ridge',
      description:
        'Pilihan nok melengkung aerodinamis memberikan kesan atap klasik tradisional yang rapi dan elegan.',
      specs: [
        { label: 'Lebar Profil', value: '230 mm' },
        { label: 'Finishing', value: 'Matching Warna Pasir' }
      ]
    },
    {
      name: 'Drywall Screw',
      subtitle: 'Sekrup Pengikat Drywall / Gypsum',
      image: '/assets/roofing-walling/aksesoris/drywall-screw.png',
      badge: 'Phosphate Coated',
      description:
        'Sekrup ini biasanya memiliki ulir yang lebih dalam dan titik yang tajam, serta seringkali dilapis fosfat untuk mencegah korosi.',
      specs: [
        { label: 'Ukuran', value: '8 x 3 | 6 x 1 1/2”\n6 x 2 | 6 x 1 1/4”' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan konstruksi reng baja ringan Kencana sudah terpasang lurus dan presisi dengan jarak as-ke-as 385 mm.',
    'Pemasangan Genteng Rocky dimulai dari sisi sudut kanan bawah, kemudian disusun ke arah kiri bawah, dan berlanjut ke baris atasnya.',
    'Rapatkan kuncian alur kapiler pada sayap samping lembaran genteng berpasir untuk mencegah infiltrasi air hujan.',
    'Kencangkan genteng ke reng menggunakan baut SDS ber-ring EPDM pada dasar profil gelombang secara merata dan tidak terlalu kencang.',
    'Tutup bubungan nok dan jurai luar dengan Nok Genteng Rocky Berpasir Kencana agar tercipta perlindungan atap yang rapi dan kedap sempurna.'
  ]

  const productData = {
    title: 'Genteng Rocky',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-rocky.webp',
    introBadge: 'KENCANA Stone Granule Metal Roof',
    introHeading: 'Genteng Metal Berpasir Alami Penahan Panas & Peredam Bising Hujan Tropis',
    introDescription:
      'Finishing pasir batu alam memberikan tekstur khas dan tampilan elegan, sekaligus membantu meredam suara hujan dan panas matahari.',
    sideImage: '/assets/roofing-walling/genteng/genteng-rocky.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/genteng-rocky-banner.jpg',
    technicalBannerText:
      'Genteng Rocky memadukan genteng metal dengan taburan pasir batu alam berkualitas serta sistem alur kapiler overlapping untuk memberikan perlindungan optimal dari risiko kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/genteng/spesifikasi-genteng-rocky.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Rocky.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  }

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
