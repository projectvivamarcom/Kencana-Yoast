import { ref } from 'vue'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem
} from '~/types/roofing'

export const useKf620Product = () => {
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

  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'netral-zinium',
      name: 'Netral',
      description: 'Warna Netral Alami Zinium KENCANA',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
      maskImage: '/assets/struktural/swatch-netral.png'
    }
  ]

  const productData = {
    title: 'KF-620',
    category: 'KF-620',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/hero-decking-kf_620.webp',
    sideImage: '/assets/struktural/prod-sub-decking-kf620.png',
    horizontalProductImage: '/assets/struktural/prod-sub-decking-kf620.png',
    model3dUrl: '/assets/struktural/Floordeck.glb',
    has3dModel: true,
    productImage: '/assets/struktural/prod-sub-decking-kf620.png',
    introHeading: 'KF-620 KENCANA Floordeck Bentang Lebar Beban Berat',
    introDescription:
      'Dek Lantai Kencana memiliki motif sirip pengaku sebagai connnector yang dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah dicor. Dapat mencegah adanya getaran atau pergeseran beton. Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang.',
    technicalDrawingImage: '/assets/struktural/spek-kf-620.png',
    technicalBannerBg: '/assets/struktural/tech-banner-kf_620.png',
    technicalBannerBgPosition: 'center right',
    technicalBannerText:
      'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Sirip Connector',
      title: 'Emboss Sirip Pengaku Antigeser',
      description:
        'Motif sirip timbul di sepanjang rusuk gelombang KF 620 memberikan daya gigit mekanis kuat antara plat baja dan beton padat, mencegah slip dan lendutan getaran.',
      image: '/assets/struktural/showcase-kf620-sirip-pengaku.webp',
      imageAlt: 'KF 620 Kencana Sirip Pengaku'
    },
    {
      id: 'showcase-2',
      badge: 'Hemat Beton',
      title: 'Hemat Cor Beton hingga 18.31%',
      description:
        'Desain profil gelombang yang presisi mereduksi kubikasi semen cor tanpa mengurangi kapasitas daya dukung beban pelat lantai.',
      image: '/assets/struktural/showcase-kf620-hemat-beton.webp',
      imageAlt: 'KF 620 Hemat Cor Beton'
    },
    {
      id: 'showcase-3',
      badge: 'Zero Waste Bekisting',
      title: 'Tanpa Perancah Kayu Rumit',
      description:
        'Sistem kuncian overlap antar lembaran KF 620 saling mengunci rapat dan presisi, berfungsi ganda sebagai bekisting permanen sekaligus tulangan positif yang menghemat perancah proyek.',
      image: '/assets/struktural/showcase-kf620-sambungan-overlap.webp',
      imageAlt: 'KF 620 Sambungan Overlap Interlocking Tanpa Perancah'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2 & WordPress spesifikasi-18
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '620 mm' },
    { label: 'Tinggi', value: '55 mm' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.75 mm' },
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Lebar Efektif', value: '620 mm' },
    { label: 'Tinggi', value: '55 mm' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.75 mm' },
  ]

  const coreSpecs = [
    { label: 'Lebar Efektif', value: '620 mm' },
    { label: 'Tinggi', value: '55 mm' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.75 mm' },
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KF 620' },
    { label: 'Lebar Efektif', value: '620 mm' },
    { label: 'Tinggi', value: '55 mm' },
    { label: 'Panjang', value: 'Custom' },
    { label: 'Ketebalan', value: '0.75 mm' },
  ]

  // 8 pure-code Features matching Gambar 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Motif sirip pengaku sebagai connector',
      description:
        'Dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah di cor. Dapat mencegah adanya getaran atau pergeseran beton',
      iconName: 'right 1.png'
    },
    {
      id: 'feat-2',
      title: 'Menahan luberan air beton cor',
      description: 'menghasilkan beton lebih rapi dan sempurna',
      iconName: 'concrete 1.png'
    },
    {
      id: 'feat-3',
      title: 'Hemat beton hingga 18.31%',
      description: 'Mengurangi kubikasi cor beton secara signifikan',
      iconName: 'money-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Zero Waste Bekisting dan Irit Perancah',
      description: 'Mengurangi kebutuhan kayu bekisting dan tiang perancah',
      iconName: 'house (1) 1.png'
    },
    {
      id: 'feat-5',
      title: 'Sistem sambungan anti rembes ketika pengecoran beton',
      description: 'Mencegah kebocoran pasta semen saat proses pengecoran',
      iconName: 'leaking 1.png'
    },
    {
      id: 'feat-6',
      title: 'Tahan korosi karena dilapisi dengan bahan zinc',
      description: 'Perlindungan maksimal dari lapisan zinc berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KF 620 Standar (0.60 – 0.70 mm)',
      code: 'KF620-STD',
      lebarEfektif: '620 mm (Lebar Lembar)',
      tinggiGelombang: '54 mm (Tinggi Gelombang)',
      aplikasi: 'Panjang Custom s/d 12 M — Lantai 2 rumah tinggal, ruko bertingkat, dan gedung sekolah.'
    },
    {
      name: 'KF 620 Medium (0.75 mm)',
      code: 'KF620-MED',
      lebarEfektif: '620 mm (Lebar Lembar)',
      tinggiGelombang: '54 mm (Tinggi Gelombang)',
      aplikasi: 'Panjang Custom s/d 12 M — Gedung perkantoran, rumah sakit, hotel, dan pusat perbelanjaan.'
    },
    {
      name: 'KF 620 Heavy Duty (1.00 mm)',
      code: 'KF620-HD',
      lebarEfektif: '620 mm (Lebar Lembar)',
      tinggiGelombang: '54 mm (Tinggi Gelombang)',
      aplikasi: 'Panjang Custom s/d 12 M — Mezanin pabrik industri berat, gudang logistik, dan fasilitas parkir gedung.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'End Stop KENCANA 54',
      subtitle: 'Pelat Penutup Ujung Gelombang Floordeck',
      image: '/assets/struktural/card-clean-endstop.png',
      badge: 'Penutup Tepi',
      description:
        'Pelat penutup ujung gelombang KF 620 untuk mencegah tumpahnya adukan semen cor pada batas balok tepi.',
      specs: [
        { label: 'Tinggi', value: '54 mm' },
        { label: 'Material', value: 'Zinium G550' },
        { label: 'Fungsi', value: 'Anti Luberan Semen' }
      ]
    },
    {
      name: 'Wire Mesh Tulangan Pelat M6 – M10',
      subtitle: 'Jaring Kawat Baja Las Tulangan Susut',
      image: '/assets/struktural/card-clean-wiremesh.png',
      badge: 'Tulangan Atas',
      description:
        'Jaring kawat baja mutu tinggi U-50 sebagai tulangan atas penahan susut dan retak pada pelat beton komposit.',
      specs: [
        { label: 'Diameter', value: 'M6 | M8 | M10' },
        { label: 'Ukuran', value: '2.1 × 5.4 Meter' },
        { label: 'Standar', value: 'SNI 07-0663-1995' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) 12×20 / 12×45',
      subtitle: 'Sekrup Pengikat Floordeck ke Balok Baja',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Baja',
      description:
        'Sekrup berkepala heksagonal dengan ujung bor tajam untuk mengunci lembaran KF 620 ke balok baja profil WF / Kanalum.',
      specs: [
        { label: 'Ukuran', value: '12 × 20 mm / 12 × 45 mm' },
        { label: 'Kepala', value: 'Hex Washer Head' },
        { label: 'Bahan', value: 'Baja Galvanis Kuat Geser' }
      ]
    },
    {
      name: 'Shear Connector / Stud Bolt',
      subtitle: 'Baut Angkur Geser Balok Komposit',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Angkur Komposit',
      description:
        'Baut stud baja yang dilas tembus melintasi floordeck ke sayap balok untuk menyatukan kerja struktur balok-pelat beton.',
      specs: [
        { label: 'Diameter', value: '16 mm / 19 mm' },
        { label: 'Panjang', value: '100 mm / 120 mm' },
        { label: 'Aplikasi', value: 'Struktur Komposit Gedung' }
      ]
    }
  ]

  // 5-step installation
  const installationSteps: string[] = [
    'Letakkan lembaran KF-620 KENCANA di atas balok penumpu (baja atau beton) dengan arah bentang tegak lurus terhadap arah balok.',
    'Kunci lembaran ke balok struktur menggunakan Self Drilling Screw (SDS) atau las stud bolt pada setiap lembah gelombang yang bertumpu pada balok.',
    'Pasang End Stop KENCANA pada ujung-ujung lembaran gelombang untuk menutup rongga dan mencegah beton cor tumpah ke celah bawah.',
    'Gelar jaring Wire Mesh KENCANA di atas lembaran KF-620 dengan bantalan spacer (beton tahu) setinggi 2-3 cm untuk posisi selimut beton.',
    'Lakukan pengecoran adukan beton (minimum mutu K-250) secara merata, padatkan dengan vibrator, lalu ratakan permukaan pelat lantai.'
  ]

  return {
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    navSections,
    colorSwatches,
    productData,
    showcaseItems,
    keyMetrics,
    compactSpecs,
    coreSpecs,
    specDetails,
    features,
    typesList,
    accessories,
    installationSteps,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}

