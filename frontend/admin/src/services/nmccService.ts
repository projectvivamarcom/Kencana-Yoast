import { laravelClient } from './http/laravelClient'
import * as XLSX from 'xlsx'

export interface NmccDashboardData {
  year: number
  month?: number | null
  budget: {
    approved: number
    committed: number
    actual: number
    remaining: number
    utilization: number
    commitment_rate: number
    variance: number
    is_commitment_rate_warning?: boolean
    commitment_threshold?: number
    remaining_note?: string
    variance_note?: string
  }
  data_quality?: {
    evidence_completeness_pct: number
    stale_records_count: number
    freshness_threshold_days: number
    total_active_records: number
    records_with_evidence: number
    incomplete_records_count?: number
  }
  active_media: {
    ooh: number
    ooh_billboard?: number
    ooh_shop_sign?: number
    tv: number
    radio: number
    portal: number
    pnt: number
    total: number
  }
  coverage: {
    total_branches: number
    covered_branches: number
    uncovered_branches: number
    not_mapped_branches?: number
    coverage_rate: number
  }
  pnt_overview: {
    total: number
    eligible?: number
    offered?: number
    agreed?: number
    in_production: number
    installed: number
    qc_passed: number
    defect: number
  }
  spend_vs_sales?: {
    year: number
    month?: number | null
    national: {
      actual_media_rp: number
      allocated_branch_actual_rp: number
      unallocated_national_actual: number
      tonnage_ton: number
      sales_amount_rp: number
      cost_per_ton: number | null
      cost_per_ton_label: string
      media_to_sales_ratio_pct: number | null
      media_to_sales_ratio_label: string
      sales_per_rp1_media: number | null
    }
    national_unallocated_group: {
      group_name: string
      actual_media_rp: number
      note: string
    }
    branches: Array<any>
    disclaimer: string
  }
  alerts: Array<{
    type: string
    severity: 'danger' | 'warning' | 'info'
    title: string
    message: string
    link: string
  }>
  regional_distribution: Array<{
    region: string
    branch_count?: number
    ooh_count: number
    pnt_count: number
    total: number
  }>
  p1_modules?: {
    is_p1_enabled: boolean
    components: Array<{
      key: string
      label: string
      phase: string
      status: string
      description: string
    }>
  }
}

export interface NmccBranchMapping {
  branch_id: number
  code: string
  name: string
  type: string
  region: string
  province: string
  city: string
  address: string
  lat: number
  lng: number
  pic_name: string
  pic_phone: string
  coverage_areas: Array<{
    id: number
    area_name: string
    area_type: string
    kemendagri_code?: string
    overlap_count?: number
    is_primary: boolean
  }>
  gap_status: 'strong' | 'medium' | 'low' | 'no_coverage' | 'not_mapped'
  gap_label: string
  gap_badge_class: string
  media_counts: {
    ooh: number
    ooh_billboard?: number
    ooh_shop_sign?: number
    pnt: number
    tv: number
    radio: number
    portal: number
    total: number
  }
  ooh_markers: Array<any>
  shop_sign_markers?: Array<any>
  pnt_markers: Array<any>
}

export const nmccService = {
  // 1. Executive Dashboard
  async getDashboard(params?: {
    year?: number
    month?: number | null
    media_type?: string
    province?: string
    branch_id?: number
    vendor_id?: number
    campaign_id?: number
  }): Promise<NmccDashboardData> {
    const res = await laravelClient.get('/nmcc/dashboard', { params })
    return res.data.data
  },

  // 2. Area Mapping
  async getMapping(params?: {
    media_type?: string
    region?: string
    province?: string
    branch_id?: number
    year?: number
    month?: number
    status?: string
  }): Promise<{ branches: NmccBranchMapping[]; summary: any; layers?: any }> {
    const res = await laravelClient.get('/nmcc/mapping', { params })
    return res.data.data
  },

  async storeCoverageArea(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/mapping/coverage-areas', data)
    return res.data
  },

  async deleteCoverageArea(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/mapping/coverage-areas/${id}`)
    return res.data
  },

  // 3. OOH Monitoring
  async getOohList(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/ooh', { params })
    return res.data
  },

  async getOohDetail(id: number): Promise<any> {
    const res = await laravelClient.get(`/nmcc/ooh/${id}`)
    return res.data.data
  },

  async createOoh(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/ooh', data)
    return res.data
  },

  async updateOoh(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/ooh/${id}`, data)
    return res.data
  },

  async deleteOoh(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/ooh/${id}`)
    return res.data
  },

  async uploadOohDocument(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/nmcc/ooh/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  async recordOohInspection(id: number, data: any): Promise<any> {
    const res = await laravelClient.post(`/nmcc/ooh/${id}/inspection`, data)
    return res.data
  },

  // 4. TV Monitoring
  async getTvList(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/tv', { params })
    return res.data
  },

  async getTvDetail(id: number): Promise<any> {
    const res = await laravelClient.get(`/nmcc/tv/${id}`)
    return res.data.data
  },

  async createTv(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/tv', data)
    return res.data
  },

  async updateTv(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/tv/${id}`, data)
    return res.data
  },

  async deleteTv(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/tv/${id}`)
    return res.data
  },

  async uploadTvProof(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/nmcc/tv/${id}/proofs`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  // 5. Radio Monitoring
  async getRadioList(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/radio', { params })
    return res.data
  },

  async getRadioDetail(id: number): Promise<any> {
    const res = await laravelClient.get(`/nmcc/radio/${id}`)
    return res.data.data
  },

  async createRadio(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/radio', data)
    return res.data
  },

  async updateRadio(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/radio/${id}`, data)
    return res.data
  },

  async deleteRadio(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/radio/${id}`)
    return res.data
  },

  async uploadRadioProof(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/nmcc/radio/${id}/proofs`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  // 6. Portal Online
  async getPortalList(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/portal', { params })
    return res.data
  },

  async getPortalDetail(id: number): Promise<any> {
    const res = await laravelClient.get(`/nmcc/portal/${id}`)
    return res.data.data
  },

  async createPortal(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/portal', data)
    return res.data
  },

  async updatePortal(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/portal/${id}`, data)
    return res.data
  },

  async deletePortal(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/portal/${id}`)
    return res.data
  },

  async uploadPortalProof(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/nmcc/portal/${id}/proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  // 7. PNT (Papan Nama Toko)
  async getPntList(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/pnt', { params })
    return res.data
  },

  async getPntDetail(id: number): Promise<any> {
    const res = await laravelClient.get(`/nmcc/pnt/${id}`)
    return res.data.data
  },

  async createPnt(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/pnt', data)
    return res.data
  },

  async updatePnt(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/pnt/${id}`, data)
    return res.data
  },

  async deletePnt(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/pnt/${id}`)
    return res.data
  },

  async approvePnt(id: number, data: { action: string; to_status: string; notes?: string }): Promise<any> {
    const res = await laravelClient.post(`/nmcc/pnt/${id}/approve`, data)
    return res.data
  },

  async uploadPntDocument(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/nmcc/pnt/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  async exportDigitalStores(): Promise<any> {
    const res = await laravelClient.get('/nmcc/pnt/export-digital-stores')
    return res.data.data
  },

  // 8. Budget & Contracts
  async getBudgetOverview(params?: { year?: number; branch_id?: number; media_type?: string }): Promise<any> {
    const res = await laravelClient.get('/nmcc/budget/overview', { params })
    return res.data.data
  },

  async saveBudgetPlan(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/budget/plans', data)
    return res.data
  },

  async getPeriodLocks(params?: { year?: number }): Promise<any> {
    const res = await laravelClient.get('/nmcc/budget/period-locks', { params })
    return res.data.data
  },

  async lockPeriod(data: { year: number; month: number; notes?: string }): Promise<any> {
    const res = await laravelClient.post('/nmcc/budget/period-locks/lock', data)
    return res.data
  },

  async unlockPeriod(data: { year: number; month: number; reason: string }): Promise<any> {
    const res = await laravelClient.post('/nmcc/budget/period-locks/unlock', data)
    return res.data
  },

  async getContracts(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/contracts', { params })
    return res.data
  },

  async getContractDetail(id: number): Promise<any> {
    const res = await laravelClient.get(`/nmcc/contracts/${id}`)
    return res.data.data
  },

  async createContract(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/contracts', data)
    return res.data
  },

  async updateContract(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/contracts/${id}`, data)
    return res.data
  },

  async deleteContract(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/contracts/${id}`)
    return res.data
  },

  async uploadContractDocument(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/nmcc/contracts/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  // 9. PR Management
  async getContacts(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/pr/contacts', { params })
    return res.data
  },

  async createContact(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/pr/contacts', data)
    return res.data
  },

  async updateContact(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/pr/contacts/${id}`, data)
    return res.data
  },

  async deleteContact(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/pr/contacts/${id}`)
    return res.data
  },

  async getPitches(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/pr/pitches', { params })
    return res.data
  },

  async createPitch(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/pr/pitches', data)
    return res.data
  },

  async updatePitch(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/pr/pitches/${id}`, data)
    return res.data
  },

  async deletePitch(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/pr/pitches/${id}`)
    return res.data
  },

  // 10. Hijacking Program
  async getHijackingList(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/hijacking', { params })
    return res.data
  },

  async getHijackingDetail(id: number): Promise<any> {
    const res = await laravelClient.get(`/nmcc/hijacking/${id}`)
    return res.data.data
  },

  async createHijacking(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/hijacking', data)
    return res.data
  },

  async updateHijacking(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/hijacking/${id}`, data)
    return res.data
  },

  async deleteHijacking(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/hijacking/${id}`)
    return res.data
  },

  async updateHijackingStatus(id: number, data: { status: string; notes?: string; budget_approved?: number; approved_by_name?: string; approval_date?: string; approval_document_url?: string }): Promise<any> {
    const res = await laravelClient.post(`/nmcc/hijacking/${id}/status`, data)
    return res.data
  },

  async uploadHijackingDocument(id: number, formData: FormData): Promise<any> {
    const res = await laravelClient.post(`/nmcc/hijacking/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  // 11. KPI Targets & Evaluations
  async getKpis(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/evaluation/kpis', { params })
    return res.data.data
  },

  async createKpi(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/evaluation/kpis', data)
    return res.data
  },

  async deleteKpi(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/evaluation/kpis/${id}`)
    return res.data
  },

  async getEvaluations(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/evaluation/reviews', { params })
    return res.data.data
  },

  async createEvaluation(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/evaluation/reviews', data)
    return res.data
  },

  // 11.B. P1 Program Impact & Growth Matrix
  async getGrowthMatrix(params?: { year?: number }): Promise<any> {
    const res = await laravelClient.get('/nmcc/evaluation/growth-matrix', { params })
    return res.data.data
  },

  async storeBranchMetrics(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/evaluation/branch-metrics', data)
    return res.data
  },

  // Audit Logs
  async getAuditLogs(params?: { module?: string; page?: number; per_page?: number }): Promise<any> {
    const res = await laravelClient.get('/nmcc/audit-logs', { params })
    return res.data.data
  },

  // 12. Master Vendors & Campaigns
  async getVendors(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/master/vendors', { params })
    return res.data.data
  },

  async createVendor(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/master/vendors', data)
    return res.data
  },

  async updateVendor(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/master/vendors/${id}`, data)
    return res.data
  },

  async deleteVendor(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/master/vendors/${id}`)
    return res.data
  },

  async getCampaigns(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/master/campaigns', { params })
    return res.data.data
  },

  async createCampaign(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/master/campaigns', data)
    return res.data
  },

  async updateCampaign(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/master/campaigns/${id}`, data)
    return res.data
  },

  async deleteCampaign(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/master/campaigns/${id}`)
    return res.data
  },

  // 12B. Master Toko Tunggal, Options & Multi-Branch Cost Allocations (BRD v1.3)
  async getMasterOptions(): Promise<any> {
    const res = await laravelClient.get('/nmcc/master/options')
    return res.data.data
  },

  async getStores(params?: any): Promise<any> {
    const res = await laravelClient.get('/nmcc/master/stores', { params })
    return res.data.data
  },

  async createStore(data: any): Promise<any> {
    const res = await laravelClient.post('/nmcc/master/stores', data)
    return res.data
  },

  async updateStore(id: number, data: any): Promise<any> {
    const res = await laravelClient.put(`/nmcc/master/stores/${id}`, data)
    return res.data
  },

  async deleteStore(id: number): Promise<any> {
    const res = await laravelClient.delete(`/nmcc/master/stores/${id}`)
    return res.data
  },

  async getAllocations(params?: { media_type?: string; media_record_id?: number }): Promise<any> {
    const res = await laravelClient.get('/nmcc/allocations', { params })
    return res.data.data
  },

  async saveAllocations(data: {
    media_type: string
    media_record_id: number
    allocation_method: 'equal' | 'proportional_area' | 'manual'
    total_amount: number
    allocations: Array<{ branch_id: number; allocated_amount?: number; weight_pct?: number }>
  }): Promise<any> {
    const res = await laravelClient.post('/nmcc/allocations', data)
    return res.data
  },

  async contractWorkflow(id: number, data: { action: 'approve' | 'reject' | 'cancel' | 'terminate'; reason?: string }): Promise<any> {
    const res = await laravelClient.post(`/nmcc/contracts/${id}/workflow`, data)
    return res.data
  },

  // 12C. Sales Result (Tonase & Rp - BRD v1.3 Bagian 4.12)
  async getSalesResults(params?: { year?: number; month?: number | null; branch_id?: number; province?: string; media_type?: string }): Promise<any> {
    const res = await laravelClient.get('/nmcc/sales-results', { params })
    return res.data.data
  },

  async importSalesResults(payload: {
    file_name: string
    source_system: string
    pulled_at: string
    rows: Array<Record<string, any>>
  }): Promise<any> {
    const res = await laravelClient.post('/nmcc/sales-results/import', payload)
    return res.data
  },

  downloadSalesResultTemplate(branches: Array<{ code: string; name: string }>): void {
    const currentPeriod = new Date().toISOString().slice(0, 7)
    const sampleRows = (branches.length > 0 ? branches.slice(0, 5) : [{ code: 'SBY', name: 'Surabaya' }]).map((b) => ({
      periode: currentPeriod,
      kode_cabang: b.code,
      nama_cabang_referensi: b.name,
      tonase_ton: 0,
      nilai_penjualan_rp: 0,
      catatan: ''
    }))
    const ws = XLSX.utils.json_to_sheet(sampleRows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Template Sales Result')
    XLSX.writeFile(wb, `Template_Sales_Result_NMCC_${currentPeriod}.xlsx`)
  },

  // 12D. Document Management & Matriks Bukti Wajib (BRD v1.3 Bagian 4.9)
  async getDocuments(params?: { branch_id?: number; module?: string }): Promise<any> {
    const res = await laravelClient.get('/nmcc/documents', { params })
    return res.data.data
  },

  async uploadCentralDocument(formData: FormData): Promise<any> {
    const res = await laravelClient.post('/nmcc/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  async verifyCentralDocument(id: number, data: { decision: 'verified' | 'rejected'; notes?: string }): Promise<any> {
    const res = await laravelClient.post(`/nmcc/documents/${id}/verify`, data)
    return res.data
  },

  // 13. Reports (P0 & P1)
  async getReport(type: string, params?: any): Promise<any> {
    const res = await laravelClient.get(`/nmcc/reports/${type}`, { params })
    return res.data
  },

  exportToExcel(filename: string, sheetData: Array<Record<string, any>>): void {
    const worksheet = XLSX.utils.json_to_sheet(sheetData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan NMCC')
    XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`)
  },

  // 14. Notifications
  async getNotifications(): Promise<any> {
    const res = await laravelClient.get('/nmcc/notifications')
    return res.data.data
  },

  async markNotificationRead(id: number): Promise<any> {
    const res = await laravelClient.post(`/nmcc/notifications/${id}/read`)
    return res.data
  },

  async markAllNotificationsRead(): Promise<any> {
    const res = await laravelClient.post('/nmcc/notifications/read-all')
    return res.data
  },

  // Master branches helper (Tersinkronisasi langsung dengan Jaringan Cabang via endpoint NMCC)
  async getBranches(): Promise<any> {
    const res = await laravelClient.get('/nmcc/branches', { params: { per_page: 'all' } })
    return res.data.data || res.data
  }
}
