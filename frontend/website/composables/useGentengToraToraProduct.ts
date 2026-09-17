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

export const useGentengToraToraProduct = () => {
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
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G300/G550' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Genteng Tora-Tora KENCANA®' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) SNI 4096:2007' },
    { label: 'Finishing Permukaan', value: 'Color Coated Premium / Varian Taburan Pasir' },
    { label: 'Bentuk Profil', value: 'Cekungan Gelombang Ekstra Besar (Deep Wave 25 mm)' },
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm (Tertinggi di kelasnya)' },
    { label: 'Ukuran Daun', value: '1 Susun (385 x 800 mm) / 2 Susun (770 x 800 mm)' },
    { label: 'Ketebalan Standar', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.50 mm' },
    { label: 'Jarak Reng Rekomendasi', value: '385 mm' },
    { label: 'Sudut Kemiringan Atap', value: '15° – 60°' },
    { label: 'Bobot Lembaran', value: '± 1.5 – 2.0 kg/lembar (Sangat Ringan, 1/10 Genteng Beton)' },
    { label: 'Sertifikasi & Standar Mutu', value: 'SNI 4096:2007, BjLAS AZ100 Resmi Kencana' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Deep Wave 25 mm',
      title: 'Cekungan Ekstra Besar, Aliran Air Maksimal & Cepat',
      description:
        'Memiliki profil lengkung gelombang dengan kedalaman 25 mm, Genteng Tora-Tora KENCANA® memberikan kapasitas tampung dan laju alir air hujan terbesar untuk mencegah luapan air pada bidang atap luas di musim hujan tropis.',
      image: '/assets/img/detil-produk-genteng-tora-tora.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Tora-Tora Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Interlock',
      title: 'Sambungan Overlap Rapat Anti-Bocor & Anti-Badai',
      description:
        'Desain alur kapiler interlocking presisi tinggi pada sambungan samping menahan tekanan angin kencang sekaligus menghentikan penetrasi air kapiler, menjadikan atap hunian terlindungi sempurna.',
      image: '/assets/roofing-walling/genteng/genteng-toratora.png',
      imageAlt: 'Genteng Metal Tora-Tora Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Cekungan Gelombang Ekstra Besar 25 mm',
      description:
        'Tinggi gelombang 25 mm memaksimalkan laju pembuangan air hujan lebat secara cepat tanpa resiko genangan atau rembesan pada puncak sambungan.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-2',
      title: 'Kuncian Interlock Anti-Bocor',
      description:
        'Sistem sambungan overlap berteknologi alur kapiler memutus rambatan air kapilaritas dan memberikan ikatan mekanis antar-lembar yang kokoh.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-3',
      title: 'Baja Berkualitas Zinium® SNI 4096:2007',
      description:
        'Diproduksi dari baja lapis paduan aluminium-seng berstandar SNI 4096:2007 AZ100 dengan ketahanan korosi bertahun-tahun di iklim lembap Indonesia.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-4',
      title: 'Bobot Ringan 1/10 Genteng Konvensional',
      description:
        'Mengurangi beban konstruksi atap secara drastis, menjadikannya pilihan sangat aman bagi wilayah rawan gempa bumi dan tanah berkontur labil.',
      iconName: 'Feather'
    },
    {
      id: 'feat-5',
      title: 'Tahan Cuaca Ekstrem & Tahan Rayap',
      description:
        'Material baja lapis tidak lapuk dimakan rayap, tahan hembusan angin kencang, dan tidak memicu penjalaran api (non-combustible).',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-6',
      title: 'Pilihan Warna Elegan & Tahan Pudar',
      description:
        'Dilapisi cat bermutu tinggi berdaya rekat kuat yang tahan paparan sinar UV tropis, menjaga kilau warna atap selalu cerah dan bersih.',
      iconName: 'Layers'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Genteng Tora-Tora 1 Susun (1x4 Daun)',
      code: 'TRT-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '25 mm',
      aplikasi: '385 x 800 mm — Ideal untuk bidang atap sudut variatif, atap teras, kanopi bertingkat, dan area dormer.'
    },
    {
      name: 'Genteng Tora-Tora 2 Susun (2x4 Daun)',
      code: 'TRT-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '25 mm',
      aplikasi: '770 x 800 mm — Format paling efisien untuk atap rumah tinggal dan perumahan modern, pemasangan lebih cepat dengan sedikit sambungan.'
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
        'Penutup bubungan genteng metal dengan profil lekukan pas menutup rapat pertemuan puncak genteng Tora-Tora dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium® AZ100 SNI' },
        { label: 'Tipe', value: 'Nok Tora-Tora Matching Color' }
      ]
    },
    {
      name: 'Nok Bulat Kencana (Round Ridge)',
      subtitle: 'Bubungan Nok Setengah Lingkaran',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Ridge',
      description:
        'Bubungan melengkung aerodinamis memberikan garis puncak atap yang manis dan rapi pada profil genteng bergelombang.',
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
        'Baut pengikat baja ringan dengan cincin karet washer EPDM tahan sinar matahari untuk menjamin sambungan kedap air.',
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
        'Profil reng Zinium® kuat tarik tinggi G550 dengan jarak presisi 385 mm sebagai tumpuan kokoh Genteng Tora-Tora.',
      specs: [
        { label: 'Material', value: 'Baja Ringan G550 SNI' },
        { label: 'Tinggi', value: '30 mm / 32 mm' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan struktur reng baja ringan Kencana sudah terpasang lurus dan kaku dengan jarak as-ke-as 385 mm.',
    'Pemasangan lembaran Genteng Tora-Tora dimulai dari sudut kanan bawah menuju kiri bawah, kemudian dilanjutkan ke susunan baris atasnya.',
    'Pastikan profil alur kapiler interlocking pada sayap samping menumpang dengan tepat pada gelombang genteng sebelahnya.',
    'Ikat genteng pada reng menggunakan baut SDS Kencana ber-ring EPDM pada dasar lembah gelombang genteng secara merata.',
    'Pasang Nok Genteng Kencana pada garis puncak atap dan jurai luar untuk memastikan perlindungan terhadap rembesan air hujan.'
  ]

  const productData = {
    title: 'Genteng Tora - Tora',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Deep Wave High-Capacity Metal Roof',
    introHeading: 'Genteng Metal Cekungan Ekstra Besar, Aliran Air Maksimal & Kuncian Anti-Badai',
    introDescription:
      'Genteng Tora-tora KENCANA® dirancang khusus dengan profil cekungan gelombang ekstra besar setinggi 25 mm yang memberikan kapasitas debit aliran air hujan tertinggi di kelasnya. Desain lekukan yang kokoh dan aerodinamis dipadu dengan sistem kuncian overlap mekanis rapat mencegah kebocoran akibat daya kapiler dan terpaan angin badai tropis. Dibuat dari baja lapis Zinium® bersertifikasi SNI 4096:2007 yang tahan korosi dan tahan lama.',
    sideImage: '/assets/roofing-walling/genteng/genteng-toratora.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Memiliki profil dengan cekungan lebih besar membuatnya mampu menampung lebih banyak air dengan alur kapiler overlapping yang aman dari kebocoran.',
    technicalDrawingImage: '/assets/img/detil-produk-genteng-tora-tora.webp',
    model3dUrl: '/assets/roofing-walling/genteng/genteng-toratora.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Tora.glb',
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
