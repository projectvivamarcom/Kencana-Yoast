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

export const useEcotrimProduct = () => {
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
    { label: 'Lebar Efektif', value: '1.060 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.60 mm' },
    { label: 'Bahan Material', value: 'Zinium® G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ecotrim-1060 KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
    { label: 'Bentuk Profil', value: '5 Gelombang Trapesium dengan Rusuk Mikro Anti-Penyok' },
    { label: 'Lebar Efektif', value: '1.060 mm (Lebar Ekstra Ekonomis)' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.60 mm (BMT / TCT)' },
    { label: 'Kemiringan Minimum', value: '5°' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Fungsi Aplikasi', value: 'Atap Bangunan & Dinding Cladding Eksterior' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Inovasi Rusuk Kaku',
      title: 'Profil Kaku Tidak Mudah Penyok',
      description:
        'Dilengkapi rusuk pengaku mikro pada lembah gelombangnya yang meningkatkan momen inersia penampang, aman saat diinjak saat pemasangan atau pemeliharaan berkala.',
      image: '/assets/roofing-walling/atap/ecotrim.png',
      imageAlt: 'Inovasi Profil Anti-Penyok Ecotrim Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Lebar Ekstra 1.060 mm',
      title: 'Efisiensi Biaya & Kecepatan Kerja',
      description:
        'Cakupan modul lebar ekstra 1.060 mm memangkas kebutuhan lembaran atap dan jumlah sambungan overlap samping, memaksimalkan efisiensi anggaran konstruksi.',
      image: '/assets/roofing-walling/atap/spek-ecotrim.png',
      imageAlt: 'Spesifikasi Gambar Teknis Ecotrim Kencana'
    }
  ]

  // Features converted from Group-48096647-scaled.png into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Inovasi Profil Anti-Penyok',
      description:
        'Rusuk mikro pada setiap lembah gelombang meningkatkan momen inersia penampang, membuat atap tidak mudah penyok saat diinjak aplikator di proyek.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-2',
      title: 'Lebar Ekstra 1.060 mm',
      description:
        'Salah satu profil terlebar di kelasnya, memberikan efisiensi luasan maksimum dan biaya pemasangan per meter persegi yang sangat ekonomis.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-3',
      title: 'Overlapping Saling Mengunci',
      description:
        'Desain lipatan overlap yang saling mengait rapat menjamin sambungan lembaran kokoh dan kedap air dari terpaan tempias angin hujan lebat.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-4',
      title: 'Multifungsi: Atap & Cladding',
      description:
        'Profil 5 gelombang simetris yang proporsional sangat elegan digunakan baik untuk penutup atap maupun pelapis dinding eksterior pabrik dan gudang.',
      iconName: 'Building2'
    },
    {
      id: 'feat-5',
      title: 'Baja High-Tensile G550',
      description:
        'Terbuat dari baja mutu tinggi bertegangan tarik leleh ≥ 550 MPa standar SNI, tangguh menahan beban lendut dan hembusan angin badai.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-6',
      title: 'Perlindungan Zinium® Tropis',
      description:
        'Ketahanan karat prima berkat paduan 55% Aluminium, 43.5% Seng, dan 1.5% Silikon yang aktif melindungi dari cuaca ekstrem iklim Indonesia.',
      iconName: 'Sparkles'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Ecotrim 1060',
      code: 'ECOTRIM-1060',
      lebarEfektif: '1.060 mm',
      tinggiGelombang: '25 mm',
      aplikasi:
        'Atap pabrik, pergudangan modern, kanopi fasilitas publik, gedung komersial, dan dinding cladding industri.'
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
        'Baut SDS berkualitas tinggi berpelapis anti karat dilengkapi washer EPDM elastis anti bocor untuk mengikat puncak rusuk ke gording rangka.',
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
        'Baut jahit pengunci sayap sambungan overlapping lembaran Ecotrim agar saling mengait rapat tanpa renggang.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan Rusuk' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium®',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap trapesium presisi yang menutup pertemuan puncak atap secara kedap dari curah hujan deras.',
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
        'Pelindung perbatasan tepi atap, lisplang samping, dan dinding sopi-sopi pencegah tempias air hujan dengan estetika seragam.',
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
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gedung/pabrik serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan struktur rangka atap atau gording telah terpasang sejajar dengan jarak bentang rekomendasi teknisi KENCANA®.',
    'Pasang lembaran Ecotrim pertama tegak lurus terhadap garis talang dan pasang sekrup SDS pada rusuk gelombang puncak.',
    'Posisikan lembaran berikutnya dengan menumpangkan sisi rusuk overlapping hingga saling mengunci rapat.',
    'Perkuat pertemuan sayap overlap dengan baut jahit waferhead setiap jarak 50 cm untuk mencegah celah kapilaritas akibat tiupan angin.'
  ]

  const productData = {
    title: 'Ecotrim 1060',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® 5-Rib Anti-Dent Series',
    introHeading: 'Inovasi Atap 5 Gelombang Ekstra Lebar 1060 mm dengan Profil Kaku Tidak Mudah Penyok',
    introDescription:
      'Atap dengan 5 gelombang ini tidak hanya dilengkapi dengan overlapping yang saling mengunci dan alur pengaman, sehingga aman dari kebocoran. Inovasi profil pada Ecotrim pun membuat produk ini tidak mudah penyok. Dilengkapi pula dengan berbagai pilihan warna, menjadikan Ecotrim siap untuk mempercantik tampilan bangunan.',
    sideImage: '/assets/roofing-walling/atap/ecotrim.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Inovasi profil pada Ecotrim pun membuat produk ini tidak mudah penyok dan aman dari kebocoran berkat sistem overlapping yang saling mengunci.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-ecotrim.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecotrim.glb',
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
