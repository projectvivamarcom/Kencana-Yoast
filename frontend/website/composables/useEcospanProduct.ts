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

export const useEcospanProduct = () => {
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
    { label: 'Lebar Efektif', value: '750 mm & 1000 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ecospan (750 & 1000)' },
    { label: 'Lebar Efektif Ecospan 750', value: '750 mm' },
    { label: 'Lebar Efektif Ecospan 1000', value: '1000 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // 3-Column Showcase Cards matching Excel & RoofingIntroSection
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Tampungan area atap lebih efisien',
      image: '/assets/roofing-walling/atap/ecospan.png',
      imageAlt: 'Tampungan area atap lebih efisien Ecospan'
    },
    {
      id: 'showcase-2',
      title: 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/spesifikasi-ecospan-scaled.png',
      imageAlt: 'Sambungan rapat antibocor Ecospan'
    },
    {
      id: 'showcase-3',
      title: 'Pengikat kuat',
      image: '/assets/roofing-walling/atap/ecospan.png',
      imageAlt: 'Pengikat kuat Ecospan'
    }
  ]

  // 9 Features matching live site (Group-48096686-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Sesuai untuk bentangan lebar',
      description:
        'Sesuai untuk bangunan dengan bentangan lebar dan landai (sudut kecil)',
      icon: '/assets/img/icon/warehouse 1.png'
    },
    {
      id: 'feat-2',
      title: 'Sistem tumpangan',
      description:
        'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      icon: '/assets/img/icon/Union-1.png'
    },
    {
      id: 'feat-3',
      title: 'Pengikat tersembunyi',
      description:
        'Sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan',
      icon: '/assets/img/icon/no-vision 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-5',
      title: 'Pemasangan Cepat',
      description:
        'Pemasangan cepat dengan hasil akhir rapi dan sejajar',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-6',
      title: 'Menahan beban angin yang cukup kuat',
      description:
        'Sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.',
      icon: '/assets/img/icon/shield (6) 1.png'
    },
    {
      id: 'feat-7',
      title: 'Dapat Melengkung',
      description:
        'Produk dapat melengkung (tanpa proses crimping) dengan minimal panjang 10 meter',
      icon: '/assets/img/icon/asbestos 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: 'Fasilitas Roll On Site (ROS)',
      description:
        '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    },
    {
      id: 'feat-9',
      title: 'Tahan Karat',
      description:
        'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    }
  ]

  // Modular types list (Ecospan 750 & Ecospan 1000)
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Ecospan 750',
      code: 'ECOSPAN-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Bangunan industri menengah, pabrik, gudang, kanopi ruko, workshop, dan gedung serbaguna berbentang sedang.'
    },
    {
      name: 'Ecospan 1000',
      code: 'ECOSPAN-1000',
      lebarEfektif: '1.000 mm (1 Meter)',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Proyek bentang ekstra lebar, hangar logistik, pabrik skala besar, dan struktur atap lengkung crimping dengan produktivitas tinggi.'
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
        'Sekrup pengebor mandiri bersertifikat dilengkapi washer ring karet sintetis EPDM elastis tahan cuaca tropis pencegah rembesan air baut.',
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
        'Baut jahit pengikat antar rusuk tumpangan (overlapping) samping untuk mencegah perenggangan akibat getaran angin.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan Rusuk' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap trapesium presisi yang menutup pertemuan puncak atap secara rapat dari terpaan air hujan deras.',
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
        'Pelindung perbatasan tepi atap, lisplang samping, dan dinding sopi-sopi pencegah tempias air hujan dengan warna serasi.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gudang/pabrik serta meredam suara hujan deras.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Mulai perakitan dari ujung bawah bidang atap dengan arah tumpangan (overlap) berlawanan dari arah datangnya angin dominan.',
    'Pasang lembaran pertama tegak lurus dengan garis tirisan dan kunci menggunakan baut SDS Kencana pada puncak rusuk gelombang.',
    'Tempatkan lembaran berikutnya dengan memastikan alur kapiler pada rusuk overlap saling menangkup tanpa terjepit.',
    'Pasang baut jahit waferhead pada setiap pertemuan overlap di antara gording untuk menjaga kekedapan jangka panjang.'
  ]

  const productData = {
    title: 'Ecospan (750 & 1000)',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-ecospan.png',
    introBadge: 'KENCANA Wide Span Rib Series',
    introHeading: 'Solusi Atap Bentang Lebar dengan Alur Pengaman Kapiler Anti-Bocor & Fleksibilitas Lengkung',
    introDescription:
      'Menghadirkan fleksibilitas desain atap baja ringan untuk bangunan berbentang luas dan kemiringan landai. Dilengkapi alur pengaman yang membantu meningkatkan perlindungan terhadap kebocoran serta dapat dibentuk melengkung sesuai kebutuhan desain.',
    sideImage: '/assets/roofing-walling/atap/ecospan.png',
    technicalBannerBg: '/assets/roofing-walling/atap/hero/hero-ecospan.png',
    technicalBannerText:
      'Alur pengaman anti bocor serta sistem pengunci overlapping yang presisi untuk perlindungan maksimal bangunan bentang luas.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-ecospan-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecospan.glb',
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
