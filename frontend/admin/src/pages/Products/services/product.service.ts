import { laravelClient } from '../../../services/http/laravelClient'
import type { Product, ProductForm, ProductCategory, ProductCategoryForm } from '../types/product.types'

// ─────────────────────────────────────────
// Product Categories API
// ─────────────────────────────────────────
export const productCategoryService = {
  async getAll(): Promise<ProductCategory[]> {
    const res = await laravelClient.get('/api/v1/admin/product-categories')
    return res.data.data
  },

  async getOne(id: number): Promise<ProductCategory> {
    const res = await laravelClient.get(`/api/v1/admin/product-categories/${id}`)
    return res.data.data
  },

  async create(payload: Partial<ProductCategoryForm>): Promise<ProductCategory> {
    const res = await laravelClient.post('/api/v1/admin/product-categories', payload)
    return res.data.data
  },

  async update(id: number, payload: Partial<ProductCategoryForm>): Promise<ProductCategory> {
    const res = await laravelClient.put(`/api/v1/admin/product-categories/${id}`, payload)
    return res.data.data
  },

  async delete(id: number): Promise<void> {
    await laravelClient.delete(`/api/v1/admin/product-categories/${id}`)
  }
}

// ─────────────────────────────────────────
// Products API
// ─────────────────────────────────────────
export const productService = {
  async getAll(params?: { search?: string; category_id?: number; status?: string }): Promise<Product[]> {
    const res = await laravelClient.get('/api/v1/admin/products', { params })
    return res.data.data
  },

  async getOne(id: number): Promise<Product> {
    const res = await laravelClient.get(`/api/v1/admin/products/${id}`)
    return res.data.data
  },

  async create(payload: Partial<ProductForm>): Promise<Product> {
    const res = await laravelClient.post('/api/v1/admin/products', payload)
    return res.data.data
  },

  async update(id: number, payload: Partial<ProductForm>): Promise<Product> {
    const res = await laravelClient.put(`/api/v1/admin/products/${id}`, payload)
    return res.data.data
  },

  async delete(id: number): Promise<void> {
    await laravelClient.delete(`/api/v1/admin/products/${id}`)
  },

  async toggleStatus(id: number): Promise<Product> {
    const res = await laravelClient.patch(`/api/v1/admin/products/${id}/toggle-status`)
    return res.data.data
  }
}

export default productService
