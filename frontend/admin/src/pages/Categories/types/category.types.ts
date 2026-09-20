export interface Category {
  id: number
  name: string
  slug: string
  count: number
  description?: string
  parent?: number | null
  seoScore?: 'good' | 'ok' | 'poor' | 'na'
  readabilityScore?: 'good' | 'ok' | 'poor' | 'na'
  cornerstone?: boolean
  colorBg?: string
  colorText?: string
}
