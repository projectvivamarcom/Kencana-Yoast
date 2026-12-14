import { laravelClient } from './http/laravelClient'

function extractItems<T = any>(data: any): T[] {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.data)) return data.data
  return []
}

export const budgetApi = {
  // 1. Dashboard
  async getDashboard(params: { year?: number; basis?: string; category_id?: string } = {}) {
    const res = await laravelClient.get('/admin/budget/dashboard', { params })
    return res.data.data
  },
  async getProgramDetail(programId: string, year: number) {
    const res = await laravelClient.get(`/public/budget/programs/${encodeURIComponent(programId)}/detail`, { params: { year } })
    return res.data.data
  },

  // 2. Master Categories (Divisi & Sub Divisi)
  async getCategories(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/categories', { params })
    return extractItems(res.data.data)
  },
  async createCategory(payload: any) {
    const res = await laravelClient.post('/admin/budget/categories', payload)
    return res.data
  },
  async updateCategory(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/budget/categories/${id}`, payload)
    return res.data
  },
  async deleteCategory(id: number | string) {
    const res = await laravelClient.delete(`/admin/budget/categories/${id}`)
    return res.data
  },
  async toggleCategoryStatus(id: number | string) {
    const res = await laravelClient.patch(`/admin/budget/categories/${id}/toggle`)
    return res.data
  },

  // 3. Master Programs
  async getPrograms(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/programs', { params })
    return extractItems(res.data.data)
  },
  async createProgram(payload: any) {
    const res = await laravelClient.post('/admin/budget/programs', payload)
    return res.data
  },
  async updateProgram(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/budget/programs/${id}`, payload)
    return res.data
  },
  async deleteProgram(id: number | string) {
    const res = await laravelClient.delete(`/admin/budget/programs/${id}`)
    return res.data
  },
  async toggleProgramStatus(id: number | string) {
    const res = await laravelClient.patch(`/admin/budget/programs/${id}/toggle`)
    return res.data
  },

  // 4. Tax Rules
  async getTaxRules(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/tax-rules', { params })
    return extractItems(res.data.data)
  },
  async createTaxRule(payload: any) {
    const res = await laravelClient.post('/admin/budget/tax-rules', payload)
    return res.data
  },
  async updateTaxRule(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/budget/tax-rules/${id}`, payload)
    return res.data
  },
  async deleteTaxRule(id: number | string) {
    const res = await laravelClient.delete(`/admin/budget/tax-rules/${id}`)
    return res.data
  },
  async toggleTaxRuleStatus(id: number | string) {
    const res = await laravelClient.patch(`/admin/budget/tax-rules/${id}/toggle`)
    return res.data
  },
  async simulateTax(payload: { tax_rule_id: number; nominal: number }) {
    const res = await laravelClient.post('/admin/budget/tax-rules/simulate', payload)
    return res.data.data
  },

  // 5. Annual Budgets
  async getAnnualBudgets(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/annual-budgets', { params })
    return extractItems(res.data.data)
  },
  async createAnnualBudget(payload: any) {
    const res = await laravelClient.post('/admin/budget/annual-budgets', payload)
    return res.data
  },
  async getAnnualBudget(id: number | string) {
    const res = await laravelClient.get(`/admin/budget/annual-budgets/${id}`)
    return res.data.data
  },
  async updateAnnualBudget(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/budget/annual-budgets/${id}`, payload)
    return res.data
  },
  async deleteAnnualBudget(id: number | string) {
    const res = await laravelClient.delete(`/admin/budget/annual-budgets/${id}`)
    return res.data
  },

  // 6. Requests (Pengajuan Kegiatan)
  async getRequests(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/requests', { params })
    return extractItems(res.data.data)
  },
  async createRequest(payload: any) {
    const res = await laravelClient.post('/admin/budget/requests', payload)
    return res.data
  },
  async getRequest(id: number | string) {
    const res = await laravelClient.get(`/admin/budget/requests/${id}`)
    return res.data.data
  },
  async updateRequest(id: number | string, payload: any) {
    const res = await laravelClient.put(`/admin/budget/requests/${id}`, payload)
    return res.data
  },
  async deleteRequest(id: number | string) {
    const res = await laravelClient.delete(`/admin/budget/requests/${id}`)
    return res.data
  },
  async updateRequestStatus(id: number | string, status: string, approved_amount?: number, notes?: string) {
    const res = await laravelClient.post(`/admin/budget/requests/${id}/status`, { status, approved_amount, notes })
    return res.data
  },
  async approveRequest(id: number | string, data: { approved_amount?: number; notes?: string }) {
    return this.updateRequestStatus(id, 'Disetujui', data.approved_amount, data.notes)
  },
  async rejectRequest(id: number | string, data: { notes?: string }) {
    return this.updateRequestStatus(id, 'Ditolak', undefined, data.notes)
  },

  // 7. Invoices
  async getOutstandingInvoices(params: { year?: number } = {}) {
    const res = await laravelClient.get('/admin/budget/invoices/outstanding', { params })
    return extractItems(res.data.data)
  },
  async getInvoices(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/invoices', { params })
    return extractItems(res.data.data)
  },
  async createInvoice(formData: FormData) {
    const res = await laravelClient.post('/admin/budget/invoices', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },
  async getInvoice(id: number | string) {
    const res = await laravelClient.get(`/admin/budget/invoices/${id}`)
    return res.data.data
  },
  async updateInvoice(id: number | string, formData: FormData) {
    const res = await laravelClient.post(`/admin/budget/invoices/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data', 'X-HTTP-Method-Override': 'PUT' }
    })
    return res.data
  },
  async deleteInvoice(id: number | string) {
    const res = await laravelClient.delete(`/admin/budget/invoices/${id}`)
    return res.data
  },

  async importInvoices(rows: any[]) {
    const res = await laravelClient.post('/admin/budget/invoices/import', { rows })
    return res.data
  },

  // 8. Payments
  async getPayments(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/payments', { params })
    return extractItems(res.data.data)
  },
  async createPayment(formData: FormData) {
    const res = await laravelClient.post('/admin/budget/payments', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },
  async getPayment(id: number | string) {
    const res = await laravelClient.get(`/admin/budget/payments/${id}`)
    return res.data.data
  },
  async updatePayment(id: number | string, formData: FormData) {
    const res = await laravelClient.post(`/admin/budget/payments/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data', 'X-HTTP-Method-Override': 'PUT' }
    })
    return res.data
  },
  async deletePayment(id: number | string) {
    const res = await laravelClient.delete(`/admin/budget/payments/${id}`)
    return res.data
  },

  // 9. Reports
  async getReportSummary(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/reports/summary', { params })
    return res.data.data
  },

  // 10. Billboards
  async getBillboards(params: any = {}) {
    const res = await laravelClient.get('/admin/budget/billboards', { params })
    return extractItems(res.data.data)
  },
  async createBillboard(formData: FormData) {
    const res = await laravelClient.post('/admin/budget/billboards', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },
  async updateBillboard(id: number | string, formData: FormData) {
    const res = await laravelClient.post(`/admin/budget/billboards/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data', 'X-HTTP-Method-Override': 'PUT' }
    })
    return res.data
  },
  async updateBillboardStatus(id: number | string, renewal_status: string) {
    const res = await laravelClient.patch(`/admin/budget/billboards/${id}/status`, { renewal_status })
    return res.data
  },
  async deleteBillboard(id: number | string) {
    const res = await laravelClient.delete(`/admin/budget/billboards/${id}`)
    return res.data
  }
}
