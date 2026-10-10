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

export const useKr9Product = () => {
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
    { label: 'Lebar Efektif', value: '680 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'KR 9680' },
    { label: 'Lebar Efektif', value: '680 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // 3-Column Showcase Cards matching Excel & RoofingIntroSection
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Bentang Lebar',
      title: 'Ideal untuk Bangunan Bentang Lebar & Landai',
      description:
        'Konfigurasi 9 gelombang rapat presisi mendistribusikan beban merata untuk efisiensi rangka konstruksi.',
      image: '/assets/roofing-walling/atap/kr9-card-tampungan-clean.png',
      imageAlt: 'Atap KR-9 680 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Proteksi Bocor',
      title: 'Proteksi Anti Bocor Sambungan Samping',
      description:
        'Overlap presisi mencegah rembesan kapiler air hujan dan tempias angin badai tropis.',
      image: '/assets/roofing-walling/atap/kr9-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlapping KR-9 680 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Serbaguna',
      title: 'Solusi Serbaguna Atap & Dinding Cladding',
      description:
        'Tampilan profil rapi simetris menjadikannya pilihan populer baik sebagai atap maupun dinding penutup industri.',
      image: '/assets/roofing-walling/atap/kr9-card-dayaalir-clean.png',
      imageAlt: 'Aplikasi KR-9 680 Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  // Features matching live site (Group-48096688-1-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Sesuai untuk bentangan lebar',
      description:
        'Sesuai untuk bangunan dengan bentangan lebar dan landai (sudut kecil)',
      icon: '/assets/img/icon/warehouse 1.png'
    },
    {
      id: 'feat-2',
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-3',
      title: 'Tahan Karat',
      description:
        'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Ukuran sesuai permintaan',
      description:
        'Jarak dan panjang sesuai pesanan',
      icon: '/assets/img/icon/width 1.png'
    },
    {
      id: 'feat-5',
      title: 'Fasilitas Roll On Site (ROS)',
      description:
        '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    },
    {
      id: 'feat-6',
      title: 'Daya tampung air lebih besar',
      description:
        'Aliran pembuangan limpasan air hujan lebih optimal',
      icon: '/assets/img/icon/rain (3) 1.png'
    }
  ]

  // Modular types list (KR 9680, KR 10760, KR 12930)
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KR 9680',
      code: 'KR-9-680',
      lebarEfektif: '680 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Atap hunian perumahan, ruko, garasi carport, shelter fasilitas umum, dan kanopi minimalis modern.'
    },
    {
      name: 'KR 10760',
      code: 'KR-10-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '20 mm',
      aplikasi:
        'Bangunan bentangan lebar, gudang komersial, pabrik, dan perumahan sudut landai.'
    },
    {
      name: 'KR 12930',
      code: 'KR-12-930',
      lebarEfektif: '930 mm',
      tinggiGelombang: '15 mm',
      aplikasi:
        'Proyek skala luas industri, kanopi ekstra lebar, dan pergudangan logistik dengan produktivitas perakitan tinggi.'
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
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording tanpa merusak lembaran.',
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
        'Baut jahit pengunci sayap sambungan overlap lembaran KR-9 agar saling mengait rapat tanpa celah renggang.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap trapesium presisi berdaya tahan korosi tinggi menjamin kerapatan puncak bidang atap.',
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
        'Pelindung sudut tepi dan dinding sopi-sopi untuk estetika rapi dan proteksi tempias air hujan.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu ruangan serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.',
    'Kunci sambungan overlap samping dengan sekrup SDS Kencana setiap tumpuan gording reng.',
    'Pastikan alur pengaman sambungan overlap saling menangkup rapat tanpa terpuntir.',
    'Gunakan baut jahit waferhead di antara jarak gording untuk memastikan sambungan terkunci sempurna.'
  ]

  const productData = {
    title: 'KR 9680',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-kr9-kr10-kr12.png',
    introBadge: 'KENCANA Multi-Rib Series',
    introHeading: 'Solusi Atap 9 Gelombang Rapat untuk Distribusi Aliran Air Hujan Optimal',
    introDescription:
      'Dirancang sebagai solusi atap baja ringan tahan karat dengan profil sembilan gelombang yang lebih rapat untuk membantu mengoptimalkan aliran air hujan. Memberikan perlindungan lebih dengan karakter atap yang kuat dan tegas.',
    sideImage: '/assets/roofing-walling/atap/kr9.png',
    technicalBannerBg: '/assets/roofing-walling/atap/kr9-680-kr10-760-kr12-930-banner.webp',
    technicalBannerText:
      'Dilengkapi pula dengan alur pengaman, menjadikan produk ini aman dari kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-kr9-kr10-kr12.png',
    model3dUrl: '/assets/roofing-walling/atap/KR9.glb',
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

