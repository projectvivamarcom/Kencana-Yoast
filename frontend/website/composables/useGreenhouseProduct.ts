import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface GreenhouseMetric {
  label: string
  value: string
  unit?: string
  sublabel?: string
}

export interface GreenhouseMaterialSpec {
  label: string
  value: string
  sublabel?: string
  description?: string
  tag?: string
}

export interface GreenhouseFeatureItem {
  id: string
  title: string
  description: string
  iconName: string
}

export interface GreenhouseColorSwatch {
  id: string
  name: string
  image: string
  code: string
  description: string
}

export interface GreenhouseNavSection {
  id: string
  label: string
}

export interface GreenhouseShowcaseItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  imageAlt: string
}

export interface GreenhouseAccessoryItem {
  id: string
  name: string
  badge: string
  description: string
  specs: string
  image: string
}

export function useGreenhouseProduct() {
  const { t, locale } = useI18n()
  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('spesifikasi')

  const productData = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: 'Spring Clip',
      category: isEn ? 'Greenhouse Frames' : 'Kerangka Green House',
      parentCategory: isEn ? 'Structural' : 'Struktural',
      heroBgImage: '/assets/greenhouse/greenhouse-hero-clean.jpg',
      sideImage: '/assets/greenhouse/spring-clip-standing-clean.png',
      introBadge: isEn ? 'KENCANA Greenhouse Frame Series' : 'KENCANA Kerangka Green House Series',
      introHeading: isEn
        ? 'Spring Clip UV Plastic & Greenhouse Shading Net Fastener'
        : 'Spring Clip Penjepit Plastik UV & Paranet Greenhouse',
      introDescription: isEn
        ? 'Spring clip serves as an auxiliary tool for installing UV plastic or shading net during greenhouse frame construction. With spring clips, you can install UV plastic neatly and firmly, using the precision clamping method.'
        : 'Spring clip hadir sebagai alat bantu untuk memasang plastik UV atau paranet pada proses pembuatan greenhouse (pembangunan rangkanya).',
      technicalBannerBg: '/assets/greenhouse/spring-clip-technical-banner.jpg',
      technicalBannerText: isEn
        ? 'With spring clips, you can install UV plastic neatly and firmly with precision clamping methods.'
        : 'Dengan spring clip, Anda bisa memasang plastik UV dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.',
      technicalDrawingImage: '/assets/greenhouse/spring-clip-technical-drawing.png',
      model3dUrl: '/assets/greenhouse/Spring-Clip.glb',
      installationVideoUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM'
    }
  })

  const navSections = computed<GreenhouseNavSection[]>(() => {
    const isEn = locale.value === 'en'
    return [
      { id: 'spesifikasi', label: isEn ? 'Specifications' : 'Spesifikasi' },
      { id: 'fitur', label: isEn ? 'Advantages' : 'Keunggulan' },
      { id: 'aksesoris', label: isEn ? 'Accessories' : 'Aksesoris' },
      { id: 'instalasi', label: isEn ? 'Installation Guide' : 'Panduan Instalasi' }
    ]
  })

  const keyMetrics = computed<GreenhouseMetric[]>(() => {
    const isEn = locale.value === 'en'
    return [
      { label: isEn ? 'Size' : 'Ukuran', value: '(30 x 11) mm' },
      { label: isEn ? 'Thickness' : 'Ketebalan', value: '(0.35 - 0.50) mm' },
      { label: isEn ? 'Max Length' : 'Panjang Maksimum', value: 'Custom' },
      { label: isEn ? 'Material' : 'Bahan', value: 'Zinium G300/G550' },
    ]
  })

  const materialSpecs = computed<GreenhouseMaterialSpec[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        label: isEn ? 'Material' : 'Bahan',
        value: 'Zinium G300/G550',
        sublabel: isEn ? 'Minimum yield strength 5500 kg/cm2' : 'Tegangan leleh minimum 5500 kg/cm2'
      },
      {
        label: isEn ? 'Size' : 'Ukuran',
        value: '(30 x 11) mm',
        sublabel: isEn ? 'Width 30 mm, Height 11 mm' : 'Lebar 30 mm, Tinggi 11 mm'
      },
      {
        label: isEn ? 'Thickness' : 'Ketebalan',
        value: '(0.35 - 0.50) mm'
      },
      {
        label: isEn ? 'Maximum Length' : 'Panjang Maksimum',
        value: 'Custom'
      },
      {
        label: isEn ? 'Spring Wire Specification' : 'Spesifikasi Kawat Spring Clip',
        value: isEn ? 'Length 2000 mm' : 'Panjang 2000 mm',
        sublabel: isEn ? 'Zig-zag wire for UV plastic & shading net locking' : 'Kawat pegas zig-zag pengunci plastik UV & paranet'
      },
      {
        label: isEn ? 'Protective Coating' : 'Lapisan Pelindung',
        value: 'Aluminium – Zinc'
      }
    ]
  })

  const colorSwatches = computed<GreenhouseColorSwatch[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'netral',
        name: isEn ? 'Neutral' : 'Netral',
        image: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
        code: '#CBD5E0',
        description: isEn ? 'Standard Zinc-Aluminium finish' : 'Warna standar Zinc-Aluminium'
      }
    ]
  })

  const introCards = computed<GreenhouseShowcaseItem[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'cengkraman-kuat',
        badge: isEn ? 'Precision Lock' : 'Kuncian Presisi',
        title: isEn ? 'Stronger Grip' : 'Cengkraman Lebih Kuat',
        description: isEn
          ? 'The zig-zag spring wire locking system grips UV plastic and shading nets uniformly, evenly, and slip-free without puncturing the plastic sheet.'
          : 'Sistem kuncian kawat spring wire zig-zag mencengkeram lembaran plastik UV dan paranet secara seragam, merata, dan bebas selip tanpa melubangi lembaran plastik.',
        image: '/assets/greenhouse/spring-clip-detail-cengkraman.webp',
        imageAlt: isEn ? 'Stronger Grip Spring Clip' : 'Cengkraman Lebih Kuat Spring Clip'
      },
      {
        id: 'pemasangan-efisien',
        badge: isEn ? 'Fast Installation' : 'Instalasi Cepat',
        title: isEn ? 'Efficient Installation' : 'Pemasangan Efisien',
        description: isEn
          ? 'U-channel profile with precision lock ridges makes it easy to install on greenhouse post frames or curved purlins with drilling screws.'
          : 'Profil kanal U dengan lekukan kuncian presisi memudahkan pemasangan ke rangka tiang maupun gording lengkung greenhouse dengan drilling screw.',
        image: '/assets/greenhouse/spring-clip-detail-pemasangan.webp',
        imageAlt: isEn ? 'Efficient Installation Spring Clip' : 'Pemasangan Efisien Spring Clip'
      },
      {
        id: 'tahan-karat',
        badge: isEn ? 'High Durability' : 'Daya Tahan Tinggi',
        title: isEn ? 'Rust Resistant & Durable' : 'Tahan Karat',
        description: isEn
          ? 'Zinium Zinc-Aluminium coated steel material withstands high humidity, greenhouse condensation mist, and agricultural chemical fertilizer sprays.'
          : 'Bahan baja lapis Zinc-Aluminium Zinium tahan terhadap kelembapan tinggi, kabut embun greenhouse, dan semprotan pupuk kimia pertanian.',
        image: '/assets/greenhouse/spring-clip-detail-tahan-karat.webp',
        imageAlt: isEn ? 'Rust Resistant Spring Clip' : 'Tahan Karat Spring Clip'
      }
    ]
  })

  const features = computed<GreenhouseFeatureItem[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'feat-1',
        title: isEn ? 'More Practical Installation' : 'Pemasangan Lebih Praktis',
        description: isEn
          ? 'Facilitates easy installation of UV plastic or shading net.'
          : 'Memudahkan pemasangan plastik UV atau paranet.',
        iconName: 'link 1.png'
      },
      {
        id: 'feat-2',
        title: isEn ? 'Weather Resistant' : 'Tahan Berbagai Cuaca',
        description: isEn
          ? 'Engineered for Indonesia’s tropical climate.'
          : 'Dirancang untuk iklim tropis Indonesia.',
        iconName: 'rain (1) 1.png'
      },
      {
        id: 'feat-3',
        title: isEn ? 'Tighter Clamping Grip' : 'Jepitan Lebih Rapat',
        description: isEn
          ? 'Keeps UV plastic securely locked to the frame.'
          : 'Menjaga plastik tetap terkunci pada rangka.',
        iconName: 'collapse 1.png'
      },
      {
        id: 'feat-4',
        title: isEn ? 'Rust-Resistant with Aluminium-Zinc Coating' : 'Tahan Karat Dengan Lapisan Aluminium-Zinc',
        description: '',
        iconName: 'shield (6) 1.png'
      }
    ]
  })

  const accessories = computed<GreenhouseAccessoryItem[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'acc-drilling-screw',
        name: 'Self Drilling Screw (SDS)',
        badge: 'Self-Drilling Screw',
        description: isEn
          ? 'Self Drilling Screw (SDS), also called TEK screw, is similar to sheet metal screws but with a drill bit tip that self-drills its own pilot hole.'
          : 'Self Drilling Screw (SDS), juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung "model mata bor" yang mengebor sendiri lubang pilotnya.',
        specs: isEn ? 'Size: 8×13 | 12×20 | 12×45 | 12×50' : 'Ukuran: 8×13 | 12×20 | 12×45 | 12×50',
        image: '/assets/greenhouse/acc-drilling-screw.webp'
      }
    ]
  })

  const installationSteps = computed<string[]>(() => {
    const isEn = locale.value === 'en'
    return isEn ? [
      'Install the Spring Clip rail profile on the greenhouse posts or purlin curves using drilling screws every 30–50 cm.',
      'Spread the UV plastic or shading net across the frame surface until flat, taut, and free of ripples.',
      'Insert the spring wire (zig-zag wire) into the Spring Clip rail channel by pressing slowly and gradually from one end to the other.',
      'Inspect the lock along the rail span to ensure the plastic is securely clamped, windproof, and wrinkle-free.'
    ] : [
      'Pasang profil rel Spring Clip pada tiang atau lengkungan gording kerangka greenhouse menggunakan drilling screw setiap 30–50 cm.',
      'Bentangkan plastik UV atau paranet melintasi permukaan kerangka hingga rata, kencang, dan tidak bergelombang.',
      'Masukkan kawat spring wire (kawat zig-zag) ke dalam celah rel Spring Clip dengan menekan secara perlahan dan bertahap dari satu ujung ke ujung lainnya.',
      'Periksa kuncian sepanjang bentangan rel untuk memastikan plastik terjepit sempurna, kedap angin, dan tidak berkerut.'
    ]
  })

  function openTechnicalDrawing() {
    isTechnicalDrawingOpen.value = true
  }

  function closeTechnicalDrawing() {
    isTechnicalDrawingOpen.value = false
  }

  return {
    productData,
    navSections,
    keyMetrics,
    materialSpecs,
    colorSwatches,
    introCards,
    features,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}
