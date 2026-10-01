import { laravelClient } from '~/services/api'

// ─── Types ──────────────────────────────────────
export interface ProductCategory {
  id: number
  name: string
  slug: string
  template_type: string
  description: string | null
  icon: string | null
  cover_image: string | null
  sort_order: number
  is_active: boolean
}

export interface Product {
  id: number
  product_category_id: number
  category: ProductCategory
  name: string
  slug: string
  tagline: string | null
  description: string | null
  hero_image: string | null
  thumbnail: string | null
  fields: Record<string, any> | null
  brochure_pdf: string | null
  spec_sheet_pdf: string | null
  seo_title: string | null
  meta_description: string | null
  og_image: string | null
  whatsapp_number: string | null
  whatsapp_message: string | null
  status: 'active' | 'coming_soon' | 'discontinued'
  sort_order: number
}

// ─── Composable ─────────────────────────────────
export function usePublicProducts() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase as string || ''

  async function getProductBySlug(slug: string): Promise<Product | null> {
    try {
      const data = await $fetch<{ data: Product }>(`${baseURL}/api/v1/public/products/${slug}`)
      return data.data
    } catch {
      return null
    }
  }

  async function getAllProducts(categorySlug?: string): Promise<Product[]> {
    try {
      const params = categorySlug ? `?category_slug=${categorySlug}` : ''
      const data = await $fetch<{ data: Product[] }>(`${baseURL}/api/v1/public/products${params}`)
      return data.data
    } catch {
      return []
    }
  }

  async function getCategories(): Promise<ProductCategory[]> {
    try {
      const data = await $fetch<{ data: ProductCategory[] }>(`${baseURL}/api/v1/public/product-categories`)
      return data.data
    } catch {
      return []
    }
  }

  return { getProductBySlug, getAllProducts, getCategories }
}
