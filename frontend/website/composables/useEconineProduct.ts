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

export const useEconineProduct = () => {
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

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '765 mm' },
    { label: 'Tinggi Gelombang', value: '15 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Econine 765' },
    { label: 'Lebar Efektif', value: '765 mm' },
    { label: 'Tinggi Gelombang', value: '15 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Beban Merata',
      title: 'Distribusi Beban Merata & 9 Gelombang Kokoh',
      description:
        'Profil 9 gelombang rapat presisi mendistribusikan beban secara merata, kokoh menahan beban bentang dan tidak mudah lentur.',
      image: '/assets/roofing-walling/atap/econine-card-tampungan-clean.png',
      imageAlt: 'Atap 9 Gelombang Rapat Econine Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Overlap Rapat',
      title: 'Sambungan Overlap Rapat Anti-Bocor',
      description:
        'Sistem pertautan sambungan presisi mengunci rapat untuk perlindungan optimal terhadap rembesan air dan tempias angin kencang.',
      image: '/assets/roofing-walling/atap/econine-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlap Rapat Econine Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Aliran Optimal',
      title: 'Daya Alir Optimal & Tahan Cuaca Ekstrem',
      description:
        'Lembah gelombang yang dirancang untuk mempercepat debit pembuangan air hujan lebat secara lancar tanpa endapan.',
      image: '/assets/roofing-walling/atap/econine-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Optimal Econine Kencana'
    }
  ]

  // Features matching live site (Group-48096731-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Desain 9 Gelombang',
      description:
        'Menyediakan daya cengkram lebih kuat serta tampilan rapi dan modern',
      icon: '/assets/img/icon/water-waves 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Ketahanan Super',
      description:
        'Terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.',
      icon: '/assets/img/icon/courage 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: 'Sistem Tali Air Pengaman',
      description:
        'Desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap',
      icon: '/assets/img/icon/stack 1.png'
    },
    {
      id: 'feat-4',
      title: 'Pilihan Warna Beragam',
      description:
        'Hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan Anda',
      icon: '/assets/img/icon/art 1.png'
    },
    {
      id: 'feat-5',
      title: 'Ringan & Mudah Dipasang',
      description:
        'Memudahkan instalasi dan menghemat waktu serta biaya tenaga kerja',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-6',
      title: 'Fasilitas Roll On Site (ROS)',
      description:
        '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Econine 765',
      code: 'ECONINE-680',
      lebarEfektif: '765 mm',
      tinggiGelombang: '15 mm',
      aplikasi:
        'Kanopi carport, teras rumah minimalis, selasar pertokoan, shelter parkir, dan atap hunian modern.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description:
        'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording rangka atap tanpa merusak lembaran.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    },
    {
      name: 'Baut Waferhead SDS Kencana',
      subtitle: 'Baut Jahit Sisi Overlap',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Overlap Stitching',
      description:
        'Baut jahit pengunci sambungan overlap lembaran Econine agar tumpangan saling mengait rapat tanpa renggang.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup nok puncak atap Zinium tahan cuaca ekstrem dan anti karat pelindung pertemuan bidang atap.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Panjang', value: 'Standar 2.000 mm / Custom' }
      ]
    },
    {
      name: 'Flashing Penutup Zinium',
      subtitle: 'Lisplang & Wall Flashing',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Proteksi Tampias',
      description:
        'Flashing tepi kanopi dan pertemuan dinding pelindung cipratan tempias air hujan dengan estetika seragam.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium' },
        { label: 'Finishing', value: 'Matching Profil Warna' }
      ]
    },
    {
      name: 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description:
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan serta meredam suara tetesan air hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Gunakan sekrup SDS setiap dua lembah gelombang pada tumpuan gording luar dan ujung bubungan atap.',
    'Potong lembaran hanya menggunakan gunting baja ringan manual atau nibbler (hindari gerinda potong panas agar lapisan Zinium tidak rusak).',
    'Pastikan overlap minimal 150-200 mm pada sambungan memanjang jika menggunakan dua lembaran bertingkat.',
    'Kencangkan sekrup secara bertahap dengan torsi pas agar washer karet EPDM menempel sempurna tanpa retak.'
  ]

  const productData = {
    title: 'Econine',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-econine.webp',
    introBadge: 'KENCANA 9-Rib Series',
    introHeading: 'Atap 9 Gelombang Rapat Dinamis Berdaya Tahan Tinggi untuk Perlindungan Maksimal',
    introDescription:
      'Atap Econine merupakan produk atap baja ringan KENCANA dengan profil 9 gelombang rapat. Dibuat dari material baja mutu tinggi dengan lapisan pelindung Zinium anti karat, Econine memastikan bangunan Anda tetap aman, sejuk, dan tahan lama dalam berbagai kondisi cuaca ekstrem tropis.',
    sideImage: '/assets/roofing-walling/atap/econine.png',
    technicalBannerBg: '/assets/roofing-walling/atap/econine-banner.webp',
    technicalBannerText:
      'Dirancang untuk memberikan perlindungan maksimal, daya tahan tinggi, dan tampilan yang menawan.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-5-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/Econine.glb',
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
