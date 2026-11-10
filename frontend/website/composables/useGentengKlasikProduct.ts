import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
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

export const useGentengKlasikProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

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
      label: 'SNI Bahan',
      value: '4096:2007'
    },
    {
      label: 'Tipe Daun',
      value: '2x4 (8 Daun) & 1x4 (4 Daun)'
    },
    {
      label: 'Sudut Kemiringan',
      value: '5° Maksimal 60°'
    },
    {
      label: 'Lapisan pelindung',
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
      badge: 'Earthquake & Peat Soil Ready',
      title: 'Meredam suara dan panas',
      description:
        'Dengan berat hanya 1/10 dari genteng beton atau keramik konvensional, Genteng Klasik KENCANA meringankan beban konstruksi bangunan secara signifikan, menjadikannya sangat aman untuk struktur di zona rawan gempa maupun tanah gambut.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card1.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Klasik Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Anti-Bocor',
      title: 'Tampungan air lebih luas',
      description:
        'Menggabungkan keindahan lekuk atap tradisional Nusantara dengan keandalan teknologi pelipatan baja modern dan alur kapiler samping yang memutus rembesan air hujan akibat daya hisap kapilaritas.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card2.webp',
      imageAlt: 'Sambungan Interlocking Genteng Klasik Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Durability & Aesthetics',
      title: 'Kokoh menahan beban air',
      description:
        'Hadir dengan lekukan khas genteng tradisional nusantara berpadu baja lapis seng-aluminium kualitas prima yang anti bocor dan tahan korosi puluhan tahun.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card3.webp',
      imageAlt: 'Daya Alir Genteng Klasik Kencana',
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
      description: 'Genteng Beton: ± 60 – 75 kg/m²\nGenteng Klasik KENCANA: ± 10–15 kg/m²',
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
      name: 'Genteng Klasik 1 Susun (1x4 Daun)',
      code: 'KLASIK-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '25 mm',
      aplikasi: '385 x 800 mm — Fleksibel untuk bidang atap bersudut bervariasi, perumahan, atap teras, dan kanopi.'
    },
    {
      name: 'Genteng Klasik 2 Susun (2x4 Daun)',
      code: 'KLASIK-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '25 mm',
      aplikasi: '770 x 800 mm — Ukuran standar terfavorit untuk atap hunian utama, meminimalkan sambungan lembaran dan mempercepat pemasangan.'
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
        'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Klasik dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tipe', value: 'Nok Klasik Berpasir / Color' }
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
        { label: 'Finishing', value: 'Matching Warna Atap' }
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
    'Pastikan struktur reng baja ringan Kencana terpasang rata dengan jarak presisi 385 mm dari as ke as.',
    'Pemasangan lembaran Genteng Klasik dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke susunan baris di atasnya.',
    'Pastikan alur kapiler interlocking pada sayap samping menumpang dengan sempurna pada lekukan genteng di sebelahnya.',
    'Ikat lembaran genteng pada reng menggunakan sekrup SDS ber-ring EPDM pada dasar lembah gelombang genteng secara merata.',
    'Pasang Nok Genteng Kencana atau Nok Bulat pada pertemuan puncak atap dan jurai luar dengan sambungan yang tertutup rapat.'
  ]

  const productData = {
    title: 'Genteng Klasik',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-klasik.webp',
    introBadge: 'KENCANA Classic Metal Roof',
    introHeading: 'Genteng Metal Profil Klasik Elegan, Sangat Ringan & Andal untuk Iklim Tropis',
    introDescription:
      'Hadir dengan profil cekungan besar untuk membantu mengalirkan air hujan, serta sistem overlapping yang membantu meminimalkan risiko kebocoran.',
    sideImage: '/assets/roofing-walling/genteng/genteng-klasik.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/banner-genteng-klasik.png',
    technicalBannerText:
      'Dengan bobot hanya 1/10 genteng beton, Genteng Metal Klasik KENCANA cocok untuk hunian di wilayah rawan gempa maupun tanah gambut.',
    technicalDrawingImage: '/assets/roofing-walling/genteng/spesifikasi-genteng-klasik.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Klasik.glb',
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
