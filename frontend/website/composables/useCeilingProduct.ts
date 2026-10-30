import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { CeilingProductData, ColorSwatchItem, NavSectionItem } from '~/types/product'

export interface CeilingMetric {
  label: string
  value: string
  unit?: string
}

export interface CeilingSpecDetail {
  label: string
  value: string
  highlight?: boolean
}

export interface CeilingFeatureItem {
  id: string
  icon: string
  title: string
  description?: string
}

export interface AccessoryItem {
  name: string
  subtitle: string
  image: string
  description: string
  specs: { label: string; value: string }[]
}

export const useCeilingProduct = () => {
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
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Benefits' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const keyMetrics = computed<CeilingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '210 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Gelombang', value: '10 mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maximum', value: '3 M' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.30 – 0.60) mm' },
  ])

  const specDetails = computed<CeilingSpecDetail[]>(() => [
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Pre-Painted Galvalum' },
    { label: isEn.value ? 'Material Standard' : 'SNI Bahan', value: '4096:2007' }
  ])

  const materialDescription = computed(() =>
    isEn.value
      ? 'Provides a 3D aesthetic appearance on the ceiling surface'
      : 'Memberikan tampilan 3D pada permukaan plafon'
  )

  const features = computed<CeilingFeatureItem[]>(() => [
    {
      id: 'f1',
      icon: '/assets/icons/1.png',
      title: isEn.value ? 'Faster & easier installation' : 'Pemasangan lebih praktis & cepat',
      description: isEn.value ? 'Panel-shaped for hassle-free installation' : 'Berbentuk panel yang mudah untuk pemasangan'
    },
    {
      id: 'f2',
      icon: '/assets/icons/2.png',
      title: isEn.value ? 'Cost-efficient installation' : 'Biaya pemasangan lebih efisien',
      description: isEn.value ? 'Faster assembly due to minimal accessories' : 'Pemasangan lebih cepat karena minim aksesoris'
    },
    {
      id: 'f3',
      icon: '/assets/icons/3.png',
      title: isEn.value ? 'Custom length to order' : 'Panjang sesuai pesanan',
      description: isEn.value ? 'Tailored to room specifications' : 'Sesuai kebutuhan ruangan'
    },
    {
      id: 'f4',
      icon: '/assets/icons/4.png',
      title: isEn.value ? 'Extended lifespan' : 'Umur pakai lebih lama',
      description: isEn.value ? 'Manufactured with lightweight steel material' : 'Karena dari bahan baja ringan'
    },
    {
      id: 'f5',
      icon: '/assets/icons/5.png',
      title: isEn.value ? 'Maintenance free' : 'Bebas perawatan'
    },
    {
      id: 'f6',
      icon: '/assets/icons/6.png',
      title: isEn.value ? 'No painting needed' : 'Tidak perlu dicat',
      description: isEn.value ? 'Pre-finished colored materials' : 'Memakai bahan warna'
    },
    {
      id: 'f7',
      icon: '/assets/icons/7.png',
      title: isEn.value ? 'Mold & termite proof' : 'Anti jamur & rayap',
      description: isEn.value ? 'Materials resistant to mold and rot' : 'Bahan yang dipakai anti jamur'
    },
    {
      id: 'f8',
      icon: '/assets/icons/8.png',
      title: isEn.value ? 'Rust resistant' : 'Tahan Karat',
      description: isEn.value ? 'Using premium quality coated steel' : 'Memakai bahan yang berkualitas'
    },
    {
      id: 'f9',
      icon: '/assets/icons/9.png',
      title: isEn.value ? 'Seamless and neat joints' : 'Sambungan yang tertutup dan rapi'
    }
  ])

  const accessories = computed<AccessoryItem[]>(() => [
    {
      name: 'Hollow',
      subtitle: isEn.value ? 'Ceiling Framing' : 'Rangka Plafon',
      image: '/assets/img/produk-hollow-aksesoris.png',
      description: isEn.value
        ? 'Lightweight steel hollow provides more economical and durable ceiling frames. Utilizing high-grade BjLAS, it is rust-resistant, rigid, accurately dimensioned, with sturdy joints.'
        : 'Hollow baja ringan mampu membuat konstruksi rangka plafon dan langit-langit bangunan lebih ekonomis dan tahan lama. Produk yang telah menggunakan BjLAS berkualitas ini tidak hanya tahan karat, melainkan juga memiliki profil yang kaku, ketebalan dan ukuran presisi, serta sambungan kuat.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '13×33 | 14×36 | 15×30 | 20×40 | 30×30 | 33×33 | 36×36 | 40×40' },
        { label: isEn.value ? 'Length' : 'Panjang', value: '4 meter' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.45 | 0.50 | 0.60 mm' },
        { label: isEn.value ? 'Color' : 'Warna', value: isEn.value ? 'Neutral' : 'Netral' },
        { label: 'Material', value: 'ZINIUM G550' }
      ]
    },
    {
      name: isEn.value ? 'Waferhead Screws' : 'Baut Waferhead',
      subtitle: isEn.value ? 'Fixation & Fastener' : 'Fiksasi & Pengikat',
      image: '/assets/img/produk-baut-waferhead.png',
      description: isEn.value
        ? 'Flat-headed fasteners with slightly widened surface designed to fasten sheet metal, roofing, and frames securely.'
        : 'Baut yang memiliki kepala datar dengan permukaan sedikit melebar ini dirancang untuk mengencangkan berbagai jenis bahan, terutama logam tipis, lembaran logam, atap, dan rangka kayu.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '10×35 | 10×22 | 10×16' }
      ]
    }
  ])

  const colorSwatches = computed<ColorSwatchItem[]>(() => [
    {
      id: 'color-black',
      name: 'Black',
      bgPattern: '/assets/img/color/Group-48096290-1.png',
      maskImage: '/assets/img/color/hitam.png',
      hex: '#212020',
      description: isEn.value ? 'Classy & modern charcoal black finish' : 'Finishing hitam arang berkelas & modern'
    },
    {
      id: 'color-cherry-wood',
      name: 'Cherry Wood',
      bgPattern: '/assets/img/color/Group-48096295-1-1.png',
      maskImage: '/assets/img/color/cherry.png',
      hex: '#EB8538',
      description: isEn.value ? 'Natural warm cherry wood grain finish' : 'Finishing serat kayu cherry bernuansa hangat alami'
    },
    {
      id: 'color-acacia-wood-cherry',
      name: 'Acacia Wood Cherry',
      bgPattern: '/assets/img/color/Group-48096289-2.png',
      maskImage: '/assets/img/color/acacia.png',
      hex: '#96613D',
      description: isEn.value ? 'Exotic and luxurious acacia wood grain finish' : 'Finishing serat kayu akasia eksotis nan mewah'
    },
    {
      id: 'color-white',
      name: 'White',
      bgPattern: '/assets/img/color/Group-48096293-7.png',
      maskImage: '/assets/img/color/white.png',
      hex: '#FFFFFF',
      description: isEn.value ? 'Bright, clean & elegant pure white finish' : 'Finishing putih bersih elegan & terang'
    },
    {
      id: 'color-grey',
      name: 'Grey',
      bgPattern: '/assets/img/color/Group-48096292-1.png',
      maskImage: '/assets/img/color/abuabu.png',
      hex: '#A09E9D',
      description: isEn.value ? 'Neutral contemporary minimalist grey finish' : 'Finishing abu-abu netral minimalis kontemporer'
    },
    {
      id: 'color-cherry-wood-bubble',
      name: 'Cherry Wood Bubble',
      bgPattern: '/assets/img/color/Group-48096296-1.png',
      maskImage: '/assets/img/color/cherrywood.png',
      hex: '#8C5731',
      description: isEn.value ? 'Classic deep tone cherry wood bubble finish' : 'Finishing serat kayu cherry bubble klasik bernuansa dalam'
    },
    {
      id: 'color-hair-line-gold',
      name: 'Hair Line Gold',
      bgPattern: '/assets/img/color/Group-48096291-3.png',
      maskImage: '/assets/img/color/hairline.png',
      hex: '#CDC6A5',
      description: isEn.value ? 'Luxurious brushed gold line finish' : 'Finishing guratan halus gold berkarakter mewah'
    },
    {
      id: 'color-zinc-metal-grey',
      name: 'Zinc Metal Grey',
      bgPattern: '/assets/img/color/Group-48096294-1-1.png',
      maskImage: '/assets/img/color/zincmetal.png',
      hex: '#625246',
      description: isEn.value ? 'Industrial tough zinc metal grey finish' : 'Finishing logam zinc abu-abu tangguh bernuansa industrial'
    }
  ])

  const productData = computed<CeilingProductData>(() => ({
    title: 'Ceiling 3D',
    category: 'Ceiling',
    parentCategory: isEn.value ? 'Decorative' : 'Dekoratif',  
    heroBgImage: '/assets/img/homepage/heroceiling.jpeg',
    tagline: isEn.value
      ? 'Decorative Lightweight Steel Ceiling Innovation for Modern Architecture Aesthetics'
      : 'Inovasi Plafon Baja Ringan Dekoratif untuk Estetika Arsitektur Modern',
    description: isEn.value
      ? 'Creating a modern interior look through undulating surfaces that provide a three-dimensional visual effect. The design presents a unique and elegant character to enhance the room atmosphere.'
      : 'Menciptakan tampilan interior modern melalui permukaan bergelombang yang memberikan efek visual tiga dimensi. Desainnya menghadirkan karakter unik dan elegan untuk memperkuat suasana ruang.',
    technicalBannerText: isEn.value
      ? 'Crafted from high-grade materials with premium finishing, KENCANA Ceiling is the ideal choice for modern interior spaces'
      : 'Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern',
    technicalDrawingImage: '/assets/img/spek-ceiling-3D-PU.png',
    specDiagramImage: '/assets/img/spesifikasi-ceiling-scaled.png',
    specTableImage: '/assets/img/spesifikasi-ceiling-2.png',
    featuresGraphicImage: '/assets/img/Group-48096464-scaled.png',
    accessoriesCeilingImage: '/assets/img/Group-48096816-scaled.png',
    accessoriesPenunjangImage: '/assets/img/Group-48096815-scaled.png',
    installationVideoUrl: 'https://www.youtube.com/embed/MhHqWbBveNw?rel=0&autoplay=0',
    colorSwatches: colorSwatches.value,
    navSections: navSections.value
  }))

  const showcaseItems = computed(() => [
    {
      title: isEn.value ? 'Heat Dampening' : 'Meredam panas',
      image: '/assets/img/ceiling-feature-pu-clean.png',
      imageAlt: isEn.value ? 'Heat Dampening Ceiling 3D' : 'Meredam panas Ceiling 3D'
    },
    {
      title: isEn.value ? 'Cooler Room' : 'Ruangan lebih sejuk',
      image: '/assets/img/ceiling-feature-air-clean.png',
      imageAlt: isEn.value ? 'Cooler Room Ceiling 3D' : 'Ruangan lebih sejuk Ceiling 3D'
    },
    {
      title: isEn.value ? 'Termite Resistant' : 'Anti rayap',
      image: '/assets/img/ceiling-feature-profile-clean.png',
      imageAlt: isEn.value ? 'Termite Resistant Ceiling 3D' : 'Anti rayap Ceiling 3D'
    }
  ])

  if (!selectedColor.value && colorSwatches.value.length > 0) {
    const defaultAcacia = colorSwatches.value.find((s) => s.id?.includes('acacia') || s.name?.toLowerCase().includes('acacia'))
    selectedColor.value = defaultAcacia || colorSwatches.value[0]
  }

  return {
    productData,
    showcaseItems,
    keyMetrics,
    specDetails,
    materialDescription,
    features,
    accessories,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
