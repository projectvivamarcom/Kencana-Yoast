<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ChevronDown,
  ChevronRight
} from 'lucide-vue-next'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import ProgressBar from 'primevue/progressbar'
import Chart from 'primevue/chart'
import Dialog from 'primevue/dialog'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Message from 'primevue/message'
import PageHeader from '../../components/common/PageHeader.vue'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetDashboardData, BudgetProgramDetail } from '../../types/budget'
import { useAuthStore } from '../../stores/authStore'
import ExcelJS from 'exceljs'
import { useTheme } from '../../composables/useTheme'

const router = useRouter()
const authStore = useAuthStore()
const { isDark } = useTheme()

const loading = ref(true)
const selectedYear = ref<number>(new Date().getFullYear())
const selectedBasis = ref<'invoice' | 'payment'>('invoice')
const selectedCategory = ref<string>('')
const searchQuery = ref<string>('')

// Year options: current - 2 to current + 3
const currentYear = new Date().getFullYear()
const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2]

const dashboardData = ref<BudgetDashboardData | null>(null)
const expandedCategories = ref<Record<string, boolean>>({})
const expandedSubcategories = ref<Record<string, boolean>>({})

// Program Detail Modal (Publik - hanya agregat & kegiatan tanpa rekening/faktur/dokumen)
const showProgramDetailModal = ref(false)
const programDetailLoading = ref(false)
const programDetailError = ref('')
const programDetailData = ref<BudgetProgramDetail | null>(null)

async function openProgramDetail(programId: string) {
  showProgramDetailModal.value = true
  programDetailLoading.value = true
  programDetailError.value = ''
  programDetailData.value = null
  try {
    programDetailData.value = await budgetApi.getProgramDetail(programId, selectedYear.value)
  } catch (err: any) {
    programDetailError.value = err?.response?.data?.message || 'Gagal memuat detail program'
  } finally {
    programDetailLoading.value = false
  }
}

const programDetailTotals = computed(() => {
  if (!programDetailData.value) return { budget: 0, approved: 0, payable: 0, paid: 0, remaining: 0 }
  const budget = programDetailData.value.plan.reduce((s, v) => s + (Number(v) || 0), 0)
  const approved = programDetailData.value.items.reduce((s, it) => s + (Number(it.disetujui) || 0), 0)
  const payable = programDetailData.value.items.reduce((s, it) => s + (Number(it.terbayar) || 0), 0)
  const paid = programDetailData.value.items.reduce((s, it) => s + (Number(it.dibayar) || 0), 0)
  return { budget, approved, payable, paid, remaining: Math.max(0, payable - paid) }
})

const programDetailQuarters = computed(() => {
  if (!programDetailData.value) return []
  return [0, 1, 2, 3].map(q => {
    let plan = 0
    for (let m = q * 3; m < q * 3 + 3; m++) plan += Number(programDetailData.value!.plan[m] || 0)
    let actual = 0
    let count = 0
    programDetailData.value!.items.forEach(it => {
      const mo = Number((it.tanggal || '').slice(5, 7))
      if (mo > q * 3 && mo <= q * 3 + 3) {
        actual += Number(it.disetujui || 0)
        count++
      }
    })
    return { label: `Q${q + 1}`, plan, actual, count }
  })
})

async function fetchDashboard() {
  loading.value = true
  try {
    const data = await budgetApi.getDashboard({
      year: selectedYear.value,
      basis: selectedBasis.value,
      category_id: selectedCategory.value || undefined
    })
    dashboardData.value = data

    // Expand all categories by default on first load
    if (data.table) {
      data.table.forEach((cat: any) => {
        expandedCategories.value[cat.category_id] = true
      })
    }
  } catch (error) {
    console.error('Gagal mengambil data dashboard budget:', error)
  } finally {
    loading.value = false
  }
}

watch([selectedYear, selectedBasis, selectedCategory], () => {
  fetchDashboard()
})

function toggleCategory(catId: string) {
  expandedCategories.value[catId] = !expandedCategories.value[catId]
}

function toggleSubcategory(subId: string) {
  expandedSubcategories.value[subId] = !expandedSubcategories.value[subId]
}

function formatCurrency(val: number | null | undefined): string {
  if (val === null || val === undefined) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

function formatCompact(val: number | null | undefined): string {
  if (!val) return 'Rp 0'
  if (Math.abs(val) >= 1_000_000_000) {
    return `Rp ${(val / 1_000_000_000).toFixed(2)} M`
  }
  if (Math.abs(val) >= 1_000_000) {
    return `Rp ${(val / 1_000_000).toFixed(1)} Jt`
  }
  return formatCurrency(val)
}

function getSerapanBadgeClass(rate: number) {
  if (rate >= 95) return 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
  if (rate >= 75) return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
  if (rate >= 50) return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
  return 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
}

const showCriticalList = ref(false)

const criticalPrograms = computed(() => {
  if (!dashboardData.value?.table) return []
  const list: Array<{
    category_id: string
    category_name: string
    subcategory_id: string
    subcategory_name: string
    program_id: string
    program_name: string
    budget_approved: number
    realization: number
    remaining: number
    absorption_rate: number
    pic: string | null
    is_overbudget: boolean
  }> = []

  dashboardData.value.table.forEach(cat => {
    cat.subcategories?.forEach(sub => {
      sub.programs?.forEach(prg => {
        const rate = Number(prg.absorption_rate) || 0
        const rem = Number(prg.remaining) || 0
        if (rate >= 90 || rem < 0) {
          list.push({
            category_id: cat.category_id,
            category_name: cat.category_name,
            subcategory_id: sub.subcategory_id,
            subcategory_name: sub.subcategory_name,
            program_id: prg.program_id,
            program_name: prg.program_name,
            budget_approved: prg.budget_approved,
            realization: prg.realization,
            remaining: rem,
            absorption_rate: rate,
            pic: prg.pic ?? null,
            is_overbudget: rem < 0
          })
        }
      })
    })
  })
  return list.sort((a, b) => b.absorption_rate - a.absorption_rate)
})

function filterByProgram(name: string) {
  searchQuery.value = name
}

// Filtered hierarchical table based on search
const filteredTable = computed(() => {
  if (!dashboardData.value?.table) return []
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return dashboardData.value.table

  return dashboardData.value.table
    .map(cat => {
      const matchCat = cat.category_name.toLowerCase().includes(query) || cat.category_id.toLowerCase().includes(query)
      const filteredSubs = cat.subcategories
        .map(sub => {
          const matchSub = sub.subcategory_name.toLowerCase().includes(query) || sub.subcategory_id.toLowerCase().includes(query)
          const filteredPrograms = sub.programs.filter(prg =>
            prg.program_name.toLowerCase().includes(query) ||
            prg.program_id.toLowerCase().includes(query) ||
            (prg.pic && prg.pic.toLowerCase().includes(query))
          )
          if (matchCat || matchSub || filteredPrograms.length > 0) {
            return {
              ...sub,
              programs: matchCat || matchSub ? sub.programs : filteredPrograms
            }
          }
          return null
        })
        .filter(Boolean) as typeof cat.subcategories

      if (matchCat || filteredSubs.length > 0) {
        return {
          ...cat,
          subcategories: filteredSubs
        }
      }
      return null
    })
    .filter(Boolean) as typeof dashboardData.value.table
})

// Max monthly value for chart scale
const maxMonthlyVal = computed(() => {
  if (!dashboardData.value?.charts) return 1
  const plans = dashboardData.value.charts.monthly_plan || []
  const actuals = dashboardData.value.charts.monthly_actual || []
  const max = Math.max(...plans, ...actuals, 1000)
  return max
})

// ── Chart Switcher State: 'category' (Kategori Divisi) vs 'subdivision' (Nama Divisi) ──
const chartView = ref<'category' | 'subdivision'>('category')
const chartViewOptions = [
  { label: 'Kategori', value: 'category' },
  { label: 'Nama Divisi', value: 'subdivision' }
]

const yearSelectOptions = yearOptions.map(y => ({ label: `Tahun Anggaran ${y}`, value: y }))
const basisSelectOptions = [
  { label: 'Dasar: Invoice (Akrual)', value: 'invoice' },
  { label: 'Dasar: Pembayaran (Kas)', value: 'payment' }
]
const categorySelectOptions = [
  { label: 'Semua Divisi Anggaran', value: '' },
  { label: 'ATL (Above The Line)', value: 'ATL' },
  { label: 'BTL (Below The Line)', value: 'BTL' },
  { label: 'OTH (Others)', value: 'OTH' }
]

function getSerapanSeverity(rate: number): 'danger' | 'warn' | 'success' | 'secondary' {
  if (rate >= 95) return 'danger'
  if (rate >= 75) return 'warn'
  if (rate >= 50) return 'success'
  return 'secondary'
}

// ── Palette Warna Corporate (Monochrome Slate + Crimson) ──
const categoryColors = computed(() =>
  isDark.value
    ? ['#ef4444', '#38bdf8', '#94a3b8', '#f59e0b', '#10b981']
    : ['#C8102E', '#1E293B', '#64748B', '#475569', '#94A3B8']
)

const subdivisionColors = computed(() =>
  isDark.value
    ? [
        '#ef4444',
        '#38bdf8',
        '#818cf8',
        '#f59e0b',
        '#10b981',
        '#cbd5e1',
        '#fb7185',
        '#a78bfa',
        '#2dd4bf',
        '#fbbf24',
        '#94a3b8',
        '#64748b'
      ]
    : [
        '#C8102E',
        '#1E293B',
        '#334155',
        '#475569',
        '#64748B',
        '#94A3B8',
        '#CBD5E1',
        '#881337',
        '#0F766E',
        '#B45309',
        '#52525B',
        '#71717A'
      ]
)

const rawSubdivisions = computed(() => {
  if (dashboardData.value?.charts?.subdivisions && dashboardData.value.charts.subdivisions.length > 0) {
    return dashboardData.value.charts.subdivisions
  }
  if (dashboardData.value?.table) {
    const list: Array<{
      subcategory_id: string
      subcategory_name: string
      category_id: string
      budget_approved: number
      realization: number
      absorption_rate: number
    }> = []
    dashboardData.value.table.forEach(cat => {
      cat.subcategories.forEach(sub => {
        list.push({
          subcategory_id: sub.subcategory_id,
          subcategory_name: sub.subcategory_name,
          category_id: cat.category_id,
          budget_approved: sub.budget_approved,
          realization: sub.realization,
          absorption_rate: sub.absorption_rate
        })
      })
    })
    return list
  }
  return []
})

const pieChartPayload = computed(() => {
  const isCategory = chartView.value === 'category'
  let labels: string[] = []
  let data: number[] = []
  let realizations: number[] = []
  let bgColors: string[] = []

  if (isCategory) {
    const cats = dashboardData.value?.charts?.categories || []
    labels = cats.map(c => `${c.category_id} - ${c.category_name}`)
    data = cats.map(c => c.budget_approved || 0)
    realizations = cats.map(c => c.realization || 0)
    bgColors = cats.map((_, i) => categoryColors.value[i % categoryColors.value.length])
  } else {
    const subs = [...rawSubdivisions.value].sort((a, b) => (b.budget_approved || 0) - (a.budget_approved || 0))
    labels = subs.map(s => `${s.subcategory_name} (${s.category_id})`)
    data = subs.map(s => s.budget_approved || 0)
    realizations = subs.map(s => s.realization || 0)
    bgColors = subs.map((_, i) => subdivisionColors.value[i % subdivisionColors.value.length])
  }

  if (data.length === 0 || data.every(v => v === 0)) {
    labels = ['Belum ada alokasi']
    data = [1]
    realizations = [0]
    bgColors = [isDark.value ? '#475569' : '#94a3b8']
  }

  return {
    realizations,
    chartData: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: bgColors,
          borderColor: isDark.value ? '#0f172a' : '#ffffff',
          borderWidth: 2,
          hoverOffset: 10
        }
      ]
    }
  }
})

const pieChartOptions = computed(() => {
  const dark = isDark.value
  return {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: 12 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: dark ? '#1e293b' : '#0f172a',
        borderColor: dark ? '#334155' : 'transparent',
        borderWidth: dark ? 1 : 0,
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => {
            const val = context.raw as number
            const total = (context.dataset.data as number[]).reduce((a, b) => a + b, 0)
            const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0'
            return ` Pagu: ${formatCompact(val)} (${pct}%)`
          },
          afterLabel: (context: any) => {
            const real = pieChartPayload.value.realizations[context.dataIndex]
            if (real !== undefined && real !== null) {
              return ` Realisasi: ${formatCompact(real)}`
            }
            return ''
          }
        }
      }
    }
  }
})

onMounted(() => {
  fetchDashboard()
})

// ════════════════════════════════════════════════════════════════
// EXPORT DASHBOARD REKAP TO EXCEL (.XLSX) DENGAN FORMAT PROFESIONAL
// ════════════════════════════════════════════════════════════════
async function exportDashboardToExcel() {
  if (!dashboardData.value) return

  const kpis = dashboardData.value.kpis
  const charts = dashboardData.value.charts
  const table = dashboardData.value.table || []

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'PT Kencana Maju Bersama'
  workbook.lastModifiedBy = 'Kencana Admin Portal'
  workbook.created = new Date()
  workbook.modified = new Date()

  // ──────────────────────────────────────────
  // SHEET 1: RINGKASAN EKSEKUTIF
  // ──────────────────────────────────────────
  const ws1 = workbook.addWorksheet('Ringkasan Eksekutif', {
    views: [{ showGridLines: true }]
  })

  // Columns Width
  ws1.columns = [
    { width: 36 }, // A: Indikator / Label
    { width: 24 }, // B: Nominal Rencana / Disetujui
    { width: 24 }, // C: Realisasi
    { width: 24 }, // D: Sisa / Varian
    { width: 22 }, // E: % Serap / Keterangan
  ]

  // Brand Header
  const titleRow1 = ws1.addRow(['PT KENCANA MAJU BERSAMA'])
  titleRow1.height = 28
  titleRow1.font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FFFFFFFF' } }
  titleRow1.alignment = { vertical: 'middle', horizontal: 'center' }
  titleRow1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE30613' } } // Kencana Crimson Red
  ws1.mergeCells('A1:E1')

  const titleRow2 = ws1.addRow(['EXECUTIVE DASHBOARD MONITORING BUDGET MARKETING'])
  titleRow2.height = 22
  titleRow2.font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }
  titleRow2.alignment = { vertical: 'middle', horizontal: 'center' }
  titleRow2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } } // Slate Navy
  ws1.mergeCells('A2:E2')

  const basisLabel = selectedBasis.value === 'invoice' ? 'Invoice (Akrual)' : 'Pembayaran (Kas)'
  const catLabel = selectedCategory.value ? `Divisi ${selectedCategory.value}` : 'Semua Divisi'
  const titleRow3 = ws1.addRow([`Tahun Anggaran: ${selectedYear.value}  |  Basis: ${basisLabel}  |  Filter: ${catLabel}  |  Waktu Unduh: ${new Date().toLocaleString('id-ID')} WIB`])
  titleRow3.height = 20
  titleRow3.font = { name: 'Segoe UI', size: 9, italic: true, color: { argb: 'FF475569' } }
  titleRow3.alignment = { vertical: 'middle', horizontal: 'center' }
  titleRow3.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } }
  ws1.mergeCells('A3:E3')

  ws1.addRow([]) // Row 4 empty

  // Helper styles
  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
  }

  const sectionFill: ExcelJS.FillPattern = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFF1F5F9' }
  }

  const tableHeaderFill: ExcelJS.FillPattern = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0F172A' }
  }

  // SECTION I: INDIKATOR UTAMA
  const sec1 = ws1.addRow(['I. INDIKATOR UTAMA (KPIS)'])
  sec1.font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FF0F172A' } }
  sec1.fill = sectionFill
  sec1.height = 24
  ws1.mergeCells(`A${sec1.number}:E${sec1.number}`)

  const th1 = ws1.addRow(['Indikator Kinerja', 'Pagu / Target (Rp)', 'Realisasi (Rp)', 'Sisa Pagu (Rp)', 'Status & Keterangan'])
  th1.height = 24
  th1.eachCell(cell => {
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = tableHeaderFill
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
  })
  th1.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' }

  // KPI Rows
  const kpiData = [
    {
      name: 'Total Pagu Anggaran Tahunan',
      plan: kpis.budget_annual || 0,
      real: kpis.realization || 0,
      rem: kpis.remaining_budget || 0,
      status: 'Pagu resmi disetujui direksi'
    },
    {
      name: 'Target Rencana Belanja (Plan)',
      plan: kpis.budget_plan || 0,
      real: kpis.realization || 0,
      rem: (kpis.budget_plan || 0) - (kpis.realization || 0),
      status: 'Alokasi perencanaan 12 bulan'
    },
    {
      name: 'Tingkat Penyerapan Anggaran (%)',
      plan: null,
      real: (kpis.absorption_rate || 0) / 100,
      rem: null,
      status: (kpis.absorption_rate || 0) >= 95 ? 'Kritis (Hampir Habis)' : ((kpis.absorption_rate || 0) >= 75 ? 'Perhatian' : 'Normal / Sehat')
    },
    {
      name: 'Outstanding Tagihan Vendor (Belum Lunas)',
      plan: null,
      real: kpis.outstanding_invoice || 0,
      rem: null,
      status: 'Invoice vendor belum terbayar'
    }
  ]

  kpiData.forEach(row => {
    const r = ws1.addRow([
      row.name,
      row.plan !== null ? row.plan : '-',
      row.name.includes('%') ? row.real : (row.real !== null ? row.real : '-'),
      row.rem !== null ? row.rem : '-',
      row.status
    ])
    r.height = 22
    r.getCell(1).font = { name: 'Segoe UI', size: 10, bold: true }
    r.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' }

    if (row.plan !== null) {
      r.getCell(2).numFmt = '"Rp "#,##0'
      r.getCell(2).alignment = { vertical: 'middle', horizontal: 'right' }
    } else {
      r.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' }
    }

    if (row.name.includes('%')) {
      r.getCell(3).numFmt = '0.00%'
      r.getCell(3).font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: (kpis.absorption_rate || 0) >= 95 ? 'FFDC2626' : 'FF059669' } }
      r.getCell(3).alignment = { vertical: 'middle', horizontal: 'right' }
    } else if (row.real !== null) {
      r.getCell(3).numFmt = '"Rp "#,##0'
      r.getCell(3).font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF059669' } }
      r.getCell(3).alignment = { vertical: 'middle', horizontal: 'right' }
    }

    if (row.rem !== null) {
      r.getCell(4).numFmt = '"Rp "#,##0'
      r.getCell(4).font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: row.rem < 0 ? 'FFDC2626' : 'FF0F172A' } }
      r.getCell(4).alignment = { vertical: 'middle', horizontal: 'right' }
    } else {
      r.getCell(4).alignment = { vertical: 'middle', horizontal: 'center' }
    }

    r.getCell(5).font = { name: 'Segoe UI', size: 9.5, italic: true }
    r.getCell(5).alignment = { vertical: 'middle', horizontal: 'center' }

    r.eachCell(c => { c.border = thinBorder })
  })

  ws1.addRow([]) // Empty

  // SECTION II: KINERJA PER KUARTAL
  const sec2 = ws1.addRow(['II. KINERJA BUDGET PER KUARTAL'])
  sec2.font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FF0F172A' } }
  sec2.fill = sectionFill
  sec2.height = 24
  ws1.mergeCells(`A${sec2.number}:E${sec2.number}`)

  const th2 = ws1.addRow(['Kuartal', 'Target Rencana (Rp)', 'Realisasi Aktual (Rp)', 'Sisa Pagu (Rp)', 'Tingkat Serapan (%)'])
  th2.height = 24
  th2.eachCell(cell => {
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = tableHeaderFill
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
  })
  th2.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' }

  if (charts?.quarters) {
    for (const [qKey, qVal] of Object.entries(charts.quarters)) {
      const qPlan = qVal.plan || 0
      const qActual = qVal.actual || 0
      const qRem = qPlan - qActual
      const qRate = qPlan > 0 ? (qActual / qPlan) : 0

      const r = ws1.addRow([qKey, qPlan, qActual, qRem, qRate])
      r.height = 21
      r.getCell(1).font = { name: 'Segoe UI', size: 10, bold: true }
      r.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }

      r.getCell(2).numFmt = '"Rp "#,##0'
      r.getCell(2).alignment = { vertical: 'middle', horizontal: 'right' }

      r.getCell(3).numFmt = '"Rp "#,##0'
      r.getCell(3).font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF059669' } }
      r.getCell(3).alignment = { vertical: 'middle', horizontal: 'right' }

      r.getCell(4).numFmt = '"Rp "#,##0'
      r.getCell(4).font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: qRem < 0 ? 'FFDC2626' : 'FF0F172A' } }
      r.getCell(4).alignment = { vertical: 'middle', horizontal: 'right' }

      r.getCell(5).numFmt = '0.0%'
      r.getCell(5).font = { name: 'Segoe UI', size: 10, bold: true }
      r.getCell(5).alignment = { vertical: 'middle', horizontal: 'center' }

      r.eachCell(c => { c.border = thinBorder })
    }
  }

  ws1.addRow([]) // Empty

  // SECTION III: TREN 12 BULAN
  const sec3 = ws1.addRow(['III. TREN RENCANA VS REALISASI 12 BULAN'])
  sec3.font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FF0F172A' } }
  sec3.fill = sectionFill
  sec3.height = 24
  ws1.mergeCells(`A${sec3.number}:E${sec3.number}`)

  const th3 = ws1.addRow(['Bulan', 'Target Rencana (Rp)', 'Realisasi Aktual (Rp)', 'Selisih / Varian (Rp)', 'Tingkat Serapan (%)'])
  th3.height = 24
  th3.eachCell(cell => {
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = tableHeaderFill
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
  })
  th3.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' }

  if (charts?.month_labels && charts.month_labels.length) {
    charts.month_labels.forEach((mLabel, idx) => {
      const mPlan = charts.monthly_plan[idx] || 0
      const mAct = charts.monthly_actual[idx] || 0
      const mDiff = mPlan - mAct
      const mRate = mPlan > 0 ? (mAct / mPlan) : 0

      const r = ws1.addRow([mLabel, mPlan, mAct, mDiff, mRate])
      r.height = 20
      r.getCell(1).font = { name: 'Segoe UI', size: 10 }
      r.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }

      r.getCell(2).numFmt = '"Rp "#,##0'
      r.getCell(2).alignment = { vertical: 'middle', horizontal: 'right' }

      r.getCell(3).numFmt = '"Rp "#,##0'
      r.getCell(3).font = { name: 'Segoe UI', size: 10, color: { argb: mAct > 0 ? 'FF059669' : 'FF64748B' } }
      r.getCell(3).alignment = { vertical: 'middle', horizontal: 'right' }

      r.getCell(4).numFmt = '"Rp "#,##0'
      r.getCell(4).alignment = { vertical: 'middle', horizontal: 'right' }

      r.getCell(5).numFmt = '0.0%'
      r.getCell(5).alignment = { vertical: 'middle', horizontal: 'center' }

      r.eachCell(c => { c.border = thinBorder })
    })
  }

  // ──────────────────────────────────────────
  // SHEET 2: RINCIAN HIRARKI ANGGARAN
  // ──────────────────────────────────────────
  const ws2 = workbook.addWorksheet('Rincian Hirarki Anggaran', {
    views: [{ showGridLines: true, state: 'frozen', ySplit: 4 }]
  })

  ws2.columns = [
    { width: 8 },  // A: No
    { width: 14 }, // B: Kode Divisi
    { width: 22 }, // C: Divisi Utama
    { width: 16 }, // D: Kode Sub Divisi
    { width: 24 }, // E: Sub Divisi
    { width: 18 }, // F: Kode Program
    { width: 42 }, // G: Nama Program Kerja
    { width: 18 }, // H: PIC
    { width: 24 }, // I: Pagu Disetujui (Rp)
    { width: 24 }, // J: Realisasi (Rp)
    { width: 24 }, // K: Sisa Budget (Rp)
    { width: 16 }, // L: Serapan (%)
    { width: 22 }, // M: Status
  ]

  // Header Banner Sheet 2
  const s2Title1 = ws2.addRow(['PT KENCANA MAJU BERSAMA - STRUKTUR HIRARKI BUDGET MARKETING'])
  s2Title1.height = 28
  s2Title1.font = { name: 'Segoe UI', size: 13, bold: true, color: { argb: 'FFFFFFFF' } }
  s2Title1.alignment = { vertical: 'middle', horizontal: 'center' }
  s2Title1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE30613' } }
  ws2.mergeCells('A1:M1')

  const s2Title2 = ws2.addRow([`Tahun Anggaran: ${selectedYear.value}  |  Basis: ${basisLabel}  |  Filter: ${catLabel}  |  Waktu Unduh: ${new Date().toLocaleString('id-ID')} WIB`])
  s2Title2.height = 20
  s2Title2.font = { name: 'Segoe UI', size: 9, italic: true, color: { argb: 'FF475569' } }
  s2Title2.alignment = { vertical: 'middle', horizontal: 'center' }
  s2Title2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } }
  ws2.mergeCells('A2:M2')

  ws2.addRow([]) // Row 3 empty

  // Table Column Headers (Row 4)
  const headers2 = [
    'No',
    'Kode Divisi',
    'Divisi Utama',
    'Kode Sub',
    'Nama Sub Divisi',
    'Kode Program',
    'Nama Program Kerja',
    'PIC',
    'Pagu Disetujui (Rp)',
    'Realisasi (Rp)',
    'Sisa Budget (Rp)',
    'Serapan (%)',
    'Status'
  ]
  const thRow2 = ws2.addRow(headers2)
  thRow2.height = 26
  thRow2.eachCell(cell => {
    cell.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = tableHeaderFill
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
    cell.border = thinBorder
  })

  let rowNumber = 1

  table.forEach(cat => {
    // ── LEVEL 1: DIVISI UTAMA ──
    const catRate = (cat.absorption_rate || 0) / 100
    const catRow = ws2.addRow([
      rowNumber++,
      cat.category_id,
      cat.category_name,
      '-',
      '-',
      '-',
      `[TOTAL] ${cat.category_name}`,
      '-',
      cat.budget_approved || 0,
      cat.realization || 0,
      cat.remaining || 0,
      catRate,
      (cat.absorption_rate || 0) >= 95 ? 'Kritis / Hampir Habis' : ((cat.absorption_rate || 0) >= 75 ? 'Perhatian' : 'Aman')
    ])
    catRow.height = 25
    catRow.eachCell((cell, colNumber) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } } // Soft Crimson accent
      cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF991B1B' } }
      cell.border = thinBorder
      if ([9, 10, 11].includes(colNumber)) {
        cell.numFmt = '"Rp "#,##0'
        cell.alignment = { vertical: 'middle', horizontal: 'right' }
      } else if (colNumber === 12) {
        cell.numFmt = '0.00%'
        cell.alignment = { vertical: 'middle', horizontal: 'right' }
      } else if ([1, 2, 4, 6, 8, 13].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' }
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'left' }
      }
    })

    if (cat.subcategories && cat.subcategories.length) {
      cat.subcategories.forEach(sub => {
        // ── LEVEL 2: SUB DIVISI ──
        const subRate = (sub.absorption_rate || 0) / 100
        const subRow = ws2.addRow([
          '',
          cat.category_id,
          cat.category_name,
          sub.subcategory_id,
          sub.subcategory_name,
          '-',
          `↳ Sub: ${sub.subcategory_name}`,
          '-',
          sub.budget_approved || 0,
          sub.realization || 0,
          sub.remaining || 0,
          subRate,
          (sub.absorption_rate || 0) >= 95 ? 'Kritis' : ((sub.absorption_rate || 0) >= 75 ? 'Perhatian' : 'Aman')
        ])
        subRow.height = 22
        subRow.eachCell((cell, colNumber) => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } } // Soft Slate
          cell.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FF1E293B' } }
          cell.border = thinBorder
          if ([9, 10, 11].includes(colNumber)) {
            cell.numFmt = '"Rp "#,##0'
            cell.alignment = { vertical: 'middle', horizontal: 'right' }
          } else if (colNumber === 12) {
            cell.numFmt = '0.00%'
            cell.alignment = { vertical: 'middle', horizontal: 'right' }
          } else if ([1, 2, 4, 6, 8, 13].includes(colNumber)) {
            cell.alignment = { vertical: 'middle', horizontal: 'center' }
          } else {
            cell.alignment = { vertical: 'middle', horizontal: 'left' }
          }
        })

        if (sub.programs && sub.programs.length) {
          sub.programs.forEach(prg => {
            // ── LEVEL 3: PROGRAM KERJA ──
            const prgRate = (prg.absorption_rate || 0) / 100
            const prgRow = ws2.addRow([
              '',
              cat.category_id,
              cat.category_name,
              sub.subcategory_id,
              sub.subcategory_name,
              prg.program_id,
              `    • ${prg.program_name}`,
              prg.pic || '-',
              prg.budget_approved || 0,
              prg.realization || 0,
              prg.remaining || 0,
              prgRate,
              (prg.absorption_rate || 0) >= 95 ? 'Kritis' : ((prg.absorption_rate || 0) >= 75 ? 'Perhatian' : 'Aman')
            ])
            prgRow.height = 20
            prgRow.eachCell((cell, colNumber) => {
              cell.font = { name: 'Segoe UI', size: 9.5, color: { argb: 'FF334155' } }
              cell.border = thinBorder
              if ([9, 10, 11].includes(colNumber)) {
                cell.numFmt = '"Rp "#,##0'
                cell.alignment = { vertical: 'middle', horizontal: 'right' }
                if (colNumber === 10 && (prg.realization || 0) > 0) {
                  cell.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FF059669' } }
                }
                if (colNumber === 11 && (prg.remaining || 0) < 0) {
                  cell.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FFDC2626' } }
                }
              } else if (colNumber === 12) {
                cell.numFmt = '0.00%'
                cell.alignment = { vertical: 'middle', horizontal: 'right' }
              } else if (colNumber === 13) {
                cell.alignment = { vertical: 'middle', horizontal: 'center' }
                cell.font = { name: 'Segoe UI', size: 9, bold: true }
                if ((prg.absorption_rate || 0) >= 95) {
                  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF2F2' } }
                  cell.font = { ...cell.font, color: { argb: 'FFDC2626' } }
                } else if ((prg.absorption_rate || 0) >= 75) {
                  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } }
                  cell.font = { ...cell.font, color: { argb: 'FFD97706' } }
                } else {
                  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } }
                  cell.font = { ...cell.font, color: { argb: 'FF059669' } }
                }
              } else if ([1, 2, 4, 6, 8].includes(colNumber)) {
                cell.alignment = { vertical: 'middle', horizontal: 'center' }
              } else {
                cell.alignment = { vertical: 'middle', horizontal: 'left' }
              }
            })
          })
        }
      })
    }
  })

  // Grand Total Row
  const totalRate = (kpis.budget_annual || 0) > 0 ? ((kpis.realization || 0) / (kpis.budget_annual || 0)) : 0
  const grandRow = ws2.addRow([
    '',
    '',
    '',
    '',
    '',
    '',
    'TOTAL KESELURUHAN BUDGET MARKETING',
    '',
    kpis.budget_annual || 0,
    kpis.realization || 0,
    kpis.remaining_budget || 0,
    totalRate,
    (kpis.absorption_rate || 0) >= 95 ? 'Kritis' : ((kpis.absorption_rate || 0) >= 75 ? 'Perhatian' : 'Aman')
  ])
  grandRow.height = 28
  grandRow.eachCell((cell, colNumber) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.border = {
      top: { style: 'medium', color: { argb: 'FFFFFFFF' } },
      bottom: { style: 'double', color: { argb: 'FFFFFFFF' } }
    }
    if ([9, 10, 11].includes(colNumber)) {
      cell.numFmt = '"Rp "#,##0'
      cell.alignment = { vertical: 'middle', horizontal: 'right' }
    } else if (colNumber === 12) {
      cell.numFmt = '0.00%'
      cell.alignment = { vertical: 'middle', horizontal: 'right' }
    } else {
      cell.alignment = { vertical: 'middle', horizontal: 'center' }
    }
  })
  grandRow.getCell(7).alignment = { vertical: 'middle', horizontal: 'left' }

  // ══════════════════════════════════════════════════════════
  // WRITE AND DOWNLOAD IN BROWSER
  // ══════════════════════════════════════════════════════════
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  const dateTag = new Date().toISOString().slice(0, 10)
  anchor.download = `Rekap_Dashboard_Budget_Kencana_${selectedYear.value}_${selectedBasis.value}_${dateTag}.xlsx`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  window.URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="space-y-5 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Dashboard Budget Marketing"
      subtitle="Monitoring realisasi anggaran tahunan, invoice akrual, dan pembayaran kas marketing"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <template v-if="authStore.isAuthenticated">
            <Button
              label="Buat Pengajuan"
              icon="pi pi-plus"
              size="small"
              @click="router.push('/budget/requests?action=new')"
            />
            <Button
              label="Input Invoice"
              icon="pi pi-receipt"
              severity="secondary"
              outlined
              size="small"
              @click="router.push('/budget/invoices?action=new')"
            />
            <Button
              label="Catat Bayar"
              icon="pi pi-credit-card"
              severity="secondary"
              outlined
              size="small"
              @click="router.push('/budget/payments?action=new')"
            />
          </template>
          <Button
            v-else
            label="Masuk Admin"
            icon="pi pi-sign-in"
            severity="secondary"
            outlined
            size="small"
            @click="router.push('/login')"
          />
        </div>
      </template>

      <template #right>
        <Tag
          v-if="dashboardData?.kpis.budget_annual !== undefined"
          :value="`Pagu ${selectedYear}: ${formatCompact(dashboardData.kpis.budget_annual)}`"
          severity="secondary"
          class="hidden sm:inline-flex !text-[11px]"
          v-tooltip.top="formatCurrency(dashboardData.kpis.budget_annual)"
        />
        <Button
          label="Ekspor Excel"
          icon="pi pi-file-excel"
          severity="secondary"
          outlined
          size="small"
          :disabled="loading || !dashboardData"
          @click="exportDashboardToExcel"
        />
        <Button
          label="Segarkan"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          :loading="loading"
          @click="fetchDashboard"
        />
      </template>
    </PageHeader>

    <!-- 6 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Budget Tahunan</span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums" :title="formatCurrency(dashboardData?.kpis.budget_annual)">
                  {{ formatCompact(dashboardData?.kpis.budget_annual) }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-wallet text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Pagu {{ selectedYear }} &middot; {{ formatCurrency(dashboardData?.kpis.budget_annual) }}
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Realisasi ({{ selectedBasis === 'invoice' ? 'Akrual' : 'Kas' }})
                </span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums" :title="formatCurrency(dashboardData?.kpis.realization)">
                  {{ formatCompact(dashboardData?.kpis.realization) }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-check-circle text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {{ selectedBasis === 'invoice' ? 'Invoice Disetujui' : 'Kas Keluar' }} &middot; {{ formatCurrency(dashboardData?.kpis.realization) }}
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0 flex-1">
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Tingkat Serapan</span>
                <div class="flex items-center gap-2">
                  <span class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ dashboardData?.kpis.absorption_rate ?? 0 }}%
                  </span>
                  <Tag
                    :value="(dashboardData?.kpis.absorption_rate ?? 0) >= 95 ? 'Kritis' : (dashboardData?.kpis.absorption_rate ?? 0) >= 75 ? 'Perhatian' : 'Aman'"
                    :severity="getSerapanSeverity(dashboardData?.kpis.absorption_rate ?? 0)"
                    class="!text-[10px]"
                  />
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-chart-line text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800">
              <ProgressBar :value="Math.min(dashboardData?.kpis.absorption_rate ?? 0, 100)" :showValue="false" style="height: 6px" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Sisa Budget</span>
                <div
                  class="text-2xl font-semibold tabular-nums"
                  :class="(dashboardData?.kpis.remaining_budget ?? 0) < 0 ? 'text-[#C8102E] dark:text-red-400' : 'text-slate-900 dark:text-white'"
                  :title="formatCurrency(dashboardData?.kpis.remaining_budget)"
                >
                  {{ formatCompact(dashboardData?.kpis.remaining_budget) }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-chart-pie text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Dari disetujui &middot; {{ formatCurrency(dashboardData?.kpis.remaining_budget) }}
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Varian vs Rencana</span>
                <div
                  class="text-2xl font-semibold tabular-nums"
                  :class="(dashboardData?.kpis.variance_vs_plan ?? 0) > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-900 dark:text-white'"
                  :title="formatCurrency(dashboardData?.kpis.variance_vs_plan)"
                >
                  {{ (dashboardData?.kpis.variance_vs_plan ?? 0) > 0 ? '+' : '' }}{{ formatCompact(dashboardData?.kpis.variance_vs_plan) }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-sliders-h text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Realisasi - Rencana &middot; {{ formatCurrency(dashboardData?.kpis.variance_vs_plan) }}
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Outstanding Tagihan</span>
                <div class="text-2xl font-semibold text-[#C8102E] dark:text-red-400 tabular-nums" :title="formatCurrency(dashboardData?.kpis.outstanding_invoice)">
                  {{ formatCompact(dashboardData?.kpis.outstanding_invoice) }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-file-check text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Invoice belum lunas &middot; {{ formatCurrency(dashboardData?.kpis.outstanding_invoice) }}
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Filter & Search Bar -->
    <Card>
      <template #content>
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <IconField class="w-full sm:w-64">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="searchQuery"
                placeholder="Cari divisi atau program kerja..."
                size="small"
                class="w-full"
              />
            </IconField>

            <Select
              v-model="selectedYear"
              :options="yearSelectOptions"
              optionLabel="label"
              optionValue="value"
              size="small"
              class="w-full sm:w-44 text-slate-800 dark:text-slate-100"
            />
            <Select
              v-model="selectedBasis"
              :options="basisSelectOptions"
              optionLabel="label"
              optionValue="value"
              size="small"
              class="w-full sm:w-52 text-slate-800 dark:text-slate-100"
            />
            <Select
              v-model="selectedCategory"
              :options="categorySelectOptions"
              optionLabel="label"
              optionValue="value"
              size="small"
              class="w-full sm:w-48 text-slate-800 dark:text-slate-100"
            />
          </div>

          <Tag
            :value="`Basis: ${selectedBasis === 'invoice' ? 'Akrual (Invoice)' : 'Kas (Pembayaran)'}`"
            severity="secondary"
            class="!text-[11px] shrink-0 self-start lg:self-auto"
          />
        </div>
      </template>
    </Card>

    <!-- Critical Programs Alert -->
    <Message v-if="criticalPrograms.length > 0" severity="error">
      <div class="w-full space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="font-semibold text-xs">
              Peringatan Anggaran: {{ criticalPrograms.length }} Program Kerja Kritis (&ge; 90% atau Overbudget)
            </div>
            <div class="text-[11px] opacity-85 mt-0.5">
              Terdapat program kerja dengan tingkat serapan tinggi atau mengalami defisit sisa anggaran.
            </div>
          </div>
          <Button
            :label="showCriticalList ? 'Sembunyikan Rincian' : `Lihat ${criticalPrograms.length} Program`"
            :icon="showCriticalList ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
            severity="danger"
            outlined
            size="small"
            @click="showCriticalList = !showCriticalList"
          />
        </div>

        <div v-if="showCriticalList" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          <Card v-for="prg in criticalPrograms" :key="prg.program_id">
            <template #content>
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <Tag :value="prg.program_id" severity="secondary" class="!font-mono !text-[10px]" />
                  <Tag
                    :value="prg.is_overbudget ? 'OVERBUDGET' : `${prg.absorption_rate.toFixed(1)}%`"
                    :severity="prg.is_overbudget ? 'danger' : 'warn'"
                    class="!text-[10px]"
                  />
                </div>
                <div class="text-xs font-medium text-slate-900 dark:text-white line-clamp-1" :title="prg.program_name">
                  {{ prg.program_name }}
                </div>
                <div class="text-[11px] text-slate-500 line-clamp-1 dark:text-slate-400">
                  {{ prg.category_name }} &rsaquo; {{ prg.subcategory_name }}
                </div>
                <div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span :class="prg.remaining < 0 ? 'text-red-600 font-medium' : 'text-slate-700 dark:text-slate-300 font-medium'">
                    Sisa: {{ formatCurrency(prg.remaining) }}
                  </span>
                  <Button label="Cari" icon="pi pi-search" size="small" text @click="filterByProgram(prg.program_name)" />
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>
    </Message>

    <!-- Quarters Overview -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card v-for="(qData, qKey) in dashboardData?.charts.quarters" :key="qKey" class="h-full">
        <template #content>
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-sm text-slate-900 dark:text-white">{{ qKey }}</span>
              <Tag
                :value="`${qData.plan > 0 ? Math.round((qData.actual / qData.plan) * 100) : 0}% Serap`"
                :severity="getSerapanSeverity(qData.plan > 0 ? Math.round((qData.actual / qData.plan) * 100) : 0)"
                class="!text-[10px]"
              />
            </div>
            <div class="space-y-1 text-xs">
              <div class="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Rencana:</span>
                <span class="font-medium text-slate-700 dark:text-slate-300 tabular-nums">{{ formatCompact(qData.plan) }}</span>
              </div>
              <div class="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Realisasi:</span>
                <span class="font-medium text-slate-900 dark:text-white tabular-nums">{{ formatCompact(qData.actual) }}</span>
              </div>
            </div>
            <ProgressBar
              :value="Math.min(qData.plan > 0 ? Math.round((qData.actual / qData.plan) * 100) : 0, 100)"
              :showValue="false"
              style="height: 6px"
            />
          </div>
        </template>
      </Card>
    </div>

    <!-- Visualizations Section -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Card class="lg:col-span-2 h-full">
        <template #title>
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Rencana vs Realisasi Bulanan</div>
              <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
                Perbandingan target rencana pengeluaran dengan realisasi {{ selectedBasis }}
              </div>
            </div>
            <div class="flex items-center gap-4 text-xs font-normal">
              <span class="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <span class="w-3 h-3 rounded bg-slate-300 dark:bg-slate-700 inline-block"></span>
                Rencana
              </span>
              <span class="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <span class="w-3 h-3 rounded bg-[#C8102E] inline-block"></span>
                Realisasi
              </span>
            </div>
          </div>
        </template>
        <template #content>
          <div class="h-64 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-slate-200 dark:border-slate-800">
            <div
              v-for="(label, idx) in dashboardData?.charts.month_labels"
              :key="idx"
              class="flex-1 flex flex-col items-center gap-1.5 group relative h-full justify-end"
            >
              <div class="absolute -top-12 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center bg-slate-900 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap z-20 shadow-lg pointer-events-none">
                <span class="font-semibold">{{ label }}</span>
                <span>Rencana: {{ formatCurrency(dashboardData?.charts.monthly_plan[idx]) }}</span>
                <span>Realisasi: {{ formatCurrency(dashboardData?.charts.monthly_actual[idx]) }}</span>
              </div>

              <div class="w-full flex items-end justify-center gap-1 h-48">
                <div
                  class="w-1/2 bg-slate-200 dark:bg-slate-700 rounded-t transition-all duration-300 group-hover:bg-slate-300"
                  :style="{ height: `${Math.max(((dashboardData?.charts.monthly_plan[idx] || 0) / maxMonthlyVal) * 100, 4)}%` }"
                ></div>
                <div
                  class="w-1/2 bg-[#C8102E] rounded-t transition-all duration-300 group-hover:bg-[#A80D26]"
                  :style="{ height: `${Math.max(((dashboardData?.charts.monthly_actual[idx] || 0) / maxMonthlyVal) * 100, (dashboardData?.charts.monthly_actual[idx] || 0) > 0 ? 6 : 0)}%` }"
                ></div>
              </div>

              <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400">{{ label }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #title>
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <div>
                <div class="text-sm font-semibold text-slate-900 dark:text-white">
                  {{ chartView === 'category' ? 'Chart Kategori Divisi' : 'Chart Nama Divisi' }}
                </div>
                <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
                  {{ chartView === 'category' ? 'Alokasi pagu per kategori' : 'Porsi pagu per sub-divisi' }}
                </div>
              </div>
              <SelectButton
                v-model="chartView"
                :options="chartViewOptions"
                optionLabel="label"
                optionValue="value"
                :allowEmpty="false"
                size="small"
              />
            </div>
          </div>
        </template>
        <template #content>
          <div class="flex flex-col justify-between h-full">
            <div class="h-64 sm:h-72 relative flex items-center justify-center">
              <Chart type="pie" :data="pieChartPayload.chartData" :options="pieChartOptions" />
            </div>

            <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span class="text-slate-400">
                {{ chartView === 'category' ? `${dashboardData?.charts.categories?.length || 0} Kategori` : `${rawSubdivisions.length} Divisi` }}
              </span>
              <Button
                label="Kelola Budget Tahunan"
                icon="pi pi-arrow-right"
                iconPos="right"
                size="small"
                text
                @click="router.push('/budget/annual')"
              />
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Hierarchical Table -->
    <Card>
      <template #title>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="text-sm font-semibold text-slate-900 dark:text-white">Rincian Hirarki Budget Marketing</div>
            <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
              Klik baris Divisi atau Sub Divisi untuk melihat program kerja di bawahnya
            </div>
          </div>
          <Button
            label="Export Excel"
            icon="pi pi-file-excel"
            severity="secondary"
            outlined
            size="small"
            :disabled="loading || !dashboardData"
            @click="exportDashboardToExcel"
          />
        </div>
      </template>

      <template #content>
        <div class="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th class="py-2.5 px-4 font-medium">Struktur / Nama Program</th>
                <th class="py-2.5 px-4 font-medium">PIC</th>
                <th class="py-2.5 px-4 text-right font-medium">Budget Disetujui</th>
                <th class="py-2.5 px-4 text-right font-medium">Realisasi ({{ selectedBasis }})</th>
                <th class="py-2.5 px-4 text-right font-medium">Sisa Budget</th>
                <th class="py-2.5 px-4 text-center font-medium">Serapan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <template v-for="cat in filteredTable" :key="cat.category_id">
                <tr
                  @click="toggleCategory(cat.category_id)"
                  class="bg-slate-100/70 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer font-semibold text-slate-900 dark:text-white transition-colors"
                >
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-2">
                      <component
                        :is="expandedCategories[cat.category_id] ? ChevronDown : ChevronRight"
                        class="w-4 h-4 text-slate-400"
                      />
                      <Tag :value="cat.category_id" severity="contrast" class="!text-[10px]" />
                      <span>{{ cat.category_name }}</span>
                      <span class="text-xs font-normal text-slate-400">({{ cat.subcategories.length }} Sub)</span>
                    </div>
                  </td>
                  <td class="py-3 px-4 text-slate-400">-</td>
                  <td class="py-3 px-4 text-right tabular-nums">{{ formatCurrency(cat.budget_approved) }}</td>
                  <td class="py-3 px-4 text-right text-slate-900 dark:text-white tabular-nums">{{ formatCurrency(cat.realization) }}</td>
                  <td class="py-3 px-4 text-right tabular-nums" :class="cat.remaining < 0 ? 'text-[#C8102E]' : ''">{{ formatCurrency(cat.remaining) }}</td>
                  <td class="py-3 px-4 text-center">
                    <Tag :value="`${cat.absorption_rate}%`" :severity="getSerapanSeverity(cat.absorption_rate)" class="!text-[10px]" />
                  </td>
                </tr>

                <template v-if="expandedCategories[cat.category_id]">
                  <template v-for="sub in cat.subcategories" :key="sub.subcategory_id">
                    <tr
                      @click="toggleSubcategory(sub.subcategory_id)"
                      class="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer text-slate-800 dark:text-slate-200 font-medium transition-colors"
                    >
                      <td class="py-2.5 px-4 pl-9">
                        <div class="flex items-center gap-2">
                          <component
                            :is="expandedSubcategories[sub.subcategory_id] ? ChevronDown : ChevronRight"
                            class="w-3.5 h-3.5 text-slate-400"
                          />
                          <span class="font-mono text-slate-400">{{ sub.subcategory_id }}</span>
                          <span>{{ sub.subcategory_name }}</span>
                          <span class="font-normal text-slate-400">({{ sub.programs.length }})</span>
                        </div>
                      </td>
                      <td class="py-2.5 px-4 text-slate-400">-</td>
                      <td class="py-2.5 px-4 text-right tabular-nums">{{ formatCurrency(sub.budget_approved) }}</td>
                      <td class="py-2.5 px-4 text-right text-slate-800 dark:text-slate-200 tabular-nums">{{ formatCurrency(sub.realization) }}</td>
                      <td class="py-2.5 px-4 text-right tabular-nums" :class="sub.remaining < 0 ? 'text-[#C8102E]' : ''">{{ formatCurrency(sub.remaining) }}</td>
                      <td class="py-2.5 px-4 text-center">
                        <Tag :value="`${sub.absorption_rate}%`" :severity="getSerapanSeverity(sub.absorption_rate)" class="!text-[10px]" />
                      </td>
                    </tr>

                    <template v-if="expandedSubcategories[sub.subcategory_id]">
                      <tr
                        v-for="prg in sub.programs"
                        :key="prg.program_id"
                        class="hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400 transition-colors"
                      >
                        <td class="py-2 px-4 pl-16">
                          <div class="flex items-center gap-2">
                            <Tag :value="prg.program_id" severity="secondary" class="!font-mono !text-[10px]" />
                            <span class="text-slate-700 dark:text-slate-300 font-medium">{{ prg.program_name }}</span>
                            <Button
                              label="Detail"
                              icon="pi pi-eye"
                              size="small"
                              text
                              @click.stop="openProgramDetail(prg.program_id)"
                            />
                          </div>
                        </td>
                        <td class="py-2 px-4 font-medium">{{ prg.pic || '-' }}</td>
                        <td class="py-2 px-4 text-right tabular-nums">{{ formatCurrency(prg.budget_approved) }}</td>
                        <td class="py-2 px-4 text-right text-slate-700 dark:text-slate-300 tabular-nums">{{ formatCurrency(prg.realization) }}</td>
                        <td class="py-2 px-4 text-right tabular-nums" :class="prg.remaining < 0 ? 'text-[#C8102E] font-medium' : ''">{{ formatCurrency(prg.remaining) }}</td>
                        <td class="py-2 px-4 text-center">
                          <Tag :value="`${prg.absorption_rate}%`" :severity="getSerapanSeverity(prg.absorption_rate)" class="!text-[10px]" />
                        </td>
                      </tr>
                    </template>
                  </template>
                </template>
              </template>

              <tr v-if="!filteredTable.length">
                <td colspan="6" class="py-12 text-center text-slate-400">
                  {{ (dashboardData?.table?.length || 0) === 0 ? 'Belum ada data budget untuk tahun ' + selectedYear : 'Tidak ada data struktur budget yang sesuai kriteria pencarian.' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </Card>

    <!-- MODAL DETAIL PROGRAM (PrimeVue Dialog) -->
    <Dialog
      v-model:visible="showProgramDetailModal"
      modal
      :header="programDetailData?.name || 'Detail Program'"
      :style="{ width: '64rem', maxWidth: '95vw' }"
    >
      <div class="space-y-4">
        <div v-if="programDetailData" class="text-xs text-slate-500 dark:text-slate-400">
          {{ programDetailData.sub }}<template v-if="programDetailData.div"> &middot; {{ programDetailData.div }}</template> &middot; Tahun {{ programDetailData.year }}
        </div>

        <div v-if="programDetailLoading" class="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
          Memuat detail program...
        </div>
        <Message v-else-if="programDetailError" severity="error">
          {{ programDetailError }}
        </Message>

        <template v-else-if="programDetailData">
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <Card>
              <template #content>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Budget {{ programDetailData.year }}</div>
                <div class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">{{ formatCurrency(programDetailTotals.budget) }}</div>
              </template>
            </Card>
            <Card>
              <template #content>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Nominal Disetujui</div>
                <div class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">{{ formatCurrency(programDetailTotals.approved) }}</div>
              </template>
            </Card>
            <Card>
              <template #content>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Nominal Terbayar</div>
                <div class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">{{ formatCurrency(programDetailTotals.payable) }}</div>
              </template>
            </Card>
            <Card>
              <template #content>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Sudah Dibayar</div>
                <div class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">{{ formatCurrency(programDetailTotals.paid) }}</div>
              </template>
            </Card>
            <Card class="col-span-2 sm:col-span-1">
              <template #content>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Sisa Tagihan</div>
                <div class="text-sm font-semibold mt-0.5 tabular-nums" :class="programDetailTotals.remaining > 0 ? 'text-[#C8102E] dark:text-red-400' : 'text-slate-900 dark:text-white'">{{ formatCurrency(programDetailTotals.remaining) }}</div>
              </template>
            </Card>
          </div>

          <div>
            <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Per Kuartal</h4>
            <DataTable :value="programDetailQuarters" size="small" stripedRows class="text-xs">
              <Column field="label" header="Kuartal" />
              <Column header="Rencana" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">{{ formatCurrency(data.plan) }}</template>
              </Column>
              <Column header="Realisasi (Disetujui)" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">{{ formatCurrency(data.actual) }}</template>
              </Column>
              <Column field="count" header="Jumlah Kegiatan" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right" />
            </DataTable>
          </div>

          <div>
            <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Kegiatan dan Pembayaran</h4>
            <DataTable :value="programDetailData.items" size="small" stripedRows class="text-xs">
              <template #empty>
                <div class="py-6 text-center text-slate-400">
                  Belum ada invoice untuk program ini di tahun {{ programDetailData.year }}.
                </div>
              </template>
              <Column header="Tanggal">
                <template #body="{ data }">{{ data.tanggal || '-' }}</template>
              </Column>
              <Column header="Kuartal">
                <template #body="{ data }">Q{{ Math.ceil(Number((data.tanggal || '').slice(5, 7) || 1) / 3) }}</template>
              </Column>
              <Column header="Kegiatan">
                <template #body="{ data }">
                  <div class="font-medium text-slate-800 dark:text-slate-200">{{ data.kegiatan }}</div>
                  <div v-if="data.benefit" class="text-[11px] text-slate-500 dark:text-slate-400">{{ data.benefit }}</div>
                  <div class="text-[11px] text-slate-400 mt-0.5">
                    Pembayaran:
                    <template v-if="data.bayar.length">
                      {{ data.bayar.map((p: any) => `${p.tanggal} ${p.jenis} ${formatCurrency(p.nilai)}`).join(' · ') }}
                    </template>
                    <template v-else>Belum ada pembayaran</template>
                  </div>
                </template>
              </Column>
              <Column header="Cabang">
                <template #body="{ data }">{{ data.cabang || '-' }}</template>
              </Column>
              <Column header="Disetujui" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">{{ formatCurrency(data.disetujui) }}</template>
              </Column>
              <Column header="Terbayar" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">{{ formatCurrency(data.terbayar) }}</template>
              </Column>
              <Column header="Dibayar" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">{{ formatCurrency(data.dibayar) }}</template>
              </Column>
              <Column header="Sisa" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">{{ formatCurrency(Math.max(0, data.terbayar - data.dibayar)) }}</template>
              </Column>
              <Column header="Status">
                <template #body="{ data }">
                  <Tag
                    :value="data.status === 'Paid' ? 'Lunas' : data.status === 'Partially Paid' ? 'Dibayar sebagian' : 'Belum dibayar'"
                    :severity="data.status === 'Paid' ? 'success' : data.status === 'Partially Paid' ? 'warn' : 'danger'"
                    class="!text-[10px]"
                  />
                </template>
              </Column>
            </DataTable>
          </div>

          <div class="text-[11px] text-slate-400">
            Data rekening, faktur, dan dokumen hanya tersedia untuk admin.
          </div>
        </template>
      </div>
      <template #footer>
        <Button label="Tutup" severity="secondary" outlined size="small" @click="showProgramDetailModal = false" />
      </template>
    </Dialog>
  </div>
</template>
