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
    { label: 'Lebar Efektif', value: '680 mm' },
    { label: 'Tinggi Gelombang', value: '12 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.45 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Econine KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: '9 Gelombang Rapat (High-Density Ribs)' },
    { label: 'Lebar Efektif', value: '680 mm' },
    { label: 'Tinggi Gelombang', value: '12 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.45 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '5°' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: '9 Rusuk Simetris',
      title: 'Distribusi Beban Merata & Kokoh',
      description:
        'Kerapatan 9 gelombang menyebarkan beban secara seimbang di seluruh bentang rangka, mencegah lendutan dan memberikan kekakuan tinggi.',
      image: '/assets/roofing-walling/atap/econine.png',
      imageAlt: 'Atap 9 Gelombang Rapat Econine Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Zinium® Anti-Karat',
      title: 'Perlindungan Maksimal Cuaca Ekstrem',
      description:
        'Dilapisi paduan 55% Aluminium dan 43.5% Seng berstandar SNI yang terbukti tahan terhadap asam hujan tropis dan panas menyengat.',
      image: '/assets/roofing-walling/atap/spesifikasi-5-scaled.png',
      imageAlt: 'Gambar Teknis Profil Econine Kencana'
    }
  ]

  // Features converted from infographic into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: '9 Gelombang Rapat Dinamis',
      description:
        'Kerapatan sembilan gelombang meningkatkan kekakuan lembaran, mencegah lendutan dan lenturan di antara tumpuan rangka gording.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Tahan Cuaca Ekstrem Tropis',
      description:
        'Baja lapis Zinium® memberikan ketahanan superior terhadap panas terik matahari dan asam air hujan Indonesia tanpa korosi.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Estetika Rapi & Simetris',
      description:
        'Profil bergaris ritmis modern yang anggun, sangat ideal diaplikasikan pada kanopi carport, teras rumah, dan fasilitas publik.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-4',
      title: 'Ekonomis & Ringan Struktur',
      description:
        'Bobot lembaran yang ringan meringankan beban konstruksi rangka baja ringan, menghemat total biaya pembangunan.',
      iconName: 'Coins'
    },
    {
      id: 'feat-5',
      title: 'Aliran Air Terarah',
      description:
        'Sembilan jalur lembah gelombang membagi debit air hujan secara merata sehingga limpasan mengalir lancar menuju talang.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-6',
      title: 'Material Tahan Api (Incombustible)',
      description:
        'Material baja tidak menyebarkan kobaran api dan secara aktif memantulkan radiasi panas matahari untuk kenyamanan ruangan.',
      iconName: 'Flame'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Econine 680',
      code: 'ECONINE-680',
      lebarEfektif: '680 mm',
      tinggiGelombang: '12 mm',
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
      name: 'Nok C-Ridge Zinium®',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup nok puncak atap Zinium tahan cuaca ekstrem dan anti karat pelindung pertemuan bidang atap.',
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
        'Flashing tepi kanopi dan pertemuan dinding pelindung cipratan tempias air hujan dengan estetika seragam.',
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
    'Potong lembaran hanya menggunakan gunting baja ringan manual atau nibbler (hindari gerinda potong panas agar lapisan Zinium® tidak rusak).',
    'Pastikan overlap minimal 150-200 mm pada sambungan memanjang jika menggunakan dua lembaran bertingkat.',
    'Kencangkan sekrup secara bertahap dengan torsi pas agar washer karet EPDM menempel sempurna tanpa retak.'
  ]

  const productData = {
    title: 'Econine',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® 9-Rib Series',
    introHeading: 'Atap 9 Gelombang Rapat Dinamis Berdaya Tahan Tinggi untuk Perlindungan Maksimal',
    introDescription:
      'Atap Econine merupakan produk atap baja ringan KENCANA dengan profil 9 gelombang rapat. Dibuat dari material baja mutu tinggi dengan lapisan pelindung Zinium® anti karat, Econine memastikan bangunan Anda tetap aman, sejuk, dan tahan lama dalam berbagai kondisi cuaca ekstrem tropis.',
    sideImage: '/assets/roofing-walling/atap/econine.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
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
