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

export const useEcodeckProduct = () => {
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
    { id: 'Tipe', label: 'Tipe & Spesifikasi' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'ProdukTerkait', label: 'Produk Terkait' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '1000 mm' },
    { label: 'Tinggi', value: '45 mm' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.60 - 1.00 mm' },
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ecodeck 1000' },
    { label: 'Lebar Efektif', value: '1000 mm' },
    { label: 'Tinggi', value: '45 mm' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.60 - 1.00 mm' },
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Sirip Connector',
      title: 'Emboss Sirip Pengaku Mengunci Adukan Beton Cor Lebih Rigid',
      description:
        'Motif sirip timbul di sepanjang rusuk gelombang Ecodeck memberikan daya lekat (grip) mekanis yang luar biasa kuat antara plat baja dan beton padat, mencegah terjadinya slip atau lendutan akibat getaran dinamis.',
      image: '/assets/struktural/spek-ecodeck.png',
      imageAlt: 'Diagram Profil Ecodeck 1000 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Hemat Volume Beton',
      title: 'Hemat Cor Beton ±0.0235 m³/m² & Tanpa Perancah Kayu Rumit',
      description:
        'Bentuk lembah gelombang Ecodeck dirancang khusus untuk mengurangi volume semen cor yang terbuang tanpa mengurangi kekuatan kapasitas beban lantai. Pemasangan langsung di atas balok meniadakan kebutuhan tiang bekisting kayu yang banyak.',
      image: '/assets/struktural/prod-sub-decking-ecodeck.webp',
      imageAlt: 'Ecodeck 1000 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Baja High Tensile Zinium',
      title: 'Plat Bondek Baja Zinium Berdaya Topang Beban Tinggi',
      description:
        'Diproduksi dari baja lapis Zinium berkekuatan tarik tinggi untuk menjamin daya topang beban plat lantai beton bentang optimal.',
      image: '/assets/struktural/card-clean-ecodeck.png',
      imageAlt: 'Profil Bersih Ecodeck 1000 Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Motif sirip pengaku sebagai connector',
      description:
        'Dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah di cor. Dapat mencegah adanya getaran atau pergeseran beton',
      iconName: 'right 1.png'
    },
    {
      id: 'feat-2',
      title: 'Menahan luberan air beton cor',
      description: 'menghasilkan beton lebih rapi dan sempurna',
      iconName: 'concrete 1.png'
    },
    {
      id: 'feat-3',
      title: 'Hemat beton hingga 18.31%',
      description: 'Mengurangi kubikasi cor beton secara signifikan',
      iconName: 'money-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Zero Waste Bekisting dan Irit Perancah',
      description: 'Mengurangi kebutuhan kayu bekisting dan tiang perancah',
      iconName: 'house (1) 1.png'
    },
    {
      id: 'feat-5',
      title: 'Sistem sambungan anti rembes ketika pengecoran beton',
      description: 'Mencegah kebocoran pasta semen saat proses pengecoran',
      iconName: 'leaking 1.png'
    },
    {
      id: 'feat-6',
      title: 'Tahan korosi karena dilapisi dengan bahan zinc',
      description: 'Perlindungan maksimal dari lapisan zinc berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Ecodeck 1000 Tebal 0.65 - 0.75 mm',
      code: 'ECODECK-1000-STD',
      lebarEfektif: '1000 mm (1.00 Meter)',
      tinggiGelombang: '45 mm (Sirip Connector)',
      aplikasi: 'Panjang Custom — Lantai 2 rumah tinggal, ruko 3 lantai, dan mezanin komersial hemat cor beton.'
    },
    {
      name: 'Ecodeck 1000 Heavy Duty 1.00 mm',
      code: 'ECODECK-1000-HD',
      lebarEfektif: '1000 mm (1.00 Meter)',
      tinggiGelombang: '45 mm (Sirip Connector)',
      aplikasi: 'Panjang Custom — Gedung bertingkat tinggi, lantai pabrik industri berat, dan area beban bergerak forklift.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'End Stop Ecodeck',
      subtitle: 'Pelat Penutup Tepi Cor Floordeck',
      image: '/assets/struktural/card-clean-endstop.png',
      badge: 'Stop Edge',
      description: 'Pelat penutup tepi floordeck untuk menahan adukan cor semen agar tidak tumpah dan menghasilkan sisi cor rapi.',
      specs: [
        { label: 'Ukuran', value: '80x100 s/d 80x200 mm' },
        { label: 'Panjang', value: 'Maksimum 4.00 Meter' }
      ]
    },
    {
      name: 'Wire Mesh KENCANA U-50',
      subtitle: 'Jaring Baja Las Tulangan Cor SNI',
      image: '/assets/struktural/card-clean-wiremesh.png',
      badge: 'Reinforcement',
      description: 'Jaring kawat baja ulir bermutu tinggi U-50 untuk tulangan susut dan penyebar beban lentur pelat lantai cor.',
      specs: [
        { label: 'Kualitas', value: 'Baja Mutu U-50' },
        { label: 'Diameter', value: 'M4 s/d M12' }
      ]
    },
    {
      name: 'Shear Connector (Stud Bolt)',
      subtitle: 'Baut Stud Angkur Geser Komposit',
      image: '/assets/pendukung/baut.webp',
      badge: 'Stud Bolt',
      description: 'Baut stud berkepala bundar yang dilas menembus floordeck ke sayap atas balok baja WF.',
      specs: [
        { label: 'Fungsi', value: 'Pengunci Komposit Baja-Beton' },
        { label: 'Metode', value: 'Stud Welding' }
      ]
    },
    {
      name: 'Balok Baja Wide Flange (WF)',
      subtitle: 'Balok Tumpuan Rangka Lantai Utama',
      image: '/assets/struktural/prod-sub-wide-flange.webp',
      badge: 'Floor Beam',
      description: 'Balok tumpuan utama struktur tempat lembaran Ecodeck dibentangkan dan dipaku/dilas.',
      specs: [
        { label: 'Standar', value: 'SNI Struktural' },
        { label: 'Daya Dukung', value: 'Momen Lentur Tinggi' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan balok pemikul (balok baja WF atau balok beton) telah terpasang sejajar dan siap menahan beban kerja cor.',
    'Hamparkan lembaran Ecodeck 1000 KENCANA tegak lurus terhadap arah bentang balok tumpuan.',
    'Kunci sambungan tumpuan lembaran ke balok tumpuan menggunakan paku ramset, stud bolt, atau las cantum.',
    'Pasang End Stop pada tepi ujung lembaran untuk mencegah tumpahan spesi beton cair saat pengecoran.',
    'Gelar jaring Wire Mesh U-50 dengan ganjal tahu beton (concrete spacer) sebelum beton cor dituangkan dan diratakan.'
  ]

  const productData = {
    title: 'Ecodeck 1000',
    category: 'Ecodeck',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/decking-hero-bg.png',
    introBadge: 'FLOORDECK KOMPOSIT SIRIP PENGAKU & HEMAT COR BETON',
    introHeading: 'Ecodeck 1000 KENCANA',
    introDescription:
      'Ecodeck KENCANA memiliki motif sirip pengaku sebagai connector yang dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah dicor. Produk ini dapat mencegah adanya getaran atau pergeseran beton, serta menghemat penggunaan adukan cor beton secara signifikan.',
    sideImage: '/assets/struktural/prod-decking-ecodeck-raw.png',
    technicalBannerBg: '/assets/struktural/tech-banner-ecodeck.jpg',
    technicalBannerText:
      'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang',
    technicalDrawingImage: '/assets/struktural/spek-ecodeck.png',
    model3dUrl: '/assets/struktural/Floordeck.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    keyMetrics,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
