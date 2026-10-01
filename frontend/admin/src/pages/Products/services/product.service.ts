import { laravelClient } from '../../../services/http/laravelClient'
import type { Product, ProductForm, ProductCategory, ProductCategoryForm } from '../types/product.types'

// ─────────────────────────────────────────
// Product Categories API
// ─────────────────────────────────────────
export const productCategoryService = {
  async getAll(): Promise<ProductCategory[]> {
    const res = await laravelClient.get('/admin/product-categories')
    return res.data.data
  },

  async getOne(id: number): Promise<ProductCategory> {
    const res = await laravelClient.get(`/admin/product-categories/${id}`)
    return res.data.data
  },

  async create(payload: Partial<ProductCategoryForm>): Promise<ProductCategory> {
    const res = await laravelClient.post('/admin/product-categories', payload)
    return res.data.data
  },

  async update(id: number, payload: Partial<ProductCategoryForm>): Promise<ProductCategory> {
    const res = await laravelClient.put(`/admin/product-categories/${id}`, payload)
    return res.data.data
  },

  async delete(id: number): Promise<void> {
    await laravelClient.delete(`/admin/product-categories/${id}`)
  }
}

// ─────────────────────────────────────────
// Products API
// ─────────────────────────────────────────
export const productService = {
  async getAll(params?: { search?: string; category_id?: number; status?: string }): Promise<Product[]> {
    const res = await laravelClient.get('/admin/products', { params })
    return res.data.data
  },

  async getOne(id: number): Promise<Product> {
    const res = await laravelClient.get(`/admin/products/${id}`)
    return res.data.data
  },

  async create(payload: Partial<ProductForm>): Promise<Product> {
    const res = await laravelClient.post('/admin/products', payload)
    return res.data.data
  },

  async update(id: number, payload: Partial<ProductForm>): Promise<Product> {
    const res = await laravelClient.put(`/admin/products/${id}`, payload)
    return res.data.data
  },

  async delete(id: number): Promise<void> {
    await laravelClient.delete(`/admin/products/${id}`)
  },

  async toggleStatus(id: number): Promise<Product> {
    const res = await laravelClient.patch(`/admin/products/${id}/toggle-status`)
    return res.data.data
  }
}

export default productService
