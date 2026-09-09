export interface Category {
  id: number
  name: string
  slug: string
  count: number
  description?: string
  parent?: number
}
