<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Select from 'primevue/select'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import { useToast } from 'primevue/usetoast'
import {
  Plus,
  ExternalLink,
  RefreshCw,
  FileText,
  Send,
  Eye,
  Pencil,
  Trash2,
  Link as LinkIcon,
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'
import CorpEmptyState from '../../components/corporate/CorpEmptyState.vue'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const loading = ref(false)
const submitting = ref(false)
const requests = ref<any[]>([])
const searchQuery = ref('')
const statusFilter = ref('all')
const printFilter = ref('all')

const showCreateModal = ref(false)
const showDetailModal = ref(false)
const selectedRequest = ref<any>(null)
const editingId = ref<number | string | null>(null)

const defaultTipeProjectOptions = [
  'Billboard',
  'Papan Nama Toko',
  'Papan Nama Depo',
  'Spanduk',
  'Umbul-Umbul',
  'Barcode Landing Page',
  'Sign Board',
  'Desain Jersey',
  'Video',
  'Event',
]
const customTipeProjects = ref<string[]>([])
const tipeProjectOptions = computed(() =>
  Array.from(new Set([...defaultTipeProjectOptions, ...customTipeProjects.value]))
)

async function fetchProjectTypes() {
  try {
    const map = await socmedApi.getFormats()
    if (map && Array.isArray(map.project_type)) {
      customTipeProjects.value = map.project_type
    }
  } catch {
    // ignore
  }
}

async function ensureProjectTypeSaved(name: string) {
  const clean = name.trim()
  if (!clean) return
  if (tipeProjectOptions.value.some((t) => t.toLowerCase() === clean.toLowerCase())) return
  try {
    await socmedApi.storeFormat({ platform: 'project_type', name: clean })
    customTipeProjects.value.push(clean)
  } catch {
    // ignore if already exists
  }
}

const kebutuhanCetakOptions = [
  { label: 'Cetak', value: 'Cetak' },
  { label: 'Non Cetak', value: 'Non Cetak' },
]

const priorityOptions = [
  { label: 'Normal', value: 'normal' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
  { label: 'Low', value: 'low' },
]

const statusOptions = [
  { label: 'Semua Status', value: 'all' },
  { label: 'Request Baru', value: 'request_baru' },
  { label: 'Proses Produksi', value: 'proses' },
  { label: 'Selesai', value: 'selesai' },
  { label: 'Perlu Revisi', value: 'revisi' },
  { label: 'Ready to Post', value: 'ready_to_post' },
  { label: 'Sudah Diposting', value: 'sudah_diposting' },
  { label: 'Dibatalkan', value: 'dibatalkan' },
]

const todayStr = new Date().toISOString().split('T')[0]

const form = reactive({
  title: '',
  keterangan_project: 'Design',
  tipe_project: 'Billboard',
  kebutuhan_cetak: 'Cetak',
  size: '',
  priority: 'normal',
  deadline_at: todayStr,
  brief: '',
  references: [''],
})

function resetForm() {
  editingId.value = null
  form.title = ''
  form.keterangan_project = 'Design'
  form.tipe_project = 'Billboard'
  form.kebutuhan_cetak = 'Cetak'
  form.size = ''
  form.priority = 'normal'
  form.deadline_at = todayStr
  form.brief = ''
  form.references = ['']
}

function openCreateModal() {
  resetForm()
  showCreateModal.value = true
}

function openEditModal(item: any) {
  editingId.value = item.id
  form.title = item.title || ''
  const ket = parseMetaFromBrief(item.brief, 'Keterangan Project')
  form.keterangan_project = ket !== '-' ? ket : ''
  form.tipe_project = parseMetaFromBrief(item.brief, 'Tipe Project') !== '-'
    ? parseMetaFromBrief(item.brief, 'Tipe Project')
    : (item.format || 'Billboard')
  const cetak = parseMetaFromBrief(item.brief, 'Kebutuhan Cetak')
  form.kebutuhan_cetak = cetak !== '-' ? cetak : 'Cetak'
  const sz = parseMetaFromBrief(item.brief, 'Size')
  form.size = sz !== '-' ? sz : ''
  form.priority = item.priority || 'normal'
  form.deadline_at = item.deadline_at ? String(item.deadline_at).split('T')[0] : todayStr
  form.brief = (item.brief || '')
    .split('\n')
    .filter((line: string) => !/^\[(Keterangan Project|Tipe Project|Kebutuhan Cetak|Size|PIC \(From\)|Owner \(To\))\]:/i.test(line.trim()))
    .join('\n')
    .trim()
  form.references = item.references?.length ? item.references.map((r: any) => r.url) : ['']
  showCreateModal.value = true
}

async function deleteRequest(item: any) {
  if (!window.confirm(`Hapus request "${item.title}"?`)) return
  try {
    await socmedApi.deleteRequest(item.id)
    toast.add({
      severity: 'success',
      summary: 'Berhasil Dihapus',
      detail: 'Request desain Billboard berhasil dihapus.',
      life: 3000,
    })
    await fetchRequests()
  } catch (err: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal Menghapus',
      detail: err?.response?.data?.message || 'Tidak dapat menghapus request.',
      life: 4000,
    })
  }
}

function addReferenceField() {
  form.references.push('')
}

function removeReferenceField(idx: number) {
  if (form.references.length > 1) {
    form.references.splice(idx, 1)
  } else {
    form.references[0] = ''
  }
}

async function fetchRequests() {
  loading.value = true
  try {
    const res = await socmedApi.getRequests({
      source: 'request_divisi',
      division: 'Billboard',
      per_page: 100,
    })
    const payload = res?.data ?? res
    requests.value = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : []
  } catch (err: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal Memuat Data',
      detail: err?.response?.data?.message || 'Tidak dapat memuat daftar request billboard.',
      life: 4000,
    })
  } finally {
    loading.value = false
  }
}

async function submitRequest() {
  if (submitting.value) return
  if (!form.title.trim() || !form.brief.trim() || !form.deadline_at) {
    toast.add({
      severity: 'warn',
      summary: 'Form Belum Lengkap',
      detail: 'Nama Project, Brief, dan Due Date wajib diisi.',
      life: 3500,
    })
    return
  }

  submitting.value = true
  try {
    await ensureProjectTypeSaved(form.tipe_project)
    const validRefs = form.references.map((r) => r.trim()).filter((r) => r.length > 0)
    const picFrom = authStore.user?.name || '-'
    const composedBrief = [
      form.keterangan_project.trim() ? `[Keterangan Project]: ${form.keterangan_project.trim()}` : null,
      `[Tipe Project]: ${form.tipe_project}`,
      `[Kebutuhan Cetak]: ${form.kebutuhan_cetak}`,
      form.size ? `[Size]: ${form.size}` : null,
      `[PIC (From)]: ${picFrom}`,
      `[Owner (To)]: socialmediakencana@gmail.com`,
      '',
      form.brief.trim(),
    ]
      .filter((line) => line !== null)
      .join('\n')

    const payload = {
      content_type: 'organik',
      source: 'request_divisi',
      division: 'Billboard',
      platform: 'instagram',
      title: form.title.trim(),
      format: form.tipe_project,
      objective: `Billboard / OOH (${form.kebutuhan_cetak})${form.size ? ` · Size: ${form.size}` : ''}`,
      brief: composedBrief,
      deadline_at: form.deadline_at,
      priority: form.priority,
      references: validRefs,
    }

    if (editingId.value) {
      await socmedApi.updateRequest(editingId.value, payload)
    } else {
      await socmedApi.createRequest(payload)
    }

    toast.add({
      severity: 'success',
      summary: editingId.value ? 'Request Diperbarui' : 'Request Terkirim',
      detail: editingId.value
        ? 'Perubahan request desain Billboard berhasil disimpan.'
        : 'Request desain Billboard berhasil dibuat dan tersambung ke Request Lintas Divisi.',
      life: 4000,
    })
    showCreateModal.value = false
    resetForm()
    await fetchRequests()
  } catch (err: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal Mengirim Request',
      detail: err?.response?.data?.message || 'Terjadi kesalahan saat menyimpan request.',
      life: 4500,
    })
  } finally {
    submitting.value = false
  }
}

function openDetail(item: any) {
  selectedRequest.value = item
  showDetailModal.value = true
}

function goToSocmedRequests() {
  router.push('/socmed/requests')
}

function getStatusLabel(status: string): string {
  const found = statusOptions.find((s) => s.value === status)
  return found ? found.label : status
}

function getStatusSeverity(status: string): string {
  switch (status) {
    case 'request_baru':
      return 'info'
    case 'proses':
      return 'warn'
    case 'revisi':
      return 'danger'
    case 'selesai':
    case 'ready_to_post':
    case 'sudah_diposting':
      return 'success'
    case 'dibatalkan':
      return 'secondary'
    default:
      return 'secondary'
  }
}

function parseMetaFromBrief(brief: string, key: string): string {
  if (!brief) return '-'
  const regex = new RegExp(`\\[${key}\\]:\\s*(.+)`, 'i')
  const match = brief.match(regex)
  return match && match[1] ? match[1].trim() : '-'
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const filteredRequests = computed(() => {
  return requests.value.filter((r) => {
    if (statusFilter.value !== 'all' && r.status !== statusFilter.value) return false
    if (printFilter.value !== 'all') {
      const cetakVal = parseMetaFromBrief(r.brief, 'Kebutuhan Cetak')
      if (cetakVal !== printFilter.value) return false
    }
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      const hay = `${r.title || ''} ${r.format || ''} ${r.brief || ''} ${r.creator?.name || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const kpi = computed(() => {
  const total = requests.value.length
  const baru = requests.value.filter((r) => r.status === 'request_baru').length
  const proses = requests.value.filter((r) => r.status === 'proses' || r.status === 'revisi').length
  const selesai = requests.value.filter((r) =>
    ['selesai', 'ready_to_post', 'sudah_diposting'].includes(r.status)
  ).length
  return { total, baru, proses, selesai }
})

onMounted(() => {
  fetchRequests()
  fetchProjectTypes()
})
</script>

<template>
  <div class="space-y-6">
    <CorpPageHeader
      title="Request Desain Billboard & OOH"
      subtitle="Permintaan desain Billboard, Papan Nama Toko, Spanduk, dan Umbul-Umbul yang terhubung ke Request Lintas Divisi."
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <Button
            label="Lihat di Request Lintas Divisi"
            severity="secondary"
            outlined
            size="small"
            @click="goToSocmedRequests"
          >
            <template #icon>
              <ExternalLink class="w-4 h-4 mr-1.5" />
            </template>
          </Button>
          <Button
            label="Buat Request Billboard"
            size="small"
            @click="openCreateModal"
          >
            <template #icon>
              <Plus class="w-4 h-4 mr-1.5" />
            </template>
          </Button>
        </div>
      </template>
    </CorpPageHeader>

    <!-- KPI Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <CorpKpiCard
        label="Total Request Billboard"
        :value="kpi.total"
        context="Tersinkron ke Socmed Lintas Divisi"
        accent="navy"
      />
      <CorpKpiCard
        label="Request Baru"
        :value="kpi.baru"
        context="Menunggu antrean tim desain"
        accent="warning"
      />
      <CorpKpiCard
        label="Proses / Revisi"
        :value="kpi.proses"
        context="Sedang dikerjakan tim produksi"
        accent="orange"
      />
      <CorpKpiCard
        label="Selesai / Ready"
        :value="kpi.selesai"
        context="Siap cetak / pasang"
        accent="success"
      />
    </div>

    <!-- Filter & Table -->
    <Card class="border border-slate-200 shadow-sm">
      <template #content>
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-2">
            <IconField>
              <InputIcon>
                <i class="pi pi-search" />
              </InputIcon>
              <InputText
                v-model="searchQuery"
                placeholder="Cari project, tipe, atau brief..."
                class="w-64"
                size="small"
              />
            </IconField>
            <Select
              v-model="statusFilter"
              :options="statusOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Status"
              size="small"
              class="w-44"
            />
            <Select
              v-model="printFilter"
              :options="[{ label: 'Semua Kebutuhan', value: 'all' }, ...kebutuhanCetakOptions]"
              optionLabel="label"
              optionValue="value"
              placeholder="Kebutuhan Cetak"
              size="small"
              class="w-44"
            />
          </div>
          <Button
            label="Refresh"
            severity="secondary"
            outlined
            size="small"
            :loading="loading"
            @click="fetchRequests"
          >
            <template #icon>
              <RefreshCw class="w-3.5 h-3.5 mr-1.5" />
            </template>
          </Button>
        </div>

        <DataTable
          :value="filteredRequests"
          :loading="loading"
          paginator
          :rows="15"
          :rowsPerPageOptions="[10, 15, 30, 50]"
          stripedRows
          responsiveLayout="scroll"
          class="text-sm"
        >
          <template #empty>
            <CorpEmptyState
              title="Belum ada Request Billboard"
              description="Klik 'Buat Request Billboard' untuk mengajukan kebutuhan desain Billboard, Papan Nama Toko, atau Spanduk."
            />
          </template>

          <Column field="title" header="Project" style="min-width: 220px">
            <template #body="{ data }">
              <div class="font-semibold text-slate-800">{{ data.title }}</div>
              <div
                v-if="parseMetaFromBrief(data.brief, 'Keterangan Project') !== '-'"
                class="text-xs text-slate-500 mt-0.5"
              >
                {{ parseMetaFromBrief(data.brief, 'Keterangan Project') }}
              </div>
            </template>
          </Column>

          <Column field="format" header="Tipe Project" style="min-width: 150px">
            <template #body="{ data }">
              <Tag :value="data.format || 'Billboard'" severity="secondary" />
            </template>
          </Column>

          <Column header="PIC (From)" style="min-width: 140px">
            <template #body="{ data }">
              <span class="text-slate-700">
                {{ parseMetaFromBrief(data.brief, 'PIC \\(From\\)') !== '-' ? parseMetaFromBrief(data.brief, 'PIC \\(From\\)') : (data.creator?.name || '-') }}
              </span>
            </template>
          </Column>

          <Column header="Owner (To)" style="min-width: 150px">
            <template #body="{ data }">
              <span class="text-slate-700">
                {{ data.assignee?.name || parseMetaFromBrief(data.brief, 'Owner \\(To\\)') }}
              </span>
            </template>
          </Column>

          <Column field="status" header="Status" style="min-width: 130px">
            <template #body="{ data }">
              <Tag :value="getStatusLabel(data.status)" :severity="getStatusSeverity(data.status)" />
            </template>
          </Column>

          <Column header="Kebutuhan Cetak" style="min-width: 130px">
            <template #body="{ data }">
              <Tag
                :value="parseMetaFromBrief(data.brief, 'Kebutuhan Cetak')"
                :severity="parseMetaFromBrief(data.brief, 'Kebutuhan Cetak') === 'Cetak' ? 'warn' : 'info'"
              />
            </template>
          </Column>

          <Column header="Size" style="min-width: 130px">
            <template #body="{ data }">
              <span class="text-slate-600 text-xs">{{ parseMetaFromBrief(data.brief, 'Size') }}</span>
            </template>
          </Column>

          <Column field="deadline_at" header="Due Date" style="min-width: 120px">
            <template #body="{ data }">
              <span class="text-slate-700 font-medium">{{ formatDate(data.deadline_at) }}</span>
            </template>
          </Column>

          <Column header="File / Hasil" style="min-width: 130px">
            <template #body="{ data }">
              <a
                v-if="data.result_link"
                :href="data.result_link"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
              >
                <LinkIcon class="w-3.5 h-3.5" />
                Lihat File
              </a>
              <span v-else class="text-xs text-slate-400">Belum ada</span>
            </template>
          </Column>

          <Column header="Aksi" style="width: 130px" alignFrozen="right" frozen>
            <template #body="{ data }">
              <div class="flex items-center gap-1">
                <Button
                  severity="secondary"
                  text
                  rounded
                  size="small"
                  title="Lihat Detail"
                  @click="openDetail(data)"
                >
                  <template #icon>
                    <Eye class="w-4 h-4" />
                  </template>
                </Button>
                <Button
                  severity="info"
                  text
                  rounded
                  size="small"
                  title="Edit"
                  @click="openEditModal(data)"
                >
                  <template #icon>
                    <Pencil class="w-4 h-4" />
                  </template>
                </Button>
                <Button
                  severity="danger"
                  text
                  rounded
                  size="small"
                  title="Hapus"
                  @click="deleteRequest(data)"
                >
                  <template #icon>
                    <Trash2 class="w-4 h-4" />
                  </template>
                </Button>
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <!-- Create Request Modal -->
    <Dialog
      v-model:visible="showCreateModal"
      modal
      :header="editingId ? 'Edit Request Desain Billboard' : 'Buat Request Desain Billboard'"
      :style="{ width: '680px', maxWidth: '95vw' }"
    >
      <div class="space-y-4 pt-2">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Project *</label>
            <InputText v-model="form.title" placeholder="Contoh: Billboard Semarang / Papan Nama Toko Batch 7" class="w-full" size="small" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Keterangan Project</label>
            <InputText v-model="form.keterangan_project" placeholder="Contoh: Design / PNT Batch 7 / Periode Apr-Okt" class="w-full" size="small" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tipe Project *</label>
            <Select
              v-model="form.tipe_project"
              :options="tipeProjectOptions"
              placeholder="Pilih Tipe Project"
              class="w-full"
              size="small"
              editable
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kebutuhan Cetak *</label>
            <Select
              v-model="form.kebutuhan_cetak"
              :options="kebutuhanCetakOptions"
              optionLabel="label"
              optionValue="value"
              class="w-full"
              size="small"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Size / Ukuran</label>
            <InputText v-model="form.size" placeholder="Contoh: 5x10 Meter Horizontal 3D / 3x1 Meter" class="w-full" size="small" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Due Date *</label>
            <InputText v-model="form.deadline_at" type="date" :min="todayStr" class="w-full" size="small" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Prioritas</label>
            <Select
              v-model="form.priority"
              :options="priorityOptions"
              optionLabel="label"
              optionValue="value"
              class="w-full"
              size="small"
            />
          </div>

          <div class="md:col-span-2">
            <label class="block text-xs font-semibold text-slate-700 mb-1">Brief Lengkap *</label>
            <Textarea
              v-model="form.brief"
              rows="4"
              placeholder="Tuliskan detail lokasi, sisi/arah, daftar toko, headline, logo yang harus masuk, dll..."
              class="w-full"
            />
          </div>

          <div class="md:col-span-2">
            <div class="flex items-center justify-between mb-1">
              <label class="block text-xs font-semibold text-slate-700">References (Link GDrive / Foto Lokasi)</label>
              <Button label="+ Tambah Link" text size="small" @click="addReferenceField" />
            </div>
            <div class="space-y-2">
              <div v-for="(_, idx) in form.references" :key="idx" class="flex items-center gap-2">
                <InputText
                  v-model="form.references[idx]"
                  placeholder="https://drive.google.com/..."
                  class="w-full"
                  size="small"
                />
                <Button
                  severity="danger"
                  text
                  size="small"
                  @click="removeReferenceField(idx)"
                >
                  <template #icon>
                    <Trash2 class="w-4 h-4" />
                  </template>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <Button label="Batal" severity="secondary" outlined size="small" @click="showCreateModal = false" />
          <Button label="Kirim Request" size="small" :loading="submitting" @click="submitRequest">
            <template #icon>
              <Send class="w-4 h-4 mr-1.5" />
            </template>
          </Button>
        </div>
      </template>
    </Dialog>

    <!-- Detail Modal -->
    <Dialog
      v-model:visible="showDetailModal"
      modal
      :style="{ width: '640px', maxWidth: '95vw' }"
    >
      <template #header>
        <span class="font-semibold text-base text-slate-800 pr-6 leading-snug break-words">
          {{ selectedRequest?.title || 'Detail Request Billboard' }}
        </span>
      </template>
      <div v-if="selectedRequest" class="space-y-4 text-sm">
        <div class="flex flex-wrap items-center gap-2">
          <Tag :value="getStatusLabel(selectedRequest.status)" :severity="getStatusSeverity(selectedRequest.status)" />
          <Tag :value="selectedRequest.format || 'Billboard'" severity="secondary" />
          <Tag :value="`Due: ${formatDate(selectedRequest.deadline_at)}`" severity="warn" />
        </div>

        <div class="grid grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span class="text-slate-500 block">PIC (From)</span>
            <span class="font-semibold text-slate-800">{{ selectedRequest.creator?.name || '-' }}</span>
          </div>
          <div>
            <span class="text-slate-500 block">Owner / Assigned PIC</span>
            <span class="font-semibold text-slate-800">{{ selectedRequest.assignee?.name || 'Belum di-assign' }}</span>
          </div>
        </div>

        <div>
          <h4 class="font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
            <FileText class="w-4 h-4" />
            Brief
          </h4>
          <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 whitespace-pre-wrap text-slate-700 text-xs leading-relaxed">
            {{ selectedRequest.brief }}
          </div>
        </div>

        <div v-if="selectedRequest.references?.length">
          <h4 class="font-semibold text-slate-700 mb-1">References</h4>
          <ul class="space-y-1">
            <li v-for="refItem in selectedRequest.references" :key="refItem.id">
              <a
                :href="refItem.url"
                target="_blank"
                rel="noopener"
                class="text-xs text-blue-600 hover:underline break-all"
              >
                {{ refItem.url }}
              </a>
            </li>
          </ul>
        </div>

        <div v-if="selectedRequest.result_link" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
          <h4 class="font-semibold text-emerald-800 text-xs mb-1">Hasil / File Produksi</h4>
          <a
            :href="selectedRequest.result_link"
            target="_blank"
            rel="noopener"
            class="text-xs text-emerald-700 font-medium hover:underline break-all"
          >
            {{ selectedRequest.result_link }}
          </a>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-between w-full">
          <Button
            label="Kelola di Request Lintas Divisi"
            severity="secondary"
            outlined
            size="small"
            @click="goToSocmedRequests"
          >
            <template #icon>
              <ExternalLink class="w-4 h-4 mr-1.5" />
            </template>
          </Button>
          <Button label="Tutup" size="small" @click="showDetailModal = false" />
        </div>
      </template>
    </Dialog>
  </div>
</template>
