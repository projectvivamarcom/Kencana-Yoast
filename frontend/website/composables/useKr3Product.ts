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

export const useKr3Product = () => {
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
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Tinggi Gelombang', value: '30 mm' },
    { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KR 3760' },
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Tinggi Gelombang', value: '30 mm' },
    { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan' },
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Debit Ekstra',
      title: 'Kapasitas Debit Limpasan Air Ekstra Besar',
      description:
        'Profil 3 gelombang tinggi kokoh dengan lembah tampungan luas, ideal untuk mengalirkan curah hujan deras pada bentangan atap luas.',
      image: '/assets/roofing-walling/atap/kr3-card-tampungan-clean.png',
      imageAlt: 'Atap KR-3 760 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Overlap Rapat',
      title: 'Sambungan Overlap Rapat & Anti-Bocor',
      description:
        'Sistem sambungan presisi dengan alur interlocking rapat mencegah tempias angin kencang dan rembesan air hujan.',
      image: '/assets/roofing-walling/atap/kr3-card-sambungan-clean.png',
      imageAlt: 'Sistem Overlap KR-3 760 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Kekakuan Tinggi',
      title: 'Kekakuan Struktur & Momen Inersia Tinggi',
      description:
        'Ketahanan lentur superior yang memungkinkan jarak gording lebih lebar tanpa risiko melendut.',
      image: '/assets/roofing-walling/atap/kr3-card-dayaalir-clean.png',
      imageAlt: 'Kekakuan Struktur KR-3 760 Kencana'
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
      name: 'KR 3760',
      code: 'KR-3-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '30 mm (Deep Rib)',
      aplikasi:
        'Bangunan industri bentang lebar, gudang logistik, pabrik dengan debit curah hujan tinggi, dan kanopi komersial sudut landai.'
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
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording rangka atap tanpa rembesan.',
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
        'Baut jahit pengunci sambungan overlap lembaran KR-3 agar tumpangan saling mengait rapat tanpa celah renggang.',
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
        'Penutup nok puncak atap Zinium tahan cuaca ekstrem dan anti karat pelindung pertemuan bidang puncak atap.',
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
        'Flashing tepi atap dan jurai luar pelindung dari tempias air hujan dengan estetika seragam.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu gudang/pabrik serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan jarak gording diperhitungkan secara akurat sesuai ketebalan BMT dan bentang bidang atap KR-3.',
    'Pasang lembaran pertama tegak lurus dengan garis tirisan dan kunci baut SDS pada puncak rusuk gelombang.',
    'Cek alur kapiler sambungan overlap agar tidak terjepit atau melintir saat sekrup dikencangkan.',
    'Pasang sekrup jahit waferhead di antara bentang gording untuk memastikan sambungan tumpangan terkunci rapat.'
  ]

  const productData = {
    title: 'KR 3760',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-kr3.webp',
    introBadge: 'KENCANA Deep Rib Series',
    introHeading: 'Tinggi Gelombang 30 mm dengan Kapasitas Debit Air Sangat Besar & Rusuk Penguat Tengah',
    introDescription:
      'Memiliki tinggi gelombang 30 mm dengan 3 rusuk utama membuat KR-3 memiliki daya tampung air limpasan yang sangat lega. Dilengkapi profil garis penguat pada bagian tengah bidang bawah gelombang sehingga struktur atap jauh lebih kaku dan tahan lendut. Alur pengaman pada bagian overlapping mencegah kebocoran air secara optimal.',
    sideImage: '/assets/roofing-walling/atap/kr3.png',
    technicalBannerBg: '/assets/roofing-walling/atap/kr3-760-banner.webp',
    technicalBannerText:
      'Memiliki profil garis pada bagian tengah sehingga membuat profil atap ini lebih kuat dan aman dari limpasan debit air hujan deras.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-2-2-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/kr3.png',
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
