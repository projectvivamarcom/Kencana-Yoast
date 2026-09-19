import { ref } from 'vue'
import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem
} from '~/types/roofing'

export const useWallAngleProduct = () => {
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

  const productData = {
    title: 'Wall Angle',
    category: 'Wall Angle',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Rangka Plafon',
    subCategoryUrl: '/produk-sub-struktural-rangka-plafon',
    heroBgImage: '/assets/struktural/proyek-hollow-plafon.jpg',
    horizontalProductImage: '/assets/struktural/prod-sub-plafon-wall-angle.webp',
    model3dUrl: '/assets/struktural/Wall-Angle-Lipat-Dengan-Embos.glb',
    introHeading: 'Wall Angle KENCANA® Siku Penumpu Tepi Dinding Plafon Presisi',
    introDescription:
      'Optimalkan desain plafon Anda dengan Wall Angle, solusi rangka pendukung plafon yang dirancang untuk memberikan ketahanan, presisi, dan tampilan akhir yang sempurna. Sebagai elemen penting dalam sistem plafon, Wall Angle berfungsi sebagai sudutan yang menopang dan menyelaraskan pemasangan plafon, memastikan hasil yang kuat dan rapi.',
    technicalDrawingImage: '/assets/img/spesifikasi-rangka-plafon.png',
    technicalBannerBg: '/assets/struktural/exp-plafon-wall-angle.png',
    technicalBannerText:
      'Didesain dengan lapisan anti karat untuk ketahanan maksimal, tidak mudah korosi meskipun dalam lingkungan lembap.'
  }

  // 3 HTML Anatomy cards
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Presisi Sudut',
      title: 'Siku L Presisi 90°',
      description:
        'Ditekuk dengan mesin roll-forming modern menghasilkan sudut siku 90° konsisten yang menopang rangka keliling plafon secara rata tanpa gelombang.',
      image: '/assets/struktural/prod-sub-plafon-wall-angle.webp',
      imageAlt: 'Wall Angle Siku L Presisi'
    },
    {
      id: 'showcase-2',
      badge: 'Anti Karat',
      title: 'Tahan Korosi & Lembab',
      description:
        'Lapisan Zinium® Galvalum melindungi baja dari rembesan air dinding dan semen basah, menjaga perimeter plafon bebas bercak karat.',
      image: '/assets/struktural/exp-plafon-wall-angle.png',
      imageAlt: 'Wall Angle Tahan Korosi'
    },
    {
      id: 'showcase-3',
      badge: 'Finishing Rapi',
      title: 'Pertemuan Dinding Rapi',
      description:
        'Memberikan garis batas perimeter plafon yang lurus dan rata, mempermudah pemasangan lis tepi maupun perapian compound gypsum.',
      image: '/assets/struktural/proyek-hollow-plafon.jpg',
      imageAlt: 'Wall Angle Finishing Rapi'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics: RoofingMetric[] = [
    { label: 'Ukuran Profil', value: '20 × 20 mm' },
    { label: 'Panjang Standar', value: '3.00 Meter' },
    { label: 'Pilihan Tebal', value: '0.35 – 0.50 mm' },
    { label: 'Bentuk Penampang', value: 'Siku L 90°' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Dimensi Sayap', value: '20 mm × 20 mm (Presisi Siku 90°)' },
    { label: 'Panjang Standar', value: '3.00 Meter (*Custom potongan tersedia)' },
    { label: 'Fungsi Perimeter', value: 'Dudukan Tepi Keliling Rangka Plafon', isHighlight: true }
  ]

  const coreSpecs = [
    { label: 'Material', value: 'Zinium® G550', sub: 'Tegangan leleh minimum 5500 kg/cm²' },
    { label: 'SNI Material', value: '4096:2007 & SNI 8399:2017' },
    { label: 'Panjang Standar', value: '3.00 Meter' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Wall Angle KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Plafon / Perimeter Angle' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® G550 Berkekuatan Tarik Tinggi' },
    { label: 'SNI Material', value: 'SNI 4096:2007 / SNI 8399:2017' },
    { label: 'Lapisan Pelindung', value: 'Aluminium-Zinc (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Dimensi Profil', value: '20 mm x 20 mm' },
    { label: 'Panjang Standar', value: '3.00 Meter' },
    { label: 'Pilihan Ketebalan', value: '0.35 mm | 0.40 mm | 0.45 mm | 0.50 mm' },
    { label: 'Sudut Tekukan', value: 'Siku L 90° Presisi' },
    { label: 'Aplikasi', value: 'Penumpu keliling hollow plafon dan furing pada tepi dinding ruangan' }
  ]

  // The 8 EXACT Features from live site
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Kualitas Premium',
      description:
        'Terbuat dari material Zinium® berkualitas tinggi yang kuat, kokoh, dan presisi untuk hasil pemasangan yang sempurna.',
      iconName: 'Award'
    },
    {
      id: 'feat-2',
      title: 'Presisi Tinggi',
      description:
        'Ukuran yang akurat dan konsisten memastikan pemasangan lebih mudah dan rapi tanpa celah di sepanjang dinding.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-3',
      title: 'Mudah Dipasang',
      description:
        'Dirancang untuk mempermudah proses instalasi plafon, cocok untuk berbagai jenis proyek konstruksi residensial dan komersial.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-4',
      title: 'Tampilan Profesional',
      description:
        'Finishing halus dan rapi memberikan kesan lebih estetik dan premium pada hasil akhir pertemuan plafon dan dinding.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-5',
      title: 'Anti Karat dan Tahan Lama',
      description:
        'Memakai bahan Zinium berpaduan aluminium-seng yang tahan korosi meskipun dipasang pada dinding semen yang lembap.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-6',
      title: 'Siku L Presisi 90°',
      description:
        'Sudut tekukan tepat siku menjaga kerataan level rangka hollow dan papan plafon di seluruh sudut perimeter ruangan.',
      iconName: 'Ruler'
    },
    {
      id: 'feat-7',
      title: 'Anti Rayap & Jamur',
      description:
        'Bahan baja lapis tidak dapat dirusak oleh rayap dan kebal jamur, memberikan daya tahan struktural seumur bangunan.',
      iconName: 'Shield'
    },
    {
      id: 'feat-8',
      title: 'Efisiensi Konstruksi',
      description:
        'Menjadi acuan garis level keliling yang mempercepat kerja tukang dan mengurangi risiko salah potong rangka.',
      iconName: 'Coins'
    }
  ]

  const typesList: RoofingTypeItem[] = [
    {
      name: 'Wall Angle 20×20 Standar (0.35 mm)',
      code: 'WA-2020-035',
      lebarEfektif: '20 mm (Sayap Dasar)',
      tinggiGelombang: '20 mm (Sayap Tegak)',
      aplikasi: 'Panjang 3.00 M — Batang penumpu tepi plafon ekonomis untuk rumah tinggal, ruko, dan partisi interior.'
    },
    {
      name: 'Wall Angle 20×20 Medium (0.40 – 0.45 mm)',
      code: 'WA-2020-040',
      lebarEfektif: '20 mm (Sayap Dasar)',
      tinggiGelombang: '20 mm (Sayap Tegak)',
      aplikasi: 'Panjang 3.00 M — Ketebalan optimal untuk dinding sekat gedung kantor, perhotelan, dan rumah sakit.'
    },
    {
      name: 'Wall Angle 20×20 Heavy Duty (0.50 mm)',
      code: 'WA-2020-050',
      lebarEfektif: '20 mm (Sayap Dasar)',
      tinggiGelombang: '20 mm (Sayap Tegak)',
      aplikasi: 'Panjang 3.00 M — Profil ekstra kaku untuk perimeter plafon berbobot berat, drop ceiling, dan area lobi luas.'
    }
  ]

  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Hollow Plafon KENCANA® 20×40',
      subtitle: 'Rangka Batang Utama & Pembagi Plafon',
      image: '/assets/struktural/prod-sub-plafon-hollow.webp',
      badge: 'Pasangan Resmi',
      description:
        'Hollow baja ringan tahan karat dengan rusuk emboss gelombang paten untuk bidang plafon yang rata dan bebas lendut.',
      specs: [
        { label: 'Dimensi', value: '20 × 40 mm' },
        { label: 'Panjang', value: '4.00 Meter' },
        { label: 'Material', value: 'Zinium® G550' }
      ]
    },
    {
      name: 'Shadow Line KENCANA® 10×10',
      subtitle: 'Profil Tali Air Plafon Minimalis Modern',
      image: '/assets/struktural/prod-sub-plafon-shadow-line.webp',
      badge: 'Arsitektural',
      description:
        'Profil Z khusus untuk menciptakan efek tali air (shadow gap) elegan pada batas pertemuan plafon dengan dinding.',
      specs: [
        { label: 'Celah', value: '10 × 10 mm' },
        { label: 'Panjang', value: '3.00 Meter' },
        { label: 'Fungsi', value: 'Anti Retak Sudut' }
      ]
    },
    {
      name: 'Drywall Screw / Sekrup Gypsum',
      subtitle: 'Sekrup Khusus Papan Partisi & Plafon',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Rangka',
      description:
        'Sekrup berkepala bugle tajam dengan lapisan black phosphated anti karat, mencengkeram kuat ke profil baja.',
      specs: [
        { label: 'Pilihan Ukuran', value: '6 × 1" | 6 × 1¼" | 6 × 1⅝"' },
        { label: 'Tipe Kepala', value: 'Bugle Head Sharp Point' },
        { label: 'Finishing', value: 'Black Phosphate Coated' }
      ]
    },
    {
      name: 'Paku Beton & Fischer',
      subtitle: 'Pengencang Siku ke Dinding Bata / Plesteran',
      image: '/assets/struktural/card-terkait-kanalum.png',
      badge: 'Wall Fastener',
      description:
        'Paku baja berkekuatan tinggi untuk mengunci posisi sayap tegak Wall Angle pada dinding bata plesteran secara permanen.',
      specs: [
        { label: 'Ukuran', value: '1" – 1½"' },
        { label: 'Bahan', value: 'Baja Karbon Keras' },
        { label: 'Aplikasi', value: 'Pengikatan Siku ke Dinding' }
      ]
    }
  ]

  const installationSteps: string[] = [
    'Tentukan garis ketinggian plafon menggunakan laser level atau selang timbang air, lalu buat garis sipatan kapur keliling dinding ruangan.',
    'Posisikan sayap horizontal Wall Angle Kencana tepat sejajar pada garis acuan elevasi dinding.',
    'Pasang paku beton atau sekrup fischer setiap jarak 40-50 cm untuk memastikan siku terikat kencang dan tidak bergetar.',
    'Pada setiap sudut ruangan 90°, potong sayap bawah Wall Angle dengan sudut miter 45° agar pertemuan sudut rapi tanpa celah menumpuk.',
    'Letakkan ujung rangka Hollow atau Furing Kencana di atas sayap horizontal Wall Angle, lalu kencangkan dengan sekrup wafer head.'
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

