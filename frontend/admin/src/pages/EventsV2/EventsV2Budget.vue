<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Receipt,
  Plus,
  Minus,
  Download,
  Search,
  RotateCcw,
  RefreshCw,
  Pencil,
  AlertCircle,
} from 'lucide-vue-next'
import {
  eventsV2Api,
  type BudgetAccountSummary,
  type BudgetAccountItem,
  type BudgetTransactionItem,
  type MonthlyCashflowItem,
  type EventV2ApiItem,
} from '../../services/eventsV2Api'
import { formatRupiahId } from '../../data/eventsV2Mock'

const fiscalYear = ref<number>(new Date().getFullYear())
const staffFilter = ref<string>('')
const allowedStaffCodes = ref<string[]>(['staff_event_1', 'staff_event_2'])
const isSuperAdmin = ref(false)

const summary = ref<BudgetAccountSummary>({
  fiscal_year: fiscalYear.value,
  initial_balance: 0,
  total_in: 0,
  total_out: 0,
  current_balance: 0,
  transaction_count: 0,
})
const comparison = ref<BudgetAccountItem[]>([])
const monthlyCashflow = ref<MonthlyCashflowItem[]>([])
const transactions = ref<BudgetTransactionItem[]>([])
const eventsList = ref<EventV2ApiItem[]>([])

const loading = ref(false)
const errorMsg = ref('')

// Mutasi filters
const trxTypeFilter = ref('')
const trxEventFilter = ref('')
const dateFrom = ref('')
const dateTo = ref('')
const searchQuery = ref('')

// Modals
const showTopUpModal = ref(false)
const showExpenseModal = ref(false)
const showAdjustBalanceModal = ref(false)
const adjustBalanceForm = ref({
  new_balance: 0,
  reason: 'Penyesuaian Saldo oleh Super Admin',
  is_initial: false,
})
const showEditModal = ref(false)
const submitting = ref(false)
const modalError = ref('')

const editingTrx = ref<BudgetTransactionItem | null>(null)
const editForm = ref({
  transaction_date: '',
  amount: 0,
  category: '',
  description: '',
  event_id: '' as string | number,
})

const topUpForm = ref({
  staff_code: 'national',
  amount: 0,
  transaction_date: new Date().toISOString().slice(0, 10),
  description: '',
  category: 'Tambah Anggaran',
})

const expenseForm = ref({
  staff_code: 'staff_event_1',
  event_id: '',
  amount: 0,
  transaction_date: new Date().toISOString().slice(0, 10),
  category: 'Produksi Booth',
  description: '',
  proof: null as File | null,
})

const maxCashflow = computed(() => {
  const vals = monthlyCashflow.value.flatMap((m) => [m.total_in, m.total_out])
  return Math.max(1, ...vals)
})

async function loadAll() {
  loading.value = true
  errorMsg.value = ''
  try {
    const [dash, trxRes, evRes] = await Promise.all([
      eventsV2Api.getBudgetDashboard({
        fiscal_year: fiscalYear.value,
        staff_code: staffFilter.value || undefined,
      }),
      eventsV2Api.getTransactions({
        fiscal_year: fiscalYear.value,
        staff_code: staffFilter.value || undefined,
        type: trxTypeFilter.value || undefined,
        event_id: trxEventFilter.value || undefined,
        date_from: dateFrom.value || undefined,
        date_to: dateTo.value || undefined,
        search: searchQuery.value || undefined,
        per_page: 100,
      }),
      eventsV2Api.getEvents({ per_page: 200 }),
    ])

    summary.value = dash.summary
    comparison.value = dash.comparison || []
    monthlyCashflow.value = dash.monthly_cashflow || []
    allowedStaffCodes.value = dash.allowed_staff_codes || ['staff_event_1', 'staff_event_2']
    isSuperAdmin.value = Boolean(dash.is_super_admin)
    if (allowedStaffCodes.value.length === 1) {
      expenseForm.value.staff_code = allowedStaffCodes.value[0]
    }
    transactions.value = trxRes?.data ?? []
    eventsList.value = evRes?.data?.data ?? evRes?.data ?? evRes ?? []
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message || 'Gagal memuat data Budget Control dari API.'
  } finally {
    loading.value = false
  }
}

onMounted(loadAll)
watch([fiscalYear, staffFilter, trxTypeFilter, trxEventFilter, dateFrom, dateTo], loadAll)

async function submitAdjustBalance() {
  modalError.value = ''
  if (adjustBalanceForm.value.new_balance < 0) {
    modalError.value = 'Saldo baru tidak boleh negatif.'
    return
  }
  submitting.value = true
  try {
    await eventsV2Api.adjustBudgetBalance({
      fiscal_year: fiscalYear.value,
      new_balance: Number(adjustBalanceForm.value.new_balance),
      reason: adjustBalanceForm.value.reason.trim() || undefined,
      is_initial: adjustBalanceForm.value.is_initial,
    })
    showAdjustBalanceModal.value = false
    await loadAll()
  } catch (err: any) {
    modalError.value = err?.response?.data?.message || 'Gagal menyesuaikan saldo.'
  } finally {
    submitting.value = false
  }
}

async function submitTopUp() {
  modalError.value = ''
  if (!topUpForm.value.amount || topUpForm.value.amount <= 0 || !topUpForm.value.description.trim()) {
    modalError.value = 'Nominal dan keterangan wajib diisi.'
    return
  }
  submitting.value = true
  try {
    await eventsV2Api.topUpBudget({
      fiscal_year: fiscalYear.value,
      staff_code: topUpForm.value.staff_code,
      amount: Number(topUpForm.value.amount),
      transaction_date: topUpForm.value.transaction_date,
      description: topUpForm.value.description.trim(),
      category: topUpForm.value.category,
      idempotency_key: `TOPUP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    })
    showTopUpModal.value = false
    topUpForm.value.amount = 0
    topUpForm.value.description = ''
    await loadAll()
  } catch (err: any) {
    modalError.value = err?.response?.data?.message || 'Gagal menambahkan anggaran.'
  } finally {
    submitting.value = false
  }
}

async function submitExpense() {
  modalError.value = ''
  if (!expenseForm.value.event_id || !expenseForm.value.amount || expenseForm.value.amount <= 0 || !expenseForm.value.description.trim()) {
    modalError.value = 'Event terkait, nominal, dan deskripsi pengeluaran wajib diisi.'
    return
  }
  submitting.value = true
  try {
    const fd = new FormData()
    fd.append('fiscal_year', String(fiscalYear.value))
    fd.append('staff_code', expenseForm.value.staff_code)
    fd.append('event_id', String(expenseForm.value.event_id))
    fd.append('amount', String(expenseForm.value.amount))
    fd.append('transaction_date', expenseForm.value.transaction_date)
    fd.append('category', expenseForm.value.category)
    fd.append('description', expenseForm.value.description.trim())
    fd.append('idempotency_key', `EXP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`)
    if (expenseForm.value.proof) {
      fd.append('proof', expenseForm.value.proof)
    }
    await eventsV2Api.recordExpense(fd)
    showExpenseModal.value = false
    expenseForm.value.amount = 0
    expenseForm.value.description = ''
    expenseForm.value.proof = null
    await loadAll()
  } catch (err: any) {
    modalError.value = err?.response?.data?.message || 'Gagal mencatat pengeluaran.'
  } finally {
    submitting.value = false
  }
}

async function handleReverse(trx: BudgetTransactionItem) {
  const reason = window.prompt(`Masukkan alasan pembatalan (reversal) untuk transaksi ${trx.transaction_code}:`)
  if (!reason || !reason.trim()) return
  try {
    await eventsV2Api.reverseTransaction(trx.id, reason.trim())
    await loadAll()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal melakukan reversal transaksi.')
  }
}

function openEditModal(trx: BudgetTransactionItem) {
  editingTrx.value = trx
  editForm.value = {
    transaction_date: String(trx.transaction_date).slice(0, 10),
    amount: Number(trx.amount),
    category: trx.category || '',
    description: trx.description || '',
    event_id: trx.event_id ?? '',
  }
  modalError.value = ''
  showEditModal.value = true
}

async function submitEdit() {
  if (!editingTrx.value) return
  if (!editForm.value.amount || editForm.value.amount <= 0) {
    modalError.value = 'Nominal harus lebih dari 0.'
    return
  }
  if (!editForm.value.description.trim()) {
    modalError.value = 'Keterangan wajib diisi.'
    return
  }
  if (editingTrx.value.type === 'OUT' && !editForm.value.event_id) {
    modalError.value = 'Event terkait wajib dipilih.'
    return
  }
  submitting.value = true
  modalError.value = ''
  try {
    await eventsV2Api.updateTransaction(editingTrx.value.id, {
      transaction_date: editForm.value.transaction_date,
      amount: Number(editForm.value.amount),
      category: editForm.value.category,
      description: editForm.value.description.trim(),
      event_id: editingTrx.value.type === 'OUT' ? Number(editForm.value.event_id) : undefined,
    })
    showEditModal.value = false
    editingTrx.value = null
    await loadAll()
  } catch (err: any) {
    modalError.value = err?.response?.data?.message || 'Gagal memperbarui transaksi.'
  } finally {
    submitting.value = false
  }
}

function exportCsv() {
  const url = eventsV2Api.exportTransactionsUrl({
    fiscal_year: fiscalYear.value,
    staff_code: staffFilter.value,
    type: trxTypeFilter.value,
    event_id: trxEventFilter.value,
    date_from: dateFrom.value,
    date_to: dateTo.value,
    search: searchQuery.value,
  })
  window.open(url, '_blank')
}
</script>

<template>
  <div class="space-y-5">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">Budget Control — Saldo Anggaran</h1>
        <p class="text-xs text-gray-500">Sistem rekening saldo anggaran tahunan Staff Event 1 (Barat) &amp; Staff Event 2 (Timur).</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select v-model.number="fiscalYear" class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold">
          <option :value="2025">Tahun 2025</option>
          <option :value="2026">Tahun 2026</option>
          <option :value="2027">Tahun 2027</option>
        </select>

        <select v-if="allowedStaffCodes.length > 1" v-model="staffFilter" class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold">
          <option value="">Semua Area (Nasional)</option>
          <option value="staff_event_1">Staff Event 1 (Barat)</option>
          <option value="staff_event_2">Staff Event 2 (Timur)</option>
        </select>

        <button v-if="isSuperAdmin" @click="modalError = ''; showTopUpModal = true" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700">
          <Plus class="w-4 h-4" /> Tambah Anggaran
        </button>

        <button @click="modalError = ''; showExpenseModal = true" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700">
          <Minus class="w-4 h-4" /> Catat Pengeluaran
        </button>
      </div>
    </div>

    <div v-if="errorMsg" class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between">
      <span>{{ errorMsg }}</span>
      <button @click="loadAll" class="px-3 py-1 rounded bg-red-600 text-white font-semibold">Muat Ulang</button>
    </div>

    <!-- ATM Dashboard Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <div class="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 shadow-md">
        <div class="flex items-center justify-between text-xs text-slate-300">
          <span>Saldo Tersedia</span>
          <div class="flex items-center gap-2">
            <button
              v-if="isSuperAdmin"
              @click="modalError = ''; adjustBalanceForm.new_balance = summary.current_balance; showAdjustBalanceModal = true"
              class="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-medium text-white"
            >
              Edit
            </button>
            <Wallet class="w-4 h-4 text-emerald-400" />
          </div>
        </div>
        <div class="text-lg font-bold mt-2">{{ formatRupiahId(summary.current_balance) }}</div>
        <div class="text-[11px] text-slate-400 mt-1">Tahun Anggaran {{ fiscalYear }}</div>
      </div>

      <div class="rounded-2xl bg-white border border-gray-200 p-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>Total Anggaran Masuk</span>
          <ArrowDownLeft class="w-4 h-4 text-emerald-600" />
        </div>
        <div class="text-lg font-bold text-emerald-700 mt-2">{{ formatRupiahId(summary.total_in) }}</div>
      </div>

      <div class="rounded-2xl bg-white border border-gray-200 p-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>Total Pengeluaran</span>
          <ArrowUpRight class="w-4 h-4 text-red-600" />
        </div>
        <div class="text-lg font-bold text-red-600 mt-2">{{ formatRupiahId(summary.total_out) }}</div>
      </div>

      <div class="rounded-2xl bg-white border border-gray-200 p-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>Saldo Awal Tahun</span>
          <div class="flex items-center gap-2">
            <button
              v-if="isSuperAdmin"
              @click="modalError = ''; adjustBalanceForm.is_initial = true; adjustBalanceForm.new_balance = summary.initial_balance; adjustBalanceForm.reason = 'Set Saldo Awal Tahun oleh Super Admin'; showAdjustBalanceModal = true"
              class="px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-[11px] font-medium text-gray-700"
            >
              Edit
            </button>
            <Landmark class="w-4 h-4 text-blue-600" />
          </div>
        </div>
        <div class="text-lg font-bold text-gray-900 mt-2">{{ formatRupiahId(summary.initial_balance) }}</div>
      </div>

      <div class="rounded-2xl bg-white border border-gray-200 p-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>Jumlah Transaksi</span>
          <Receipt class="w-4 h-4 text-gray-600" />
        </div>
        <div class="text-lg font-bold text-gray-900 mt-2">{{ summary.transaction_count }}</div>
      </div>
    </div>

    <!-- Comparison & Cashflow Chart -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <!-- Monthly Cashflow Bar Chart -->
      <div class="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-4">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-bold text-gray-900">Arus Kas Anggaran Bulanan ({{ fiscalYear }})</h2>
          <div class="flex items-center gap-3 text-[11px]">
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-emerald-500"></span> Masuk</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-red-500"></span> Keluar</span>
          </div>
        </div>
        <div class="grid grid-cols-12 gap-2 items-end h-36 pt-2">
          <div v-for="m in monthlyCashflow" :key="m.month" class="flex flex-col items-center gap-1 h-full justify-end">
            <div class="w-full flex items-end justify-center gap-0.5 h-28">
              <div
                class="w-2.5 bg-emerald-500 rounded-t transition-all"
                :style="{ height: `${Math.max(2, (m.total_in / maxCashflow) * 100)}%` }"
                :title="`Masuk: ${formatRupiahId(m.total_in)}`"
              ></div>
              <div
                class="w-2.5 bg-red-500 rounded-t transition-all"
                :style="{ height: `${Math.max(2, (m.total_out / maxCashflow) * 100)}%` }"
                :title="`Keluar: ${formatRupiahId(m.total_out)}`"
              ></div>
            </div>
            <span class="text-[10px] text-gray-500">{{ m.label }}</span>
          </div>
        </div>
      </div>

      <!-- National Comparison -->
      <div v-if="comparison.length > 0" class="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
        <h2 class="text-sm font-bold text-gray-900">Perbandingan Saldo Area</h2>
        <div v-for="acc in comparison" :key="acc.staff_code" class="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-gray-800">{{ acc.staff_name }}</span>
            <span class="text-[11px] text-gray-500">{{ acc.area }}</span>
          </div>
          <div class="text-sm font-bold text-slate-900">{{ formatRupiahId(Number(acc.current_balance)) }}</div>
          <div class="flex justify-between text-[11px] text-gray-500">
            <span class="text-emerald-700">Masuk: {{ formatRupiahId(Number(acc.total_in)) }}</span>
            <span class="text-red-600">Keluar: {{ formatRupiahId(Number(acc.total_out)) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Riwayat Mutasi Saldo -->
    <div class="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div class="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-sm font-bold text-gray-900">Riwayat Mutasi Saldo</h2>
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative">
            <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            <input
              v-model="searchQuery"
              @keyup.enter="loadAll"
              type="text"
              placeholder="Cari ID / keterangan..."
              class="pl-8 pr-3 py-1.5 rounded-lg border border-gray-200 text-xs"
            />
          </div>
          <select v-model="trxTypeFilter" class="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs">
            <option value="">Semua Jenis</option>
            <option value="IN">Uang Masuk</option>
            <option value="OUT">Uang Keluar</option>
            <option value="REVERSAL">Reversal</option>
          </select>
          <select v-model="trxEventFilter" class="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs max-w-[180px]">
            <option value="">Semua Event</option>
            <option v-for="ev in eventsList" :key="ev.id" :value="ev.id">{{ ev.code }} — {{ ev.name }}</option>
          </select>
          <input v-model="dateFrom" type="date" class="rounded-lg border border-gray-200 px-2 py-1.5 text-xs" />
          <input v-model="dateTo" type="date" class="rounded-lg border border-gray-200 px-2 py-1.5 text-xs" />
          <button @click="exportCsv" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold hover:bg-gray-50">
            <Download class="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      <div v-if="loading" class="p-8 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
        <RefreshCw class="w-4 h-4 animate-spin" /> Memuat mutasi...
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
            <tr>
              <th class="px-4 py-3">Tanggal</th>
              <th class="px-4 py-3">ID Transaksi</th>
              <th class="px-4 py-3">Jenis</th>
              <th class="px-4 py-3">Keterangan</th>
              <th class="px-4 py-3">Event Terkait</th>
              <th class="px-4 py-3 text-right">Nominal Masuk</th>
              <th class="px-4 py-3 text-right">Nominal Keluar</th>
              <th class="px-4 py-3 text-right">Saldo Akhir</th>
              <th class="px-4 py-3">Pengguna</th>
              <th class="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="transactions.length === 0">
              <td colspan="10" class="px-4 py-8 text-center text-gray-400">Belum ada transaksi mutasi pada periode ini.</td>
            </tr>
            <tr v-for="trx in transactions" :key="trx.id" class="hover:bg-gray-50/70">
              <td class="px-4 py-3 whitespace-nowrap">{{ trx.transaction_date?.slice(0, 10) }}</td>
              <td class="px-4 py-3 font-mono font-semibold text-gray-800">{{ trx.transaction_code }}</td>
              <td class="px-4 py-3">
                <span
                  class="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  :class="trx.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : trx.type === 'OUT' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'"
                >
                  {{ trx.type === 'IN' ? 'Masuk' : trx.type === 'OUT' ? 'Keluar' : 'Reversal' }}
                </span>
              </td>
              <td class="px-4 py-3 max-w-[240px]">
                <div class="font-medium text-gray-800">{{ trx.description }}</div>
                <div class="text-[11px] text-gray-400">{{ trx.category }}</div>
              </td>
              <td class="px-4 py-3">{{ trx.event ? `${trx.event.code} — ${trx.event.name}` : '-' }}</td>
              <td class="px-4 py-3 text-right font-semibold text-emerald-700">
                {{ trx.type !== 'OUT' ? formatRupiahId(Number(trx.amount)) : '-' }}
              </td>
              <td class="px-4 py-3 text-right font-semibold text-red-600">
                {{ trx.type === 'OUT' ? formatRupiahId(Number(trx.amount)) : '-' }}
              </td>
              <td class="px-4 py-3 text-right font-bold text-gray-900">{{ formatRupiahId(Number(trx.balance_after)) }}</td>
              <td class="px-4 py-3">{{ trx.created_by_name }}</td>
              <td class="px-4 py-3 text-center">
                <div class="inline-flex items-center justify-center gap-1.5">
                  <button
                    v-if="trx.type !== 'REVERSAL' && !trx.is_reversed"
                    @click="openEditModal(trx)"
                    title="Edit Transaksi"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded border border-blue-200 text-[11px] text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil class="w-3 h-3" /> Edit
                  </button>
                  <button
                    v-if="trx.type === 'OUT' && !trx.is_reversed"
                    @click="handleReverse(trx)"
                    title="Batalkan / Reversal"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded border border-gray-200 text-[11px] text-gray-600 hover:bg-gray-100"
                  >
                    <RotateCcw class="w-3 h-3" /> Reverse
                  </button>
                  <span v-else-if="trx.is_reversed" class="text-[11px] text-gray-400 italic">Reversed</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Edit Saldo (Super Admin) -->
    <div v-if="showAdjustBalanceModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
        <h3 class="text-base font-bold text-gray-900">
          {{ adjustBalanceForm.is_initial ? `Edit Saldo Awal Tahun (${fiscalYear})` : `Edit Saldo Tersedia (${fiscalYear})` }}
        </h3>
        <div v-if="modalError" class="p-2.5 rounded-lg bg-red-50 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle class="w-4 h-4 shrink-0" /> {{ modalError }}
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Saldo Baru (Rp)</label>
            <input v-model.number="adjustBalanceForm.new_balance" type="number" min="0" class="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Keterangan Penyesuaian</label>
            <textarea v-model="adjustBalanceForm.reason" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="showAdjustBalanceModal = false" class="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold">Batal</button>
          <button @click="submitAdjustBalance" :disabled="submitting" class="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50">
            {{ submitting ? 'Menyimpan...' : 'Simpan Saldo' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Tambah Anggaran (Uang Masuk) -->
    <div v-if="showTopUpModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
        <h3 class="text-base font-bold text-gray-900">Tambah Anggaran (Uang Masuk)</h3>
        <div v-if="modalError" class="p-2.5 rounded-lg bg-red-50 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle class="w-4 h-4 shrink-0" /> {{ modalError }}
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Staff Event</label>
            <select v-model="topUpForm.staff_code" class="w-full rounded-lg border border-gray-300 px-3 py-2">
              <option value="national">Budget Nasional</option>
              <option v-if="allowedStaffCodes.includes('staff_event_1')" value="staff_event_1">Staff Event 1 (Barat)</option>
              <option v-if="allowedStaffCodes.includes('staff_event_2')" value="staff_event_2">Staff Event 2 (Timur)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Tanggal Transaksi</label>
            <input v-model="topUpForm.transaction_date" type="date" class="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Nominal Anggaran (Rp)</label>
            <input v-model.number="topUpForm.amount" type="number" min="1" class="w-full rounded-lg border border-gray-300 px-3 py-2 font-semibold" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Keterangan</label>
            <textarea v-model="topUpForm.description" rows="2" placeholder="Contoh: Tambahan anggaran event Q4" class="w-full rounded-lg border border-gray-300 px-3 py-2"></textarea>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="showTopUpModal = false" class="px-4 py-2 text-xs text-gray-600">Batal</button>
          <button @click="submitTopUp" :disabled="submitting" class="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700">
            {{ submitting ? 'Menyimpan...' : 'Simpan Anggaran' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Catat Pengeluaran (Uang Keluar) -->
    <div v-if="showExpenseModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
        <h3 class="text-base font-bold text-gray-900">Catat Pengeluaran Event (Uang Keluar)</h3>
        <div v-if="modalError" class="p-2.5 rounded-lg bg-red-50 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle class="w-4 h-4 shrink-0" /> {{ modalError }}
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Staff Event</label>
            <select v-model="expenseForm.staff_code" class="w-full rounded-lg border border-gray-300 px-3 py-2">
              <option v-if="allowedStaffCodes.includes('staff_event_1')" value="staff_event_1">Staff Event 1 (Barat)</option>
              <option v-if="allowedStaffCodes.includes('staff_event_2')" value="staff_event_2">Staff Event 2 (Timur)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Event Terkait *</label>
            <select v-model="expenseForm.event_id" class="w-full rounded-lg border border-gray-300 px-3 py-2">
              <option value="">-- Pilih Event --</option>
              <option v-for="ev in eventsList" :key="ev.id" :value="ev.id">{{ ev.code }} — {{ ev.name }}</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Tanggal Transaksi</label>
            <input v-model="expenseForm.transaction_date" type="date" class="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Kategori Pengeluaran</label>
            <input v-model="expenseForm.category" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Nominal (Rp)</label>
            <input v-model.number="expenseForm.amount" type="number" min="1" class="w-full rounded-lg border border-gray-300 px-3 py-2 font-semibold" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Deskripsi Pengeluaran</label>
            <textarea v-model="expenseForm.description" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2"></textarea>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="showExpenseModal = false" class="px-4 py-2 text-xs text-gray-600">Batal</button>
          <button @click="submitExpense" :disabled="submitting" class="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700">
            {{ submitting ? 'Menyimpan...' : 'Catat Pengeluaran' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Edit Transaksi Budget -->
    <div v-if="showEditModal && editingTrx" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
        <h3 class="text-base font-bold text-gray-900">
          Edit Transaksi ({{ editingTrx.transaction_code }})
        </h3>
        <div v-if="modalError" class="p-2.5 rounded-lg bg-red-50 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle class="w-4 h-4 shrink-0" /> {{ modalError }}
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Tanggal Transaksi</label>
            <input v-model="editForm.transaction_date" type="date" class="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div v-if="editingTrx.type === 'OUT'">
            <label class="block font-semibold mb-1">Event Terkait</label>
            <select v-model="editForm.event_id" class="w-full rounded-lg border border-gray-300 px-3 py-2">
              <option value="">-- Pilih Event --</option>
              <option v-for="ev in eventsList" :key="ev.id" :value="ev.id">{{ ev.code }} — {{ ev.name }}</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Kategori</label>
            <input v-model="editForm.category" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Nominal (Rp)</label>
            <input v-model.number="editForm.amount" type="number" min="1" class="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Keterangan</label>
            <textarea v-model="editForm.description" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2"></textarea>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="showEditModal = false" class="px-4 py-2 text-xs text-gray-600">Batal</button>
          <button @click="submitEdit" :disabled="submitting" class="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50">
            {{ submitting ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
