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
      bgPattern: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
      description: 'Putih Doff Penolak Panas Maksimal'
    },
    {
      id: 'biru-doff',
      name: 'Biru Doff (Solid Blue)',
      bgPattern: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
      description: 'Biru Doff Sejuk Estetik'
    }
  ]

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '830 mm' },
    { label: 'Ketebalan', value: '10 mm Twin-Wall' },
    { label: 'Peredaman Suhu', value: 'Turun s/d 8°C' },
    { label: 'Bahan Material', value: 'uPVC Premium + UV' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KENCANA® uPVC (Twin-Wall)' },
    { label: 'Bahan Material', value: 'Unplasticized Polyvinyl Chloride (uPVC) Premium' },
    { label: 'Bentuk Profil', value: 'Twin-Wall Dinding Ganda Berongga (Hollow Insulator)' },
    { label: 'Lebar Efektif', value: '830 mm (Lebar Total 885 mm)' },
    { label: 'Ketebalan Total', value: '10 mm (Struktur Sangat Kaku & Kokoh)' },
    { label: 'Panjang Lembaran', value: 'Custom Sesuai Kebutuhan Lapangan' },
    { label: 'Peredaman Panas', value: 'Efektif Menurunkan Suhu Ruang 6°C – 8°C' },
    { label: 'Peredaman Suara', value: 'Meredam Suara Hujan Deras hingga 20 dB (Senyap)' },
    { label: 'Ketahanan Korosi', value: '100% Bebas Karat, Tahan Asam & Garam Pesisir' },
    { label: 'Ketahanan Api', value: 'Self-Extinguishing (Padam Sendiri Saat Terbakar)' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Twin-Wall 10 mm',
      title: 'Struktur Dinding Ganda Berongga Meredam Panas & Suara',
      description:
        'Rongga udara di antara dua lapisan dinding uPVC berfungsi sebagai insulator alami penahan rambatan radiasi matahari serta meredam suara tetesan hujan deras.',
      image: '/assets/roofing-walling/atap/upvc.png',
      imageAlt: 'Atap uPVC Twin Wall Kencana'
    },
    {
      id: 'showcase-2',
      badge: '100% Bebas Karat',
      title: 'Ketahanan Kimia Ekstrem & Udara Pesisir',
      description:
        'Bahan polimer uPVC tahan terhadap uap asam industri kimia, polusi pabrik, dan kadar garam tinggi kawasan pantai tanpa pernah berkarat seumur hidup.',
      image: '/assets/roofing-walling/atap/spek-upvc.png',
      imageAlt: 'Gambar Teknis Profil uPVC Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Meredam Panas Maksimal',
      description:
        'Konstruksi dinding ganda berongga menahan konduksi panas matahari sehingga ruangan di bawahnya tetap dingin dan sejuk alami.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-2',
      title: 'Tidak Berisik Saat Hujan',
      description:
        'Meredam kebisingan suara hantaman air hujan deras hingga 20 dB, menciptakan suasana hunian atau ruang kerja yang tenang dan nyaman.',
      iconName: 'VolumeX'
    },
    {
      id: 'feat-3',
      title: '100% Bebas Karat & Anti Asam',
      description:
        'Kebal dari zat asam kimia, amonia peternakan, serta udara garam pesisir pantai tanpa risiko pelapukan atau korosi.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-4',
      title: 'UV Protection & Stabilizer',
      description:
        'Mengandung formula UV stabilizer premium penangkal radiasi ultraviolet agar lembaran tidak mudah rapuh, pecah, atau berubah warna.',
      iconName: 'Sun'
    },
    {
      id: 'feat-5',
      title: 'Tahan Api (Self-Extinguishing)',
      description:
        'Material uPVC tidak menyebarkan nyala api dan akan padam dengan sendirinya saat sumber api dijauhkan.',
      iconName: 'Flame'
    },
    {
      id: 'feat-6',
      title: 'Kuat Menahan Beban Lentur',
      description:
        'Ketebalan total 10 mm dengan rusuk penguat internal yang padat mampu menahan beban tumpu hingga ratusan kilogram.',
      iconName: 'Sparkles'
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
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Premium uPVC Twin-Wall Series',
    introHeading: 'Atap uPVC Dinding Ganda Berongga Meredam Panas & Suara untuk Kesejukan Maksimal',
    introDescription:
      'KENCANA uPVC adalah atap premium yang terbuat dari bahan material unplasticized polyvinyl chloride (uPVC) berkualitas tinggi berbentuk dinding ganda berongga (twin-wall). Dilengkapi formula UV protection and stabilizer yang efektif mereduksi radiasi panas dan kebisingan suara air hujan deras.',
    sideImage: '/assets/roofing-walling/atap/upvc.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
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

