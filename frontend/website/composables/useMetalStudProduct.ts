import { ref } from 'vue'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem
} from '~/types/roofing'

export const useMetalStudProduct = () => {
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

  // Exact 5 navigation tabs matching standard template & live site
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

  // Product metadata
  const productData = {
    title: 'Metal Stud',
    category: 'Metal Stud',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Rangka Partisi',
    subCategoryUrl: '/produk-sub-struktural-rangka-partisi',
    heroBgImage: '/assets/struktural/hero-metal-stud.webp',
    sideImage: '/assets/struktural/prod-metal-stud-clean.png',
    horizontalProductImage: '/assets/struktural/prod-metal-stud-clean.png',
    model3dUrl: '/assets/struktural/Metal-Stud.glb',
    has3dModel: true,
    productImage: '/assets/struktural/prod-metal-stud-clean.png',
    introHeading: 'Metal Stud KENCANA Rangka Tiang Dinding Partisi Presisi',
    introDescription:
      'Metal Stud KENCANA hadir sebagai solusi rangka dinding baja ringan yang presisi, dilengkapi lubang jalur kabel untuk pemasangan yang lebih praktis dan efisien waktu.',
    technicalDrawingImage: '/assets/struktural/spek-metal-stud.png',
    technicalBannerBg: '/assets/struktural/anatomy-metal-stud-ringan.jpg',
    technicalBannerText:
      'Metal Stud juga dilengkapi dengan lubang sebagai jalur kabel. Sehingga akan membuat pemasangan lebih praktis dan efisien waktu'
  }

  // 3 Pure HTML Anatomy cards replacing baked text graphic
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Proteksi Maksimal',
      title: 'Tahan Api & Anti Rayap',
      description:
        'Material baja ringan non-combustible tidak merambatkan api dan 100% kebal serangan rayap, menjamin keamanan jangka panjang gedung bertingkat dan residensial.',
      image: '/assets/struktural/part-metal-stud-tahanapi.png',
      imageAlt: 'Metal Stud Tahan Api'
    },
    {
      id: 'showcase-2',
      badge: 'Efisiensi Instalasi',
      title: 'Ringan & Praktis',
      description:
        'Bobot ringan mengurangi beban mati struktur bangunan secara signifikan, mempermudah mobilisasi vertikal di lokasi proyek, serta mempercepat durasi konstruksi.',
      image: '/assets/struktural/part-metal-stud-ringan.png',
      imageAlt: 'Metal Stud Ringan & Praktis'
    },
    {
      id: 'showcase-3',
      badge: 'Fitur Utilitas',
      title: 'Jalur Kabel & Rusuk Knurling',
      description:
        'Dilengkapi punch hole utilitas terintegrasi untuk instalasi jalur kabel listrik dan pipa air tanpa perlu melubangi profil manual di lapangan. Rusuk knurling mencegah sekrup meleset.',
      image: '/assets/struktural/part-metal-stud-jalurkabel.png',
      imageAlt: 'Metal Stud Lubang Utilitas Terintegrasi'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics: RoofingMetric[] = [
    { label: 'Tinggi Profil', value: '73 mm' },
    { label: 'Lebar', value: '26 mm' },
    { label: 'Panjang', value: '3 m' },
    { label: 'Ketebalan', value: '0.35 - 0.50 mm' },
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Tinggi Profil', value: '73 mm' },
    { label: 'Lebar', value: '26 mm' },
    { label: 'Panjang', value: '3 m' },
    { label: 'Ketebalan', value: '0.35 - 0.50 mm' },
  ]

  // Key core specs matching live website
  const coreSpecs = [
    { label: 'Tinggi Profil', value: '73 mm' },
    { label: 'Lebar', value: '26 mm' },
    { label: 'Panjang', value: '3 m' },
    { label: 'Ketebalan', value: '0.35 - 0.50 mm' },
  ]

  // Complete Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Metal Stud' },
    { label: 'Tinggi Profil', value: '73 mm' },
    { label: 'Lebar', value: '26 mm' },
    { label: 'Panjang', value: '3 m' },
    { label: 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: 'Fitur', value: 'Dilengkapi dengan lubang sebagai jalur kabel' },
  ]

  // The 8 EXACT Features from live site
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Ringan dan praktis',
      description: 'Bobot ringan mempermudah pemasangan partisi',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-2',
      title: 'Tahan api',
      description: 'Material baja tahan rambatan api non-combustible',
      iconName: 'fire-prevention 1.png'
    },
    {
      id: 'feat-3',
      title: 'Tanpa pengecetan ulang',
      description: 'Finishing lapisan galvalum tidak perlu dicat ulang',
      iconName: 'paint 1.png'
    },
    {
      id: 'feat-4',
      title: 'Pemasangan mudah',
      description: 'Sistem interlocking presisi mempercepat pengerjaan dinding partisi',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-5',
      title: 'Kaku & rigid',
      description: 'Profil berpenampang kaku menjaga dinding partisi tetap tegak lurus',
      iconName: 'collapse 1.png'
    },
    {
      id: 'feat-6',
      title: 'Anti rayap',
      description: 'Tahan serangan hama rayap seumur hidup',
      iconName: 'bug_690870 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: 'Spangle/bunga baja nampak jelas',
      description: 'Kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal',
      iconName: 'pattern-2 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: 'Tahan karat',
      description: 'Lapisan Zinc-Aluminium memberikan proteksi maksimal dari karat',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Types list matching original dimensional specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Metal Stud 73×26 Standar (0.35 mm)',
      code: 'STUD-73-035',
      lebarEfektif: '73 mm (Lebar Badan / Web)',
      tinggiGelombang: '26 mm (Sayap Flange)',
      aplikasi: 'Panjang 3.00 M — Pilihan ekonomis untuk partisi interior ruangan kering, rumah tinggal, dan penyekat non-struktural.'
    },
    {
      name: 'Metal Stud 73×26 Medium (0.40 – 0.45 mm)',
      code: 'STUD-73-040',
      lebarEfektif: '73 mm (Lebar Badan / Web)',
      tinggiGelombang: '26 mm (Sayap Flange)',
      aplikasi: 'Panjang 3.00 M — Ketebalan seimbang untuk partisi gedung kantor, ruang pertemuan, dan koridor dengan lalu lintas menengah.'
    },
    {
      name: 'Metal Stud 73×26 Heavy Duty (0.50 mm)',
      code: 'STUD-73-050',
      lebarEfektif: '73 mm (Lebar Badan / Web)',
      tinggiGelombang: '26 mm (Sayap Flange)',
      aplikasi: 'Panjang 3.00 M — Profil ekstra rigid untuk partisi dinding tinggi (high-wall ceiling), rumah sakit, dan peredam akustik dobel gipsum.'
    }
  ]

  // Compatible accessories matching partition drywall system
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'U Runner KENCANA 75×31',
      subtitle: 'Rangka Bantalan Horizontal Dudukan Metal Stud',
      image: '/assets/struktural/prod-sub-u-runner.webp',
      badge: 'Pasangan Resmi',
      description:
        'Profil track U presisi sebagai dudukan atas (plafon) dan bawah (lantai) tiang Metal Stud Kencana agar dinding sekat kokoh dan tegak 90°.',
      specs: [
        { label: 'Dimensi', value: '75 × 31 mm' },
        { label: 'Panjang', value: '3.00 Meter' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: 'Drywall Screw / Sekrup Gypsum',
      subtitle: 'Sekrup Khusus Papan Partisi Kepala Bugle Tajam',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Partisi',
      description:
        'Sekrup gypsum berulir tajam dengan lapisan black phosphated anti karat, mencengkeram kuat ke rusuk knurling Metal Stud tanpa merusak kertas gipsum.',
      specs: [
        { label: 'Pilihan Ukuran', value: '6 × 1" | 6 × 1¼" | 6 × 1⅝"' },
        { label: 'Mata Bor', value: 'Sharp Point / Bugle Head' },
        { label: 'Finishing', value: 'Black Phosphate Coated' }
      ]
    },
    {
      name: 'Dynabolt & Ramset Fastener',
      subtitle: 'Angkur Pengikat Track U Runner ke Lantai & Balok Beton',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Base Anchor',
      description:
        'Baut angkur ekspansi baja berkekuatan tinggi untuk mengunci posisi U-Runner ke lantai semen atau plat lantai beton dengan stabil.',
      specs: [
        { label: 'Ukuran', value: 'M8 × 40 mm / M10 × 50 mm' },
        { label: 'Bahan', value: 'Baja Galvanis Tahan Tekan' },
        { label: 'Aplikasi', value: 'Anchor U-Runner ke Lantai Beton' }
      ]
    }
  ]

  // 5-step installation steps matching string[]
  const installationSteps: string[] = [
    'Tentukan garis as dinding partisi pada lantai dan langit-langit (plafon) menggunakan laser level atau waterpass untuk memastikan bidang tegak lurus sempurna.',
    'Pasang profil bantalan U-Runner Kencana pada lantai dan dak plafon, lalu kencangkan dengan dynabolt atau ramset paku tembak setiap jarak maksimal 60 cm.',
    'Potong profil Metal Stud Kencana setinggi celah ruangan dikurangi 5 mm. Selipkan ke dalam track U-Runner secara vertikal dengan modul jarak 60 cm (atau 40 cm untuk beban berat/akustik).',
    'Tarik kabel instalasi listrik dan pipa melalui lubang utilitas terintegrasi pada badan Metal Stud tanpa perlu melubangi rangka secara manual.',
    'Pasang lembaran papan partisi (gypsum / GRC board) dan kencangkan dengan sekrup drywall berjarak 20-30 cm, lalu rapikan sambungan dengan joint compound.'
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
