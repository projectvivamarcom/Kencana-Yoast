<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  CreditCard,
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
  X,
  FileText,
  UploadCloud,
  ExternalLink,
  Receipt,
  Download,
  Printer,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Clock
} from 'lucide-vue-next'
import PageHeader from '../../components/common/PageHeader.vue'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetPayment, BudgetInvoice } from '../../types/budget'

const route = useRoute()

const currentYear = new Date().getFullYear()
const selectedYear = ref<number>(currentYear)
const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2]
const searchQuery = ref<string>('')

const loading = ref(false)
const actionLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const payments = ref<BudgetPayment[]>([])
const invoices = ref<BudgetInvoice[]>([])

// Create / Edit modal state
const showModal = ref(false)
const editingPayment = ref<BudgetPayment | null>(null)
const proofFile = ref<File | null>(null)
const bupotFile = ref<File | null>(null)

const form = ref({
  invoice_id: 0,
  payment_date: new Date().toISOString().substring(0, 10),
  payment_type: 'Full Payment' as 'DP' | 'Termin' | 'Pelunasan' | 'Full Payment' | 'Pembayaran',
  amount: 0,
  receipt_number: '',
  proof_link: '',
  withholding_tax_number: '',
  withholding_tax_proof_link: '',
  faktur_number: '',
  notes: ''
})

// Selected invoice details for preview in form
const selectedInvoiceInfo = computed(() => {
  if (!form.value.invoice_id) return null
  return invoices.value.find(i => i.id === form.value.invoice_id) || null
})

// Detail modal state
const showDetailModal = ref(false)
const detailPayment = ref<BudgetPayment | null>(null)

// Delete modal state
const showDeleteModal = ref(false)
const paymentToDelete = ref<BudgetPayment | null>(null)

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [payRes, invRes] = await Promise.all([
      budgetApi.getPayments({ year: selectedYear.value }),
      budgetApi.getInvoices({ year: selectedYear.value })
    ])
    payments.value = payRes
    invoices.value = invRes

    // Check if route has invoice_id query
    if (route.query.invoice_id) {
      const invId = Number(route.query.invoice_id)
      const targetInv = invRes.find((i: any) => i.id === invId)
      if (targetInv) {
        openModal(undefined, targetInv)
      }
    }
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat data pembayaran'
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

function onInvoiceSelect() {
  if (!form.value.invoice_id) return
  const inv = invoices.value.find(i => i.id === form.value.invoice_id)
  if (inv) {
    const remaining = inv.remaining_due ?? Math.max(inv.bill_amount - inv.paid_amount, 0)
    form.value.amount = remaining
    form.value.payment_type = inv.paid_amount > 0 ? 'Pelunasan' : 'Full Payment'
  }
}

function handleProofFile(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    if (file.size > 8 * 1024 * 1024) {
      errorMessage.value = 'Ukuran bukti bayar tidak boleh melebihi 8MB'
      target.value = ''
      proofFile.value = null
      return
    }
    proofFile.value = file
  }
}

function handleBupotFile(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    if (file.size > 8 * 1024 * 1024) {
      errorMessage.value = 'Ukuran bukti potong pajak tidak boleh melebihi 8MB'
      target.value = ''
      bupotFile.value = null
      return
    }
    bupotFile.value = file
  }
}

function openModal(pay?: BudgetPayment, preselectedInvoice?: BudgetInvoice) {
  proofFile.value = null
  bupotFile.value = null
  if (pay) {
    editingPayment.value = pay
    form.value = {
      invoice_id: pay.invoice_id,
      payment_date: pay.payment_date,
      payment_type: pay.payment_type,
      amount: pay.amount,
      receipt_number: pay.receipt_number || '',
      proof_link: pay.proof_link || '',
      withholding_tax_number: pay.withholding_tax_number || '',
      withholding_tax_proof_link: pay.withholding_tax_proof_link || '',
      faktur_number: pay.faktur_number || '',
      notes: pay.notes || ''
    }
  } else {
    editingPayment.value = null
    const inv = preselectedInvoice || invoices.value.find(i => i.status !== 'Paid') || invoices.value[0]
    const invId = inv ? inv.id : 0
    const remaining = inv ? (inv.remaining_due ?? Math.max(inv.bill_amount - inv.paid_amount, 0)) : 0
    form.value = {
      invoice_id: invId,
      payment_date: new Date().toISOString().substring(0, 10),
      payment_type: 'Full Payment',
      amount: remaining,
      receipt_number: '',
      proof_link: '',
      withholding_tax_number: '',
      withholding_tax_proof_link: '',
      faktur_number: '',
      notes: ''
    }
  }
  showModal.value = true
}

async function savePayment() {
  if (!form.value.invoice_id) {
    errorMessage.value = 'Invoice vendor wajib dipilih'
    return
  }
  if (form.value.amount <= 0) {
    errorMessage.value = 'Nominal pembayaran harus lebih besar dari 0'
    return
  }

  actionLoading.value = true
  errorMessage.value = ''
  try {
    const formData = new FormData()
    formData.append('invoice_id', String(form.value.invoice_id))
    formData.append('payment_date', form.value.payment_date)
    formData.append('payment_type', form.value.payment_type)
    formData.append('amount', String(form.value.amount))
    if (form.value.receipt_number) formData.append('receipt_number', form.value.receipt_number)
    if (form.value.proof_link) formData.append('proof_link', form.value.proof_link)
    if (form.value.withholding_tax_number) formData.append('withholding_tax_number', form.value.withholding_tax_number)
    if (form.value.withholding_tax_proof_link) formData.append('withholding_tax_proof_link', form.value.withholding_tax_proof_link)
    if (form.value.faktur_number) formData.append('faktur_number', form.value.faktur_number)
    if (form.value.notes) formData.append('notes', form.value.notes)

    if (proofFile.value) formData.append('proof_file', proofFile.value)
    if (bupotFile.value) formData.append('withholding_tax_proof_file', bupotFile.value)

    if (editingPayment.value) {
      await budgetApi.updatePayment(editingPayment.value.id, formData)
      successMessage.value = 'Pembayaran berhasil diperbarui'
    } else {
      await budgetApi.createPayment(formData)
      successMessage.value = 'Pembayaran berhasil dicatat'
    }
    showModal.value = false
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan pembayaran'
  } finally {
    actionLoading.value = false
  }
}

function viewDetail(pay: BudgetPayment) {
  detailPayment.value = pay
  showDetailModal.value = true
}

function confirmDelete(pay: BudgetPayment) {
  paymentToDelete.value = pay
  showDeleteModal.value = true
}

async function executeDelete() {
  if (!paymentToDelete.value) return
  actionLoading.value = true
  try {
    await budgetApi.deletePayment(paymentToDelete.value.id)
    successMessage.value = `Pembayaran ${paymentToDelete.value.payment_id} berhasil dihapus`
    showDeleteModal.value = false
    paymentToDelete.value = null
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menghapus pembayaran'
  } finally {
    actionLoading.value = false
  }
}

// Summary stats
const totalPaid = computed(() => payments.value.reduce((s, p) => s + Number(p.amount), 0))

// Filtered payments
const filteredPayments = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return payments.value.filter(pay => {
    const matchSearch =
      pay.payment_id.toLowerCase().includes(q) ||
      (pay.receipt_number && pay.receipt_number.toLowerCase().includes(q)) ||
      (pay.invoice?.invoice_number && pay.invoice.invoice_number.toLowerCase().includes(q)) ||
      (pay.invoice?.vendor_name && pay.invoice.vendor_name.toLowerCase().includes(q)) ||
      pay.payment_type.toLowerCase().includes(q)
    return matchSearch
  })
})

// Pagination
const currentPage = ref(1)
const pageSize = ref(10)

const totalPages = computed(() => Math.ceil(filteredPayments.value.length / pageSize.value) || 1)

const paginatedPayments = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredPayments.value.slice(start, start + pageSize.value)
})

watch(searchQuery, () => {
  currentPage.value = 1
})

function prevPage() {
  if (currentPage.value > 1) currentPage.value--
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++
}

// Payment Voucher / Bukti Kas Keluar (BKK)
const showVoucherModal = ref(false)
const voucherTarget = ref<BudgetPayment | null>(null)

function angkaTerbilang(n: number): string {
  n = Math.abs(Math.round(n || 0))
  const bilangan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas']
  if (n < 12) return bilangan[n]
  if (n < 20) return bilangan[n - 10] + ' Belas'
  if (n < 100) return (bilangan[Math.floor(n / 10)] + ' Puluh ' + bilangan[n % 10]).trim()
  if (n < 200) return ('Seratus ' + angkaTerbilang(n - 100)).trim()
  if (n < 1000) return (bilangan[Math.floor(n / 100)] + ' Ratus ' + angkaTerbilang(n % 100)).trim()
  if (n < 2000) return ('Seribu ' + angkaTerbilang(n - 1000)).trim()
  if (n < 1_000_000) return (angkaTerbilang(Math.floor(n / 1000)) + ' Ribu ' + angkaTerbilang(n % 1000)).trim()
  if (n < 1_000_000_000) return (angkaTerbilang(Math.floor(n / 1_000_000)) + ' Juta ' + angkaTerbilang(n % 1_000_000)).trim()
  return (angkaTerbilang(Math.floor(n / 1_000_000_000)) + ' Miliar ' + angkaTerbilang(n % 1_000_000_000)).trim()
}

function openVoucher(pay: BudgetPayment) {
  voucherTarget.value = pay
  showVoucherModal.value = true
}

function printVoucher() {
  window.print()
}

function sendVoucherWA(pay: BudgetPayment) {
  const dpp = Number(pay.invoice?.dpp) || Number(pay.amount)
  const pph = Number(pay.invoice?.pph) || 0
  const ppn = Number(pay.invoice?.ppn) || 0
  const text = [
    `*BUKTI KAS KELUAR (BKK)*`,
    `*PT KENCANA MAJU BERSAMA*`,
    `No. Voucher: BKK-KMB/${String(pay.id).padStart(4,'0')}/${pay.payment_date.substring(0,7).replace('-','')}`,
    `────────────────────────────`,
    `*Tanggal Bayar:* ${formatDate(pay.payment_date)}`,
    `*No. Invoice:* ${pay.invoice?.invoice_number || '-'}`,
    `*Vendor / Penerima:* ${pay.invoice?.vendor_name || '-'}`,
    `*Jenis Pembayaran:* ${pay.payment_type}`,
    `────────────────────────────`,
    `*DPP:* ${formatCurrency(dpp)}`,
    ppn > 0 ? `*PPN:* ${formatCurrency(ppn)}` : '',
    pph > 0 ? `*PPh (dipotong):* ${formatCurrency(pph)}` : '',
    `*Nominal Dibayar:* ${formatCurrency(pay.amount)}`,
    `*Terbilang:* ${angkaTerbilang(pay.amount)} Rupiah`,
    `────────────────────────────`,
    pay.receipt_number ? `*No. Kwitansi/TT:* ${pay.receipt_number}` : '',
    `Mohon dikonfirmasi penerimaannya. Terima kasih.`
  ].filter(Boolean).join('\n')
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank')
}
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Pembayaran Vendor Marketing"
      subtitle="Pencatatan realisasi kas pembayaran invoice vendor, bukti bayar, dan bukti potong pajak (Bupot)"
      :totalCount="payments.length"
      totalLabel="Total Transaksi"
    >
      <template #actions>
        <button
          @click="openModal()"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Catat Pembayaran</span>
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
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Kas Terbayar {{ selectedYear }}</div>
          <div class="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">{{ formatCurrency(totalPaid) }}</div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Dasar Kas (Pembayaran Nyata)</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <CreditCard class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Transaksi Bayar</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ payments.length }} <span class="text-xs font-normal text-slate-400">Transaksi</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Tercatat di sistem kas</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Invoice Belum Lunas</div>
          <div class="text-2xl font-semibold text-rose-600 dark:text-rose-400 mt-0.5">
            {{ invoices.filter(i => i.status !== 'Paid').length }} <span class="text-xs font-normal text-slate-400">Invoice</span>
          </div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Menunggu pelunasan kas</div>
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari ID pembayaran, no. invoice, vendor..."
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
      </div>
    </div>

    <!-- Payments Table Container -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <CreditCard class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Transaksi Pembayaran</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Pencatatan realisasi kas pembayaran vendor dan bukti transfer</p>
          </div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <th class="py-3 px-4">Payment ID</th>
              <th class="py-3 px-4">Tanggal Bayar</th>
              <th class="py-3 px-4">No. Invoice & Vendor</th>
              <th class="py-3 px-4">Tipe Pembayaran</th>
              <th class="py-3 px-4 text-right">Nominal Bayar</th>
              <th class="py-3 px-4 text-center">Bukti Bayar</th>
              <th class="py-3 px-4 text-center">Bupot PPh</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="pay in paginatedPayments"
              :key="pay.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-3 px-4 font-mono font-semibold text-xs text-red-600 dark:text-red-400">
                {{ pay.payment_id }}
              </td>
              <td class="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                {{ formatDate(pay.payment_date) }}
              </td>
              <td class="py-3 px-4">
                <div class="font-semibold text-slate-900 dark:text-white">{{ pay.invoice?.invoice_number }}</div>
                <div class="text-xs text-slate-500 dark:text-slate-400">{{ pay.invoice?.vendor_name }}</div>
              </td>
              <td class="py-3 px-4">
                <span class="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300">
                  {{ pay.payment_type }}
                </span>
              </td>
              <td class="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                {{ formatCurrency(pay.amount) }}
              </td>
              <td class="py-3 px-4 text-center">
                <a
                  v-if="pay.proof_path"
                  :href="pay.proof_path"
                  target="_blank"
                  class="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                  title="Lihat Bukti Bayar"
                >
                  <FileText class="w-3.5 h-3.5" />
                  <span>Bukti</span>
                </a>
                <span v-else class="text-xs text-slate-400">-</span>
              </td>
              <td class="py-3 px-4 text-center">
                <a
                  v-if="pay.withholding_tax_proof_path"
                  :href="pay.withholding_tax_proof_path"
                  target="_blank"
                  class="inline-flex items-center gap-1 text-xs text-amber-600 hover:underline"
                  title="Lihat Bukti Potong Pajak"
                >
                  <FileText class="w-3.5 h-3.5" />
                  <span>Bupot</span>
                </a>
                <span v-else class="text-xs text-slate-400">-</span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex items-center gap-1">
                  <!-- Cetak Bukti Kas Keluar (BKK) -->
                  <button
                    @click="openVoucher(pay)"
                    class="p-1.5 text-teal-600 hover:text-teal-700 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors"
                    title="Cetak Bukti Kas Keluar (BKK)"
                  >
                    <Printer class="w-4 h-4" />
                  </button>
                  <!-- Kirim Ringkasan ke WA -->
                  <button
                    @click="sendVoucherWA(pay)"
                    class="p-1.5 text-emerald-600 hover:text-emerald-700 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                    title="Kirim Ringkasan ke WhatsApp"
                  >
                    <MessageSquare class="w-4 h-4" />
                  </button>
                  <button
                    @click="viewDetail(pay)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                    title="Detail Pembayaran"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="openModal(pay)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                    title="Edit Pembayaran"
                  >
                    <Edit2 class="w-4 h-4" />
                  </button>
                  <button
                    @click="confirmDelete(pay)"
                    class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Hapus Pembayaran"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredPayments.length">
              <td colspan="8" class="py-8 text-center text-slate-400 text-sm">
                Tidak ada data pembayaran yang sesuai.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar -->
      <div v-if="filteredPayments.length > 0" class="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div>
          Menampilkan <span class="font-semibold text-slate-800 dark:text-slate-200">{{ ((currentPage - 1) * pageSize) + 1 }}</span> - <span class="font-semibold text-slate-800 dark:text-slate-200">{{ Math.min(currentPage * pageSize, filteredPayments.length) }}</span> dari <span class="font-semibold text-slate-800 dark:text-slate-200">{{ filteredPayments.length }}</span> pembayaran
        </div>

        <div class="flex items-center gap-1.5">
          <button
            @click="prevPage"
            :disabled="currentPage === 1"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 transition flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed dark:hover:bg-slate-800"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>Sebelumnya</span>
          </button>

          <span class="px-3 py-1 font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {{ currentPage }} / {{ totalPages }}
          </span>

          <button
            @click="nextPage"
            :disabled="currentPage === totalPages"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 transition flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed dark:hover:bg-slate-800"
          >
            <span>Selanjutnya</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: RECORD PAYMENT ================= -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ editingPayment ? 'Edit Data Pembayaran' : 'Catat Pembayaran Invoice Baru' }}
          </h3>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="savePayment" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih Invoice Vendor *</label>
            <select
              v-model.number="form.invoice_id"
              @change="onInvoiceSelect"
              required
              :disabled="Boolean(editingPayment)"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 disabled:opacity-60"
            >
              <option value="0" disabled>Pilih Invoice Vendor</option>
              <option v-for="inv in invoices" :key="inv.id" :value="inv.id">
                [{{ inv.invoice_number }}] {{ inv.vendor_name }} - Tagihan: {{ formatCurrency(inv.bill_amount) }} (Sisa: {{ formatCurrency(inv.remaining_due ?? (inv.bill_amount - inv.paid_amount)) }})
              </option>
            </select>
          </div>

          <!-- Preview Info Invoice -->
          <div v-if="selectedInvoiceInfo" class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 text-xs space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Total Tagihan Bersih:</span>
              <span class="font-semibold text-slate-900 dark:text-white">{{ formatCurrency(selectedInvoiceInfo.bill_amount) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Sudah Pernah Dibayar:</span>
              <span class="font-medium text-emerald-600">{{ formatCurrency(selectedInvoiceInfo.paid_amount) }}</span>
            </div>
            <div class="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700">
              <span class="text-slate-700 font-semibold dark:text-slate-300">Sisa Tagihan yang Harus Dilunasi:</span>
              <span class="font-semibold text-rose-600">
                {{ formatCurrency(selectedInvoiceInfo.remaining_due ?? (selectedInvoiceInfo.bill_amount - selectedInvoiceInfo.paid_amount)) }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Pembayaran *</label>
              <input
                v-model="form.payment_date"
                type="date"
                required
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipe Pembayaran *</label>
              <select
                v-model="form.payment_type"
                required
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 font-semibold"
              >
                <option value="Full Payment">Full Payment (Pelunasan Sekaligus)</option>
                <option value="DP">DP (Uang Muka)</option>
                <option value="Termin">Termin (Pembayaran Bertahap)</option>
                <option value="Pelunasan">Pelunasan (Sisa Pembayaran)</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nominal Bayar Rp *</label>
              <input
                v-model.number="form.amount"
                type="number"
                step="50000"
                required
                class="w-full px-3 py-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nomor Referensi / Kuitansi</label>
              <input
                v-model="form.receipt_number"
                type="text"
                placeholder="No. Transaksi / Giro / Ref Bank"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Faktur (Opsional)</label>
              <input
                v-model="form.faktur_number"
                type="text"
                placeholder="Jika pembayaran ini punya faktur sendiri"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nomor Bukti Potong (Opsional)</label>
              <input
                v-model="form.withholding_tax_number"
                type="text"
                placeholder="No. Bupot PPh"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Upload Bukti Bayar (Maks 8MB)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                @change="handleProofFile"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700"
              />
              <input
                v-model="form.proof_link"
                type="url"
                placeholder="atau tempel link bukti bayar (https://...)"
                class="w-full mt-1.5 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Upload Bukti Potong Pajak / Bupot (Maks 8MB)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                @change="handleBupotFile"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-700"
              />
              <input
                v-model="form.withholding_tax_proof_link"
                type="url"
                placeholder="atau tempel link bukti potong (https://...)"
                class="w-full mt-1.5 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan</label>
            <textarea
              v-model="form.notes"
              rows="2"
              placeholder="Catatan tambahan pembayaran..."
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
              {{ actionLoading ? 'Menyimpan...' : 'Simpan Pembayaran' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: DETAIL PEMBAYARAN ================= -->
    <div v-if="showDetailModal && detailPayment" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Detail Pembayaran</h3>
            <p class="text-xs text-slate-500 font-mono dark:text-slate-400">{{ detailPayment.payment_id }}</p>
          </div>
          <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-2 text-xs">
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Invoice:</span>
              <strong class="text-slate-900 dark:text-white">{{ detailPayment.invoice?.invoice_number }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Vendor:</span>
              <strong class="text-slate-900 dark:text-white">{{ detailPayment.invoice?.vendor_name }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Tanggal Bayar:</span>
              <strong class="text-slate-900 dark:text-white">{{ formatDate(detailPayment.payment_date) }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Tipe:</span>
              <span class="font-semibold text-blue-600">{{ detailPayment.payment_type }}</span>
            </div>
            <div class="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700 text-sm">
              <span class="font-semibold text-slate-900 dark:text-white">Nominal Bayar:</span>
              <span class="font-semibold text-emerald-600">{{ formatCurrency(detailPayment.amount) }}</span>
            </div>
          </div>

          <div v-if="detailPayment.receipt_number" class="text-slate-600 dark:text-slate-400">
            <span class="font-semibold">No. Ref:</span> {{ detailPayment.receipt_number }}
          </div>

          <div v-if="detailPayment.proof_path" class="pt-2">
            <a :href="detailPayment.proof_path" target="_blank" class="inline-flex items-center gap-1.5 text-red-600 hover:underline">
              <ExternalLink class="w-4 h-4" />
              <span>Buka Dokumen Bukti Bayar</span>
            </a>
          </div>

          <div v-if="detailPayment.withholding_tax_proof_path" class="pt-1">
            <a :href="detailPayment.withholding_tax_proof_path" target="_blank" class="inline-flex items-center gap-1.5 text-amber-600 hover:underline">
              <ExternalLink class="w-4 h-4" />
              <span>Buka Dokumen Bukti Potong Pajak (Bupot)</span>
            </a>
          </div>
        </div>

        <div class="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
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
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Hapus Pembayaran Ini?</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Pembayaran <strong>{{ paymentToDelete?.payment_id }}</strong> sebesar {{ formatCurrency(paymentToDelete?.amount) }} akan dihapus dan status invoice akan dihitung ulang.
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

    <!-- ================= MODAL: CETAK BUKTI KAS KELUAR (BKK) ================= -->
    <div v-if="showVoucherModal && voucherTarget" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white rounded-lg border border-slate-300 shadow-2xl max-w-2xl w-full p-6 space-y-4 my-8 max-h-[92vh] overflow-y-auto text-slate-900 dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
        <!-- Toolbar Modal (Hidden on Print) -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 print:hidden dark:border-slate-700/80">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">
              Pratinjau Bukti Kas Keluar
            </span>
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="sendVoucherWA(voucherTarget)"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              title="Kirim ke WhatsApp"
            >
              <MessageSquare class="w-3.5 h-3.5" />
              <span>Kirim WA</span>
            </button>
            <button
              @click="printVoucher"
              class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white transition-colors shadow-sm"
            >
              <Printer class="w-3.5 h-3.5" />
              <span>Cetak / PDF</span>
            </button>
            <button
              @click="showVoucherModal = false"
              class="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Printable Document Body -->
        <div class="p-6 border border-slate-300 rounded-lg space-y-5 bg-white text-slate-900 dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
          <!-- Kop Surat PT Kencana Maju Bersama -->
          <div class="flex items-center justify-between border-b-2 border-slate-900 pb-3">
            <div>
              <h1 class="text-2xl font-semibold text-[#C8102E] tracking-wider m-0">KENCANA&reg;</h1>
              <p class="text-[10px] font-semibold text-slate-800 tracking-wider m-0 dark:text-slate-100">AHLINYA BAJA RINGAN</p>
            </div>
            <div class="text-right text-[10px] text-slate-600 leading-tight dark:text-slate-300">
              <p class="font-semibold text-slate-900 text-xs dark:text-white">PT. KENCANA MAJU BERSAMA</p>
              <p>Kantor Pusat: Jl. Bubutan No. 127-135 Surabaya</p>
              <p>Telp. (031) 33601144 &bull; Email: finance@kencana.id</p>
            </div>
          </div>

          <!-- Judul Dokumen -->
          <div class="text-center py-1">
            <h2 class="text-base font-semibold tracking-wide uppercase text-slate-900 underline dark:text-white">
              BUKTI KAS KELUAR (BKK)
            </h2>
            <p class="text-xs font-mono text-slate-600 mt-1 dark:text-slate-300">
              No. Voucher: BKK-KMB/{{ String(voucherTarget.id).padStart(4, '0') }}/{{ voucherTarget.payment_date.substring(0, 7).replace('-', '') }} &bull; Tanggal: {{ formatDate(voucherTarget.payment_date) }}
            </p>
          </div>

          <!-- Informasi Penerima & Referensi -->
          <div class="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs dark:bg-slate-800/60 dark:border-slate-700/80">
            <div class="space-y-1.5">
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">Dibayarkan Kepada</span><span class="font-semibold text-slate-900 dark:text-white">: {{ voucherTarget.invoice?.vendor_name || '-' }}</span></div>
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">No. Invoice Vendor</span><span class="font-mono font-semibold text-slate-800 dark:text-slate-100">: {{ voucherTarget.invoice?.invoice_number || '-' }}</span></div>
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">Program Kerja</span><span class="font-semibold text-slate-800 dark:text-slate-100">: {{ voucherTarget.invoice?.budget?.program?.name || '-' }}</span></div>
            </div>
            <div class="space-y-1.5">
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">Jenis Pembayaran</span><span class="font-semibold text-blue-700 dark:text-blue-300">: {{ voucherTarget.payment_type }}</span></div>
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">No. Ref / Kwitansi</span><span class="font-mono text-slate-900 dark:text-white">: {{ voucherTarget.receipt_number || '-' }}</span></div>
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">No. Bupot Pajak</span><span class="font-mono text-slate-900 dark:text-white">: {{ voucherTarget.withholding_tax_number || '-' }}</span></div>
            </div>
          </div>

          <!-- Rincian Nilai Pembayaran -->
          <table class="w-full text-left text-xs border border-slate-300 border-collapse dark:border-slate-700/80">
            <thead class="bg-slate-100 font-semibold border-b border-slate-300 dark:bg-slate-800 dark:border-slate-700/80">
              <tr>
                <th class="p-2.5 border-r border-slate-300 dark:border-slate-700/80">Keterangan / Pos Pembayaran</th>
                <th class="p-2.5 text-right w-44">Jumlah (Rp)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td class="p-2.5 border-r border-slate-300 dark:border-slate-700/80">
                  <span class="font-semibold text-slate-900 dark:text-white">Dasar Pengenaan Pajak (DPP) Tagihan</span>
                  <div class="text-[10px] text-slate-500 dark:text-slate-400">{{ voucherTarget.invoice?.activity_name || 'Pembayaran Kegiatan Marketing' }}</div>
                </td>
                <td class="p-2.5 text-right font-medium text-slate-800 dark:text-slate-100">
                  {{ formatCurrency(voucherTarget.invoice?.dpp || voucherTarget.amount) }}
                </td>
              </tr>
              <tr v-if="voucherTarget.invoice?.ppn && voucherTarget.invoice.ppn > 0">
                <td class="p-2.5 border-r border-slate-300 text-emerald-700 font-medium dark:border-slate-700/80 dark:text-emerald-300">
                  PPN Ditambahkan
                </td>
                <td class="p-2.5 text-right font-medium text-emerald-700 dark:text-emerald-300">
                  + {{ formatCurrency(voucherTarget.invoice.ppn) }}
                </td>
              </tr>
              <tr v-if="voucherTarget.invoice?.pph && voucherTarget.invoice.pph > 0">
                <td class="p-2.5 border-r border-slate-300 text-amber-700 font-medium dark:border-slate-700/80 dark:text-amber-300">
                  Potongan PPh (Bupot PPh)
                </td>
                <td class="p-2.5 text-right font-medium text-amber-700 dark:text-amber-300">
                  - {{ formatCurrency(voucherTarget.invoice.pph) }}
                </td>
              </tr>
              <tr class="bg-slate-100 font-semibold text-sm dark:bg-slate-800">
                <td class="p-2.5 border-r border-slate-300 text-slate-900 dark:border-slate-700/80 dark:text-white">
                  TOTAL REALISASI KAS DIBAYARKAN (NETTO)
                </td>
                <td class="p-2.5 text-right text-emerald-700 dark:text-emerald-300">
                  {{ formatCurrency(voucherTarget.amount) }}
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Terbilang -->
          <div class="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-xs dark:bg-emerald-950/40 dark:border-emerald-900/60">
            <span class="font-semibold text-emerald-900 dark:text-emerald-300">Terbilang:</span>
            <p class="text-emerald-800 font-semibold italic mt-0.5 dark:text-emerald-300">
              # {{ angkaTerbilang(voucherTarget.amount) }} Rupiah #
            </p>
          </div>

          <!-- Catatan / Notes -->
          <div v-if="voucherTarget.notes" class="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs dark:bg-slate-800/60 dark:border-slate-700/80">
            <span class="font-semibold text-slate-700 dark:text-slate-300">Catatan Pembayaran:</span>
            <p class="text-slate-600 mt-0.5 italic dark:text-slate-300">{{ voucherTarget.notes }}</p>
          </div>

          <!-- Otorisasi 3 Kolom Tanda Tangan -->
          <div class="grid grid-cols-3 gap-2 pt-6 text-center text-xs">
            <div class="space-y-14">
              <p class="font-semibold text-slate-700 dark:text-slate-300">Dibayarkan Oleh,</p>
              <div>
                <p class="font-semibold text-slate-900 underline dark:text-white">Kasir / Finance Dept</p>
                <p class="text-[10px] text-slate-500 dark:text-slate-400">PT Kencana Maju Bersama</p>
              </div>
            </div>
            <div class="space-y-14">
              <p class="font-semibold text-slate-700 dark:text-slate-300">Diverifikasi Oleh,</p>
              <div>
                <p class="font-semibold text-slate-900 underline dark:text-white">Accounting / Tax</p>
                <p class="text-[10px] text-slate-500 dark:text-slate-400">PT Kencana Maju Bersama</p>
              </div>
            </div>
            <div class="space-y-14">
              <p class="font-semibold text-slate-700 dark:text-slate-300">Disetujui Oleh,</p>
              <div>
                <p class="font-semibold text-slate-900 underline dark:text-white">Finance Manager / Direksi</p>
                <p class="text-[10px] text-slate-500 dark:text-slate-400">PT Kencana Maju Bersama</p>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 print:hidden">
          <button
            type="button"
            @click="showVoucherModal = false"
            class="px-4 py-2 rounded-lg text-slate-600 font-semibold hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-800 dark:text-slate-300"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>