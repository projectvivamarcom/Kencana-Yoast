<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  Wallet,
  Plus,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  FileText,
  Building,
  Layers,
  Lock,
  Unlock,
  ShieldCheck,
  Calendar,
  X,
  RotateCcw
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()

const loading = ref(true)
const budgetData = ref<any>(null)
const branches = ref<any[]>([])

const selectedYear = ref(new Date().getFullYear())
const selectedBranch = ref('')
const selectedMediaType = ref('')

// Modal Plan
const showPlanModal = ref(false)
const savingPlan = ref(false)
const planForm = ref({
  year: new Date().getFullYear(),
  media_type: 'ooh',
  branch_id: '',
  approved_budget: 0,
  committed_budget: 0,
  actual_budget: 0,
  notes: ''
})

// Modal Period Locking
const showLockModal = ref(false)
const showUnlockModal = ref(false)
const lockMonth = ref(new Date().getMonth() + 1)
const lockNotes = ref('')
const unlockReason = ref('')
const processingLock = ref(false)

const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

const mediaOptions = [
  { value: 'ooh', label: 'Out of Home (OOH)' },
  { value: 'tv', label: 'Televisi (TV)' },
  { value: 'radio', label: 'Radio Broadcast' },
  { value: 'portal', label: 'Portal Online (Paid)' },
  { value: 'pnt', label: 'Papan Nama Toko (PNT)' },
  { value: 'pr', label: 'Public Relations (Earned)' },
  { value: 'hijacking', label: 'Hijacking & Taktikal' },
  { value: 'all', label: 'Semua Media (Master)' }
]

onMounted(async () => {
  await Promise.all([loadBranches(), fetchBudgetOverview()])
})

async function loadBranches() {
  try {
    const res = await nmccService.getBranches()
    branches.value = Array.isArray(res) ? res : res.data || []
  } catch (err) {
    console.error('Failed to load branches', err)
  }
}

async function fetchBudgetOverview() {
  loading.value = true
  try {
    budgetData.value = await nmccService.getBudgetOverview({
      year: selectedYear.value,
      branch_id: selectedBranch.value ? Number(selectedBranch.value) : undefined,
      media_type: selectedMediaType.value || undefined
    })
  } catch (err) {
    console.error('Failed to fetch budget overview', err)
  } finally {
    loading.value = false
  }
}

function openAddPlanModal() {
  planForm.value = {
    year: selectedYear.value,
    media_type: 'ooh',
    branch_id: '',
    approved_budget: 0,
    committed_budget: 0,
    actual_budget: 0,
    notes: ''
  }
  showPlanModal.value = true
}

async function submitPlan() {
  savingPlan.value = true
  try {
    await nmccService.saveBudgetPlan({
      year: planForm.value.year,
      media_type: planForm.value.media_type,
      branch_id: planForm.value.branch_id ? Number(planForm.value.branch_id) : null,
      budget_approved: Number(planForm.value.approved_budget),
      budget_committed: Number(planForm.value.committed_budget),
      budget_actual: Number(planForm.value.actual_budget),
      notes: planForm.value.notes
    })
    showPlanModal.value = false
    await fetchBudgetOverview()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan rencana anggaran')
  } finally {
    savingPlan.value = false
  }
}

function isMonthLocked(month: number): boolean {
  if (!budgetData.value?.period_locks) return false
  const lock = budgetData.value.period_locks.find((l: any) => l.month === month)
  return lock ? Boolean(lock.is_locked) : false
}

function getMonthLockDetails(month: number) {
  if (!budgetData.value?.period_locks) return null
  return budgetData.value.period_locks.find((l: any) => l.month === month)
}

function openLockPeriod(m: number) {
  lockMonth.value = m
  lockNotes.value = ''
  showLockModal.value = true
}

function openUnlockPeriod(m: number) {
  lockMonth.value = m
  unlockReason.value = ''
  showUnlockModal.value = true
}

async function submitLock() {
  processingLock.value = true
  try {
    await nmccService.lockPeriod({
      year: selectedYear.value,
      month: lockMonth.value,
      notes: lockNotes.value
    })
    showLockModal.value = false
    await fetchBudgetOverview()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengunci periode')
  } finally {
    processingLock.value = false
  }
}

async function submitUnlock() {
  if (!unlockReason.value || unlockReason.value.trim().length < 5) {
    alert('Alasan pembukaan kunci wajib diisi minimal 5 karakter (untuk audit trail).')
    return
  }
  processingLock.value = true
  try {
    await nmccService.unlockPeriod({
      year: selectedYear.value,
      month: lockMonth.value,
      reason: unlockReason.value
    })
    showUnlockModal.value = false
    await fetchBudgetOverview()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal membuka kunci periode')
  } finally {
    processingLock.value = false
  }
}

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header PageHeader -->
    <PageHeader
      title="Alokasi Anggaran & Realisasi Kontrak"
      subtitle="Tata kelola pagu anggaran, serapan kontrak media, dan status penguncian periode bulanan"
    >
      <template #actions>
        <button
          v-if="authStore.canNmccWrite"
          @click="openAddPlanModal"
          class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Alokasikan Anggaran</span>
        </button>
        <span
          v-else
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-medium"
        >
          <Lock class="w-3.5 h-3.5" /> Mode Read-Only
        </span>
      </template>
      <template #right>
        <button
          @click="fetchBudgetOverview"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-xs cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
        >
          <RotateCcw class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Segarkan Data</span>
        </button>
      </template>
    </PageHeader>

    <!-- KARTU INDIKATOR ANGGARAN (5 KPI CARDS SESUAI BRD 4.5) -->
    <div v-if="budgetData" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <!-- 1. Approved Budget -->
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center shrink-0">
          <DollarSign class="w-5 h-5" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Approved Budget</p>
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight truncate">
            {{ formatRupiah(budgetData.total_approved ?? budgetData.approved_budget) }}
          </h3>
          <p class="text-[11px] text-slate-500 mt-0.5 dark:text-slate-400">Pagu Resmi 100%</p>
        </div>
      </div>

      <!-- 2. Committed Budget -->
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center shrink-0">
          <FileText class="w-5 h-5" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Committed</p>
          <h3 class="text-lg font-semibold text-amber-600 dark:text-amber-400 tabular-nums tracking-tight truncate">
            {{ formatRupiah(budgetData.total_committed ?? budgetData.committed_budget) }}
          </h3>
          <p class="text-[11px] mt-0.5" :class="budgetData.is_commitment_rate_warning ? 'text-red-600 font-semibold' : 'text-slate-500'">
            Commitment Rate: {{ budgetData.commitment_rate }}%
          </p>
        </div>
      </div>

      <!-- 3. Actual Spending -->
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
          <TrendingUp class="w-5 h-5" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Actual (Realisasi)</p>
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight truncate">
            {{ formatRupiah(budgetData.total_actual ?? budgetData.actual_spending) }}
          </h3>
          <p class="text-[11px] text-slate-500 mt-0.5 dark:text-slate-400">Utilisasi: {{ budgetData.budget_utilization ?? budgetData.utilization_rate }}%</p>
        </div>
      </div>

      <!-- 4. Remaining Budget -->
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3" :title="budgetData.remaining_note">
        <div class="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center shrink-0">
          <Wallet class="w-5 h-5" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Remaining (Sisa)</p>
          <h3 class="text-lg font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums tracking-tight truncate">
            {{ formatRupiah(budgetData.total_remaining ?? budgetData.remaining_budget) }}
          </h3>
          <p class="text-[10px] text-emerald-600 mt-0.5 font-medium truncate">Approved − (Committed + Actual)</p>
        </div>
      </div>

      <!-- 5. Budget Variance (Finance) -->
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3" :title="budgetData.variance_note">
        <div class="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 flex items-center justify-center shrink-0">
          <ShieldCheck class="w-5 h-5" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Budget Variance</p>
          <h3 class="text-lg font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums tracking-tight truncate">
            {{ formatRupiah(budgetData.budget_variance ?? 0) }}
          </h3>
          <p class="text-[10px] text-indigo-600 dark:text-indigo-400 mt-0.5 font-medium truncate">Approved − Actual (Rekonsiliasi)</p>
        </div>
      </div>
    </div>

    <!-- BRD 4.5 Explanation Banner -->
    <div v-if="budgetData" class="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div>
        <strong>Perbedaan Metrik (BRD 4.5):</strong>
        <span class="ml-1">{{ budgetData.remaining_note }}</span>
        <span class="mx-1.5 text-slate-400">|</span>
        <span>{{ budgetData.variance_note }}</span>
      </div>
      <router-link to="/nmcc/sales-results" class="shrink-0 font-semibold text-[#C8102E] hover:underline">
        Lihat Spend vs Sales Result &rarr;
      </router-link>
    </div>

    <!-- Alert Overspend Warning -->
    <div
      v-if="budgetData?.is_commitment_rate_warning"
      class="p-4 rounded-lg border border-red-300 dark:border-red-900 bg-red-50/70 dark:bg-red-950/40 text-red-900 dark:text-red-200 flex items-start gap-3 shadow-xs"
    >
      <AlertTriangle class="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
      <div>
        <h4 class="text-xs font-semibold uppercase tracking-wider text-red-700 dark:text-red-300">Peringatan Dini: Commitment Rate {{ budgetData.commitment_rate }}% (&gt; 90%)</h4>
        <p class="text-xs text-red-800 dark:text-red-300 mt-0.5 leading-relaxed">
          Total komitmen kontrak dan realisasi aktual telah mengikat lebih dari 90% pagu yang disetujui. Mohon koordinasi dengan Manager Marketing sebelum menerbitkan PO atau komitmen baru.
        </p>
      </div>
    </div>

    <!-- Two-Tier Filter & Toolbar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">FILTER:</span>
          <select
            v-model="selectedYear"
            @change="fetchBudgetOverview"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option :value="2024">Tahun 2024</option>
            <option :value="2025">Tahun 2025</option>
            <option :value="2026">Tahun 2026</option>
            <option :value="2027">Tahun 2027</option>
          </select>
          <select
            v-model="selectedMediaType"
            @change="fetchBudgetOverview"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option value="">Semua Kanal Media</option>
            <option v-for="m in mediaOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
          </select>
          <select
            v-model="selectedBranch"
            @change="fetchBudgetOverview"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option value="">Semua Cabang (Nasional)</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
          </select>
        </div>
        <div class="flex items-center gap-2">
          <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-300">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Pagu Sinkron
          </span>
        </div>
      </div>
    </div>

    <!-- PENGUNCIAN PERIODE REKONSILIASI FINANSIAL -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs p-5 space-y-4">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Lock class="w-4 h-4 text-slate-500 dark:text-slate-400" />
            Status Penguncian Periode Bulanan (Finance Reconciliation)
          </h3>
          <p class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
            Setelah rekonsiliasi bulanan dengan Finance, periode dikunci oleh Manager Marketing agar integritas data historis terjaga.
          </p>
        </div>
      </div>

      <!-- 12 Bulan Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div
          v-for="(name, idx) in monthNames"
          :key="idx"
          class="p-3.5 rounded-lg border text-xs transition shadow-2xs hover:shadow-xs"
          :class="isMonthLocked(idx + 1)
            ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            : 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'"
        >
          <div class="flex justify-between items-center mb-1.5">
            <span class="font-semibold text-xs">{{ name }}</span>
            <div class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" :class="isMonthLocked(idx + 1) ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200' : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600'">
              <Lock v-if="isMonthLocked(idx + 1)" class="w-3.5 h-3.5" />
              <Unlock v-else class="w-3.5 h-3.5" />
            </div>
          </div>

          <div class="text-[11px] mb-2.5 flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full" :class="isMonthLocked(idx + 1) ? 'bg-slate-400' : 'bg-emerald-500'"></span>
            <span v-if="isMonthLocked(idx + 1)" class="font-semibold text-slate-600 dark:text-slate-400">
              Terkunci
            </span>
            <span v-else class="text-emerald-700 dark:text-emerald-300 font-semibold">
              Terbuka (Dapat Diedit)
            </span>
          </div>

          <div v-if="authStore.canNmccApprove" class="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex justify-end">
            <button
              v-if="isMonthLocked(idx + 1)"
              @click="openUnlockPeriod(idx + 1)"
              class="text-[11px] font-semibold text-amber-600 hover:text-amber-700 hover:underline cursor-pointer"
            >
              Buka Kunci
            </button>
            <button
              v-else
              @click="openLockPeriod(idx + 1)"
              class="text-[11px] font-semibold text-slate-600 hover:text-red-600 hover:underline cursor-pointer dark:text-slate-300"
            >
              Kunci Periode
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Breakdown by Media Type Table -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <Layers class="w-4 h-4" />
          </div>
          <div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
              Rincian Alokasi Per Kanal Media (Tahun {{ selectedYear }})
            </h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Pagu approved, komitmen kontrak, dan realisasi per kanal</p>
          </div>
        </div>
      </div>

      <div v-if="loading" class="p-8 text-center text-slate-400">
        Memuat data anggaran...
      </div>
      <div v-else-if="!(budgetData?.media_breakdown || budgetData?.by_media) || (budgetData.media_breakdown || budgetData.by_media).length === 0" class="p-8 text-center text-slate-400">
        Belum ada data alokasi anggaran untuk tahun ini.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm text-neutral-700 dark:text-neutral-300">
          <thead class="bg-neutral-50 dark:bg-neutral-800/60 text-xs uppercase font-semibold text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
            <tr>
              <th class="px-4 py-3">Kanal Media</th>
              <th class="px-4 py-3 text-right">Approved</th>
              <th class="px-4 py-3 text-right">Committed</th>
              <th class="px-4 py-3 text-right">Actual</th>
              <th class="px-4 py-3 text-right">Remaining</th>
              <th class="px-4 py-3 text-right">Budget Variance</th>
              <th class="px-4 py-3 text-right">Utilization %</th>
              <th class="px-4 py-3 text-right">Commitment %</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
            <tr v-for="item in (budgetData.media_breakdown || budgetData.by_media)" :key="item.media_type" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
              <td class="px-4 py-3 font-semibold uppercase text-slate-900 dark:text-white">
                <div class="flex items-center gap-2">
                  <span>{{ item.media_type }}</span>
                  <span
                    class="px-1.5 py-0.5 text-[10px] rounded font-bold"
                    :class="item.phase === 'P1' ? 'bg-slate-100 text-slate-500 dark:bg-slate-800' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'"
                  >
                    {{ item.phase || 'P0' }}
                  </span>
                </div>
              </td>
              <td class="px-4 py-3 text-right font-medium tabular-nums text-slate-800 dark:text-slate-200">
                {{ formatRupiah(item.budget_approved ?? item.approved) }}
              </td>
              <td class="px-4 py-3 text-right font-medium tabular-nums text-amber-600 dark:text-amber-400">
                {{ formatRupiah(item.budget_committed ?? item.committed) }}
              </td>
              <td class="px-4 py-3 text-right font-medium tabular-nums text-slate-800 dark:text-slate-200">
                {{ formatRupiah(item.budget_actual ?? item.actual ?? 0) }}
              </td>
              <td class="px-4 py-3 text-right font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                {{ formatRupiah(item.remaining) }}
              </td>
              <td class="px-4 py-3 text-right font-medium tabular-nums text-indigo-600 dark:text-indigo-400">
                {{ formatRupiah(item.budget_variance ?? 0) }}
              </td>
              <td class="px-4 py-3 text-right font-semibold tabular-nums">
                {{ item.budget_utilization ?? (item.approved > 0 ? ((item.actual / item.approved) * 100).toFixed(1) : 0) }}%
              </td>
              <td class="px-4 py-3 text-right">
                <span
                  class="px-2 py-0.5 text-xs rounded font-semibold tabular-nums"
                  :class="(item.commitment_rate ?? 0) >= 90 ? 'bg-red-50 text-[#C8102E] border border-red-200 dark:border-red-900/60' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700'"
                >
                  {{ item.commitment_rate ?? 0 }}%
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Alokasi Anggaran (Create / Edit Plan) -->
    <div v-if="showPlanModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
            <Wallet class="w-4 h-4 text-[#C8102E]" />
            <span>Alokasi Pagu Anggaran</span>
          </h2>
          <button @click="showPlanModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="submitPlan" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tahun Anggaran *</label>
            <input v-model.number="planForm.year" type="number" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums font-semibold" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kanal Media *</label>
            <select v-model="planForm.media_type" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option v-for="m in mediaOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Cabang Khusus (Opsional, kosongkan untuk Nasional)</label>
            <select v-model="planForm.branch_id" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option value="">Nasional / Sentral Kencana</option>
              <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pagu Anggaran Disetujui (Approved Rp) *</label>
            <input v-model.number="planForm.approved_budget" type="number" required placeholder="Contoh: 500000000" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums font-semibold" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Committed (Rp)</label>
              <input v-model.number="planForm.committed_budget" type="number" placeholder="0" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Actual Realisasi (Rp)</label>
              <input v-model.number="planForm.actual_budget" type="number" placeholder="0" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Keterangan / Dasar Alokasi</label>
            <textarea v-model="planForm.notes" rows="2" placeholder="Catatan persetujuan direksi atau dasar alokasi..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showPlanModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
              Batal
            </button>
            <button type="submit" :disabled="savingPlan" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#C8102E] hover:bg-red-700 text-white disabled:opacity-50 shadow-2xs">
              {{ savingPlan ? 'Menyimpan...' : 'Simpan Anggaran' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Kunci Periode -->
    <div v-if="showLockModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-sm uppercase tracking-wider">
          <Lock class="w-4 h-4 text-[#C8102E]" />
          <span>Kunci Periode Rekonsiliasi {{ monthNames[lockMonth - 1] }} {{ selectedYear }}</span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Setelah dikunci, seluruh transaksi dan kontrak di bulan ini tidak dapat diubah atau dihapus tanpa persetujuan buka kunci yang tercatat dalam audit trail.
        </p>

        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Rekonsiliasi Finance (Opsional)</label>
          <textarea v-model="lockNotes" rows="3" placeholder="Nomor BAST rekonsiliasi atau catatan Finance..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
        </div>

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button @click="showLockModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Batal</button>
          <button @click="submitLock" :disabled="processingLock" class="px-4 py-1.5 text-xs font-medium bg-[#C8102E] text-white rounded-lg hover:bg-red-700 shadow-2xs">
            {{ processingLock ? 'Memproses...' : 'Kunci Periode Sekarang' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Buka Kunci Periode -->
    <div v-if="showUnlockModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex items-center gap-2 text-amber-600 font-semibold text-sm uppercase tracking-wider">
          <Unlock class="w-4 h-4" />
          <span>Buka Kunci Periode {{ monthNames[lockMonth - 1] }} {{ selectedYear }}</span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          PERHATIAN: Pembukaan kunci periode rekonsiliasi memerlukan alasan tertulis resmi yang akan dicatat permanen dalam Audit Trail Kepatuhan NMCC.
        </p>

        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Alasan Pembukaan Kunci * (Wajib)</label>
          <textarea v-model="unlockReason" rows="3" required placeholder="Jelaskan alasan penyesuaian invoice atau kontrak..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
        </div>

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button @click="showUnlockModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Batal</button>
          <button @click="submitUnlock" :disabled="processingLock" class="px-4 py-1.5 text-xs font-medium bg-amber-600 text-white rounded-lg hover:bg-amber-700 shadow-2xs">
            {{ processingLock ? 'Memproses...' : 'Buka Kunci &amp; Catat Audit Log' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
