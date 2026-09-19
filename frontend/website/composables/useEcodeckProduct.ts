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
    { label: 'Tinggi Gelombang', value: '45 mm' },
    { label: 'Hemat Beton', value: '±0.0235 m³/m²' },
    { label: 'Pilihan Tebal', value: '0.60 – 1.00 mm' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ecodeck 1000 Floordeck KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Struktural Decking / Floordeck Plat Bondek' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® / Galvanis High Tensile G550 SNI' },
    { label: 'Lebar Efektif', value: '1000 mm (1.00 Meter)' },
    { label: 'Tinggi Gelombang', value: '45 mm' },
    { label: 'Panjang Lembaran', value: 'Custom sesuai bentang balok proyek (Maksimum 12 Meter)' },
    { label: 'Pilihan Ketebalan', value: '0.60 | 0.65 | 0.70 | 0.75 | 1.00 mm (#TidakTipuTipu)' },
    { label: 'Profil Permukaan', value: 'Motif Sirip Pengaku Embossed Connector Penahan Geser Beton' },
    { label: 'Efisiensi Cor Beton', value: 'Hemat volume cor ±0.0235 m³ per m² luas lantai dibanding cor dak konvensional' },
    { label: 'Fungsi Ganda', value: 'Berfungsi sebagai bekisting permanen sekaligus tulangan positif bawah pelat lantai' },
    { label: 'Aplikasi Proyek', value: 'Lantai bertingkat ruko, gedung perkantoran, rumah tinggal 2 lantai, mezanin pabrik' }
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
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Motif Sirip Pengaku Connector',
      description:
        'Cengkeraman mekanis antara baja dan beton jauh lebih kuat sehingga pelat lantai menjadi satu kesatuan komposit yang kaku.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Hemat Biaya & Waktu Pengecoran',
      description:
        'Mengurangi volume beton cor hingga ±0.0235 m³/m² serta mengeliminasi proses bongkar-pasang bekisting kayu tradisional.',
      iconName: 'Activity'
    },
    {
      id: 'feat-3',
      title: 'Lebar Efektif Luas 1000 mm',
      description:
        'Lebar 1 meter utuh mempercepat proses pemasangan lembaran di lapangan dan mengurangi jumlah sambungan antar lembar.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-4',
      title: 'Tulangan Bawah Permanen',
      description:
        'Menggantikan besi tulangan lentur bawah pelat lantai, sehingga hanya memerlukan tulangan atas (wire mesh) susut.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-5',
      title: 'Tahan Karat & Api',
      description:
        'Lapisan pelindung galvanis berkualitas mencegah korosi di bawah plat lantai dan meningkatkan ketahanan terhadap bahaya kebakaran.',
      iconName: 'Flame'
    },
    {
      id: 'feat-6',
      title: 'Permukaan Bawah Rapi',
      description:
        'Bagian bawah dak lantai tampak rapi dan bersih dengan pola industrial modern yang dapat langsung diekspos tanpa perlu plesteran.',
      iconName: 'Sparkles'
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
      image: '/assets/struktural/prod-sub-decking-endstop.webp',
      badge: 'Stop Edge',
      description: 'Pelat penutup tepi floordeck untuk menahan adukan cor semen agar tidak tumpah dan menghasilkan sisi cor rapi.',
      specs: [
        { label: 'Ukuran', value: '80x100 s/d 80x200 mm' },
        { label: 'Panjang', value: 'Maksimum 4.00 Meter' }
      ]
    },
    {
      name: 'Wire Mesh KENCANA® U-50',
      subtitle: 'Jaring Baja Las Tulangan Cor SNI',
      image: '/assets/struktural/prod-sub-decking-wiremesh.webp',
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
    'Hamparkan lembaran Ecodeck 1000 KENCANA® tegak lurus terhadap arah bentang balok tumpuan.',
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
    subCategoryUrl: '/produk-struktural-rangkaatap',
    heroBgImage: '/assets/img/sub-banner-kencana.png',
    introBadge: 'FLOORDECK KOMPOSIT SIRIP PENGAKU & HEMAT COR BETON',
    introHeading: 'Ecodeck 1000 KENCANA®',
    introDescription:
      'Ecodeck KENCANA memiliki motif sirip pengaku sebagai connector yang dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah dicor. Produk ini dapat mencegah adanya getaran atau pergeseran beton, serta menghemat penggunaan adukan cor beton secara signifikan.',
    sideImage: '/assets/struktural/prod-decking-ecodeck-raw.png',
    technicalBannerBg: '/assets/img/sub-banner-kencana.png',
    technicalBannerText:
      'Dirancang sedemikian rupa dengan lebar efektif 1000 mm, membuat plat lantai ini mudah dipasang dan menghemat volume cor beton.',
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
