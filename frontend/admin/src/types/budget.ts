export interface BudgetCategory {
  id: number
  category_id: string
  category_name: string
  subcategory_id: string
  subcategory_name: string
  status: 'Aktif' | 'Nonaktif'
  programs_count?: number
  created_at?: string
  updated_at?: string
}

export interface BudgetProgram {
  id: number
  program_id: string
  name: string
  subcategory_id: string
  pic: string | null
  status: 'Aktif' | 'Nonaktif'
  description: string | null
  subcategory?: BudgetCategory
  created_at?: string
  updated_at?: string
}

export interface BudgetTaxRule {
  id: number
  rule_id: string
  name: string
  is_ppn_included: boolean
  dpp_factor: number
  ppn_rate: number
  pph_rate: number
  status: 'Aktif' | 'Nonaktif'
  description: string | null
  invoices_count?: number
  created_at?: string
  updated_at?: string
}

export interface BudgetAnnualBudget {
  id: number
  budget_id: string
  year: number
  program_id: number
  budget_plan: number
  budget_approved: number
  distribution_type: 'flat' | 'manual'
  plan_m01: number
  plan_m02: number
  plan_m03: number
  plan_m04: number
  plan_m05: number
  plan_m06: number
  plan_m07: number
  plan_m08: number
  plan_m09: number
  plan_m10: number
  plan_m11: number
  plan_m12: number
  notes: string | null
  program?: BudgetProgram
  creator?: { id: number; name: string }
  created_at?: string
  updated_at?: string
}

export interface BudgetRequest {
  id: number
  request_id: string
  budget_id: number
  submission_date: string
  activity_name: string
  vendor_plan: string | null
  submission_amount: number
  approved_amount: number | null
  status: 'Draft' | 'Diajukan' | 'Disetujui' | 'Ditolak'
  approval_date: string | null
  purpose: string | null
  benefit: string | null
  target_kpi: string | null
  document_link: string | null
  notes: string | null
  budget?: BudgetAnnualBudget
  creator?: { id: number; name: string }
  approver?: { id: number; name: string }
  created_at?: string
  updated_at?: string
}

export interface BudgetInvoice {
  id: number
  invoice_id: string
  budget_id: number
  request_id: number | null
  tax_rule_id: number | null
  vendor_name: string
  invoice_number: string | null
  invoice_date: string
  activity_end_date?: string | null
  due_date: string
  initial_amount: number
  extra_cost?: number
  extra_cost_note?: string | null
  dpp: number
  ppn: number
  pph: number
  bill_amount: number
  paid_amount: number
  status: 'Unpaid' | 'Partially Paid' | 'Paid'
  document_path: string | null
  faktur_number: string | null
  activity_name: string | null
  period: string | null
  branch: string | null
  execution_location: string | null
  benefit_notes: string | null
  documentation_link: string | null
  account_name?: string | null
  account_number?: string | null
  bank_name?: string | null
  handover_date?: string | null
  quarter?: string | null
  remaining_due?: number
  outstanding_status?: string
  proof_complete?: boolean | null
  tax_proof_complete?: boolean | null
  budget?: BudgetAnnualBudget
  taxRule?: BudgetTaxRule
  request?: BudgetRequest
  payments?: BudgetPayment[]
  creator?: { id: number; name: string }
  created_at?: string
  updated_at?: string
}

export interface BudgetPayment {
  id: number
  payment_id: string
  invoice_id: number
  payment_date: string
  payment_type: 'DP' | 'Termin' | 'Pelunasan' | 'Full Payment' | 'Pembayaran'
  amount: number
  receipt_number: string | null
  proof_path: string | null
  proof_link?: string | null
  withholding_tax_number: string | null
  withholding_tax_proof_path: string | null
  withholding_tax_proof_link?: string | null
  faktur_number?: string | null
  notes: string | null
  invoice?: BudgetInvoice
  creator?: { id: number; name: string }
  created_at?: string
  updated_at?: string
}

export interface BudgetDashboardData {
  year: number
  basis: 'invoice' | 'payment'
  kpis: {
    budget_annual: number
    budget_plan: number
    realization: number
    absorption_rate: number
    remaining_budget: number
    variance_vs_plan: number
    outstanding_invoice: number
  }
  charts: {
    month_labels: string[]
    monthly_plan: number[]
    monthly_actual: number[]
    cumulative_plan: number[]
    cumulative_actual: (number | null)[]
    quarters: Record<string, { plan: number; actual: number }>
    categories: Array<{
      category_id: string
      category_name: string
      budget_approved: number
      realization: number
      remaining: number
      absorption_rate: number
    }>
    subdivisions: Array<{
      subcategory_id: string
      subcategory_name: string
      category_id: string
      budget_approved: number
      realization: number
      absorption_rate: number
    }>
  }
  table: Array<{
    category_id: string
    category_name: string
    budget_approved: number
    realization: number
    remaining: number
    absorption_rate: number
    subcategories: Array<{
      subcategory_id: string
      subcategory_name: string
      budget_approved: number
      realization: number
      remaining: number
      absorption_rate: number
      programs: Array<{
        program_id: string
        program_name: string
        pic: string | null
        budget_approved: number
        realization: number
        remaining: number
        absorption_rate: number
      }>
    }>
  }>
}

export interface BudgetProgramDetail {
  program_id: string
  name: string
  sub: string
  div: string
  year: number
  plan: number[]
  items: Array<{
    kegiatan: string
    tanggal: string
    cabang: string
    lokasi: string
    benefit: string
    disetujui: number
    terbayar: number
    status: string
    dibayar: number
    bayar: Array<{
      tanggal: string
      jenis: string
      nilai: number
    }>
  }>
}

export type BillboardRenewalStatus =
  | 'Belum diproses'
  | 'Negosiasi'
  | 'Disetujui'
  | 'Sudah diperpanjang'
  | 'Tidak diperpanjang'

export interface BudgetBillboard {
  id: number
  billboard_id: string
  name: string
  city: string
  type: string | null
  size: string | null
  vendor: string | null
  contract_no: string | null
  start_date: string
  end_date: string
  annual_value: number
  renewal_status: BillboardRenewalStatus
  program_id: number | null
  contract_file_path: string | null
  contract_link: string | null
  notes: string | null
  program?: BudgetProgram
  created_at?: string
  updated_at?: string
}
