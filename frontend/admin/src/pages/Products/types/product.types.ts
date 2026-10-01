// ─────────────────────────────────────────
// Template Types (layout options)
// ─────────────────────────────────────────
export type TemplateType =
  | 'structural-spec'
  | 'roofing-visual'
  | 'insulation-tech'
  | 'decorative-door'
  | 'general-page'

export const TEMPLATE_OPTIONS: { value: TemplateType; label: string; description: string }[] = [
  {
    value: 'structural-spec',
    label: 'Structural & Spesifikasi',
    description: 'Cocok untuk baja ringan, hollow, profil — tampilkan tabel spesifikasi & keunggulan'
  },
  {
    value: 'roofing-visual',
    label: 'Roofing Visual',
    description: 'Cocok untuk genteng metal, spandek — galeri profil gelombang & pilihan warna'
  },
  {
    value: 'insulation-tech',
    label: 'Insulasi & Teknis',
    description: 'Cocok untuk insulasi — diagram lapisan & grafik performa teknis'
  },
  {
    value: 'decorative-door',
    label: 'Dekoratif & Pintu',
    description: 'Cocok untuk pintu — varian, finishing, dan arah swing'
  },
  {
    value: 'general-page',
    label: 'Halaman Umum',
    description: 'Template fleksibel untuk kategori apapun — bagian bebas dengan judul & konten'
  }
]

// ─────────────────────────────────────────
// Product Category
// ─────────────────────────────────────────
export interface ProductCategory {
  id: number
  name: string
  slug: string
  template_type: TemplateType
  description: string | null
  icon: string | null
  cover_image: string | null
  sort_order: number
  is_active: boolean
  products_count?: number
  created_at: string
  updated_at: string
}

export interface ProductCategoryForm {
  name: string
  slug: string
  template_type: TemplateType
  description: string
  icon: string
  sort_order: number
  is_active: boolean
}

// ─────────────────────────────────────────
// Product
// ─────────────────────────────────────────
export type ProductStatus = 'active' | 'coming_soon' | 'discontinued'

export interface Product {
  id: number
  product_category_id: number
  category?: ProductCategory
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
  status: ProductStatus
  sort_order: number
  page_url?: string
  created_at: string
  updated_at: string
}

export interface ProductForm {
  product_category_id: number | null
  name: string
  slug: string
  tagline: string
  description: string
  hero_image: string
  thumbnail: string
  fields: Record<string, any>
  brochure_pdf: string
  spec_sheet_pdf: string
  seo_title: string
  meta_description: string
  og_image: string
  whatsapp_number: string
  whatsapp_message: string
  status: ProductStatus
  sort_order: number
}

// ─────────────────────────────────────────
// Template Field Schemas
// ─────────────────────────────────────────

// structural-spec
export interface SpecRow { label: string; value: string }
export interface StructuralFields {
  specs: SpecRow[]
  advantages: string[]
  dimensions: SpecRow[]
  sni_standard: string
}

// roofing-visual
export interface RoofProfile { name: string; image: string; wave_height: string; coverage: string }
export interface RoofColor { name: string; hex: string; image: string }
export interface RoofingFields {
  profiles: RoofProfile[]
  colors: RoofColor[]
  material_thickness: string
  coating: string
}

// insulation-tech
export interface InsulationLayer { name: string; description: string; image: string }
export interface PerformanceRow { label: string; value: string; unit: string }
export interface InsulationFields {
  layers: InsulationLayer[]
  performance: PerformanceRow[]
  certifications: string[]
}

// decorative-door
export interface DoorVariant { name: string; image: string; size: string }
export interface DoorFinish { name: string; image: string }
export interface DecorativeDoorFields {
  variants: DoorVariant[]
  finishes: DoorFinish[]
  swing_types: string[]
  material: string
}

// general-page
export interface GeneralSection { title: string; body: string; image: string }
export interface GeneralFields {
  sections: GeneralSection[]
}
