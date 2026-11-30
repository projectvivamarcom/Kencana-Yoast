<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import {
  CircleDollarSign,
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
  Sliders,
  X,
  FileSpreadsheet,
  Wallet
} from 'lucide-vue-next'
import PageHeader from '../../components/common/PageHeader.vue'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetAnnualBudget, BudgetProgram, BudgetCategory } from '../../types/budget'

const currentYear = new Date().getFullYear()
const selectedYear = ref<number>(currentYear)
const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2]

const loading = ref(false)
const actionLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const annualBudgets = ref<BudgetAnnualBudget[]>([])
const programs = ref<BudgetProgram[]>([])
const categories = ref<BudgetCategory[]>([])

const searchQuery = ref('')
const selectedCategory = ref('')

// Modal state
const showModal = ref(false)
const editingBudget = ref<BudgetAnnualBudget | null>(null)
const form = ref({
  year: currentYear,
  program_id: 0,
  budget_plan: 0,
  budget_approved: 0,
  distribution_type: 'flat' as 'flat' | 'manual',
  plan_m01: 0,
  plan_m02: 0,
  plan_m03: 0,
  plan_m04: 0,
  plan_m05: 0,
  plan_m06: 0,
  plan_m07: 0,
  plan_m08: 0,
  plan_m09: 0,
  plan_m10: 0,
  plan_m11: 0,
  plan_m12: 0,
  notes: ''
})

// Detail modal
const showDetailModal = ref(false)
const detailBudget = ref<BudgetAnnualBudget | null>(null)

// Delete modal
const showDeleteModal = ref(false)
const budgetToDelete = ref<BudgetAnnualBudget | null>(null)

const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [bRes, pRes, cRes] = await Promise.all([
      budgetApi.getAnnualBudgets({ year: selectedYear.value, category_id: selectedCategory.value || undefined }),
      budgetApi.getPrograms({ status: 'Aktif' }),
      budgetApi.getCategories({ status: 'Aktif' })
    ])
    annualBudgets.value = bRes
    programs.value = pRes
    categories.value = cRes
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat data budget tahunan'
  } finally {
    loading.value = false
  }
}

watch([selectedYear, selectedCategory], () => {
  loadData()
})

onMounted(() => {
  loadData()
})

// Sum of manual distribution months
const manualMonthsSum = computed(() => {
  return (
    Number(form.value.plan_m01 || 0) +
    Number(form.value.plan_m02 || 0) +
    Number(form.value.plan_m03 || 0) +
    Number(form.value.plan_m04 || 0) +
    Number(form.value.plan_m05 || 0) +
    Number(form.value.plan_m06 || 0) +
    Number(form.value.plan_m07 || 0) +
    Number(form.value.plan_m08 || 0) +
    Number(form.value.plan_m09 || 0) +
    Number(form.value.plan_m10 || 0) +
    Number(form.value.plan_m11 || 0) +
    Number(form.value.plan_m12 || 0)
  )
})

const manualDiff = computed(() => {
  return manualMonthsSum.value - Number(form.value.budget_approved || 0)
})

// Auto distribute flat when switcher is 'flat'
function onDistributionTypeChange() {
  if (form.value.distribution_type === 'flat') {
    const approved = Number(form.value.budget_approved) || 0
    const monthly = Math.floor(approved / 12)
    const remainder = approved - (monthly * 11)

    form.value.plan_m01 = monthly
    form.value.plan_m02 = monthly
    form.value.plan_m03 = monthly
    form.value.plan_m04 = monthly
    form.value.plan_m05 = monthly
    form.value.plan_m06 = monthly
    form.value.plan_m07 = monthly
    form.value.plan_m08 = monthly
    form.value.plan_m09 = monthly
    form.value.plan_m10 = monthly
    form.value.plan_m11 = monthly
    form.value.plan_m12 = remainder
  }
}

// When budget_approved changes and type is 'flat', auto re-calculate
watch(() => form.value.budget_approved, () => {
  if (form.value.distribution_type === 'flat') {
    onDistributionTypeChange()
  }
})

function openModal(b?: BudgetAnnualBudget) {
  if (b) {
    editingBudget.value = b
    form.value = {
      year: b.year,
      program_id: b.program_id,
      budget_plan: b.budget_plan,
      budget_approved: b.budget_approved,
      distribution_type: b.distribution_type,
      plan_m01: b.plan_m01,
      plan_m02: b.plan_m02,
      plan_m03: b.plan_m03,
      plan_m04: b.plan_m04,
      plan_m05: b.plan_m05,
      plan_m06: b.plan_m06,
      plan_m07: b.plan_m07,
      plan_m08: b.plan_m08,
      plan_m09: b.plan_m09,
      plan_m10: b.plan_m10,
      plan_m11: b.plan_m11,
      plan_m12: b.plan_m12,
      notes: b.notes || ''
    }
  } else {
    editingBudget.value = null
    const firstProg = programs.value[0]?.id || 0
    form.value = {
      year: selectedYear.value,
      program_id: firstProg,
      budget_plan: 0,
      budget_approved: 0,
      distribution_type: 'flat',
      plan_m01: 0,
      plan_m02: 0,
      plan_m03: 0,
      plan_m04: 0,
      plan_m05: 0,
      plan_m06: 0,
      plan_m07: 0,
      plan_m08: 0,
      plan_m09: 0,
      plan_m10: 0,
      plan_m11: 0,
      plan_m12: 0,
      notes: ''
    }
  }
  showModal.value = true
}

async function saveBudget() {
  if (!form.value.program_id) {
    errorMessage.value = 'Program Kerja wajib dipilih'
    return
  }
  if (form.value.budget_approved <= 0) {
    errorMessage.value = 'Budget Disetujui harus lebih besar dari 0'
    return
  }

  // Validate manual distribution sum
  if (form.value.distribution_type === 'manual') {
    if (Math.abs(manualDiff.value) > 1) {
      errorMessage.value = `Total alokasi 12 bulan (${formatCurrency(manualMonthsSum.value)}) harus sama dengan Budget Disetujui (${formatCurrency(form.value.budget_approved)}). Selisih: ${formatCurrency(manualDiff.value)}`
      return
    }
  }

  actionLoading.value = true
  errorMessage.value = ''
  try {
    if (editingBudget.value) {
      await budgetApi.updateAnnualBudget(editingBudget.value.id, form.value)
      successMessage.value = 'Budget tahunan berhasil diperbarui'
    } else {
      await budgetApi.createAnnualBudget(form.value)
      successMessage.value = 'Budget tahunan berhasil ditambahkan'
    }
    showModal.value = false
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan budget tahunan'
  } finally {
    actionLoading.value = false
  }
}

function viewDetail(b: BudgetAnnualBudget) {
  detailBudget.value = b
  showDetailModal.value = true
}

function confirmDelete(b: BudgetAnnualBudget) {
  budgetToDelete.value = b
  showDeleteModal.value = true
}

async function executeDelete() {
  if (!budgetToDelete.value) return
  actionLoading.value = true
  try {
    await budgetApi.deleteAnnualBudget(budgetToDelete.value.id)
    successMessage.value = `Budget ${budgetToDelete.value.budget_id} berhasil dihapus`
    showDeleteModal.value = false
    budgetToDelete.value = null
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menghapus budget tahunan'
  } finally {
    actionLoading.value = false
  }
}

// Summary stats
const totalPlan = computed(() => annualBudgets.value.reduce((sum, b) => sum + Number(b.budget_plan), 0))
const totalApproved = computed(() => annualBudgets.value.reduce((sum, b) => sum + Number(b.budget_approved), 0))

// Filtered budgets
const filteredBudgets = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return annualBudgets.value.filter(b => {
    const matchSearch =
      b.budget_id.toLowerCase().includes(q) ||
      (b.program?.name && b.program.name.toLowerCase().includes(q)) ||
      (b.program?.program_id && b.program.program_id.toLowerCase().includes(q)) ||
      (b.program?.pic && b.program.pic.toLowerCase().includes(q))
    return matchSearch
  })
})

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
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Budget Tahunan Marketing"
      subtitle="Plafon anggaran kerja per program dan alokasi rencana 12 bulan"
      :totalCount="annualBudgets.length"
      totalLabel="Program Terdaftar"
    >
      <template #actions>
        <button
          @click="openModal()"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Budget</span>
        </button>
      </template>

      <template #right>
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

    <!-- 3 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <CircleDollarSign class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Usulan (Plan) {{ selectedYear }}</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ formatCompact(totalPlan) }}</div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">{{ formatCurrency(totalPlan) }}</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Disetujui (Approved) {{ selectedYear }}</div>
          <div class="text-2xl font-semibold text-red-600 dark:text-red-400 mt-0.5">{{ formatCompact(totalApproved) }}</div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">{{ formatCurrency(totalApproved) }}</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Program Kerja Terdaftar</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ annualBudgets.length }} <span class="text-xs font-normal text-slate-400">Program</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Tahun anggaran {{ selectedYear }}</div>
        </div>
      </div>
    </div>

    <!-- Filter & Mode Switcher Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari Budget ID, program, atau PIC..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <!-- Year filter -->
        <select
          v-model="selectedYear"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option v-for="y in yearOptions" :key="y" :value="y">Tahun Anggaran {{ y }}</option>
        </select>

        <!-- Category filter -->
        <select
          v-model="selectedCategory"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Divisi</option>
          <option value="ATL">ATL (Above The Line)</option>
          <option value="BTL">BTL (Below The Line)</option>
          <option value="OTH">OTH (Others)</option>
        </select>
      </div>
    </div>

    <!-- Budgets Table Container -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <CircleDollarSign class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Pagu Anggaran Kerja</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Alokasi anggaran tahunan per divisi dan program kerja</p>
          </div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <th class="py-3 px-4">Budget ID</th>
              <th class="py-3 px-4">Divisi & Sub Divisi</th>
              <th class="py-3 px-4">Program Kerja</th>
              <th class="py-3 px-4">PIC</th>
              <th class="py-3 px-4 text-right">Rencana (Plan)</th>
              <th class="py-3 px-4 text-right">Disetujui (Approved)</th>
              <th class="py-3 px-4 text-center">Distribusi</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="b in filteredBudgets"
              :key="b.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-3 px-4 font-mono font-semibold text-xs text-red-600 dark:text-red-400">
                {{ b.budget_id }}
              </td>
              <td class="py-3 px-4">
                <div class="flex items-center gap-1.5">
                  <span class="px-1.5 py-0.5 text-xs font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {{ b.program?.subcategory?.category_id || '-' }}
                  </span>
                  <span class="text-xs text-slate-500 dark:text-slate-400">{{ b.program?.subcategory_id }}</span>
                </div>
              </td>
              <td class="py-3 px-4">
                <div class="font-semibold text-slate-900 dark:text-white">{{ b.program?.name }}</div>
                <div class="text-xs font-mono text-slate-400">{{ b.program?.program_id }}</div>
              </td>
              <td class="py-3 px-4 text-xs font-medium text-slate-600 dark:text-slate-300">{{ b.program?.pic || '-' }}</td>
              <td class="py-3 px-4 text-right text-slate-500 text-xs dark:text-slate-400">{{ formatCurrency(b.budget_plan) }}</td>
              <td class="py-3 px-4 text-right font-semibold text-slate-900 dark:text-white">{{ formatCurrency(b.budget_approved) }}</td>
              <td class="py-3 px-4 text-center">
                <span
                  :class="[
                    'text-[11px] font-semibold px-2 py-0.5 rounded-full',
                    b.distribution_type === 'flat'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'bg-violet-100 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300'
                  ]"
                >
                  {{ b.distribution_type === 'flat' ? 'Merata (12 Bln)' : 'Manual' }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    @click="viewDetail(b)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                    title="Lihat Alokasi Bulanan"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="openModal(b)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                    title="Edit Budget"
                  >
                    <Edit2 class="w-4 h-4" />
                  </button>
                  <button
                    @click="confirmDelete(b)"
                    class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Hapus Budget"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredBudgets.length">
              <td colspan="8" class="py-8 text-center text-slate-400 text-sm">
                Tidak ada data budget tahunan pada tahun {{ selectedYear }}.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ================= MODAL: CREATE / EDIT BUDGET TAHUNAN ================= -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-2xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ editingBudget ? 'Edit Budget Tahunan' : 'Tambah Budget Tahunan Baru' }}
          </h3>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveBudget" class="space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tahun Anggaran *</label>
              <input
                v-model.number="form.year"
                type="number"
                required
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-[#C8102E] font-semibold"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Program Kerja *</label>
              <select
                v-model.number="form.program_id"
                required
                :disabled="Boolean(editingBudget)"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-[#C8102E] disabled:opacity-60"
              >
                <option value="0" disabled>Pilih Program Kerja</option>
                <option v-for="p in programs" :key="p.id" :value="p.id">
                  [{{ p.program_id }}] {{ p.name }}
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Budget Plan (Usulan) Rp</label>
              <input
                v-model.number="form.budget_plan"
                type="number"
                step="100000"
                required
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Budget Approved (Disetujui) Rp *</label>
              <input
                v-model.number="form.budget_approved"
                type="number"
                step="100000"
                required
                class="w-full px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <!-- Distribution Type Switcher -->
          <div class="space-y-2">
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Metode Distribusi 12 Bulan *</label>
            <div class="grid grid-cols-2 gap-3">
              <label
                :class="[
                  'flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all',
                  form.distribution_type === 'flat'
                    ? 'border-red-600 bg-red-50/40 dark:bg-red-950/20 text-red-700 dark:text-red-400 font-semibold'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                ]"
              >
                <input
                  type="radio"
                  v-model="form.distribution_type"
                  value="flat"
                  @change="onDistributionTypeChange"
                  class="text-red-600 focus:ring-red-500 text-slate-800 dark:text-slate-100"
                />
                <span class="text-xs">Distribusi Rata (Bagi 12)</span>
              </label>

              <label
                :class="[
                  'flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all',
                  form.distribution_type === 'manual'
                    ? 'border-red-600 bg-red-50/40 dark:bg-red-950/20 text-red-700 dark:text-red-400 font-semibold'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                ]"
              >
                <input
                  type="radio"
                  v-model="form.distribution_type"
                  value="manual"
                  class="text-red-600 focus:ring-red-500 text-slate-800 dark:text-slate-100"
                />
                <span class="text-xs">Distribusi Manual per Bulan</span>
              </label>
            </div>
          </div>

          <!-- Monthly Inputs Grid -->
          <div class="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">Rencana Alokasi Bulanan (Jan - Des)</span>
              <div class="text-xs">
                <span class="text-slate-500 dark:text-slate-400">Total Distribusi: </span>
                <span class="font-semibold text-slate-900 dark:text-white">{{ formatCurrency(manualMonthsSum) }}</span>
                <span
                  v-if="form.distribution_type === 'manual'"
                  :class="[
                    'ml-2 font-semibold px-2 py-0.5 rounded text-[11px]',
                    Math.abs(manualDiff) <= 1
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                  ]"
                >
                  {{ Math.abs(manualDiff) <= 1 ? 'Sesuai' : `Selisih: ${formatCurrency(manualDiff)}` }}
                </span>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div v-for="(mName, idx) in monthNames" :key="idx" class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">{{ mName }}</label>
                <input
                  v-model.number="form[`plan_m${String(idx + 1).padStart(2, '0')}` as keyof typeof form]"
                  type="number"
                  step="50000"
                  :readonly="form.distribution_type === 'flat'"
                  :class="[
                    'w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500',
                    form.distribution_type === 'flat' ? 'bg-slate-50 dark:bg-slate-850 opacity-80 cursor-not-allowed' : ''
                  ]"
                />
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan</label>
            <textarea
              v-model="form.notes"
              rows="2"
              placeholder="Catatan tambahan alokasi budget..."
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            ></textarea>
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
              {{ actionLoading ? 'Menyimpan...' : 'Simpan Budget' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: DETAIL BULANAN ================= -->
    <div v-if="showDetailModal && detailBudget" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-xl w-full p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Rincian Rencana Bulanan</h3>
            <p class="text-xs text-slate-500 font-mono dark:text-slate-400">{{ detailBudget.budget_id }} - {{ detailBudget.program?.name }}</p>
          </div>
          <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
          <div><span class="text-slate-500 dark:text-slate-400">Tahun:</span> <strong class="text-slate-900 dark:text-white">{{ detailBudget.year }}</strong></div>
          <div><span class="text-slate-500 dark:text-slate-400">Tipe:</span> <strong class="text-slate-900 dark:text-white">{{ detailBudget.distribution_type === 'flat' ? 'Merata (12 Bln)' : 'Manual' }}</strong></div>
          <div><span class="text-slate-500 dark:text-slate-400">Budget Plan:</span> <strong class="text-slate-900 dark:text-white">{{ formatCurrency(detailBudget.budget_plan) }}</strong></div>
          <div><span class="text-slate-500 dark:text-slate-400">Budget Approved:</span> <strong class="text-red-600 dark:text-red-400">{{ formatCurrency(detailBudget.budget_approved) }}</strong></div>
        </div>

        <!-- 12 Months breakdown table -->
        <div class="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-50 dark:bg-slate-800 font-semibold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="py-2 px-3">Bulan</th>
                <th class="py-2 px-3 text-right">Rencana Alokasi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="(mName, idx) in monthNames" :key="idx" class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td class="py-1.5 px-3 font-medium text-slate-700 dark:text-slate-300">{{ mName }}</td>
                <td class="py-1.5 px-3 text-right font-mono font-medium text-slate-900 dark:text-white">
                  {{ formatCurrency(detailBudget[`plan_m${String(idx + 1).padStart(2, '0')}` as keyof typeof detailBudget] as number) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-end pt-2">
          <button
            @click="showDetailModal = false"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs dark:hover:bg-slate-800 dark:text-slate-300"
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
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Hapus Budget Tahunan?</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Budget <strong>{{ budgetToDelete?.budget_id }}</strong> akan dihapus permanen jika belum ada transaksi invoice atau pengajuan kegiatan terkait.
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
  </div>
</template>