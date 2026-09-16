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

export const useGelombangBulatProduct = () => {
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
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '18 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.40 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Gelombang Bulat KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: 'Sinusoidal (Gelombang Bulat Mulus Timeless)' },
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '18 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.40 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '5°' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Desain Sinusoidal',
      title: 'Estetika Lengkung Timeless & Dinamis',
      description:
        'Profil kurva bulat memberikan sentuhan arsitektur yang luwes dan tidak kaku, sangat serasi untuk hunian klasik tropis, fasilitas publik, dan dinding pelapis.',
      image: '/assets/roofing-walling/atap/gelombang-bulat.png',
      imageAlt: 'Atap Gelombang Bulat Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Aliran Efisien',
      title: 'Pembuangan Air Cepat Tanpa Endapan',
      description:
        'Radius lengkung dasar yang mulus mempercepat pembuangan debit air hujan tanpa ada sudut mati yang berpotensi menampung debu dan lumut.',
      image: '/assets/roofing-walling/atap/spesifikasi-4-2-scaled.png',
      imageAlt: 'Gambar Teknis Profil Gelombang Bulat Kencana'
    }
  ]

  // Features converted from infographic into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Bentuk Bulat Timeless & Luwes',
      description:
        'Garis lengkung halus memberikan kesan arsitektural dinamis, tidak kaku, dan serasi untuk beragam gaya bangunan klasik maupun modern.',
      iconName: 'Waves'
    },
    {
      id: 'feat-2',
      title: 'Pembuangan Air Efisien',
      description:
        'Radius dasar gelombang bulat mempercepat laju curahan air hujan ke talang tanpa ada sudut tajam penahan endapan lumut dan debu.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Distribusi Beban Seimbang',
      description:
        'Geometri kurva melingkar menyerap tegangan mekanis dan beban lentur secara merata di seluruh penampang atap.',
      iconName: 'Shield'
    },
    {
      id: 'feat-4',
      title: 'Self-Cleaning Saat Hujan',
      description:
        'Permukaan melengkung mulus memungkinkan kotoran dan debu tersapu bersih secara alami setiap kali air hujan turun.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-5',
      title: 'Baja High-Tensile Zinium®',
      description:
        'Paduan 55% Aluminium dan seng berstandar SNI memberikan perlindungan korosi jangka panjang pada iklim tropis lembap.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-6',
      title: 'Overlapping Samping Fleksibel',
      description:
        'Dapat ditumpuk 1.5 hingga 2 gelombang untuk menjamin kekedapan air pada berbagai sudut kemiringan atap.',
      iconName: 'Settings2'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Gelombang Bulat 800',
      code: 'GELOMBANG-BULAT-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '18 mm',
      aplikasi:
        'Bangunan peternakan modern, fasilitas pertanian, hunian tropis klasik, kanopi teras, dan cladding arsitektural.'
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
        'Baut SDS berderat tajam dengan washer karet sintetis EPDM elastis untuk mengikat puncak gelombang ke reng tanpa kebocoran.',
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
        'Baut jahit tumpangan samping gelombang bulat untuk mencegah perenggangan sambungan akibat terpaan angin badai.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan' }
      ]
    },
    {
      name: 'Nok Bulat Zinium®',
      subtitle: 'Bubungan Atap Lengkung Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Sinusoidal Cap',
      description:
        'Penutup nok bubungan berprofil lengkung bulat serasi dengan lekuk lembaran atap sinusoidal untuk kekedapan maksimal.',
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
        'Pelindung pertemuan jurai luar dan lisplang samping pencegah tempias air hujan dengan estetika seragam.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan peternakan/hunian serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Terapkan overlap tumpangan minimal 1,5 hingga 2 gelombang samping untuk kemiringan atap di bawah 10 derajat.',
    'Gunakan sekrup SDS pada puncak gelombang dengan pelindung ring EPDM washer untuk mencegah rembesan air.',
    'Hindari menginjak langsung puncak gelombang bulat; gunakan papan pijakan tumpu kayu saat proses perakitan di atap.',
    'Pastikan kelurusan baris sekrup mengikuti garis benang panduan untuk menjaga estetika visual atap tetap rapi.'
  ]

  const productData = {
    title: 'Gelombang Bulat',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Sinusoidal Curve Series',
    introHeading: 'Desain Gelombang Bulat Timeless dengan Kekuatan Ekstra & Pembuangan Air Efisien',
    introDescription:
      'Gelombang atap dengan bentuk bulat memiliki desain yang terkesan luwes dan tidak kaku seperti profil trapesium biasa, sangat ideal untuk desain bangunan yang mengutamakan nilai estetika. Desain kurva sinusoidal memiliki ketahanan lentur prima dan kemampuan penyaluran air hujan yang sangat efisien.',
    sideImage: '/assets/roofing-walling/atap/gelombang-bulat.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-4-2-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/Gelombang-Bulat.glb',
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
