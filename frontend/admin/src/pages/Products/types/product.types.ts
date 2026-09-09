export interface Product {
  id: number
  sku: string
  name: string
  category: string
  specification: string
  unit: string
  status: 'Active' | 'Draft' | 'Out of Stock'
  dateAdded: string
}
