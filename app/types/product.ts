export type ProductColor = {
  id: string
  name: string
  hex: string
  available: number
}

export type ProductSize = {
  id: string
  name: string
  available: number
}

export type ProductFeature = {
  feature: string
  specification: string
}

export type ProductStore = {
  name: string
  location: string
  contact: string
}

export type ProductData = {
  id: string
  name: string
  price: number
  description: string
  images: string[]
  colors: ProductColor[]
  sizes: ProductSize[]
  features: ProductFeature[]
  store: ProductStore
  brand?: string
  stockQuantity: number
  inStock: boolean
  rating?: number
  reviewCount: number
}
