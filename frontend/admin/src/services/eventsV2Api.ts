import { laravelClient as api } from './http/laravelClient'

export interface EventV2ApiItem {
  id: number
  code: string
  name: string
  slug?: string
  type: string
  event_category?: string | null
  custom_event_type?: string | null
  event_date: string
  start_date?: string | null
  end_date?: string | null
  branch_id: number
  branch?: { id: number; name: string; code?: string; area?: string } | null
  area?: string | null
  pic_staff_code?: string | null
  location: string
  pic_name: string
  goal: string
  theme_product?: string | null
  target_participants: number
  target_leads: number
  proposal_cost: number | string
  team_budget?: number | string | null
  benefit?: string | null
  proposal_doc_path?: string | null
  supporting_doc_path?: string | null
  verification_status: string
  director_decision?: string | null
  checklist?: Array<{
    id: string
    activity: string
    pic?: string
    deadline?: string
    status: string
  }> | null
}

export interface BudgetAccountSummary {
  fiscal_year: number
  initial_balance: number
  total_in: number
  total_out: number
  current_balance: number
  transaction_count: number
}

export interface BudgetAccountItem {
  id: number
  fiscal_year: number
  area: string
  staff_code: string
  staff_name: string
  initial_balance: number | string
  total_in: number | string
  total_out: number | string
  current_balance: number | string
}

export interface BudgetTransactionItem {
  id: number
  transaction_code: string
  account_id: number
  fiscal_year: number
  staff_code: string
  type: 'IN' | 'OUT' | 'REVERSAL'
  event_id?: number | null
  event?: { id: number; code: string; name: string } | null
  branch_name?: string | null
  transaction_date: string
  category?: string | null
  description: string
  amount: number | string
  balance_before: number | string
  balance_after: number | string
  proof_path?: string | null
  is_reversed: boolean
  created_by_name: string
  created_at: string
}

export interface MonthlyCashflowItem {
  month: number
  label: string
  total_in: number
  total_out: number
}

export const eventsV2Api = {
  async getEvents(params?: Record<string, any>) {
    const res = await api.get('/admin/events', { params })
    return res.data
  },

  async getBranches() {
    const res = await api.get('/admin/events/branches')
    return res.data
  },

  async createEvent(formData: FormData) {
    const res = await api.post('/admin/events', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async updateEvent(id: number | string, formData: FormData) {
    const res = await api.post(`/admin/events/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async deleteEvent(id: number | string) {
    const res = await api.delete(`/admin/events/${id}`)
    return res.data
  },

  async getBudgetDashboard(params: { fiscal_year: number; staff_code?: string }) {
    const res = await api.get('/admin/events/budget-ledger/dashboard', { params })
    return res.data as {
      summary: BudgetAccountSummary
      accounts: BudgetAccountItem[]
      monthly_cashflow: MonthlyCashflowItem[]
      comparison: BudgetAccountItem[]
      allowed_staff_codes: string[]
      is_super_admin?: boolean
    }
  },

  async adjustBudgetBalance(payload: {
    fiscal_year: number
    new_balance: number
    reason?: string
    is_initial?: boolean
  }) {
    const { data } = await api.post('/admin/events/budget-ledger/adjust-balance', payload)
    return data
  },

  async topUpBudget(payload: {
    fiscal_year: number
    staff_code: string
    amount: number
    transaction_date: string
    description: string
    category?: string
    idempotency_key: string
  }) {
    const res = await api.post('/admin/events/budget-ledger/topup', payload)
    return res.data
  },

  async recordExpense(formData: FormData) {
    const res = await api.post('/admin/events/budget-ledger/expense', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async reverseTransaction(id: number, reason: string) {
    const res = await api.post(`/admin/events/budget-ledger/transactions/${id}/reverse`, { reason })
    return res.data
  },

  async updateTransaction(
    id: number,
    payload: {
      amount: number
      transaction_date: string
      category: string
      description: string
      event_id?: number | null
    }
  ) {
    const res = await api.put(`/admin/events/budget-ledger/transactions/${id}`, payload)
    return res.data
  },

  async getTransactions(params: Record<string, any>) {
    const res = await api.get('/admin/events/budget-ledger/transactions', { params })
    return res.data
  },

  exportTransactionsUrl(params: Record<string, any>): string {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.append(k, String(v))
    })
    return `/api/admin/events/budget-ledger/transactions/export?${qs.toString()}`
  },

  async verifyEvent(id: number, status: string, note?: string) {
    const res = await api.post(`/admin/events/${id}/verify`, {
      verification_status: status,
      notes: note,
    })
    return res.data
  },

  async submitDecision(id: number, decision: string, note?: string) {
    const res = await api.post(`/admin/events/${id}/decision`, {
      director_decision: decision,
      notes: note,
    })
    return res.data
  },

  async submitReport(id: number, payload: Record<string, any>) {
    const res = await api.post(`/admin/events/${id}/report`, payload)
    return res.data
  },

  async submitSalesUpdate(id: number, payload: Record<string, any>) {
    const res = await api.post(`/admin/events/${id}/sales`, payload)
    return res.data
  },

  async getSurveyResponses(id: number) {
    const res = await api.get(`/admin/events/marketing/${id}/responses`)
    return res.data
  },

  async updateChecklist(
    id: number,
    checklist: Array<{ id: string; activity: string; pic?: string; deadline?: string; status: string }>
  ) {
    const res = await api.put(`/admin/events/${id}/checklist`, { checklist })
    return res.data
  },
}
