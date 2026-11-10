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

export const useGentengToraToraProduct = () => {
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
      badge: 'Deep Wave 25 mm',
      title: 'Tampungan area atap lebih luas',
      description:
        'Memiliki profil lengkung gelombang dengan kedalaman 25 mm, Genteng Tora-Tora KENCANA memberikan kapasitas tampung dan laju alir air hujan terbesar untuk mencegah luapan air pada bidang atap luas di musim hujan tropis.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card1.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Tora-Tora Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Interlock',
      title: 'Memiliki profil yang ringan',
      description:
        'Desain alur kapiler interlocking presisi tinggi pada sambungan samping menahan tekanan angin kencang sekaligus menghentikan penetrasi air kapiler, menjadikan atap hunian terlindungi sempurna.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card2.webp',
      imageAlt: 'Sambungan Overlap Genteng Tora-Tora Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Extra Rigid Profile',
      title: 'Daya alir optimal',
      description:
        'Kombinasi lekuk gelombang dalam yang kokoh dengan baja paduan Zinium memberikan kekuatan mekanis tinggi sekaligus perlindungan terhadap karat.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card3.webp',
      imageAlt: 'Daya Alir Genteng Tora-Tora Kencana',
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
      description: 'Genteng Beton: ± 60 – 75 kg/m²\nGenteng Tora KENCANA: ± 10–15 kg/m²',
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
      name: 'Genteng Tora-Tora 1 Susun (1x4 Daun)',
      code: 'TRT-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 mm',
      aplikasi: '385 x 800 mm — Ideal untuk bidang atap sudut variatif, atap teras, kanopi bertingkat, dan area dormer.'
    },
    {
      name: 'Genteng Tora-Tora 2 Susun (2x4 Daun)',
      code: 'TRT-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 mm',
      aplikasi: '770 x 800 mm — Format paling efisien untuk atap rumah tinggal dan perumahan modern, pemasangan lebih cepat dengan sedikit sambungan.'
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
        'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Tora-Tora dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tipe', value: 'Nok Tora-Tora Berpasir / Color' }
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
    'Pastikan struktur reng baja ringan Kencana sudah terpasang lurus dan kaku dengan jarak as-ke-as 385 mm.',
    'Pemasangan lembaran Genteng Tora-Tora dimulai dari sudut kanan bawah menuju kiri bawah, kemudian dilanjutkan ke susunan baris atasnya.',
    'Pastikan profil alur kapiler interlocking pada sayap samping menumpang dengan tepat pada gelombang genteng sebelahnya.',
    'Ikat genteng pada reng menggunakan baut SDS ber-ring EPDM pada dasar lembah gelombang genteng secara merata.',
    'Pasang Nok Genteng Kencana pada garis puncak atap dan jurai luar untuk memastikan perlindungan terhadap rembesan air hujan.'
  ]

  const productData = {
    title: 'Genteng Tora - Tora',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-tora-tora.webp',
    introBadge: 'KENCANA Deep Wave High-Capacity Metal Roof',
    introHeading: 'Genteng Metal Cekungan Ekstra Besar, Aliran Air Maksimal & Kuncian Anti-Badai',
    introDescription:
      'Genteng metal berbobot 1/10 dari genteng beton, dengan sistem interlock overlap untuk membantu mencegah kebocoran. Cocok untuk daerah rawan gempa dan bertanah gambut.',
    sideImage: '/assets/roofing-walling/genteng/genteng-toratora.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/banner-genteng-tora-tora.webp',
    technicalBannerText:
      'Profil dengan cekungan lebih besar mampu mengalirkan debit air hujan lebih banyak, didukung alur kapiler overlapping yang membantu mencegah kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/genteng/spek-genteng-tora-tora.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Tora.glb',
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
