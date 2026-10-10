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

export const useUpvcProduct = () => {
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

  // uPVC specific color palette (Putih Doff, Biru Doff, Netral)
  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'putih-doff',
      name: 'Putih Doff (Solid White)',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-putih-doff.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
      description: 'Putih Doff Penolak Panas Maksimal'
    },
    {
      id: 'biru-doff',
      name: 'Biru Doff (Solid Blue)',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-biru-bromo.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
      description: 'Biru Doff Sejuk Estetik'
    }
  ]

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Single Layer Tebal', value: '1.20 | 1.50 mm' },
    { label: 'Double Layer Tebal', value: '10 | 11 mm' },
    { label: 'Panjang Maksimum', value: '12 m' },
    { label: 'Sistem', value: 'Interlocking System' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Atap uPVC KENCANA' },
    { label: 'Bahan Material', value: 'Unplasticized Polyvinyl Chloride (uPVC)' },
    { label: 'Sistem', value: 'Interlocking System' },
    { label: 'Single Layer Lebar Efektif', value: '765 mm' },
    { label: 'Single Layer Tinggi Profil', value: '28 mm' },
    { label: 'Single Layer Panjang Maksimum', value: '12 m' },
    { label: 'Single Layer Tebal', value: '1.20 | 1.50 mm' },
    { label: 'Double Layer Lebar Efektif', value: '860 | 750 mm' },
    { label: 'Double Layer Tinggi Profil', value: '45 | 40 mm' },
    { label: 'Double Layer Panjang Maksimum', value: '12 m' },
    { label: 'Double Layer Ketebalan', value: '10 | 11 mm' },
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Insulasi Suhu',
      title: 'Peredam Panas & Suara Alami',
      description:
        'Material uPVC berkualitas tinggi menjaga suhu ruangan tetap sejuk dan meredam suara hujan deras secara signifikan.',
      image: '/assets/roofing-walling/atap/upvc-card-tampungan-clean.png',
      imageAlt: 'Atap uPVC Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Anti Karat',
      title: 'Sambungan Anti-Bocor & Anti-Karat',
      description:
        'Tahan asam, basa, uap kimia, dan korosi udara laut, cocok untuk industri maupun pabrik kimia.',
      image: '/assets/roofing-walling/atap/upvc-card-sambungan-clean.png',
      imageAlt: 'Sambungan Kedap uPVC Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Efisien & Tahan Kimia',
      description:
        'Permukaan licin anti-lumut mempercepat aliran air hujan dan memudahkan pembersihan alami.',
      image: '/assets/roofing-walling/atap/upvc-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir uPVC Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Mudah dipasang',
      description:
        'Mudah dipasangan dan ramah lingkungan',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-2',
      title: 'Sejuk dan tahan terhadap sinar matahari',
      description:
        'Meredam panas sinar matahari menjaga ruangan tetap sejuk',
      iconName: 'cool 1.png'
    },
    {
      id: 'feat-3',
      title: 'Tahan terhadap kebocoran',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran air hujan',
      iconName: 'rain (1) 1.png'
    },
    {
      id: 'feat-4',
      title: 'Daya tampung curah hujan tinggi',
      description:
        'Kapasitas aliran air maksimal untuk curah hujan tinggi',
      iconName: 'rain (3) 1.png'
    },
    {
      id: 'feat-5',
      title: 'Tahan Karat',
      description:
        'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'uPVC Twin-Wall 830',
      code: 'UPVC-TWINWALL-830',
      lebarEfektif: '830 mm',
      tinggiGelombang: '10 mm (Tebal Profil 10mm)',
      aplikasi:
        'Pabrik kimia, gudang pupuk, kanopi hunian mewah, peternakan modern, workshop industri, dan bangunan di pesisir pantai.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) uPVC',
      subtitle: 'Baut Khusus Ber-Ring Weather Seal',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weather Seal Cap',
      description:
        'Sekrup SDS anti karat dilengkapi topi pelindung seal karet uPVC kedap air untuk mencegah celah pada lubang sekrup.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 75 mm' },
        { label: 'Seal Cap', value: 'uPVC Matching Color Cap' }
      ]
    },
    {
      name: 'Nok Bubungan uPVC',
      subtitle: 'Penutup Puncak Atap uPVC',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'uPVC Ridge Cap',
      description:
        'Penutup bubungan berbahan uPVC yang matching profil untuk menutup pertemuan puncak atap sudut landai.',
      specs: [
        { label: 'Material', value: 'uPVC Twin-Wall Matching' },
        { label: 'Warna', value: 'Putih Doff / Biru Doff' }
      ]
    },
    {
      name: 'Flashing Penutup uPVC',
      subtitle: 'Lisplang & Wall Flashing',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Proteksi Tempias',
      description:
        'Pelindung perbatasan dinding dan tepi kanopi pencegah cipratan air hujan dari bahan uPVC serasi.',
      specs: [
        { label: 'Material', value: 'uPVC Anti Karat' },
        { label: 'Finishing', value: 'Matching Color' }
      ]
    },
    {
      name: 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal Barrier Tambahan',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Shield',
      description:
        'Insulasi bubble foil aluminium tambahan untuk ruangan dingin ber-AC dengan kebutuhan efisiensi suhu tinggi.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu Ekstra' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan jarak gording maksimum 1,2 meter untuk menjamin lendutan optimal lembaran uPVC twin-wall.',
    'Bor lubang awal pada puncak gelombang dengan diameter 2-3 mm lebih besar dari diameter sekrup untuk ruang pemuaian termal.',
    'Gunakan sekrup SDS khusus yang dilengkapi topi pelindung seal karet uPVC kedap air.',
    'Kencangkan baut secukupnya hingga seal karet menempel rata tanpa menekan profil secara berlebihan.'
  ]

  const productData = {
    title: 'uPVC',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-upvc.png',
    introBadge: 'KENCANA Premium uPVC Twin-Wall Series',
    introHeading: 'Atap uPVC Dinding Ganda Berongga Meredam Panas & Suara untuk Kesejukan Maksimal',
    introDescription:
      'KENCANA uPVC adalah atap premium yang terbuat dari bahan material unplasticized polyvinyl chloride (uPVC) berkualitas tinggi berbentuk dinding ganda berongga (twin-wall). Dilengkapi formula UV protection and stabilizer yang efektif mereduksi radiasi panas dan kebisingan suara air hujan deras.',
    sideImage: '/assets/roofing-walling/atap/upvc.png',
    technicalBannerBg: '/assets/roofing-walling/atap/atap-upvc-banner.webp',
    technicalBannerBgPosition: 'center right',
    technicalBannerText:
      'Produk ini mampu mereduksi panas dan kebisingan sehingga membuat ruangan tetap sejuk dan nyaman seumur hidup.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-upvc.png',
    model3dUrl: '/assets/roofing-walling/atap/UPVC.glb',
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

