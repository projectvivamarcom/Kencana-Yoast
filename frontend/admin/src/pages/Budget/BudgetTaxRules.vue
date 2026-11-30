<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import {
  Percent,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Calculator,
  HelpCircle,
  FileText,
  X,
  ArrowRight
} from 'lucide-vue-next'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetTaxRule } from '../../types/budget'
import PageHeader from '../../components/common/PageHeader.vue'

const loading = ref(false)
const actionLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const taxRules = ref<BudgetTaxRule[]>([])
const searchQuery = ref('')

// Modal state
const showModal = ref(false)
const editingRule = ref<BudgetTaxRule | null>(null)
const form = ref({
  rule_id: '',
  name: '',
  is_ppn_included: false,
  dpp_factor: 1.0,
  ppn_rate: 0.11,
  pph_rate: 0.02,
  status: 'Aktif' as 'Aktif' | 'Nonaktif',
  description: ''
})

// Delete modal
const showDeleteModal = ref(false)
const ruleToDelete = ref<BudgetTaxRule | null>(null)

// Simulator state
const simNominal = ref<number>(10000000)
const simRuleId = ref<number | null>(null)
const simResult = ref<{
  initial_amount: number
  amount_before_ppn: number
  dpp: number
  ppn: number
  pph: number
  bill_amount: number
  is_ppn_included: boolean
} | null>(null)

async function loadRules() {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await budgetApi.getTaxRules()
    taxRules.value = res
    if (res.length > 0 && simRuleId.value === null) {
      simRuleId.value = res[0].id
    }
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat rumus pajak'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadRules()
  runSimulation()
})

// Filtered rules
const filteredRules = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  if (!q) return taxRules.value
  return taxRules.value.filter(r =>
    r.rule_id.toLowerCase().includes(q) ||
    r.name.toLowerCase().includes(q) ||
    (r.description && r.description.toLowerCase().includes(q))
  )
})

function openModal(rule?: BudgetTaxRule) {
  if (rule) {
    editingRule.value = rule
    form.value = {
      rule_id: rule.rule_id,
      name: rule.name,
      is_ppn_included: Boolean(rule.is_ppn_included),
      dpp_factor: Number(rule.dpp_factor),
      ppn_rate: Number(rule.ppn_rate),
      pph_rate: Number(rule.pph_rate),
      status: rule.status,
      description: rule.description || ''
    }
  } else {
    editingRule.value = null
    const nextNum = taxRules.value.length + 1
    form.value = {
      rule_id: `R${nextNum}`,
      name: '',
      is_ppn_included: false,
      dpp_factor: 1.0,
      ppn_rate: 0.11,
      pph_rate: 0.02,
      status: 'Aktif',
      description: ''
    }
  }
  showModal.value = true
}

async function saveRule() {
  if (!form.value.rule_id.trim() || !form.value.name.trim()) {
    errorMessage.value = 'Kode Rumus dan Nama Rumus wajib diisi'
    return
  }
  actionLoading.value = true
  errorMessage.value = ''
  try {
    const payload = {
      ...form.value,
      dpp_factor: Number(form.value.dpp_factor),
      ppn_rate: Number(form.value.ppn_rate),
      pph_rate: Number(form.value.pph_rate)
    }
    if (editingRule.value) {
      await budgetApi.updateTaxRule(editingRule.value.id, payload)
      successMessage.value = 'Rumus pajak berhasil diperbarui'
    } else {
      await budgetApi.createTaxRule(payload)
      successMessage.value = 'Rumus pajak berhasil ditambahkan'
    }
    showModal.value = false
    await loadRules()
    runSimulation()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan rumus pajak'
  } finally {
    actionLoading.value = false
  }
}

function confirmDelete(rule: BudgetTaxRule) {
  ruleToDelete.value = rule
  showDeleteModal.value = true
}

async function executeDelete() {
  if (!ruleToDelete.value) return
  actionLoading.value = true
  try {
    await budgetApi.deleteTaxRule(ruleToDelete.value.id)
    successMessage.value = `Rumus pajak ${ruleToDelete.value.rule_id} berhasil dihapus`
    showDeleteModal.value = false
    ruleToDelete.value = null
    await loadRules()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menghapus rumus pajak'
  } finally {
    actionLoading.value = false
  }
}

// SIMULATOR LOGIC
function runSimulation() {
  if (!simRuleId.value) return
  const rule = taxRules.value.find(r => r.id === simRuleId.value)
  if (!rule) return

  const nominal = Number(simNominal.value) || 0
  const isPpnIncluded = Boolean(rule.is_ppn_included)
  const dppFactor = Number(rule.dpp_factor)
  const ppnRate = Number(rule.ppn_rate)
  const pphRate = Number(rule.pph_rate)

  let base = 0
  let dpp = 0
  let ppn = 0
  let pph = 0
  let billAmount = 0

  if (isPpnIncluded) {
    // Nominal includes PPN
    base = nominal / (1 + (ppnRate * dppFactor))
    dpp = base * dppFactor
    ppn = dpp * ppnRate
    pph = base * pphRate
    billAmount = nominal - pph
  } else {
    // Nominal excludes PPN
    base = nominal
    dpp = base * dppFactor
    ppn = dpp * ppnRate
    pph = base * pphRate
    billAmount = (dpp + ppn) - pph
  }

  simResult.value = {
    initial_amount: nominal,
    amount_before_ppn: Math.round(base),
    dpp: Math.round(dpp),
    ppn: Math.round(ppn),
    pph: Math.round(pph),
    bill_amount: Math.round(billAmount),
    is_ppn_included: isPpnIncluded
  }
}

watch([simNominal, simRuleId], () => {
  runSimulation()
})

function formatCurrency(val: number | null | undefined): string {
  if (val === null || val === undefined) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

function formatPercent(val: number): string {
  return `${(val * 100).toFixed(val * 100 % 1 === 0 ? 0 : 2)}%`
}
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Rumus Pajak Budget Marketing"
      subtitle="Master aturan perhitungan otomatis DPP, PPN, PPh, dan Tagihan Bersih vendor"
      :totalCount="taxRules.length"
      totalLabel="Rumus Pajak"
    >
      <template #actions>
        <button
          @click="openModal()"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Rumus Pajak</span>
        </button>
      </template>

      <template #right>
        <button
          @click="loadRules"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data aturan pajak"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Alert Messages -->
    <div v-if="successMessage" class="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
      <CheckCircle2 class="w-4 h-4 shrink-0" />
      <span>{{ successMessage }}</span>
    </div>
    <div v-if="errorMessage" class="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- MAIN GRID: Tax Rules Table + Interactive Tax Simulator -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <!-- TAX RULES TABLE (2 Cols) -->
      <div class="xl:col-span-2 space-y-4">
        <!-- Search bar -->
        <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div class="relative flex-1">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari kode atau nama rumus pajak..."
              class="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 dark:placeholder-slate-500"
            />
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400">Total: {{ filteredRules.length }} Rumus</span>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                  <th class="py-3 px-4">ID</th>
                  <th class="py-3 px-4">Nama Rumus</th>
                  <th class="py-3 px-4 text-center">Inc. PPN</th>
                  <th class="py-3 px-4 text-right">Faktor DPP</th>
                  <th class="py-3 px-4 text-right">Tarif PPN</th>
                  <th class="py-3 px-4 text-right">Tarif PPh</th>
                  <th class="py-3 px-4 text-center">Status</th>
                  <th class="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr
                  v-for="rule in filteredRules"
                  :key="rule.id"
                  class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td class="py-3 px-4 font-mono font-semibold text-xs text-red-600 dark:text-red-400">
                    {{ rule.rule_id }}
                  </td>
                  <td class="py-3 px-4">
                    <div class="font-semibold text-slate-900 dark:text-white">{{ rule.name }}</div>
                    <div v-if="rule.description" class="text-xs text-slate-500 max-w-xs truncate dark:text-slate-400">{{ rule.description }}</div>
                  </td>
                  <td class="py-3 px-4 text-center">
                    <span
                      :class="[
                        'text-xs font-semibold px-2 py-0.5 rounded-full',
                        rule.is_ppn_included
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      ]"
                    >
                      {{ rule.is_ppn_included ? 'Termasuk' : 'Tidak' }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-right font-mono text-xs">{{ Number(rule.dpp_factor).toFixed(2) }}</td>
                  <td class="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400 text-xs">
                    {{ formatPercent(Number(rule.ppn_rate)) }}
                  </td>
                  <td class="py-3 px-4 text-right font-semibold text-amber-600 dark:text-amber-400 text-xs">
                    {{ formatPercent(Number(rule.pph_rate)) }}
                  </td>
                  <td class="py-3 px-4 text-center">
                    <span
                      :class="[
                        'text-xs font-semibold px-2 py-0.5 rounded-full',
                        rule.status === 'Aktif'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      ]"
                    >
                      {{ rule.status }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-right">
                    <div class="inline-flex items-center gap-1">
                      <button
                        @click="openModal(rule)"
                        class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                        title="Edit Rumus"
                      >
                        <Edit2 class="w-4 h-4" />
                      </button>
                      <button
                        @click="confirmDelete(rule)"
                        class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="Hapus Rumus"
                      >
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="!filteredRules.length">
                  <td colspan="8" class="py-8 text-center text-slate-400 text-sm">
                    Tidak ada rumus pajak yang ditemukan.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- INTERACTIVE TAX SIMULATOR (1 Col) -->
      <div class="space-y-4">
        <div class="bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div class="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div class="p-2 bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 rounded-lg">
              <Calculator class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Simulator Pajak Interaktif</h2>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">Uji hitung otomatis rumus pajak secara langsung</p>
            </div>
          </div>

          <!-- Input Nominal Awal -->
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nominal Awal Invoice (Rp)</label>
            <div class="relative">
              <span class="absolute left-3 top-2.5 text-sm font-semibold text-slate-400">Rp</span>
              <input
                v-model.number="simNominal"
                type="number"
                step="100000"
                placeholder="10000000"
                class="w-full pl-10 pr-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <!-- Select Tax Rule -->
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih Rumus Pajak</label>
            <select
              v-model="simRuleId"
              class="w-full px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option v-for="rule in taxRules" :key="rule.id" :value="rule.id">
                [{{ rule.rule_id }}] {{ rule.name }}
              </option>
            </select>
          </div>

          <!-- Real-Time Calculation Results -->
          <div v-if="simResult" class="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2.5">
            <div class="flex items-center justify-between text-xs pb-2 border-b border-slate-200 dark:border-slate-700">
              <span class="text-slate-500 dark:text-slate-400">Tipe Pajak:</span>
              <span class="font-semibold text-slate-800 dark:text-slate-200">
                {{ simResult.is_ppn_included ? 'Termasuk PPN (Include)' : 'Tidak Termasuk PPN (Exclude)' }}
              </span>
            </div>

            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-600 dark:text-slate-400">Nilai Sebelum PPN:</span>
              <span class="font-medium text-slate-900 dark:text-white">{{ formatCurrency(simResult.amount_before_ppn) }}</span>
            </div>

            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-600 dark:text-slate-400">DPP (Dasar Pengenaan Pajak):</span>
              <span class="font-semibold text-slate-900 dark:text-white">{{ formatCurrency(simResult.dpp) }}</span>
            </div>

            <div class="flex items-center justify-between text-xs">
              <span class="text-emerald-600 dark:text-emerald-400 font-medium">(+) PPN:</span>
              <span class="font-semibold text-emerald-600 dark:text-emerald-400">+ {{ formatCurrency(simResult.ppn) }}</span>
            </div>

            <div class="flex items-center justify-between text-xs">
              <span class="text-amber-600 dark:text-amber-400 font-medium">(-) PPh (Potongan):</span>
              <span class="font-semibold text-amber-600 dark:text-amber-400">- {{ formatCurrency(simResult.pph) }}</span>
            </div>

            <div class="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-900 dark:text-white">Nominal Tagihan Bersih</div>
                <div class="text-[10px] text-slate-400">(Wajib dibayar ke vendor)</div>
              </div>
              <div class="text-lg font-semibold text-red-600 dark:text-red-400">
                {{ formatCurrency(simResult.bill_amount) }}
              </div>
            </div>
          </div>

          <!-- Documentation note -->
          <div class="p-3 bg-blue-50/60 dark:bg-blue-950/30 rounded-lg border border-blue-200/60 dark:border-blue-900/40 text-xs text-blue-900 dark:text-blue-300 space-y-1">
            <div class="font-semibold flex items-center gap-1">
              <HelpCircle class="w-3.5 h-3.5" />
              <span>Ketentuan Formula Resmi:</span>
            </div>
            <p class="text-[11px] leading-relaxed text-blue-800 dark:text-blue-300">
              Backend Laravel berfungsi sebagai <em>single source of truth</em> perhitungan. Setiap invoice otomatis diverifikasi ulang dengan formula ini.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: CREATE / EDIT TAX RULE ================= -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ editingRule ? 'Edit Rumus Pajak' : 'Tambah Rumus Pajak Baru' }}
          </h3>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveRule" class="space-y-4">
          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kode Rumus *</label>
              <input
                v-model="form.rule_id"
                type="text"
                required
                placeholder="R1"
                class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 uppercase"
              />
            </div>
            <div class="col-span-2">
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Rumus *</label>
              <input
                v-model="form.name"
                type="text"
                required
                placeholder="Contoh: Exclude PPN 11% + PPh 23 (2%)"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <!-- Include PPN toggle -->
          <div class="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <div class="text-xs font-semibold text-slate-900 dark:text-white">Nominal Sudah Termasuk PPN (Include)</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">Centang jika invoice vendor mencantumkan harga total termasuk PPN</div>
            </div>
            <input
              v-model="form.is_ppn_included"
              type="checkbox"
              class="w-4 h-4 rounded text-red-600 focus:ring-red-500 border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Faktor DPP</label>
              <input
                v-model.number="form.dpp_factor"
                type="number"
                step="0.01"
                min="0"
                class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tarif PPN (e.g. 0.11)</label>
              <input
                v-model.number="form.ppn_rate"
                type="number"
                step="0.01"
                min="0"
                class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tarif PPh (e.g. 0.02)</label>
              <input
                v-model.number="form.pph_rate"
                type="number"
                step="0.005"
                min="0"
                class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
            <select
              v-model="form.status"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Keterangan</label>
            <textarea
              v-model="form.description"
              rows="2"
              placeholder="Catatan penggunaan rumus..."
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
              {{ actionLoading ? 'Menyimpan...' : 'Simpan Rumus' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: DELETE CONFIRMATION ================= -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 text-center space-y-4">
        <div class="w-10 h-10 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 rounded-lg flex items-center justify-center mx-auto">
          <Trash2 class="w-5 h-5" />
        </div>
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Hapus Rumus Pajak?</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Rumus <strong>{{ ruleToDelete?.rule_id }} - {{ ruleToDelete?.name }}</strong> akan dihapus permanen jika belum digunakan pada invoice vendor.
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