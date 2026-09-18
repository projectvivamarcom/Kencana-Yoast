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

export const useGentengKlasikProduct = () => {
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
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '15 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G300/G550' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Genteng Klasik KENCANA®' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) SNI 4096:2007' },
    { label: 'Finishing Permukaan', value: 'Color Coated Premium / Zinium® Galvalume' },
    { label: 'Bentuk Profil', value: 'Gelombang Tradisional Klasik Timeless' },
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '15 mm' },
    { label: 'Ukuran Daun', value: '1 Susun (385 x 800 mm) / 2 Susun (770 x 800 mm)' },
    { label: 'Ketebalan Standar', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.50 mm' },
    { label: 'Jarak Reng Rekomendasi', value: '385 mm' },
    { label: 'Sudut Kemiringan Atap', value: '15° – 60°' },
    { label: 'Bobot Lembaran', value: '± 1.4 – 1.8 kg/lembar (Ringan, 1/10 Bobot Genteng Beton)' },
    { label: 'Sertifikasi & Standar Mutu', value: 'SNI 4096:2007, BjLAS AZ100 Resmi Kencana' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Earthquake & Peat Soil Ready',
      title: 'Bobot Ekstra Ringan, Solusi Wilayah Gempa & Lahan Gambut',
      description:
        'Dengan berat hanya 1/10 dari genteng beton atau keramik konvensional, Genteng Klasik KENCANA® meringankan beban konstruksi bangunan secara signifikan, menjadikannya sangat aman untuk struktur di zona rawan gempa maupun tanah gambut.',
      image: '/assets/img/detil-produk-genteng-klasik.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Klasik Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Anti-Bocor',
      title: 'Desain Klasik dengan Presisi Interlocking Kedap Air',
      description:
        'Menggabungkan keindahan lekuk atap tradisional Nusantara dengan keandalan teknologi pelipatan baja modern dan alur kapiler samping yang memutus rembesan air hujan akibat daya hisap kapilaritas.',
      image: '/assets/roofing-walling/genteng/genteng-klasik.png',
      imageAlt: 'Genteng Metal Klasik Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Bobot Ekstra Ringan 1/10 Genteng Beton',
      description:
        'Sangat bersahabat untuk rangka atap baja ringan, meminimalkan resiko runtuh saat terjadi gempa bumi dan ideal untuk konstruksi di atas lahan gambut.',
      iconName: 'Feather'
    },
    {
      id: 'feat-2',
      title: 'Estetika Klasik Timeless & Mewah',
      description:
        'Pola gelombang klasik teratur memberi tampilan atap yang anggun, harmonis dengan berbagai gaya arsitektur rumah tropis modern maupun tradisional.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-3',
      title: 'Baja Berkualitas Zinium® SNI 4096:2007',
      description:
        'Dibuat dari baja lapis paduan aluminium-seng berstandar SNI 4096:2007 dengan lapisan AZ100 yang terbukti tahan karat puluhan tahun.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-4',
      title: 'Alur Kapiler Anti-Bocor',
      description:
        'Dilengkapi alur kapiler pada sambungan samping untuk mencegah air hujan merembes masuk ke bawah atap saat hujan lebat disertai angin.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-5',
      title: 'Tahan Rayap, Lumut & Jamur',
      description:
        'Material anorganik tidak menyerap air, tidak dapat dimakan rayap, dan tidak mudah ditumbuhi lumut maupun kerak jamur seiring waktu.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-6',
      title: 'Pemasangan Cepat & Hemat Struktur',
      description:
        'Lembaran luas dengan modul reng 385 mm memudahkan pemasangan para aplikator serta menghemat kebutuhan kayu atau baja profil rangka atap.',
      iconName: 'Layers'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Genteng Klasik 1 Susun (1x4 Daun)',
      code: 'KLASIK-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 mm',
      aplikasi: '385 x 800 mm — Fleksibel untuk bidang atap bersudut bervariasi, perumahan, atap teras, dan kanopi.'
    },
    {
      name: 'Genteng Klasik 2 Susun (2x4 Daun)',
      code: 'KLASIK-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '15 mm',
      aplikasi: '770 x 800 mm — Ukuran standar terfavorit untuk atap hunian utama, meminimalkan sambungan lembaran dan mempercepat pemasangan.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Nok Genteng Metal Kencana',
      subtitle: 'Bubungan Nok Genteng Matching Profile',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Matching Profile',
      description:
        'Penutup bubungan genteng metal dengan lekukan presisi menutup pertemuan puncak bidang genteng Klasik dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium® AZ100 SNI' },
        { label: 'Tipe', value: 'Nok Klasik Color Coated' }
      ]
    },
    {
      name: 'Nok Bulat Kencana (Round Ridge)',
      subtitle: 'Bubungan Nok Bentuk Setengah Lingkaran',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Ridge',
      description:
        'Pilihan bubungan setengah lingkaran aerodinamis yang memberikan aksen klasik tradisional pada atap genteng.',
      specs: [
        { label: 'Lebar Profil', value: '230 mm' },
        { label: 'Finishing', value: 'Matching Warna Atap' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Genteng Metal Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Sekrup khusus dengan seal washer EPDM elastis anti bocor dan lapisan anti karat Ruspert.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    },
    {
      name: 'Reng Baja Ringan Kencana (R30 / R32)',
      subtitle: 'Tumpuan Reng Presisi Genteng Metal',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'G550 High-Tensile',
      description:
        'Profil reng baja ringan Zinium® berkekuatan tinggi G550 dengan jarak presisi 385 mm dudukan genteng Klasik.',
      specs: [
        { label: 'Material', value: 'Baja Ringan G550 SNI' },
        { label: 'Tinggi', value: '30 mm / 32 mm' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan struktur reng baja ringan Kencana terpasang rata dengan jarak presisi 385 mm dari as ke as.',
    'Pemasangan lembaran Genteng Klasik dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke susunan baris di atasnya.',
    'Pastikan alur kapiler interlocking pada sayap samping menumpang dengan sempurna pada lekukan genteng di sebelahnya.',
    'Ikat lembaran genteng pada reng menggunakan sekrup SDS Kencana ber-ring EPDM pada dasar lembah gelombang genteng secara merata.',
    'Pasang Nok Genteng Kencana atau Nok Bulat pada pertemuan puncak atap dan jurai luar dengan sambungan yang tertutup rapat.'
  ]

  const productData = {
    title: 'Genteng Klasik',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Classic Metal Roof',
    introHeading: 'Genteng Metal Profil Klasik Elegan, Sangat Ringan & Andal untuk Iklim Tropis',
    introDescription:
      'Genteng Klasik KENCANA® adalah genteng metal berkualitas tinggi dengan profil gelombang tradisional yang elegan dan tak lekang oleh waktu. Dibuat dari baja lapis Zinium® bersertifikasi SNI 4096:2007, genteng ini memiliki bobot hanya 1/10 dari genteng beton konvensional, menjadikannya pilihan paling aman untuk wilayah rawan gempa dan kawasan bertanah gambut. Dilengkapi alur kapiler anti-bocor serta daya tahan terhadap karat, rayap, dan cuaca ekstrem.',
    sideImage: '/assets/roofing-walling/genteng/genteng-klasik.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Genteng metal klasik ini sangat cocok digunakan di daerah rawan gempa atau tanah gambut dengan bobot ringan hanya 1/10 genteng beton.',
    technicalDrawingImage: '/assets/img/detil-produk-genteng-klasik.webp',
    model3dUrl: '/assets/roofing-walling/genteng/genteng-klasik.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Klasik.glb',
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
