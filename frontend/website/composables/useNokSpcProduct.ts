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

export const useNokSpcProduct = () => {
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

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Profil', value: '385 mm' },
    { label: 'Tinggi Profil', value: '105 mm' },
    { label: 'Panjang Standar', value: '3 Meter' },
    { label: 'Bahan Material', value: 'Zinium® G300/G550' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Nok SPC KENCANA® (Special Profile Cap)' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) SNI 4096:2007' },
    { label: 'Lapisan Pelindung', value: 'BjLAS AZ100 Resmi Kencana' },
    { label: 'Finishing Permukaan', value: 'Color Coated Premium & Zinium® Natural Spangle' },
    { label: 'Lebar Profil', value: '385 mm' },
    { label: 'Tinggi Profil', value: '105 mm' },
    { label: 'Panjang Standar', value: '3 Meter' },
    { label: 'Pilihan Ketebalan', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' },
    { label: 'Bentuk Geometri', value: 'Trapesium Tegas Modern (Special Cap Profile)' },
    { label: 'Aplikasi Atap', value: 'Atap Industri, Pergudangan, Ruko, dan Bangunan Komersial Modern' },
    { label: 'Sertifikasi Mutu', value: 'SNI 4096:2007 & SNI 8399:2017' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Special Cap Geometry',
      title: 'Geometri Trapesium Tegas Menambah Kekakuan Struktur Nok',
      description:
        'Profil tekukan SPC (Special Profile Cap) memberikan momen inersia yang tinggi sehingga lembaran nok tidak mudah melengkung atau bergetar saat diterpa angin kencang.',
      image: '/assets/roofing-walling/aksesoris/spek-nok-spc.png',
      imageAlt: 'Diagram Spesifikasi Nok SPC Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Total Weather Barrier',
      title: 'Perlindungan Maksimal dari Air Hujan & Debu Lingkungan',
      description:
        'Menutup celah di puncak atap secara rapat dan kuat, menjaga area bawah atap tetap kering, bersih, dan bebas bocor.',
      image: '/assets/roofing-walling/aksesoris/nok-spc.png',
      imageAlt: 'Nok SPC Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Tutup Rapat Celah Bubungan Puncak',
      description:
        'Mencegah air hujan, rembesan embun, dan partikel debu masuk ke dalam ruangan melalui celah antar-atap di puncak.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-2',
      title: 'Profil Trapesium Kokoh & Modern',
      description:
        'Tekukan bertingkat khusus menambah kekakuan mekanis lembaran nok terhadap beban angin dan injakan saat proses instalasi.',
      iconName: 'Layers'
    },
    {
      id: 'feat-3',
      title: 'Baja Lapis Zinium® SNI 4096:2007',
      description:
        'Bahan baku berkualitas tinggi dengan lapisan AZ100 yang memberikan perlindungan karat jangka panjang.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-4',
      title: 'Ukuran Sayap Lebar 385 mm',
      description:
        'Memberikan area penutupan yang luas pada gelombang atap industri bentang lebar sehingga tempias air angin tidak dapat masuk.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-5',
      title: 'Bobot Ringan & Aman Terhadap Gempa',
      description:
        'Beban mati sangat ringan sehingga tidak membebani kuda-kuda maupun gording atap baja ringan.',
      iconName: 'Feather'
    },
    {
      id: 'feat-6',
      title: 'Pilihan Warna Selaras dengan Atap',
      description:
        'Dapat dipesan dengan variasi warna Color Coated Zinium® yang serasi dengan warna atap utama bangunan.',
      iconName: 'Sparkles'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Nok SPC 3M Standar (0.25 – 0.35 mm)',
      code: 'NOK-SPC-385-LGT',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: 'Panjang 3 Meter — Ideal untuk kanopi komersial, ruko, dan bangunan bertingkat.'
    },
    {
      name: 'Nok SPC 3M Heavy Duty (0.40 – 0.50 mm)',
      code: 'NOK-SPC-385-HVY',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: 'Panjang 3 Meter — Ketebalan industri untuk pabrik manufaktur, gudang logistik, dan hanggar.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Atap Ecospan Kencana',
      subtitle: 'Atap Gelombang Industri Populer',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Industrial Match',
      description:
        'Atap gelombang simetris 1000 mm yang sangat cocok menggunakan Nok SPC.',
      specs: [
        { label: 'Lebar Efektif', value: '1000 mm' },
        { label: 'Material', value: 'Zinium® AZ100' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Baut pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan bidang atap pada kedua lereng sudah terpasang lurus dan kaku pada rangka atap.',
    'Posisikan Nok SPC tepat di atas garis puncak dengan sayap 385 mm menutupi kedua lereng secara proporsional.',
    'Berikan jarak overlap sambungan antar-nok minimal 150 mm.',
    'Ikat nok ke rangka reng / gording menggunakan sekrup SDS Kencana ber-ring EPDM pada lekukan dasar profil nok.',
    'Pastikan seluruh deretan nok terpasang kencang, rapi, dan segel washer menempel kedap air.'
  ]

  const productData = {
    title: 'Nok SPC',
    category: 'Struktural Atap',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/produk-struktural-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Roof Accessory System',
    introHeading: 'Nok SPC (Special Profile Cap) Penutup Puncak Atap Tegas & Ekstra Kuat',
    introDescription:
      'Nok SPC KENCANA® adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil. Memiliki profil tekukan trapesium khusus (Special Profile Cap) dengan lebar 385 mm dan tinggi 105 mm, nok ini memberikan kekakuan mekanis tinggi serta tampilan atap modern dan kokoh. Diproduksi dari baja lapis Zinium® bersertifikasi SNI 4096:2007 yang tahan korosi puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-spc.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-spc.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-SPC.glb',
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

