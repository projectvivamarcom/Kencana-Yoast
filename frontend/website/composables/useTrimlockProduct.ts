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

export const useTrimlockProduct = () => {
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
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Trimlock 760' },
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Tinggi Gelombang', value: '30 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Boltless System',
      title: 'Profil Kunci Tanpa Baut Luar',
      description:
        'Sistem pengikat tersembunyi tanpa sekrup yang melubangi atap, eliminasi risiko kebocoran hingga 100%.',
      image: '/assets/roofing-walling/atap/trimlock-card-tampungan-clean.png',
      imageAlt: 'Atap Trimlock Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Interlocking',
      title: 'Sambungan Interlocking Rapat Maksimal',
      description:
        'Profil rusuk saling mengunci kuat menahan terpaan angin badai dan mencegah pergeseran atap.',
      image: '/assets/roofing-walling/atap/trimlock-card-sambungan-clean.png',
      imageAlt: 'Sambungan Interlocking Trimlock Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Optimal Bebas Genangan',
      description:
        'Lembah gelombang lebar dan dalam mempercepat pembuangan air hujan pada kemiringan atap landai.',
      image: '/assets/roofing-walling/atap/trimlock-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Trimlock Kencana'
    }
  ]

  // Features matching live site (Group-48096728-scaled.png)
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
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-3',
      title: 'Pemasangan mudah',
      description:
        'Pemasangan cepat, mudah dan efisien',
      icon: '/assets/img/icon/setting 1.png'
    },
    {
      id: 'feat-4',
      title: 'Sistem tumpangan',
      description:
        'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      icon: '/assets/img/icon/Union-1.png'
    },
    {
      id: 'feat-5',
      title: 'Fasilitas Roll On Site (ROS)',
      description:
        '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    },
    {
      id: 'feat-6',
      title: 'Tahan karat',
      description:
        'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: 'Menahan beban angin yang cukup kuat',
      description:
        'Sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.',
      icon: '/assets/img/icon/shield (6) 1.png'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Trimlock 760',
      code: 'TRIMLOCK-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '30 mm',
      aplikasi:
        'Bangunan industri bentang lebar, pabrik manufaktur, gudang logistik, dan fasilitas komersial.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Klip Pengunci Trimlock Zinium',
      subtitle: 'Klip Penjepit Tersembunyi',
      image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png',
      badge: 'Concealed Clip',
      description:
        'Klip penahan baja mutu tinggi yang mengunci rusuk lembaran secara kokoh ke gording rangka tanpa melubangi atap luar.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium G550' },
        { label: 'Fungsi', value: 'Klip Pengunci Tersembunyi' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Sekrup Pengikat Klip ke Gording',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Coated',
      description:
        'Sekrup pengebor mandiri bersertifikasi dengan lapisan anti karat Ruspert untuk mengikat klip Trimlock ke purlin gording.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 20 mm / 50 mm' },
        { label: 'Lapisan', value: 'Ruspert Anti Karat Tropis' }
      ]
    },
    {
      name: 'Baut Waferhead SDS Kencana',
      subtitle: 'Baut Kepala Pipih Rata',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Low-Profile Head',
      description:
        'Baut berprofil kepala tipis rata yang menjamin tidak timbul tonjolan ganjalan di balik sambungan lembaran atap.',
      specs: [
        { label: 'Tipe Kepala', value: 'Wafer Head Pipih Rata' },
        { label: 'Kelebihan', value: 'Rata Sempurna & Kuat Cengkeram' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap presisi berdaya tahan korosi tinggi yang menjamin kekedapan air di pertemuan puncak atap.',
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
        'Pelindung perbatasan tepi atap, dinding sopi-sopi, dan lisplang samping pencegah tempias air hujan dengan estetika seragam.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan pabrik serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pasang klip pengunci Trimlock pertama pada gording dengan jarak presisi menggunakan sekrup SDS Kencana.',
    'Posisikan lembaran Trimlock pertama dan tekan rusuk atap ke klip pengunci hingga terdengar bunyi klik rapat.',
    'Kaitkan lembaran berikutnya pada rusuk tumpangan dan jepit secara seragam dari ujung bubungan menuju talang air.',
    'Periksa kelurusan garis sambungan dan kekencangan klip pengikat sepanjang bentang atap.'
  ]

  const productData = {
    title: 'Trimlock',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-trimlock.webp',
    introBadge: 'KENCANA Concealed Boltless Series',
    introHeading: 'Atap Boltless Sistem Klip Tersembunyi Bebas Pelubangan Baut untuk Perlindungan Maksimal',
    introDescription:
      'Trimlock 760 hadir sebagai solusi atap baja ringan modern dengan sistem penguncian tersembunyi (concealed fixing) tanpa pelubangan sekrup tembus pada lembaran. Dilengkapi rusuk gelombang tinggi 30 mm dan lebar efektif 760 mm, Trimlock memberikan kapasitas drainase air hujan optimal untuk bangunan bentang lebar.',
    sideImage: '/assets/roofing-walling/atap/trimlock.png',
    technicalBannerBg: '/assets/roofing-walling/atap/trimlock-banner.webp',
    technicalBannerText:
      'Atap dengan sistem penguncian tersembunyi (concealed fixing) tanpa pelubangan sekrup tembus untuk perlindungan maksimal dari kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-trimlock.png',
    model3dUrl: '/assets/roofing-walling/atap/Trimlock.glb',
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

