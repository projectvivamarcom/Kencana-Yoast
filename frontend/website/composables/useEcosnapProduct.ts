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

export const useEcosnapProduct = () => {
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

  // Key metrics 4-column bar (replacing baked-in metric images with clean HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '445 mm' },
    { label: 'Tinggi Gelombang', value: '40 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ecosnap-445 (Fixing Snap) KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Tipe Sambungan', value: 'Snap-Lock Interlocking (Klip Tersembunyi Bebas Sekrup)' },
    { label: 'Lebar Efektif', value: '445 mm (Kompak Di Bawah 0.5 Meter)' },
    { label: 'Tinggi Gelombang', value: '40 mm (Standing Seam Profile)' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
    { label: 'Panjang Lembaran', value: 'Custom Sesuai Kebutuhan Lapangan (Tanpa Sambungan)' },
    { label: 'Kemiringan Minimum', value: '2° (Sudut Landai)' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Bebas Sekrup Terbuka',
      title: 'Sistem Kancing Snap-Lock Tersembunyi',
      description:
        'Sistem fixing snap tersembunyi mengunci lembaran tanpa pelubangan sekrup tembus pada permukaan atap, mengeliminasi titik rembesan dan korosi kepala baut.',
      image: '/assets/roofing-walling/atap/ecosnap.png',
      imageAlt: 'Sistem Snap-Lock Interlocking Ecosnap Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Lebar Kompak 445 mm',
      title: 'Kemudahan Instalasi & Desain Arsitektural',
      description:
        'Dengan lebar efektif di bawah setengah meter, lembaran sangat ringan bermanuver di atas rangka dan memberikan garis bayangan arsitektur standing seam yang elegan.',
      image: '/assets/roofing-walling/atap/spek-ecosnap1.png',
      imageAlt: 'Spesifikasi Profil Ecosnap Kencana'
    }
  ]

  // Features converted from infographic images into responsive HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Sekrup Tersembunyi (Concealed Fixing)',
      description:
        'Sistem penguncian klip fixing snap tertutup rapi di balik sayap atap, menghilangkan deretan kepala baut terbuka untuk tampilan fasad dan atap yang mulus.',
      iconName: 'EyeOff'
    },
    {
      id: 'feat-2',
      title: 'Mudah & Cepat Dipasang',
      description:
        'Lebar efektif 445 mm yang ramping dan ergonomis mempermudah mobilitas aplikator di atap, mempercepat pemasangan dan mengurangi risiko deformasi lembaran.',
      iconName: 'Zap'
    },
    {
      id: 'feat-3',
      title: 'Proteksi Anti Bocor Maksimal',
      description:
        'Tanpa pelubangan baut pada bidang permukaan dan didukung alur sayap tumpangan interlocking ganda yang rapat menahan rembesan air hujan berkecepatan tinggi.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-4',
      title: 'Baja High-Tensile G550',
      description:
        'Dibuat dari baja mutu tinggi bertegangan tarik minimum 550 MPa, memberikan kekakuan profil luar biasa terhadap beban hisap angin badai tropis.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: 'Estetika Arsitektur Modern',
      description:
        'Garis profil standing seam vertikal yang ramping dan tegas memberikan sentuhan modern kontemporer untuk hunian mewah, vila, resor, dan fasad komersial.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-6',
      title: 'Multifungsi Atap & Fasad',
      description:
        'Selain berfungsi sebagai penutup atap sudut landai yang kedap air, Ecosnap sangat populer diaplikasikan sebagai wall cladding eksterior bangunan modern.',
      iconName: 'Layers'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Ecosnap 445',
      code: 'ECOSNAP-445',
      lebarEfektif: '445 mm',
      tinggiGelombang: '40 mm',
      aplikasi:
        'Atap hunian modern, fasad vertikal bangunan, kanopi komersial, vila resort, dan paviliun minimalis berestetika tinggi.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Fixing Snap Ecosnap Zinium®',
      subtitle: 'Klip Pengunci Tersembunyi',
      image: '/assets/roofing-walling/atap/ecosnap-fixing-snap-clean.png',
      badge: 'Komponen Orisinal',
      description:
        'Klip snap-lock tersembunyi khusus dari baja Zinium® mutu tinggi untuk menjepit sayap lembaran atap secara presisi tanpa sekrup tembus.',
      specs: [
        { label: 'Material', value: 'Baja Galvanis Zinium® G550' },
        { label: 'Fungsi', value: 'Pengunci Sambungan Interlock' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Sekrup Pengikat Gording',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Coated',
      description:
        'Sekrup pengebor mandiri kualitas tinggi berlapisan anti karat untuk mengikat modul fixing snap ke gording rangka atap secara kokoh.',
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
        'Baut berprofil kepala tipis rata yang menjamin tidak timbul tonjolan ganjalan di balik sayap atap saat lembaran Ecosnap dikancingkan.',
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
        'Penutup bubungan atap presisi berdaya tahan korosi tinggi yang menjamin kekedapan air di pertemuan puncak atap sudut landai.',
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
        'Pelindung perbatasan tepi atap, dinding sopi-sopi, dan lisplang samping pencegah tempias air hujan dengan warna serasi.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan serta meredam suara tetesan air hujan deras.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pasang modul fixing snap pertama pada gording dengan perataan jarak presisi sesuai modul 445 mm menggunakan baut SDS waferhead.',
    'Posisikan lembaran Ecosnap pertama dan tekan sayap gelombang atap ke klip fixing snap hingga terdengar bunyi klik rapat.',
    'Kaitkan sayap lembaran kedua di atas rusuk sayap pertama hingga sistem snap-lock terkunci seragam dari ujung bubungan ke talang.',
    'Periksa kelurusan dan kerapatan sambungan sepanjang garis lembaran untuk menjamin kekedapan air 100% dan estetika optimal.'
  ]

  const productData = {
    title: 'Ecosnap 445',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Architectural Standing Seam Series',
    introHeading: 'Atap Snap-Lock Interlocking Bebas Sekrup Luar dengan Estetika Minimalis Modern',
    introDescription:
      'Ecosnap dirancang dengan profil gelombang sayap inovatif yang berfungsi sebagai pengait presisi ke fixing snap dan lembaran atap berikutnya. Dengan lebar kompak tidak sampai setengah meter (445 mm), atap ini sangat praktis dan cepat dipasang. Sistem fixing snap tersembunyi memastikan permukaan luar bebas dari lubang sekrup, menghasilkan tampilan garis vertikal modern yang rapi sekaligus perlindungan 100% anti-bocor.',
    sideImage: '/assets/roofing-walling/atap/ecosnap.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang dan bebas sekrup terbuka.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-ecosnap1.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecosnap.glb',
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
