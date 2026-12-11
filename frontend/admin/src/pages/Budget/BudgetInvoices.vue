<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  Receipt,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Calendar,
  Filter,
  Eye,
  CreditCard,
  X,
  FileText,
  UploadCloud,
  ExternalLink,
  Clock,
  ArrowRight,
  FileSpreadsheet,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Wallet
} from 'lucide-vue-next'
import PageHeader from '../../components/common/PageHeader.vue'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetInvoice, BudgetAnnualBudget, BudgetTaxRule, BudgetRequest } from '../../types/budget'
import ExcelJS from 'exceljs'

const router = useRouter()
const route = useRoute()

const currentYear = new Date().getFullYear()
const selectedYear = ref<number>(currentYear)
const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2]
const selectedStatus = ref<string>('')
const searchQuery = ref<string>('')

const loading = ref(false)
const actionLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const invoices = ref<BudgetInvoice[]>([])
const annualBudgets = ref<BudgetAnnualBudget[]>([])
const programs = ref<any[]>([])
const taxRules = ref<BudgetTaxRule[]>([])
const approvedRequests = ref<BudgetRequest[]>([])

// Create / Edit modal state
const showModal = ref(false)
const editingInvoice = ref<BudgetInvoice | null>(null)
const invoiceFile = ref<File | null>(null)

const form = ref({
  budget_id: 0,
  program_id: 0,
  request_id: null as number | null,
  tax_rule_id: null as number | null,
  vendor_name: '',
  invoice_number: '',
  invoice_date: new Date().toISOString().substring(0, 10),
  activity_end_date: '',
  due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
  initial_amount: 0,
  faktur_number: '',
  activity_name: '',
  period: '',
  branch: '',
  execution_location: '',
  benefit_notes: '',
  documentation_link: '',
  account_name: '',
  account_number: '',
  bank_name: '',
  handover_date: ''
})

// Calculated tax preview in form
const calculatedTax = computed(() => {
  const nominal = Number(form.value.initial_amount) || 0
  const rule = taxRules.value.find(r => r.id === form.value.tax_rule_id)
  if (!rule || nominal <= 0) {
    return { dpp: nominal, ppn: 0, pph: 0, bill_amount: nominal }
  }

  const isPpnIncluded = Boolean(rule.is_ppn_included)
  const dppFactor = Number(rule.dpp_factor)
  const ppnRate = Number(rule.ppn_rate)
  const pphRate = Number(rule.pph_rate)

  let base = 0
  let dpp = 0
  let ppn = 0
  let pph = 0
  let bill = 0

  if (isPpnIncluded) {
    base = nominal / (1 + (ppnRate * dppFactor))
    dpp = base * dppFactor
    ppn = dpp * ppnRate
    pph = base * pphRate
    bill = nominal - pph
  } else {
    base = nominal
    dpp = base * dppFactor
    ppn = dpp * ppnRate
    pph = base * pphRate
    bill = (dpp + ppn) - pph
  }

  return {
    base: Math.round(base),
    dpp: Math.round(dpp),
    ppn: Math.round(ppn),
    pph: Math.round(pph),
    bill_amount: Math.round(bill)
  }
})

// Auto fill form when Request ID is selected
function onRequestSelect() {
  if (!form.value.request_id) return
  const req = approvedRequests.value.find(r => r.id === form.value.request_id)
  if (req) {
    form.value.budget_id = req.budget_id
    form.value.vendor_name = req.vendor_plan || form.value.vendor_name
    form.value.activity_name = req.activity_name || form.value.activity_name
    form.value.initial_amount = req.approved_amount || req.submission_amount || form.value.initial_amount
    form.value.documentation_link = req.document_link || form.value.documentation_link
  }
}

// Detail modal state
const showDetailModal = ref(false)
const detailInvoice = ref<BudgetInvoice | null>(null)

// Delete modal state
const showDeleteModal = ref(false)
const invoiceToDelete = ref<BudgetInvoice | null>(null)

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [invRes, budRes, progRes, taxRes] = await Promise.all([
      budgetApi.getInvoices({
        year: selectedYear.value,
        status: selectedStatus.value || undefined
      }),
      budgetApi.getAnnualBudgets({ year: selectedYear.value }),
      budgetApi.getPrograms({ status: 'Aktif' }),
      budgetApi.getTaxRules({ status: 'Aktif' })
    ])
    invoices.value = invRes
    annualBudgets.value = budRes
    programs.value = progRes
    taxRules.value = taxRes
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat data invoice'
  } finally {
    loading.value = false
  }
}

watch([selectedYear, selectedStatus], () => {
  loadData()
})

onMounted(() => {
  loadData()
  if (route.query.action === 'new' || route.query.create === '1') {
    openModal()
  }
})

function formatCurrency(val: number | null | undefined): string {
  if (val === null || val === undefined) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

function isOverdue(dueDateStr: string, status: string): boolean {
  if (status === 'Paid') return false
  const due = new Date(dueDateStr).getTime()
  const today = new Date().setHours(0, 0, 0, 0)
  return due < today
}

function isNearDue(dueDateStr: string, status: string): boolean {
  if (status === 'Paid') return false
  const due = new Date(dueDateStr).getTime()
  const today = new Date().setHours(0, 0, 0, 0)
  const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24))
  return diffDays >= 0 && diffDays <= 3
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'Unpaid':
      return { text: 'Belum Dibayar', class: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300' }
    case 'Partially Paid':
      return { text: 'Dibayar Sebagian', class: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300' }
    case 'Paid':
      return { text: 'Lunas', class: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' }
    default:
      return { text: status, class: 'bg-slate-100 text-slate-700' }
  }
}

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    if (file.size > 8 * 1024 * 1024) {
      errorMessage.value = 'Ukuran file tidak boleh melebihi 8MB'
      target.value = ''
      invoiceFile.value = null
      return
    }
    invoiceFile.value = file
  }
}

function openModal(inv?: BudgetInvoice) {
  invoiceFile.value = null
  if (inv) {
    editingInvoice.value = inv
    form.value = {
      budget_id: inv.budget_id,
      program_id: inv.budget?.program_id || 0,
      request_id: inv.request_id,
      tax_rule_id: inv.tax_rule_id,
      vendor_name: inv.vendor_name,
      invoice_number: inv.invoice_number || '',
      invoice_date: inv.invoice_date,
      activity_end_date: inv.activity_end_date || '',
      due_date: inv.due_date,
      initial_amount: inv.initial_amount,
      faktur_number: inv.faktur_number || '',
      activity_name: inv.activity_name || '',
      period: inv.period || '',
      branch: inv.branch || '',
      execution_location: inv.execution_location || '',
      benefit_notes: inv.benefit_notes || '',
      documentation_link: inv.documentation_link || '',
      account_name: inv.account_name || '',
      account_number: inv.account_number || '',
      bank_name: inv.bank_name || '',
      handover_date: inv.handover_date || ''
    }
  } else {
    editingInvoice.value = null
    const firstBud = annualBudgets.value[0]?.id || 0
    const firstProg = programs.value[0]?.id || 0
    const firstTax = taxRules.value[0]?.id || null
    form.value = {
      budget_id: firstBud,
      program_id: firstProg,
      request_id: null,
      tax_rule_id: firstTax,
      vendor_name: '',
      invoice_number: '',
      invoice_date: new Date().toISOString().substring(0, 10),
      activity_end_date: '',
      due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
      initial_amount: 0,
      faktur_number: '',
      activity_name: '',
      period: '',
      branch: '',
      execution_location: '',
      benefit_notes: '',
      documentation_link: '',
      account_name: '',
      account_number: '',
      bank_name: '',
      handover_date: ''
    }
  }
  showModal.value = true
}

async function saveInvoice() {
  if (!form.value.program_id && !form.value.budget_id) {
    errorMessage.value = 'Program Budget wajib dipilih'
    return
  }
  if (!form.value.vendor_name.trim()) {
    errorMessage.value = 'Nama vendor wajib diisi'
    return
  }
  if (form.value.initial_amount <= 0) {
    errorMessage.value = 'Nominal awal invoice harus lebih besar dari 0'
    return
  }

  actionLoading.value = true
  errorMessage.value = ''
  try {
    const formData = new FormData()
    const matchedBudget = annualBudgets.value.find(b => b.program_id === form.value.program_id)
    if (matchedBudget) {
      formData.append('budget_id', String(matchedBudget.id))
    } else if (form.value.program_id) {
      formData.append('program_id', String(form.value.program_id))
      formData.append('year', String(selectedYear.value))
    } else {
      formData.append('budget_id', String(form.value.budget_id))
    }
    if (form.value.request_id) formData.append('request_id', String(form.value.request_id))
    if (form.value.tax_rule_id) formData.append('tax_rule_id', String(form.value.tax_rule_id))
    formData.append('vendor_name', form.value.vendor_name)
    if (form.value.invoice_number.trim()) formData.append('invoice_number', form.value.invoice_number.trim())
    formData.append('invoice_date', form.value.invoice_date)
    if (form.value.activity_end_date) formData.append('activity_end_date', form.value.activity_end_date)
    formData.append('due_date', form.value.due_date)
    formData.append('initial_amount', String(form.value.initial_amount))
    if (form.value.faktur_number) formData.append('faktur_number', form.value.faktur_number)
    if (form.value.activity_name) formData.append('activity_name', form.value.activity_name)
    if (form.value.period) formData.append('period', form.value.period)
    if (form.value.branch) formData.append('branch', form.value.branch)
    if (form.value.execution_location) formData.append('execution_location', form.value.execution_location)
    if (form.value.benefit_notes) formData.append('benefit_notes', form.value.benefit_notes)
    if (form.value.documentation_link) formData.append('documentation_link', form.value.documentation_link)
    if (form.value.account_name) formData.append('account_name', form.value.account_name)
    if (form.value.account_number) formData.append('account_number', form.value.account_number)
    if (form.value.bank_name) formData.append('bank_name', form.value.bank_name)
    if (form.value.handover_date) formData.append('handover_date', form.value.handover_date)

    if (invoiceFile.value) {
      formData.append('document_file', invoiceFile.value)
    }

    if (editingInvoice.value) {
      await budgetApi.updateInvoice(editingInvoice.value.id, formData)
      successMessage.value = 'Invoice vendor berhasil diperbarui'
    } else {
      await budgetApi.createInvoice(formData)
      successMessage.value = 'Invoice vendor berhasil ditambahkan'
    }
    showModal.value = false
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan invoice vendor'
  } finally {
    actionLoading.value = false
  }
}

function viewDetail(inv: BudgetInvoice) {
  detailInvoice.value = inv
  showDetailModal.value = true
}

function confirmDelete(inv: BudgetInvoice) {
  invoiceToDelete.value = inv
  showDeleteModal.value = true
}

async function executeDelete() {
  if (!invoiceToDelete.value) return
  actionLoading.value = true
  try {
    await budgetApi.deleteInvoice(invoiceToDelete.value.id)
    successMessage.value = `Invoice ${invoiceToDelete.value.invoice_id} berhasil dihapus`
    showDeleteModal.value = false
    invoiceToDelete.value = null
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menghapus invoice'
  } finally {
    actionLoading.value = false
  }
}

function goToPayments(inv: BudgetInvoice) {
  router.push({ path: '/budget/payments', query: { invoice_id: inv.id } })
}

// Filtered invoices
const filteredInvoices = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return invoices.value.filter(inv => {
    const matchSearch =
      inv.invoice_id.toLowerCase().includes(q) ||
      (inv.invoice_number && inv.invoice_number.toLowerCase().includes(q)) ||
      inv.vendor_name.toLowerCase().includes(q) ||
      (inv.activity_name && inv.activity_name.toLowerCase().includes(q)) ||
      (inv.budget?.program?.name && inv.budget.program.name.toLowerCase().includes(q))
    return matchSearch
  })
})

// Overdue & Near due statistics
const overdueInvoices = computed(() => invoices.value.filter(inv => isOverdue(inv.due_date, inv.status)))
const nearDueInvoices = computed(() => invoices.value.filter(inv => isNearDue(inv.due_date, inv.status)))
const totalOverdueAmount = computed(() => overdueInvoices.value.reduce((s, i) => s + Number(i.remaining_due ?? (i.bill_amount - i.paid_amount)), 0))

// Pagination
const currentPage = ref(1)
const pageSize = ref(10)

const totalPages = computed(() => Math.ceil(filteredInvoices.value.length / pageSize.value) || 1)

const paginatedInvoices = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredInvoices.value.slice(start, start + pageSize.value)
})

watch([searchQuery, selectedYear, selectedStatus], () => {
  currentPage.value = 1
})

function prevPage() {
  if (currentPage.value > 1) currentPage.value--
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++
}

// Export Invoices to Excel (.xlsx) using ExcelJS
async function exportInvoicesToExcel() {
  if (!filteredInvoices.value.length) return

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'PT Kencana Maju Bersama'
  workbook.created = new Date()

  const ws = workbook.addWorksheet('Invoice Vendor', {
    views: [{ showGridLines: true, state: 'frozen', ySplit: 4 }]
  })

  // Title Banner
  const titleRow = ws.addRow(['PT KENCANA MAJU BERSAMA — DAFTAR INVOICE & TAGIHAN VENDOR MARKETING'])
  titleRow.height = 30
  titleRow.font = { name: 'Segoe UI', size: 13, bold: true, color: { argb: 'FFFFFFFF' } }
  titleRow.alignment = { vertical: 'middle', horizontal: 'center' }
  titleRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE30613' } }
  ws.mergeCells('A1:N1')

  const subTitle = ws.addRow([`Tahun Anggaran: ${selectedYear.value}  |  Filter: ${selectedStatus.value || 'Semua Status'}  |  Total Data: ${filteredInvoices.value.length} Invoice  |  Unduh: ${new Date().toLocaleString('id-ID')} WIB`])
  subTitle.height = 20
  subTitle.font = { name: 'Segoe UI', size: 9, italic: true, color: { argb: 'FF475569' } }
  subTitle.alignment = { vertical: 'middle', horizontal: 'center' }
  subTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }
  ws.mergeCells('A2:N2')

  ws.addRow([]) // Row 3 empty

  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
  }

  // Headers (Row 4)
  const headers = [
    'No',
    'Invoice ID',
    'No. Invoice',
    'Tanggal',
    'Jatuh Tempo',
    'Nama Vendor',
    'Program Kerja',
    'Nama Kegiatan',
    'Nominal Awal (Rp)',
    'DPP (Rp)',
    'Tagihan Netto (Rp)',
    'Sudah Dibayar (Rp)',
    'Sisa Tagihan (Rp)',
    'Status Pembayaran'
  ]

  const thRow = ws.addRow(headers)
  thRow.height = 26
  thRow.eachCell(cell => {
    cell.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
    cell.border = thinBorder
  })

  // Data Rows
  filteredInvoices.value.forEach((inv, idx) => {
    const rem = Number(inv.remaining_due ?? (inv.bill_amount - inv.paid_amount))
    const r = ws.addRow([
      idx + 1,
      inv.invoice_id,
      inv.invoice_number,
      inv.invoice_date,
      inv.due_date,
      inv.vendor_name,
      inv.budget?.program?.name || '-',
      inv.activity_name || '-',
      Number(inv.initial_amount) || 0,
      Number(inv.dpp) || 0,
      Number(inv.bill_amount) || 0,
      Number(inv.paid_amount) || 0,
      rem,
      inv.status === 'Paid' ? 'Lunas' : (inv.status === 'Partially Paid' ? 'Dibayar Sebagian' : (isOverdue(inv.due_date, inv.status) ? 'Lewat Jatuh Tempo' : 'Belum Dibayar'))
    ])
    r.height = 22
    r.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(3).alignment = { vertical: 'middle', horizontal: 'left' }
    r.getCell(4).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(5).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(6).alignment = { vertical: 'middle', horizontal: 'left' }
    r.getCell(7).alignment = { vertical: 'middle', horizontal: 'left' }
    r.getCell(8).alignment = { vertical: 'middle', horizontal: 'left' }

    ;[9, 10, 11, 12, 13].forEach(colIdx => {
      const cell = r.getCell(colIdx)
      cell.numFmt = '"Rp "#,##0'
      cell.alignment = { vertical: 'middle', horizontal: 'right' }
    })

    if (rem > 0 && isOverdue(inv.due_date, inv.status)) {
      r.getCell(13).font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FFDC2626' } }
    }

    r.getCell(14).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(14).font = { name: 'Segoe UI', size: 9, bold: true }

    r.eachCell(c => { c.border = thinBorder })
  })

  // Total Row
  const totalRow = ws.addRow([
    '',
    '',
    'TOTAL KESELURUHAN',
    '',
    '',
    '',
    '',
    '',
    { formula: `SUM(I5:I${4 + filteredInvoices.value.length})` },
    { formula: `SUM(J5:J${4 + filteredInvoices.value.length})` },
    { formula: `SUM(K5:K${4 + filteredInvoices.value.length})` },
    { formula: `SUM(L5:L${4 + filteredInvoices.value.length})` },
    { formula: `SUM(M5:M${4 + filteredInvoices.value.length})` },
    ''
  ])
  totalRow.height = 26
  totalRow.eachCell((cell, col) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.border = { top: { style: 'medium', color: { argb: 'FFFFFFFF' } }, bottom: { style: 'double', color: { argb: 'FFFFFFFF' } } }
    if ([9, 10, 11, 12, 13].includes(col)) {
      cell.numFmt = '"Rp "#,##0'
      cell.alignment = { vertical: 'middle', horizontal: 'right' }
    } else {
      cell.alignment = { vertical: 'middle', horizontal: 'center' }
    }
  })
  totalRow.getCell(3).alignment = { vertical: 'middle', horizontal: 'left' }

  ws.columns = [
    { width: 6 },
    { width: 14 },
    { width: 18 },
    { width: 13 },
    { width: 13 },
    { width: 26 },
    { width: 28 },
    { width: 28 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 18 }
  ]

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Rekap_Invoice_Vendor_Kencana_${selectedYear.value}_${new Date().toISOString().substring(0, 10)}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)
}

// KPI Stats
const invoiceKpiStats = computed(() => {
  const total = invoices.value.length
  const totalDpp = invoices.value.reduce((sum, inv) => sum + (Number(inv.dpp) || 0), 0)
  const paidCount = invoices.value.filter(inv => inv.status === 'Paid').length
  const unpaidCount = invoices.value.filter(inv => inv.status !== 'Paid').length
  const totalOutstanding = invoices.value.reduce((sum, inv) => sum + (Number(inv.remaining_due ?? (inv.bill_amount - inv.paid_amount)) || 0), 0)
  return { total, totalDpp, paidCount, unpaidCount, totalOutstanding }
})
// Import Excel state
const showImportModal = ref(false)
const importRows = ref<any[]>([])
const importLoading = ref(false)
const importError = ref('')

function openImportModal() {
  importRows.value = []
  importError.value = ''
  showImportModal.value = true
}

async function downloadImportTemplate() {
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Template Import Invoice')
  ws.addRow([
    'Program',
    'Vendor',
    'No Invoice',
    'Tgl Mulai (YYYY-MM-DD)',
    'Tgl Selesai (YYYY-MM-DD)',
    'Jatuh Tempo (YYYY-MM-DD)',
    'Nominal',
    'Nama Kegiatan',
    'Cabang',
    'Lokasi',
    'Status (Unpaid/Paid)'
  ])
  ws.addRow([
    programs.value[0]?.name || 'Nama Program di Master Data',
    'PT Contoh Vendor',
    'INV-2024-001',
    '2024-03-10',
    '2024-03-12',
    '2024-03-24',
    15000000,
    'Pameran Produk',
    'Pusat',
    'Jakarta',
    'Paid'
  ])
  const buf = await wb.xlsx.writeBuffer()
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'template_import_invoice_budget.xlsx'
  a.click()
  URL.revokeObjectURL(url)
}

async function handleImportFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  importError.value = ''
  importRows.value = []
  try {
    const buf = await file.arrayBuffer()
    const wb = new ExcelJS.Workbook()
    await wb.xlsx.load(buf)
    const ws = wb.worksheets[0]
    if (!ws) {
      importError.value = 'Sheet Excel tidak ditemukan.'
      return
    }
    const parsed: any[] = []
    ws.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return
      const prog = String(row.getCell(1).value || '').trim()
      const vendor = String(row.getCell(2).value || '').trim()
      if (!prog || !vendor) return
      const formatExcelDate = (val: any) => {
        if (!val) return ''
        if (val instanceof Date) return val.toISOString().substring(0, 10)
        return String(val).trim().substring(0, 10)
      }
      parsed.push({
        program_name: prog,
        vendor_name: vendor,
        invoice_number: String(row.getCell(3).value || '').trim() || undefined,
        invoice_date: formatExcelDate(row.getCell(4).value) || new Date().toISOString().substring(0, 10),
        activity_end_date: formatExcelDate(row.getCell(5).value) || undefined,
        due_date: formatExcelDate(row.getCell(6).value) || undefined,
        initial_amount: Number(row.getCell(7).value) || 0,
        activity_name: String(row.getCell(8).value || '').trim() || undefined,
        branch: String(row.getCell(9).value || '').trim() || undefined,
        execution_location: String(row.getCell(10).value || '').trim() || undefined,
        status: String(row.getCell(11).value || '').trim() === 'Paid' ? 'Paid' : 'Unpaid'
      })
    })
    if (!parsed.length) {
      importError.value = 'Tidak ada baris data valid yang ditemukan di file Excel.'
      return
    }
    importRows.value = parsed
  } catch (err: any) {
    importError.value = err?.message || 'Gagal membaca file Excel.'
  }
}

async function submitImport() {
  if (!importRows.value.length) return
  importLoading.value = true
  importError.value = ''
  try {
    const res = await budgetApi.importInvoices(importRows.value)
    successMessage.value = res.message || 'Import berhasil'
    showImportModal.value = false
    await loadData()
  } catch (err: any) {
    importError.value = err?.response?.data?.message || 'Gagal mengimpor data invoice'
  } finally {
    importLoading.value = false
  }
}
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Invoice Vendor Marketing"
      subtitle="Pencatatan tagihan vendor, perhitungan pajak otomatis, dan pemantauan jatuh tempo"
      :totalCount="invoiceKpiStats.total"
      totalLabel="Invoice"
    >
      <template #actions>
        <div class="flex items-center gap-2">
          <button
            @click="openImportModal()"
            class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <FileSpreadsheet class="w-4 h-4 text-emerald-600" />
            <span>Import Excel</span>
          </button>
          <button
            @click="openModal()"
            class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus class="w-4 h-4" />
            <span>Tambah</span>
          </button>
        </div>
      </template>

      <template #right>
        <button
          type="button"
          @click="exportInvoicesToExcel"
          :disabled="loading || !filteredInvoices.length"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Export Daftar Invoice ke Excel (.xlsx)"
        >
          <FileSpreadsheet class="w-3.5 h-3.5 text-emerald-600" />
          <span>Ekspor Excel</span>
        </button>

        <button
          @click="loadData"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Alert Messages -->
    <div v-if="successMessage" class="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
      <CheckCircle2 class="w-4 h-4 shrink-0" />
      <span>{{ successMessage }}</span>
    </div>
    <div v-if="errorMessage" class="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- 4 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Receipt class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Tagihan</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ invoiceKpiStats.total }} <span class="text-xs font-normal text-slate-400">Invoice</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">Tahun {{ selectedYear }}</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Nilai DPP</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 truncate">{{ formatCurrency(invoiceKpiStats.totalDpp) }}</div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">Dasar Pengenaan Pajak</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status Lunas</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ invoiceKpiStats.paidCount }} <span class="text-xs font-normal text-emerald-600 font-semibold">Lunas</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">Kas dibayarkan</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <AlertTriangle class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Outstanding</div>
          <div class="text-xl font-semibold text-rose-600 dark:text-rose-400 mt-0.5 truncate">{{ formatCurrency(invoiceKpiStats.totalOutstanding) }}</div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">{{ invoiceKpiStats.unpaidCount }} belum lunas</div>
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari invoice, vendor, kegiatan..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <!-- Year filter -->
        <select
          v-model="selectedYear"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option v-for="y in yearOptions" :key="y" :value="y">Tahun {{ y }}</option>
        </select>

        <!-- Status filter -->
        <select
          v-model="selectedStatus"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Status</option>
          <option value="Unpaid">Belum Dibayar</option>
          <option value="Partially Paid">Sebagian</option>
          <option value="Paid">Lunas</option>
        </select>
      </div>
    </div>

    <!-- Invoices Table Container -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <Receipt class="w-4 h-4" />
          </div>
          <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Invoice</h3>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <th class="py-3 px-4">ID</th>
              <th class="py-3 px-4">Invoice & Vendor</th>
              <th class="py-3 px-4">Program / Kegiatan</th>
              <th class="py-3 px-4">Jatuh Tempo</th>
              <th class="py-3 px-4 text-right">DPP</th>
              <th class="py-3 px-4 text-right">Tagihan</th>
              <th class="py-3 px-4 text-right">Sisa</th>
              <th class="py-3 px-4 text-center">Status</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="inv in paginatedInvoices"
              :key="inv.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-3 px-4 font-mono font-semibold text-xs text-red-600 dark:text-red-400">
                {{ inv.invoice_id }}
              </td>
              <td class="py-3 px-4">
                <div class="font-semibold text-slate-900 dark:text-white">{{ inv.invoice_number }}</div>
                <div class="text-xs text-slate-500 dark:text-slate-400">{{ inv.vendor_name }}</div>
              </td>
              <td class="py-3 px-4">
                <div class="text-xs font-semibold text-slate-800 dark:text-slate-200">{{ inv.budget?.program?.name }}</div>
                <div v-if="inv.activity_name" class="text-xs text-slate-400 truncate max-w-xs">{{ inv.activity_name }}</div>
              </td>
              <td class="py-3 px-4 text-xs">
                <div :class="isOverdue(inv.due_date, inv.status) ? 'text-rose-600 font-semibold' : (isNearDue(inv.due_date, inv.status) ? 'text-amber-600 font-semibold' : 'text-slate-600 dark:text-slate-400')">
                  {{ formatDate(inv.due_date) }}
                </div>
                <span v-if="isOverdue(inv.due_date, inv.status)" class="inline-block mt-0.5 px-1.5 py-0.5 rounded text-xs font-semibold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  Lewat tempo
                </span>
                <span v-else-if="isNearDue(inv.due_date, inv.status)" class="inline-block mt-0.5 px-1.5 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  H-3 Tempo
                </span>
              </td>
              <td class="py-3 px-4 text-right text-xs font-medium text-slate-700 dark:text-slate-300">
                {{ formatCurrency(inv.dpp) }}
              </td>
              <td class="py-3 px-4 text-right font-semibold text-slate-900 dark:text-white">
                {{ formatCurrency(inv.bill_amount) }}
              </td>
              <td class="py-3 px-4 text-right font-semibold" :class="(inv.remaining_due ?? 0) > 0 ? 'text-rose-600' : 'text-emerald-600'">
                {{ formatCurrency(inv.remaining_due ?? (inv.bill_amount - inv.paid_amount)) }}
              </td>
              <td class="py-3 px-4 text-center">
                <span :class="['text-xs font-semibold px-2.5 py-0.5 rounded-full', getStatusBadge(inv.status).class]">
                  {{ getStatusBadge(inv.status).text }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex items-center gap-1">
                  <!-- Quick Pay button if not fully paid -->
                  <button
                    v-if="inv.status !== 'Paid'"
                    @click="goToPayments(inv)"
                    class="p-1.5 text-emerald-600 hover:text-emerald-700 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                    title="Catat Pembayaran"
                  >
                    <CreditCard class="w-4 h-4" />
                  </button>

                  <button
                    @click="viewDetail(inv)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                    title="Detail Invoice & Pajak"
                  >
                    <Eye class="w-4 h-4" />
                  </button>

                  <button
                    @click="openModal(inv)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                    title="Edit Invoice"
                  >
                    <Edit2 class="w-4 h-4" />
                  </button>

                  <button
                    @click="confirmDelete(inv)"
                    class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Hapus Invoice"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredInvoices.length">
              <td colspan="9" class="py-8 text-center text-slate-400 text-sm">
                Tidak ada data invoice.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar -->
      <div v-if="filteredInvoices.length > 0" class="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div>
          <span class="font-semibold text-slate-800 dark:text-slate-200">{{ ((currentPage - 1) * pageSize) + 1 }}–{{ Math.min(currentPage * pageSize, filteredInvoices.length) }}</span> dari <span class="font-semibold text-slate-800 dark:text-slate-200">{{ filteredInvoices.length }}</span> invoice
        </div>

        <div class="flex items-center gap-1.5">
          <button
            @click="prevPage"
            :disabled="currentPage === 1"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 transition flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed dark:hover:bg-slate-800"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>Sebelumnya</span>
          </button>

          <span class="px-3 py-1 font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {{ currentPage }} / {{ totalPages }}
          </span>

          <button
            @click="nextPage"
            :disabled="currentPage === totalPages"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 transition flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed dark:hover:bg-slate-800"
          >
            <span>Selanjutnya</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: CREATE / EDIT INVOICE ================= -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-2xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ editingInvoice ? 'Edit Invoice' : 'Tambah Invoice' }}
          </h3>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveInvoice" class="space-y-4">
          <!-- Optional link to approved request -->
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Program *</label>
            <select
              v-model.number="form.program_id"
              required
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            >
              <option value="0" disabled>Pilih Program</option>
              <option v-for="p in programs" :key="p.id" :value="p.id">
                [{{ p.program_id }}] {{ p.name }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Vendor *</label>
              <input
                v-model="form.vendor_name"
                type="text"
                required
                placeholder="PT / CV Vendor"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Invoice (Opsional)</label>
              <input
                v-model="form.invoice_number"
                type="text"
                placeholder="INV-2026/01/..."
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tgl Pelaksanaan (Awal) *</label>
              <input
                v-model="form.invoice_date"
                type="date"
                required
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tgl Pelaksanaan (Akhir)</label>
              <input
                v-model="form.activity_end_date"
                type="date"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Jatuh Tempo *</label>
              <input
                v-model="form.due_date"
                type="date"
                required
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <!-- Tax Calculation Section -->
          <div class="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 space-y-3">
            <span class="text-xs font-semibold text-slate-900 dark:text-white block">Pajak & Tagihan</span>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nominal Awal (Rp) *</label>
                <input
                  v-model.number="form.initial_amount"
                  type="number"
                  step="100000"
                  required
                  class="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Rumus Pajak</label>
                <select
                  v-model.number="form.tax_rule_id"
                  class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
                >
                  <option :value="null">Tanpa Pajak</option>
                  <option v-for="r in taxRules" :key="r.id" :value="r.id">
                    [{{ r.rule_id }}] {{ r.name }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Real-time calculation preview -->
            <div class="grid grid-cols-4 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
              <div class="p-2 bg-white dark:bg-slate-900 rounded-lg">
                <span class="text-slate-500 block text-xs dark:text-slate-400">DPP</span>
                <span class="font-semibold text-slate-900 dark:text-white">{{ formatCurrency(calculatedTax.dpp) }}</span>
              </div>
              <div class="p-2 bg-white dark:bg-slate-900 rounded-lg">
                <span class="text-emerald-600 block text-xs">(+) PPN</span>
                <span class="font-semibold text-emerald-600">+ {{ formatCurrency(calculatedTax.ppn) }}</span>
              </div>
              <div class="p-2 bg-white dark:bg-slate-900 rounded-lg">
                <span class="text-amber-600 block text-xs">(-) PPh</span>
                <span class="font-semibold text-amber-600">- {{ formatCurrency(calculatedTax.pph) }}</span>
              </div>
              <div class="p-2 bg-red-50 dark:bg-red-950/40 rounded-lg">
                <span class="text-red-600 block text-xs font-semibold">Tagihan</span>
                <span class="font-semibold text-red-600">{{ formatCurrency(calculatedTax.bill_amount) }}</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Faktur Pajak</label>
              <input
                v-model="form.faktur_number"
                type="text"
                placeholder="010.000-24.12345678"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Kegiatan</label>
              <input
                v-model="form.activity_name"
                type="text"
                placeholder="Rincian kegiatan..."
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <!-- Rekening & Penyerahan ke Purchasing -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Rekening</label>
              <input
                v-model="form.account_name"
                type="text"
                placeholder="Atas nama rekening"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nomor Rekening</label>
              <input
                v-model="form.account_number"
                type="text"
                inputmode="numeric"
                placeholder="Angka saja"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Bank</label>
              <input
                v-model="form.bank_name"
                type="text"
                placeholder="BCA / Mandiri / ..."
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tgl Serah Purchasing</label>
              <input
                v-model="form.handover_date"
                type="date"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Link Dokumentasi</label>
              <input
                v-model="form.documentation_link"
                type="url"
                placeholder="https://drive.google.com/..."
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <!-- Document Upload -->
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">File Invoice (PDF/Gambar, maks 8MB)</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              @change="handleFileChange"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700 dark:file:bg-red-950/40 dark:file:text-red-400"
            />
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showModal = false"
              class="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="actionLoading"
              class="px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
            >
              {{ actionLoading ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: DETAIL INVOICE & TAX ================= -->
    <div v-if="showDetailModal && detailInvoice" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Detail Invoice Vendor</h3>
            <p class="text-xs text-slate-500 font-mono dark:text-slate-400">{{ detailInvoice.invoice_id }} - {{ detailInvoice.invoice_number }}</p>
          </div>
          <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-3 text-xs">
          <div class="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
            <div><span class="text-slate-500 dark:text-slate-400">Vendor:</span> <strong class="text-slate-900 dark:text-white">{{ detailInvoice.vendor_name }}</strong></div>
            <div>
              <span class="text-slate-500 dark:text-slate-400">Status: </span>
              <span :class="['px-2 py-0.5 rounded-full text-xs font-semibold', getStatusBadge(detailInvoice.status).class]">
                {{ getStatusBadge(detailInvoice.status).text }}
              </span>
            </div>
            <div><span class="text-slate-500 dark:text-slate-400">Tgl Pelaksanaan:</span> <strong class="text-slate-900 dark:text-white">{{ formatDate(detailInvoice.invoice_date) }}<template v-if="detailInvoice.activity_end_date"> s/d {{ formatDate(detailInvoice.activity_end_date) }}</template></strong></div>
            <div><span class="text-slate-500 dark:text-slate-400">Jatuh Tempo:</span> <strong :class="isOverdue(detailInvoice.due_date, detailInvoice.status) ? 'text-rose-600 font-semibold' : 'text-slate-900 dark:text-white'">{{ formatDate(detailInvoice.due_date) }}</strong></div>
          </div>

          <!-- Rincian Pajak -->
          <div class="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div class="font-semibold text-slate-900 dark:text-white text-xs mb-2">Rincian Pajak</div>
            <div class="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Nominal Awal:</span>
              <span class="font-medium text-slate-900 dark:text-white">{{ formatCurrency(detailInvoice.initial_amount) }}</span>
            </div>
            <div class="flex justify-between text-slate-600 dark:text-slate-400">
              <span>DPP:</span>
              <span class="font-semibold text-slate-900 dark:text-white">{{ formatCurrency(detailInvoice.dpp) }}</span>
            </div>
            <div class="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>(+) PPN:</span>
              <span class="font-semibold">+ {{ formatCurrency(detailInvoice.ppn) }}</span>
            </div>
            <div class="flex justify-between text-amber-600 dark:text-amber-400">
              <span>(-) PPh:</span>
              <span class="font-semibold">- {{ formatCurrency(detailInvoice.pph) }}</span>
            </div>
            <div class="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-semibold text-sm">
              <span class="text-slate-900 dark:text-white">Tagihan Bersih:</span>
              <span class="text-red-600 dark:text-red-400">{{ formatCurrency(detailInvoice.bill_amount) }}</span>
            </div>
            <div class="flex justify-between text-xs pt-1">
              <span class="text-slate-500 dark:text-slate-400">Sudah Dibayar:</span>
              <span class="font-semibold text-emerald-600">{{ formatCurrency(detailInvoice.paid_amount) }}</span>
            </div>
            <div class="flex justify-between text-xs">
              <span class="text-slate-500 dark:text-slate-400">Sisa Tagihan:</span>
              <span class="font-semibold text-rose-600">{{ formatCurrency(detailInvoice.remaining_due ?? (detailInvoice.bill_amount - detailInvoice.paid_amount)) }}</span>
            </div>
          </div>

          <div v-if="detailInvoice.document_path">
            <span class="text-slate-500 block mb-0.5 dark:text-slate-400">Dokumen:</span>
            <a :href="detailInvoice.document_path" target="_blank" class="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline">
              <FileText class="w-3.5 h-3.5" />
              <span>Buka Dokumen</span>
              <ExternalLink class="w-3 h-3" />
            </a>
          </div>
        </div>

        <div class="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            @click="showDetailModal = false"
            class="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: DELETE CONFIRMATION ================= -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 text-center space-y-4">
        <div class="w-10 h-10 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 rounded-lg flex items-center justify-center mx-auto">
          <Trash2 class="w-5 h-5" />
        </div>
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Hapus Invoice Ini?</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Invoice <strong>{{ invoiceToDelete?.invoice_id }} - {{ invoiceToDelete?.invoice_number }}</strong> akan dihapus permanen jika belum ada riwayat pembayaran.
          </p>
        </div>
        <div class="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            @click="showDeleteModal = false"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer dark:hover:bg-slate-800 dark:text-slate-300"
          >
            Batal
          </button>
          <button
            type="button"
            @click="executeDelete"
            :disabled="actionLoading"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors disabled:opacity-50 shadow-2xs cursor-pointer"
          >
            {{ actionLoading ? 'Menghapus...' : 'Ya, Hapus' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Import Excel Modal -->
    <div v-if="showImportModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Import Data Invoice dari Excel (Tahun Sebelumnya / Massal)</h3>
          <button @click="showImportModal = false" class="text-slate-400 hover:text-slate-600">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span class="text-xs text-slate-600 dark:text-slate-300">Gunakan template Excel agar format kolom sesuai.</span>
          <button
            type="button"
            @click="downloadImportTemplate"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
          >
            <FileSpreadsheet class="w-3.5 h-3.5" />
            Download Template
          </button>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih File Excel (.xlsx)</label>
          <input
            type="file"
            accept=".xlsx,.xls"
            @change="handleImportFile"
            class="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
          />
        </div>

        <div v-if="importError" class="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-xs">
          {{ importError }}
        </div>

        <div v-if="importRows.length" class="max-h-56 overflow-auto border border-slate-200 dark:border-slate-700 rounded-lg">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th class="px-2.5 py-1.5">Program</th>
                <th class="px-2.5 py-1.5">Vendor</th>
                <th class="px-2.5 py-1.5">Tgl Pelaksanaan</th>
                <th class="px-2.5 py-1.5 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="(r, i) in importRows" :key="i">
                <td class="px-2.5 py-1.5">{{ r.program_name }}</td>
                <td class="px-2.5 py-1.5">{{ r.vendor_name }}</td>
                <td class="px-2.5 py-1.5">{{ r.invoice_date }}<span v-if="r.activity_end_date"> s/d {{ r.activity_end_date }}</span></td>
                <td class="px-2.5 py-1.5 text-right">{{ formatCurrency(r.initial_amount) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            @click="showImportModal = false"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
          >
            Batal
          </button>
          <button
            type="button"
            @click="submitImport"
            :disabled="!importRows.length || importLoading"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
          >
            {{ importLoading ? 'Mengimpor...' : `Import ${importRows.length} Baris` }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>