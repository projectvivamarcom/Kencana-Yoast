import laravelClient from './http/laravelClient'

export interface BranchItem {
  id: number
  code?: string
  name: string
  type: string
  region: string
  province?: string
  city: string
  district?: string
  postal_code?: string
  address: string
  latitude: number
  longitude: number
  phone?: string
  whatsapp?: string
  email?: string
  google_maps_url?: string
  operating_hours?: string
  pic_name?: string
  pic_phone?: string
  facilities?: string[]
  is_active: boolean
  is_headquarters: boolean
  sort_order: number
  notes?: string
  created_at?: string
  updated_at?: string
}

export interface BranchStats {
  total: number
  active: number
  inactive: number
  headquarters: number
  provinces_count: number
  regions: { region: string; count: number }[]
  types: { type: string; count: number }[]
}

export interface ResolvedMapsData {
  latitude: number
  longitude: number
  place_name?: string | null
  final_url?: string
  original_url?: string
  source?: string
  address?: string | null
  district?: string | null
  city?: string | null
  province?: string | null
  region?: string | null
  postal_code?: string | null
  phone?: string | null
  whatsapp?: string | null
  email?: string | null
  operating_hours?: string | null
}

export interface FetchBranchesParams {
  search?: string
  region?: string
  type?: string
  status?: 'active' | 'inactive' | 'all'
  sort_by?: string
  sort_dir?: 'asc' | 'desc'
  page?: number
  per_page?: number | 'all'
  all?: boolean
}

export const branchService = {
  async getBranches(params: FetchBranchesParams = {}) {
    const res = await laravelClient.get('/admin/branches', { params })
    return res.data
  },

  async getStats(): Promise<BranchStats> {
    const res = await laravelClient.get('/admin/branches/stats')
    return res.data.data
  },

  async getBranch(id: number): Promise<BranchItem> {
    const res = await laravelClient.get(`/admin/branches/${id}`)
    return res.data.data
  },

  async createBranch(data: Partial<BranchItem>): Promise<BranchItem> {
    const res = await laravelClient.post('/admin/branches', data)
    return res.data.data
  },

  async updateBranch(id: number, data: Partial<BranchItem>): Promise<BranchItem> {
    const res = await laravelClient.put(`/admin/branches/${id}`, data)
    return res.data.data
  },

  async deleteBranch(id: number): Promise<void> {
    await laravelClient.delete(`/admin/branches/${id}`)
  },

  async toggleStatus(id: number): Promise<{ id: number; is_active: boolean }> {
    const res = await laravelClient.patch(`/admin/branches/${id}/toggle-status`)
    return res.data.data
  },

  async seedDefaultBranches(): Promise<{ total: number; message: string }> {
    const res = await laravelClient.post('/admin/branches/seed-default')
    return res.data
  },

  async resolveGoogleMapsUrl(url: string): Promise<ResolvedMapsData> {
    const res = await laravelClient.post('/admin/branches/resolve-maps-url', { url })
    return res.data.data
  }
}

