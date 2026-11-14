<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import {
  FileSpreadsheet,
  Download,
  Printer,
  Calendar,
  Filter,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  CircleDollarSign,
  Receipt,
  Layers,
  Percent
} from 'lucide-vue-next'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetInvoice } from '../../types/budget'

const currentYear = new Date().getFullYear()
const selectedYear = ref<number>(currentYear)
const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2]
const selectedCategory = ref<string>('')
const selectedStatus = ref<string>('')
const searchQuery = ref<string>('')

const loading = ref(false)
const errorMessage = ref('')
const invoices = ref<BudgetInvoice[]>([])

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await budgetApi.getInvoices({
      year: selectedYear.value,
      category_id: selectedCategory.value || undefined,
      status: selectedStatus.value || undefined
    })
    invoices.value = res
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat data laporan'
  } finally {
    loading.value = false
  }
}

watch([selectedYear, selectedCategory, selectedStatus], () => {
  loadData()
})

onMounted(() => {
  loadData()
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

// Filtered invoices
const filteredInvoices = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return invoices.value.filter(inv => {
    const matchSearch =
      inv.invoice_id.toLowerCase().includes(q) ||
      inv.invoice_number.toLowerCase().includes(q) ||
      inv.vendor_name.toLowerCase().includes(q) ||
      (inv.activity_name && inv.activity_name.toLowerCase().includes(q)) ||
      (inv.budget?.program?.name && inv.budget.program.name.toLowerCase().includes(q))
    return matchSearch
  })
})

// Summary metrics
const totalInitial = computed(() => filteredInvoices.value.reduce((s, i) => s + Number(i.initial_amount), 0))
const totalDpp = computed(() => filteredInvoices.value.reduce((s, i) => s + Number(i.dpp), 0))
const totalPpn = computed(() => filteredInvoices.value.reduce((s, i) => s + Number(i.ppn), 0))
const totalPph = computed(() => filteredInvoices.value.reduce((s, i) => s + Number(i.pph), 0))
const totalBill = computed(() => filteredInvoices.value.reduce((s, i) => s + Number(i.bill_amount), 0))
const totalPaid = computed(() => filteredInvoices.value.reduce((s, i) => s + Number(i.paid_amount), 0))
const totalRemaining = computed(() => filteredInvoices.value.reduce((s, i) => s + Number(i.remaining_due ?? (i.bill_amount - i.paid_amount)), 0))

// Export CSV
function exportCSV() {
  if (!filteredInvoices.value.length) return

  const headers = [
    'Invoice ID',
    'No. Invoice',
    'Tanggal Invoice',
    'Jatuh Tempo',
    'Vendor',
    'Divisi',
    'Sub Divisi',
    'Program Kerja',
    'Nama Kegiatan',
    'No. Faktur',
    'Nominal Awal',
    'DPP',
    'PPN',
    'PPH',
    'Nominal Tagihan Bersih',
    'Sudah Dibayar',
    'Sisa Tagihan',
    'Status'
  ]

  const rows = filteredInvoices.value.map(inv => [
    `"${inv.invoice_id}"`,
    `"${inv.invoice_number}"`,
    `"${inv.invoice_date}"`,
    `"${inv.due_date}"`,
    `"${inv.vendor_name.replace(/"/g, '""')}"`,
    `"${inv.budget?.program?.subcategory?.category_id || '-'}"`,
    `"${inv.budget?.program?.subcategory_id || '-'}"`,
    `"${(inv.budget?.program?.name || '').replace(/"/g, '""')}"`,
    `"${(inv.activity_name || '').replace(/"/g, '""')}"`,
    `"${inv.faktur_number || '-'}"`,
    inv.initial_amount,
    inv.dpp,
    inv.ppn,
    inv.pph,
    inv.bill_amount,
    inv.paid_amount,
    inv.remaining_due ?? (inv.bill_amount - inv.paid_amount),
    `"${inv.status}"`
  ])

  // Include UTF-8 BOM so Excel opens indonesian characters properly
  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `Laporan_Budget_Marketing_${selectedYear.value}_${new Date().toISOString().substring(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function printReport() {
  window.print()
}
</script>

<template>
  <div class="space-y-6 pb-12 print:p-0">
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm print:hidden">
      <div class="flex items-center gap-3">
        <div class="p-2.5 bg-red-600/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl">
          <FileSpreadsheet class="w-6 h-6" />
        </div>
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Laporan & Rekapitulasi Budget</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">Rangkuman komprehensif tagihan, perhitungan pajak, dan realisasi anggaran marketing</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <!-- Year filter -->
        <div class="relative">
          <select
            v-model="selectedYear"
            class="appearance-none pl-3 pr-8 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option v-for="y in yearOptions" :key="y" :value="y">Tahun {{ y }}</option>
          </select>
          <Calendar class="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
        </div>

        <!-- Category filter -->
        <select
          v-model="selectedCategory"
          class="py-2 px-3 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="">Semua Divisi</option>
          <option value="ATL">ATL (Above The Line)</option>
          <option value="BTL">BTL (Below The Line)</option>
          <option value="OTH">OTH (Others)</option>
        </select>

        <!-- Status filter -->
        <select
          v-model="selectedStatus"
          class="py-2 px-3 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="">Semua Status</option>
          <option value="Unpaid">Belum Dibayar</option>
          <option value="Partially Paid">Dibayar Sebagian</option>
          <option value="Paid">Lunas</option>
        </select>

        <button
          @click="loadData"
          :disabled="loading"
          class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors"
          title="Segarkan"
        >
          <RefreshCw :class="['w-4 h-4', { 'animate-spin': loading }]" />
        </button>

        <!-- Print Button -->
        <button
          @click="printReport"
          class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors"
        >
          <Printer class="w-4 h-4" />
          <span>Cetak</span>
        </button>

        <!-- Export CSV Button -->
        <button
          @click="exportCSV"
          :disabled="!filteredInvoices.length"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm disabled:opacity-50"
        >
          <Download class="w-4 h-4" />
          <span>Export Excel (CSV)</span>
        </button>
      </div>
    </div>

    <!-- Printable Header (Only appears on print) -->
    <div class="hidden print:block mb-6 border-b pb-4">
      <h1 class="text-xl font-bold">PT Kencana Maju Bersama - Rekapitulasi Budget Marketing</h1>
      <p class="text-xs text-slate-600">
        Tahun Anggaran: {{ selectedYear }} | Divisi: {{ selectedCategory || 'Semua Divisi' }} | Tanggal Cetak: {{ new Date().toLocaleDateString('id-ID') }}
      </p>
    </div>

    <!-- Alert Messages -->
    <div v-if="errorMessage" class="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-sm flex items-center gap-2 print:hidden">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Financial KPI Summary Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      <div class="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Nominal Awal</span>
        <div class="text-sm font-bold text-slate-900 dark:text-white mt-1">{{ formatCurrency(totalInitial) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Total DPP</span>
        <div class="text-sm font-bold text-slate-900 dark:text-white mt-1">{{ formatCurrency(totalDpp) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">Total PPN</span>
        <div class="text-sm font-bold text-emerald-600 mt-1">+ {{ formatCurrency(totalPpn) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-amber-600 uppercase tracking-wider block">Total PPh Dipotong</span>
        <div class="text-sm font-bold text-amber-600 mt-1">- {{ formatCurrency(totalPph) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-red-600 uppercase tracking-wider block">Tagihan Bersih</span>
        <div class="text-sm font-bold text-red-600 mt-1">{{ formatCurrency(totalBill) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">Sudah Dibayar</span>
        <div class="text-sm font-bold text-emerald-600 mt-1">{{ formatCurrency(totalPaid) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-rose-600 uppercase tracking-wider block">Sisa Tagihan</span>
        <div class="text-sm font-bold text-rose-600 mt-1">{{ formatCurrency(totalRemaining) }}</div>
      </div>
    </div>

    <!-- Detailed Invoices Report Table -->
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden print:border-none print:shadow-none">
      <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 print:hidden">
        <div class="relative flex-1 sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari dalam laporan..."
            class="w-full pl-9 pr-3 py-1.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
        <div class="text-xs text-slate-500">
          Menampilkan {{ filteredInvoices.length }} baris tagihan
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-[11px] uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <th class="py-2.5 px-3">Tgl</th>
              <th class="py-2.5 px-3">No. Invoice & Vendor</th>
              <th class="py-2.5 px-3">Div / Program</th>
              <th class="py-2.5 px-3 text-right">Nominal Awal</th>
              <th class="py-2.5 px-3 text-right">DPP</th>
              <th class="py-2.5 px-3 text-right">PPN</th>
              <th class="py-2.5 px-3 text-right">PPH</th>
              <th class="py-2.5 px-3 text-right font-bold">Tagihan Bersih</th>
              <th class="py-2.5 px-3 text-right">Terbayar</th>
              <th class="py-2.5 px-3 text-right">Sisa</th>
              <th class="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="inv in filteredInvoices"
              :key="inv.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-2 px-3 whitespace-nowrap text-slate-500">{{ formatDate(inv.invoice_date) }}</td>
              <td class="py-2 px-3">
                <div class="font-semibold text-slate-900 dark:text-white">{{ inv.invoice_number }}</div>
                <div class="text-[10px] text-slate-500">{{ inv.vendor_name }}</div>
              </td>
              <td class="py-2 px-3">
                <div class="font-medium text-slate-800 dark:text-slate-200">{{ inv.budget?.program?.name }}</div>
                <div class="text-[10px] text-slate-400">{{ inv.budget?.program?.subcategory_id }}</div>
              </td>
              <td class="py-2 px-3 text-right text-slate-600 dark:text-slate-400">{{ formatCurrency(inv.initial_amount) }}</td>
              <td class="py-2 px-3 text-right text-slate-800 dark:text-slate-200 font-medium">{{ formatCurrency(inv.dpp) }}</td>
              <td class="py-2 px-3 text-right text-emerald-600 font-medium">{{ formatCurrency(inv.ppn) }}</td>
              <td class="py-2 px-3 text-right text-amber-600 font-medium">{{ formatCurrency(inv.pph) }}</td>
              <td class="py-2 px-3 text-right font-bold text-slate-900 dark:text-white">{{ formatCurrency(inv.bill_amount) }}</td>
              <td class="py-2 px-3 text-right text-emerald-600">{{ formatCurrency(inv.paid_amount) }}</td>
              <td class="py-2 px-3 text-right font-semibold" :class="(inv.remaining_due ?? 0) > 0 ? 'text-rose-600' : 'text-emerald-600'">
                {{ formatCurrency(inv.remaining_due ?? (inv.bill_amount - inv.paid_amount)) }}
              </td>
              <td class="py-2 px-3 text-center">
                <span
                  :class="[
                    'text-[10px] font-semibold px-2 py-0.5 rounded-full',
                    inv.status === 'Paid'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : inv.status === 'Partially Paid'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                  ]"
                >
                  {{ inv.status === 'Paid' ? 'Lunas' : inv.status === 'Partially Paid' ? 'Sebagian' : 'Unpaid' }}
                </span>
              </td>
            </tr>
            <tr v-if="!filteredInvoices.length">
              <td colspan="11" class="py-8 text-center text-slate-400 text-sm">
                Tidak ada data invoice yang sesuai kriteria laporan.
              </td>
            </tr>
          </tbody>
          <tfoot v-if="filteredInvoices.length" class="bg-slate-50 dark:bg-slate-800/60 font-bold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700">
            <tr>
              <td colspan="3" class="py-3 px-3 uppercase text-[11px]">Total Keseluruhan:</td>
              <td class="py-3 px-3 text-right">{{ formatCurrency(totalInitial) }}</td>
              <td class="py-3 px-3 text-right">{{ formatCurrency(totalDpp) }}</td>
              <td class="py-3 px-3 text-right text-emerald-600">{{ formatCurrency(totalPpn) }}</td>
              <td class="py-3 px-3 text-right text-amber-600">{{ formatCurrency(totalPph) }}</td>
              <td class="py-3 px-3 text-right text-red-600">{{ formatCurrency(totalBill) }}</td>
              <td class="py-3 px-3 text-right text-emerald-600">{{ formatCurrency(totalPaid) }}</td>
              <td class="py-3 px-3 text-right text-rose-600">{{ formatCurrency(totalRemaining) }}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  </div>
</template>