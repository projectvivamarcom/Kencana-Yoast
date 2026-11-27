<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import {
  Wallet,
  TrendingUp,
  Receipt,
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Layers,
  ArrowUpRight,
  BarChart3,
  Calendar,
  Filter,
  Search,
  Percent,
  CircleDollarSign,
  PieChart,
  Eye,
  FileSpreadsheet,
  FileText,
  Plus
} from 'lucide-vue-next'
import {
  Chart as ChartJS,
  PieController,
  ArcElement,
  Tooltip as ChartTooltip
} from 'chart.js'
import PageHeader from '../../components/common/PageHeader.vue'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetDashboardData, BudgetProgramDetail } from '../../types/budget'
import { useAuthStore } from '../../stores/authStore'
import ExcelJS from 'exceljs'

ChartJS.register(PieController, ArcElement, ChartTooltip)

const router = useRouter()
const authStore = useAuthStore()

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
const pieCanvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: ChartJS | null = null

// ── Palette Warna Elegan & Tenang (Modern Executive, Tidak Norak) ──
const categoryColors = [
  '#e11d48', // Kencana Crimson (ATL)
  '#38bdf8', // Soft Steel Sky (BTL)
  '#94a3b8', // Muted Slate (OTH)
  '#818cf8', // Soft Indigo
  '#34d399'  // Soft Mint
]

// 12 Warna Harmonis untuk Nama Divisi (Tonal Seimbang, Soft & Kontras Jelas)
const subdivisionColors = [
  '#e11d48', // Crimson soft
  '#38bdf8', // Sky soft
  '#818cf8', // Indigo soft
  '#34d399', // Mint soft
  '#fbbf24', // Amber soft
  '#a78bfa', // Lavender soft
  '#f472b6', // Rose soft
  '#2dd4bf', // Teal soft
  '#fb923c', // Tangerine soft
  '#94a3b8', // Slate soft
  '#60a5fa', // Blue soft
  '#c084fc'  // Purple soft
]

// Raw Subdivisions Data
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

function renderPieChart() {
  if (!pieCanvasRef.value) return

  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }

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
    bgColors = cats.map((_, i) => categoryColors[i % categoryColors.length])
  } else {
    const subs = [...rawSubdivisions.value].sort((a, b) => (b.budget_approved || 0) - (a.budget_approved || 0))
    labels = subs.map(s => `${s.subcategory_name} (${s.category_id})`)
    data = subs.map(s => s.budget_approved || 0)
    realizations = subs.map(s => s.realization || 0)
    bgColors = subs.map((_, i) => subdivisionColors[i % subdivisionColors.length])
  }

  if (data.length === 0 || data.every(v => v === 0)) {
    labels = ['Belum ada alokasi']
    data = [1]
    realizations = [0]
    bgColors = ['#94a3b8']
  }

  const isDarkMode = typeof document !== 'undefined' && document.documentElement.classList.contains('dark')

  chartInstance = new ChartJS(pieCanvasRef.value, {
    type: 'pie',
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: bgColors,
          borderColor: isDarkMode ? '#0f172a' : '#ffffff',
          borderWidth: 2,
          hoverOffset: 12,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: 16
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          enabled: true,
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#ffffff',
          titleFont: { size: 12, weight: 'bold' },
          bodyColor: '#e2e8f0',
          bodyFont: { size: 11 },
          padding: 12,
          cornerRadius: 10,
          boxPadding: 6,
          displayColors: true,
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          callbacks: {
            label: function(context) {
              const val = context.raw as number
              const total = (context.dataset.data as number[]).reduce((a, b) => a + b, 0)
              const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0'
              return ` Pagu: ${formatCompact(val)} (${pct}%)`
            },
            afterLabel: function(context) {
              const real = realizations[context.dataIndex]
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
}

watch(chartView, async () => {
  await nextTick()
  renderPieChart()
})

watch(() => dashboardData.value, async () => {
  await nextTick()
  renderPieChart()
})

onMounted(() => {
  fetchDashboard()
  nextTick(() => {
    renderPieChart()
  })
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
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
  <div class="space-y-6 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Dashboard Budget Marketing"
      subtitle="Monitoring realisasi anggaran tahunan, invoice akrual, dan pembayaran kas marketing"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <template v-if="authStore.isAuthenticated">
            <router-link
              to="/budget/requests?action=new"
              class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus class="w-4 h-4" />
              <span>Buat Pengajuan</span>
            </router-link>

            <router-link
              to="/budget/invoices?action=new"
              class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Receipt class="w-3.5 h-3.5" />
              <span>Input Invoice</span>
            </router-link>

            <router-link
              to="/budget/payments?action=new"
              class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <CreditCard class="w-3.5 h-3.5" />
              <span>Catat Bayar</span>
            </router-link>
          </template>
          <template v-else>
            <router-link
              to="/login"
              class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Masuk Admin</span>
            </router-link>
          </template>
        </div>
      </template>

      <template #right>
        <div
          v-if="dashboardData?.kpis.budget_annual !== undefined"
          class="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
          :title="formatCurrency(dashboardData.kpis.budget_annual)"
        >
          Pagu {{ selectedYear }}: {{ formatCompact(dashboardData.kpis.budget_annual) }}
        </div>
        <button
          type="button"
          @click="exportDashboardToExcel"
          :disabled="loading || !dashboardData"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Download Rekap Dashboard Budget ke File Excel (.xlsx)"
        >
          <FileSpreadsheet class="w-3.5 h-3.5 text-emerald-600" />
          <span>Ekspor Excel</span>
        </button>

        <button
          type="button"
          @click="fetchDashboard"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data dashboard"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- 6 KPI Metric Cards Grid (3 kolom di desktop agar label & nominal terbaca utuh tanpa terpotong) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <!-- 1. Budget Tahunan -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 border-t-[3px] border-t-red-500 shadow-xs flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Budget Tahunan</div>
          <div class="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums" :title="formatCurrency(dashboardData?.kpis.budget_annual)">
            {{ formatCompact(dashboardData?.kpis.budget_annual) }}
          </div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Pagu Tahun {{ selectedYear }} &middot; <span class="tabular-nums">{{ formatCurrency(dashboardData?.kpis.budget_annual) }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Wallet class="w-5 h-5" />
        </div>
      </div>

      <!-- 2. Realisasi s/d Saat Ini -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 border-t-[3px] border-t-emerald-500 shadow-xs flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Realisasi ({{ selectedBasis === 'invoice' ? 'Akrual' : 'Kas' }})
          </div>
          <div class="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums" :title="formatCurrency(dashboardData?.kpis.realization)">
            {{ formatCompact(dashboardData?.kpis.realization) }}
          </div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Dasar {{ selectedBasis === 'invoice' ? 'Invoice Disetujui' : 'Kas Keluar' }} &middot; <span class="tabular-nums">{{ formatCurrency(dashboardData?.kpis.realization) }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-5 h-5" />
        </div>
      </div>

      <!-- 3. Tingkat Serapan % -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 border-t-[3px] border-t-blue-500 shadow-xs flex items-start justify-between gap-3">
        <div class="min-w-0 flex-1">
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tingkat Serapan</div>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">{{ dashboardData?.kpis.absorption_rate ?? 0 }}%</span>
            <span
              class="text-[11px] font-bold px-2 py-0.5 rounded-full"
              :class="getSerapanBadgeClass(dashboardData?.kpis.absorption_rate ?? 0)"
            >
              {{ (dashboardData?.kpis.absorption_rate ?? 0) >= 95 ? 'Kritis' : (dashboardData?.kpis.absorption_rate ?? 0) >= 75 ? 'Perhatian' : 'Aman' }}
            </span>
          </div>
          <div class="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-2.5 overflow-hidden">
            <div
              class="h-full bg-blue-500 rounded-full transition-all duration-300"
              :style="{ width: `${Math.min(dashboardData?.kpis.absorption_rate ?? 0, 100)}%` }"
            ></div>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <TrendingUp class="w-5 h-5" />
        </div>
      </div>

      <!-- 4. Sisa Pagu Budget -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 border-t-[3px] border-t-purple-500 shadow-xs flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Sisa Budget</div>
          <div
            class="text-2xl font-extrabold mt-1 tabular-nums"
            :class="(dashboardData?.kpis.remaining_budget ?? 0) < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'"
            :title="formatCurrency(dashboardData?.kpis.remaining_budget)"
          >
            {{ formatCompact(dashboardData?.kpis.remaining_budget) }}
          </div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Dari total disetujui &middot; <span class="tabular-nums">{{ formatCurrency(dashboardData?.kpis.remaining_budget) }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <PieChart class="w-5 h-5" />
        </div>
      </div>

      <!-- 5. Selisih vs Rencana -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 border-t-[3px] border-t-amber-500 shadow-xs flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Varian vs Rencana</div>
          <div
            class="text-2xl font-extrabold mt-1 tabular-nums"
            :class="(dashboardData?.kpis.variance_vs_plan ?? 0) > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white'"
            :title="formatCurrency(dashboardData?.kpis.variance_vs_plan)"
          >
            {{ (dashboardData?.kpis.variance_vs_plan ?? 0) > 0 ? '+' : '' }}{{ formatCompact(dashboardData?.kpis.variance_vs_plan) }}
          </div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Realisasi - Rencana &middot; <span class="tabular-nums">{{ formatCurrency(dashboardData?.kpis.variance_vs_plan) }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Layers class="w-5 h-5" />
        </div>
      </div>

      <!-- 6. Outstanding Tagihan -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 border-t-[3px] border-t-rose-500 shadow-xs flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Outstanding Tagihan</div>
          <div class="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1 tabular-nums" :title="formatCurrency(dashboardData?.kpis.outstanding_invoice)">
            {{ formatCompact(dashboardData?.kpis.outstanding_invoice) }}
          </div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Invoice belum lunas &middot; <span class="tabular-nums">{{ formatCurrency(dashboardData?.kpis.outstanding_invoice) }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <Receipt class="w-5 h-5" />
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari divisi atau program kerja..."
            class="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>

        <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span class="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Basis: <strong class="text-slate-900 dark:text-white">{{ selectedBasis === 'invoice' ? 'Akrual (Invoice)' : 'Kas (Pembayaran)' }}</strong>
          </span>
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <!-- Tahun -->
        <select
          v-model="selectedYear"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option v-for="y in yearOptions" :key="y" :value="y">Tahun Anggaran {{ y }}</option>
        </select>

        <!-- Basis -->
        <select
          v-model="selectedBasis"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="invoice">Dasar Realisasi: Invoice (Akrual)</option>
          <option value="payment">Dasar Realisasi: Pembayaran (Kas)</option>
        </select>

        <!-- Kategori/Divisi -->
        <select
          v-model="selectedCategory"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Divisi Anggaran</option>
          <option value="ATL">ATL (Above The Line)</option>
          <option value="BTL">BTL (Below The Line)</option>
          <option value="OTH">OTH (Others)</option>
        </select>
      </div>
    </div>

    <!-- Alert Banner: Program Anggaran Kritis (>90% atau Overbudget) -->
    <div
      v-if="criticalPrograms.length > 0"
      class="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 p-4 shadow-2xs"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-start sm:items-center gap-3">
          <div class="p-2 rounded-lg bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 shrink-0">
            <AlertTriangle class="w-4 h-4" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-xs font-bold text-red-900 dark:text-red-200">
                Peringatan Anggaran: {{ criticalPrograms.length }} Program Kerja Kritis
              </h3>
              <span class="px-2 py-0.5 text-[10px] font-semibold uppercase rounded bg-red-600 text-white">
                Perlu Perhatian
              </span>
            </div>
            <p class="text-[11px] text-red-700/80 dark:text-red-300/80 mt-0.5">
              Terdapat program kerja dengan tingkat serapan &ge; 90% atau mengalami defisit sisa anggaran (overbudget).
            </p>
          </div>
        </div>

        <button
          type="button"
          @click="showCriticalList = !showCriticalList"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-slate-700 transition shrink-0 cursor-pointer shadow-2xs"
        >
          <span>{{ showCriticalList ? 'Sembunyikan Rincian' : 'Lihat ' + criticalPrograms.length + ' Program Kritis' }}</span>
          <ChevronDown :class="['w-3.5 h-3.5 transition-transform duration-200', { 'rotate-180': showCriticalList }]" />
        </button>
      </div>

      <!-- Collapsible Critical Programs List -->
      <div v-if="showCriticalList" class="mt-3 pt-3 border-t border-red-200/60 dark:border-red-800/50">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div
            v-for="prg in criticalPrograms"
            :key="prg.program_id"
            class="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-[10px] font-mono font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 px-1.5 py-0.5 rounded">
                  {{ prg.program_id }}
                </span>
                <span
                  :class="[
                    'text-[10px] font-semibold px-2 py-0.5 rounded',
                    prg.is_overbudget
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  ]"
                >
                  {{ prg.is_overbudget ? 'OVERBUDGET' : prg.absorption_rate.toFixed(1) + '% Terpakai' }}
                </span>
              </div>
              <h4 class="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1" :title="prg.program_name">
                {{ prg.program_name }}
              </h4>
              <p class="text-[11px] text-slate-500 line-clamp-1">
                {{ prg.category_name }} &rsaquo; {{ prg.subcategory_name }}
              </p>
            </div>

            <div class="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
              <div>
                <span class="text-slate-400">Sisa: </span>
                <span :class="['font-semibold tabular-nums', prg.remaining < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-200']">
                  {{ formatCurrency(prg.remaining) }}
                </span>
              </div>
              <button
                type="button"
                @click="filterByProgram(prg.program_name)"
                class="text-red-600 dark:text-red-400 hover:underline font-semibold flex items-center gap-0.5 cursor-pointer"
              >
                <span>Cari</span>
                <ArrowUpRight class="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- QUARTERS OVERVIEW CARDS -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="(qData, qKey) in dashboardData?.charts.quarters"
        :key="qKey"
        class="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200/80 dark:border-slate-800"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="font-bold text-sm text-slate-900 dark:text-white">{{ qKey }}</span>
          <span
            :class="[
              'text-[10px] font-medium px-2 py-0.5 rounded-full',
              getSerapanBadgeClass(qData.plan > 0 ? Math.round((qData.actual / qData.plan) * 100) : 0)
            ]"
          >
            {{ qData.plan > 0 ? Math.round((qData.actual / qData.plan) * 100) : 0 }}% Serap
          </span>
        </div>
        <div class="space-y-1 text-xs">
          <div class="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Rencana:</span>
            <span class="font-medium text-slate-700 dark:text-slate-300">{{ formatCompact(qData.plan) }}</span>
          </div>
          <div class="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Realisasi:</span>
            <span class="font-semibold text-emerald-600 dark:text-emerald-400">{{ formatCompact(qData.actual) }}</span>
          </div>
        </div>
        <div class="mt-3 w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            class="h-full bg-red-600 rounded-full"
            :style="{ width: `${Math.min(qData.plan > 0 ? (qData.actual / qData.plan) * 100 : 0, 100)}%` }"
          ></div>
        </div>
      </div>
    </div>

    <!-- CHARTS / VISUALIZATIONS SECTION -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Monthly Plan vs Realization Bar Visualization -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-sm font-bold text-slate-900 dark:text-white">Rencana vs Realisasi Bulanan</h2>
            <p class="text-[11px] text-slate-400">Perbandingan target rencana pengeluaran dengan realisasi {{ selectedBasis }}</p>
          </div>
          <div class="flex items-center gap-4 text-xs">
            <div class="flex items-center gap-1.5">
              <span class="w-3 h-3 rounded bg-slate-300 dark:bg-slate-700 inline-block"></span>
              <span class="text-slate-500 dark:text-slate-400">Rencana</span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="w-3 h-3 rounded bg-red-600 inline-block"></span>
              <span class="text-slate-500 dark:text-slate-400">Realisasi</span>
            </div>
          </div>
        </div>

        <!-- 12 Month Bars Chart Container -->
        <div class="h-64 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-slate-200 dark:border-slate-800">
          <div
            v-for="(label, idx) in dashboardData?.charts.month_labels"
            :key="idx"
            class="flex-1 flex flex-col items-center gap-1.5 group relative h-full justify-end"
          >
            <!-- Tooltip -->
            <div class="absolute -top-12 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center bg-slate-900 text-white text-[10px] py-1 px-2 rounded-lg whitespace-nowrap z-20 shadow-lg pointer-events-none">
              <span class="font-bold">{{ label }}</span>
              <span>Rencana: {{ formatCurrency(dashboardData?.charts.monthly_plan[idx]) }}</span>
              <span>Realisasi: {{ formatCurrency(dashboardData?.charts.monthly_actual[idx]) }}</span>
            </div>

            <!-- Double bar columns -->
            <div class="w-full flex items-end justify-center gap-1 h-48">
              <!-- Plan bar -->
              <div
                class="w-1/2 bg-slate-200 dark:bg-slate-700 rounded-t transition-all duration-300 group-hover:bg-slate-300"
                :style="{ height: `${Math.max(((dashboardData?.charts.monthly_plan[idx] || 0) / maxMonthlyVal) * 100, 4)}%` }"
              ></div>
              <!-- Actual bar -->
              <div
                class="w-1/2 bg-red-600 dark:bg-red-500 rounded-t transition-all duration-300 group-hover:bg-red-700"
                :style="{ height: `${Math.max(((dashboardData?.charts.monthly_actual[idx] || 0) / maxMonthlyVal) * 100, (dashboardData?.charts.monthly_actual[idx] || 0) > 0 ? 6 : 0)}%` }"
              ></div>
            </div>

            <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400">{{ label }}</span>
          </div>
        </div>
      </div>

      <!-- Switchable Chart Card (Kategori Divisi vs Nama Divisi) -->
      <div class="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between min-h-[380px]">
        <div>
          <!-- Card Header with Switcher -->
          <div class="flex items-center justify-between gap-2 mb-2">
            <div>
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">
                {{ chartView === 'category' ? 'Chart Kategori Divisi' : 'Chart Nama Divisi' }}
              </h2>
              <p class="text-[11px] text-slate-400">
                {{ chartView === 'category' ? 'Distribusi alokasi pagu per kategori' : 'Porsi pagu per nama divisi program' }}
              </p>
            </div>

            <!-- Switcher Segmented Control -->
            <div class="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 text-xs shrink-0">
              <button
                type="button"
                @click="chartView = 'category'"
                class="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer"
                :class="chartView === 'category'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'"
              >
                <PieChart class="w-3.5 h-3.5" />
                <span>Kategori</span>
              </button>
              <button
                type="button"
                @click="chartView = 'subdivision'"
                class="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer"
                :class="chartView === 'subdivision'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'"
              >
                <PieChart class="w-3.5 h-3.5" />
                <span>Nama Divisi</span>
              </button>
            </div>
          </div>

          <!-- ══════ SOLID PIE CHART BULAT PENUH (BESAR, TANPA KETERANGAN DI BAWAHNYA) ══════ -->
          <div class="flex items-center justify-center py-2 h-72 sm:h-80 relative">
            <canvas ref="pieCanvasRef" class="w-full h-full max-h-[320px]"></canvas>
          </div>
        </div>

        <!-- Footer Link (Minimal, Bersih) -->
        <div class="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span class="text-[11px] text-slate-400">
            {{ chartView === 'category' ? `${dashboardData?.charts.categories?.length || 0} Kategori Divisi` : `${rawSubdivisions.length} Nama Divisi` }}
          </span>
          <router-link
            to="/budget/annual"
            class="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400 hover:underline"
          >
            Kelola Budget Tahunan
            <ArrowUpRight class="w-3.5 h-3.5" />
          </router-link>
        </div>
      </div>
    </div>

    <!-- HIERARCHICAL TABLE -->
    <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
      <!-- Table Header & Search -->
      <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-sm font-bold text-slate-900 dark:text-white">Rincian Hirarki Budget Marketing</h2>
          <p class="text-[11px] text-slate-400">Klik baris Divisi atau Sub Divisi untuk melihat program kerja di bawahnya</p>
        </div>

        <button
          type="button"
          @click="exportDashboardToExcel"
          :disabled="loading || !dashboardData"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800 transition shadow-2xs disabled:opacity-50 cursor-pointer self-start sm:self-auto"
          title="Export Rincian Hirarki ke Excel (.xlsx)"
        >
          <FileSpreadsheet class="w-3.5 h-3.5" />
          <span>Export Excel</span>
        </button>
      </div>

      <!-- Table Content -->
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800">
              <th class="py-2.5 px-4 text-[11px] uppercase tracking-wider text-slate-400">Struktur / Nama Program</th>
              <th class="py-2.5 px-4 text-[11px] uppercase tracking-wider text-slate-400">PIC</th>
              <th class="py-2.5 px-4 text-right text-[11px] uppercase tracking-wider text-slate-400">Budget Disetujui</th>
              <th class="py-2.5 px-4 text-right text-[11px] uppercase tracking-wider text-slate-400">Realisasi ({{ selectedBasis }})</th>
              <th class="py-2.5 px-4 text-right text-[11px] uppercase tracking-wider text-slate-400">Sisa Budget</th>
              <th class="py-2.5 px-4 text-center text-[11px] uppercase tracking-wider text-slate-400">Serapan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <template v-for="cat in filteredTable" :key="cat.category_id">
              <!-- LEVEL 1: Category / Divisi Row -->
              <tr
                @click="toggleCategory(cat.category_id)"
                class="bg-slate-100/60 dark:bg-slate-800/60 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 cursor-pointer font-bold text-slate-900 dark:text-white transition-colors"
              >
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <component
                      :is="expandedCategories[cat.category_id] ? ChevronDown : ChevronRight"
                      class="w-4 h-4 text-slate-400"
                    />
                    <span class="px-2 py-0.5 text-xs rounded bg-red-600 text-white font-bold">{{ cat.category_id }}</span>
                    <span>{{ cat.category_name }}</span>
                    <span class="text-xs font-normal text-slate-400">({{ cat.subcategories.length }} Sub)</span>
                  </div>
                </td>
                <td class="py-3 px-4 text-slate-400 text-xs">-</td>
                <td class="py-3 px-4 text-right font-bold">{{ formatCurrency(cat.budget_approved) }}</td>
                <td class="py-3 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">{{ formatCurrency(cat.realization) }}</td>
                <td class="py-3 px-4 text-right font-bold" :class="cat.remaining < 0 ? 'text-rose-600' : 'text-slate-800 dark:text-slate-200'">{{ formatCurrency(cat.remaining) }}</td>
                <td class="py-3 px-4 text-center">
                  <span :class="['text-[10px] font-medium px-2 py-0.5 rounded-full', getSerapanBadgeClass(cat.absorption_rate)]">
                    {{ cat.absorption_rate }}%
                  </span>
                </td>
              </tr>

              <!-- LEVEL 2 & 3: Subcategories and Programs (shown if expanded) -->
              <template v-if="expandedCategories[cat.category_id]">
                <template v-for="sub in cat.subcategories" :key="sub.subcategory_id">
                  <!-- LEVEL 2: Subcategory Row -->
                  <tr
                    @click="toggleSubcategory(sub.subcategory_id)"
                    class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 cursor-pointer text-slate-800 dark:text-slate-200 font-semibold transition-colors"
                  >
                    <td class="py-2.5 px-4 pl-9">
                      <div class="flex items-center gap-2">
                        <component
                          :is="expandedSubcategories[sub.subcategory_id] ? ChevronDown : ChevronRight"
                          class="w-3.5 h-3.5 text-slate-400"
                        />
                        <span class="font-mono text-xs text-slate-400">{{ sub.subcategory_id }}</span>
                        <span>{{ sub.subcategory_name }}</span>
                        <span class="text-xs font-normal text-slate-400">({{ sub.programs.length }})</span>
                      </div>
                    </td>
                    <td class="py-2.5 px-4 text-slate-400 text-xs">-</td>
                    <td class="py-2.5 px-4 text-right text-sm">{{ formatCurrency(sub.budget_approved) }}</td>
                    <td class="py-2.5 px-4 text-right text-sm text-emerald-600 dark:text-emerald-400 font-medium">{{ formatCurrency(sub.realization) }}</td>
                    <td class="py-2.5 px-4 text-right text-sm" :class="sub.remaining < 0 ? 'text-rose-600' : 'text-slate-700 dark:text-slate-300'">{{ formatCurrency(sub.remaining) }}</td>
                    <td class="py-2.5 px-4 text-center">
                      <span :class="['text-[10px] font-medium px-2 py-0.5 rounded-full', getSerapanBadgeClass(sub.absorption_rate)]">
                        {{ sub.absorption_rate }}%
                      </span>
                    </td>
                  </tr>

                  <!-- LEVEL 3: Program Rows -->
                  <template v-if="expandedSubcategories[sub.subcategory_id]">
                    <tr
                      v-for="prg in sub.programs"
                      :key="prg.program_id"
                      class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 text-xs text-slate-600 dark:text-slate-400 transition-colors"
                    >
                      <td class="py-2 px-4 pl-16">
                        <div class="flex items-center gap-2">
                          <span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700">
                            {{ prg.program_id }}
                          </span>
                          <span class="text-slate-700 dark:text-slate-300 font-medium">{{ prg.program_name }}</span>
                          <button
                            type="button"
                            @click="openProgramDetail(prg.program_id)"
                            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Lihat detail kegiatan program"
                          >
                            <Eye class="w-3 h-3" />
                            <span>Detail</span>
                          </button>
                        </div>
                      </td>
                      <td class="py-2 px-4 text-slate-500 dark:text-slate-400 font-medium">{{ prg.pic || '-' }}</td>
                      <td class="py-2 px-4 text-right">{{ formatCurrency(prg.budget_approved) }}</td>
                      <td class="py-2 px-4 text-right text-emerald-600 dark:text-emerald-400">{{ formatCurrency(prg.realization) }}</td>
                      <td class="py-2 px-4 text-right" :class="prg.remaining < 0 ? 'text-rose-600' : ''">{{ formatCurrency(prg.remaining) }}</td>
                      <td class="py-2 px-4 text-center">
                        <span :class="['text-[10px] font-medium px-2 py-0.5 rounded-full', getSerapanBadgeClass(prg.absorption_rate)]">
                          {{ prg.absorption_rate }}%
                        </span>
                      </td>
                    </tr>
                  </template>
                </template>
              </template>
            </template>

            <tr v-if="!filteredTable.length">
              <td colspan="6" class="py-12 text-center text-slate-400 text-xs">
                {{ (dashboardData?.table?.length || 0) === 0 ? 'Belum ada data budget untuk tahun ' + selectedYear : 'Tidak ada data struktur budget yang sesuai kriteria pencarian.' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL DETAIL PROGRAM (PUBLIK) -->
    <div
      v-if="showProgramDetailModal"
      class="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      @click.self="showProgramDetailModal = false"
    >
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-5xl w-full p-5 sm:p-6 space-y-4">
        <div class="flex items-start justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">
              {{ programDetailData?.name || 'Detail Program' }}
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              <span v-if="programDetailData">{{ programDetailData.sub }}<template v-if="programDetailData.div"> &middot; {{ programDetailData.div }}</template> &middot; Tahun {{ programDetailData.year }}</span>
              <span v-else>Memuat data program...</span>
            </p>
          </div>
          <button
            type="button"
            @click="showProgramDetailModal = false"
            class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Tutup
          </button>
        </div>

        <div v-if="programDetailLoading" class="py-10 text-center text-xs text-slate-500">
          Memuat detail program...
        </div>
        <div v-else-if="programDetailError" class="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
          {{ programDetailError }}
        </div>
        <template v-else-if="programDetailData">
          <!-- 5 KPI Program -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div class="text-[11px] text-slate-500">Budget {{ programDetailData.year }}</div>
              <div class="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{{ formatCurrency(programDetailTotals.budget) }}</div>
            </div>
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div class="text-[11px] text-slate-500">Nominal Disetujui</div>
              <div class="text-sm font-bold text-sky-600 dark:text-sky-400 mt-0.5">{{ formatCurrency(programDetailTotals.approved) }}</div>
            </div>
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div class="text-[11px] text-slate-500">Nominal Terbayar</div>
              <div class="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{{ formatCurrency(programDetailTotals.payable) }}</div>
            </div>
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div class="text-[11px] text-slate-500">Sudah Dibayar</div>
              <div class="text-sm font-bold text-amber-600 dark:text-amber-400 mt-0.5">{{ formatCurrency(programDetailTotals.paid) }}</div>
            </div>
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 col-span-2 sm:col-span-1">
              <div class="text-[11px] text-slate-500">Sisa Tagihan</div>
              <div class="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5">{{ formatCurrency(programDetailTotals.remaining) }}</div>
            </div>
          </div>

          <!-- Per Kuartal -->
          <div>
            <h4 class="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Per Kuartal</h4>
            <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold">
                  <tr>
                    <th class="py-2 px-3">Kuartal</th>
                    <th class="py-2 px-3 text-right">Rencana</th>
                    <th class="py-2 px-3 text-right">Realisasi (Disetujui)</th>
                    <th class="py-2 px-3 text-right">Jumlah Kegiatan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr v-for="q in programDetailQuarters" :key="q.label">
                    <td class="py-2 px-3 font-semibold">{{ q.label }}</td>
                    <td class="py-2 px-3 text-right">{{ formatCurrency(q.plan) }}</td>
                    <td class="py-2 px-3 text-right">{{ formatCurrency(q.actual) }}</td>
                    <td class="py-2 px-3 text-right">{{ q.count }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Kegiatan & Pembayaran -->
          <div>
            <h4 class="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Kegiatan dan Pembayaran</h4>
            <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold">
                  <tr>
                    <th class="py-2 px-3">Tanggal</th>
                    <th class="py-2 px-3">Kuartal</th>
                    <th class="py-2 px-3">Kegiatan</th>
                    <th class="py-2 px-3">Cabang</th>
                    <th class="py-2 px-3">Lokasi</th>
                    <th class="py-2 px-3 text-right">Disetujui</th>
                    <th class="py-2 px-3 text-right">Terbayar</th>
                    <th class="py-2 px-3 text-right">Dibayar</th>
                    <th class="py-2 px-3 text-right">Sisa</th>
                    <th class="py-2 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr v-for="(it, idx) in programDetailData.items" :key="idx">
                    <td class="py-2 px-3 whitespace-nowrap">{{ it.tanggal || '-' }}</td>
                    <td class="py-2 px-3">Q{{ Math.ceil(Number((it.tanggal || '').slice(5, 7) || 1) / 3) }}</td>
                    <td class="py-2 px-3 min-w-[220px]">
                      <div class="font-medium text-slate-800 dark:text-slate-200">{{ it.kegiatan }}</div>
                      <div v-if="it.benefit" class="text-[11px] text-slate-500">{{ it.benefit }}</div>
                      <div class="text-[11px] text-slate-400 mt-0.5">
                        Pembayaran:
                        <template v-if="it.bayar.length">
                          {{ it.bayar.map(p => `${p.tanggal} ${p.jenis} ${formatCurrency(p.nilai)}`).join(' · ') }}
                        </template>
                        <template v-else>Belum ada pembayaran</template>
                      </div>
                    </td>
                    <td class="py-2 px-3">{{ it.cabang || '-' }}</td>
                    <td class="py-2 px-3">{{ it.lokasi || '-' }}</td>
                    <td class="py-2 px-3 text-right whitespace-nowrap">{{ formatCurrency(it.disetujui) }}</td>
                    <td class="py-2 px-3 text-right whitespace-nowrap">{{ formatCurrency(it.terbayar) }}</td>
                    <td class="py-2 px-3 text-right whitespace-nowrap">{{ formatCurrency(it.dibayar) }}</td>
                    <td class="py-2 px-3 text-right whitespace-nowrap">{{ formatCurrency(Math.max(0, it.terbayar - it.dibayar)) }}</td>
                    <td class="py-2 px-3 text-center">
                      <span
                        :class="[
                          'px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap',
                          it.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : it.status === 'Partially Paid'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                        ]"
                      >
                        {{ it.status === 'Paid' ? 'Lunas' : it.status === 'Partially Paid' ? 'Dibayar sebagian' : 'Belum dibayar' }}
                      </span>
                    </td>
                  </tr>
                  <tr v-if="!programDetailData.items.length">
                    <td colspan="10" class="py-6 text-center text-slate-400">
                      Belum ada invoice untuk program ini di tahun {{ programDetailData.year }}.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p class="text-[11px] text-slate-400">
            Data rekening, faktur, dan dokumen hanya tersedia untuk admin.
          </p>
        </template>
      </div>
    </div>
  </div>
</template>
