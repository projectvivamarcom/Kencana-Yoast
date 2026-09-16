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
    { label: 'Lebar Efektif', value: '650 mm' },
    { label: 'Tinggi Gelombang', value: '38 mm' },
    { label: 'Tebal Standar', value: '0.35 – 0.60 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Trimlock KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Tipe Sambungan', value: 'Boltless Concealed Fixing (Klip Tersembunyi)' },
    { label: 'Lebar Efektif', value: '650 mm' },
    { label: 'Tinggi Gelombang', value: '38 mm (High Rib Drainase)' },
    { label: 'Ketebalan Lembaran', value: '0.35 mm – 0.60 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '2° (Sudut Kemiringan Sangat Landai)' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Concealed Fixing',
      title: 'Sistem Klip Pengunci Tersembunyi (Boltless)',
      description:
        'Pemasangan atap menggunakan klip penahan khusus tanpa pelubangan baut tembus pada permukaan lembaran, mengeliminasi risiko karat sekrup dan rembesan air.',
      image: '/assets/roofing-walling/atap/trimlock.png',
      imageAlt: 'Atap Boltless Trimlock Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Rusuk Tinggi 38 mm',
      title: 'Kapasitas Drainase & Sudut Sangat Landai',
      description:
        'Ketinggian rusuk 38 mm mampu mengalirkan volume air hujan berkapasitas besar dan dapat dipasang pada atap bentang lebar dengan sudut kemiringan hingga 2 derajat.',
      image: '/assets/roofing-walling/atap/spek-trimlock.png',
      imageAlt: 'Gambar Teknis Profil Trimlock Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Bebas Lubang Sekrup Luar',
      description:
        'Sistem penguncian tersembunyi (concealed fixing) tanpa pelubangan sekrup tembus pada lembaran, menjaga permukaan atap mulus dan terproteksi maksimal.',
      iconName: 'EyeOff'
    },
    {
      id: 'feat-2',
      title: 'Proteksi Anti Bocor 100%',
      description:
        'Tanpa titik penetrasi sekrup pada permukaan atas, mengeliminasi potensi rembesan air hujan dan korosi kepala baut secara total.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Sudut Sangat Landai (Hingga 2°)',
      description:
        'Desain alur rusuk tinggi 38 mm mampu menampung limpasan air deras pada atap bangunan bentang panjang dengan sudut kemiringan sangat landai.',
      iconName: 'SlidersHorizontal'
    },
    {
      id: 'feat-4',
      title: 'Ketahanan Daya Hisap Angin Tinggi',
      description:
        'Klip pengunci baja galvanis mutu tinggi mencengkeram rusuk lembaran secara kokoh dan seragam terhadap terpaan angin badai tropis.',
      iconName: 'Wind'
    },
    {
      id: 'feat-5',
      title: 'Baja High-Tensile G550',
      description:
        'Dibuat dari baja mutu tinggi bertegangan leleh minimum 550 MPa standar SNI, menjamin kekuatan struktural bentang panjang tanpa lendut.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-6',
      title: 'Lapisan Zinium® Anti Karat',
      description:
        'Paduan 55% Aluminium, 43.5% Seng, dan 1.5% Silikon memberikan perlindungan korosi hingga 4x lebih tahan lama dibandingkan seng biasa.',
      iconName: 'Sparkles'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Trimlock 650',
      code: 'TRIMLOCK-650',
      lebarEfektif: '650 mm',
      tinggiGelombang: '38 mm',
      aplikasi:
        'Bangunan industri bentang lebar, pabrik manufaktur, gudang logistik, dan fasilitas komersial bersudut kemiringan landai.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Klip Pengunci Trimlock Zinium®',
      subtitle: 'Klip Penjepit Tersembunyi',
      image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png',
      badge: 'Concealed Clip',
      description:
        'Klip penahan baja mutu tinggi yang mengunci rusuk lembaran secara kokoh ke gording rangka tanpa melubangi atap luar.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium® G550' },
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
      name: 'Nok C-Ridge Zinium®',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap presisi berdaya tahan korosi tinggi yang menjamin kekedapan air di pertemuan puncak atap.',
      specs: [
        { label: 'Material', value: 'Zinium® AZ100 SNI' },
        { label: 'Panjang', value: 'Standar 2.000 mm / Custom' }
      ]
    },
    {
      name: 'Flashing Penutup Zinium®',
      subtitle: 'Lisplang & Wall Flashing',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Proteksi Tampias',
      description:
        'Pelindung perbatasan tepi atap, dinding sopi-sopi, dan lisplang samping pencegah tempias air hujan dengan estetika seragam.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium®' },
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
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Concealed Boltless Series',
    introHeading: 'Atap Boltless Sistem Klip Tersembunyi Bebas Pelubangan Baut untuk Perlindungan Maksimal',
    introDescription:
      'Trimlock hadir sebagai solusi atap baja ringan modern dengan sistem penguncian tersembunyi (concealed fixing) tanpa pelubangan sekrup tembus pada lembaran. Dilengkapi rusuk gelombang tinggi 38 mm, Trimlock memberikan kapasitas drainase air hujan optimal dan dapat diaplikasikan pada atap sudut kemiringan sangat landai hingga 2 derajat.',
    sideImage: '/assets/roofing-walling/atap/trimlock.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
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

