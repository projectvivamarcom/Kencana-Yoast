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
import ExcelJS from 'exceljs'
import PageHeader from '../../components/common/PageHeader.vue'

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
      (inv.invoice_number && inv.invoice_number.toLowerCase().includes(q)) ||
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

// Export to Excel (.xlsx) using ExcelJS with Kencana Corporate Styling
async function exportExcel() {
  if (!filteredInvoices.value.length) return

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'PT Kencana Maju Bersama'
  workbook.created = new Date()

  const ws = workbook.addWorksheet('Laporan Tagihan Vendor', {
    views: [{ showGridLines: true, state: 'frozen', ySplit: 4 }]
  })

  // Title Banner
  const titleRow = ws.addRow(['PT KENCANA MAJU BERSAMA — REKAPITULASI LAPORAN BUDGET & INVOICE VENDOR MARKETING'])
  titleRow.height = 30
  titleRow.font = { name: 'Segoe UI', size: 13, bold: true, color: { argb: 'FFFFFFFF' } }
  titleRow.alignment = { vertical: 'middle', horizontal: 'center' }
  titleRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE30613' } }
  ws.mergeCells('A1:X1')

  const subTitle = ws.addRow([
    `Tahun Anggaran: ${selectedYear.value}  |  Divisi: ${selectedCategory.value || 'Semua Divisi'}  |  Status: ${selectedStatus.value || 'Semua Status'}  |  Total Data: ${filteredInvoices.value.length} Baris  |  Unduh: ${new Date().toLocaleString('id-ID')} WIB`
  ])
  subTitle.height = 20
  subTitle.font = { name: 'Segoe UI', size: 9, italic: true, color: { argb: 'FF475569' } }
  subTitle.alignment = { vertical: 'middle', horizontal: 'center' }
  subTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }
  ws.mergeCells('A2:X2')

  ws.addRow([]) // Row 3 empty

  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
  }

  // Headers (Row 4)
  const headers = [
    'No',
    'Invoice ID',
    'No. Invoice',
    'Tanggal Invoice',
    'Jatuh Tempo',
    'Vendor',
    'Divisi',
    'Sub Divisi',
    'Program Kerja',
    'Nama Kegiatan',
    'No. Faktur Pajak',
    'Nominal Awal (Rp)',
    'DPP (Rp)',
    'PPN (Rp)',
    'PPh (Rp)',
    'Tagihan Bersih (Rp)',
    'Sudah Dibayar (Rp)',
    'Sisa Tagihan (Rp)',
    'Status',
    'Quartal',
    'Nama Rekening',
    'Nomor Rekening',
    'Nama Bank',
    'Tgl Penyerahan Purchasing'
  ]

  const thRow = ws.addRow(headers)
  thRow.height = 26
  thRow.eachCell(cell => {
    cell.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
    cell.border = thinBorder
  })

  // Data Rows
  filteredInvoices.value.forEach((inv, idx) => {
    const rem = Number(inv.remaining_due ?? (inv.bill_amount - inv.paid_amount))
    const r = ws.addRow([
      idx + 1,
      inv.invoice_id,
      inv.invoice_number,
      inv.invoice_date,
      inv.due_date,
      inv.vendor_name,
      inv.budget?.program?.subcategory?.category_id || '-',
      inv.budget?.program?.subcategory_id || '-',
      inv.budget?.program?.name || '-',
      inv.activity_name || '-',
      inv.faktur_number || '-',
      Number(inv.initial_amount) || 0,
      Number(inv.dpp) || 0,
      Number(inv.ppn) || 0,
      Number(inv.pph) || 0,
      Number(inv.bill_amount) || 0,
      Number(inv.paid_amount) || 0,
      rem,
      inv.status === 'Paid' ? 'Lunas' : (inv.status === 'Partially Paid' ? 'Dibayar Sebagian' : 'Belum Dibayar'),
      inv.quarter || '-',
      inv.account_name || '-',
      inv.account_number || '-',
      inv.bank_name || '-',
      inv.handover_date || '-'
    ])
    r.height = 22

    // Alignments
    r.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(3).alignment = { vertical: 'middle', horizontal: 'left' }
    r.getCell(4).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(5).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(6).alignment = { vertical: 'middle', horizontal: 'left' }
    r.getCell(7).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(8).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(9).alignment = { vertical: 'middle', horizontal: 'left' }
    r.getCell(10).alignment = { vertical: 'middle', horizontal: 'left' }
    r.getCell(11).alignment = { vertical: 'middle', horizontal: 'center' }

    // Currency columns 12..18 (L..R)
    ;[12, 13, 14, 15, 16, 17, 18].forEach(colIdx => {
      const cell = r.getCell(colIdx)
      cell.numFmt = '"Rp "#,##0'
      cell.alignment = { vertical: 'middle', horizontal: 'right' }
    })

    if (rem > 0 && inv.status !== 'Paid') {
      r.getCell(18).font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FFDC2626' } }
    }

    r.getCell(19).alignment = { vertical: 'middle', horizontal: 'center' }
    r.getCell(19).font = { name: 'Segoe UI', size: 9, bold: true }

    r.eachCell(c => { c.border = thinBorder })
  })

  // Grand Total Row
  const startRow = 5
  const endRow = 4 + filteredInvoices.value.length
  const totalRow = ws.addRow([
    '',
    '',
    'TOTAL KESELURUHAN',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    { formula: `SUM(L${startRow}:L${endRow})` },
    { formula: `SUM(M${startRow}:M${endRow})` },
    { formula: `SUM(N${startRow}:N${endRow})` },
    { formula: `SUM(O${startRow}:O${endRow})` },
    { formula: `SUM(P${startRow}:P${endRow})` },
    { formula: `SUM(Q${startRow}:Q${endRow})` },
    { formula: `SUM(R${startRow}:R${endRow})` },
    ''
  ])
  totalRow.height = 26
  totalRow.eachCell((cell, col) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.border = {
      top: { style: 'medium', color: { argb: 'FFFFFFFF' } },
      bottom: { style: 'double', color: { argb: 'FFFFFFFF' } }
    }
    if ([12, 13, 14, 15, 16, 17, 18].includes(col)) {
      cell.numFmt = '"Rp "#,##0'
      cell.alignment = { vertical: 'middle', horizontal: 'right' }
    } else {
      cell.alignment = { vertical: 'middle', horizontal: 'center' }
    }
  })
  totalRow.getCell(3).alignment = { vertical: 'middle', horizontal: 'left' }

  // Set column widths
  ws.columns = [
    { width: 6 },  // No
    { width: 14 }, // Inv ID
    { width: 18 }, // No. Inv
    { width: 14 }, // Tgl
    { width: 14 }, // Jatuh tempo
    { width: 26 }, // Vendor
    { width: 10 }, // Divisi
    { width: 14 }, // Sub divisi
    { width: 28 }, // Program kerja
    { width: 28 }, // Kegiatan
    { width: 20 }, // No faktur
    { width: 20 }, // Awal
    { width: 20 }, // DPP
    { width: 18 }, // PPN
    { width: 18 }, // PPh
    { width: 22 }, // Tagihan bersih
    { width: 20 }, // Sudah bayar
    { width: 20 }, // Sisa
    { width: 18 }  // Status
  ]

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `Laporan_Budget_Marketing_${selectedYear.value}_${new Date().toISOString().substring(0, 10)}.xlsx`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Export CSV (cadangan)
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
    <!-- Top Page Header -->
    <PageHeader
      title="Laporan & Rekapitulasi Budget"
      subtitle="Rangkuman komprehensif tagihan, perhitungan pajak, dan realisasi anggaran marketing"
      :totalCount="filteredInvoices.length"
      totalLabel="Total Tagihan"
      class="print:hidden"
    >
      <template #actions>
        <button
          @click="exportExcel"
          :disabled="!filteredInvoices.length"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          title="Export Laporan Rekap ke File Excel (.xlsx)"
        >
          <FileSpreadsheet class="w-4 h-4" />
          <span>Ekspor Excel</span>
        </button>
      </template>

      <template #right>
        <button
          @click="printReport"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          <Printer class="w-3.5 h-3.5" />
          <span>Cetak</span>
        </button>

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

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3 print:hidden">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari invoice, program, atau vendor..."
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

        <!-- Status filter -->
        <select
          v-model="selectedStatus"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Status</option>
          <option value="Unpaid">Belum Dibayar</option>
          <option value="Partially Paid">Dibayar Sebagian</option>
          <option value="Paid">Lunas</option>
        </select>
      </div>
    </div>

    <!-- Printable Header (Only appears on print) -->
    <div class="hidden print:block mb-6 border-b pb-4">
      <h1 class="text-xl font-semibold">PT Kencana Maju Bersama - Rekapitulasi Budget Marketing</h1>
      <p class="text-xs text-slate-600 dark:text-slate-300">
        Tahun Anggaran: {{ selectedYear }} | Divisi: {{ selectedCategory || 'Semua Divisi' }} | Tanggal Cetak: {{ new Date().toLocaleDateString('id-ID') }}
      </p>
    </div>

    <!-- Alert Messages -->
    <div v-if="errorMessage" class="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-800 dark:text-rose-300 text-sm flex items-center gap-2 print:hidden">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Financial KPI Summary Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      <div class="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block dark:text-slate-400">Nominal Awal</span>
        <div class="text-sm font-semibold text-slate-900 dark:text-white mt-1">{{ formatCurrency(totalInitial) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block dark:text-slate-400">Total DPP</span>
        <div class="text-sm font-semibold text-slate-900 dark:text-white mt-1">{{ formatCurrency(totalDpp) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">Total PPN</span>
        <div class="text-sm font-semibold text-emerald-600 mt-1">+ {{ formatCurrency(totalPpn) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-amber-600 uppercase tracking-wider block">Total PPh Dipotong</span>
        <div class="text-sm font-semibold text-amber-600 mt-1">- {{ formatCurrency(totalPph) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-red-600 uppercase tracking-wider block">Tagihan Bersih</span>
        <div class="text-sm font-semibold text-red-600 mt-1">{{ formatCurrency(totalBill) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">Sudah Dibayar</span>
        <div class="text-sm font-semibold text-emerald-600 mt-1">{{ formatCurrency(totalPaid) }}</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-[10px] font-semibold text-rose-600 uppercase tracking-wider block">Sisa Tagihan</span>
        <div class="text-sm font-semibold text-rose-600 mt-1">{{ formatCurrency(totalRemaining) }}</div>
      </div>
    </div>

    <!-- Detailed Invoices Report Table -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden print:border-none print:shadow-none">
      <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 print:hidden">
        <div class="relative flex-1 sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari dalam laporan..."
            class="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 dark:placeholder-slate-500"
          />
        </div>
        <div class="text-xs text-slate-500 dark:text-slate-400">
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
              <th class="py-2.5 px-3 text-right font-semibold">Tagihan Bersih</th>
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
              <td class="py-2 px-3 whitespace-nowrap text-slate-500 dark:text-slate-400">{{ formatDate(inv.invoice_date) }}</td>
              <td class="py-2 px-3">
                <div class="font-semibold text-slate-900 dark:text-white">{{ inv.invoice_number }}</div>
                <div class="text-[10px] text-slate-500 dark:text-slate-400">{{ inv.vendor_name }}</div>
              </td>
              <td class="py-2 px-3">
                <div class="font-medium text-slate-800 dark:text-slate-200">{{ inv.budget?.program?.name }}</div>
                <div class="text-[10px] text-slate-400">{{ inv.budget?.program?.subcategory_id }}</div>
              </td>
              <td class="py-2 px-3 text-right text-slate-600 dark:text-slate-400">{{ formatCurrency(inv.initial_amount) }}</td>
              <td class="py-2 px-3 text-right text-slate-800 dark:text-slate-200 font-medium">{{ formatCurrency(inv.dpp) }}</td>
              <td class="py-2 px-3 text-right text-emerald-600 font-medium">{{ formatCurrency(inv.ppn) }}</td>
              <td class="py-2 px-3 text-right text-amber-600 font-medium">{{ formatCurrency(inv.pph) }}</td>
              <td class="py-2 px-3 text-right font-semibold text-slate-900 dark:text-white">{{ formatCurrency(inv.bill_amount) }}</td>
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
          <tfoot v-if="filteredInvoices.length" class="bg-slate-50 dark:bg-slate-800/60 font-semibold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700">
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