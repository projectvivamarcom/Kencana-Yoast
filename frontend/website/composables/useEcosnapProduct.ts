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
    { label: 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ecosnap 450' },
    { label: 'Lebar Efektif', value: '445 mm' },
    { label: 'Tinggi Gelombang', value: '40 mm' },
    { label: 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: 'Tipe', value: 'Boltless' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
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

  // Features matching live site (Group-48096594-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Tidak mengalami pelubangan( Boltless )',
      description:
        'Lembaran atap tidak mengalami pelubangan( Boltless ) sehingga memberikan penampilan yang indah dan 100% bebas bocor.',
      icon: '/assets/img/icon/nut-bolt 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Profil pengunci',
      description:
        'Terdapat profil pengunci pada bibir overlapping yang mengunci rapat lembaran atap secara presisi.',
      icon: '/assets/img/icon/Union.png'
    },
    {
      id: 'feat-3',
      title: 'Pengikat tersembunyi',
      description:
        'Sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan fixing strap yang kokoh.',
      icon: '/assets/img/icon/no-vision 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran air hujan deras dan rembesan tampias angin samping.',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-5',
      title: 'Fasilitas Roll On Site (ROS)',
      description:
        '>14 M dapat menggunakan fasilitas Roll On Site (ROS) langsung di lokasi proyek tanpa sambungan memanjang.',
      icon: '/assets/img/icon/rolling 1.png'
    },
    {
      id: 'feat-6',
      title: 'Menahan beban angin yang cukup kuat',
      description:
        'Sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.',
      icon: '/assets/img/icon/shield (6) 1.png'
    },
    {
      id: 'feat-7',
      title: 'Mengurangi biaya perawatan atap',
      description:
        'Bebas dari risiko sekrup luar yang berkarat, menghemat biaya perbaikan dan pemeliharaan atap jangka panjang.',
      icon: '/assets/img/icon/money 1.png'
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
      name: 'Fixing Snap Ecosnap Zinium',
      subtitle: 'Klip Pengunci Tersembunyi',
      image: '/assets/roofing-walling/atap/ecosnap-fixing-snap-clean.png',
      badge: 'Komponen Orisinal',
      description:
        'Klip snap-lock tersembunyi khusus dari baja Zinium mutu tinggi untuk menjepit sayap lembaran atap secara presisi tanpa sekrup tembus.',
      specs: [
        { label: 'Material', value: 'Baja Galvanis Zinium G550' },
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
      name: 'Nok C-Ridge Zinium',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap presisi berdaya tahan korosi tinggi yang menjamin kekedapan air di pertemuan puncak atap sudut landai.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Panjang', value: 'Standar 2.000 mm / Custom' }
      ]
    },
    {
      name: 'Flashing Penutup Zinium',
      subtitle: 'Lisplang & Wall Flashing',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Proteksi Tampias',
      description:
        'Pelindung perbatasan tepi atap, dinding sopi-sopi, dan lisplang samping pencegah tempias air hujan dengan warna serasi.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium' },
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
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-ecosnap.png',
    introBadge: 'KENCANA Architectural Standing Seam Series',
    introHeading: 'Atap Snap-Lock Interlocking Bebas Sekrup Luar dengan Estetika Minimalis Modern',
    introDescription:
      'Ecosnap dirancang dengan profil gelombang sayap inovatif yang berfungsi sebagai pengait presisi ke fixing snap dan lembaran atap berikutnya. Dengan lebar kompak tidak sampai setengah meter (445 mm), atap ini sangat praktis dan cepat dipasang. Sistem fixing snap tersembunyi memastikan permukaan luar bebas dari lubang sekrup, menghasilkan tampilan garis vertikal modern yang rapi sekaligus perlindungan 100% anti-bocor.',
    sideImage: '/assets/roofing-walling/atap/ecosnap.png',
    technicalBannerBg: '/assets/roofing-walling/atap/hero/hero-ecosnap.png',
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
