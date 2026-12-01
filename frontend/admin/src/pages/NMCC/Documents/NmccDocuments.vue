<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Document Management</h1>
          <span class="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">P0 MVP</span>
        </div>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Repositori bukti terpusat dan Matriks Bukti Wajib per jenis media (BRD v1.3 Bagian 4.9).
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          v-if="authStore.canNmccWrite"
          @click="openUploadModal"
          class="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E30613] text-white hover:bg-[#c20510] shadow-sm transition-colors"
        >
          <Upload class="w-4 h-4" />
          Upload Dokumen Bukti
        </button>
        <span v-else class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
          <Lock class="w-3.5 h-3.5" />
          Mode Read-Only
        </span>
      </div>
    </div>

    <!-- Matrix Summary KPIs -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Total Record Media &amp; Kontrak</p>
        <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">{{ matrixEval.total_records || 0 }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Dievaluasi terhadap Matriks 4.9</p>
      </div>
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Bukti Lengkap</p>
        <p class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{{ matrixEval.complete_records || 0 }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Memenuhi semua syarat bukti wajib</p>
      </div>
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Bukti Belum Lengkap</p>
        <p class="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{{ matrixEval.incomplete_records || 0 }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Flag otomatis untuk tindak lanjut</p>
      </div>
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Skor Kelengkapan Bukti</p>
        <p class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{{ matrixEval.evidence_completeness_pct ?? 0 }}%</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Ambang siap audit Management</p>
      </div>
    </div>

    <!-- Filters + Tab Selector -->
    <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <button
          @click="activeTab = 'matrix'"
          class="px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors"
          :class="activeTab === 'matrix' ? 'bg-[#E30613] text-white' : 'bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300'"
        >
          Status Matriks Bukti Wajib ({{ filteredMatrixRecords.length }})
        </button>
        <button
          @click="activeTab = 'files'"
          class="px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors"
          :class="activeTab === 'files' ? 'bg-[#E30613] text-white' : 'bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300'"
        >
          Repositori File Bukti ({{ files.length }})
        </button>
        <button
          @click="activeTab = 'rules'"
          class="px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors"
          :class="activeTab === 'rules' ? 'bg-[#E30613] text-white' : 'bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300'"
        >
          Acuan Matriks 4.9
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select v-model="filters.module" @change="fetchDocuments" class="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white">
          <option value="">Semua Modul</option>
          <option value="ooh">OOH (Billboard &amp; Shop Sign)</option>
          <option value="pnt">PNT (Papan Nama Toko)</option>
          <option value="tv">TV</option>
          <option value="radio">Radio</option>
          <option value="portal">Portal Online</option>
          <option value="contract">Kontrak / Budget</option>
        </select>
        <select v-model="filters.branch_id" @change="fetchDocuments" class="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white">
          <option :value="undefined">Semua Cabang</option>
          <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.code }} - {{ b.name }}</option>
        </select>
        <select v-if="activeTab === 'matrix'" v-model="filters.completeness" class="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white">
          <option value="">Semua Status</option>
          <option value="incomplete">Bukti Belum Lengkap</option>
          <option value="complete">Bukti Lengkap</option>
        </select>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="p-12 text-center bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800">
      <div class="w-8 h-8 border-2 border-[#E30613] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
      <p class="text-xs text-gray-500">Mengevaluasi kelengkapan dokumen...</p>
    </div>

    <!-- Tab 1: Matrix Records -->
    <div v-else-if="activeTab === 'matrix'" class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 dark:bg-zinc-800/60 text-gray-500 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th class="px-4 py-3">Kategori Matriks</th>
              <th class="px-4 py-3">Kode &amp; Judul Record</th>
              <th class="px-4 py-3">Cabang</th>
              <th class="px-4 py-3">Status Kelengkapan</th>
              <th class="px-4 py-3">Bukti Wajib yang Kurang</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
            <tr v-for="rec in filteredMatrixRecords" :key="`${rec.module}-${rec.record_id}`" class="hover:bg-gray-50/70 dark:hover:bg-zinc-800/40">
              <td class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-200">{{ rec.matrix_label }}</td>
              <td class="px-4 py-3">
                <div class="font-medium text-gray-900 dark:text-white">{{ rec.title }}</div>
                <div class="text-[11px] font-mono text-gray-400">{{ rec.code }} (ID: {{ rec.record_id }})</div>
              </td>
              <td class="px-4 py-3 text-gray-500 dark:text-gray-400">{{ rec.branch_name || 'Nasional' }}</td>
              <td class="px-4 py-3">
                <span
                  class="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  :class="rec.is_complete ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'"
                >
                  {{ rec.badge_label }} ({{ rec.fulfilled_count }}/{{ rec.required_count }})
                </span>
              </td>
              <td class="px-4 py-3">
                <div v-if="rec.missing?.length" class="flex flex-wrap gap-1">
                  <span v-for="doc in rec.missing" :key="doc.key" class="px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 text-[11px]">
                    {{ doc.label }}
                  </span>
                </div>
                <span v-else class="text-[11px] text-emerald-600 dark:text-emerald-400">Semua dokumen wajib terpenuhi</span>
              </td>
            </tr>
            <tr v-if="!filteredMatrixRecords.length">
              <td colspan="5" class="px-4 py-12 text-center text-gray-400">Belum ada record media/kontrak aktif yang dievaluasi pada filter ini.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tab 2: Centralized Files -->
    <div v-else-if="activeTab === 'files'" class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 dark:bg-zinc-800/60 text-gray-500 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th class="px-4 py-3">Dokumen / File</th>
              <th class="px-4 py-3">Modul &amp; Jenis Bukti</th>
              <th class="px-4 py-3">Kode Record</th>
              <th class="px-4 py-3">Status Verifikasi</th>
              <th class="px-4 py-3">Uploader</th>
              <th class="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
            <tr v-for="f in files" :key="f.id" class="hover:bg-gray-50/70 dark:hover:bg-zinc-800/40">
              <td class="px-4 py-3">
                <a v-if="f.file_path" :href="f.file_path" target="_blank" class="font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5">
                  <FileText class="w-3.5 h-3.5 shrink-0" />
                  {{ f.file_name || 'Lihat Dokumen' }}
                </a>
                <span v-else class="font-semibold text-gray-800 dark:text-gray-200">{{ f.file_name }}</span>
                <div class="text-[11px] text-gray-400 mt-0.5">{{ formatDate(f.created_at) }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium uppercase text-gray-800 dark:text-gray-200">{{ f.module }}</div>
                <div class="text-[11px] text-gray-400">{{ f.doc_type }}</div>
              </td>
              <td class="px-4 py-3 font-mono text-gray-600 dark:text-gray-300">{{ f.record_code || '-' }}</td>
              <td class="px-4 py-3">
                <span
                  class="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  :class="{
                    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300': f.verification_status === 'verified',
                    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300': f.verification_status === 'rejected',
                    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300': !f.verification_status || f.verification_status === 'pending' || f.verification_status === 'uploaded',
                  }"
                >
                  {{ f.verification_status || 'pending' }}
                </span>
                <div v-if="f.notes" class="text-[11px] text-gray-400 mt-0.5">{{ f.notes }}</div>
              </td>
              <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ f.uploader_name || '-' }}</td>
              <td class="px-4 py-3 text-right">
                <div v-if="f.source === 'central' && authStore.canNmccVerify && f.verification_status !== 'verified'" class="inline-flex items-center gap-1">
                  <button @click="verifyDoc(f, 'verified')" class="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700">Verifikasi</button>
                  <button @click="openRejectModal(f)" class="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700">Tolak</button>
                </div>
                <span v-else class="text-[11px] text-gray-400">-</span>
              </td>
            </tr>
            <tr v-if="!files.length">
              <td colspan="6" class="px-4 py-12 text-center text-gray-400">Belum ada file bukti terunggah pada filter ini.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tab 3: Rules Reference -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div v-for="(def, modKey) in matrixEval.matrix_definition || {}" :key="modKey" class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <h3 class="text-sm font-bold text-gray-900 dark:text-white">{{ def.label }}</h3>
        <ul class="mt-2 space-y-1 text-xs text-gray-600 dark:text-gray-300">
          <li v-for="(label, reqKey) in def.required || {}" :key="reqKey" class="flex items-center gap-2">
            <CheckCircle2 class="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>{{ label }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Upload Document Modal -->
    <div v-if="showUploadModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 max-w-lg w-full p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-gray-900 dark:text-white">Upload Dokumen Bukti ke Repositori</h3>
          <button @click="showUploadModal = false" class="text-gray-400 hover:text-gray-600"><X class="w-4 h-4" /></button>
        </div>

        <div class="space-y-3 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Modul *</label>
              <select v-model="uploadForm.module" class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                <option value="ooh">OOH (Billboard &amp; Shop Sign)</option>
                <option value="pnt">PNT (Papan Nama Toko)</option>
                <option value="tv">TV</option>
                <option value="radio">Radio</option>
                <option value="portal">Portal Online</option>
                <option value="contract">Kontrak / PO</option>
                <option value="budget">Budget &amp; Approval Direksi</option>
                <option value="hijacking">Hijacking (P1)</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Jenis Bukti *</label>
              <select v-model="uploadForm.doc_type" class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                <option value="contract">Kontrak / PO</option>
                <option value="invoice">Invoice / Bukti Pembayaran</option>
                <option value="izin_reklame">Izin &amp; Pajak Reklame</option>
                <option value="foto_pasang">Foto Pemasangan</option>
                <option value="foto_before_after">Foto Before &amp; After PNT</option>
                <option value="hasil_qc">Hasil Pemeriksaan QC</option>
                <option value="agreement_toko">Surat Persetujuan Toko</option>
                <option value="log_tayang">Bukti Tayang / Log Siaran</option>
                <option value="screenshot_publikasi">Screenshot &amp; Link Artikel</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-gray-700 dark:text-gray-300 mb-1">ID Record Terkait *</label>
              <input v-model.number="uploadForm.record_id" type="number" min="1" required placeholder="Misal: 1" class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Kode Record (Opsional)</label>
              <input v-model="uploadForm.record_code" type="text" placeholder="OOH-202612-0001" class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800" />
            </div>
          </div>

          <div>
            <label class="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Pilih File (PDF / JPG / PNG / MP4, maks 50MB) *</label>
            <input type="file" @change="onDocFileChange" class="w-full text-xs text-gray-600 dark:text-gray-300" />
          </div>

          <div>
            <label class="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Catatan</label>
            <textarea v-model="uploadForm.notes" rows="2" placeholder="Keterangan dokumen..." class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800"></textarea>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button @click="showUploadModal = false" class="px-4 py-2 text-xs font-semibold rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300">Batal</button>
          <button @click="submitUpload" :disabled="uploading" class="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E30613] text-white hover:bg-[#c20510] disabled:opacity-50">
            {{ uploading ? 'Mengunggah...' : 'Simpan Dokumen' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Reject Verification Modal -->
    <div v-if="showRejectModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 max-w-md w-full p-6 space-y-4">
        <h3 class="text-sm font-bold text-gray-900 dark:text-white">Tolak Dokumen Bukti</h3>
        <p class="text-xs text-gray-500">Sesuai BRD v1.3 (5.1), penolakan wajib menyertakan alasan agar PIC Marketing dapat melengkapi ulang.</p>
        <textarea v-model="rejectNotes" rows="3" placeholder="Tuliskan alasan penolakan dokumen..." class="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800"></textarea>
        <div class="flex justify-end gap-2">
          <button @click="showRejectModal = false" class="px-3.5 py-2 text-xs font-semibold rounded-lg border border-gray-200 dark:border-zinc-700">Batal</button>
          <button @click="confirmReject" class="px-3.5 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700">Tolak Dokumen</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Upload, Lock, FileText, CheckCircle2, X } from 'lucide-vue-next'
import { nmccService } from '@/services/nmccService'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from 'primevue/usetoast'

const authStore = useAuthStore()
const toast = useToast()

const loading = ref(false)
const activeTab = ref<'matrix' | 'files' | 'rules'>('matrix')
const branches = ref<any[]>([])
const files = ref<any[]>([])
const matrixEval = ref<any>({ records: [], matrix_definition: {} })

const filters = ref<{ module: string; branch_id?: number; completeness: string }>({
  module: '',
  branch_id: undefined,
  completeness: '',
})

const filteredMatrixRecords = computed(() => {
  let list = matrixEval.value?.records || []
  if (filters.value.module) {
    list = list.filter((r: any) => r.module === filters.value.module)
  }
  if (filters.value.completeness) {
    list = list.filter((r: any) => (filters.value.completeness === 'complete' ? r.is_complete : !r.is_complete))
  }
  return list
})

const showUploadModal = ref(false)
const uploading = ref(false)
const uploadFile = ref<File | null>(null)
const uploadForm = ref<{
  module: string
  doc_type: string
  record_id?: number
  record_code: string
  notes: string
}>({
  module: 'ooh',
  doc_type: 'izin_reklame',
  record_id: 1,
  record_code: '',
  notes: '',
})

const showRejectModal = ref(false)
const rejectTarget = ref<any>(null)
const rejectNotes = ref('')

async function fetchDocuments() {
  loading.value = true
  try {
    const res = await nmccService.getDocuments({
      module: filters.value.module || undefined,
      branch_id: filters.value.branch_id,
    })
    files.value = res.files || []
    matrixEval.value = res.matrix_evaluation || { records: [], matrix_definition: {} }
  } catch (e: any) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: e?.response?.data?.message || 'Gagal memuat Document Management', life: 3500 })
  } finally {
    loading.value = false
  }
}

function openUploadModal() {
  uploadFile.value = null
  uploadForm.value = { module: 'ooh', doc_type: 'izin_reklame', record_id: 1, record_code: '', notes: '' }
  showUploadModal.value = true
}

function onDocFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  uploadFile.value = target.files?.[0] || null
}

async function submitUpload() {
  if (!uploadFile.value || !uploadForm.value.record_id) {
    toast.add({ severity: 'warn', summary: 'Lengkapi Data', detail: 'ID Record terkait dan file wajib diisi.', life: 3000 })
    return
  }
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('module', uploadForm.value.module)
    fd.append('doc_type', uploadForm.value.doc_type)
    fd.append('record_id', String(uploadForm.value.record_id))
    if (uploadForm.value.record_code) fd.append('record_code', uploadForm.value.record_code)
    if (uploadForm.value.notes) fd.append('notes', uploadForm.value.notes)
    fd.append('file', uploadFile.value)

    await nmccService.uploadCentralDocument(fd)
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Dokumen berhasil diunggah.', life: 3000 })
    showUploadModal.value = false
    await fetchDocuments()
  } catch (e: any) {
    toast.add({ severity: 'error', summary: 'Gagal Upload', detail: e?.response?.data?.message || 'Gagal mengunggah dokumen.', life: 3500 })
  } finally {
    uploading.value = false
  }
}

async function verifyDoc(doc: any, decision: 'verified' | 'rejected') {
  try {
    await nmccService.verifyCentralDocument(doc.raw_id || doc.id, { decision })
    toast.add({ severity: 'success', summary: 'Terverifikasi', detail: 'Status dokumen diperbarui.', life: 2500 })
    await fetchDocuments()
  } catch (e: any) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: e?.response?.data?.message || 'Gagal verifikasi dokumen.', life: 3000 })
  }
}

function openRejectModal(doc: any) {
  rejectTarget.value = doc
  rejectNotes.value = ''
  showRejectModal.value = true
}

async function confirmReject() {
  if (!rejectNotes.value.trim()) {
    toast.add({ severity: 'warn', summary: 'Catatan Wajib', detail: 'Tuliskan alasan penolakan.', life: 2500 })
    return
  }
  try {
    await nmccService.verifyCentralDocument(rejectTarget.value.raw_id || rejectTarget.value.id, { decision: 'rejected', notes: rejectNotes.value.trim() })
    toast.add({ severity: 'info', summary: 'Ditolak', detail: 'Dokumen ditolak dengan catatan.', life: 2500 })
    showRejectModal.value = false
    await fetchDocuments()
  } catch (e: any) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: e?.response?.data?.message || 'Gagal menolak dokumen.', life: 3000 })
  }
}

function formatDate(d?: string) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', { dateStyle: 'medium' })
}

onMounted(async () => {
  branches.value = await nmccService.getBranches().catch(() => [])
  await fetchDocuments()
})
</script>
