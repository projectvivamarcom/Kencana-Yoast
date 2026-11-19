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
  FileSpreadsheet
} from 'lucide-vue-next'
import {
  Chart as ChartJS,
  PieController,
  ArcElement,
  Tooltip as ChartTooltip
} from 'chart.js'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetDashboardData } from '../../types/budget'
import { useAuthStore } from '../../stores/authStore'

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
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Header -->
    <div class="flex items-center gap-3 px-1">
      <div class="p-2 bg-red-600/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl">
        <Wallet class="w-5 h-5" />
      </div>
      <div>
        <h1 class="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Dashboard Budget Marketing</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400">Monitoring alokasi, realisasi, dan penyerapan anggaran</p>
      </div>
    </div>

    <!-- Filter Bar — satu baris rapi -->
    <div class="flex flex-wrap items-center gap-3">
      <!-- Tahun -->
      <div class="relative">
        <select
          v-model="selectedYear"
          class="appearance-none flex items-center gap-1.5 pl-3 pr-8 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option v-for="y in yearOptions" :key="y" :value="y">Tahun {{ y }}</option>
        </select>
        <Calendar class="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
      </div>

      <!-- Basis -->
      <div class="relative">
        <select
          v-model="selectedBasis"
          class="appearance-none flex items-center gap-1.5 pl-3 pr-8 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="invoice">Invoice (Akrual)</option>
          <option value="payment">Pembayaran (Kas)</option>
        </select>
        <BarChart3 class="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
      </div>

      <!-- Kategori/Divisi -->
      <div class="relative">
        <select
          v-model="selectedCategory"
          class="appearance-none flex items-center gap-1.5 pl-3 pr-8 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="">Semua Divisi</option>
          <option value="ATL">ATL (Above The Line)</option>
          <option value="BTL">BTL (Below The Line)</option>
          <option value="OTH">OTH (Others)</option>
        </select>
        <Filter class="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
      </div>

      <!-- Search -->
      <div class="relative">
        <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari divisi atau program..."
          class="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 w-52"
        />
      </div>

      <!-- Refresh -->
      <button
        type="button"
        @click="fetchDashboard"
        :disabled="loading"
        class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
        title="Segarkan data"
      >
        <RefreshCw :class="['w-3.5 h-3.5', { 'animate-spin': loading }]" />
      </button>
    </div>

    <!-- 5 KPI CARDS -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <!-- 1. Budget Tahunan -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Budget Tahunan</p>
        <p class="text-xl font-extrabold text-slate-900 dark:text-white">{{ formatCompact(dashboardData?.kpis.budget_annual) }}</p>
        <p class="text-[11px] text-slate-400 mt-1">{{ selectedYear }}</p>
      </div>

      <!-- 2. Realisasi -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">
          Realisasi
          <span
            class="ml-1 inline-block cursor-help"
            :title="selectedBasis === 'invoice' ? 'Dasar akrual: Total DPP invoice masuk pada periode berjalan' : 'Dasar kas: Total pembayaran yang sudah benar-benar keluar'"
          >ⓘ</span>
        </p>
        <p class="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">{{ formatCompact(dashboardData?.kpis.realization) }}</p>
        <p class="text-[11px] text-slate-400 mt-1">{{ selectedBasis === 'invoice' ? 'Akrual' : 'Kas' }}</p>
      </div>

      <!-- 3. Serapan % -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Serapan</p>
        <p class="text-xl font-extrabold text-slate-900 dark:text-white">{{ dashboardData?.kpis.absorption_rate ?? 0 }}%</p>
        <span
          class="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full"
          :class="getSerapanBadgeClass(dashboardData?.kpis.absorption_rate ?? 0)"
        >
          {{ (dashboardData?.kpis.absorption_rate ?? 0) >= 95 ? 'Hampir Habis' : (dashboardData?.kpis.absorption_rate ?? 0) >= 75 ? 'Perhatian' : (dashboardData?.kpis.absorption_rate ?? 0) >= 50 ? 'Normal' : 'Rendah' }}
        </span>
      </div>

      <!-- 4. Sisa Budget -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Sisa Budget</p>
        <p
          class="text-xl font-extrabold"
          :class="(dashboardData?.kpis.remaining_budget ?? 0) < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'"
        >
          {{ formatCompact(dashboardData?.kpis.remaining_budget) }}
        </p>
        <p class="text-[11px] text-slate-400 mt-1">Dari pagu disetujui</p>
      </div>

      <!-- 5. Outstanding Invoice -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Outstanding Tagihan</p>
        <p class="text-xl font-extrabold text-rose-600 dark:text-rose-400">{{ formatCompact(dashboardData?.kpis.outstanding_invoice) }}</p>
        <p class="text-[11px] text-slate-400 mt-1">Belum lunas</p>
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
              <td colspan="6" class="py-8 text-center text-slate-400 text-sm">
                Tidak ada data struktur budget yang sesuai pencarian.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
