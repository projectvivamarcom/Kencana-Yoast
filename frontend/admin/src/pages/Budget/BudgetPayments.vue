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
  Download
} from 'lucide-vue-next'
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
  withholding_tax_number: '',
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
      withholding_tax_number: pay.withholding_tax_number || '',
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
      withholding_tax_number: '',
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
    if (form.value.withholding_tax_number) formData.append('withholding_tax_number', form.value.withholding_tax_number)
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
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
      <div class="flex items-center gap-3">
        <div class="p-2.5 bg-red-600/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl">
          <CreditCard class="w-6 h-6" />
        </div>
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Pembayaran Vendor Marketing</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">Pencatatan realisasi kas pembayaran invoice vendor, bukti bayar, dan bukti potong pajak (Bupot)</p>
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

        <button
          @click="loadData"
          :disabled="loading"
          class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors"
          title="Segarkan"
        >
          <RefreshCw :class="['w-4 h-4', { 'animate-spin': loading }]" />
        </button>

        <button
          @click="openModal()"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors shadow-sm"
        >
          <Plus class="w-4 h-4" />
          <span>Catat Pembayaran</span>
        </button>
      </div>
    </div>

    <!-- Alert Messages -->
    <div v-if="successMessage" class="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-2">
      <CheckCircle2 class="w-4 h-4 shrink-0" />
      <span>{{ successMessage }}</span>
    </div>
    <div v-if="errorMessage" class="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-sm flex items-center gap-2">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Summary KPI -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Kas Terbayar {{ selectedYear }}</span>
        <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{{ formatCurrency(totalPaid) }}</div>
        <div class="text-xs text-slate-400 mt-0.5">Dasar Kas (Pembayaran Nyata)</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Jumlah Transaksi Bayar</span>
        <div class="text-2xl font-bold text-slate-900 dark:text-white mt-1">{{ payments.length }} Transaksi</div>
        <div class="text-xs text-slate-400 mt-0.5">Tercatat di sistem</div>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Invoice Belum Lunas</span>
        <div class="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
          {{ invoices.filter(i => i.status !== 'Paid').length }} Invoice
        </div>
        <div class="text-xs text-slate-400 mt-0.5">Menunggu pelunasan kas</div>
      </div>
    </div>

    <!-- Payments Table -->
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <!-- Search bar -->
      <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <div class="relative flex-1 sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari ID pembayaran, no. invoice, vendor..."
            class="w-full pl-9 pr-3 py-1.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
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
              v-for="pay in filteredPayments"
              :key="pay.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-3 px-4 font-mono font-bold text-xs text-red-600 dark:text-red-400">
                {{ pay.payment_id }}
              </td>
              <td class="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                {{ formatDate(pay.payment_date) }}
              </td>
              <td class="py-3 px-4">
                <div class="font-semibold text-slate-900 dark:text-white">{{ pay.invoice?.invoice_number }}</div>
                <div class="text-xs text-slate-500">{{ pay.invoice?.vendor_name }}</div>
              </td>
              <td class="py-3 px-4">
                <span class="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300">
                  {{ pay.payment_type }}
                </span>
              </td>
              <td class="py-3 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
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
                  <button
                    @click="viewDetail(pay)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Detail Pembayaran"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="openModal(pay)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
    </div>

    <!-- ================= MODAL: RECORD PAYMENT ================= -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">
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
              class="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 disabled:opacity-60"
            >
              <option value="0" disabled>Pilih Invoice Vendor</option>
              <option v-for="inv in invoices" :key="inv.id" :value="inv.id">
                [{{ inv.invoice_number }}] {{ inv.vendor_name }} - Tagihan: {{ formatCurrency(inv.bill_amount) }} (Sisa: {{ formatCurrency(inv.remaining_due ?? (inv.bill_amount - inv.paid_amount)) }})
              </option>
            </select>
          </div>

          <!-- Preview Info Invoice -->
          <div v-if="selectedInvoiceInfo" class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-500">Total Tagihan Bersih:</span>
              <span class="font-bold text-slate-900 dark:text-white">{{ formatCurrency(selectedInvoiceInfo.bill_amount) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Sudah Pernah Dibayar:</span>
              <span class="font-medium text-emerald-600">{{ formatCurrency(selectedInvoiceInfo.paid_amount) }}</span>
            </div>
            <div class="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700">
              <span class="text-slate-700 font-semibold">Sisa Tagihan yang Harus Dilunasi:</span>
              <span class="font-bold text-rose-600">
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
                class="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipe Pembayaran *</label>
              <select
                v-model="form.payment_type"
                required
                class="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 font-semibold"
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
                class="w-full px-3 py-2 text-sm font-bold text-emerald-600 dark:text-emerald-400 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nomor Referensi / Kuitansi</label>
              <input
                v-model="form.receipt_number"
                type="text"
                placeholder="No. Transaksi / Giro / Ref Bank"
                class="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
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
                class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Upload Bukti Potong Pajak / Bupot (Maks 8MB)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                @change="handleBupotFile"
                class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-700"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan</label>
            <textarea
              v-model="form.notes"
              rows="2"
              placeholder="Catatan tambahan pembayaran..."
              class="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            ></textarea>
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showModal = false"
              class="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="actionLoading"
              class="px-4 py-2 text-sm font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
            >
              {{ actionLoading ? 'Menyimpan...' : 'Simpan Pembayaran' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: DETAIL PEMBAYARAN ================= -->
    <div v-if="showDetailModal && detailPayment" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Detail Pembayaran</h3>
            <p class="text-xs text-slate-500 font-mono">{{ detailPayment.payment_id }}</p>
          </div>
          <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-2 text-xs">
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-500">Invoice:</span>
              <strong class="text-slate-900 dark:text-white">{{ detailPayment.invoice?.invoice_number }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Vendor:</span>
              <strong class="text-slate-900 dark:text-white">{{ detailPayment.invoice?.vendor_name }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Tanggal Bayar:</span>
              <strong class="text-slate-900 dark:text-white">{{ formatDate(detailPayment.payment_date) }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Tipe:</span>
              <span class="font-semibold text-blue-600">{{ detailPayment.payment_type }}</span>
            </div>
            <div class="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700 text-sm">
              <span class="font-bold text-slate-900 dark:text-white">Nominal Bayar:</span>
              <span class="font-bold text-emerald-600">{{ formatCurrency(detailPayment.amount) }}</span>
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
            class="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: DELETE CONFIRMATION ================= -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 text-center space-y-4">
        <div class="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
          <Trash2 class="w-6 h-6" />
        </div>
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-white">Hapus Pembayaran Ini?</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Pembayaran <strong>{{ paymentToDelete?.payment_id }}</strong> sebesar {{ formatCurrency(paymentToDelete?.amount) }} akan dihapus dan status invoice akan dihitung ulang.
          </p>
        </div>
        <div class="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            @click="showDeleteModal = false"
            class="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            @click="executeDelete"
            :disabled="actionLoading"
            class="px-4 py-2 text-sm font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors disabled:opacity-50"
          >
            {{ actionLoading ? 'Menghapus...' : 'Ya, Hapus' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>