<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Send, Plus, Save, Pencil, Trash2, Search, Eye, ExternalLink,
  AlertCircle, CheckCircle2, FileText, CreditCard, Settings2, X, List, MessageSquarePlus
} from 'lucide-vue-next'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import SearchableSelect, { type SelectOption } from '../../components/common/SearchableSelect.vue'
import HrMasterModal from './components/HrMasterModal.vue'
import { hrRequestApi, type HrRequestItem } from '../../services/hrRequestApi'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()
const canCreate = computed(() => authStore.hasPermission('hr_request.create') || authStore.isSuperAdmin || authStore.isAdmin)
const canMaster = computed(() => authStore.hasPermission('hr_request.master') || authStore.isSuperAdmin || authStore.isAdmin)

const requestType = ref<'design_loker' | 'design_id_card'>('design_loker')
const isSubmitting = ref(false)
const feedback = ref<{ type: 'success' | 'error'; text: string } | null>(null)

// Dropdown options
const branches = ref<Array<{ id: number; code: string; name: string; city: string; province: string }>>([])
const emails = ref<Array<{ id: number; label: string | null; email: string }>>([])
const phones = ref<Array<{ id: number; label: string | null; phone: string }>>([])
const templates = ref<Array<{ id: number; name: string; position_title: string; qualifications: string }>>([])
const loadingBranches = ref(false)
const loadingEmails = ref(false)
const loadingPhones = ref(false)

const branchOptions = computed<SelectOption[]>(() =>
  branches.value.map((b) => ({
    value: b.id,
    label: `${b.city ? b.city + ' - ' : ''}${b.name}`,
    sublabel: b.province || b.code,
  }))
)
const emailOptions = computed<SelectOption[]>(() =>
  emails.value.map((e) => ({ value: e.id, label: e.email, sublabel: e.label || undefined }))
)
const phoneOptions = computed<SelectOption[]>(() =>
  phones.value.map((p) => ({ value: p.id, label: p.phone, sublabel: p.label || undefined }))
)

// Form Design Loker
const lokerForm = reactive({
  branch_id: null as number | null,
  contact_email_id: null as number | null,
  contact_phone_id: null as number | null,
  template_id: null as number | null,
  position_title: '',
  qualifications: '',
  notes: '',
  deadline_at: '',
  priority: 'normal',
})

// Form Design ID Card (terpisah dari Design Loker)
const idCardForm = reactive({
  full_name: '',
  nip: '',
  reason: '',
  photo: null as File | null,
})
const idCardPhotoName = ref('')
function onPhotoChange(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0] || null
  idCardForm.photo = f
  idCardPhotoName.value = f ? f.name : ''
}

// Template modal / inline state
const templateModalOpen = ref(false)
const editingTemplateId = ref<number | null>(null)
const templateDraft = reactive({ name: '', position_title: '', qualifications: '' })
const masterModalOpen = ref(false)
const masterModalTab = ref<'emails' | 'phones'>('emails')

// Riwayat HR Request
const items = ref<HrRequestItem[]>([])
const loadingList = ref(false)
const pagination = reactive({ current_page: 1, last_page: 1, total: 0, per_page: 10 })
const filters = reactive({ search: '', request_type: 'all', status: 'all' })

// Detail Modal
const detailOpen = ref(false)
const detailItem = ref<HrRequestItem | null>(null)
const newNote = ref('')
const savingNote = ref(false)

const templateOptions = computed<SelectOption[]>(() =>
  templates.value.map((t) => ({ value: t.id, label: t.name, sublabel: t.position_title }))
)

function applyTemplate(id: number | string | null) {
  if (!id) return
  const tpl = templates.value.find((t) => t.id === Number(id))
  if (tpl) {
    lokerForm.position_title = tpl.position_title
    lokerForm.qualifications = tpl.qualifications
  }
}

watch(() => lokerForm.template_id, (id) => applyTemplate(id))

async function fetchBranches(q = '') {
  loadingBranches.value = true
  try { branches.value = await hrRequestApi.getBranches(q) } finally { loadingBranches.value = false }
}
async function fetchEmails(q = '') {
  loadingEmails.value = true
  try { emails.value = await hrRequestApi.getEmails(q) } finally { loadingEmails.value = false }
}
async function fetchPhones(q = '') {
  loadingPhones.value = true
  try { phones.value = await hrRequestApi.getPhones(q) } finally { loadingPhones.value = false }
}
async function onAddManualEmail(payload: { value: string; label: string }) {
  try {
    const res = await hrRequestApi.createEmail({ email: payload.value, label: payload.label || undefined })
    await fetchEmails()
    if (res.data?.id) lokerForm.contact_email_id = res.data.id
    feedback.value = { type: 'success', text: `Email ${payload.value} ditambahkan ke dropdown.` }
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal menambah email.' }
  }
}
async function onAddManualPhone(payload: { value: string; label: string }) {
  try {
    const res = await hrRequestApi.createPhone({ phone: payload.value, label: payload.label || undefined })
    await fetchPhones()
    if (res.data?.id) lokerForm.contact_phone_id = res.data.id
    feedback.value = { type: 'success', text: `Nomor ${payload.value} ditambahkan ke dropdown.` }
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal menambah nomor telepon.' }
  }
}
async function fetchTemplates() {
  templates.value = await hrRequestApi.getTemplates()
}

async function fetchList(page = 1) {
  loadingList.value = true
  try {
    const res = await hrRequestApi.getRequests({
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

function appendBullet() {
  const cur = lokerForm.qualifications
  lokerForm.qualifications = cur && !cur.endsWith('\n') ? `${cur}\n• ` : `${cur}• `
}

function openAddTemplate() {
  editingTemplateId.value = null
  templateDraft.name = ''
  templateDraft.position_title = lokerForm.position_title
  templateDraft.qualifications = lokerForm.qualifications
  templateModalOpen.value = true
}

function openEditTemplate() {
  if (!lokerForm.template_id) return
  const tpl = templates.value.find((t) => t.id === Number(lokerForm.template_id))
  if (!tpl) return
  editingTemplateId.value = tpl.id
  templateDraft.name = tpl.name
  templateDraft.position_title = tpl.position_title
  templateDraft.qualifications = tpl.qualifications
  templateModalOpen.value = true
}

async function saveTemplate() {
  if (!templateDraft.name.trim() || !templateDraft.position_title.trim() || !templateDraft.qualifications.trim()) {
    feedback.value = { type: 'error', text: 'Nama template, jabatan, dan kualifikasi wajib diisi.' }
    return
  }
  try {
    if (editingTemplateId.value) {
      await hrRequestApi.updateTemplate(editingTemplateId.value, templateDraft)
      await fetchTemplates()
      applyTemplate(editingTemplateId.value)
    } else {
      const res = await hrRequestApi.createTemplate(templateDraft)
      await fetchTemplates()
      if (res.data?.id) {
        lokerForm.template_id = res.data.id
        applyTemplate(res.data.id)
      }
    }
    templateModalOpen.value = false
    feedback.value = { type: 'success', text: 'Template berhasil disimpan.' }
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal menyimpan template.' }
  }
}

async function deleteSelectedTemplate() {
  if (!lokerForm.template_id) return
  try {
    await hrRequestApi.deleteTemplate(lokerForm.template_id)
    lokerForm.template_id = null
    await fetchTemplates()
    feedback.value = { type: 'success', text: 'Template berhasil dihapus.' }
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal menghapus template.' }
  }
}

async function submitRequest() {
  feedback.value = null
  isSubmitting.value = true
  try {
    let payload: Record<string, any> | FormData
    if (requestType.value === 'design_loker') {
      if (!lokerForm.branch_id || !lokerForm.contact_email_id || !lokerForm.contact_phone_id || !lokerForm.position_title.trim() || !lokerForm.qualifications.trim()) {
        feedback.value = { type: 'error', text: 'Harap lengkapi Kota/Cabang, Email, Nomor Telepon, Jabatan, dan Kualifikasi.' }
        isSubmitting.value = false
        return
      }
      payload = { request_type: 'design_loker', ...lokerForm }
    } else {
      if (!idCardForm.full_name.trim() || !idCardForm.nip.trim() || !idCardForm.photo || !idCardForm.reason.trim()) {
        feedback.value = { type: 'error', text: 'Nama Lengkap, NIP, Foto, dan Alasan Pengajuan wajib diisi.' }
        isSubmitting.value = false
        return
      }
      const fd = new FormData()
      fd.append('request_type', 'design_id_card')
      fd.append('full_name', idCardForm.full_name)
      fd.append('nip', idCardForm.nip)
      fd.append('reason', idCardForm.reason)
      fd.append('photo', idCardForm.photo)
      payload = fd
    }

    const res = await hrRequestApi.createRequest(payload)
    feedback.value = { type: 'success', text: res.message || 'HR Request berhasil dikirim ke Tim Produksi.' }
    if (requestType.value === 'design_loker') {
      Object.assign(lokerForm, { branch_id: null, contact_email_id: null, contact_phone_id: null, template_id: null, position_title: '', qualifications: '', notes: '', deadline_at: '', priority: 'normal' })
    } else {
      Object.assign(idCardForm, { full_name: '', nip: '', reason: '', photo: null })
      idCardPhotoName.value = ''
    }
    await fetchList(1)
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal mengirim HR Request.' }
  } finally {
    isSubmitting.value = false
  }
}

async function openDetail(item: HrRequestItem) {
  detailItem.value = await hrRequestApi.getRequest(item.id)
  detailOpen.value = true
}

async function submitNote() {
  if (!detailItem.value || !newNote.value.trim()) return
  savingNote.value = true
  try {
    await hrRequestApi.addNote(detailItem.value.id, newNote.value.trim())
    newNote.value = ''
    detailItem.value = await hrRequestApi.getRequest(detailItem.value.id)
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

onMounted(() => {
  fetchBranches()
  fetchEmails()
  fetchPhones()
  fetchTemplates()
  fetchList(1)
})
</script>

<template>
  <div class="space-y-6">
    <CorpPageHeader
      title="HR Request Desain"
      subtitle="Pengajuan Design Loker & Design ID Card dari divisi HR ke Tim Produksi"
    >
      <template #actions>
        <button
          v-if="canMaster"
          @click="masterModalTab = 'emails'; masterModalOpen = true"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
        >
          <Settings2 class="w-4 h-4 text-[#C8102E]" />
          <span>Kelola Master Kontak</span>
        </button>
      </template>
    </CorpPageHeader>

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

    <!-- Form Pengajuan HR Request -->
    <div v-if="canCreate" class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Buat Pengajuan Baru</h2>
          <p class="text-xs text-slate-500">Pilih jenis request; form akan menyesuaikan secara dinamis.</p>
        </div>
        <div class="w-full sm:w-64">
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Jenis Request</label>
          <select
            v-model="requestType"
            class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-[#C8102E]"
          >
            <option value="design_loker">Design Loker</option>
            <option value="design_id_card">Design ID Card</option>
          </select>
        </div>
      </div>

      <!-- A. FORM DESIGN LOKER -->
      <div v-if="requestType === 'design_loker'" class="space-y-4 text-xs">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              1. Kota / Cabang <span class="text-rose-500">*</span>
            </label>
            <SearchableSelect
              v-model="lokerForm.branch_id"
              :options="branchOptions"
              :loading="loadingBranches"
              placeholder="Pilih Kota / Cabang..."
              search-placeholder="Cari nama kota atau cabang..."
              @search="fetchBranches"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="font-semibold text-slate-700 dark:text-slate-300">
                2. Email <span class="text-rose-500">*</span>
              </label>
              <button v-if="canMaster" type="button" @click="masterModalTab = 'emails'; masterModalOpen = true" class="text-[11px] text-[#C8102E] hover:underline">
                Kelola Email
              </button>
            </div>
            <SearchableSelect
              v-model="lokerForm.contact_email_id"
              :options="emailOptions"
              :loading="loadingEmails"
              placeholder="Pilih Email..."
              search-placeholder="Cari nama atau alamat email..."
              :allow-manual="true"
              manual-label="Lainnya (Tambah Email Baru)"
              manual-placeholder="contoh@kencana.id"
              @search="fetchEmails"
              @add-manual="onAddManualEmail"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="font-semibold text-slate-700 dark:text-slate-300">
                3. Nomor Telepon <span class="text-rose-500">*</span>
              </label>
              <button v-if="canMaster" type="button" @click="masterModalTab = 'phones'; masterModalOpen = true" class="text-[11px] text-[#C8102E] hover:underline">
                Kelola Telepon
              </button>
            </div>
            <SearchableSelect
              v-model="lokerForm.contact_phone_id"
              :options="phoneOptions"
              :loading="loadingPhones"
              placeholder="Pilih Nomor Telepon..."
              search-placeholder="Cari nomor telepon..."
              :allow-manual="true"
              manual-label="Lainnya (Tambah No. Telp Baru)"
              manual-placeholder="0812..."
              @search="fetchPhones"
              @add-manual="onAddManualPhone"
            />
          </div>
        </div>

        <!-- B. Template Jabatan & Kualifikasi -->
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label class="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <FileText class="w-4 h-4 text-[#C8102E]" />
              <span>Template Jabatan &amp; Kualifikasi</span>
            </label>
            <div v-if="canMaster" class="flex flex-wrap items-center gap-1.5">
              <button type="button" @click="openAddTemplate" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-100">
                <Plus class="w-3.5 h-3.5 text-emerald-600" /> Add / Save Template
              </button>
              <button v-if="lokerForm.template_id" type="button" @click="openEditTemplate" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-100">
                <Pencil class="w-3.5 h-3.5 text-blue-600" /> Edit
              </button>
              <button v-if="lokerForm.template_id" type="button" @click="deleteSelectedTemplate" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-rose-600 hover:bg-rose-50">
                <Trash2 class="w-3.5 h-3.5" /> Hapus
              </button>
            </div>
          </div>

          <SearchableSelect
            v-model="lokerForm.template_id"
            :options="templateOptions"
            :show-search-button="false"
            placeholder="-- Pilih / Cari Template (opsional, atau ketik langsung di bawah) --"
            search-placeholder="Ketik nama template atau jabatan..."
          />

          <div class="grid grid-cols-1 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                4. Jabatan <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="lokerForm.position_title"
                type="text"
                placeholder="Contoh: Sales / Admin Gudang / Staff Accounting"
                class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="font-semibold text-slate-700 dark:text-slate-300">
                  Kualifikasi <span class="text-rose-500">*</span>
                </label>
                <button type="button" @click="appendBullet" class="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 hover:text-[#C8102E]">
                  <List class="w-3.5 h-3.5" /> Tambah Poin (•)
                </button>
              </div>
              <textarea
                v-model="lokerForm.qualifications"
                rows="7"
                placeholder="Tuliskan kualifikasi kandidat (mendukung multiline dan poin-poin)..."
                class="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-sans leading-relaxed"
              ></textarea>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="md:col-span-1">
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Deadline (Opsional)</label>
            <input v-model="lokerForm.deadline_at" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
          </div>
          <div class="md:col-span-1">
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Prioritas</label>
            <select v-model="lokerForm.priority" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div class="md:col-span-1">
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Tambahan</label>
            <input v-model="lokerForm.notes" type="text" placeholder="Catatan untuk tim desain..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
          </div>
        </div>
      </div>

      <!-- B. FORM DESIGN ID CARD (TERPISAH) -->
      <div v-else class="space-y-4 text-xs">
        <div class="p-3 rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 text-sky-800 dark:text-sky-300 flex items-center gap-2">
          <CreditCard class="w-4 h-4 shrink-0" />
          <span>Form khusus pengajuan <strong>Design ID Card</strong> karyawan / visitor.</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap <span class="text-rose-500">*</span></label>
            <input v-model="idCardForm.full_name" type="text" placeholder="Nama lengkap sesuai ID Card" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">NIP <span class="text-rose-500">*</span></label>
            <input v-model="idCardForm.nip" type="text" placeholder="Nomor Induk Pegawai" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Upload Foto <span class="text-rose-500">*</span></label>
            <input type="file" accept="image/png,image/jpeg,image/webp" @change="onPhotoChange" class="w-full text-xs file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-slate-200 file:font-semibold" />
            <p v-if="idCardPhotoName" class="text-[11px] text-slate-400 mt-1">{{ idCardPhotoName }}</p>
            <p v-else class="text-[11px] text-slate-400 mt-1">JPG / PNG / WEBP, maks 5 MB.</p>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Alasan Pengajuan <span class="text-rose-500">*</span></label>
            <textarea v-model="idCardForm.reason" rows="3" placeholder="Contoh: Karyawan baru / ID Card hilang / rusak" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"></textarea>
          </div>
        </div>
      </div>

      <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
        <button
          type="button"
          :disabled="isSubmitting"
          @click="submitRequest"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
        >
          <Send class="w-4 h-4" />
          <span>{{ isSubmitting ? 'Mengirim...' : 'Submit Request' }}</span>
        </button>
      </div>
    </div>

    <!-- 4. TABEL RIWAYAT HR REQUEST -->
    <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Riwayat HR Request</h2>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <div class="relative">
            <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              v-model="filters.search"
              @keyup.enter="fetchList(1)"
              type="text"
              placeholder="Cari ID, jabatan, cabang..."
              class="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
          </div>
          <select v-model="filters.request_type" @change="fetchList(1)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <option value="all">Semua Jenis</option>
            <option value="design_loker">Design Loker</option>
            <option value="design_id_card">Design ID Card</option>
          </select>
          <select v-model="filters.status" @change="fetchList(1)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="revision">Revision</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
          <button @click="fetchList(1)" class="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-semibold hover:bg-slate-200">Filter</button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
            <tr>
              <th class="px-4 py-3">ID Request</th>
              <th class="px-4 py-3">Tanggal</th>
              <th class="px-4 py-3">Jenis Request</th>
              <th class="px-4 py-3">Kota/Cabang</th>
              <th class="px-4 py-3">Jabatan</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Hasil</th>
              <th class="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-if="loadingList">
              <td colspan="8" class="px-4 py-8 text-center text-slate-400">Memuat data...</td>
            </tr>
            <tr v-else-if="items.length === 0">
              <td colspan="8" class="px-4 py-8 text-center text-slate-400">Belum ada pengajuan HR Request.</td>
            </tr>
            <tr v-else v-for="item in items" :key="item.id" class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
              <td class="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-200">{{ item.request_code }}</td>
              <td class="px-4 py-3 text-slate-500">{{ new Date(item.created_at).toLocaleDateString('id-ID') }}</td>
              <td class="px-4 py-3 font-medium">{{ item.type_label }}</td>
              <td class="px-4 py-3 text-slate-600 dark:text-slate-300">{{ item.branch_label || '-' }}</td>
              <td class="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                {{ item.request_type === 'design_loker' ? item.position_title : (item.details?.full_name ? item.details.full_name + ' (' + item.details.nip + ')' : '-') }}
              </td>
              <td class="px-4 py-3">
                <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold', statusBadge(item.status)]">
                  {{ item.status_label }}
                </span>
              </td>
              <td class="px-4 py-3">
                <a
                  v-if="item.result_link"
                  :href="item.result_link"
                  target="_blank"
                  rel="noopener"
                  class="inline-flex items-center gap-1 text-[#C8102E] font-semibold hover:underline"
                >
                  <span>Buka Hasil</span>
                  <ExternalLink class="w-3 h-3" />
                </a>
                <span v-else class="text-slate-400">-</span>
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  @click="openDetail(item)"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  <Eye class="w-3.5 h-3.5" /> Detail
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="pagination.last_page > 1" class="p-3 border-t border-slate-100 dark:border-slate-800">
        <CorpPagination
          :current-page="pagination.current_page"
          :page-size="pagination.per_page"
          :total-items="pagination.total"
          @update:current-page="fetchList"
        />
      </div>
    </div>

    <!-- Modal Add/Edit Template -->
    <div v-if="templateModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4 text-xs">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold">{{ editingTemplateId ? 'Edit Template' : 'Simpan Template Baru' }}</h3>
          <button @click="templateModalOpen = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>
        <div class="space-y-3">
          <div>
            <label class="block font-semibold mb-1">Nama Template</label>
            <input v-model="templateDraft.name" type="text" placeholder="Contoh: Sales" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Jabatan</label>
            <input v-model="templateDraft.position_title" type="text" placeholder="Contoh: Sales" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Kualifikasi</label>
            <textarea v-model="templateDraft.qualifications" rows="6" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"></textarea>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="templateModalOpen = false" class="px-3.5 py-2 rounded-lg border border-slate-200 font-semibold">Batal</button>
          <button @click="saveTemplate" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C8102E] text-white font-semibold">
            <Save class="w-3.5 h-3.5" /> Simpan Template
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Detail Request -->
    <div v-if="detailOpen && detailItem" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-xs">
        <div class="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span class="font-mono font-bold text-slate-900 dark:text-white">{{ detailItem.request_code }}</span>
            <span class="ml-2 px-2 py-0.5 rounded-full text-[11px] font-semibold" :class="statusBadge(detailItem.status)">{{ detailItem.status_label }}</span>
          </div>
          <button @click="detailOpen = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-5 overflow-y-auto space-y-4">
          <div class="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-lg">
            <div><span class="text-slate-400 block">Jenis Request</span><strong>{{ detailItem.type_label }}</strong></div>
            <div><span class="text-slate-400 block">PIC Produksi</span><strong>{{ detailItem.assignee?.name || 'Belum diambil' }}</strong></div>
            <div><span class="text-slate-400 block">Kota / Cabang</span><strong>{{ detailItem.branch_label || '-' }}</strong></div>
            <div><span class="text-slate-400 block">Tanggal Pengajuan</span><strong>{{ new Date(detailItem.created_at).toLocaleString('id-ID') }}</strong></div>
          </div>

          <div v-if="detailItem.revision_note" class="p-3 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-200 text-orange-800 dark:text-orange-300">
            <strong>Catatan Revisi:</strong> {{ detailItem.revision_note }}
          </div>

          <div v-if="detailItem.result_link" class="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 flex items-center justify-between">
            <span class="font-semibold text-emerald-800 dark:text-emerald-300">Link Hasil Desain Tersedia</span>
            <a :href="detailItem.result_link" target="_blank" rel="noopener" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600 text-white font-semibold">
              Buka Link <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>

          <div v-if="detailItem.request_type === 'design_loker'" class="space-y-2">
            <div><span class="text-slate-400">Jabatan:</span> <strong>{{ detailItem.position_title }}</strong></div>
            <div><span class="text-slate-400">Kontak:</span> {{ detailItem.contact_email }} | {{ detailItem.contact_phone }}</div>
            <div>
              <span class="text-slate-400 block mb-1">Kualifikasi:</span>
              <pre class="whitespace-pre-wrap font-sans p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">{{ detailItem.qualifications }}</pre>
            </div>
          </div>
          <div v-else class="space-y-1.5">
            <div><span class="text-slate-400">Nama Lengkap:</span> <strong>{{ detailItem.details?.full_name }}</strong></div>
            <div><span class="text-slate-400">NIP:</span> {{ detailItem.details?.nip }}</div>
            <div><span class="text-slate-400">Alasan Pengajuan:</span> {{ detailItem.details?.reason }}</div>
            <div v-if="detailItem.details?.photo_path"><a :href="detailItem.details.photo_path" target="_blank" class="text-[#C8102E] underline">Lihat Foto</a></div>
          </div>

          <div v-if="detailItem.notes"><span class="text-slate-400 block">Catatan:</span> {{ detailItem.notes }}</div>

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

    <HrMasterModal
      :is-open="masterModalOpen"
      :initial-tab="masterModalTab"
      @close="masterModalOpen = false"
      @updated="fetchEmails(); fetchPhones()"
    />
  </div>
</template>
