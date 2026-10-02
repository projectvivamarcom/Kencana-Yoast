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

export const useNokAtapLengkungProduct = () => {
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
    { label: 'Lebar Profil', value: '520 mm' },
    { label: 'Tinggi Profil', value: '- mm' },
    { label: 'Panjang', value: '0,55 m' },
    { label: 'Ketebalan', value: '0.25 - 0.35 mm' },
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Nok Lengkung' },
    { label: 'Lebar Profil', value: '520 mm' },
    { label: 'Tinggi Profil', value: '- mm' },
    { label: 'Panjang', value: '0,55 m' },
    { label: 'Ketebalan', value: '0.25 - 0.35 mm' },
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Precision Curved Fit',
      title: 'Solusi Penutup Puncak Sempurna untuk Atap Melengkung',
      description:
        'Dibuat dengan teknologi crimping presisi tinggi, Nok Atap Lengkung dirancang khusus untuk mengikuti lekukan bidang atap busur tanpa perlu dipaksa atau ditekuk manual di lapangan, menjamin hasil rapi dan kedap air.',
      image: '/assets/roofing-walling/aksesoris/spek-nok-atap-lengkung.png',
      imageAlt: 'Diagram Spesifikasi Nok Atap Lengkung Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Weather & Dust Seal',
      title: 'Melindungi Celah Kubah dari Air Hujan & Debu Ekstrem',
      description:
        'Memberikan perlindungan optimal pada puncak kubah dan kanopi lengkung dari terpaan angin badai dan tempias air hujan deras.',
      image: '/assets/roofing-walling/aksesoris/nok-lengkung.png',
      imageAlt: 'Nok Atap Lengkung Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Khusus Konstruksi Atap Lengkung',
      description:
        'Satu-satunya solusi penutup nok yang secara geometris pas dengan profil atap lengkung dan kanopi curved Kencana.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Baja Lapis Zinium SNI 4096:2007',
      description:
        'Material paduan aluminium-seng AZ100 yang kuat, tidak rapuh saat diproses crimping, dan tahan karat puluhan tahun.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Cegah Kebocoran pada Sudut Busur',
      description:
        'Sayap selebar 175 mm pada kedua sisi menutupi gelombang atap dengan rapat, memutus resiko rembesan air tempias.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-4',
      title: 'Tahan Terpaan Angin Kencang',
      description:
        'Bentuk aerodinamis mengikuti kelengkungan kubah sehingga tidak menahan tekanan angin angkat (uplift wind).',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-5',
      title: 'Modul Praktis & Presisi',
      description:
        'Panjang 0.55 meter memudahkan aplikator dalam menyusun tumpangan overlap yang rapi dan seragam di atas busur atap.',
      iconName: 'Feather'
    },
    {
      id: 'feat-6',
      title: 'Pilihan Warna Selaras',
      description:
        'Tersedia dalam varian warna color coated Zinium yang serasi dengan warna lembaran atap lengkung Anda.',
      iconName: 'Sparkles'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Nok Lengkung Standar (0.55M)',
      code: 'NOK-LKG-520-55',
      lebarEfektif: '520 mm',
      tinggiGelombang: 'Crimped',
      aplikasi: 'Panjang 0.55 Meter — Digunakan untuk atap lengkung kanopi perumahan, carport, dan walkway.'
    },
    {
      name: 'Nok Lengkung Custom Radius',
      code: 'NOK-LKG-520-CST',
      lebarEfektif: '520 mm',
      tinggiGelombang: 'Crimped',
      aplikasi: 'Radius kelengkungan custom — Untuk gelanggang olahraga, kubah industri, dan hanggar.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Atap Lengkung Kencana',
      subtitle: 'Model Atap Busur Tanpa Sambungan',
      image: '/assets/roofing-walling/atap/atap-lengkung.png',
      badge: 'Perfect Match',
      description:
        'Lembaran atap gelombang yang diproses lengkung presisi pabrik.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tebal', value: '0.25 - 0.50 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Sekrup pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan konstruksi atap lengkung sudah terpasang stabil dan garis pertemuan puncak busur berada pada posisi yang rata.',
    'Posisikan Nok Atap Lengkung di atas titik puncak dengan bagian melengkung 200 mm berada di tengah.',
    'Berikan overlap tumpangan antar-nok minimal 100 mm searah arah angin.',
    'Kencangkan nok menggunakan sekrup SDS Kencana ber-ring karet EPDM pada kedua sisi sayap horizontal 175 mm.',
    'Periksa kelurusan dan kerapatan seluruh deretan nok agar bebas dari celah kebocoran air hujan.'
  ]

  const productData = {
    title: 'Nok Atap Lengkung',
    category: 'Roofing & Walling',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-atap-lengkung.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: 'Nok Atap Lengkung Penutup Puncak Kubah & Kanopi Melengkung Presisi',
    introDescription:
      'Nok Atap Lengkung KENCANA adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap melengkung. Diproduksi dengan mesin crimping berteknologi tinggi, nok ini dirancang khusus untuk mengikuti profil busur atap atau kanopi lengkung, melindungi bangunan dari debu, tempias air hujan, dan hewan kecil. Terbuat dari baja lapis Zinium bersertifikasi SNI 4096:2007 yang tahan korosi puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-lengkung.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/hero/hero-nok-atap-lengkung.webp',
    technicalBannerText:
      'Menutup celah di puncak atap melengkung, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-atap-lengkung.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Atap-Lengkung.glb',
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

