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

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Genteng Tora-Tora' },
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '15 mm' },
    { label: 'Ukuran 1 Susun', value: '385 x 800 mm' },
    { label: 'Ukuran 2 Susun', value: '770 x 800 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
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
      subtitle: 'Bubungan Nok Genteng Matching Profile',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Matching Profile',
      description:
        'Penutup bubungan genteng metal dengan profil lekukan pas menutup rapat pertemuan puncak genteng Tora-Tora dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tipe', value: 'Nok Tora-Tora Matching Color' }
      ]
    },
    {
      name: 'Nok Bulat Kencana (Round Ridge)',
      subtitle: 'Bubungan Nok Setengah Lingkaran',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Ridge',
      description:
        'Bubungan melengkung aerodinamis memberikan garis puncak atap yang manis dan rapi pada profil genteng bergelombang.',
      specs: [
        { label: 'Lebar Profil', value: '230 mm' },
        { label: 'Finishing', value: 'Matching Warna Atap' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Genteng Metal Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Baut pengikat baja ringan dengan cincin karet washer EPDM tahan sinar matahari untuk menjamin sambungan kedap air.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    },
    {
      name: 'Reng Baja Ringan Kencana (R30 / R32)',
      subtitle: 'Tumpuan Reng Presisi Genteng Metal',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'G550 High-Tensile',
      description:
        'Profil reng Zinium kuat tarik tinggi G550 dengan jarak presisi 385 mm sebagai tumpuan kokoh Genteng Tora-Tora.',
      specs: [
        { label: 'Material', value: 'Baja Ringan G550 SNI' },
        { label: 'Tinggi', value: '30 mm / 32 mm' }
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
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-tora-tora.webp',
    introBadge: 'KENCANA Deep Wave High-Capacity Metal Roof',
    introHeading: 'Genteng Metal Cekungan Ekstra Besar, Aliran Air Maksimal & Kuncian Anti-Badai',
    introDescription:
      'Genteng Tora-tora KENCANA dirancang khusus dengan profil cekungan gelombang ekstra besar setinggi 25 mm yang memberikan kapasitas debit aliran air hujan tertinggi di kelasnya. Desain lekukan yang kokoh dan aerodinamis dipadu dengan sistem kuncian overlap mekanis rapat mencegah kebocoran akibat daya kapiler dan terpaan angin badai tropis. Dibuat dari baja lapis Zinium bersertifikasi SNI 4096:2007 yang tahan korosi dan tahan lama.',
    sideImage: '/assets/roofing-walling/genteng/genteng-toratora.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/hero/hero-tora-tora.webp',
    technicalBannerText:
      'Memiliki profil dengan cekungan lebih besar membuatnya mampu menampung lebih banyak air dengan alur kapiler overlapping yang aman dari kebocoran.',
    technicalDrawingImage: '/assets/img/detil-produk-genteng-tora-tora.webp',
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
