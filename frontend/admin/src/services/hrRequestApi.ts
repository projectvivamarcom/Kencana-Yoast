import { laravelClient } from './http/laravelClient'

export interface HrRequestItem {
  id: number
  request_code: string
  request_type: 'design_loker' | 'design_id_card'
  type_label: string
  division: string | null
  branch_id: number | null
  branch_label: string | null
  contact_email_id: number | null
  contact_email: string | null
  contact_phone_id: number | null
  contact_phone: string | null
  template_id: number | null
  position_title: string | null
  qualifications: string | null
  details: Record<string, any> | null
  notes: string | null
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

export const hrRequestApi = {
  async getBranches(search = '') {
    const res = await laravelClient.get('/admin/hr-requests/options/branches', { params: { search } })
    return res.data.data as Array<{ id: number; code: string; name: string; city: string; province: string }>
  },

  async getEmails(search = '', includeInactive = false) {
    const res = await laravelClient.get('/admin/hr-requests/emails', {
      params: { search, include_inactive: includeInactive ? 1 : 0 },
    })
    return res.data.data as Array<{ id: number; label: string | null; email: string; is_active: boolean }>
  },
  async createEmail(payload: { label?: string; email: string }) {
    return (await laravelClient.post('/admin/hr-requests/emails', payload)).data
  },
  async updateEmail(id: number, payload: { label?: string; email?: string; is_active?: boolean }) {
    return (await laravelClient.put(`/admin/hr-requests/emails/${id}`, payload)).data
  },
  async deleteEmail(id: number) {
    return (await laravelClient.delete(`/admin/hr-requests/emails/${id}`)).data
  },

  async getPhones(search = '', includeInactive = false) {
    const res = await laravelClient.get('/admin/hr-requests/phones', {
      params: { search, include_inactive: includeInactive ? 1 : 0 },
    })
    return res.data.data as Array<{ id: number; label: string | null; phone: string; is_active: boolean }>
  },
  async createPhone(payload: { label?: string; phone: string }) {
    return (await laravelClient.post('/admin/hr-requests/phones', payload)).data
  },
  async updatePhone(id: number, payload: { label?: string; phone?: string; is_active?: boolean }) {
    return (await laravelClient.put(`/admin/hr-requests/phones/${id}`, payload)).data
  },
  async deletePhone(id: number) {
    return (await laravelClient.delete(`/admin/hr-requests/phones/${id}`)).data
  },

  async getTemplates() {
    const res = await laravelClient.get('/admin/hr-requests/templates')
    return res.data.data as Array<{ id: number; name: string; position_title: string; qualifications: string }>
  },
  async createTemplate(payload: { name: string; position_title: string; qualifications: string }) {
    return (await laravelClient.post('/admin/hr-requests/templates', payload)).data
  },
  async updateTemplate(id: number, payload: { name?: string; position_title?: string; qualifications?: string }) {
    return (await laravelClient.put(`/admin/hr-requests/templates/${id}`, payload)).data
  },
  async deleteTemplate(id: number) {
    return (await laravelClient.delete(`/admin/hr-requests/templates/${id}`)).data
  },

  async getRequests(params: Record<string, any> = {}) {
    const res = await laravelClient.get('/admin/hr-requests', { params })
    return res.data.data
  },
  async getRequest(id: number) {
    const res = await laravelClient.get(`/admin/hr-requests/${id}`)
    return res.data.data as HrRequestItem
  },
  async createRequest(payload: Record<string, any> | FormData) {
    const config = payload instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    return (await laravelClient.post('/admin/hr-requests', payload, config)).data
  },
  async updateRequest(id: number, payload: Record<string, any>) {
    return (await laravelClient.put(`/admin/hr-requests/${id}`, payload)).data
  },
  async deleteRequest(id: number) {
    return (await laravelClient.delete(`/admin/hr-requests/${id}`)).data
  },

  async takeRequest(id: number, assignedTo?: number | null) {
    return (await laravelClient.post(`/admin/hr-requests/${id}/take`, { assigned_to: assignedTo ?? null })).data
  },
  async updateStatus(id: number, status: string, note?: string, resultLink?: string) {
    return (await laravelClient.post(`/admin/hr-requests/${id}/status`, {
      status,
      note: note || undefined,
      result_link: resultLink || undefined,
    })).data
  },
  async addNote(id: number, note: string) {
    return (await laravelClient.post(`/admin/hr-requests/${id}/notes`, { note })).data
  },
  async saveResult(id: number, resultLink: string) {
    return (await laravelClient.post(`/admin/hr-requests/${id}/result`, { result_link: resultLink })).data
  },

  async getProductionQueue(params: Record<string, any> = {}) {
    const res = await laravelClient.get('/admin/production/queue', { params })
    return res.data
  },
}
