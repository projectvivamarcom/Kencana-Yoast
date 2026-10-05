export interface DoorModel {
  id: string
  name: string
  image: string
  description?: string
  tag?: string
  category: string
  categoryLabel?: string
  specs?: string[]
}

export interface PintuColorSwatchItem {
  id: string
  name: string
  icon: string
  previewImage: string
}

export interface PintuProjectCard {
  id: string
  title: string
  tag: string
  image: string
  description: string
  link: string
}

export interface PintuCategoryItem {
  id: string
  label: string
}

export interface PintuShowcaseItem {
  id: string
  badge: string
  title: string
  description: string
  image?: string
  imageAlt?: string
}

export interface PintuAccessoryItem {
  name: string
  subtitle?: string
  image?: string
  description: string
  specs?: { label: string; value: string }[]
}