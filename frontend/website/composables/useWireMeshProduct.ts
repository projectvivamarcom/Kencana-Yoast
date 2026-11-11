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

export const useWireMeshProduct = () => {
  const { locale } = useI18n()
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
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches = computed<ColorSwatchItem[]>(() =>
    isEn.value
      ? [
          {
            id: 'netral-zinium',
            name: 'Neutral',
            description: 'Natural Zinium Neutral Finish KENCANA',
            bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
            maskImage: '/assets/struktural/swatch-netral.png'
          }
        ]
      : getNeutralColorSwatches()
  )

  const productData = computed(() => ({
    title: 'Wire Mesh',
    category: 'Wire Mesh',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Structural Decking' : 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/hero-decking-wire_mesh.png',
    horizontalProductImage: '/assets/struktural/card-clean-wiremesh.png',
    model3dUrl: '/assets/struktural/wiremesh.glb',
    has3dModel: true,
    productImage: '/assets/struktural/wiremesh-3d.png',
    introBadge: 'KENCANA Reinforcement System',
    sideImage: '/assets/struktural/card-clean-wiremesh.png',
    introHeading: 'Wire Mesh',
    introDescription: isEn.value
      ? 'An electrically welded steel wire mesh that serves as reinforcement to strengthen poured concrete structures.'
      : 'Hadir sebagai jaring kawat baja hasil pengelasan listrik yang berfungsi sebagai tulangan untuk memperkuat struktur beton cor.',
    technicalDrawingImage: '/assets/struktural/spek-wiremesh.png',
    technicalBannerBg: '/assets/struktural/tech-banner-wiremesh.jpg',
    technicalBannerText: isEn.value
      ? 'Serves as structural reinforcement for concrete casting.'
      : 'Sebagai tulangan untuk Beton atau yang sering dikenal dengan istilah "Cor" (Concrete)'
  }))

  // 3 HTML Anatomy cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Grade U-50 Steel' : 'Mutu Baja U-50',
      title: isEn.value ? 'High tensile strength steel' : 'Menggunakan kekuatan baja tinggi',
      description: isEn.value
        ? 'Crafted from high tensile steel wire grade U-50 (minimum yield strength 5,000 kg/cm²), guaranteeing flexural resistance and floor slab load capacity.'
        : 'Dibuat dari kawat baja berkekuatan tarik tinggi mutu U-50 (tegangan leleh minimum 5000 kg/cm²), menjamin ketahanan lentur dan kapasitas beban pelat lantai beton.',
      image: '/assets/struktural/wiremesh-3d.webp',
      imageAlt: isEn.value ? 'Kencana Wire Mesh Grade U-50' : 'Wire Mesh Kencana Mutu U-50',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Precision Electric Welded' : 'Las Elektrik Presisi',
      title: isEn.value ? 'Uniform mesh spacing' : 'Jarak anyaman seragam',
      description: isEn.value
        ? 'Automatic electric resistance welding at every intersection provides high shear weld strength per SNI standards with uniform wire grid spacing.'
        : 'Proses pengelasan listrik otomatis di setiap titik silang menghasilkan ikatan geser las kuat sesuai standar SNI dan jarak antar kawat seragam.',
      image: '/assets/struktural/wiremesh-detail-las-presisi.webp',
      imageAlt: isEn.value ? 'Precision Electric Welded Joint Wire Mesh Kencana' : 'Detail Sambungan Las Elektrik Presisi Wire Mesh Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Time Efficient' : 'Efisiensi Waktu',
      title: isEn.value ? 'Faster installation' : 'Pemasangan lebih cepat',
      description: isEn.value
        ? 'Ready-to-install sheet format rolled directly over floordeck eliminates manual weaving and rebar tying wire piece by piece on-site.'
        : 'Format lembaran siap pasang langsung digelar di atas floordeck tanpa perlu menganyam dan mengikat kawat bendrat satu per satu secara manual.',
      image: '/assets/struktural/wiremesh-lembaran-siap-pasang.webp',
      imageAlt: isEn.value ? 'Ready-to-Install Wire Mesh Sheet Kencana' : 'Format Lembaran Wire Mesh Siap Pasang Kencana',
      fit: 'cover'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching Image 2 & WordPress spesifikasi
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Diameter' : 'Diameter', value: '4 | 5 | 6 | 7 | 9 | 11 mm' },
    { label: isEn.value ? 'Quality Grade' : 'Kualitas Mutu', value: 'U-50 (SNI)' },
    { label: isEn.value ? 'Ultimate Stress' : 'Tegangan Batas', value: '5.000 kg/cm²' },
    { label: isEn.value ? 'Tolerance' : 'Toleransi', value: '0,1 mm' }
  ])

  // Compact 4-Row Specifications matching Image 2 Parameter box & WordPress
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Diameter' : 'Diameter', value: '4 | 5 | 6 | 7 | 9 | 11 mm' },
    { label: isEn.value ? 'Quality Grade' : 'Kualitas Mutu', value: 'U-50' },
    { label: isEn.value ? 'Ultimate Stress' : 'Tegangan Batas', value: '5.000 kg/cm²' },
    { label: isEn.value ? 'Tolerance' : 'Toleransi', value: '0,1 mm' }
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Diameter' : 'Diameter', value: '4 | 5 | 6 | 7 | 9 | 11 mm' },
    { label: isEn.value ? 'Quality Grade' : 'Kualitas Mutu', value: 'U-50' },
    { label: isEn.value ? 'Ultimate Stress' : 'Tegangan Batas', value: '5.000 kg/cm²' },
    { label: isEn.value ? 'Tolerance' : 'Toleransi', value: '0,1 mm' }
  ])

  const specDetails = computed<RoofingSpecDetail[]>(() => [
    { label: isEn.value ? 'Material' : 'Material', value: 'Zinium® G550' },
    { label: isEn.value ? 'SNI Standard' : 'SNI Material', value: '4096:2017' }
  ])

  // 8 pure-code Features matching WordPress live content & Gambar 2
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Seamless Jointing' : 'Penyambungan',
      description: isEn.value ? 'Facilitates fast and easy overlapping joint connections.' : 'Memudahkan dalam penyambungan',
      iconName: 'link 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Easy to Install' : 'Mudah dipasang',
      description: isEn.value ? 'Simplifies on-site installation and rebar placement.' : 'Memudahkan dalam proses pemasangan',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Intact & Undamaged Membrane' : 'Plastik Tidak rusak',
      description: isEn.value
        ? 'Flat welded points protect vapour barriers and plastics underneath from punctures.'
        : 'Plastik UV tidak berlubang/rusak apabila menggunakan Spring clip-Penjepit Plastik UV',
      iconName: 'textile 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Practical & Long-Lasting' : 'Lebih praktis dan tahan lama',
      description: isEn.value ? 'More practical to install with lasting structural durability.' : 'Lebih praktis dipasang dan awet jangka panjang',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Rust Resistant & Durable' : 'Anti karat dan tahan lama',
      description: isEn.value ? 'Crafted with premium quality steel materials for long lifespan.' : 'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list matching modular specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Wire Mesh M6 (Diameter 6.0 mm)' : 'Wire Mesh M6 (Diameter 6.0 mm)',
      code: 'WM-M6-SNI',
      lebarEfektif: isEn.value ? '2.10 Meters (Sheet Width)' : '2.10 Meter (Lebar Lembar)',
      tinggiGelombang: isEn.value ? '6.0 mm (Wire Diameter)' : '6.0 mm (Diameter Kawat)',
      aplikasi: isEn.value
        ? 'Size 2.1×5.4 M — Slab reinforcement for 2-storey residential houses, shophouses, and carports.'
        : 'Ukuran 2.1×5.4 M — Tulangan pelat lantai cor rumah tinggal 2 lantai, ruko bertingkat, dan garasi.'
    },
    {
      name: isEn.value ? 'Wire Mesh M8 (Diameter 8.0 mm)' : 'Wire Mesh M8 (Diameter 8.0 mm)',
      code: 'WM-M8-SNI',
      lebarEfektif: isEn.value ? '2.10 Meters (Sheet Width)' : '2.10 Meter (Lebar Lembar)',
      tinggiGelombang: isEn.value ? '8.0 mm (Wire Diameter)' : '8.0 mm (Diameter Kawat)',
      aplikasi: isEn.value
        ? 'Size 2.1×5.4 M — Multi-storey office buildings, hotels, hospitals, and medium-load floor slabs.'
        : 'Ukuran 2.1×5.4 M — Gedung perkantoran bertingkat, hotel, rumah sakit, dan pelat lantai beban menengah.'
    },
    {
      name: isEn.value ? 'Wire Mesh M10 (Diameter 10.0 mm)' : 'Wire Mesh M10 (Diameter 10.0 mm)',
      code: 'WM-M10-SNI',
      lebarEfektif: isEn.value ? '2.10 Meters (Sheet Width)' : '2.10 Meter (Lebar Lembar)',
      tinggiGelombang: isEn.value ? '10.0 mm (Wire Diameter)' : '10.0 mm (Diameter Kawat)',
      aplikasi: isEn.value
        ? 'Size 2.1×5.4 M — Industrial factory mezzanines, warehouse concrete driveways, and basement floors.'
        : 'Ukuran 2.1×5.4 M — Mezanin pabrik industri berat, jalan beton pergudangan logistik, dan lantai basement.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Ecodeck 1000 Floordeck',
      subtitle: isEn.value ? 'Composite Decking Plate with Stiffening Ribs' : 'Plat Bondek Komposit Sirip Pengaku',
      image: '/assets/struktural/prod-sub-decking-ecodeck.webp',
      badge: 'Floordeck 1000',
      description: isEn.value
        ? 'Composite corrugation floordeck as casting base fitted with wire mesh on top.'
        : 'Plat floordeck gelombang komposit sebagai dudukan dasar pengecoran yang dipasangi wire mesh di atasnya.',
      specs: [
        { label: isEn.value ? 'Width' : 'Lebar', value: '1000 mm' },
        { label: isEn.value ? 'Height' : 'Tinggi', value: '45 mm' },
        { label: isEn.value ? 'Material' : 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: 'KF 620 Floordeck',
      subtitle: isEn.value ? 'Wide-Span Heavy-Load Floordeck' : 'Floordeck Bentang Lebar Beban Berat',
      badge: 'Floordeck 620',
      description: isEn.value
        ? 'Wide span floordeck with 54 mm corrugation height saving concrete up to 18.31%.'
        : 'Plat floordeck bentang lebar beban berat dengan tinggi gelombang 54 mm yang hemat cor beton hingga 18.31%.',
      specs: [
        { label: isEn.value ? 'Width' : 'Lebar', value: '620 mm' },
        { label: isEn.value ? 'Height' : 'Tinggi', value: '54 mm' },
        { label: isEn.value ? 'Concrete Savings' : 'Hemat Cor', value: '18.31%' }
      ]
    },
    {
      name: isEn.value ? 'Concrete Bar Chair / Spacer Block' : 'Beton Tahu / Cakar Ayam Spacer',
      subtitle: isEn.value ? 'Rebar Concrete Cover Positioner' : 'Pengatur Selimut Beton Tulangan',
      badge: isEn.value ? 'Slab Spacer' : 'Spacer Pelat',
      description: isEn.value
        ? 'Support block to keep wire mesh elevated at target concrete cover height (2-3 cm).'
        : 'Dudukan penopang untuk menjaga posisi wire mesh tetap berada di elevasi atas (selimut beton 2-3 cm).',
      specs: [
        { label: isEn.value ? 'Height' : 'Tinggi', value: '20 – 30 mm' },
        { label: isEn.value ? 'Material' : 'Bahan', value: isEn.value ? 'Dense Concrete Mortar' : 'Mortar Beton Padat' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Cover Gap Spacing' : 'Jarak Selimut Cor' }
      ]
    },
    {
      name: isEn.value ? 'Annealed Tie Wire' : 'Kawat Bendrat Pengikat Sambungan',
      subtitle: isEn.value ? 'Mesh Lap Binding Wire' : 'Kawat Pengikat Overlap Jaring',
      badge: isEn.value ? 'Tie Wire' : 'Kawat Pengikat',
      description: isEn.value
        ? 'Soft black wire to tie 15 cm lap splice joints between wire mesh sheets.'
        : 'Kawat lunak hitam untuk mengikat sambungan lewatan (overlapping 15 cm) antar lembar wire mesh.',
      specs: [
        { label: isEn.value ? 'Diameter' : 'Diameter', value: 'BWG 21 (0.8 mm)' },
        { label: isEn.value ? 'Properties' : 'Sifat', value: isEn.value ? 'Soft & Ductile' : 'Lunak & Ulet' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Splice Overlapping' : 'Overlap Sambungan' }
      ]
    }
  ])

  // 5-step installation
  const installationSteps = computed<string[]>(() =>
    isEn.value
      ? [
          'Ensure floordeck sheets are neatly placed and secured on supporting beams, with the workspace cleared of debris.',
          'Lay KENCANA Wire Mesh sheets over the floordeck perpendicular to the deck corrugation ribs.',
          'Form overlap splices between wire mesh sheets of at least 1-2 mesh grids (15 cm) and secure with tie wire.',
          'Place concrete spacer blocks at regular intervals to maintain wire mesh elevation within the designed concrete cover (2-3 cm).',
          'Pour concrete evenly while ensuring workers do not step on the wire mesh to prevent it from sagging to the deck bottom.'
        ]
      : [
          'Pastikan lembaran floordeck telah terpasang rapi di atas balok penumpu dan area kerja telah bersih dari kotoran.',
          'Gelar lembaran Wire Mesh KENCANA di atas floordeck secara melintang terhadap arah gelombang plat.',
          'Pasang sambungan lewatan (overlapping) antar lembar wire mesh minimum 1-2 spasi kotak (15 cm) lalu ikat dengan kawat bendrat.',
          'Pasang beton tahu atau cakar ayam spacer pada jarak teratur agar posisi wire mesh terangkat setinggi selimut beton rencana (2-3 cm).',
          'Lakukan penuangan adukan beton cor secara merata sambil memastikan lembaran wire mesh tidak terinjak sampai menempel ke dasar plat.'
        ]
  )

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
