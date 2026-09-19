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

export const useAtapLengkungProduct = () => {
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
    { label: 'Lebar Efektif', value: '750 & 1.000 mm' },
    { label: 'Radius Lengkung', value: 'Kustom (R Min 300 mm)' },
    { label: 'Tebal Standar', value: '0.30 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Atap Lengkung KENCANA® (Crimp Curved)' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: 'Trapesium Crimp Curve Lengkung Presisi Pabrikasi' },
    { label: 'Lebar Efektif', value: '750 mm & 1.000 mm' },
    { label: 'Radius Lengkungan', value: 'Kustom Disesuaikan dengan Gambar Kerja Struktur' },
    { label: 'Ketebalan Lembaran', value: '0.30 mm – 0.50 mm (BMT / TCT)' },
    { label: 'Kemiringan Atap', value: 'Fleksibel untuk Kubah, Kanopi, dan Pelengkung' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Crimp Curve Pabrikasi',
      title: 'Teknologi Lekukan Presisi Tanpa Merusak Lapisan',
      description:
        'Diproses dengan mesin crimping berteknologi tinggi yang membentuk kurva mulus tanpa retak pada baja ataupun pengelupasan lapisan anti karat Zinium®.',
      image: '/assets/roofing-walling/atap/atap-lengkung.png',
      imageAlt: 'Atap Lengkung Crimp Curve Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Pengaman',
      title: 'Tetap Kedap Air Walau Sudah Dilengkungkan',
      description:
        'Sistem alur pengaman pada rusuk sambungan tetap terjaga akurasinya, menjamin sambungan atap lengkung 100% aman dari rembesan air hujan.',
      image: '/assets/roofing-walling/atap/spesifikasi-ecospan-scaled.png',
      imageAlt: 'Gambar Teknis Profil Atap Lengkung Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Fleksibilitas Desain Lengkung Arsitektural',
      description:
        'Sangat ideal untuk atap kubah stadion, kanopi melengkung, hanggar pesawat, jembatan penyeberangan, dan fasilitas publik modern.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Alur Pengaman Anti-Bocor Teruji',
      description:
        'Memiliki alur pengaman khusus pada overlapping sehingga aman dari kebocoran saat dipasang walaupun produk telah melalui proses crimping.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Mengurangi Sambungan Bubungan Puncak',
      description:
        'Profil lengkung utuh dari pangkal ke ujung meminimalisir penggunaan nok sambungan di puncak atap, mempercepat kerja dan mengurangi celah bocor.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-4',
      title: 'Baja High-Tensile G550',
      description:
        'Bahan baku baja mutu tinggi bertegangan leleh 550 MPa standar SNI yang memiliki kekuatan struktural prima terhadap beban lendut.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: 'Efisiensi Rangka Struktur',
      description:
        'Bentuk lengkungan busur alami menyalurkan beban kompresi secara merata, memungkinkan penghematan ukuran profil baja rangka.',
      iconName: 'Coins'
    },
    {
      id: 'feat-6',
      title: 'Perlindungan Korosi Zinium® SNI',
      description:
        'Paduan 55% Aluminium dan seng berstandar SNI memberikan proteksi terhadap karat akibat cuaca ekstrem panas dan hujan asam tropis.',
      iconName: 'Sparkles'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Atap Lengkung 750',
      code: 'LENGKUNG-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Kanopi lengkung ruko, teras hunian modern, shelter halte bus, dan walkway gedung perkantoran.'
    },
    {
      name: 'Atap Lengkung 1000',
      code: 'LENGKUNG-1000',
      lebarEfektif: '1.000 mm (1 Meter)',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Kubah gedung serbaguna, hanggar bandara, fasilitas olahraga, dan struktur atap busur bentang lebar.'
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
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada rangka lengkung tanpa rembesan air.',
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
        'Baut jahit pengunci sayap sambungan overlap lengkungan agar saling mengait rapat tanpa celah renggang.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan' }
      ]
    },
    {
      name: 'Nok Lengkung Zinium®',
      subtitle: 'Bubungan Lengkung Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Curved Ridge Cap',
      description:
        'Penutup bubungan atap lengkung presisi berdaya tahan korosi tinggi menjamin kerapatan pertemuan bidang atap.',
      specs: [
        { label: 'Material', value: 'Zinium® AZ100 SNI' },
        { label: 'Bentuk', value: 'Radius Lengkung Matching' }
      ]
    },
    {
      name: 'Flashing Penutup Zinium®',
      subtitle: 'Lisplang & Wall Flashing',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Proteksi Tampias',
      description:
        'Pelindung sudut tepi dan dinding sopi-sopi untuk estetika rapi dan proteksi tempias air hujan.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu ruangan serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan kelengkungan rangka busur gording telah sesuai dengan radius pesanan lembaran atap lengkung.',
    'Posisikan lembaran pertama mengikuti busur lengkung dari bawah ke puncak kubah.',
    'Kunci sambungan rusuk overlap samping dengan sekrup SDS Kencana pada setiap tumpuan gording melingkar.',
    'Pasang baut jahit waferhead pada sayap overlap untuk menjaga kerapatan busur di antara bentang tumpuan.'
  ]

  const productData = {
    title: 'Atap Lengkung',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk-roofing-wailling-2',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Crimp Curve Series',
    introHeading: 'Model Atap Lengkung Presisi dengan Alur Pengaman Anti Bocor Teruji',
    introDescription:
      'Model atap yang bisa dilengkung, menyesuaikan dengan bentuk atap atau kanopi melengkung. Dilengkapi alur pengaman sehingga aman dari kebocoran saat dipasang walaupun produk sudah dilengkungkan secara crimping di pabrik.',
    sideImage: '/assets/roofing-walling/atap/atap-lengkung.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Memiliki alur pengaman sehingga aman dari kebocoran saat dipasang walaupun produk sudah dilengkung.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-ecospan-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/Atap-Lengkung.glb',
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

