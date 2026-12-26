import { laravelClient } from './http/laravelClient'

export const socmedApi = {
  // 1. Overview & Quota
  async getOverview(month?: string, account_id?: number | string, top_platform?: string) {
    const res = await laravelClient.get('/admin/socmed/overview', { params: { month, account_id, top_platform } })
    return res.data.data
  },

  // 2. Content Requests (Organik & Paid)
  async getRequests(params: any = {}) {
    const res = await laravelClient.get('/admin/socmed/requests', { params })
    return res.data.data
  },

  async getRequest(id: number | string) {
    const res = await laravelClient.get(`/admin/socmed/requests/${id}`)
    return res.data.data
  },

  async createRequest(payload: any) {
    const res = await laravelClient.post('/admin/socmed/requests', payload)
    return res.data
  },

  async updateRequest(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/socmed/requests/${id}`, payload)
    return res.data
  },

  async updateRequestStatus(id: number | string, status: string, note?: string) {
    const res = await laravelClient.post(`/admin/socmed/requests/${id}/status`, { status, note })
    return res.data
  },

  async uploadResult(id: number | string, formData: FormData) {
    const res = await laravelClient.post(`/admin/socmed/requests/${id}/upload-result`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  async downloadResult(id: number | string, fallbackName = 'hasil-konten') {
    const res = await laravelClient.get(`/admin/socmed/requests/${id}/download-result`, {
      responseType: 'blob'
    })
    const disposition = res.headers['content-disposition'] || ''
    const match = disposition.match(/filename="?([^"]+)"?/i)
    const filename = match?.[1] || fallbackName
    const blob = new Blob([res.data])
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  },

  async duplicateRequest(id: number | string, target_platform: string, new_format: string) {
    const res = await laravelClient.post(`/admin/socmed/requests/${id}/duplicate`, { target_platform, new_format })
    return res.data
  },

  async deleteRequest(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/requests/${id}`)
    return res.data
  },

  // 2.1 PIC & Production Team Management
  async getProductionTeam() {
    const res = await laravelClient.get('/admin/socmed/production-team')
    return res.data.data
  },

  async createProductionTeam(payload: { name: string; username?: string; email?: string; phone?: string; password?: string }) {
    const res = await laravelClient.post('/admin/socmed/production-team', payload)
    return res.data
  },

  async deleteProductionTeam(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/production-team/${id}`)
    return res.data
  },

  async assignRequestPic(requestId: number | string, assignedTo: number | string | null) {
    const res = await laravelClient.post(`/admin/socmed/requests/${requestId}/assign`, {
      assigned_to: assignedTo || null
    })
    return res.data
  },

  async delegateRequestPic(requestId: number | string, payload: { delegated_to: number | string | null; reason?: string }) {
    const res = await laravelClient.post(`/admin/socmed/requests/${requestId}/delegate`, {
      delegated_to: payload.delegated_to || null,
      reason: payload.reason || null
    })
    return res.data
  },

  // 3. Posts & 7-Day Tracking
  async getPosts(params: any = {}) {
    const res = await laravelClient.get('/admin/socmed/posts', { params })
    return res.data.data
  },

  async markAsPosted(requestId: number | string, payload: { account_id: number; post_url: string; posted_at: string; external_post_id?: string }) {
    const res = await laravelClient.post(`/admin/socmed/posts/${requestId}/mark-as-posted`, payload)
    return res.data
  },

  async updatePost(id: number | string, payload: { posted_at: string; post_url?: string }) {
    const res = await laravelClient.put(`/admin/socmed/posts/${id}`, payload)
    return res.data
  },

  async getPostInsight(id: number | string) {
    const res = await laravelClient.get(`/admin/socmed/posts/${id}/insight`)
    return res.data.data
  },

  async triggerSnapshot(id: number | string) {
    const res = await laravelClient.post(`/admin/socmed/posts/${id}/snapshot`)
    return res.data
  },

  // 4. Account Analytics
  async getAccountAnalytics(platform: string = 'instagram', account_id?: number | string) {
    const res = await laravelClient.get('/admin/socmed/analytics/account', { params: { platform, account_id } })
    return res.data.data
  },

  async saveAccountEvaluation(payload: { account_id: number; evaluation: string; action_plan: string }) {
    const res = await laravelClient.post('/admin/socmed/analytics/evaluation', payload)
    return res.data
  },

  async syncInstagram() {
    const res = await laravelClient.post('/admin/socmed/instagram/sync')
    return res.data
  },

  // 5. KOLs & Endorsement (Paid Module)
  async getKols(params: any = {}) {
    const res = await laravelClient.get('/admin/socmed/kols', { params })
    return res.data.data
  },

  async getKol(id: number | string) {
    const res = await laravelClient.get(`/admin/socmed/kols/${id}`)
    return res.data.data
  },

  async createKol(payload: any) {
    const res = await laravelClient.post('/admin/socmed/kols', payload)
    return res.data
  },

  async updateKol(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/socmed/kols/${id}`, payload)
    return res.data
  },

  async deleteKol(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/kols/${id}`)
    return res.data
  },

  async getEndorsements(params: any = {}) {
    const res = await laravelClient.get('/admin/socmed/endorsements', { params })
    return res.data.data
  },

  async getEndorsement(id: number | string) {
    const res = await laravelClient.get(`/admin/socmed/endorsements/${id}`)
    return res.data.data
  },

  async createEndorsement(payload: any) {
    const res = await laravelClient.post('/admin/socmed/endorsements', payload)
    return res.data
  },

  async updateEndorsement(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/socmed/endorsements/${id}`, payload)
    return res.data
  },

  async updateEndorsementStatus(id: number | string, status: string) {
    const res = await laravelClient.post(`/admin/socmed/endorsements/${id}/status`, { status })
    return res.data
  },

  async screenKol(id: number | string, payload: any) {
    const res = await laravelClient.post(`/admin/socmed/endorsements/${id}/screen`, payload)
    return res.data
  },

  async generateContract(id: number | string, doc_type: 'MOU' | 'SOW') {
    const res = await laravelClient.post(`/admin/socmed/endorsements/${id}/contract`, { doc_type })
    return res.data
  },

  async getContracts(params: any = {}) {
    const res = await laravelClient.get('/admin/socmed/contracts', { params })
    return res.data.data
  },

  async getContract(id: number | string) {
    const res = await laravelClient.get(`/admin/socmed/contracts/${id}`)
    return res.data.data
  },

  async createCustomContract(payload: any) {
    const res = await laravelClient.post('/admin/socmed/contracts', payload)
    return res.data
  },

  async updateContract(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/socmed/contracts/${id}`, payload)
    return res.data
  },

  async deleteContract(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/contracts/${id}`)
    return res.data
  },

  async uploadSignedContract(contractId: number | string, formData: FormData) {
    const res = await laravelClient.post(`/admin/socmed/contracts/${contractId}/signed`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  // Meeting Scheduler Selebgram / KOL
  async getMeetings(params: any = {}) {
    const res = await laravelClient.get('/admin/socmed/kol-meetings', { params })
    return res.data.data
  },

  async getMeeting(id: number | string) {
    const res = await laravelClient.get(`/admin/socmed/kol-meetings/${id}`)
    return res.data.data
  },

  async createMeeting(payload: any) {
    const res = await laravelClient.post('/admin/socmed/kol-meetings', payload)
    return res.data
  },

  async updateMeeting(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/socmed/kol-meetings/${id}`, payload)
    return res.data
  },

  async deleteMeeting(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/kol-meetings/${id}`)
    return res.data
  },

  async recordPayment(id: number | string, formData: FormData) {
    const res = await laravelClient.post(`/admin/socmed/endorsements/${id}/payment`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  async storePaidPostInsight(id: number | string, payload: any) {
    const res = await laravelClient.post(`/admin/socmed/endorsements/${id}/post-insight`, payload)
    return res.data
  },

  async storeImpactEvaluation(id: number | string, payload: any) {
    const res = await laravelClient.post(`/admin/socmed/endorsements/${id}/impact-evaluation`, payload)
    return res.data
  },

  // 6. Bank Ide Konten
  async getIdeas(params: any = {}) {
    const res = await laravelClient.get('/admin/socmed/ideas', { params })
    return res.data.data
  },

  async createIdea(payload: any) {
    const res = await laravelClient.post('/admin/socmed/ideas', payload)
    return res.data
  },

  async updateIdea(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/socmed/ideas/${id}`, payload)
    return res.data
  },

  async convertIdeaToRequest(id: number | string, payload: any) {
    const res = await laravelClient.post(`/admin/socmed/ideas/${id}/convert-to-request`, payload)
    return res.data
  },

  async deleteIdea(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/ideas/${id}`)
    return res.data
  },

  // 7. Kelola Tim (KPI & Notulen)
  async getTeamKpiMetrics(period_month?: string) {
    const res = await laravelClient.get('/admin/socmed/team/kpi-metrics', { params: { period_month } })
    return res.data.data
  },

  async getTeamKpis(period_month?: string) {
    const res = await laravelClient.get('/admin/socmed/team/kpis', { params: { period_month } })
    return res.data.data
  },

  async createTeamKpi(payload: any) {
    const res = await laravelClient.post('/admin/socmed/team/kpis', payload)
    return res.data.data
  },

  async updateTeamKpi(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/socmed/team/kpis/${id}`, payload)
    return res.data.data
  },

  async deleteTeamKpi(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/team/kpis/${id}`)
    return res.data
  },

  async getTeamNotes(search?: string) {
    const res = await laravelClient.get('/admin/socmed/team/notes', { params: { search } })
    return res.data.data
  },

  async createTeamNote(payload: any) {
    const res = await laravelClient.post('/admin/socmed/team/notes', payload)
    return res.data.data
  },

  async updateTeamNote(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/socmed/team/notes/${id}`, payload)
    return res.data.data
  },

  async deleteTeamNote(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/team/notes/${id}`)
    return res.data
  },

  // 7. Catatan Bulanan & Kalender
  async getMonthlyNotes(month?: string) {
    const res = await laravelClient.get('/admin/socmed/monthly-notes', { params: { month } })
    return res.data.data
  },

  async createMonthlyNote(payload: any) {
    const res = await laravelClient.post('/admin/socmed/monthly-notes', payload)
    return res.data
  },

  async toggleMonthlyNote(id: number | string) {
    const res = await laravelClient.patch(`/admin/socmed/monthly-notes/${id}/toggle`)
    return res.data.data
  },

  async deleteMonthlyNote(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/monthly-notes/${id}`)
    return res.data
  },

  async getCalendarEvents(start?: string, end?: string, extraParams: any = {}) {
    const res = await laravelClient.get('/admin/socmed/calendar', { params: { start, end, ...extraParams } })
    return res.data.data
  },

  // 8. Master Data: Pillars & Accounts
  async getPillars(params?: { account_id?: number | string; strict?: boolean; active_only?: boolean }) {
    const res = await laravelClient.get('/admin/socmed/pillars', { params })
    return res.data.data
  },

  async storePillar(payload: {
    account_id?: number | null
    name: string
    code: string
    description?: string
    target_quota: number
    color: string
    is_active?: boolean
  }) {
    const res = await laravelClient.post('/admin/socmed/pillars', payload)
    return res.data
  },

  async updatePillar(id: number | string, payload: {
    account_id?: number | null
    name?: string
    code?: string
    description?: string
    target_quota?: number
    color?: string
    is_active?: boolean
  }) {
    const res = await laravelClient.put(`/admin/socmed/pillars/${id}`, payload)
    return res.data
  },

  async deletePillar(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/pillars/${id}`)
    return res.data
  },

  async getFormats() {
    const res = await laravelClient.get('/admin/socmed/formats')
    return res.data.data
  },

  async storeFormat(payload: { platform: string; name: string }) {
    const res = await laravelClient.post('/admin/socmed/formats', payload)
    return res.data
  },

  async getAccounts() {
    const res = await laravelClient.get('/admin/socmed/accounts')
    return res.data.data
  },

  async testAccountConnection(id: number | string) {
    const res = await laravelClient.post(`/admin/socmed/accounts/${id}/test-connection`)
    return res.data
  },

  async storeAccount(payload: {
    platform: string
    account_name: string
    account_handle: string
    external_id?: string | null
    access_token?: string | null
    avatar_url?: string | null
    is_active?: boolean
  }) {
    const res = await laravelClient.post('/admin/socmed/accounts', payload)
    return res.data
  },

  async updateAccount(id: number | string, payload: {
    platform?: string
    account_name?: string
    account_handle?: string
    external_id?: string | null
    access_token?: string | null
    avatar_url?: string | null
    is_active?: boolean
  }) {
    const res = await laravelClient.put(`/admin/socmed/accounts/${id}`, payload)
    return res.data
  },

  async deleteAccount(id: number | string) {
    const res = await laravelClient.delete(`/admin/socmed/accounts/${id}`)
    return res.data
  },

  // 9. In-App Notifications
  async getNotifications() {
    const res = await laravelClient.get('/admin/socmed/notifications')
    return res.data.data
  },

  async markNotificationRead(id: number | string) {
    const res = await laravelClient.post(`/admin/socmed/notifications/${id}/read`)
    return res.data
  },

  async markAllNotificationsRead() {
    const res = await laravelClient.post('/admin/socmed/notifications/read-all')
    return res.data
  }
}

export default socmedApi
