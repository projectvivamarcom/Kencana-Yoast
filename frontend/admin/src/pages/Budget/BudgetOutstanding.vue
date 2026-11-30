<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Hourglass,
  RefreshCw,
  Search,
  Eye,
  CreditCard,
  ExternalLink,
  CheckCircle2,
  AlertCircle
} from 'lucide-vue-next'
import PageHeader from '../../components/common/PageHeader.vue'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetInvoice, BudgetProgram } from '../../types/budget'

const router = useRouter()
const currentYear = new Date().getFullYear()
const selectedYear = ref<number>(currentYear)
const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2]

const selectedProgramId = ref<string>('')
const searchQuery = ref<string>('')
const selectedStatus = ref<string>('')

const loading = ref(false)
const errorMessage = ref('')
const outstandingList = ref<BudgetInvoice[]>([])
const programs = ref<BudgetProgram[]>([])
const expandedIds = ref<Record<number, boolean>>({})

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [osRes, progRes] = await Promise.all([
      budgetApi.getOutstandingInvoices({ year: selectedYear.value }),
      budgetApi.getPrograms({ all: 1 })
    ])
    outstandingList.value = osRes
    programs.value = progRes
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat data outstanding invoice'
  } finally {
    loading.value = false
  }
}

watch(selectedYear, () => {
  loadData()
})

onMounted(() => {
  loadData()
})

function formatCurrency(val: number | null | undefined): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(val) || 0)
}

function toggleDetail(id: number) {
  expandedIds.value[id] = !expandedIds.value[id]
}

const totalRemaining = computed(() =>
  outstandingList.value.reduce((s, r) => s + Math.max(0, Number(r.remaining_due ?? (r.bill_amount - r.paid_amount))), 0)
)
const waitingProofCount = computed(() =>
  outstandingList.value.filter(r => Number(r.remaining_due ?? (r.bill_amount - r.paid_amount)) <= 0.5).length
)

const filteredList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return outstandingList.value.filter(inv => {
    const matchProg = !selectedProgramId.value || String(inv.budget?.program_id) === selectedProgramId.value
    const matchStatus = !selectedStatus.value || inv.outstanding_status === selectedStatus.value
    const matchSearch =
      !q ||
      (inv.invoice_number && inv.invoice_number.toLowerCase().includes(q)) ||
      (inv.activity_name && inv.activity_name.toLowerCase().includes(q)) ||
      inv.vendor_name.toLowerCase().includes(q) ||
      inv.invoice_id.toLowerCase().includes(q)
    return matchProg && matchStatus && matchSearch
  })
})

function statusBadgeClass(st?: string): string {
  switch (st) {
    case 'Belum dibayar':
      return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
    case 'Dibayar sebagian':
      return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
    case 'Menunggu bukti bayar':
    case 'Menunggu bukti potong':
      return 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300'
    default:
      return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
  }
}

function goPay(invId: number) {
  router.push({ path: '/budget/payments', query: { invoice_id: String(invId) } })
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      title="Outstanding Invoice"
      subtitle="Invoice yang masih memiliki sisa tagihan atau menunggu kelengkapan bukti bayar / bukti potong PPh"
      :icon="Hourglass"
    >
      <template #right>
        <div class="flex items-center gap-2">
          <select
            v-model="selectedYear"
            class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}</option>
          </select>
          <button
            @click="loadData"
            :disabled="loading"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-50 dark:hover:bg-slate-800"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
            <span>Segarkan</span>
          </button>
        </div>
      </template>
    </PageHeader>

    <div v-if="errorMessage" class="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- 3 KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-t-4 border-t-rose-500">
        <div class="text-xs text-slate-500 dark:text-slate-400">Total Sisa Tagihan</div>
        <div class="text-xl font-semibold text-slate-900 dark:text-white mt-1">{{ formatCurrency(totalRemaining) }}</div>
      </div>
      <div class="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-t-4 border-t-amber-500">
        <div class="text-xs text-slate-500 dark:text-slate-400">Invoice Outstanding</div>
        <div class="text-xl font-semibold text-slate-900 dark:text-white mt-1">{{ outstandingList.length }}</div>
      </div>
      <div class="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-t-4 border-t-sky-500">
        <div class="text-xs text-slate-500 dark:text-slate-400">Sudah Dibayar, Menunggu Bukti</div>
        <div class="text-xl font-semibold text-slate-900 dark:text-white mt-1">{{ waitingProofCount }}</div>
      </div>
    </div>

    <!-- Filter Controls -->
    <div class="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3">
      <div>
        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Program</label>
        <select
          v-model="selectedProgramId"
          class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
        >
          <option value="">Semua Program</option>
          <option v-for="p in programs" :key="p.id" :value="String(p.id)">
            {{ p.name }} ({{ p.subcategory_id }})
          </option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">No. Invoice / Kegiatan / Vendor</label>
        <div class="relative">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nomor invoice atau kegiatan..."
            class="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Status</label>
        <select
          v-model="selectedStatus"
          class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
        >
          <option value="">Semua Status</option>
          <option value="Belum dibayar">Belum dibayar</option>
          <option value="Dibayar sebagian">Dibayar sebagian</option>
          <option value="Menunggu bukti bayar">Menunggu bukti bayar</option>
          <option value="Menunggu bukti potong">Menunggu bukti potong</option>
        </select>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th class="py-3 px-3"></th>
              <th class="py-3 px-3">Invoice ID</th>
              <th class="py-3 px-3">Tanggal</th>
              <th class="py-3 px-3">Program</th>
              <th class="py-3 px-3">Kegiatan / Vendor</th>
              <th class="py-3 px-3">No. Invoice</th>
              <th class="py-3 px-3 text-right">Terbayar (Net)</th>
              <th class="py-3 px-3 text-right">Dibayar</th>
              <th class="py-3 px-3 text-right">Sisa</th>
              <th class="py-3 px-3 text-center">Status</th>
              <th class="py-3 px-3 text-center">Bukti Bayar</th>
              <th class="py-3 px-3 text-center">Bukti Potong</th>
              <th class="py-3 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <template v-for="inv in filteredList" :key="inv.id">
              <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td class="py-2.5 px-3">
                  <button
                    @click="toggleDetail(inv.id)"
                    class="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Eye class="w-3 h-3 inline mr-1" />Detail
                  </button>
                </td>
                <td class="py-2.5 px-3 font-mono whitespace-nowrap">{{ inv.invoice_id }}</td>
                <td class="py-2.5 px-3 whitespace-nowrap">{{ inv.invoice_date?.slice(0, 10) || '-' }}</td>
                <td class="py-2.5 px-3">{{ inv.budget?.program?.name || '-' }}</td>
                <td class="py-2.5 px-3 max-w-[220px] truncate" :title="inv.activity_name || inv.vendor_name">
                  <div class="font-medium text-slate-800 dark:text-slate-200">{{ inv.activity_name || '-' }}</div>
                  <div class="text-[11px] text-slate-400">{{ inv.vendor_name }}</div>
                </td>
                <td class="py-2.5 px-3">{{ inv.invoice_number || '-' }}</td>
                <td class="py-2.5 px-3 text-right whitespace-nowrap">{{ formatCurrency(inv.bill_amount) }}</td>
                <td class="py-2.5 px-3 text-right whitespace-nowrap text-emerald-600">{{ formatCurrency(inv.paid_amount) }}</td>
                <td class="py-2.5 px-3 text-right whitespace-nowrap font-semibold text-rose-600">{{ formatCurrency(inv.remaining_due) }}</td>
                <td class="py-2.5 px-3 text-center whitespace-nowrap">
                  <span :class="['px-2 py-0.5 rounded-full text-[10px] font-semibold', statusBadgeClass(inv.outstanding_status)]">
                    {{ inv.outstanding_status }}
                  </span>
                </td>
                <td class="py-2.5 px-3 text-center">
                  <span v-if="inv.proof_complete === null" class="text-slate-400">-</span>
                  <span v-else-if="inv.proof_complete" class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">Lengkap</span>
                  <span v-else class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">Belum</span>
                </td>
                <td class="py-2.5 px-3 text-center">
                  <span v-if="inv.tax_proof_complete === null" class="text-slate-400">-</span>
                  <span v-else-if="inv.tax_proof_complete" class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">Lengkap</span>
                  <span v-else class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">Belum</span>
                </td>
                <td class="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    @click="goPay(inv.id)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <CreditCard class="w-3 h-3" />
                    <span>{{ (inv.remaining_due ?? 0) > 0.5 ? 'Bayar' : 'Lengkapi' }}</span>
                  </button>
                </td>
              </tr>
              <tr v-if="expandedIds[inv.id]" class="bg-slate-50/70 dark:bg-slate-800/30">
                <td colspan="13" class="p-4">
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div><span class="text-slate-400 block">No. Faktur</span><strong>{{ inv.faktur_number || '-' }}</strong></div>
                    <div><span class="text-slate-400 block">Cabang / Lokasi</span><strong>{{ inv.branch || '-' }} / {{ inv.execution_location || '-' }}</strong></div>
                    <div><span class="text-slate-400 block">Nominal Disetujui</span><strong>{{ formatCurrency(inv.initial_amount) }}</strong></div>
                    <div><span class="text-slate-400 block">DPP / PPN / PPh</span><strong>{{ formatCurrency(inv.dpp) }} / {{ formatCurrency(inv.ppn) }} / {{ formatCurrency(inv.pph) }}</strong></div>
                    <div><span class="text-slate-400 block">Nama Rekening</span><strong>{{ inv.account_name || '-' }}</strong></div>
                    <div><span class="text-slate-400 block">Nomor Rekening</span><strong>{{ inv.account_number || '-' }}</strong></div>
                    <div><span class="text-slate-400 block">Nama Bank</span><strong>{{ inv.bank_name || '-' }}</strong></div>
                    <div><span class="text-slate-400 block">Penyerahan Purchasing</span><strong>{{ inv.handover_date || '-' }}</strong></div>
                    <div class="col-span-2 md:col-span-4">
                      <span class="text-slate-400 block">Riwayat Pembayaran</span>
                      <div v-if="inv.payments && inv.payments.length" class="space-y-1 mt-1">
                        <div v-for="p in inv.payments" :key="p.id" class="flex flex-wrap items-center gap-2">
                          <span>{{ p.payment_date?.slice(0, 10) }} ({{ p.payment_type }}): <strong>{{ formatCurrency(p.amount) }}</strong></span>
                          <span v-if="p.faktur_number" class="text-slate-500 dark:text-slate-400">· Faktur: {{ p.faktur_number }}</span>
                          <a v-if="p.proof_path || p.proof_link" :href="p.proof_path || p.proof_link || '#'" target="_blank" class="text-sky-600 hover:underline inline-flex items-center gap-0.5">
                            Bukti bayar <ExternalLink class="w-3 h-3" />
                          </a>
                          <a v-if="p.withholding_tax_proof_path || p.withholding_tax_proof_link" :href="p.withholding_tax_proof_path || p.withholding_tax_proof_link || '#'" target="_blank" class="text-amber-600 hover:underline inline-flex items-center gap-0.5">
                            Bukti potong <ExternalLink class="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                      <span v-else class="text-slate-400">Belum ada pembayaran</span>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
            <tr v-if="!filteredList.length">
              <td colspan="13" class="py-10 text-center text-slate-400">
                <CheckCircle2 class="w-6 h-6 mx-auto mb-1 text-emerald-500" />
                Tidak ada invoice outstanding untuk filter ini.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
