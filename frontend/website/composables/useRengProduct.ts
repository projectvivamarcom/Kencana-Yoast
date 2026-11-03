import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem,
  RoofingShowcaseItem
} from '~/types/roofing'

export const useRengProduct = () => {
  const { locale, t } = useI18n()
  const isEn = computed(() => locale.value === 'en')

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

  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Advantages' : 'Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' }
  ])

  const colorSwatches: ColorSwatchItem[] = []

  // Key metrics 4-column bar matching Image 1
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '6 Meters' : '6 Meter' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.40 – 0.50) mm' },
    { label: isEn.value ? 'Profile Variants' : 'Varian Profil', value: 'TH 25 | TH 30 | TH 45' },
    { label: isEn.value ? 'Steel Material' : 'Bahan Baja', value: 'Zinium® G550' }
  ])

  // Parameter specifications (right side beside 3D viewer) matching Image 1
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material Standard' : 'SNI Bahan',
      value: '4096:2019',
      sublabel: isEn.value ? 'Quality tested material' : 'Bahan yang sudah teruji kualitasnya'
    },
    {
      label: isEn.value ? 'Profile Standard' : 'SNI Profil',
      value: 'SNI 8399:2017',
      sublabel: isEn.value
        ? 'Guarantees minimum AZ/AS100 material and certified product thickness'
        : 'Menjamin bahan material yang digunakan minimum AZ/AS100 dan ketebalan produk terjamin'
    },
    {
      label: isEn.value ? 'Asymmetric Design' : 'Bentuk Desain',
      value: isEn.value ? 'Precision Asymmetric Profile for Rigid Grip' : 'Profil Asimetris Presisi Cengkeram Kuat'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan Pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: isEn.value ? 'Yield Strength' : 'Kekuatan Leleh',
      value: isEn.value ? 'Minimum 5500 kg/cm² (G550)' : 'Tegangan Leleh Minimum 5500 kg/cm² (G550)'
    },
    {
      label: isEn.value ? 'Roof Tile Seating' : 'Aplikasi Dudukan',
      value: isEn.value ? 'Metal Tiles, Ceramic Tiles, & Concrete Tiles' : 'Dudukan Genteng Metal, Keramik, & Beton'
    }
  ])

  // Showcase Cards matching Figma Image 4 (3 HTML cards)
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Prevents tile slippage with sturdy seating' : 'Dudukan genteng lebih stabil',
      image: '/assets/struktural/showcase-reng-tak-merosot.webp',
      imageAlt: isEn.value ? 'Prevents roof tiles from slipping KENCANA Batten' : 'Membuat genteng tidak mudah merosot'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Aluminium-Zinc (AZ) 100 Coated' : 'Profil asiemtris presisi',
      image: '/assets/struktural/showcase-reng-az100.webp',
      imageAlt: isEn.value ? 'Aluminium-Zinc (AZ) 100 Coated' : 'Berlapis Aluminium-Zinc (AZ) 100'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Rust Resistant' : 'Struktur reng kokoh',
      image: '/assets/struktural/showcase-reng-tahan-karat.webp',
      imageAlt: isEn.value ? 'Rust Resistant Zinium Steel' : 'Tahan karat'
    }
  ])

  // Features list - 4 Keunggulan from Image 2
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Zinc–Aluminium Coated Steel Material' : 'Material Baja Lapis Zinc–Aluminium',
      description: '',
      iconName: 'layer 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Rust & Termite Resistant' : 'Tahan Karat & Rayap',
      description: '',
      iconName: 'shield (6) 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'More Cost-Effective than Wood' : 'Lebih Hemat daripada Kayu',
      description: isEn.value
        ? 'Long-term cost savings due to minimal maintenance.'
        : 'Hemat biaya jangka panjang karena minim perawatan.',
      iconName: 'money-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value
        ? 'Free Roof Truss Structural Consultation & Calculation Estimation'
        : 'Free Jasa Konsultasi & Estimasi Perhitungan Struktur Rangka Atap',
      description: '',
      iconName: 'software 1.png'
    }
  ])

  // Types list matching Image 1 specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Batten TH 25 (0.40 – 0.50 mm)' : 'Reng TH 25 (0.40 – 0.50 mm)',
      code: 'RENG-TH25',
      lebarEfektif: isEn.value ? 'Height 25 mm' : 'Tinggi 25 mm',
      tinggiGelombang: isEn.value ? 'Flange 10/10 mm | Lip 4/4 mm' : 'Sayap 10/10 mm | Bibir 4/4 mm',
      aplikasi: isEn.value
        ? 'Length 6 Meters — Batten support for stone-coated tiles, smooth metal tiles, and light corrugated roofs.'
        : 'Panjang 6 Meter — Dudukan genteng metal berpasir, genteng metal polos, dan atap gelombang ringan.'
    },
    {
      name: isEn.value ? 'Batten TH 30 (0.40 – 0.50 mm)' : 'Reng TH 30 (0.40 – 0.50 mm)',
      code: 'RENG-TH30',
      lebarEfektif: isEn.value ? 'Height 30 mm' : 'Tinggi 30 mm',
      tinggiGelombang: isEn.value ? 'Flange 11/11 mm | Lip 3/3 mm' : 'Sayap 11/11 mm | Bibir 3/3 mm',
      aplikasi: isEn.value
        ? 'Length 6 Meters — Universal batten profile for medium to heavy roof applications.'
        : 'Panjang 6 Meter — Profil reng universal untuk pemasangan berbagai penutup atap berbobot sedang hingga berat.'
    },
    {
      name: isEn.value ? 'Batten TH 45 (0.40 – 0.50 mm)' : 'Reng TH 45 (0.40 – 0.50 mm)',
      code: 'RENG-TH45',
      lebarEfektif: isEn.value ? 'Height 45 mm' : 'Tinggi 45 mm',
      tinggiGelombang: isEn.value ? 'Flange 12/12 mm | Lip 4/4 mm' : 'Sayap 12/12 mm | Bibir 4/4 mm',
      aplikasi: isEn.value
        ? 'Length 6 Meters — High-profile batten for heavy concrete/ceramic tile roofs.'
        : 'Panjang 6 Meter — Profil reng tinggi kokoh untuk dudukan genteng keramik, genteng beton, dan atap bentang lebar.'
    }
  ])

  // Compatible accessories matching user request & original catalog
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      titleColor: 'text-[#C90000]',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: isEn.value ? 'Official Fastener' : 'Fastener Resmi',
      description: isEn.value
        ? 'Self-drilling screw (SDS), also known as TEK screw, featuring a drill-point tip that creates its own pilot hole in steel framing.'
        : 'Self Drilling Screw (SDS),juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung ‘model mata bor’ yang mengebor sendiri lubang pilotnya.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '8 x 13 | 12 x 20\n12 x 45 | 12 x 50' }
      ]
    }
  ])

  // Installation steps
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure all KENCANA C-Channel trusses and rafters are aligned parallel, sturdy, and evenly spaced.',
    'Begin batten installation from the bottom eaves upward toward the roof ridge.',
    'Measure the module spacing between battens using a tape measure or batten template gauge according to tile wave specifications.',
    'Fasten the asymmetrical batten flange to each rafter using 2 SDS batten screws at every intersection point.',
    'Check batten alignment with a guide string before all tiles are laid and locked.'
  ] : [
    'Pastikan seluruh kuda-kuda dan kasau Kanal C KENCANA telah terpasang sejajar, kokoh, dan berjarak konsisten.',
    'Mulai pemasangan reng dari bagian tepi bawah jurai tiris (eaves) menuju puncak bubungan atap.',
    'Ukur modul jarak antar reng menggunakan meteran atau mal pengatur jarak reng sesuai spesifikasi panjang gelombang genteng.',
    'Kencangkan sayap reng asimetris ke setiap kasau menggunakan 2 buah sekrup SDS reng di setiap titik pertemuan.',
    'Cek kelurusan garis reng dengan benang penarik sebelum seluruh genteng mulai disusun dan dikunci.'
  ])

  const productData = computed(() => ({
    title: isEn.value ? 'Asymmetrical Batten' : 'Reng Asimetris',
    category: isEn.value ? 'Batten' : 'Reng',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Lightweight Steel Framing' : 'Rangka Baja Ringan',
    subCategoryUrl: '/produk-struktural-rangkaatap',
    heroBgImage: '/assets/img/herokanalc.jpeg',
    introBadge: isEn.value
      ? 'Asymmetrical Angle Innovation Precision Lock & SNI 8399:2017'
      : 'Inovasi Sudut Asimetris Kunci Presisi & SNI 8399:2017',
    introHeading: isEn.value ? 'KENCANA Asymmetrical Batten' : 'Reng Asimetris KENCANA',
    introDescription: isEn.value
      ? 'Engineered as a roof framing support with an asymmetrical profile that provides superior stability for roof tile seating. Its precision geometry maintains uniform tile alignment and reinforces the roof structure.'
      : 'Dirancang sebagai komponen pendukung rangka atap dengan bentuk asimetris yang memberikan tumpuan lebih stabil untuk pemasangan genteng. Desain presisinya membantu menjaga posisi genteng tetap rapi dan memperkuat struktur atap.',
    sideImage: '/assets/struktural/prod-reng-asimetris-clean.png',
    horizontalProductImage: '/assets/struktural/prod-reng-asimetris-clean.png',
    technicalBannerBg: '/assets/struktural/hero-reng-asimetris.webp',
    technicalBannerText: isEn.value
      ? 'Equipped with stiffening ribs that provide superior rigidity and structural strength.'
      : 'Profil memiliki rusuk pengaku, sehingga kekuatan produk lebih kuat dan kokoh',
    technicalDrawingImage: '/assets/struktural/spek-reng-asimetris.png',
    model3dUrl: '/assets/struktural/Reng-TH25.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }))

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    keyMetrics,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
