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
    { label: 'Tebal Standar', value: '0.30 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KR-3 (760) KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Tinggi Rusuk Gelombang', value: '30 mm (Ekstra Tinggi / Deep Rib)' },
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Jumlah Rusuk', value: '3 Gelombang Trapesium dengan Garis Rusuk Tengah' },
    { label: 'Ketebalan Lembaran', value: '0.30 mm – 0.50 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '3° (Sudut Landai)' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Tinggi Rusuk 30 mm',
      title: 'Kapasitas Debit Limpasan Air Ekstra Besar',
      description:
        'Ketinggian gelombang 30 mm memberikan ruang aliran air yang sangat lega, mencegah air hujan meluap melompati rusuk atap saat badai ekstrem.',
      image: '/assets/roofing-walling/atap/kr3.png',
      imageAlt: 'Atap KR-3 760 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Garis Rusuk Tengah',
      title: 'Kekakuan Struktur & Momen Inersia Tinggi',
      description:
        'Profil garis penguat pada lembah gelombang meningkatkan momen inersia penampang sehingga lembaran tidak mudah lentur pada bentang gording panjang.',
      image: '/assets/roofing-walling/atap/spesifikasi-2-2-scaled.png',
      imageAlt: 'Gambar Teknis Profil KR-3 760 Kencana'
    }
  ]

  // Features converted from infographic into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Tinggi Gelombang 30 mm (Deep Rib)',
      description:
        'Ketinggian rusuk 30 mm mampu mengalirkan volume curah hujan lebat tropis tanpa risiko air meluap melompati gelombang samping.',
      iconName: 'Waves'
    },
    {
      id: 'feat-2',
      title: 'Profil Garis Penguat Tengah',
      description:
        'Garis timbul pada bidang bawah gelombang meningkatkan momen inersia penampang lembaran sehingga lebih kokoh dan tidak lendut.',
      iconName: 'Ruler'
    },
    {
      id: 'feat-3',
      title: 'Alur Pengaman Overlapping',
      description:
        'Dilengkapi sistem alur pengaman di sayap overlap untuk menghalangi rembesan air kapiler yang terdorong tiupan angin kencang.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-4',
      title: 'Optimal untuk Bangunan Industri',
      description:
        'Sangat direkomendasikan untuk pabrik, gudang logistik, dan fasilitas manufaktur dengan bentang atap panjang dan sudut landai.',
      iconName: 'Building2'
    },
    {
      id: 'feat-5',
      title: 'Baja High-Tensile G550',
      description:
        'Bahan baku cold-rolled steel dengan tegangan tarik leleh minimum 550 MPa berstandar SNI, tangguh terhadap beban hisap angin badai.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-6',
      title: 'Perlindungan Korosi Zinium® Tropis',
      description:
        'Lapisan 55% Aluminium dan seng berstandar SNI memberikan ketahanan korosi hingga 4x lipat dibanding seng biasa.',
      iconName: 'Sparkles'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KR-3 (760)',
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
      name: 'Nok C-Ridge Zinium®',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup nok puncak atap Zinium tahan cuaca ekstrem dan anti karat pelindung pertemuan bidang puncak atap.',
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
        'Flashing tepi atap dan jurai luar pelindung dari tempias air hujan dengan estetika seragam.',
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
    title: 'KR-3 (760)',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Deep Rib Series',
    introHeading: 'Tinggi Gelombang 30 mm dengan Kapasitas Debit Air Sangat Besar & Rusuk Penguat Tengah',
    introDescription:
      'Memiliki tinggi gelombang 30 mm dengan 3 rusuk utama membuat KR-3 memiliki daya tampung air limpasan yang sangat lega. Dilengkapi profil garis penguat pada bagian tengah bidang bawah gelombang sehingga struktur atap jauh lebih kaku dan tahan lendut. Alur pengaman pada bagian overlapping mencegah kebocoran air secara optimal.',
    sideImage: '/assets/roofing-walling/atap/kr3.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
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
