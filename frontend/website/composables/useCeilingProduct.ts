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
    { label: 'Ketebalan', value: '0.30 - 0.55 mm' },
    { label: 'Panjang Maksimal', value: '3 m' },
  ]

  const specDetails: CeilingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Ceiling 3D' },
    { label: 'Lebar Efektif', value: '210 mm' },
    { label: 'Tinggi Gelombang', value: '10 mm' },
    { label: 'Ketebalan', value: '0.30 - 0.55 mm' },
    { label: 'Panjang Maksimal', value: '3 m' },
  ]

  const features: CeilingFeatureItem[] = [
    {
      id: 'f1',
      icon: '/assets/icons/1.png',
      title: 'Pemasangan lebih praktis & cepat',
      description: 'Berbentuk panel yang mudah untuk pemasangan'
    },
    {
      id: 'f2',
      icon: '/assets/icons/2.png',
      title: 'Biaya pemasangan lebih efisien',
      description: 'Pemasangan lebih cepat karena minim aksesoris'
    },
    {
      id: 'f3',
      icon: '/assets/icons/3.png',
      title: 'Panjang sesuai pesanan',
      description: 'Sesuai kebutuhan ruangan'
    },
    {
      id: 'f4',
      icon: '/assets/icons/4.png',
      title: 'Umur pakai lebih lama',
      description: 'Karena dari bahan baja ringan'
    },
    {
      id: 'f5',
      icon: '/assets/icons/5.png',
      title: 'Bebas perawatan'
    },
    {
      id: 'f6',
      icon: '/assets/icons/6.png',
      title: 'Tidak perlu dicat',
      description: 'Memakai bahan warna'
    },
    {
      id: 'f7',
      icon: '/assets/icons/7.png',
      title: 'Anti jamur & rayap',
      description: 'Bahan yang dipakai anti jamur'
    },
    {
      id: 'f8',
      icon: '/assets/icons/8.png',
      title: 'Tahan Karat',
      description: 'Memakai bahan yang berkualitas'
    },
    {
      id: 'f9',
      icon: '/assets/icons/9.png',
      title: 'Sambungan yang tertutup dan rapi'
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
        { label: 'Material', value: 'ZINIUM G550' }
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
      id: 'color-black',
      name: 'Black',
      bgPattern: '/assets/img/color/Group-48096290-1.png',
      maskImage: '/assets/img/color/hitam.png',
      description: 'Finishing hitam arang berkelas & modern'
    },
    {
      id: 'color-cherry-wood',
      name: 'Cherry Wood',
      bgPattern: '/assets/img/color/Group-48096295-1-1.png',
      maskImage: '/assets/img/color/cherry.png',
      description: 'Finishing serat kayu cherry bernuansa hangat alami'
    },
    {
      id: 'color-acacia-wood-cherry',
      name: 'Acacia Wood Cherry',
      bgPattern: '/assets/img/color/Group-48096289-2.png',
      maskImage: '/assets/img/color/acacia.png',
      description: 'Finishing serat kayu akasia eksotis nan mewah'
    },
    {
      id: 'color-white',
      name: 'White',
      bgPattern: '/assets/img/color/Group-48096293-7.png',
      maskImage: '/assets/img/color/white.png',
      description: 'Finishing putih bersih elegan & terang'
    },
    {
      id: 'color-grey',
      name: 'Grey',
      bgPattern: '/assets/img/color/Group-48096292-1.png',
      maskImage: '/assets/img/color/abuabu.png',
      description: 'Finishing abu-abu netral minimalis kontemporer'
    },
    {
      id: 'color-cherry-wood-bubble',
      name: 'Cherry Wood Bubble',
      bgPattern: '/assets/img/color/Group-48096296-1.png',
      maskImage: '/assets/img/color/cherrywood.png',
      description: 'Finishing serat kayu cherry bubble klasik bernuansa dalam'
    },
    {
      id: 'color-hair-line-gold',
      name: 'Hair Line Gold',
      bgPattern: '/assets/img/color/Group-48096291-3.png',
      maskImage: '/assets/img/color/hairline.png',
      description: 'Finishing guratan halus gold berkarakter mewah'
    },
    {
      id: 'color-zinc-metal-grey',
      name: 'Zinc Metal Grey',
      bgPattern: '/assets/img/color/Group-48096294-1-1.png',
      maskImage: '/assets/img/color/zincmetal.png',
      description: 'Finishing logam zinc abu-abu tangguh bernuansa industrial'
    }
  ]

  const productData: CeilingProductData = {
    title: 'Ceiling 3D',
    category: 'Ceiling',
    parentCategory: 'Dekoratif',
    heroBgImage: '/assets/img/ceil.png',
    tagline: 'Inovasi Plafon Baja Ringan Dekoratif untuk Estetika Arsitektur Modern',
    description:
      'Solusi plafon inovatif berstandar SNI yang menggabungkan durabilitas baja lapis paduan aluminium-seng dengan keindahan visual kontur 3 dimensi. Dirancang dengan presisi interlocking tanpa celah, memberikan perlindungan termal optimal, efisiensi instalasi, dan kemewahan arsitektural untuk bangunan residensial maupun komersial.',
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
