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

export const useKf620Product = () => {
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
    title: 'KF 620',
    category: 'KF 620',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Structural Decking' : 'Struktural Decking',
    subCategoryUrl: '/products?cat=struktural-decking',
    heroBgImage: '/assets/struktural/hero-decking-kf_620.webp',
    sideImage: '/assets/struktural/prod-sub-decking-kf620.png',
    horizontalProductImage: '/assets/struktural/prod-sub-decking-kf620.png',
    model3dUrl: '/assets/struktural/Floordeck.glb',
    has3dModel: true,
    productImage: '/assets/struktural/prod-sub-decking-kf620.png',
    introBadge: 'KENCANA Floordeck System',
    introHeading: isEn.value
      ? 'KF 620 KENCANA Wide-Span Heavy-Load Floordeck'
      : 'KF 620 KENCANA Floordeck Bentang Lebar Beban Berat',
    introDescription: isEn.value
      ? 'Provides a decking solution with stiffening ribs to strengthen concrete bonding and minimize post-casting displacement risk. Practical installation with widths under 50 cm.'
      : 'Menghadirkan solusi dek lantai dengan sirip pengaku untuk memperkuat ikatan beton dan membantu mengurangi risiko pergeseran setelah pengecoran. Lebarnya kurang dari 50 cm sehingga pemasangan lebih praktis.',
    technicalDrawingImage: '/assets/struktural/spek-kf-620.png',
    technicalBannerBg: '/assets/struktural/tech-banner-kf_620.png',
    technicalBannerBgPosition: 'center right',
    technicalBannerText: isEn.value
      ? 'KENCANA KF 620 is equipped with stiffening ribs to strengthen concrete bonding and reduce shift risks.'
      : 'KF 620 KENCANA dilengkapi sirip pengaku untuk memperkuat ikatan beton dan mengurangi risiko pergeseran.'
  }))

  // 3 HTML Anatomy cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Connector Ribs' : 'Sirip Connector',
      title: isEn.value ? 'Strong locking ribs' : 'Sirip pengunci kuat',
      description: isEn.value
        ? 'Embossed ribs along KF 620 corrugations provide strong mechanical interlocking between the steel deck and hardened concrete, preventing slippage and vibration deflection.'
        : 'Motif sirip timbul di sepanjang rusuk gelombang KF 620 memberikan daya gigit mekanis kuat antara plat baja dan beton padat, mencegah slip dan lendutan getaran.',
      image: '/assets/struktural/showcase-kf620-sirip-pengaku.webp',
      imageAlt: isEn.value ? 'Kencana KF 620 Stiffening Ribs' : 'KF 620 Kencana Sirip Pengaku',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Concrete Savings' : 'Hemat Beton',
      title: isEn.value ? 'Higher casting efficiency' : 'Kapasitas cor lebih besar',
      description: isEn.value
        ? 'Precise corrugation design reduces concrete volume without compromising slab load-bearing capacity.'
        : 'Desain profil gelombang yang presisi mereduksi kubikasi semen cor tanpa mengurangi kapasitas daya dukung beban pelat lantai.',
      image: '/assets/struktural/showcase-kf620-hemat-beton.webp',
      imageAlt: isEn.value ? 'KF 620 Concrete Savings' : 'KF 620 Hemat Cor Beton',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Zero Formwork Waste' : 'Zero Waste Bekisting',
      title: isEn.value ? 'More practical installation' : 'Pemasangan lebih praktis',
      description: isEn.value
        ? 'Interlocking overlap system connects tightly and precisely, acting as permanent formwork and positive tensile reinforcement, reducing shoring props.'
        : 'Sistem kuncian overlap antar lembaran KF 620 saling mengunci rapat dan presisi, berfungsi ganda sebagai bekisting permanen sekaligus tulangan positif yang menghemat perancah proyek.',
      image: '/assets/struktural/showcase-kf620-sambungan-overlap.webp',
      imageAlt: isEn.value ? 'KF 620 Overlap Interlocking Without Shoring' : 'KF 620 Sambungan Overlap Interlocking Tanpa Perancah',
      fit: 'cover'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching Image 2 & WordPress spesifikasi-18
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '620 mm' },
    { label: isEn.value ? 'Height' : 'Tinggi', value: '55 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom' : 'Custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.75 mm' }
  ])

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '620 mm' },
    { label: isEn.value ? 'Height' : 'Tinggi', value: '55 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom' : 'Custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.75 mm' }
  ])

  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '620 mm' },
    { label: isEn.value ? 'Height' : 'Tinggi', value: '55 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom' : 'Custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.75 mm' }
  ])

  const specDetails = computed<RoofingSpecDetail[]>(() => [
    { label: isEn.value ? 'Material' : 'Material', value: 'Zinium® G550' },
    { label: isEn.value ? 'SNI Standard' : 'SNI Material', value: '4096:2017' }
  ])

  // 8 pure-code Features matching Gambar 2
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Stiffener Ribs as Mechanical Connector' : 'Motif sirip pengaku sebagai connector',
      description: isEn.value
        ? 'Provides significantly stronger grip on cured concrete than conventional decks, preventing concrete vibration and slippage.'
        : 'Dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah di cor. Dapat mencegah adanya getaran atau pergeseran beton',
      iconName: 'right 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Prevents Concrete Slurry Spillover' : 'Menahan luberan air beton cor',
      description: isEn.value ? 'Produces cleaner, neater, and superior concrete slab finishes.' : 'menghasilkan beton lebih rapi dan sempurna',
      iconName: 'concrete 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Saves Concrete up to 18.31%' : 'Hemat beton hingga 18.31%',
      description: isEn.value ? 'Significantly reduces required concrete volume and overall building dead load.' : 'Mengurangi kubikasi cor beton secara signifikan',
      iconName: 'money-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Zero Waste Formwork & Minimal Shoring' : 'Zero Waste Bekisting dan Irit Perancah',
      description: isEn.value ? 'Minimizes the need for wooden formwork boards and temporary shoring posts.' : 'Mengurangi kebutuhan kayu bekisting dan tiang perancah',
      iconName: 'house (1) 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Leak-Proof Interlocking Joint' : 'Sistem sambungan anti rembes ketika pengecoran beton',
      description: isEn.value ? 'Prevents cement slurry leakage during concrete pouring and vibration.' : 'Mencegah kebocoran pasta semen saat proses pengecoran',
      iconName: 'leaking 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Corrosion Resistant with Zinc Coating' : 'Tahan korosi karena dilapisi dengan bahan zinc',
      description: isEn.value ? 'Maximum durability from high quality protective zinc coating.' : 'Perlindungan maksimal dari lapisan zinc berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list matching modular specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'KF 620 Standard (0.60 – 0.70 mm)' : 'KF 620 Standar (0.60 – 0.70 mm)',
      code: 'KF620-STD',
      lebarEfektif: isEn.value ? '620 mm (Sheet Width)' : '620 mm (Lebar Lembar)',
      tinggiGelombang: isEn.value ? '54 mm (Rib Height)' : '54 mm (Tinggi Gelombang)',
      aplikasi: isEn.value
        ? 'Custom Length up to 12 M — 2nd floors of residential homes, shophouses, and school buildings.'
        : 'Panjang Custom s/d 12 M — Lantai 2 rumah tinggal, ruko bertingkat, dan gedung sekolah.'
    },
    {
      name: isEn.value ? 'KF 620 Medium (0.75 mm)' : 'KF 620 Medium (0.75 mm)',
      code: 'KF620-MED',
      lebarEfektif: isEn.value ? '620 mm (Sheet Width)' : '620 mm (Lebar Lembar)',
      tinggiGelombang: isEn.value ? '54 mm (Rib Height)' : '54 mm (Tinggi Gelombang)',
      aplikasi: isEn.value
        ? 'Custom Length up to 12 M — Office buildings, hospitals, hotels, and shopping centers.'
        : 'Panjang Custom s/d 12 M — Gedung perkantoran, rumah sakit, hotel, dan pusat perbelanjaan.'
    },
    {
      name: isEn.value ? 'KF 620 Heavy Duty (1.00 mm)' : 'KF 620 Heavy Duty (1.00 mm)',
      code: 'KF620-HD',
      lebarEfektif: isEn.value ? '620 mm (Sheet Width)' : '620 mm (Lebar Lembar)',
      tinggiGelombang: isEn.value ? '54 mm (Rib Height)' : '54 mm (Tinggi Gelombang)',
      aplikasi: isEn.value
        ? 'Custom Length up to 12 M — Industrial factory mezzanines, logistics warehouses, and multi-storey parking facilities.'
        : 'Panjang Custom s/d 12 M — Mezanin pabrik industri berat, gudang logistik, dan fasilitas parkir gedung.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'End Stop KENCANA 54',
      subtitle: isEn.value ? 'Floordeck Corrugation Edge Closure Plate' : 'Pelat Penutup Ujung Gelombang Floordeck',
      image: '/assets/struktural/card-clean-endstop.png',
      badge: isEn.value ? 'Edge Closure' : 'Penutup Tepi',
      description: isEn.value
        ? 'Closure plate for KF 620 profile ends to prevent concrete slurry spillage over perimeter beam edges.'
        : 'Pelat penutup ujung gelombang KF 620 untuk mencegah tumpahnya adukan semen cor pada batas balok tepi.',
      specs: [
        { label: isEn.value ? 'Height' : 'Tinggi', value: '54 mm' },
        { label: isEn.value ? 'Material' : 'Material', value: 'Zinium G550' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Slurry Spill Stopper' : 'Anti Luberan Semen' }
      ]
    },
    {
      name: 'Wire Mesh M6 – M10',
      subtitle: isEn.value ? 'Welded Steel Mesh for Shrinkage Reinforcement' : 'Jaring Kawat Baja Las Tulangan Susut',
      image: '/assets/struktural/card-clean-wiremesh.png',
      badge: isEn.value ? 'Top Mesh' : 'Tulangan Atas',
      description: isEn.value
        ? 'High tensile U-50 welded steel mesh as top reinforcement to resist crack and temperature shrinkage in composite slabs.'
        : 'Jaring kawat baja mutu tinggi U-50 sebagai tulangan atas penahan susut dan retak pada pelat beton komposit.',
      specs: [
        { label: isEn.value ? 'Diameter' : 'Diameter', value: 'M6 | M8 | M10' },
        { label: isEn.value ? 'Dimensions' : 'Ukuran', value: '2.1 × 5.4 Meter' },
        { label: isEn.value ? 'Standard' : 'Standar', value: 'SNI 07-0663-1995' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Fasteners for Floordeck to Steel Beams' : 'Sekrup Pengikat Floordeck ke Balok Baja',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: isEn.value ? 'Steel Fastener' : 'Fastener Baja',
      description: isEn.value
        ? 'Hex-head self-drilling screws to fasten KF 620 decking sheets firmly to steel I-beams or WF beams.'
        : 'Sekrup berkepala heksagonal dengan ujung bor tajam untuk mengunci lembaran KF 620 ke balok baja profil WF / Kanalum.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12 × 20 mm / 12 × 45 mm' },
        { label: isEn.value ? 'Head Type' : 'Kepala', value: 'Hex Washer Head' },
        { label: isEn.value ? 'Material' : 'Bahan', value: isEn.value ? 'High Shear Galvanized Steel' : 'Baja Galvanis Kuat Geser' }
      ]
    },
    {
      name: 'Shear Connector / Stud Bolt',
      subtitle: isEn.value ? 'Composite Beam Shear Anchor Bolt' : 'Baut Angkur Geser Balok Komposit',
      image: '/assets/pendukung/baut_dynabolt_hd.png',
      badge: isEn.value ? 'Composite Anchor' : 'Angkur Komposit',
      description: isEn.value
        ? 'Welded steel studs penetrating through floordeck into steel flanges to bind beam and concrete slab as one composite structure.'
        : 'Baut stud baja yang dilas tembus melintasi floordeck ke sayap balok untuk menyatukan kerja struktur balok-pelat beton.',
      specs: [
        { label: isEn.value ? 'Diameter' : 'Diameter', value: '16 mm / 19 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: '100 mm / 120 mm' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Composite Building Structure' : 'Struktur Komposit Gedung' }
      ]
    }
  ])

  // 5-step installation
  const installationSteps = computed<string[]>(() =>
    isEn.value
      ? [
          'Place KENCANA KF 620 sheets over supporting beams (steel or concrete) with span direction perpendicular to beam orientation.',
          'Fasten sheets to structural beams using Self Drilling Screws (SDS) or welded shear stud bolts at each corrugation trough bearing on the beams.',
          'Install KENCANA End Stops at sheet ends to seal gaps and prevent concrete slurry spillage into openings below.',
          'Lay KENCANA Wire Mesh over the KF 620 decking using 2-3 cm concrete spacer blocks to guarantee concrete cover depth.',
          'Pour concrete mixture (minimum grade K-250) evenly, consolidate thoroughly with a concrete vibrator, and smooth the slab surface.'
        ]
      : [
          'Letakkan lembaran KF 620 KENCANA di atas balok penumpu (baja atau beton) dengan arah bentang tegak lurus terhadap arah balok.',
          'Kunci lembaran ke balok struktur menggunakan Self Drilling Screw (SDS) atau las stud bolt pada setiap lembah gelombang yang bertumpu pada balok.',
          'Pasang End Stop KENCANA pada ujung-ujung lembaran gelombang untuk menutup rongga dan mencegah beton cor tumpah ke celah bawah.',
          'Gelar jaring Wire Mesh KENCANA di atas lembaran KF 620 dengan bantalan spacer (beton tahu) setinggi 2-3 cm untuk posisi selimut beton.',
          'Lakukan pengecoran adukan beton (minimum mutu K-250) secara merata, padatkan dengan vibrator, lalu ratakan permukaan pelat lantai.'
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
