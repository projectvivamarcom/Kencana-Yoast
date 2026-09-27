export interface Product {
  id: number
  slug: string
  name: string
  category: string
  tagline: string
  description: string
  image: string
  specifications: Record<string, string>
  features: string[]
}

export interface Article {
  id: number
  slug: string
  title: string
  category: string
  excerpt: string
  content: string
  author: string
  date: string
  readTime: string
  image: string
}

export interface Branch {
  id: number
  city: string
  name: string
  address: string
  phone?: string
  email?: string
  type: string
  state?: string
  region: string
  lat: number
  lng: number
  postalCode?: string
  googleMapsUrl: string
}

export interface JobOpening {
  id: string | number
  title: string
  department: string
  location: string
  type: string
  intro?: string
  description?: string
  requirements: string[]
  responsibilities?: string[]
  benefits?: string[]
  deadline?: string | null
  salary_range?: string | null
  education_level?: string | null
  experience_level?: string | null
  slug?: string | null
  views_count?: number
  is_expired?: boolean
  raw_id?: number | string
}
