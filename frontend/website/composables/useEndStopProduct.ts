import { ref } from 'vue'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem
} from '~/types/roofing'

export const useEndStopProduct = () => {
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
    title: 'End Stop',
    category: 'End Stop',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/hero-decking-end_stop.webp',
    horizontalProductImage: '/assets/struktural/card-clean-endstop.png',
    model3dUrl: '/assets/struktural/End-Stop.glb',
    has3dModel: true,
    productImage: '/assets/struktural/card-clean-endstop.png',
    introHeading: 'End Stop KENCANA Pelat Penutup Ujung Cor Floordeck Presisi',
    introDescription:
      'End Stop KENCANA hadir sebagai komponen pendukung dek lantai dengan sirip pengaku yang membantu memperkuat ikatan dengan beton setelah pengecoran serta mengurangi risiko getaran dan pergeseran. Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang.',
    technicalDrawingImage: '/assets/struktural/spek-endstop.png',
    technicalBannerBg: '/assets/struktural/tech-banner-endstop.jpg',
    technicalBannerText:
      'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Penutup Ujung',
      title: 'Mencegah Luberan Semen Cor',
      description:
        'Menutup rapat celah ujung gelombang floordeck pada perbatasan balok, mencegah cairan semen beton basah merembes atau tumpah ke lantai bawah.',
      image: '/assets/struktural/showcase-endstop-mencegah-luberan.png',
      imageAlt: 'End Stop Kencana Penutup Ujung'
    },
    {
      id: 'showcase-2',
      badge: 'Kerapian Tepi',
      title: 'Hasil Pengecoran Rapi & Presisi',
      description:
        'Memberikan batas tepi cor beton yang rata, lurus, dan padat sempurna tanpa perlu pembongkaran bekisting papan kayu tepi yang rumit.',
      image: '/assets/struktural/showcase-endstop-hasil-pengecoran.png',
      imageAlt: 'Instalasi End Stop Kencana Penahan Tepi Pengecoran'
    },
    {
      id: 'showcase-3',
      badge: 'Anti Karat Zinium',
      title: 'Material Baja Zinium G550',
      description:
        'Dibuat dari baja lapis seng-aluminium mutu tinggi yang tahan korosi dan memiliki kekakuan prima menahan tekanan beton basah.',
      image: '/assets/struktural/showcase-endstop-material-zinium.png',
      imageAlt: 'Profil End Stop Baja Zinium G550 Kencana'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2 & WordPress spesifikasi-2-4
  const keyMetrics: RoofingMetric[] = [
    { label: 'Ketebalan', value: '0.40 - 0.60 mm' },
    { label: 'Panjang', value: '4 m' },
    { label: 'Penghematan Beton', value: '+/- 0.0235 m³ / 1 m²' },
    { label: 'Fungsi', value: 'Menahan luberan air beton cor' },
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Ketebalan', value: '0.40 - 0.60 mm' },
    { label: 'Panjang', value: '4 m' },
    { label: 'Penghematan Beton', value: '+/- 0.0235 m³ / 1 m²' },
    { label: 'Fungsi', value: 'Menahan luberan air beton cor' },
  ]

  const coreSpecs = [
    { label: 'Ketebalan', value: '0.40 - 0.60 mm' },
    { label: 'Panjang', value: '4 m' },
    { label: 'Penghematan Beton', value: '+/- 0.0235 m³ / 1 m²' },
    { label: 'Fungsi', value: 'Menahan luberan air beton cor' },
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'End Stop' },
    { label: 'Ketebalan', value: '0.40 - 0.60 mm' },
    { label: 'Panjang', value: '4 m' },
    { label: 'Penghematan Beton', value: '+/- 0.0235 m³ / 1 m²' },
    { label: 'Fungsi', value: 'Menahan luberan air beton cor dan menghasilkan beton yang lebih rapi' },
  ]

  // 8 pure-code Features matching Gambar 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Penyambungan',
      description: 'Memudahkan dalam penyambungan',
      iconName: 'link 1.png'
    },
    {
      id: 'feat-2',
      title: 'Mudah dipasang',
      description: 'Memudahkan dalam proses pemasangan',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-3',
      title: 'Plastik Tidak rusak',
      description: 'Plastik UV tidak berlubang/rusak apabila menggunakan Spring clip-Penjepit Plastik UV',
      iconName: 'textile 1.png'
    },
    {
      id: 'feat-4',
      title: 'Lebih praktis dan tahan lama',
      description: 'Lebih praktis dipasang dan awet jangka panjang',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-5',
      title: 'Anti karat dan tahan lama',
      description: 'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'End Stop 45 (Untuk Ecodeck 1000)',
      code: 'ENDSTOP-45',
      lebarEfektif: '1000 mm (Lebar Lembar)',
      tinggiGelombang: '45 mm (Tinggi Gelombang)',
      aplikasi: 'Penutup ujung gelombang pelat bondek Ecodeck 1000 pada batas balok tepi beton/baja.'
    },
    {
      name: 'End Stop 54 (Untuk KF-620)',
      code: 'ENDSTOP-54',
      lebarEfektif: '620 mm (Lebar Lembar)',
      tinggiGelombang: '54 mm (Tinggi Gelombang)',
      aplikasi: 'Penutup ujung gelombang pelat floordeck KF-620 bentang lebar beban berat.'
    },
    {
      name: 'End Stop Custom Profil',
      code: 'ENDSTOP-CUST',
      lebarEfektif: 'Sesuai Pesanan Proyek',
      tinggiGelombang: 'Custom 45 – 60 mm',
      aplikasi: 'Dibuat khusus mengikuti dimensi penampang balok atau tepi cantilever khusus proyek.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Ecodeck 1000 Floordeck',
      subtitle: 'Plat Bondek Komposit Sirip Pengaku',
      image: '/assets/struktural/prod-sub-decking-ecodeck.webp',
      badge: 'Floordeck 1000',
      description:
        'Plat floordeck berprofil sirip pengaku lebar efektif 1000 mm yang dipasangi End Stop 45 pada ujungnya.',
      specs: [
        { label: 'Lebar', value: '1000 mm' },
        { label: 'Tinggi', value: '45 mm' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: 'KF-620 Floordeck',
      subtitle: 'Floordeck Bentang Lebar Beban Berat',
      image: '/assets/struktural/prod-sub-decking-kf620.webp',
      badge: 'Floordeck 620',
      description:
        'Plat floordeck berkekuatan tinggi dengan tinggi gelombang 54 mm yang dipasangi End Stop 54.',
      specs: [
        { label: 'Lebar', value: '620 mm' },
        { label: 'Tinggi', value: '54 mm' },
        { label: 'Hemat Cor', value: 'Hingga 18.31%' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) 8×13 / 10×16',
      subtitle: 'Sekrup Pengunci End Stop ke Floordeck',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Sekrup',
      description:
        'Sekrup berkepala wafer atau truss head dengan mata bor tajam untuk mengunci bibir End Stop ke floordeck.',
      specs: [
        { label: 'Ukuran', value: '8 × 13 mm / 10 × 16 mm' },
        { label: 'Mata Bor', value: 'Sharp Point SDS' },
        { label: 'Finishing', value: 'Zinc Plated Coated' }
      ]
    },
    {
      name: 'Wire Mesh M6 – M8',
      subtitle: 'Jaring Kawat Tulangan Cor Pelat',
      image: '/assets/struktural/card-clean-wiremesh.png',
      badge: 'Tulangan Cor',
      description:
        'Jaring kawat baja las sebagai tulangan atas pelat beton cor yang dipasang di atas floordeck.',
      specs: [
        { label: 'Diameter', value: 'M6 | M7 | M8' },
        { label: 'Spasi', value: '150 × 150 mm' },
        { label: 'Mutu', value: 'Baja U-50 SNI' }
      ]
    }
  ]

  // 5-step installation
  const installationSteps: string[] = [
    'Pastikan seluruh lembaran floordeck (Ecodeck atau KF-620) telah terpasang dan terkunci kencang pada balok penumpu.',
    'Posisikan pelat End Stop KENCANA pada ujung lembaran floordeck yang menghadap ke luar tepi balok.',
    'Rapatkan lekukan End Stop tepat mengikuti bentuk profil lembah dan puncak gelombang floordeck.',
    'Kencangkan End Stop ke rusuk floordeck menggunakan sekrup SDS pada setiap jarak 30-40 cm agar terkunci rapat.',
    'Periksa kembali sambungan tepi untuk memastikan tidak ada celah terbuka sebelum adukan beton cor dituang.'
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

