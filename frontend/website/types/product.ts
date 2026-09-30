export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface NavSectionItem {
  id: string
  label: string
}

export interface ColorSwatchItem {
  id: string
  name: string
  bgPattern?: string
  maskImage?: string
  description?: string
  color?: string
  colorCode?: string
}

export interface SpecificationItem {
  label: string
  value: string
}

export interface CeilingProductData {
  title: string
  category: string
  parentCategory: string
  heroBgImage?: string
  tagline: string
  description: string
  technicalBannerText: string
  technicalDrawingImage: string
  specDiagramImage: string
  specTableImage: string
  featuresGraphicImage: string
  accessoriesCeilingImage: string
  accessoriesPenunjangImage: string
  installationVideoUrl: string
  colorSwatches: ColorSwatchItem[]
  navSections: NavSectionItem[]
}

