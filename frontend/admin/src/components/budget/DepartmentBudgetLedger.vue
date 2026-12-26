<template>
  <div class="space-y-5">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">{{ title }}</h1>
        <p class="text-xs text-gray-500">{{ subtitle }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select v-model.number="fiscalYear" class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold">
          <option :value="2025">Tahun 2025</option>
          <option :value="2026">Tahun 2026</option>
          <option :value="2027">Tahun 2027</option>
        </select>

        <button @click="openSubPosModal" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900">
          <Plus class="w-4 h-4" /> Tambah Sub-Pos
        </button>

        <button @click="openTopUp" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700">
          <Plus class="w-4 h-4" /> Tambah Anggaran
        </button>

        <button @click="openExpense" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700">
          <Minus class="w-4 h-4" /> Catat Pengeluaran
        </button>
      </div>
    </div>

    <div v-if="errorMsg" class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between">
      <span>{{ errorMsg }}</span>
      <button @click="fetchAll" class="px-3 py-1 rounded bg-red-600 text-white font-semibold">Muat Ulang</button>
    </div>

    <!-- ATM Dashboard Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <div class="relative rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 shadow-md cursor-pointer select-none" @click="showBalanceDropdown = !showBalanceDropdown">
        <div class="flex items-center justify-between text-xs text-slate-300">
          <span>Saldo Tersedia</span>
          <div class="flex items-center gap-1.5">
            <Wallet class="w-4 h-4 text-emerald-400" />
            <span class="text-[10px] text-slate-400">{{ showBalanceDropdown ? '▲' : '▼' }}</span>
          </div>
        </div>
        <div class="text-lg font-bold mt-2">{{ formatRp(summary.current_balance) }}</div>
        <div class="text-[11px] text-slate-400 mt-1">Tahun Anggaran {{ fiscalYear }} &bull; Klik untuk rincian</div>

        <div
          v-if="showBalanceDropdown"
          @click.stop
          class="absolute left-0 right-0 top-full mt-2 z-30 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-xl p-3 space-y-2 max-h-64 overflow-y-auto"
        >
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-100 dark:border-slate-800">
            Saldo Per Sub-Pos
          </div>
          <div v-if="comparison.length === 0" class="text-xs text-slate-400 py-2 text-center">Belum ada sub-pos</div>
          <div
            v-for="item in comparison"
            :key="item.sub_pos_code"
            class="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-50 dark:border-slate-800/60 last:border-0"
          >
            <span class="font-medium truncate">{{ item.sub_pos_name }}</span>
            <span class="font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">{{ formatRp(item.balance) }}</span>
          </div>
        </div>
      </div>

      <div class="rounded-2xl bg-white border border-gray-200 p-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>Total Anggaran Masuk</span>
          <ArrowDownLeft class="w-4 h-4 text-emerald-600" />
        </div>
        <div class="text-lg font-bold text-emerald-700 mt-2">{{ formatRp(summary.total_in) }}</div>
      </div>

      <div class="rounded-2xl bg-white border border-gray-200 p-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>Total Pengeluaran</span>
          <ArrowUpRight class="w-4 h-4 text-red-600" />
        </div>
        <div class="text-lg font-bold text-red-600 mt-2">{{ formatRp(summary.total_out) }}</div>
      </div>

      <div class="rounded-2xl bg-white border border-gray-200 p-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>Saldo Awal Tahun</span>
          <Landmark class="w-4 h-4 text-blue-600" />
        </div>
        <div class="text-lg font-bold text-gray-900 mt-2">{{ formatRp(summary.initial_balance) }}</div>
      </div>

      <div class="rounded-2xl bg-white border border-gray-200 p-4">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span>Jumlah Transaksi</span>
          <Receipt class="w-4 h-4 text-gray-600" />
        </div>
        <div class="text-lg font-bold text-gray-900 mt-2">{{ summary.transaction_count }}</div>
      </div>
    </div>

    <!-- Kotak-Kotak Sub-Pos -->
    <div v-if="comparison.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div
        v-for="item in comparison"
        :key="item.sub_pos_code"
        class="rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-2"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold text-gray-800 dark:text-slate-100 truncate">{{ item.sub_pos_name }}</span>
          <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">{{ item.sub_pos_code }}</span>
        </div>
        <div class="text-base font-bold text-slate-900 dark:text-white">{{ formatRp(item.balance) }}</div>
        <div class="flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400 pt-1 border-t border-gray-100 dark:border-slate-800">
          <span class="text-emerald-600">Masuk: {{ formatRp(item.total_in) }}</span>
          <span class="text-red-600">Keluar: {{ formatRp(item.total_out) }}</span>
        </div>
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
                :title="`Masuk: ${formatRp(m.total_in)}`"
              ></div>
              <div
                class="w-2.5 bg-red-500 rounded-t transition-all"
                :style="{ height: `${Math.max(2, (m.total_out / maxCashflow) * 100)}%` }"
                :title="`Keluar: ${formatRp(m.total_out)}`"
              ></div>
            </div>
            <span class="text-[10px] text-gray-500">{{ m.label }}</span>
          </div>
        </div>
      </div>

      <!-- Perbandingan Saldo Sub-Pos -->
      <div class="bg-white rounded-2xl border border-gray-200 p-4">
        <h2 class="text-sm font-bold text-gray-900 mb-3">Perbandingan Saldo Sub-Pos</h2>
        <div class="space-y-3 max-h-44 overflow-y-auto pr-1">
          <div v-for="item in comparison" :key="item.sub_pos_code" class="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
            <div class="flex items-center justify-between text-xs font-semibold text-gray-800">
              <span>{{ item.sub_pos_name }}</span>
              <span class="text-emerald-700">{{ formatRp(item.current_balance) }}</span>
            </div>
            <div class="mt-1 flex items-center justify-between text-[11px] text-gray-500">
              <span>Masuk: {{ formatRp(item.total_in) }}</span>
              <span>Keluar: {{ formatRp(item.total_out) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Riwayat Mutasi Saldo -->
    <div class="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div class="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-sm font-bold text-gray-900">Riwayat Mutasi Saldo</h2>
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative">
            <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            <input
              v-model="search"
              @keyup.enter="fetchTransactions(1)"
              type="text"
              placeholder="Cari kode / keterangan..."
              class="pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg w-48"
            />
          </div>
          <select v-model="typeFilter" @change="fetchTransactions(1)" class="px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white">
            <option value="">Semua Tipe</option>
            <option value="IN">Masuk (IN)</option>
            <option value="OUT">Keluar (OUT)</option>
          </select>
          <button @click="exportCsv" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100">
            <Download class="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 text-gray-500 uppercase text-[11px]">
            <tr>
              <th class="px-4 py-3">Tanggal & Kode</th>
              <th class="px-4 py-3">Sub-Pos</th>
              <th class="px-4 py-3">Tipe</th>
              <th class="px-4 py-3">Keterangan</th>
              <th class="px-4 py-3 text-right">Nominal</th>
              <th class="px-4 py-3 text-right">Saldo Akhir</th>
              <th class="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-8 text-center text-gray-400">Memuat data mutasi...</td>
            </tr>
            <tr v-else-if="transactions.length === 0">
              <td colspan="7" class="px-4 py-8 text-center text-gray-400">Belum ada mutasi saldo.</td>
            </tr>
            <tr v-for="trx in transactions" :key="trx.id" :class="trx.is_reversed ? 'opacity-50 bg-gray-50' : 'hover:bg-gray-50/70'">
              <td class="px-4 py-3">
                <div class="font-semibold text-gray-900">{{ formatDate(trx.transaction_date) }}</div>
                <div class="text-[11px] text-gray-400 font-mono">{{ trx.transaction_code }}</div>
              </td>
              <td class="px-4 py-3 text-gray-700">{{ trx.sub_pos_name || trx.sub_pos_code }}</td>
              <td class="px-4 py-3">
                <span :class="trx.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'" class="px-2 py-0.5 rounded-full text-[10px] font-bold">
                  {{ trx.type }} · {{ trx.category }}
                </span>
              </td>
              <td class="px-4 py-3 text-gray-700 max-w-xs">
                <div>{{ trx.description }}</div>
                <div v-if="trx.reference_no" class="text-[11px] text-gray-400">Ref: {{ trx.reference_no }}</div>
                <div v-if="trx.is_reversed" class="text-[11px] text-red-500">Dibatalkan: {{ trx.reversal_reason }}</div>
              </td>
              <td class="px-4 py-3 text-right font-bold" :class="trx.type === 'IN' ? 'text-emerald-600' : 'text-red-600'">
                {{ trx.type === 'IN' ? '+' : '-' }}{{ formatRp(trx.amount) }}
              </td>
              <td class="px-4 py-3 text-right font-semibold text-gray-900">
                {{ formatRp(trx.balance_after) }}
              </td>
              <td class="px-4 py-3 text-center">
                <div v-if="!trx.is_reversed && trx.category !== 'REVERSAL'" class="inline-flex items-center justify-center gap-1">
                  <button
                    @click="openEdit(trx)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 rounded-lg"
                  >
                    <Pencil class="w-3 h-3" /> Edit
                  </button>
                  <button
                    @click="openReverse(trx)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <RotateCcw class="w-3 h-3" /> Reversal
                  </button>
                </div>
                <span v-else class="text-[11px] text-gray-400">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="pagination.last_page > 1" class="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <span>Halaman {{ pagination.current_page }} dari {{ pagination.last_page }} ({{ pagination.total }} data)</span>
        <div class="flex gap-1">
          <button :disabled="pagination.current_page <= 1" @click="fetchTransactions(pagination.current_page - 1)" class="px-3 py-1 rounded-lg border border-gray-200 disabled:opacity-40">Prev</button>
          <button :disabled="pagination.current_page >= pagination.last_page" @click="fetchTransactions(pagination.current_page + 1)" class="px-3 py-1 rounded-lg border border-gray-200 disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>

    <!-- Modal Tambah Sub-Pos -->
    <div v-if="showSubPosModal" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 class="text-base font-bold text-slate-900">Tambah Sub-Pos Anggaran</h3>
          <button @click="showSubPosModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>
        <div class="p-5 space-y-4">
          <div v-if="subPosError" class="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{{ subPosError }}</div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Sub-Pos</label>
            <input
              v-model="newSubPosLabel"
              type="text"
              placeholder="Contoh: TikTok Ads"
              @keyup.enter="submitSubPos"
              class="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-slate-400"
            />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button @click="showSubPosModal = false" class="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200">Batal</button>
            <button @click="submitSubPos" :disabled="subPosSubmitting" class="px-4 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 disabled:opacity-50">
              {{ subPosSubmitting ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Top-Up / Expense -->
    <div v-if="modalMode" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-gray-900">
            {{ modalMode === 'topup' ? 'Tambah Anggaran (Top-Up)' : 'Catat Pengeluaran' }}
          </h3>
          <button @click="modalMode = null" class="text-gray-400 hover:text-gray-600">&times;</button>
        </div>

        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-gray-700 mb-1">Sub-Pos Anggaran</label>
            <select v-model="form.sub_pos_code" class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white">
              <option v-for="opt in subPosOptions" :key="opt.code" :value="opt.code">{{ opt.name }}</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">Nominal (Rp)</label>
            <input v-model.number="form.amount" type="number" min="1" placeholder="Contoh: 10000000" class="w-full px-3 py-2 border border-gray-200 rounded-lg" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">Tanggal Transaksi</label>
            <input v-model="form.transaction_date" type="date" class="w-full px-3 py-2 border border-gray-200 rounded-lg" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">Keterangan</label>
            <textarea v-model="form.description" rows="2" placeholder="Keterangan transaksi..." class="w-full px-3 py-2 border border-gray-200 rounded-lg"></textarea>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">No. Referensi (Opsional)</label>
            <input v-model="form.reference_no" type="text" placeholder="No. PO / Invoice / Memo" class="w-full px-3 py-2 border border-gray-200 rounded-lg" />
          </div>
          <p v-if="formError" class="text-red-600 font-semibold">{{ formError }}</p>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button @click="modalMode = null" class="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 rounded-lg">Batal</button>
          <button @click="submitForm" :disabled="submitting" class="px-4 py-2 text-xs font-semibold text-white rounded-lg" :class="modalMode === 'topup' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'">
            {{ submitting ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
    <!-- Modal Edit Transaksi -->
    <div v-if="showEdit && editingTrx" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-gray-900">Edit Transaksi ({{ editingTrx.transaction_code }})</h3>
          <button @click="showEdit = false" class="text-gray-400 hover:text-gray-600 text-lg">&times;</button>
        </div>
        <div v-if="editError" class="p-3 rounded-lg bg-red-50 text-xs text-red-700">{{ editError }}</div>
        <div class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1">Tanggal Transaksi</label>
            <input v-model="editForm.transaction_date" type="date" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1">Kategori</label>
            <input v-model="editForm.category" type="text" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1">Nominal (Rp)</label>
            <input v-model.number="editForm.amount" type="number" min="1" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1">No. Referensi (Opsional)</label>
            <input v-model="editForm.reference_no" type="text" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1">Keterangan</label>
            <textarea v-model="editForm.description" rows="2" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"></textarea>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="showEdit = false" class="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl">Batal</button>
          <button @click="submitEdit" :disabled="editSubmitting" class="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50">
            {{ editSubmitting ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { laravelApi as api } from '../../services/api'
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
  Pencil,
} from 'lucide-vue-next'

const props = defineProps<{
  department: 'digital_marketing' | 'media_nmcc'
  title: string
  subtitle: string
}>()

const fiscalYear = ref<number>(new Date().getFullYear())
const subPosFilter = ref<string>('')
const showBalanceDropdown = ref(false)
const typeFilter = ref<string>('')
const search = ref<string>('')
const loading = ref(false)
const submitting = ref(false)
const errorMsg = ref('')
const formError = ref('')

const summary = ref({
  initial_balance: 0,
  total_in: 0,
  total_out: 0,
  current_balance: 0,
  transaction_count: 0,
})
const comparison = ref<any[]>([])
const monthlyCashflow = ref<any[]>([])
const subPosOptions = ref<{ code: string; name: string }[]>([])
const transactions = ref<any[]>([])
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })

const modalMode = ref<'topup' | 'expense' | null>(null)
const showEdit = ref(false)
const editSubmitting = ref(false)
const editError = ref('')
const editingTrx = ref<any>(null)
const editForm = ref({
  transaction_date: '',
  category: '',
  amount: 0,
  reference_no: '',
  description: '',
})
const form = ref({
  sub_pos_code: '',
  amount: 0,
  transaction_date: new Date().toISOString().slice(0, 10),
  description: '',
  reference_no: '',
})

const maxCashflow = computed(() => {
  const vals = monthlyCashflow.value.flatMap((m) => [m.total_in, m.total_out])
  return Math.max(1, ...vals)
})

const baseUrl = computed(() => `/admin/department-budget/${props.department}`)

const showSubPosModal = ref(false)
const newSubPosLabel = ref('')
const subPosSubmitting = ref(false)
const subPosError = ref('')

function openSubPosModal() {
  newSubPosLabel.value = ''
  subPosError.value = ''
  showSubPosModal.value = true
}

async function submitSubPos() {
  if (!newSubPosLabel.value.trim()) {
    subPosError.value = 'Nama sub-pos wajib diisi.'
    return
  }
  subPosSubmitting.value = true
  subPosError.value = ''
  try {
    await api.post(`${baseUrl.value}/sub-posts`, { label: newSubPosLabel.value.trim() })
    showSubPosModal.value = false
    await fetchDashboard()
  } catch (err: any) {
    subPosError.value = err?.response?.data?.message || 'Gagal menambahkan sub-pos.'
  } finally {
    subPosSubmitting.value = false
  }
}

function formatRp(val: number) {
  return 'Rp ' + Number(val || 0).toLocaleString('id-ID')
}

function formatDate(d: string) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function fetchDashboard() {
  const { data } = await api.get(`${baseUrl.value}/dashboard`, {
    params: { fiscal_year: fiscalYear.value, sub_pos_code: subPosFilter.value || undefined },
  })
  summary.value = data.summary
  comparison.value = data.comparison || []
  monthlyCashflow.value = data.monthly_cashflow || []
  subPosOptions.value = data.sub_pos_options || []
  if (!form.value.sub_pos_code && subPosOptions.value.length > 0) {
    form.value.sub_pos_code = subPosOptions.value[0].code
  }
}

async function fetchTransactions(page = 1) {
  loading.value = true
  try {
    const { data } = await api.get(`${baseUrl.value}/transactions`, {
      params: {
        fiscal_year: fiscalYear.value,
        sub_pos_code: subPosFilter.value || undefined,
        type: typeFilter.value || undefined,
        search: search.value || undefined,
        page,
      },
    })
    transactions.value = data.data || []
    pagination.value = {
      current_page: data.current_page || 1,
      last_page: data.last_page || 1,
      total: data.total || 0,
    }
  } finally {
    loading.value = false
  }
}

async function fetchAll() {
  errorMsg.value = ''
  try {
    await Promise.all([fetchDashboard(), fetchTransactions(1)])
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message || 'Gagal memuat data Budget Control dari API.'
  }
}

function openTopUp() {
  formError.value = ''
  form.value = {
    sub_pos_code: subPosFilter.value || subPosOptions.value[0]?.code || '',
    amount: 0,
    transaction_date: new Date().toISOString().slice(0, 10),
    description: '',
    reference_no: '',
  }
  modalMode.value = 'topup'
}

function openExpense() {
  formError.value = ''
  form.value = {
    sub_pos_code: subPosFilter.value || subPosOptions.value[0]?.code || '',
    amount: 0,
    transaction_date: new Date().toISOString().slice(0, 10),
    description: '',
    reference_no: '',
  }
  modalMode.value = 'expense'
}

async function submitForm() {
  formError.value = ''
  if (!form.value.sub_pos_code || !form.value.amount || form.value.amount <= 0 || !form.value.description) {
    formError.value = 'Mohon lengkapi Sub-Pos, Nominal (> 0), dan Keterangan.'
    return
  }
  submitting.value = true
  try {
    await api.post(`${baseUrl.value}/${modalMode.value}`, {
      fiscal_year: fiscalYear.value,
      ...form.value,
    })
    modalMode.value = null
    await fetchAll()
  } catch (err: any) {
    formError.value = err?.response?.data?.message || 'Gagal menyimpan transaksi.'
  } finally {
    submitting.value = false
  }
}

async function openReverse(trx: any) {
  const reason = window.prompt(`Alasan pembatalan transaksi ${trx.transaction_code}:`)
  if (!reason) return
  try {
    await api.post(`${baseUrl.value}/transactions/${trx.id}/reverse`, { reason })
    await fetchAll()
  } catch (err: any) {
    window.alert(err?.response?.data?.message || 'Gagal membatalkan transaksi.')
  }
}

function openEdit(trx: any) {
  editingTrx.value = trx
  editForm.value = {
    transaction_date: String(trx.transaction_date).slice(0, 10),
    category: trx.category || '',
    amount: Number(trx.amount),
    reference_no: trx.reference_no || '',
    description: trx.description || '',
  }
  editError.value = ''
  showEdit.value = true
}

async function submitEdit() {
  if (!editingTrx.value) return
  if (!editForm.value.amount || editForm.value.amount <= 0) {
    editError.value = 'Nominal harus lebih dari 0.'
    return
  }
  if (!editForm.value.description.trim()) {
    editError.value = 'Keterangan wajib diisi.'
    return
  }
  editSubmitting.value = true
  editError.value = ''
  try {
    await api.put(`${baseUrl.value}/transactions/${editingTrx.value.id}`, {
      transaction_date: editForm.value.transaction_date,
      category: editForm.value.category,
      amount: Number(editForm.value.amount),
      reference_no: editForm.value.reference_no || null,
      description: editForm.value.description.trim(),
    })
    showEdit.value = false
    editingTrx.value = null
    await fetchAll()
  } catch (err: any) {
    editError.value = err?.response?.data?.message || 'Gagal memperbarui transaksi.'
  } finally {
    editSubmitting.value = false
  }
}

function exportCsv() {
  const params = new URLSearchParams({ fiscal_year: String(fiscalYear.value) })
  if (subPosFilter.value) params.set('sub_pos_code', subPosFilter.value)
  window.open(`/api/v1${baseUrl.value}/transactions/export?${params.toString()}`, '_blank')
}

onMounted(fetchAll)
watch([fiscalYear, subPosFilter], fetchAll)
</script>
