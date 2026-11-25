import { laravelClient } from './http/laravelClient'
import * as XLSX from 'xlsx'

export interface EventListItem {
  id: number
  code: string
  name: string
  type: string
  type_label: string
  event_date: string
  event_date_formatted: string
  branch: {
    id: number
    name: string
    city: string
  }
  location: string
  pic_name: string
  goal: 'sales' | 'awareness' | 'relationship'
  goal_label: string
  theme_industry_fit?: 'ya' | 'tidak' | 'belum_diketahui'
  theme_industry_fit_label?: string
  can_introduce_product?: 'ya' | 'tidak' | 'belum_diketahui'
  can_introduce_product_label?: string
  theme_product?: string
  proposal_cost: number
  team_budget: number
  verification_status: string
  verification_status_label: string
  director_decision: string | null
  data_status: string
  data_status_label: string
  recommendation: string
  recommendation_label: string
  portfolio: 'operational' | 'demo' | 'uat'
  has_report: boolean
  has_sales_update: boolean
  survey_token: string
  slug?: string
  survey_url?: string
}

export interface EventDetail extends EventListItem {
  target_participants: number
  target_leads: number
  estimated_relevance_pct: number
  estimated_relevance_basis: string | null
  proposal_doc_path: string | null
  verification_note: string | null
  director_note: string | null
  decision_stale_flag: boolean
  report: {
    actual_participants: number
    valid_leads: number
    actual_team_cost: number
    attendance_doc_path: string | null
    documentation_doc_path: string | null
    notes: string | null
  } | null
  sales_update: {
    revenue: number
    invoice_path: string | null
    notes: string | null
  } | null
}

export interface EventEvaluation {
  event_id: number
  code: string
  name: string
  portfolio: string
  portfolio_label: string
  goal: string
  goal_label: string
  verification_status: string
  verification_status_label: string
  director_decision: string | null
  director_note: string | null
  data_status: string
  data_status_label: string
  recommendation: string
  recommendation_label: string
  recommendation_reason: string
  survey: {
    actual_participants: number | null
    min_required: number | null
    collected: number
    is_sufficient: boolean
    relevance_pct: number | null
  }
  cost: {
    proposal_cost: number | null
    team_budget: number | null
    actual_team_cost: number | null
    total_budget: number | null
    total_actual: number | null
    budget_gap: number | null
    budget_variance: number | null
    status: string
    status_label: string
    is_complete: boolean
  }
  goal_result: any
  flags: {
    is_demo: boolean
    is_uat: boolean
    is_operational: boolean
    decision_stale: boolean
    needs_verification: boolean
    survey_insufficient: boolean
    audience_relevance_pct: number | null
    follow_ups: string[]
  }
}

export interface DashboardData {
  portfolio: string
  kpi: {
    total_events: number
    verified_events: number
    pending_verification: number
    correction_needed: number
    total_budget: number
    verified_actual_cost: number
    verified_revenue: number
  }
  analytics: {
    goal_distribution: {
      sales: number
      awareness: number
      relationship: number
    }
    branch_performance: Array<{
      branch_name: string
      total_events: number
      plan_budget: number
      actual_cost: number
    }>
  }
  event_options: Array<{
    id: number
    code: string
    name: string
    event_date_formatted: string
    goal_label: string
    portfolio: string
    is_verified: boolean
  }>
  selected_event: EventDetail | null
  evaluation: EventEvaluation | null
  recent_events: any[]
}

export const eventService = {
  async getDashboard(params?: { portfolio?: string; event_id?: number }): Promise<DashboardData> {
    const res = await laravelClient.get('/admin/events/dashboard', { params })
    return res.data.data
  },

  async getEvents(params?: any): Promise<{ data: EventListItem[]; current_page: number; last_page: number; total: number }> {
    const res = await laravelClient.get('/admin/events', { params })
    return res.data.data
  },

  async getCalendarEvents(params?: {
    start?: string
    end?: string
    branch_id?: string | number
    portfolio?: string
    goal?: string
    search?: string
  }): Promise<any[]> {
    const res = await laravelClient.get('/admin/events/calendar', { params })
    return res.data.data
  },

  async getEvent(id: number): Promise<{ event: EventDetail; evaluation: EventEvaluation }> {
    const res = await laravelClient.get(`/admin/events/${id}`)
    return res.data.data
  },

  async getBranches(): Promise<Array<{ id: number; name: string; code: string; city: string }>> {
    const res = await laravelClient.get('/admin/events/branches')
    return res.data.data
  },

  async checkSlug(slug: string, excludeId?: number): Promise<{
    status: string
    available: boolean
    slug: string
    preview_url: string
    message: string
  }> {
    const res = await laravelClient.get('/admin/events/check-slug', {
      params: { slug, exclude_id: excludeId }
    })
    return res.data
  },

  async createEvent(formData: FormData): Promise<any> {
    const res = await laravelClient.post('/admin/events', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async updateEvent(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/admin/events/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async deleteEvent(id: number): Promise<any> {
    const res = await laravelClient.delete(`/admin/events/${id}`)
    return res.data
  },

  async submitReport(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/admin/events/${id}/report`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async submitSalesUpdate(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/admin/events/${id}/sales`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async verifyEvent(id: number, data: { verification_status: string; verification_note?: string }): Promise<any> {
    const res = await laravelClient.post(`/admin/events/${id}/verify`, data)
    return res.data
  },

  async saveDirectorDecision(id: number, data: { director_decision: string; director_note?: string }): Promise<any> {
    const res = await laravelClient.post(`/admin/events/${id}/decision`, data)
    return res.data
  },

  async getMarketingLinks(params?: any): Promise<any> {
    const res = await laravelClient.get('/admin/events/marketing/links', { params })
    return res.data.data
  },

  async getSurveyResponses(id: number): Promise<{
    event: {
      id: number
      code: string
      name: string
      branch: string
      event_date: string
      goal: string
      total_responses: number
      valid_responses: number
      duplicate_responses: number
      relevance_pct: number
    }
    responses: Array<{
      id: number
      submitted_at: string
      counted: boolean
      status_validasi: string
      unaided_brand_recall: string
      brand_recalled_kencana: string
      audience_relevance: string
      is_customer_or_partner: string
      relationship_score: number | string
      awareness_before: number | string
      awareness_after: number | string
      awareness_uplift: string
      anomaly_note: string
    }>
  }> {
    const res = await laravelClient.get(`/admin/events/marketing/${id}/responses`)
    return res.data.data
  },

  async exportSurveyToExcel(id: number, eventCode?: string, eventName?: string): Promise<boolean> {
    const { event, responses } = await this.getSurveyResponses(id)

    const wb = XLSX.utils.book_new()

    // Sheet 1: Ringkasan Event & Metrik
    const summaryRows = [
      ['RINGKASAN EVALUASI SURVEI PESERTA EVENT KENCANA'],
      [],
      ['Kode Event', event.code],
      ['Nama Event', event.name],
      ['Cabang', event.branch],
      ['Tanggal Pelaksanaan', event.event_date],
      ['Tujuan Event', event.goal],
      [],
      ['METRIK SURVEI PESERTA'],
      ['Total Responden Masuk', event.total_responses],
      ['Respon Valid (Dihitung)', event.valid_responses],
      ['Respon Duplikat / Tidak Dihitung', event.duplicate_responses],
      ['Persentase Relevansi Audiens Aktual', `${event.relevance_pct}%`],
      [],
      ['Waktu Unduh / Ekspor', new Date().toLocaleString('id-ID')],
      ['Format Dokumen', 'Microsoft Excel Spreadsheet (.xlsx)']
    ]
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows)
    wsSummary['!cols'] = [{ wch: 35 }, { wch: 45 }]
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan Event')

    // Sheet 2: Data Respon Survei
    const responseRows = responses.map((r: any, idx: number) => ({
      'No': idx + 1,
      'Waktu Submit': r.submitted_at,
      'Status Validasi': r.status_validasi,
      'Nama Responden': r.respondent_name || '-',
      'Instansi / Perusahaan': r.respondent_organization || '-',
      'No. Telepon / WhatsApp': r.respondent_phone || '-',
      'Merek Paling Diingat (Unaided Recall)': r.unaided_brand_recall,
      'Sebut Brand Kencana?': r.brand_recalled_kencana,
      'Hubungan dengan Kencana': r.relationship_status || '-',
      'Status Kemitraan (Partner)': r.is_customer_or_partner,
      'Kategori Pekerjaan / Instansi': r.occupation_category || '-',
      'Relevansi Audiens (Targeted)': r.audience_relevance,
      'Pemahaman Sebelum (1-5)': r.awareness_before,
      'Pemahaman Sesudah (1-5)': r.awareness_after,
      'Uplift Pemahaman': r.awareness_uplift,
      'Produk Paling Menarik': r.most_interesting_product || '-',
      'Skor Hubungan Mitra (1-5)': r.relationship_score,
      'Hal yang Sudah Baik / Perlu Diperbaiki': r.feedback || '-',
      'Catatan Anomali': r.anomaly_note,
    }))

    const wsResponses = responseRows.length > 0
      ? XLSX.utils.json_to_sheet(responseRows)
      : XLSX.utils.aoa_to_sheet([
          ['No', 'Waktu Submit', 'Status Validasi', 'Nama Responden', 'Instansi / Perusahaan', 'No. Telepon / WhatsApp', 'Merek Paling Diingat (Unaided Recall)', 'Sebut Brand Kencana?', 'Hubungan dengan Kencana', 'Status Kemitraan (Partner)', 'Kategori Pekerjaan / Instansi', 'Relevansi Audiens (Targeted)', 'Pemahaman Sebelum (1-5)', 'Pemahaman Sesudah (1-5)', 'Uplift Pemahaman', 'Produk Paling Menarik', 'Skor Hubungan Mitra (1-5)', 'Hal yang Sudah Baik / Perlu Diperbaiki', 'Catatan Anomali'],
          ['Belum ada data respon survei yang tercatat untuk event ini.']
        ])

    wsResponses['!cols'] = [
      { wch: 6 },
      { wch: 20 },
      { wch: 24 },
      { wch: 24 },
      { wch: 28 },
      { wch: 22 },
      { wch: 36 },
      { wch: 22 },
      { wch: 26 },
      { wch: 24 },
      { wch: 28 },
      { wch: 26 },
      { wch: 24 },
      { wch: 24 },
      { wch: 18 },
      { wch: 28 },
      { wch: 24 },
      { wch: 36 },
      { wch: 32 },
    ]

    XLSX.utils.book_append_sheet(wb, wsResponses, 'Data Respon Survei')

    const dateStr = new Date().toISOString().slice(0, 10)
    const codeTag = (eventCode || event.code).replace(/[^a-zA-Z0-9_-]/g, '_')
    const fileName = `Respon_Survei_${codeTag}_${dateStr}.xlsx`
    XLSX.writeFile(wb, fileName)
    return true
  },

  async exportSurveyToCsv(id: number, eventCode?: string): Promise<void> {
    const res = await laravelClient.get(`/admin/events/marketing/${id}/responses/export`, {
      responseType: 'blob',
    })
    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const dateStr = new Date().toISOString().slice(0, 10)
    const codeTag = (eventCode || `event_${id}`).replace(/[^a-zA-Z0-9_-]/g, '_')
    link.download = `Respon_Survei_${codeTag}_${dateStr}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  },

  async exportEventsCsv(params: any = {}): Promise<void> {
    const res = await laravelClient.get('/admin/events/export', {
      params,
      responseType: 'blob',
    })
    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const dateStr = new Date().toISOString().slice(0, 10)
    link.download = `kencana_evaluasi_event_${dateStr}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  },

  getExportEventsUrl(params?: any): string {
    const token = localStorage.getItem('kencana_auth_token')
    const queryObj: Record<string, any> = { ...params }
    if (token) queryObj.token = token
    const query = new URLSearchParams(queryObj).toString()
    return `/api/v1/admin/events/export${query ? '?' + query : ''}`
  },

  getExportResponsesUrl(id: number): string {
    const token = localStorage.getItem('kencana_auth_token')
    const query = token ? `?token=${encodeURIComponent(token)}` : ''
    return `/api/v1/admin/events/marketing/${id}/responses/export${query}`
  },

  // In-App Notifications
  async getNotifications() {
    const res = await laravelClient.get('/admin/events/notifications')
    return res.data.data
  },

  async markNotificationRead(id: number | string) {
    const res = await laravelClient.post(`/admin/events/notifications/${id}/read`)
    return res.data
  },

  async markAllNotificationsRead() {
    const res = await laravelClient.post('/admin/events/notifications/read-all')
    return res.data
  },
}

export default eventService
