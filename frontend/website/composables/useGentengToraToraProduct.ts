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
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '15 mm' },
    { label: 'Ukuran Daun', value: '385 x 800 mm | 770 x 800 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
  ]

  // Parameter specifications
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G300',
      sublabel: 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: 'Jumlah Daun',
      value: '2 Daun',
      sublabel: '*sesuai pemesanan'
    },
    {
      label: 'Sudut Kemiringan',
      value: '5° Maksimal 60°'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Deep Wave 25 mm',
      title: 'Cekungan Ekstra Besar, Aliran Air Maksimal & Cepat',
      description:
        'Memiliki profil lengkung gelombang dengan kedalaman 25 mm, Genteng Tora-Tora KENCANA memberikan kapasitas tampung dan laju alir air hujan terbesar untuk mencegah luapan air pada bidang atap luas di musim hujan tropis.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-card-tampungan-clean.png',
      imageAlt: 'Detail Profil Gelombang Genteng Tora-Tora Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Interlock',
      title: 'Sambungan Overlap Rapat Anti-Bocor & Anti-Badai',
      description:
        'Desain alur kapiler interlocking presisi tinggi pada sambungan samping menahan tekanan angin kencang sekaligus menghentikan penetrasi air kapiler, menjadikan atap hunian terlindungi sempurna.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlap Genteng Tora-Tora Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Extra Rigid Profile',
      title: 'Profil Gelombang Mantap & Baja Ringan Zinium Prima',
      description:
        'Kombinasi lekuk gelombang dalam yang kokoh dengan baja paduan Zinium memberikan kekuatan mekanis tinggi sekaligus perlindungan terhadap karat.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Genteng Tora-Tora Kencana'
    }
  ]

  // Features matching live site (Group-48096725-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Daya tampung air lebih besar',
      description:
        'Aliran pembuangan limpasan air hujan lebih optimal mencegah genangan dan luapan.',
      icon: '/assets/img/icon/rain (3) 1.png'
    },
    {
      id: 'feat-2',
      title: 'Pemasangan lebih praktis & cepat',
      description:
        'Bobot yang lebih ringan memudahkan pemasangan',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-3',
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-4',
      title: 'Jarak dan panjuang sesuai pesanan',
      description:
        'Jarak dan panjang dapat disesuaikan dengan kebutuhan rangka atap',
      icon: '/assets/img/icon/width 1.png'
    },
    {
      id: 'feat-5',
      title: 'Tahan Karat',
      description:
        'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-6',
      title: 'Bahan yang ringan',
      description:
        'Bobot ekstra ringan mengurangi beban mati struktur rangka bangunan.',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-7',
      title: 'Beragam pilihan warna',
      description:
        'Tersedia beragam pilihan warna elegan yang selaras dengan konsep hunian.',
      icon: '/assets/img/icon/art 1.png'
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
    'Ikat genteng pada reng menggunakan baut SDS Kencana ber-ring EPDM pada dasar lembah gelombang genteng secara merata.',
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
      'Genteng Tora-tora KENCANA dirancang khusus dengan profil cekungan gelombang ekstra besar setinggi 25 mm yang memberikan kapasitas debit aliran air hujan tertinggi di kelasnya. Desain lekukan yang kokoh dan aerodinamis dipadu dengan sistem kuncian overlap mekanis rapat mencegah kebocoran akibat daya kapiler dan terpaan angin badai tropis. Dibuat dari baja lapis Zinium bersertifikasi SNI 4096:2007 yang tahan korosi dan tahan lama.',
    sideImage: '/assets/roofing-walling/genteng/genteng-toratora.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/banner-genteng-tora-tora.webp',
    technicalBannerText:
      'Memiliki profil dengan cekungan lebih besar membuatnya mampu menampung lebih banyak air dengan alur kapiler overlapping yang aman dari kebocoran.',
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
