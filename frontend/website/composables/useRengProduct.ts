import { getNeutralColorSwatches } from '~/composables/useRoofingColors'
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
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' }
  ])

  const colorSwatches: ColorSwatchItem[] = getNeutralColorSwatches()

  // Key metrics 4-column bar matching live site
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Length' : 'Panjang', value: '6 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: isEn.value ? 'Profile Variants' : 'Varian Profil', value: 'TH 25 | TH 30 | TH 45' },
    { label: isEn.value ? 'Material' : 'Material', value: 'G 550 (SNI)' },
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material' : 'Material',
      value: 'Zinium® G550',
      sublabel: isEn.value ? 'Minimum yield strength 5,500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Material',
      value: '4096:2019'
    },
    {
      label: isEn.value ? 'Max Length' : 'Panjang Max',
      value: isEn.value ? '6 Meters' : '6 Meter'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan pelindung',
      value: isEn.value ? 'Zinc – Aluminium' : 'Zinc – Aluminium'
    }
  ])

  // Showcase Cards matching Figma Image 4 (3 HTML cards)
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Prevents tile slippage with sturdy seating' : 'Dudukan genteng lebih stabil',
      image: '/assets/struktural/showcase-reng-tak-merosot.webp',
      imageAlt: isEn.value ? 'Prevents roof tiles from slipping KENCANA Batten' : 'Membuat genteng tidak mudah merosot',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Aluminium-Zinc (AZ) 100 Coated' : 'Profil asimetris presisi',
      image: '/assets/struktural/showcase-reng-az100.webp',
      imageAlt: isEn.value ? 'Aluminium-Zinc (AZ) 100 Coated' : 'Berlapis Aluminium-Zinc (AZ) 100',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Rust Resistant' : 'Struktur reng kokoh',
      image: '/assets/struktural/showcase-reng-tahan-karat.webp',
      imageAlt: isEn.value ? 'Rust Resistant Zinium Steel' : 'Tahan karat',
      fit: 'cover'
    }
  ])

  // Features list
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Guaranteed Thickness & Certified AZ Coating' : 'Ketebalan dan AZ Pasti terjamin',
      description: isEn.value ? 'In accordance with SNI Standard Law No. 8399:2017' : 'Sesuai UU SNI NO. 8399 2017',
      iconName: 'thickness 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Material G.550 (High Tensile Strength)' : 'Material G.550 (Tensile Strength)',
      description: isEn.value ? 'Certified with SNI BjLAS 4096:2007/2019 standards' : 'Sudah memiliki SNI BjLAS 4096:2007/2019',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Reinforced Stiffener Rib Profile' : 'Profil memiliki rusuk pengaku',
      description: isEn.value ? 'Delivers enhanced structural strength and rigidity' : 'Sehingga kekuatan produk lebih kuat dan kokoh',
      iconName: 'silhouette 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Product Backed by Official IPR / Patent Recognition' : 'Produk sudah mendapatkan rekomendasi HAKI',
      description: isEn.value ? 'Innovative profile design officially patented & certified' : 'Desain profil inovatif yang resmi bersertifikat HAKI',
      iconName: 'certificate 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Supported by MaxiCAD Engineering Software' : 'Memiliki software MaxiCAD',
      description: isEn.value ? 'For accurate structural frame and load calculations' : 'Untuk perhitungan struktur rangka dan beban',
      iconName: 'software 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Laboratory Tensile Strength Tested' : 'Memiliki uji kekuatan tarik (Lab)',
      description: isEn.value ? 'Rigorously tested by independent laboratories to guarantee maximum tensile strength' : 'Teruji laboratorium independen untuk memastikan kekuatan tarik maksimal',
      iconName: 'test-tubes 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Clear Visible Steel Spangles' : 'Spangle/bunga baja nampak jelas',
      description: isEn.value ? 'Distinct visible steel spangle crystallization indicating optimal coating quality' : 'Kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal',
      iconName: 'pattern-2 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value ? 'Galvalume alloy material renowned for superior rust and corrosion resistance' : 'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Reng TH 25 (0.40 - 0.45 mm)',
      code: 'RENG-TH25',
      lebarEfektif: isEn.value ? 'Height 25 mm | Peak 16 mm' : 'Tinggi 25 mm | Puncak 16 mm',
      tinggiGelombang: isEn.value ? 'Flange 10/10 mm | Lip 4/4 mm' : 'Sayap 10/10 mm | Bibir 4/4 mm',
      aplikasi: isEn.value
        ? 'Length 6 Meters — Batten support for stone-coated tiles, smooth metal tiles, and light corrugated roofs.'
        : 'Panjang 6 Meter — Dudukan genteng metal berpasir, genteng metal polos, dan atap gelombang ringan.'
    },
    {
      name: isEn.value ? 'Reng TH 30 Standard (0.40 - 0.50 mm)' : 'Reng TH 30 Standar (0.40 - 0.50 mm)',
      code: 'RENG-TH30-STD',
      lebarEfektif: isEn.value ? 'Height 30 mm | Peak 16 mm' : 'Tinggi 30 mm | Puncak 16 mm',
      tinggiGelombang: isEn.value ? 'Flange 11/11 mm | Lip 3/3 mm' : 'Sayap 11/11 mm | Bibir 3/3 mm',
      aplikasi: isEn.value
        ? 'Length 6 Meters — Multipurpose best-selling batten for metal, bitumen, and ceramic tiles on housing projects.'
        : 'Panjang 6 Meter — Profil serbaguna terlaris untuk genteng metal, bitumen, dan genteng keramik pada proyek perumahan.'
    },
    {
      name: 'Reng TH 45 Heavy Duty (0.45 - 0.50 mm)',
      code: 'RENG-TH45-HD',
      lebarEfektif: isEn.value ? 'Height 45 mm | Peak 25 mm' : 'Tinggi 45 mm | Puncak 25 mm',
      tinggiGelombang: isEn.value ? 'Flange 12/12 mm | Lip 5/5 mm' : 'Sayap 12/12 mm | Bibir 5/5 mm',
      aplikasi: isEn.value
        ? 'Length 6 Meters — Heavy-duty support for concrete and ceramic tiles with extra load-bearing capacity for technician traffic.'
        : 'Panjang 6 Meter — Tumpuan genteng beton dan keramik berat dengan daya topang ekstra besar saat diinjak teknisi.'
    }
  ])

  // Compatible accessories matching user request & original catalog
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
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
    heroBgImage: '/assets/img/herokanalcc.jpg',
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
