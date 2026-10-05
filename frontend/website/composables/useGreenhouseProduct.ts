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
      sideImage: '/assets/greenhouse/Group-48096603-1-scaled.png',
      introBadge: isEn ? 'KENCANA Greenhouse Frame Series' : 'KENCANA Kerangka Green House Series',
      introHeading: isEn
        ? 'Spring Clip UV Plastic & Greenhouse Shading Net Fastener'
        : 'Spring Clip Penjepit Plastik UV & Paranet Greenhouse',
      introDescription: isEn
        ? 'Spring clip serves as an auxiliary tool for installing UV plastic or shading net during greenhouse frame construction. With spring clips, you can install UV plastic neatly and firmly, using the precision clamping method.'
        : 'Spring clip hadir sebagai alat bantu untuk memasang plastik UV atau paranet pada proses pembuatan greenhouse (pembangunan rangkanya). Dengan spring clip, Anda bisa memasang plastik UV dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.',
      technicalBannerBg: '/assets/img/banner-tek.png',
      technicalBannerText: isEn
        ? 'With spring clips, you can install UV plastic neatly and firmly with precision clamping methods.'
        : 'Dengan spring clip, Anda bisa memasang plastik UV dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.',
      technicalDrawingImage: '/assets/greenhouse/Group-48096794-3.png',
      model3dUrl: '/assets/greenhouse/Spring-Clip.glb',
      installationVideoUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM'
    }
  })

  const navSections = computed<GreenhouseNavSection[]>(() => {
    const isEn = locale.value === 'en'
    return [
      { id: 'spesifikasi', label: isEn ? 'Specifications' : 'Spesifikasi' },
      { id: 'fitur', label: isEn ? 'Features & Advantages' : 'Fitur & Keunggulan' },
      { id: 'aksesoris', label: isEn ? 'Accessories' : 'Aksesoris' },
      { id: 'instalasi', label: isEn ? 'Installation Guide' : 'Panduan Instalasi' }
    ]
  })

  const keyMetrics = computed<GreenhouseMetric[]>(() => {
    const isEn = locale.value === 'en'
    return [
      { label: isEn ? 'Width' : 'Lebar', value: '30 mm' },
      { label: isEn ? 'Height' : 'Tinggi', value: '11 mm' },
      { label: isEn ? 'Length' : 'Panjang', value: isEn ? 'Custom' : 'Custom' },
      { label: isEn ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
    ]
  })

  const materialSpecs = computed<GreenhouseMaterialSpec[]>(() => {
    const isEn = locale.value === 'en'
    return [
      { label: isEn ? 'Product Name' : 'Nama Produk', value: 'Spring Clip' },
      { label: isEn ? 'Width' : 'Lebar', value: '30 mm' },
      { label: isEn ? 'Height' : 'Tinggi', value: '11 mm' },
      { label: isEn ? 'Length' : 'Panjang', value: isEn ? 'Custom' : 'Custom' },
      { label: isEn ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' },
    ]
  })

  const colorSwatches = computed<GreenhouseColorSwatch[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'silver-zinium',
        name: 'Silver Zinium',
        code: 'SILVER-ZINIUM',
        image: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
        description: isEn
          ? 'Characteristic Zinium spangle shine surface with anti-corrosion passivation layer'
          : 'Permukaan kilau spangle khas Zinium dengan lapisan pasivasi anti karat'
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
          ? 'U-channel profile with precision lock ridges makes it easy to install on greenhouse post frames or curved purlins with waferhead screws.'
          : 'Profil kanal U dengan lekukan kuncian presisi memudahkan pemasangan ke rangka tiang maupun gording lengkung greenhouse dengan baut waferhead.',
        image: '/assets/greenhouse/spring-clip-detail-pemasangan.webp',
        imageAlt: isEn ? 'Efficient Installation Spring Clip' : 'Pemasangan Efisien Spring Clip'
      },
      {
        id: 'tahan-karat',
        badge: isEn ? 'High Durability' : 'Daya Tahan Tinggi',
        title: isEn ? 'Rust Resistant & Durable' : 'Tahan Karat & Awet',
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
        title: isEn ? 'Jointing' : 'Penyambungan',
        description: isEn
          ? 'Facilitates seamless UV plastic jointing without wind gaps, keeping the greenhouse microclimate optimal.'
          : 'Memudahkan dalam penyambungan plastik UV tanpa celah angin, menjaga iklim mikro greenhouse tetap optimal.',
        iconName: 'link'
      },
      {
        id: 'feat-2',
        title: isEn ? 'Easy to Install' : 'Mudah Dipasang',
        description: isEn
          ? 'Facilitates assembly and installation on curved roof purlins as well as greenhouse side walls.'
          : 'Memudahkan dalam pemasangan dan perakitan pada gording rangka atap lengkung maupun dinding samping greenhouse.',
        iconName: 'wrench'
      },
      {
        id: 'feat-3',
        title: isEn ? 'Plastic Undamaged' : 'Plastik Tidak Rusak',
        description: isEn
          ? 'UV plastic is not punctured or damaged when using the Spring Clip UV Plastic Fastener compared to conventional nail systems.'
          : 'Plastik UV tidak berlubang/rusak apabila menggunakan Spring clip-Penjepit Plastik UV dibanding sistem paku konvensional.',
        iconName: 'shield-check'
      },
      {
        id: 'feat-4',
        title: isEn ? 'More Practical & Durable' : 'Lebih Praktis & Tahan Lama',
        description: isEn
          ? 'Spring wire and rail system can be disassembled and reassembled during periodic maintenance or UV plastic replacement.'
          : 'Sistem pegas kawat dan rel dapat dibongkar pasang kembali saat perawatan berkala atau penggantian plastik UV.',
        iconName: 'clock'
      },
      {
        id: 'feat-5',
        title: isEn ? 'Rust Resistant & Weatherproof' : 'Anti Karat & Tahan Cuaca',
        description: isEn
          ? 'Made from quality Zinium Zinc-Aluminium coated steel that is durable against wet tropical weather.'
          : 'Memakai bahan yang berkualitas baja lapis paduan Zinc-Aluminium Zinium yang tahan lama terhadap cuaca tropis basah.',
        iconName: 'sparkles'
      }
    ]
  })

  const accessories = computed<GreenhouseAccessoryItem[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'acc-baut-waferhead',
        name: isEn ? 'Waferhead Screws' : 'Baut Waferhead',
        badge: 'Fastener Hardware',
        description: isEn
          ? 'Flat head screw with slightly widened surface designed to fasten various types of materials, especially thin metal, sheet metal, roofing, and timber frames.'
          : 'Baut yang memiliki kepala datar dengan permukaan sedikit melebar ini dirancang untuk mengencangkan berbagai jenis bahan, terutama logam tipis, lembaran logam, atap, dan rangka kayu.',
        specs: isEn ? 'Size: 10×35, 10×22, 10×16' : 'Ukuran: 10×35, 10×22, 10×16',
        image: '/assets/greenhouse/acc-baut-waferhead.webp'
      },
      {
        id: 'acc-kawat-las',
        name: isEn ? 'Welding Wire RD-260 2mm' : 'Kawat Las RD-260 2mm',
        badge: 'Welding Material',
        description: isEn
          ? 'Welding wire is a metal material used in welding processes to join two or more metal parts by melting and adding filler metal.'
          : 'Kawat las adalah material logam yang digunakan dalam proses pengelasan untuk menyatukan dua atau lebih bagian logam dengan cara melelehkan dan menambahkan material logam tambahan.',
        specs: isEn ? 'Note: Used if greenhouse frame is made of galvanized hollow' : 'NB: Digunakan jika rangka greenhouse terbuat dari hollow galvanis',
        image: '/assets/greenhouse/acc-kawat-las.webp'
      },
      {
        id: 'acc-drilling-screw',
        name: 'Drilling Screw',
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
      'Install the Spring Clip rail profile on the greenhouse posts or purlin curves using waferhead screws or drilling screws every 30–50 cm.',
      'Spread the UV plastic or shading net across the frame surface until flat, taut, and free of ripples.',
      'Insert the spring wire (zig-zag wire) into the Spring Clip rail channel by pressing slowly and gradually from one end to the other.',
      'Inspect the lock along the rail span to ensure the plastic is securely clamped, windproof, and wrinkle-free.'
    ] : [
      'Pasang profil rel Spring Clip pada tiang atau lengkungan gording kerangka greenhouse menggunakan baut waferhead atau drilling screw setiap 30–50 cm.',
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
