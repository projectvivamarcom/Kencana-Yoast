import { laravelClient } from './http/laravelClient'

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
  theme_product: string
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

  async getEvent(id: number): Promise<{ event: EventDetail; evaluation: EventEvaluation }> {
    const res = await laravelClient.get(`/admin/events/${id}`)
    return res.data.data
  },

  async getBranches(): Promise<Array<{ id: number; name: string; code: string; city: string }>> {
    const res = await laravelClient.get('/admin/events/branches')
    return res.data.data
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

  getExportEventsUrl(params?: any): string {
    const query = new URLSearchParams(params).toString()
    return `/api/v1/admin/events/export${query ? '?' + query : ''}`
  },

  getExportResponsesUrl(id: number): string {
    return `/api/v1/admin/events/marketing/${id}/responses/export`
  },
}

export default eventService
