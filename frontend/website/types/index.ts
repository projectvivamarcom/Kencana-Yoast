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
  code?: string
  city: string
  district?: string
  name: string
  address: string
  phone?: string
  whatsapp?: string
  email?: string
  type: string
  state?: string
  province?: string
  region: string
  lat: number
  lng: number
  postalCode?: string
  googleMapsUrl: string
  operatingHours?: string
  facilities?: string[]
  isHeadquarters?: boolean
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
}
