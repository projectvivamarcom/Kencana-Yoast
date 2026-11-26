<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Flame,
  Plus,
  Search,
  Upload,
  Calendar,
  CheckCircle,
  Clock,
  X,
  Trash2,
  Edit,
  Eye,
  CheckSquare,
  ArrowRight,
  Sparkles,
  DollarSign
} from 'lucide-vue-next'
import { nmccService } from '../../../services/nmccService'

const loading = ref(true)
const programs = ref<any[]>([])
const vendors = ref<any[]>([])
const campaigns = ref<any[]>([])

// Filter
const search = ref('')
const selectedStatus = ref('all')
const currentPage = ref(1)
const totalPages = ref(1)

// Modal Form
const showFormModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const formData = ref<any>({
  id: null,
  momentum_name: '',
  target_area: '',
  target_audience: '',
  creative_concept: '',
  channels: 'Sosmed & OOH Taktikal',
  goal: '',
  proposed_budget: null,
  approved_budget: null,
  start_date: '',
  end_date: '',
  vendor_id: '',
  campaign_id: '',
  status: 'idea',
  evaluation_notes: '',
  notes: ''
})

// Modal Status / Approval
const showStatusModal = ref(false)
const targetProgram = ref<any>(null)
const newStatus = ref('assessment')
const approvalBudget = ref<number | null>(null)
const approvedByName = ref('')
const approvalDate = ref('')
const approvalFile = ref<File | null>(null)
const statusNotes = ref('')
const savingStatus = ref(false)

// Modal Document Upload
const showDocModal = ref(false)
const docType = ref('proposal')
const docNotes = ref('')
const selectedFile = ref<File | null>(null)
const uploadingDoc = ref(false)

const stages = [
  { key: 'idea', label: '1. Ide / Momentum' },
  { key: 'assessment', label: '2. Analisis & Risk' },
  { key: 'proposal', label: '3. Proposal Kreatif' },
  { key: 'approval', label: '4. Approval Anggaran' },
  { key: 'execution', label: '5. Eksekusi Live' },
  { key: 'evaluation', label: '6. Evaluasi Dampak' },
  { key: 'closed', label: '7. Program Selesai' }
]

const statusBadges: Record<string, { label: string; class: string }> = {
  idea: { label: 'Idea / Gagasan', class: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700' },
  assessment: { label: 'Assessment Kelayakan', class: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/60' },
  proposal: { label: 'Draft Proposal', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/60' },
  approval: { label: 'Menunggu Approval', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/60' },
  execution: { label: 'Sedang Berjalan (Live)', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/60' },
  evaluation: { label: 'Tahap Evaluasi', class: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/60' },
  closed: { label: 'Ditutup (Closed)', class: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700' }
}

onMounted(async () => {
  await Promise.all([loadVendors(), loadCampaigns(), fetchPrograms()])
})

async function loadVendors() {
  try {
    const res = await nmccService.getVendors()
    vendors.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Failed to load vendors', err)
  }
}

async function loadCampaigns() {
  try {
    const res = await nmccService.getCampaigns()
    campaigns.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Failed to load campaigns', err)
  }
}

async function fetchPrograms(page = 1) {
  loading.value = true
  currentPage.value = page
  try {
    const res = await nmccService.getHijackingList({
      page,
      search: search.value || undefined,
      status: selectedStatus.value === 'all' ? undefined : selectedStatus.value
    })
    programs.value = res.data?.data || []
    totalPages.value = res.data?.last_page || 1
  } catch (err) {
    console.error('Failed to fetch hijacking list', err)
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  isEditing.value = false
  formData.value = {
    id: null,
    momentum_name: '',
    target_area: '',
    target_audience: '',
    creative_concept: '',
    channels: 'Sosmed, PR & Guerilla Marketing',
    goal: 'Meningkatkan Brand Salience & Viralitas Regional',
    proposed_budget: null,
    approved_budget: null,
    start_date: '',
    end_date: '',
    vendor_id: '',
    campaign_id: '',
    status: 'idea',
    evaluation_notes: '',
    notes: ''
  }
  showFormModal.value = true
}

function openEditModal(item: any) {
  isEditing.value = true
  formData.value = {
    id: item.id,
    momentum_name: item.momentum_name,
    target_area: item.target_area,
    target_audience: item.target_audience,
    creative_concept: item.creative_concept,
    channels: item.channels,
    goal: item.goal,
    proposed_budget: item.proposed_budget,
    approved_budget: item.approved_budget,
    start_date: item.start_date,
    end_date: item.end_date,
    vendor_id: item.vendor_id,
    campaign_id: item.campaign_id,
    status: item.status,
    evaluation_notes: item.evaluation_notes,
    notes: item.notes
  }
  showFormModal.value = true
}

async function saveProgram() {
  saving.value = true
  try {
    if (isEditing.value && formData.value.id) {
      await nmccService.updateHijacking(formData.value.id, formData.value)
    } else {
      await nmccService.createHijacking(formData.value)
    }
    showFormModal.value = false
    await fetchPrograms(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan program taktikal')
  } finally {
    saving.value = false
  }
}

async function deleteProgram(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus program taktikal ini?')) return
  try {
    await nmccService.deleteHijacking(id)
    await fetchPrograms(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus program')
  }
}

function openStatusModal(item: any) {
  targetProgram.value = item
  newStatus.value = getNextStage(item.status)
  approvalBudget.value = item.approved_budget || item.proposed_budget || item.budget_approved || item.budget_estimate
  approvedByName.value = item.approved_by_name || ''
  approvalDate.value = item.approval_date || new Date().toISOString().split('T')[0]
  approvalFile.value = null
  statusNotes.value = ''
  showStatusModal.value = true
}

function onApprovalFileSelected(event: any) {
  const file = event.target.files[0]
  if (file) approvalFile.value = file
}

function getNextStage(current: string) {
  const idx = stages.findIndex(s => s.key === current)
  if (idx >= 0 && idx < stages.length - 1) {
    return stages[idx + 1].key
  }
  return current
}

async function submitStatus() {
  if (!targetProgram.value) return
  savingStatus.value = true
  try {
    let approvalDocUrl: string | undefined = undefined

    // Upload scan memo Direksi/Finance jika dilampirkan
    if (approvalFile.value) {
      const fData = new FormData()
      fData.append('file', approvalFile.value)
      fData.append('type', 'memo_direksi')
      fData.append('notes', `Memo Persetujuan Direksi/Finance oleh ${approvedByName.value || 'Direksi'}`)
      const uploadRes = await nmccService.uploadHijackingDocument(targetProgram.value.id, fData)
      approvalDocUrl = uploadRes?.data?.file_path
    }

    await nmccService.updateHijackingStatus(targetProgram.value.id, {
      status: newStatus.value,
      notes: statusNotes.value,
      budget_approved: approvalBudget.value ? Number(approvalBudget.value) : undefined,
      approved_by_name: approvedByName.value || undefined,
      approval_date: approvalDate.value || undefined,
      approval_document_url: approvalDocUrl
    })
    showStatusModal.value = false
    await fetchPrograms(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal memperbarui status program')
  } finally {
    savingStatus.value = false
  }
}

function openDocModal(item: any) {
  targetProgram.value = item
  docType.value = 'proposal'
  docNotes.value = ''
  selectedFile.value = null
  showDocModal.value = true
}

function onFileSelected(event: any) {
  const file = event.target.files[0]
  if (file) selectedFile.value = file
}

async function submitDocument() {
  if (!targetProgram.value || !selectedFile.value) {
    alert('Pilih berkas terlebih dahulu')
    return
  }
  uploadingDoc.value = true
  try {
    const fData = new FormData()
    fData.append('file', selectedFile.value)
    fData.append('type', docType.value)
    if (docNotes.value) fData.append('notes', docNotes.value)

    await nmccService.uploadHijackingDocument(targetProgram.value.id, fData)
    showDocModal.value = false
    await fetchPrograms(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengunggah berkas')
  } finally {
    uploadingDoc.value = false
  }
}

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}
</script>

<template>
  <div class="space-y-5 text-sm font-sans text-slate-800 dark:text-slate-100">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span class="font-semibold text-slate-700 dark:text-slate-300">Aktivasi Media Taktis</span>
            <span>&bull;</span>
            <span>Hijacking Campaign &amp; Momentum</span>
          </div>
          <h1 class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Aktivasi Media Taktis &amp; Hijacking Momentum
          </h1>
          <p class="text-xs text-slate-500 mt-1">
            Pengelolaan aktivasi media taktis &amp; momentum: Idea &rarr; Assessment &rarr; Proposal &rarr; Approval &rarr; Execution &rarr; Evaluation &rarr; Closed.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="openCreateModal"
            class="flex items-center gap-1.5 px-3.5 py-2 bg-[#E30613] hover:bg-red-700 text-white rounded-lg font-medium text-xs transition-colors shadow-2xs cursor-pointer"
          >
            <Plus class="w-4 h-4" />
            <span>Inisiasi Program Baru</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Pipeline Visual Stepper Bar -->
    <div class="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200 dark:border-slate-800 shadow-2xs overflow-x-auto">
      <div class="flex items-center justify-between min-w-[700px] gap-2">
        <div
          v-for="(st, idx) in stages"
          :key="st.key"
          class="flex items-center gap-2 text-xs font-medium"
        >
          <span class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs">
            {{ st.label }}
          </span>
          <ArrowRight v-if="idx < stages.length - 1" class="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white dark:bg-slate-900 rounded-lg p-3.5 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-wrap gap-2.5 items-center justify-between">
      <div class="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
        <div class="relative flex-1 min-w-[220px]">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="search"
            @keyup.enter="fetchPrograms(1)"
            type="text"
            placeholder="Cari momentum, konsep kreatif, target audiens..."
            class="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#E30613]"
          />
        </div>
        <select
          v-model="selectedStatus"
          @change="fetchPrograms(1)"
          class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <option value="all">Semua Tahapan Lifecycle</option>
          <option v-for="st in stages" :key="st.key" :value="st.key">{{ st.label }}</option>
        </select>
      </div>
      <button
        @click="fetchPrograms(1)"
        class="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
      >
        Terapkan
      </button>
    </div>

    <!-- Cards Grid -->
    <div v-if="loading" class="p-12 text-center text-slate-400">
      Memuat daftar aktivasi taktikal...
    </div>
    <div v-else-if="programs.length === 0" class="p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
      Belum ada program aktivasi taktikal yang dibuat.
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="item in programs"
        :key="item.id"
        class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs hover:border-[#E30613]/50 transition-all flex flex-col justify-between"
      >
        <div class="space-y-3">
          <div class="flex justify-between items-start gap-2">
            <span
              :class="statusBadges[item.status]?.class || 'bg-slate-100 text-slate-700'"
              class="px-2.5 py-1 text-xs font-semibold rounded-full"
            >
              {{ statusBadges[item.status]?.label || item.status }}
            </span>
            <span class="text-xs text-slate-400 font-mono">{{ item.program_code }}</span>
          </div>

          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white line-clamp-2">
              {{ item.momentum_name }}
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-3">
              {{ item.creative_concept }}
            </p>
          </div>

          <div class="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <div><span class="font-semibold text-neutral-800 dark:text-neutral-200">Area:</span> {{ item.target_area || 'Nasional' }}</div>
            <div><span class="font-semibold text-neutral-800 dark:text-neutral-200">Kanal:</span> {{ item.channels }}</div>
            <div><span class="font-semibold text-neutral-800 dark:text-neutral-200">Periode:</span> {{ item.start_date }} s/d {{ item.end_date }}</div>
            <div class="flex justify-between items-center pt-1">
              <span class="font-semibold text-neutral-800 dark:text-neutral-200">Budget:</span>
              <span class="font-bold text-[#E30613]">
                {{ item.approved_budget ? formatRupiah(item.approved_budget) : formatRupiah(item.proposed_budget) + ' (Usulan)' }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800">
          <button
            @click="openStatusModal(item)"
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
          >
            <CheckSquare class="w-3.5 h-3.5" />
            Update Tahap
          </button>
          <div class="flex items-center gap-1">
            <button
              @click="openDocModal(item)"
              title="Upload Berkas"
              class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg dark:hover:bg-emerald-900/30"
            >
              <Upload class="w-4 h-4" />
            </button>
            <button
              @click="openEditModal(item)"
              title="Edit Data"
              class="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              <Edit class="w-4 h-4" />
            </button>
            <button
              @click="deleteProgram(item.id)"
              title="Hapus"
              class="p-1.5 text-red-600 hover:bg-red-50 rounded-lg dark:hover:bg-red-900/30"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Form (Create / Edit) -->
    <div v-if="showFormModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {{ isEditing ? 'Edit Program Hijacking Taktikal' : 'Inisiasi Program Hijacking Baru' }}
          </h2>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="saveProgram" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Momentum / Event *</label>
            <input v-model="formData.momentum_name" required type="text" placeholder="Contoh: Hijacking Mudik Lebaran Tol Trans Jawa 2026" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
          </div>

          <div class="grid grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Area / Wilayah Target *</label>
              <input v-model="formData.target_area" required type="text" placeholder="Contoh: Jawa Tengah & Jawa Timur" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Audiens *</label>
              <input v-model="formData.target_audience" required type="text" placeholder="Contoh: Pemudik, Kontraktor, Toko Besi" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Konsep Kreatif & Strategi Aktivasi *</label>
            <textarea v-model="formData.creative_concept" required rows="3" placeholder="Jelaskan hook kreatif, format pesan, dan mekanisme aktivasi..." class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"></textarea>
          </div>

          <div class="grid grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kanal Media Digunakan</label>
              <input v-model="formData.channels" type="text" placeholder="Sosmed, Billboard Taktis, Radio" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tujuan / KPI Utama</label>
              <input v-model="formData.goal" type="text" placeholder="Brand awareness, virality 1M reach" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Usulan Anggaran (Rp)</label>
              <input v-model.number="formData.proposed_budget" type="number" placeholder="50000000" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Anggaran Disetujui (Rp)</label>
              <input v-model.number="formData.approved_budget" type="number" placeholder="Kosongkan jika belum disetujui" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums font-semibold" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Mulai</label>
              <input v-model="formData.start_date" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Selesai</label>
              <input v-model="formData.end_date" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-medium">
              Batal
            </button>
            <button type="submit" :disabled="saving" class="px-4 py-1.5 rounded-lg bg-[#E30613] hover:bg-red-700 text-white font-medium text-xs disabled:opacity-50 shadow-2xs">
              {{ saving ? 'Menyimpan...' : 'Simpan Program' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Status / Approval Lifecycle -->
    <div v-if="showStatusModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
            <Zap class="w-4 h-4 text-[#E30613]" />
            <span>Transisi Status &amp; Approval Program</span>
          </h2>
          <button @click="showStatusModal = false" class="text-slate-400 hover:text-slate-600">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="submitStatus" class="space-y-3.5 text-xs">
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs border border-slate-200 dark:border-slate-700">
            <div class="font-semibold text-slate-900 dark:text-white">{{ targetProgram?.momentum_name }}</div>
            <div class="text-slate-500 mt-1">Status saat ini: <span class="font-bold text-[#E30613]">{{ targetProgram?.status }}</span></div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih Tahapan Baru *</label>
            <select v-model="newStatus" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option v-for="st in stages" :key="st.key" :value="st.key">{{ st.label }}</option>
            </select>
          </div>

          <div v-if="newStatus === 'approval' || newStatus === 'execution'" class="space-y-3 p-3 bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-lg">
            <div class="flex items-center gap-1.5 text-xs font-bold text-[#E30613]">
              <Zap class="w-4 h-4" />
              Persetujuan Eksternal Direksi / Finance
            </div>
            <p class="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Persetujuan Direksi &amp; Finance dilakukan melalui nota dinas/memo fisik dan diunggah sebagai dokumen bukti sah.
            </p>

            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Anggaran Disetujui (Approved Budget Rp)</label>
              <input v-model.number="approvalBudget" type="number" placeholder="Masukkan pagu approved" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums font-semibold" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Pejabat Penyetujui (Direksi / Finance)</label>
              <input v-model="approvedByName" type="text" placeholder="Contoh: Bpk. Hendra (Direktur Operasional)" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Persetujuan Memo</label>
              <input v-model="approvalDate" type="date" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Upload Bukti Scan Memo Direksi/Finance (PDF / Gambar)</label>
              <input type="file" @change="onApprovalFileSelected" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-white dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-100" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Evaluasi / Approval</label>
            <textarea v-model="statusNotes" rows="3" placeholder="Catatan persetujuan, mitigasi risiko, atau hasil evaluasi..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showStatusModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50">
              Batal
            </button>
            <button type="submit" :disabled="savingStatus" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#E30613] hover:bg-red-700 text-white disabled:opacity-50 shadow-2xs">
              {{ savingStatus ? 'Memproses...' : 'Konfirmasi Transisi' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Document Upload -->
    <div v-if="showDocModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
            <Upload class="w-4 h-4 text-emerald-600" />
            <span>Upload Berkas / Dokumentasi Taktikal</span>
          </h2>
          <button @click="showDocModal = false" class="text-slate-400 hover:text-slate-600">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="submitDocument" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipe Berkas</label>
            <select v-model="docType" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option value="proposal">Proposal Kreatif (PDF / PPT)</option>
              <option value="memo_direksi">Memo / Nota Persetujuan Direksi/Finance</option>
              <option value="execution_proof">Foto Dokumentasi Lapangan</option>
              <option value="evaluation">Laporan Evaluasi Pasca Acara</option>
              <option value="creative">Aset Materi Kreatif / Visual</option>
              <option value="lainnya">Dokumen Pendukung Lainnya</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">File Berkas *</label>
            <input type="file" required @change="onFileSelected" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Keterangan Berkas</label>
            <textarea v-model="docNotes" rows="2" placeholder="Catatan berkas..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showDocModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50">
              Batal
            </button>
            <button type="submit" :disabled="uploadingDoc" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#E30613] hover:bg-red-700 text-white disabled:opacity-50 shadow-2xs">
              {{ uploadingDoc ? 'Mengunggah...' : 'Upload Berkas' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
