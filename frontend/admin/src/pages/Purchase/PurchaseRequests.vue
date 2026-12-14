<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Send, Search, Eye, ExternalLink, AlertCircle, CheckCircle2, X, MessageSquarePlus } from 'lucide-vue-next'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import { purchaseRequestApi, type PurchaseRequestItem } from '../../services/purchaseRequestApi'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()
const canCreate = computed(() => authStore.hasPermission('purchase_request.create') || authStore.isSuperAdmin || authStore.isAdmin)

const isSubmitting = ref(false)
const feedback = ref<{ type: 'success' | 'error'; text: string } | null>(null)

const form = reactive({
  request_type: 'spanduk_toko' as 'spanduk_toko' | 'kartu_nama' | 'karangan_bunga' | 'lainnya',
  title: '',
  description: '',
  reference_link: '',
  deadline_at: '',
  priority: 'normal',
  spanduk: { ukuran: '', jumlah: 1, nama_toko: '', alamat_toko: '', no_telepon_toko: '' },
  kartu_nama: { jumlah_box: 1, nama_lengkap: '', jabatan: '', email_cabang: '', nomor_telepon: '' },
  karangan_bunga: { kalimat: '', ukuran: '' },
})

const items = ref<PurchaseRequestItem[]>([])
const loadingList = ref(false)
const pagination = reactive({ current_page: 1, last_page: 1, total: 0, per_page: 10 })
const filters = reactive({ search: '', request_type: 'all', status: 'all' })

const detailOpen = ref(false)
const detailItem = ref<PurchaseRequestItem | null>(null)
const newNote = ref('')
const savingNote = ref(false)

async function fetchList(page = 1) {
  loadingList.value = true
  try {
    const res = await purchaseRequestApi.getRequests({
      page,
      per_page: pagination.per_page,
      search: filters.search || undefined,
      request_type: filters.request_type,
      status: filters.status,
    })
    items.value = res.data || []
    pagination.current_page = res.current_page || 1
    pagination.last_page = res.last_page || 1
    pagination.total = res.total || 0
  } finally {
    loadingList.value = false
  }
}

async function submitRequest() {
  feedback.value = null
  const payload: Record<string, any> = {
    request_type: form.request_type,
    reference_link: form.reference_link || null,
    deadline_at: form.deadline_at || null,
    priority: form.priority,
  }

  if (form.request_type === 'spanduk_toko') {
    const s = form.spanduk
    if (!s.ukuran.trim() || !s.jumlah || !s.nama_toko.trim() || !s.alamat_toko.trim() || !s.no_telepon_toko.trim()) {
      feedback.value = { type: 'error', text: 'Harap lengkapi Ukuran, Jumlah, Nama Toko, Alamat Toko, dan No. Telepon Toko.' }
      return
    }
    payload.details = { ...s }
  } else if (form.request_type === 'kartu_nama') {
    const k = form.kartu_nama
    if (!k.jumlah_box || !k.nama_lengkap.trim() || !k.jabatan.trim() || !k.email_cabang.trim() || !k.nomor_telepon.trim()) {
      feedback.value = { type: 'error', text: 'Harap lengkapi Jumlah Box, Nama Lengkap, Jabatan, Email Cabang, dan Nomor Telepon.' }
      return
    }
    payload.details = { ...k }
  } else if (form.request_type === 'karangan_bunga') {
    const b = form.karangan_bunga
    if (!b.kalimat.trim() || !b.ukuran.trim()) {
      feedback.value = { type: 'error', text: 'Harap lengkapi Kalimat Karangan Bunga dan Ukurannya.' }
      return
    }
    payload.details = { ...b }
  } else {
    if (!form.title.trim() || !form.description.trim()) {
      feedback.value = { type: 'error', text: 'Judul Kebutuhan dan Detail / Deskripsi wajib diisi.' }
      return
    }
    payload.title = form.title
    payload.description = form.description
  }

  isSubmitting.value = true
  try {
    const res = await purchaseRequestApi.createRequest(payload)
    feedback.value = { type: 'success', text: res.message || 'Purchase Request berhasil dikirim ke Tim Produksi.' }
    Object.assign(form, {
      title: '', description: '', reference_link: '', deadline_at: '', priority: 'normal',
      spanduk: { ukuran: '', jumlah: 1, nama_toko: '', alamat_toko: '', no_telepon_toko: '' },
      kartu_nama: { jumlah_box: 1, nama_lengkap: '', jabatan: '', email_cabang: '', nomor_telepon: '' },
      karangan_bunga: { kalimat: '', ukuran: '' },
    })
    await fetchList(1)
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal mengirim Purchase Request.' }
  } finally {
    isSubmitting.value = false
  }
}

async function openDetail(item: PurchaseRequestItem) {
  detailItem.value = await purchaseRequestApi.getRequest(item.id)
  detailOpen.value = true
}

async function submitNote() {
  if (!detailItem.value || !newNote.value.trim()) return
  savingNote.value = true
  try {
    await purchaseRequestApi.addNote(detailItem.value.id, newNote.value.trim())
    newNote.value = ''
    detailItem.value = await purchaseRequestApi.getRequest(detailItem.value.id)
  } finally {
    savingNote.value = false
  }
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    in_progress: 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300',
    revision: 'bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300',
    completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
    rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300',
  }
  return map[status] || 'bg-slate-100 text-slate-700'
}

onMounted(() => fetchList(1))
</script>

<template>
  <div class="space-y-6">
    <CorpPageHeader
      title="Purchase Request Desain"
      subtitle="Pengajuan kebutuhan desain divisi Purchase ke Tim Produksi"
    />

    <div
      v-if="feedback"
      :class="[
        'p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3',
        feedback.type === 'success'
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-900 dark:text-emerald-300'
          : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-900 dark:text-rose-300'
      ]"
    >
      <div class="flex items-center gap-2">
        <CheckCircle2 v-if="feedback.type === 'success'" class="w-4 h-4 shrink-0" />
        <AlertCircle v-else class="w-4 h-4 shrink-0" />
        <span>{{ feedback.text }}</span>
      </div>
      <button @click="feedback = null"><X class="w-4 h-4" /></button>
    </div>

    <div v-if="canCreate" class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4 text-xs">
      <h2 class="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Buat Pengajuan Baru</h2>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Jenis Request <span class="text-rose-500">*</span></label>
          <select v-model="form.request_type" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold">
            <option value="spanduk_toko">Spanduk Toko / Spanduk Dipo</option>
            <option value="kartu_nama">Kartu Nama</option>
            <option value="karangan_bunga">Karangan Bunga</option>
            <option value="lainnya">Lainnya (Isi Sendiri)</option>
          </select>
        </div>
        <div v-if="form.request_type === 'lainnya'" class="md:col-span-2">
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Judul Kebutuhan <span class="text-rose-500">*</span></label>
          <input v-model="form.title" type="text" placeholder="Tuliskan judul kebutuhan desain..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
      </div>

      <!-- 1. Spanduk Toko / Spanduk Dipo -->
      <div v-if="form.request_type === 'spanduk_toko'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Ukuran <span class="text-rose-500">*</span></label>
          <input v-model="form.spanduk.ukuran" type="text" placeholder="Contoh: 3m x 1m" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Jumlah <span class="text-rose-500">*</span></label>
          <input v-model.number="form.spanduk.jumlah" type="number" min="1" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Toko <span class="text-rose-500">*</span></label>
          <input v-model="form.spanduk.nama_toko" type="text" placeholder="Nama toko / dipo" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Telepon Toko <span class="text-rose-500">*</span></label>
          <input v-model="form.spanduk.no_telepon_toko" type="text" placeholder="08..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div class="md:col-span-2">
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Alamat Toko <span class="text-rose-500">*</span></label>
          <textarea v-model="form.spanduk.alamat_toko" rows="2" placeholder="Alamat lengkap toko / dipo..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"></textarea>
        </div>
      </div>

      <!-- 2. Kartu Nama -->
      <div v-else-if="form.request_type === 'kartu_nama'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Jumlah Box <span class="text-rose-500">*</span></label>
          <input v-model.number="form.kartu_nama.jumlah_box" type="number" min="1" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap <span class="text-rose-500">*</span></label>
          <input v-model="form.kartu_nama.nama_lengkap" type="text" placeholder="Nama pada kartu nama" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Jabatan <span class="text-rose-500">*</span></label>
          <input v-model="form.kartu_nama.jabatan" type="text" placeholder="Jabatan" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Cabang <span class="text-rose-500">*</span></label>
          <input v-model="form.kartu_nama.email_cabang" type="email" placeholder="cabang@kencana.id" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nomor Telepon <span class="text-rose-500">*</span></label>
          <input v-model="form.kartu_nama.nomor_telepon" type="text" placeholder="08..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
      </div>

      <!-- 3. Karangan Bunga -->
      <div v-else-if="form.request_type === 'karangan_bunga'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="md:col-span-2">
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kalimat Karangan Bunga <span class="text-rose-500">*</span></label>
          <textarea v-model="form.karangan_bunga.kalimat" rows="3" placeholder="Tuliskan kalimat ucapan pada karangan bunga..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"></textarea>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Ukuran <span class="text-rose-500">*</span></label>
          <input v-model="form.karangan_bunga.ukuran" type="text" placeholder="Contoh: 2m x 1.5m" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
      </div>

      <!-- 4. Lainnya -->
      <div v-else>
        <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Detail / Deskripsi Kebutuhan <span class="text-rose-500">*</span></label>
        <textarea v-model="form.description" rows="4" placeholder="Tuliskan ukuran, teks, spesifikasi, atau catatan desain..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"></textarea>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Link Referensi (Opsional)</label>
          <input v-model="form.reference_link" type="url" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Deadline (Opsional)</label>
          <input v-model="form.deadline_at" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Prioritas</label>
          <select v-model="form.priority" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
        <button type="button" :disabled="isSubmitting" @click="submitRequest" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-semibold disabled:opacity-50">
          <Send class="w-4 h-4" />
          <span>{{ isSubmitting ? 'Mengirim...' : 'Submit Request' }}</span>
        </button>
      </div>
    </div>

    <!-- Tabel Riwayat -->
    <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Riwayat Purchase Request</h2>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <div class="relative">
            <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input v-model="filters.search" @keyup.enter="fetchList(1)" type="text" placeholder="Cari ID, judul..." class="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
          </div>
          <select v-model="filters.request_type" @change="fetchList(1)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <option value="all">Semua Jenis</option>
            <option value="spanduk_toko">Spanduk Toko / Spanduk Dipo</option>
            <option value="kartu_nama">Kartu Nama</option>
            <option value="karangan_bunga">Karangan Bunga</option>
            <option value="lainnya">Lainnya</option>
          </select>
          <select v-model="filters.status" @change="fetchList(1)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="revision">Revision</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
            <tr>
              <th class="px-4 py-3">ID Request</th>
              <th class="px-4 py-3">Tanggal</th>
              <th class="px-4 py-3">Jenis Request</th>
              <th class="px-4 py-3">Judul</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Hasil</th>
              <th class="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-if="loadingList"><td colspan="7" class="px-4 py-8 text-center text-slate-400">Memuat data...</td></tr>
            <tr v-else-if="items.length === 0"><td colspan="7" class="px-4 py-8 text-center text-slate-400">Belum ada Purchase Request.</td></tr>
            <tr v-else v-for="item in items" :key="item.id" class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
              <td class="px-4 py-3 font-mono font-semibold">{{ item.request_code }}</td>
              <td class="px-4 py-3 text-slate-500">{{ new Date(item.created_at).toLocaleDateString('id-ID') }}</td>
              <td class="px-4 py-3">{{ item.type_label }}</td>
              <td class="px-4 py-3 font-medium">{{ item.title }}</td>
              <td class="px-4 py-3">
                <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold', statusBadge(item.status)]">{{ item.status_label }}</span>
              </td>
              <td class="px-4 py-3">
                <a v-if="item.result_link" :href="item.result_link" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-[#C8102E] font-semibold hover:underline">
                  Buka Hasil <ExternalLink class="w-3 h-3" />
                </a>
                <span v-else class="text-slate-400">-</span>
              </td>
              <td class="px-4 py-3 text-right">
                <button @click="openDetail(item)" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-semibold">
                  <Eye class="w-3.5 h-3.5" /> Detail
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="pagination.last_page > 1" class="p-3 border-t border-slate-100 dark:border-slate-800">
        <CorpPagination :current-page="pagination.current_page" :page-size="pagination.per_page" :total-items="pagination.total" @update:current-page="fetchList" />
      </div>
    </div>

    <!-- Modal Detail -->
    <div v-if="detailOpen && detailItem" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-xs">
        <div class="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span class="font-mono font-bold">{{ detailItem.request_code }}</span>
            <span class="ml-2 px-2 py-0.5 rounded-full text-[11px] font-semibold" :class="statusBadge(detailItem.status)">{{ detailItem.status_label }}</span>
          </div>
          <button @click="detailOpen = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-5 overflow-y-auto space-y-4">
          <div class="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-lg">
            <div><span class="text-slate-400 block">Jenis Request</span><strong>{{ detailItem.type_label }}</strong></div>
            <div><span class="text-slate-400 block">PIC Produksi</span><strong>{{ detailItem.assignee?.name || 'Belum diambil' }}</strong></div>
          </div>
          <div v-if="detailItem.revision_note" class="p-3 rounded-lg bg-orange-50 border border-orange-200 text-orange-800">
            <strong>Catatan Revisi:</strong> {{ detailItem.revision_note }}
          </div>
          <div v-if="detailItem.result_link" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <span class="font-semibold text-emerald-800">Link Hasil Desain Tersedia</span>
            <a :href="detailItem.result_link" target="_blank" rel="noopener" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600 text-white font-semibold">
              Buka Link <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>
          <div><span class="text-slate-400">Judul:</span> <strong>{{ detailItem.title }}</strong></div>
          <pre class="whitespace-pre-wrap font-sans p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">{{ detailItem.description }}</pre>
          <div v-if="detailItem.reference_link"><span class="text-slate-400">Referensi:</span> <a :href="detailItem.reference_link" target="_blank" class="text-[#C8102E] underline">{{ detailItem.reference_link }}</a></div>

          <div class="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
            <strong class="block">Riwayat Pengerjaan</strong>
            <div v-for="log in detailItem.logs || []" :key="log.id" class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 flex justify-between gap-2">
              <div>
                <span class="font-semibold">{{ log.user?.name || 'Sistem' }}</span>
                <span v-if="log.to_status" class="ml-1.5 text-slate-500">→ {{ log.to_status }}</span>
                <p v-if="log.note" class="text-slate-600 dark:text-slate-300 mt-0.5">{{ log.note }}</p>
              </div>
              <span class="text-[11px] text-slate-400 shrink-0">{{ new Date(log.changed_at).toLocaleString('id-ID') }}</span>
            </div>
            <form @submit.prevent="submitNote" class="flex gap-2 pt-2">
              <input v-model="newNote" type="text" placeholder="Tambah catatan..." class="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
              <button type="submit" :disabled="savingNote" class="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-slate-800 text-white font-semibold">
                <MessageSquarePlus class="w-3.5 h-3.5" /> Kirim
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
