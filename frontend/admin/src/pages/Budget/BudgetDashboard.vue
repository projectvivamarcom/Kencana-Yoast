<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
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
import { budgetApi } from '../../services/budgetApi'
import type { BudgetDashboardData } from '../../types/budget'
import { useAuthStore } from '../../stores/authStore'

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

onMounted(() => {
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
  if (rate >= 95) return 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
  if (rate >= 75) return 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
  if (rate >= 50) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
  return 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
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
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Header & Top Filter Bar -->
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
      <div>
        <div class="flex items-center gap-3">
          <div class="p-2.5 bg-red-600/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl">
            <Wallet class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Dashboard Budget Marketing
            </h1>
            <p class="text-sm text-slate-500 dark:text-slate-400">
              Monitoring real-time alokasi, pengajuan kegiatan, realisasi invoice, dan penyerapan anggaran
            </p>
          </div>
        </div>
      </div>

      <!-- Control Filters -->
      <div class="flex flex-wrap items-center gap-2.5">
        <!-- Basis Realisasi Switcher -->
        <div class="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700">
          <button
            type="button"
            @click="selectedBasis = 'invoice'"
            :class="[
              'px-3 py-1.5 text-xs font-semibold rounded-lg transition-all',
              selectedBasis === 'invoice'
                ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            ]"
          >
            Dasar Invoice (Akrual)
          </button>
          <button
            type="button"
            @click="selectedBasis = 'payment'"
            :class="[
              'px-3 py-1.5 text-xs font-semibold rounded-lg transition-all',
              selectedBasis === 'payment'
                ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            ]"
          >
            Dasar Bayar (Kas)
          </button>
        </div>

        <!-- Year Filter -->
        <div class="relative">
          <select
            v-model="selectedYear"
            class="appearance-none pl-3 pr-8 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option v-for="y in yearOptions" :key="y" :value="y">Tahun {{ y }}</option>
          </select>
          <Calendar class="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
        </div>

        <!-- Category Filter -->
        <div class="relative">
          <select
            v-model="selectedCategory"
            class="appearance-none pl-3 pr-8 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">Semua Divisi</option>
            <option value="ATL">ATL (Above The Line)</option>
            <option value="BTL">BTL (Below The Line)</option>
            <option value="OTH">OTH (Others)</option>
          </select>
          <Filter class="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
        </div>

        <!-- Refresh Button -->
        <button
          type="button"
          @click="fetchDashboard"
          :disabled="loading"
          class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors disabled:opacity-50"
          title="Segarkan data"
        >
          <RefreshCw :class="['w-4 h-4', { 'animate-spin': loading }]" />
        </button>
      </div>
    </div>

    <!-- 6 KPI CARDS -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <!-- 1. Budget Tahunan -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Budget Tahunan</span>
          <div class="p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl">
            <CircleDollarSign class="w-4 h-4" />
          </div>
        </div>
        <div class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {{ formatCompact(dashboardData?.kpis.budget_annual) }}
        </div>
        <div class="mt-1 flex items-center text-xs text-slate-500 dark:text-slate-400">
          <span>Plan: {{ formatCompact(dashboardData?.kpis.budget_plan) }}</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-blue-500/20 group-hover:bg-blue-500 transition-colors"></div>
      </div>

      <!-- 2. Realisasi -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Realisasi ({{ selectedBasis === 'invoice' ? 'Akrual' : 'Kas' }})</span>
          <div class="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <TrendingUp class="w-4 h-4" />
          </div>
        </div>
        <div class="text-xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight">
          {{ formatCompact(dashboardData?.kpis.realization) }}
        </div>
        <div class="mt-1 flex items-center text-xs text-slate-500 dark:text-slate-400">
          <span>{{ selectedBasis === 'invoice' ? 'Total DPP Tagihan' : 'Kas Dikeluarkan' }}</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500/20 group-hover:bg-emerald-500 transition-colors"></div>
      </div>

      <!-- 3. Serapan Budget -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Serapan Budget</span>
          <div class="p-2 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-xl">
            <Percent class="w-4 h-4" />
          </div>
        </div>
        <div class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {{ dashboardData?.kpis.absorption_rate ?? 0 }}%
        </div>
        <!-- Mini progress bar -->
        <div class="mt-2 w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-500"
            :class="(dashboardData?.kpis.absorption_rate ?? 0) > 90 ? 'bg-amber-500' : 'bg-violet-600'"
            :style="{ width: `${Math.min(dashboardData?.kpis.absorption_rate ?? 0, 100)}%` }"
          ></div>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-violet-500/20 group-hover:bg-violet-500 transition-colors"></div>
      </div>

      <!-- 4. Sisa Budget -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Sisa Budget</span>
          <div class="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
            <Layers class="w-4 h-4" />
          </div>
        </div>
        <div class="text-xl font-bold tracking-tight" :class="(dashboardData?.kpis.remaining_budget ?? 0) < 0 ? 'text-rose-600' : 'text-slate-900 dark:text-white'">
          {{ formatCompact(dashboardData?.kpis.remaining_budget) }}
        </div>
        <div class="mt-1 flex items-center text-xs text-slate-500 dark:text-slate-400">
          <span>Dari pagu disetujui</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-amber-500/20 group-hover:bg-amber-500 transition-colors"></div>
      </div>

      <!-- 5. Selisih vs Rencana -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Selisih vs Plan</span>
          <div class="p-2 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-xl">
            <BarChart3 class="w-4 h-4" />
          </div>
        </div>
        <div class="text-xl font-bold tracking-tight" :class="(dashboardData?.kpis.variance_vs_plan ?? 0) > 0 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'">
          {{ (dashboardData?.kpis.variance_vs_plan ?? 0) > 0 ? '+' : '' }}{{ formatCompact(dashboardData?.kpis.variance_vs_plan) }}
        </div>
        <div class="mt-1 flex items-center text-xs text-slate-500 dark:text-slate-400">
          <span>{{ (dashboardData?.kpis.variance_vs_plan ?? 0) > 0 ? 'Realisasi > Rencana' : 'Dalam batas rencana' }}</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-sky-500/20 group-hover:bg-sky-500 transition-colors"></div>
      </div>

      <!-- 6. Outstanding Invoice -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Outstanding Tagihan</span>
          <div class="p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl">
            <Receipt class="w-4 h-4" />
          </div>
        </div>
        <div class="text-xl font-bold text-rose-600 dark:text-rose-400 tracking-tight">
          {{ formatCompact(dashboardData?.kpis.outstanding_invoice) }}
        </div>
        <div class="mt-1 flex items-center text-xs text-slate-500 dark:text-slate-400">
          <span>Tagihan belum lunas</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-rose-500/20 group-hover:bg-rose-500 transition-colors"></div>
      </div>
    </div>

    <!-- QUARTERS OVERVIEW CARDS -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="(qData, qKey) in dashboardData?.charts.quarters"
        :key="qKey"
        class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="font-bold text-sm text-slate-900 dark:text-white">{{ qKey }}</span>
          <span
            :class="[
              'text-xs font-semibold px-2 py-0.5 rounded-full',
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
            <span class="font-bold text-emerald-600 dark:text-emerald-400">{{ formatCompact(qData.actual) }}</span>
          </div>
        </div>
        <div class="mt-3 w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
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
      <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-base font-bold text-slate-900 dark:text-white">Rencana vs Realisasi Bulanan</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Perbandingan target rencana pengeluaran dengan realisasi {{ selectedBasis }}</p>
          </div>
          <div class="flex items-center gap-4 text-xs">
            <div class="flex items-center gap-1.5">
              <span class="w-3 h-3 rounded bg-slate-300 dark:bg-slate-700 inline-block"></span>
              <span class="text-slate-600 dark:text-slate-400">Rencana</span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="w-3 h-3 rounded bg-red-600 inline-block"></span>
              <span class="text-slate-600 dark:text-slate-400">Realisasi</span>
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

            <span class="text-[11px] font-medium text-slate-600 dark:text-slate-400">{{ label }}</span>
          </div>
        </div>
      </div>

      <!-- Categories Alokasi Summary -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-base font-bold text-slate-900 dark:text-white">Alokasi per Divisi</h2>
            <PieChart class="w-4 h-4 text-slate-400" />
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Ringkasan pagu budget dan tingkat penyerapan tiap divisi marketing</p>

          <div class="space-y-4">
            <div
              v-for="cat in dashboardData?.charts.categories"
              :key="cat.category_id"
              class="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
            >
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-sm text-slate-900 dark:text-white">{{ cat.category_id }}</span>
                  <span class="text-xs text-slate-500 dark:text-slate-400">({{ cat.category_name }})</span>
                </div>
                <span :class="['text-xs font-semibold px-2 py-0.5 rounded-full', getSerapanBadgeClass(cat.absorption_rate)]">
                  {{ cat.absorption_rate }}%
                </span>
              </div>
              <div class="flex justify-between text-xs text-slate-600 dark:text-slate-300 mb-1">
                <span>Budget: {{ formatCompact(cat.budget_approved) }}</span>
                <span class="font-semibold text-emerald-600 dark:text-emerald-400">Realisasi: {{ formatCompact(cat.realization) }}</span>
              </div>
              <div class="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div
                  class="h-full bg-red-600 rounded-full"
                  :style="{ width: `${Math.min(cat.absorption_rate, 100)}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <router-link
            to="/budget/annual"
            class="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
          >
            Kelola Budget Tahunan
            <ArrowUpRight class="w-3.5 h-3.5" />
          </router-link>
        </div>
      </div>
    </div>

    <!-- HIERARCHICAL TABLE (Divisi -> Sub Divisi -> Program Kerja) -->
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <!-- Table Header & Search -->
      <div class="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-base font-bold text-slate-900 dark:text-white">Rincian Hirarki Budget Marketing</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">Klik baris Divisi atau Sub Divisi untuk melihat program kerja di bawahnya</p>
        </div>
        <div class="relative w-full sm:w-72">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari divisi, sub divisi, atau program..."
            class="w-full pl-9 pr-3 py-1.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
      </div>

      <!-- Table Content -->
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <th class="py-3 px-4">Struktur / Nama Program</th>
              <th class="py-3 px-4">PIC</th>
              <th class="py-3 px-4 text-right">Budget Disetujui</th>
              <th class="py-3 px-4 text-right">Realisasi ({{ selectedBasis }})</th>
              <th class="py-3 px-4 text-right">Sisa Budget</th>
              <th class="py-3 px-4 text-center">Serapan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <template v-for="cat in filteredTable" :key="cat.category_id">
              <!-- LEVEL 1: Category / Divisi Row -->
              <tr
                @click="toggleCategory(cat.category_id)"
                class="bg-slate-100/70 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer font-bold text-slate-900 dark:text-white transition-colors"
              >
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <component
                      :is="expandedCategories[cat.category_id] ? ChevronDown : ChevronRight"
                      class="w-4 h-4 text-slate-500"
                    />
                    <span class="px-2 py-0.5 text-xs rounded bg-red-600 text-white font-bold">{{ cat.category_id }}</span>
                    <span>{{ cat.category_name }}</span>
                    <span class="text-xs font-normal text-slate-500 dark:text-slate-400">({{ cat.subcategories.length }} Sub Divisi)</span>
                  </div>
                </td>
                <td class="py-3 px-4 text-slate-500 dark:text-slate-400 text-xs">-</td>
                <td class="py-3 px-4 text-right font-bold">{{ formatCurrency(cat.budget_approved) }}</td>
                <td class="py-3 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">{{ formatCurrency(cat.realization) }}</td>
                <td class="py-3 px-4 text-right font-bold" :class="cat.remaining < 0 ? 'text-rose-600' : 'text-slate-800 dark:text-slate-200'">{{ formatCurrency(cat.remaining) }}</td>
                <td class="py-3 px-4 text-center">
                  <span :class="['text-xs font-semibold px-2 py-0.5 rounded-full', getSerapanBadgeClass(cat.absorption_rate)]">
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
                    class="bg-slate-50/50 dark:bg-slate-850/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/50 cursor-pointer text-slate-800 dark:text-slate-200 font-semibold transition-colors"
                  >
                    <td class="py-2.5 px-4 pl-9">
                      <div class="flex items-center gap-2">
                        <component
                          :is="expandedSubcategories[sub.subcategory_id] ? ChevronDown : ChevronRight"
                          class="w-3.5 h-3.5 text-slate-400"
                        />
                        <span class="font-mono text-xs text-slate-500">{{ sub.subcategory_id }}</span>
                        <span>{{ sub.subcategory_name }}</span>
                        <span class="text-xs font-normal text-slate-400">({{ sub.programs.length }} Program)</span>
                      </div>
                    </td>
                    <td class="py-2.5 px-4 text-slate-400 text-xs">-</td>
                    <td class="py-2.5 px-4 text-right text-sm">{{ formatCurrency(sub.budget_approved) }}</td>
                    <td class="py-2.5 px-4 text-right text-sm text-emerald-600 dark:text-emerald-400 font-medium">{{ formatCurrency(sub.realization) }}</td>
                    <td class="py-2.5 px-4 text-right text-sm" :class="sub.remaining < 0 ? 'text-rose-600' : 'text-slate-700 dark:text-slate-300'">{{ formatCurrency(sub.remaining) }}</td>
                    <td class="py-2.5 px-4 text-center">
                      <span :class="['text-[11px] font-semibold px-2 py-0.5 rounded-full', getSerapanBadgeClass(sub.absorption_rate)]">
                        {{ sub.absorption_rate }}%
                      </span>
                    </td>
                  </tr>

                  <!-- LEVEL 3: Program Rows -->
                  <template v-if="expandedSubcategories[sub.subcategory_id]">
                    <tr
                      v-for="prg in sub.programs"
                      :key="prg.program_id"
                      class="hover:bg-slate-50 dark:hover:bg-slate-800/30 text-xs text-slate-600 dark:text-slate-400 transition-colors"
                    >
                      <td class="py-2 px-4 pl-16">
                        <div class="flex items-center gap-2">
                          <span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700">
                            {{ prg.program_id }}
                          </span>
                          <span class="text-slate-800 dark:text-slate-200 font-medium">{{ prg.program_name }}</span>
                        </div>
                      </td>
                      <td class="py-2 px-4 text-slate-600 dark:text-slate-400 font-medium">{{ prg.pic || '-' }}</td>
                      <td class="py-2 px-4 text-right">{{ formatCurrency(prg.budget_approved) }}</td>
                      <td class="py-2 px-4 text-right text-emerald-600 dark:text-emerald-400">{{ formatCurrency(prg.realization) }}</td>
                      <td class="py-2 px-4 text-right" :class="prg.remaining < 0 ? 'text-rose-600' : ''">{{ formatCurrency(prg.remaining) }}</td>
                      <td class="py-2 px-4 text-center">
                        <span :class="['text-[10px] font-semibold px-2 py-0.5 rounded-full', getSerapanBadgeClass(prg.absorption_rate)]">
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