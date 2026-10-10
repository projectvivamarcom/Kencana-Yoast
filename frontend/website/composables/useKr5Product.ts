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

export const useKr5Product = () => {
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
    { label: 'Lebar Efektif', value: '750 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KR 5750' },
    { label: 'Lebar Efektif', value: '750 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // 3-Column Showcase Cards matching Excel & RoofingIntroSection
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Tampungan Luas',
      title: 'Tampungan Area Atap Lebih Luas & Kokoh',
      description:
        'Profil 5 gelombang trapesium efisien yang memberikan keseimbangan optimal antara kapasitas tampung air dan kekuatan struktural.',
      image: '/assets/roofing-walling/atap/kr5-card-tampungan-clean.png',
      imageAlt: 'Atap KR-5 750 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Sambungan Rapat',
      title: 'Sambungan Rapat Anti-Bocor',
      description:
        'Pertautan overlap presisi tinggi menjamin perlindungan menyeluruh dari risiko kebocoran di segala kondisi cuaca.',
      image: '/assets/roofing-walling/atap/kr5-card-sambungan-clean.png',
      imageAlt: 'Sambungan Rapat KR-5 750 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Optimal Tanpa Genangan',
      description:
        'Desain profil lembah mengalirkan debit curah hujan deras secara cepat dan lancar menuju talang.',
      image: '/assets/roofing-walling/atap/kr5-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Optimal KR-5 750 Kencana'
    }
  ]

  // Features matching live website graphic (Group-48096691-1-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Sesuai untuk bentangan lebar',
      description: 'Sesuai untuk bangunan dengan bentangan lebar dan landai (sudut kecil)',
      iconName: 'Warehouse'
    },
    {
      id: 'feat-2',
      title: 'Sistem tumpangan',
      description: 'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      iconName: 'Layers'
    },
    {
      id: 'feat-3',
      title: 'Pengikat tersembunyi',
      description: 'Sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan',
      iconName: 'EyeOff'
    },
    {
      id: 'feat-4',
      title: 'Pemasangan Cepat',
      description: 'Pemasangan cepat dengan hasil akhir rapi dan sejajar',
      iconName: 'Wrench'
    },
    {
      id: 'feat-5',
      title: 'Tahan bocor',
      description: 'Memberikan ketahanan tinggi terhadap kebocoran',
      iconName: 'Umbrella'
    },
    {
      id: 'feat-6',
      title: 'Menahan beban angin yang cukup kuat',
      description: 'Dirancang kokoh menahan terpaan dan beban angin yang cukup kuat',
      iconName: 'Shield'
    },
    {
      id: 'feat-7',
      title: 'Tahan Karat',
      description: 'Memakai bahan yang berkualitas',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-8',
      title: 'Fasilitas Roll On Site (ROS)',
      description: '> 14 M dapat menggunakan ROS',
      iconName: 'Truck'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KR 5750',
      code: 'KR-5-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Perumahan residensial, pergudangan modern, ruko komersial, gedung perkantoran, dan proyek infrastruktur publik.'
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
        'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording tanpa risiko kebocoran.',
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
        'Baut jahit pengunci sayap sambungan overlapping lembaran KR-5 agar saling mengait rapat tanpa celah renggang.',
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
        'Penutup bubungan atap trapesium presisi berdaya tahan korosi tinggi menjamin kerapatan puncak bidang atap.',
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
        'Pelindung sudut tepi dan dinding sopi-sopi untuk estetika rapi dan proteksi tempias air hujan.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.',
    'Kunci sambungan overlap samping dengan sekrup SDS Kencana setiap tumpuan gording reng.',
    'Gunakan penutup bubungan (Nok C-Ridge Zinium) yang kompatibel untuk hasil akhir yang kedap air.',
    'Pastikan ring karet EPDM terpasang pas tanpa terlampau ditekan agar tidak pecah atau bocor.'
  ]

  const productData = {
    title: 'KR 5750',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-kr5.png',
    introBadge: 'KENCANA Flagship Series',
    introHeading: 'Solusi Atap 5 Gelombang Terpopuler dengan Alur Pengaman Anti Bocor Teruji',
    introDescription:
      'Dirancang sebagai solusi atap baja ringan tahan karat dengan profil lima gelombang yang memberikan tampilan rapi dan aliran air hujan yang lebih optimal. Cocok untuk berbagai kebutuhan hunian dan bangunan modern.',
    sideImage: '/assets/roofing-walling/atap/kr5.png',
    technicalBannerBg: '/assets/roofing-walling/atap/kr5-750-banner.webp',
    technicalBannerText:
      'KR 5750 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran pada pemakaian atap.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-4-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/KR5.glb',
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

