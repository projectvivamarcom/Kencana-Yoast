<template>
  <div class="p-4 md:p-6 space-y-5 bg-slate-50 min-h-screen">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <FileText class="w-6 h-6 text-blue-700" />
          Leads Penawaran Website
        </h1>
        <p class="text-xs text-slate-500 mt-0.5">
          Data prospek yang masuk dari formulir landing page <span class="font-medium text-slate-700">/penawaran</span>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          @click="loadLeads"
          :disabled="loading"
          class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 disabled:opacity-50"
        >
          <Loader2 v-if="loading" class="w-3.5 h-3.5 animate-spin text-blue-600" />
          <RefreshCw v-else class="w-3.5 h-3.5" />
          {{ loading ? 'Memuat...' : 'Muat Ulang' }}
        </button>
        <button
          @click="exportCSV"
          class="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 flex items-center gap-1.5"
        >
          <Download class="w-3.5 h-3.5" /> Ekspor CSV
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-slate-600">
        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Leads</div>
        <div class="text-xl font-bold text-slate-900 mt-1">{{ summary.total }}</div>
      </div>
      <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-blue-600">
        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Baru</div>
        <div class="text-xl font-bold text-blue-700 mt-1">{{ summary.baru }}</div>
      </div>
      <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-amber-500">
        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Follow Up</div>
        <div class="text-xl font-bold text-amber-700 mt-1">{{ summary.follow_up }}</div>
      </div>
      <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-green-600">
        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Order</div>
        <div class="text-xl font-bold text-green-700 mt-1">{{ summary.order }}</div>
      </div>
      <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-slate-400 col-span-2 sm:col-span-1">
        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Dibatalkan</div>
        <div class="text-xl font-bold text-slate-600 mt-1">{{ summary.dibatalkan }}</div>
      </div>
    </div>

    <!-- Error Banner -->
    <div v-if="errorMsg" class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs">
      {{ errorMsg }}
    </div>

    <!-- Table Card -->
    <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="text-xs text-slate-500">
          Menampilkan <span class="font-semibold text-slate-700">{{ filteredLeads.length }}</span> dari
          <span class="font-semibold text-slate-700">{{ leads.length }}</span> leads
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input
            v-model="search"
            type="search"
            placeholder="Cari nama / HP / email / kota / produk..."
            class="px-3 py-1.5 text-xs border border-slate-300 rounded-lg min-w-[240px]"
          />
          <select v-model="statusFilter" class="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg">
            <option value="ALL">Semua Status</option>
            <option value="Baru">Baru</option>
            <option value="Follow Up">Follow Up</option>
            <option value="Order">Order</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left border-collapse min-w-[960px]">
          <thead>
            <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
              <th class="p-2.5">Nama &amp; Masuk</th>
              <th class="p-2.5">Kontak</th>
              <th class="p-2.5">Kota</th>
              <th class="p-2.5">Produk</th>
              <th class="p-2.5">Sumber / UTM</th>
              <th class="p-2.5">Status</th>
              <th class="p-2.5">PIC &amp; Jadwal FU</th>
              <th class="p-2.5">Catatan</th>
              <th class="p-2.5">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading && !filteredLeads.length">
              <td colspan="9" class="text-center py-8 text-slate-400">Memuat data leads penawaran...</td>
            </tr>
            <tr v-else-if="!filteredLeads.length">
              <td colspan="9" class="text-center py-8 text-slate-400">Belum ada data leads dari formulir penawaran.</td>
            </tr>
            <tr v-for="lead in filteredLeads" :key="lead.id" class="border-b border-slate-100 hover:bg-slate-50">
              <td class="p-2.5">
                <div class="font-semibold text-slate-800">{{ lead.name }}</div>
                <div class="text-[11px] text-slate-400">{{ formatDateTimeID(lead.created_at) }}</div>
              </td>
              <td class="p-2.5">
                <div class="font-medium text-slate-700">{{ lead.phone }}</div>
                <div class="text-[11px] text-slate-500">{{ lead.email }}</div>
              </td>
              <td class="p-2.5">{{ lead.city || '-' }}</td>
              <td class="p-2.5 font-medium text-slate-700">{{ lead.product || '-' }}</td>
              <td class="p-2.5">
                <div class="text-slate-700">{{ lead.utm_source || lead.source_path || '/penawaran' }}</div>
                <div v-if="lead.utm_campaign || lead.utm_medium" class="text-[11px] text-slate-400">
                  {{ [lead.utm_medium, lead.utm_campaign].filter(Boolean).join(' / ') }}
                </div>
              </td>
              <td class="p-2.5">
                <span
                  class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  :class="{
                    'bg-blue-100 text-blue-700': lead.status === 'Baru',
                    'bg-amber-100 text-amber-800': lead.status === 'Follow Up',
                    'bg-green-100 text-green-700': lead.status === 'Order',
                    'bg-slate-200 text-slate-600': lead.status === 'Dibatalkan'
                  }"
                >
                  {{ lead.status }}
                </span>
              </td>
              <td class="p-2.5">
                <div class="text-slate-700">{{ lead.pic_name || '-' }}</div>
                <div v-if="lead.next_follow_up_at" class="text-[11px] text-amber-700 font-medium">
                  Next: {{ formatDateID(lead.next_follow_up_at) }}
                </div>
              </td>
              <td class="p-2.5 max-w-[200px]">
                <div class="truncate text-slate-600" :title="lead.notes || ''">{{ lead.notes || '-' }}</div>
              </td>
              <td class="p-2.5">
                <div class="flex items-center gap-1.5">
                  <button
                    @click="openModal(lead)"
                    class="px-2.5 py-1 rounded-md bg-blue-900 text-white hover:bg-blue-800 text-[11px] font-medium"
                  >
                    Kelola
                  </button>
                  <button
                    @click="deleteLead(lead)"
                    class="px-2 py-1 rounded-md border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-medium"
                  >
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Update Lead Penawaran -->
    <div v-if="modal.open" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl max-w-md w-full p-5 shadow-xl space-y-3.5">
        <h3 class="text-base font-bold text-blue-900">Kelola Lead Penawaran: {{ modal.name }}</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="space-y-1">
            <label class="text-xs font-semibold text-slate-600">Status</label>
            <select v-model="modal.status" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg">
              <option value="Baru">Baru</option>
              <option value="Follow Up">Follow Up</option>
              <option value="Order">Order</option>
              <option value="Dibatalkan">Dibatalkan</option>
            </select>
          </div>
          <div class="space-y-1">
            <label class="text-xs font-semibold text-slate-600">PIC Telemarketing</label>
            <input
              v-model="modal.pic_name"
              type="text"
              placeholder="Nama PIC"
              class="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-600">Tanggal Follow-up Terakhir</label>
          <input
            type="date"
            v-model="modal.last_follow_up_at"
            class="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
          <p class="text-[11px] text-slate-400">
            Jika status Follow Up dan tanggal diisi, jadwal berikutnya otomatis dihitung +3 bulan.
          </p>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-600">Catatan Hasil Follow-up</label>
          <textarea
            v-model="modal.notes"
            rows="3"
            placeholder="Catat hasil komunikasi dengan customer..."
            class="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          ></textarea>
        </div>
        <div v-if="modal.error" class="text-xs text-red-600">{{ modal.error }}</div>
        <div class="flex justify-end gap-2 pt-1">
          <button @click="modal.open = false" class="px-3 py-1.5 text-xs border border-slate-300 rounded-lg">
            Batal
          </button>
          <button
            @click="submitModal"
            :disabled="modal.saving"
            class="px-3 py-1.5 text-xs bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50"
          >
            {{ modal.saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div
      v-if="toastMsg"
      class="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-lg shadow-lg"
    >
      {{ toastMsg }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { FileText, Loader2, RefreshCw, Download } from 'lucide-vue-next'
import {
  penawaranLeadService,
  type PenawaranLead,
  type PenawaranLeadStatus,
  type PenawaranLeadSummary
} from '../../services/penawaranLeadService'

const leads = ref<PenawaranLead[]>([])
const summary = ref<PenawaranLeadSummary>({ total: 0, baru: 0, follow_up: 0, order: 0, dibatalkan: 0 })
const loading = ref(false)
const errorMsg = ref('')
const toastMsg = ref('')
const search = ref('')
const statusFilter = ref<'ALL' | PenawaranLeadStatus>('ALL')

const modal = reactive<{
  open: boolean
  id: number
  name: string
  status: PenawaranLeadStatus
  pic_name: string
  last_follow_up_at: string
  notes: string
  saving: boolean
  error: string
}>({
  open: false,
  id: 0,
  name: '',
  status: 'Baru',
  pic_name: '',
  last_follow_up_at: '',
  notes: '',
  saving: false,
  error: ''
})

const filteredLeads = computed(() => {
  const q = search.value.trim().toLowerCase()
  return leads.value.filter(lead => {
    if (statusFilter.value !== 'ALL' && lead.status !== statusFilter.value) return false
    if (q) {
      const hay = [lead.name, lead.phone, lead.email, lead.city || '', lead.product || '', lead.pic_name || '', lead.notes || '']
        .join(' ')
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

function showToast(msg: string) {
  toastMsg.value = msg
  setTimeout(() => {
    toastMsg.value = ''
  }, 3500)
}

function formatDateID(str: string | null) {
  if (!str) return '-'
  const d = new Date(str + 'T00:00:00')
  if (isNaN(d.getTime())) return str
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatDateTimeID(str: string | null) {
  if (!str) return '-'
  const d = new Date(str)
  if (isNaN(d.getTime())) return str
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

async function loadLeads() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await penawaranLeadService.list()
    leads.value = res.data || []
    if (res.summary) summary.value = res.summary
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message || err?.message || 'Gagal memuat data leads penawaran.'
  } finally {
    loading.value = false
  }
}

function openModal(lead: PenawaranLead) {
  modal.id = lead.id
  modal.name = lead.name
  modal.status = lead.status
  modal.pic_name = lead.pic_name || ''
  modal.last_follow_up_at = lead.last_follow_up_at || new Date().toISOString().slice(0, 10)
  modal.notes = lead.notes || ''
  modal.error = ''
  modal.open = true
}

async function submitModal() {
  modal.saving = true
  modal.error = ''
  try {
    await penawaranLeadService.update(modal.id, {
      status: modal.status,
      pic_name: modal.pic_name.trim() || null,
      last_follow_up_at: modal.last_follow_up_at || null,
      notes: modal.notes.trim() || null
    })
    modal.open = false
    showToast('Lead penawaran berhasil diperbarui.')
    await loadLeads()
  } catch (err: any) {
    modal.error = err?.response?.data?.message || err?.message || 'Gagal memperbarui data lead.'
  } finally {
    modal.saving = false
  }
}

async function deleteLead(lead: PenawaranLead) {
  if (!confirm(`Hapus lead "${lead.name}" dari daftar penawaran?`)) return
  try {
    await penawaranLeadService.remove(lead.id)
    showToast('Lead penawaran dihapus.')
    await loadLeads()
  } catch (err: any) {
    showToast(err?.response?.data?.message || err?.message || 'Gagal menghapus lead.')
  }
}

function exportCSV() {
  const csvEsc = (v: unknown) => '"' + String(v ?? '').replace(/"/g, '""') + '"'
  const lines: unknown[][] = [
    ['LEADS FORMULIR PENAWARAN WEBSITE (/penawaran)'],
    ['Nama', 'Telepon', 'Email', 'Kota', 'Produk', 'Status', 'PIC', 'Next FU', 'Sumber/UTM', 'Catatan', 'Tanggal Masuk']
  ]
  filteredLeads.value.forEach(lead => {
    lines.push([
      lead.name,
      lead.phone,
      lead.email,
      lead.city || '',
      lead.product || '',
      lead.status,
      lead.pic_name || '',
      lead.next_follow_up_at || '',
      lead.utm_source || lead.source_path || '/penawaran',
      lead.notes || '',
      lead.created_at
    ])
  })
  const csv = '\uFEFF' + lines.map(row => row.map(csvEsc).join(',')).join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'leads-penawaran-website-' + new Date().toISOString().slice(0, 10) + '.csv'
  a.click()
  URL.revokeObjectURL(url)
}

onMounted(() => {
  loadLeads()
})
</script>
