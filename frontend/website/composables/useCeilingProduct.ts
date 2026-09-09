import { ref } from 'vue'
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

  const keyMetrics: CeilingMetric[] = [
    { label: 'Lebar Efektif', value: '210 mm' },
    { label: 'Tinggi Gelombang', value: '10 mm' },
    { label: 'Panjang Maximum', value: '3 M' },
    { label: 'Ketebalan', value: '(0.30 – 0.60) mm' }
  ]

  const specDetails: CeilingSpecDetail[] = [
    { label: 'Bahan', value: 'Pre-Painted Galvalum', highlight: true },
    { label: 'SNI Bahan', value: '4096:2007', highlight: true },
    { label: 'Karakteristik', value: 'Memberikan tampilan 3D pada permukaan plafon' }
  ]

  const features: CeilingFeatureItem[] = [
    {
      id: 'f1',
      icon: '/assets/img/icons/icon_praktis.png',
      title: 'Pemasangan lebih praktis & cepat',
      description: 'Berbentuk panel yang mudah untuk pemasangan'
    },
    {
      id: 'f2',
      icon: '/assets/img/icons/icon_efisien.png',
      title: 'Biaya pemasangan lebih efisien',
      description: 'Pemasangan lebih cepat karena minim aksesoris'
    },
    {
      id: 'f3',
      icon: '/assets/img/icons/icon_panjang.png',
      title: 'Panjang sesuai pesanan',
      description: 'Sesuai kebutuhan ruangan'
    },
    {
      id: 'f4',
      icon: '/assets/img/icons/icon_umur.png',
      title: 'Umur pakai lebih lama',
      description: 'Karena dari bahan baja ringan'
    },
    {
      id: 'f5',
      icon: '/assets/img/icons/icon_perawatan.png',
      title: 'Bebas perawatan',
      description: 'Tahan lama tanpa perlu perawatan khusus'
    },
    {
      id: 'f6',
      icon: '/assets/img/icons/icon_cat.png',
      title: 'Tidak perlu dicat',
      description: 'Memakai bahan warna'
    },
    {
      id: 'f7',
      icon: '/assets/img/icons/icon_jamur.png',
      title: 'Anti jamur & rayap',
      description: 'Bahan yang dipakai anti jamur'
    },
    {
      id: 'f8',
      icon: '/assets/img/icons/icon_karat.png',
      title: 'Tahan Karat',
      description: 'Memakai bahan yang berkualitas'
    },
    {
      id: 'f9',
      icon: '/assets/img/icons/icon_sambungan.png',
      title: 'Sambungan yang tertutup dan rapi',
      description: 'Desain presisi untuk hasil akhir estetis'
    }
  ]

  const accessories: AccessoryItem[] = [
    {
      name: 'Hollow',
      subtitle: 'Rangka Plafon',
      image: '/assets/img/produk-hollow-aksesoris.png',
      description:
        'Hollow baja ringan mampu membuat konstruksi rangka plafon dan langit-langit bangunan lebih ekonomis dan tahan lama. Produk yang telah menggunakan BjLAS berkualitas ini tidak hanya tahan karat, melainkan juga memiliki profil yang kaku, ketebalan dan ukuran presisi, serta sambungan kuat.',
      specs: [
        { label: 'Ukuran', value: '13×33, 14×36, 15×30, 20×40, 30×30, 33×33, 36×36, 40×40' },
        { label: 'Panjang', value: '4 meter' },
        { label: 'Ketebalan', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.45 | 0.50 | 0.60 mm' },
        { label: 'Warna', value: 'Netral' },
        { label: 'Material', value: 'ZINIUM® G550' }
      ]
    },
    {
      name: 'Baut Waferhead',
      subtitle: 'Fiksasi & Pengikat',
      image: '/assets/img/produk-baut-waferhead.png',
      description:
        'Baut yang memiliki kepala datar dengan permukaan sedikit melebar ini dirancang untuk mengencangkan berbagai jenis bahan, terutama logam tipis, lembaran logam, atap, dan rangka kayu.',
      specs: [
        { label: 'Ukuran', value: '10×35, 10×22, 10×16' }
      ]
    }
  ]

  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'color-1',
      name: 'Walnut Dark Brown',
      bgPattern: '/assets/img/Group-48096289-2.png',
      maskImage: '/assets/img/Mask-group.png',
      description: 'Finishing serat kayu walnut klasik'
    },
    {
      id: 'color-2',
      name: 'Natural Teak Wood',
      bgPattern: '/assets/img/Group-48096290-1.png',
      maskImage: '/assets/img/Mask-group-1-1-300x216.png',
      description: 'Finishing serat jati alami natural'
    },
    {
      id: 'color-3',
      name: 'Oak Light Wood',
      bgPattern: '/assets/img/Group-48096291-3.png',
      maskImage: '/assets/img/Mask-group-4.png',
      description: 'Finishing serat kayu oak terang'
    },
    {
      id: 'color-4',
      name: 'Modern Ash Grey',
      bgPattern: '/assets/img/Group-48096292-1.png',
      maskImage: '/assets/img/Mask-group-2-4-300x216.png',
      description: 'Finishing abu-abu modern netral'
    },
    {
      id: 'color-5',
      name: 'Golden Pine Wood',
      bgPattern: '/assets/img/Group-48096293-7.png',
      maskImage: '/assets/img/Mask-group-4-2-300x216.png',
      description: 'Finishing kayu pinus hangat'
    },
    {
      id: 'color-6',
      name: 'Nordic Maple Wood',
      bgPattern: '/assets/img/Group-48096294-1-1.png',
      maskImage: '/assets/img/Mask-group-3-1.png',
      description: 'Finishing maple ala scandinavian'
    },
    {
      id: 'color-7',
      name: 'Pure Arctic White',
      bgPattern: '/assets/img/Group-48096295-1-1.png',
      maskImage: '/assets/img/Mask-group-4-1.png',
      description: 'Finishing putih bersih elegan'
    },
    {
      id: 'color-8',
      name: 'Deep Mahogany Red',
      bgPattern: '/assets/img/Group-48096296-1.png',
      maskImage: '/assets/img/Mask-group-2-2.png',
      description: 'Finishing mahoni mewah berkarakter'
    }
  ]

  const productData: CeilingProductData = {
    title: 'Ceiling 3D',
    category: 'Ceiling',
    parentCategory: 'Dekoratif',
    tagline: 'Gunakan Produk Ceiling untuk Dekoratif Rumahmu',
    description:
      'Solusi plafon inovatif dengan permukaan bergelombang yang menciptakan efek visual 3D yang modern dan elegan. Desain unik ini memanfaatkan permainan cahaya dan bayangan untuk menghasilkan tampilan yang dinamis dan menarik.',
    technicalBannerText:
      'Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern',
    technicalDrawingImage: '/assets/img/spek-ceiling-3D-PU.png',
    specDiagramImage: '/assets/img/spesifikasi-ceiling-scaled.png',
    specTableImage: '/assets/img/spesifikasi-ceiling-2.png',
    featuresGraphicImage: '/assets/img/Group-48096464-scaled.png',
    accessoriesCeilingImage: '/assets/img/Group-48096816-scaled.png',
    accessoriesPenunjangImage: '/assets/img/Group-48096815-scaled.png',
    installationVideoUrl: 'https://www.youtube.com/embed/MhHqWbBveNw?rel=0&autoplay=0',
    colorSwatches,
    navSections
  }

  if (!selectedColor.value && colorSwatches.length > 0) {
    selectedColor.value = colorSwatches[0]
  }

  return {
    productData,
    keyMetrics,
    specDetails,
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
