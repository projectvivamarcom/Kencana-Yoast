import { ref } from 'vue'
import type { CeilingProductData, ColorSwatchItem, NavSectionItem } from '~/types/product'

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

  // Set default selected color
  if (!selectedColor.value && colorSwatches.length > 0) {
    selectedColor.value = colorSwatches[0]
  }

  return {
    productData,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}

