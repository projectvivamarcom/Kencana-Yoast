<template>
  <div class="p-6 space-y-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Pengajuan Event Cabang — PIC Cabang</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          Form pengajuan event cabang lengkap dengan biaya proposal, benefit, rentang tanggal, dan dokumen pendukung.
        </p>
      </div>
      <button
        @click="openCreateModal"
        class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold shadow-sm"
      >
        + Ajukan Event Baru
      </button>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
      <input
        v-model="filters.search"
        @input="fetchItems"
        type="text"
        placeholder="Cari nama event, kode, lokasi..."
        class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
      />
      <select v-model="filters.branch_id" @change="fetchItems" class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
        <option value="">Semua Cabang</option>
        <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
      </select>
      <select v-model="filters.event_type" @change="fetchItems" class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
        <option value="">Semua Jenis Event</option>
        <option v-for="t in eventTypes" :key="t" :value="t">{{ t }}</option>
      </select>
      <select v-model="filters.status" @change="fetchItems" class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
        <option value="">Semua Status</option>
        <option value="draft">Draft</option>
        <option value="submitted">Diajukan</option>
        <option value="revision">Revisi</option>
        <option value="approved">Disetujui</option>
        <option value="rejected">Ditolak</option>
        <option value="completed">Selesai</option>
      </select>
    </div>

    <!-- Table -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 uppercase text-xs">
            <tr>
              <th class="px-4 py-3">Kode & Event</th>
              <th class="px-4 py-3">Jenis Event</th>
              <th class="px-4 py-3">Cabang & Lokasi</th>
              <th class="px-4 py-3">Tanggal Event</th>
              <th class="px-4 py-3">Biaya Proposal</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-8 text-center text-slate-400">Memuat data pengajuan event...</td>
            </tr>
            <tr v-else-if="items.length === 0">
              <td colspan="7" class="px-4 py-8 text-center text-slate-400">Belum ada pengajuan event.</td>
            </tr>
            <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <td class="px-4 py-3">
                <div class="font-semibold text-slate-900 dark:text-white">{{ item.event_name }}</div>
                <div class="text-xs text-slate-500">{{ item.event_code }}</div>
              </td>
              <td class="px-4 py-3">
                {{ item.event_type === 'Lainnya' && item.event_type_other ? item.event_type_other : item.event_type }}
              </td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ item.branch?.name || '-' }}</div>
                <div class="text-xs text-slate-500">{{ item.location }}</div>
              </td>
              <td class="px-4 py-3 text-xs">
                {{ item.start_date?.slice(0, 10) }} s/d {{ item.end_date?.slice(0, 10) }}
              </td>
              <td class="px-4 py-3 font-medium">{{ formatRp(item.proposal_cost) }}</td>
              <td class="px-4 py-3">
                <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase">
                  {{ item.status }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  @click="openEvalModal(item)"
                  class="text-xs px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold"
                >
                  {{ item.evaluated_at ? 'Lihat/Edit Evaluasi' : 'Isi Evaluasi' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form Pengajuan Event -->
    <div v-if="showModal" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-xl">
        <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">Form Pengajuan Event Cabang</h2>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>

        <form @submit.prevent="submitForm" class="space-y-4 text-sm">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="md:col-span-2">
              <label class="block font-medium mb-1">Nama Event *</label>
              <input v-model="form.event_name" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-medium mb-1">Jenis Event *</label>
              <select v-model="form.event_type" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option v-for="t in eventTypes" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
            <div v-if="form.event_type === 'Lainnya'">
              <label class="block font-medium mb-1">Sebutkan Jenis Event *</label>
              <input v-model="form.event_type_other" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-medium mb-1">Cabang *</label>
              <select v-model="form.branch_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="">-- Pilih Cabang --</option>
                <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
              </select>
            </div>
            <div class="md:col-span-2">
              <label class="block font-medium mb-1">Lokasi Event *</label>
              <input v-model="form.location" type="text" required placeholder="Nama gedung / alamat lokasi event" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-medium mb-1">Tanggal Mulai Event *</label>
              <input v-model="form.start_date" type="date" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-medium mb-1">Tanggal Selesai Event *</label>
              <input v-model="form.end_date" type="date" :min="form.start_date" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div class="md:col-span-2">
              <label class="block font-medium mb-1">Biaya Proposal (Rp) *</label>
              <input v-model.number="form.proposal_cost" type="number" min="0" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div class="md:col-span-2">
              <label class="block font-medium mb-1">Benefit yang Didapatkan *</label>
              <textarea v-model="form.benefits" rows="2" required placeholder="Contoh: Branding logo, database leads, penjualan langsung..." class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
            </div>
            <div class="md:col-span-2">
              <label class="block font-medium mb-1">Deskripsi & Tujuan Event *</label>
              <textarea v-model="form.description_purpose" rows="3" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
            </div>
            <div class="md:col-span-2">
              <label class="block font-medium mb-1">Upload Proposal / Dokumen Pendukung</label>
              <input type="file" accept=".pdf,.doc,.docx,image/*" @change="onFileSelect" class="text-xs w-full" />
            </div>
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showModal = false" class="px-4 py-2 rounded-lg border border-slate-300">Batal</button>
            <button type="submit" :disabled="submitting" class="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold">
              {{ submitting ? 'Mengirim...' : 'Kirim Pengajuan Event' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    <!-- Modal Evaluasi Event -->
    <div v-if="showEvalModal" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 class="font-bold text-slate-900 dark:text-white">Evaluasi Event: {{ selectedEvent?.event_name }}</h3>
          <button @click="showEvalModal = false" class="text-slate-400 text-xl">&times;</button>
        </div>
        <form @submit.prevent="submitEvaluation" class="space-y-3 text-sm">
          <div>
            <label class="block font-medium mb-1">Biaya Aktual (Rp) *</label>
            <input v-model.number="evalForm.actual_cost" type="number" min="0" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-medium mb-1">Jumlah Peserta</label>
              <input v-model.number="evalForm.attendance_count" type="number" min="0" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-medium mb-1">Jumlah Leads / Prospek</label>
              <input v-model.number="evalForm.leads_count" type="number" min="0" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div>
            <label class="block font-medium mb-1">Ringkasan Hasil Evaluasi *</label>
            <textarea v-model="evalForm.evaluation_summary" rows="3" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
          </div>
          <div>
            <label class="block font-medium mb-1">Catatan Tambahan</label>
            <textarea v-model="evalForm.evaluation_notes" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showEvalModal = false" class="px-4 py-2 rounded-lg border border-slate-300">Batal</button>
            <button type="submit" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">Simpan Evaluasi</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { laravelApi } from '../../../services/api'

const items = ref<any[]>([])
const branches = ref<any[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showEvalModal = ref(false)
const selectedEvent = ref<any>(null)
const proposalFile = ref<File | null>(null)
const evalForm = ref({
  actual_cost: 0,
  attendance_count: null as number | null,
  leads_count: null as number | null,
  evaluation_summary: '',
  evaluation_notes: '',
})

const eventTypes = [
  'Gathering Customer',
  'Exhibition',
  'Sponsorship',
  'CSR',
  'Event Media',
  'Lainnya',
]

const filters = ref({
  search: '',
  branch_id: '',
  event_type: '',
  status: '',
})

const defaultForm = () => ({
  event_name: '',
  event_type: 'Gathering Customer',
  event_type_other: '',
  branch_id: '',
  location: '',
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date().toISOString().slice(0, 10),
  proposal_cost: 0,
  benefits: '',
  description_purpose: '',
})

const form = ref(defaultForm())

const formatRp = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)

const fetchItems = async () => {
  loading.value = true
  try {
    const res = await laravelApi.get('/nmcc/event-submissions', { params: filters.value })
    items.value = res.data?.data || []
  } finally {
    loading.value = false
  }
}

const fetchBranches = async () => {
  const res = await laravelApi.get('/nmcc/master/branches')
  branches.value = res.data?.data || []
}

const openCreateModal = () => {
  form.value = defaultForm()
  proposalFile.value = null
  showModal.value = true
}

const openEvalModal = (item: any) => {
  selectedEvent.value = item
  evalForm.value = {
    actual_cost: Number(item.actual_cost || item.proposal_cost || 0),
    attendance_count: item.attendance_count ?? null,
    leads_count: item.leads_count ?? null,
    evaluation_summary: item.evaluation_summary || '',
    evaluation_notes: item.evaluation_notes || '',
  }
  showEvalModal.value = true
}

const submitEvaluation = async () => {
  if (!selectedEvent.value) return
  await laravelApi.post(`/nmcc/event-submissions/${selectedEvent.value.id}/evaluate`, evalForm.value)
  showEvalModal.value = false
  await fetchItems()
}

const onFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  proposalFile.value = target.files?.[0] || null
}

const submitForm = async () => {
  submitting.value = true
  try {
    const fd = new FormData()
    Object.entries(form.value).forEach(([k, v]) => {
      if (v !== null && v !== undefined) fd.append(k, String(v))
    })
    if (proposalFile.value) {
      fd.append('proposal_document', proposalFile.value)
    }
    await laravelApi.post('/nmcc/event-submissions', fd)
    showModal.value = false
    await fetchItems()
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchBranches()
  fetchItems()
})
</script>
