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

export const useEndStopProduct = () => {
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
    title: 'End Stop',
    category: 'End Stop',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Structural Decking' : 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/hero-decking-end_stop.webp',
    horizontalProductImage: '/assets/struktural/card-clean-endstop.png',
    model3dUrl: '/assets/struktural/End-Stop.glb',
    has3dModel: true,
    productImage: '/assets/struktural/card-clean-endstop.png',
    introBadge: 'KENCANA Floordeck System',
    sideImage: '/assets/struktural/card-clean-endstop.png',
    introHeading: isEn.value
      ? 'End Stop KENCANA Precision Floordeck Edge Closure Plate'
      : 'End Stop KENCANA Pelat Penutup Ujung Cor Floordeck Presisi',
    introDescription: isEn.value
      ? 'End Stop serves as a decking accessory that strengthens the concrete bond after pouring. Equipped with stiffening ribs to maintain structural stability and support floordeck construction needs.'
      : 'End Stop hadir sebagai komponen pendukung dek lantai yang membantu memperkuat ikatan dengan beton setelah pengecoran. Dilengkapi sirip pengaku untuk menjaga kestabilan struktur dan mendukung kebutuhan konstruksi floordeck.',
    technicalDrawingImage: '/assets/struktural/spek-endstop.png',
    technicalBannerBg: '/assets/struktural/tech-banner-endstop.jpg',
    technicalBannerText: isEn.value
      ? 'Retains concrete within the pouring zone for cleaner results and minimal waste.'
      : 'Menjaga beton tetap pada area pengecoran agar hasilnya lebih rapi dan minim pemborosan.'
  }))

  // 3 HTML Anatomy cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Edge Closure' : 'Penutup Ujung',
      title: isEn.value ? 'Stronger Concrete Bonding' : 'Ikatan Beton Lebih Kuat',
      description: isEn.value
        ? 'Tightly seals floordeck corrugation profile ends at beam boundaries, preventing wet slurry leakage to lower floors.'
        : 'Menutup rapat celah ujung gelombang floordeck pada perbatasan balok, mencegah cairan semen beton basah merembes atau tumpah ke lantai bawah.',
      image: '/assets/struktural/showcase-endstop-mencegah-luberan.webp',
      imageAlt: isEn.value ? 'Kencana End Stop Edge Closure' : 'End Stop Kencana Penutup Ujung',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Edge Neatness' : 'Kerapian Tepi',
      title: isEn.value ? 'More Practical Installation' : 'Pemasangan Lebih Praktis',
      description: isEn.value
        ? 'Provides a flat, straight, and compact concrete edge perimeter without requiring cumbersome temporary edge timber formwork stripping.'
        : 'Memberikan batas tepi cor beton yang rata, lurus, dan padat sempurna tanpa perlu pembongkaran bekisting papan kayu tepi yang rumit.',
      image: '/assets/struktural/showcase-endstop-hasil-pengecoran.webp',
      imageAlt: isEn.value ? 'Kencana End Stop Installation Slab Perimeter' : 'Instalasi End Stop Kencana Penahan Tepi Pengecoran',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Zinium Rust Protection' : 'Anti Karat Zinium',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Manufactured from premium zinc-aluminium coated steel with superior corrosion resistance and stiffness to withstand wet concrete pressure.'
        : 'Dibuat dari baja lapis seng-aluminium mutu tinggi yang tahan korosi dan memiliki kekakuan prima menahan tekanan beton basah.',
      image: '/assets/struktural/showcase-endstop-material-zinium.webp',
      imageAlt: isEn.value ? 'Kencana Zinium G550 Steel End Stop Profile' : 'Profil End Stop Baja Zinium G550 Kencana',
      fit: 'cover'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching Image 2 & WordPress spesifikasi-2-4
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.40 - 0.60 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '4 m' },
    { label: isEn.value ? 'Concrete Savings' : 'Penghematan Beton', value: '+/- 0.0235 m³ / 1 m²' },
    { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Retains concrete slurry runoff' : 'Menahan luberan air beton cor' }
  ])

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.40 - 0.60 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '4 m' },
    { label: isEn.value ? 'Concrete Savings' : 'Penghematan Beton', value: '+/- 0.0235 m³ / 1 m²' },
    { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Retains concrete slurry runoff' : 'Menahan luberan air beton cor' }
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.40 - 0.60 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '4 m' },
    { label: isEn.value ? 'Concrete Savings' : 'Penghematan Beton', value: '+/- 0.0235 m³ / 1 m²' },
    { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Retains concrete slurry runoff' : 'Menahan luberan air beton cor' }
  ])

  const specDetails = computed<RoofingSpecDetail[]>(() => [
    { label: isEn.value ? 'Material' : 'Material', value: 'Zinium® G550' },
    { label: isEn.value ? 'SNI Standard' : 'SNI Material', value: '4096:2017' }
  ])

  // 8 pure-code Features matching Gambar 2
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Seamless Jointing' : 'Penyambungan',
      description: isEn.value ? 'Facilitates easy and continuous jointing along slab perimeters.' : 'Memudahkan dalam penyambungan',
      iconName: 'link 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Easy to Install' : 'Mudah dipasang',
      description: isEn.value ? 'Simplifies and speeds up the on-site edge installation process.' : 'Memudahkan dalam proses pemasangan',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Tight & Intact Fit' : 'Plastik Tidak rusak',
      description: isEn.value
        ? 'Clean, snag-free edges prevent tearing or damage to underlayment membrane plastics.'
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
      description: isEn.value ? 'Crafted from high-grade galvanized materials for lifetime rust protection.' : 'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list matching modular specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'End Stop 45 (For Ecodeck 1000)' : 'End Stop 45 (Untuk Ecodeck 1000)',
      code: 'ENDSTOP-45',
      lebarEfektif: isEn.value ? '1000 mm (Sheet Width)' : '1000 mm (Lebar Lembar)',
      tinggiGelombang: isEn.value ? '45 mm (Rib Height)' : '45 mm (Tinggi Gelombang)',
      aplikasi: isEn.value
        ? 'Profile end closure for Ecodeck 1000 composite slabs at perimeter concrete/steel beams.'
        : 'Penutup ujung gelombang pelat bondek Ecodeck 1000 pada batas balok tepi beton/baja.'
    },
    {
      name: isEn.value ? 'End Stop 54 (For KF 620)' : 'End Stop 54 (Untuk KF 620)',
      code: 'ENDSTOP-54',
      lebarEfektif: isEn.value ? '620 mm (Sheet Width)' : '620 mm (Lebar Lembar)',
      tinggiGelombang: isEn.value ? '54 mm (Rib Height)' : '54 mm (Tinggi Gelombang)',
      aplikasi: isEn.value
        ? 'Profile end closure for KF 620 heavy-load wide-span floordeck sheets.'
        : 'Penutup ujung gelombang pelat floordeck KF 620 bentang lebar beban berat.'
    },
    {
      name: isEn.value ? 'End Stop Custom Profile' : 'End Stop Custom Profil',
      code: 'ENDSTOP-CUST',
      lebarEfektif: isEn.value ? 'Made to Project Order' : 'Sesuai Pesanan Proyek',
      tinggiGelombang: 'Custom 45 – 60 mm',
      aplikasi: isEn.value
        ? 'Custom fabricated to match beam profiles or project-specific cantilever deck edges.'
        : 'Dibuat khusus mengikuti dimensi penampang balok atau tepi cantilever khusus proyek.'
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
        ? '1000 mm effective width floordeck plate equipped with End Stop 45 at profile ends.'
        : 'Plat floordeck berprofil sirip pengaku lebar efektif 1000 mm yang dipasangi End Stop 45 pada ujungnya.',
      specs: [
        { label: isEn.value ? 'Width' : 'Lebar', value: '1000 mm' },
        { label: isEn.value ? 'Height' : 'Tinggi', value: '45 mm' },
        { label: isEn.value ? 'Material' : 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: 'KF 620 Floordeck',
      subtitle: isEn.value ? 'Wide-Span Heavy-Load Floordeck' : 'Floordeck Bentang Lebar Beban Berat',
      image: '/assets/struktural/prod-sub-decking-kf620.webp',
      badge: 'Floordeck 620',
      description: isEn.value
        ? 'High strength floordeck plate with 54 mm rib height equipped with End Stop 54.'
        : 'Plat floordeck berkekuatan tinggi dengan tinggi gelombang 54 mm yang dipasangi End Stop 54.',
      specs: [
        { label: isEn.value ? 'Width' : 'Lebar', value: '620 mm' },
        { label: isEn.value ? 'Height' : 'Tinggi', value: '54 mm' },
        { label: isEn.value ? 'Concrete Savings' : 'Hemat Cor', value: isEn.value ? 'Up to 18.31%' : 'Hingga 18.31%' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Fastener Screws for End Stop to Floordeck' : 'Sekrup Pengunci End Stop ke Floordeck',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: isEn.value ? 'Screw Fastener' : 'Fastener Sekrup',
      description: isEn.value
        ? 'Wafer-head or truss-head self-drilling screws to lock End Stop lips securely onto floordeck ribs.'
        : 'Sekrup berkepala wafer atau truss head dengan mata bor tajam untuk mengunci bibir End Stop ke floordeck.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '8 × 13 mm / 10 × 16 mm' },
        { label: isEn.value ? 'Drill Tip' : 'Mata Bor', value: 'Sharp Point SDS' },
        { label: isEn.value ? 'Finishing' : 'Finishing', value: 'Zinc Plated Coated' }
      ]
    },
    {
      name: 'Wire Mesh M6 – M8',
      subtitle: isEn.value ? 'Welded Wire Mesh for Slab Reinforcement' : 'Jaring Kawat Tulangan Cor Pelat',
      image: '/assets/struktural/card-clean-wiremesh.png',
      badge: isEn.value ? 'Slab Reinforcement' : 'Tulangan Cor',
      description: isEn.value
        ? 'Welded steel wire mesh placed above floordeck as top crack and shrinkage reinforcement.'
        : 'Jaring kawat baja las sebagai tulangan atas pelat beton cor yang dipasang di atas floordeck.',
      specs: [
        { label: isEn.value ? 'Diameter' : 'Diameter', value: 'M6 | M7 | M8' },
        { label: isEn.value ? 'Spacing' : 'Spasi', value: '150 × 150 mm' },
        { label: isEn.value ? 'Grade' : 'Mutu', value: 'Baja U-50 SNI' }
      ]
    }
  ])

  // 5-step installation
  const installationSteps = computed<string[]>(() =>
    isEn.value
      ? [
          'Ensure all floordeck sheets (Ecodeck or KF 620) are fully installed and fastened tightly onto supporting beams.',
          'Position KENCANA End Stop plates at the floordeck sheet ends facing outward toward beam edges.',
          'Align the End Stop contour precisely with the corrugation peaks and valleys of the floordeck profile.',
          'Fasten the End Stop onto the floordeck ribs using SDS screws every 30-40 cm to ensure a tight, sealed lock.',
          'Inspect perimeter edge joints thoroughly to verify zero open gaps before pouring concrete.'
        ]
      : [
          'Pastikan seluruh lembaran floordeck (Ecodeck atau KF 620) telah terpasang dan terkunci kencang pada balok penumpu.',
          'Posisikan pelat End Stop KENCANA pada ujung lembaran floordeck yang menghadap ke luar tepi balok.',
          'Rapatkan lekukan End Stop tepat mengikuti bentuk profil lembah dan puncak gelombang floordeck.',
          'Kencangkan End Stop ke rusuk floordeck menggunakan sekrup SDS pada setiap jarak 30-40 cm agar terkunci rapat.',
          'Periksa kembali sambungan tepi untuk memastikan tidak ada celah terbuka sebelum adukan beton cor dituang.'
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
