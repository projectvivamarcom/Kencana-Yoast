import type { Product } from '../types/product.types'

const initialProducts: Product[] = [
  {
    id: 1,
    sku: 'KCN-TRS-C75',
    name: 'Kencana Truss C75.75',
    category: 'Baja Ringan',
    specification: 'Galvalume SNI 4096:2007 | TCT 0.75mm',
    unit: 'Batang (6m)',
    status: 'Active',
    dateAdded: '2026-02-15'
  },
  {
    id: 2,
    sku: 'KCN-GNT-MTL',
    name: 'Genteng Metal Kencana Pasir 2x4',
    category: 'Genteng Metal',
    specification: 'Ketebalan 0.25mm | Lapisan Batuan Alami',
    unit: 'Lembar',
    status: 'Active',
    dateAdded: '2026-02-18'
  },
  {
    id: 3,
    sku: 'KCN-HLW-4040',
    name: 'Hollow Plafon Kencana 40x40',
    category: 'Hollow & Plafon',
    specification: 'Zinc-Aluminium Alloy | TCT 0.30mm',
    unit: 'Batang (4m)',
    status: 'Active',
    dateAdded: '2026-02-20'
  },
  {
    id: 4,
    sku: 'KCN-SPD-1000',
    name: 'Atap Spandek Kencana Eco 1000',
    category: 'Atap & Spandek',
    specification: 'Lebar Efektif 1000mm | Panjang Custom',
    unit: 'Meter Lari',
    status: 'Active',
    dateAdded: '2026-02-22'
  },
  {
    id: 5,
    sku: 'KCN-FLR-DK',
    name: 'Floor Deck Kencana Bondek W-1000',
    category: 'Floor Deck',
    specification: 'High Tensile Steel G550 | Tebal 0.75mm',
    unit: 'Meter Lari',
    status: 'Draft',
    dateAdded: '2026-02-25'
  }
]

export const productService = {
  async getProducts(): Promise<Product[]> {
    return [...initialProducts]
  }
}

export default productService
