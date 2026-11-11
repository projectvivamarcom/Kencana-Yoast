export interface RoofingMetric {
  label: string
  value: string
  unit?: string
}

export interface RoofingSpecEntry {
  value: string
  sublabel?: string
}

export interface RoofingSpecDetail {
  label: string
  value?: string
  sublabel?: string
  sublabelClass?: string
  highlight?: boolean
  entries?: RoofingSpecEntry[]
  note?: string
}

export interface RoofingFeatureItem {
  id: string
  title: string
  description: string
  iconName?: string
  icon?: string
}

export interface RoofingTypeItem {
  name: string
  code: string
  lebarEfektif: string
  tinggiGelombang: string
  aplikasi: string
  technicalImage?: string
  route?: string
  href?: string
}

export interface RoofingAccessoryItem {
  name: string
  subtitle?: string
  image: string
  description?: string
  badge?: string
  titleColor?: string
  specs: { label: string; value: string }[]
}

export interface RoofingShowcaseItem {
  id?: string
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt?: string
  align?: 'left' | 'center' | 'right'
  layout?: 'image-left' | 'image-right' | 'image-top' | 'default'
  fit?: 'cover' | 'contain' | string
  position?: string
  scale?: string
}

