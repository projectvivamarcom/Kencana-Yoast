import { laravelClient } from './http/laravelClient'

export type PenawaranLeadStatus = 'Baru' | 'Follow Up' | 'Order' | 'Dibatalkan'

export interface PenawaranLead {
  id: number
  name: string
  phone: string
  email: string
  city: string | null
  product: string | null
  custom_product: string | null
  status: PenawaranLeadStatus
  pic_name: string | null
  notes: string | null
  last_follow_up_at: string | null
  next_follow_up_at: string | null
  source_path: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  created_at: string
  updated_at: string
}

export interface PenawaranLeadSummary {
  total: number
  baru: number
  follow_up: number
  order: number
  dibatalkan: number
}

export interface PenawaranLeadListResponse {
  success: boolean
  data: PenawaranLead[]
  summary: PenawaranLeadSummary
}

export interface PenawaranLeadUpdatePayload {
  status?: PenawaranLeadStatus
  pic_name?: string | null
  notes?: string | null
  last_follow_up_at?: string | null
  next_follow_up_at?: string | null
}

/**
 * Mengambil, memperbarui, dan menghapus lead dari formulir website /penawaran.
 */
export const penawaranLeadService = {
  async list(params?: { search?: string; status?: string; product?: string }): Promise<PenawaranLeadListResponse> {
    const response = await laravelClient.get<PenawaranLeadListResponse>('/admin/penawaran-leads', { params })
    return response.data
  },

  async update(id: number, payload: PenawaranLeadUpdatePayload): Promise<{ success: boolean; data: PenawaranLead }> {
    const response = await laravelClient.patch<{ success: boolean; data: PenawaranLead }>(
      `/admin/penawaran-leads/${id}`,
      payload
    )
    return response.data
  },

  async remove(id: number): Promise<void> {
    await laravelClient.delete(`/admin/penawaran-leads/${id}`)
  },
}
