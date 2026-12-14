import { laravelClient } from './http/laravelClient'

export interface PurchaseRequestItem {
  id: number
  request_code: string
  request_type: 'spanduk_toko' | 'kartu_nama' | 'karangan_bunga' | 'lainnya'
  type_label: string
  division: string | null
  title: string
  description: string
  reference_link: string | null
  deadline_at: string | null
  priority: string
  status: 'pending' | 'in_progress' | 'revision' | 'completed' | 'rejected'
  status_label: string
  result_link: string | null
  revision_note: string | null
  created_by: number | null
  assigned_to: number | null
  creator?: { id: number; name: string; division?: string; email?: string } | null
  assignee?: { id: number; name: string } | null
  logs?: Array<{
    id: number
    action: string
    from_status: string | null
    to_status: string | null
    note: string | null
    changed_at: string
    user?: { id: number; name: string } | null
  }>
  created_at: string
  updated_at: string
}

export const purchaseRequestApi = {
  async getRequests(params: Record<string, any> = {}) {
    return (await laravelClient.get('/admin/purchase-requests', { params })).data.data
  },
  async getRequest(id: number) {
    return (await laravelClient.get(`/admin/purchase-requests/${id}`)).data.data as PurchaseRequestItem
  },
  async createRequest(payload: Record<string, any>) {
    return (await laravelClient.post('/admin/purchase-requests', payload)).data
  },
  async updateRequest(id: number, payload: Record<string, any>) {
    return (await laravelClient.put(`/admin/purchase-requests/${id}`, payload)).data
  },
  async deleteRequest(id: number) {
    return (await laravelClient.delete(`/admin/purchase-requests/${id}`)).data
  },
  async takeRequest(id: number, assignedTo?: number | null) {
    return (await laravelClient.post(`/admin/purchase-requests/${id}/take`, { assigned_to: assignedTo ?? null })).data
  },
  async updateStatus(id: number, status: string, note?: string, resultLink?: string) {
    return (await laravelClient.post(`/admin/purchase-requests/${id}/status`, {
      status,
      note: note || undefined,
      result_link: resultLink || undefined,
    })).data
  },
  async addNote(id: number, note: string) {
    return (await laravelClient.post(`/admin/purchase-requests/${id}/notes`, { note })).data
  },
}
