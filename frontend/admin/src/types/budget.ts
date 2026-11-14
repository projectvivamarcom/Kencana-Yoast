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
  invoice_number: string
  invoice_date: string
  due_date: string
  initial_amount: number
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
  remaining_due?: number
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
  withholding_tax_number: string | null
  withholding_tax_proof_path: string | null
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
