<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  Search, Eye, ExternalLink, Play, CheckCircle2, AlertCircle, X, MessageSquarePlus, Link2, Pencil, Trash2, ChevronDown, ChevronRight
} from 'lucide-vue-next'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import { hrRequestApi } from '../../services/hrRequestApi'
import { purchaseRequestApi } from '../../services/purchaseRequestApi'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'

interface QueueRow {
  key: string
  id: number
  code: string
  source: 'hr_request' | 'purchase_request' | 'content_request'
  source_label: string
  type: string
  type_label: string
  division: string
  requester: string | null
  assignee: string | null
  assigned_to: number | null
  created_at: string
  deadline_at: string | null
  description: string
  brief?: string | null
  status: 'pending' | 'in_progress' | 'revision' | 'completed' | 'rejected'
  raw_status: string
  result_link: string | null
}

const route = useRoute()
const authStore = useAuthStore()
const rows = ref<QueueRow[]>([])
const expandedGroups = ref<Record<string, boolean>>({})

interface QueueGroup {
  key: string
  isGroup: boolean
  eventName?: string
  items: QueueRow[]
}

function extractEventName(row: QueueRow): string | null {
  if (row.source !== 'content_request') return null
  if (row.source_label !== 'Event' && row.division !== 'Event' && !row.description?.startsWith('[Event]')) return null
  const match = row.description?.match(/^(?:\[Event\]\s*)?(.+?)\s*-\s*(.+)$/)
  if (match) return match[1].trim()
  return row.description?.replace(/^\[Event\]\s*/, '').trim() || 'Event'
}

const groupedRows = computed<QueueGroup[]>(() => {
  const result: QueueGroup[] = []
  const eventGroups = new Map<string, QueueGroup>()

  for (const r of rows.value) {
    const eventName = extractEventName(r)
    if (eventName) {
      const groupKey = `event:${eventName}`
      let group = eventGroups.get(groupKey)
      if (!group) {
        group = { key: groupKey, isGroup: false, eventName, items: [] }
        eventGroups.set(groupKey, group)
        result.push(group)
      }
      group.items.push(r)
      group.isGroup = group.items.length > 1
    } else {
      result.push({ key: r.key, isGroup: false, items: [r] })
    }
  }

  return result
})

function toggleGroup(key: string) {
  expandedGroups.value[key] = !expandedGroups.value[key]
}

function parseBriefNeeds(brief?: string | null): string[] {
  if (!brief) return []
  const idx = brief.indexOf('Daftar Kebutuhan:')
  if (idx === -1) return []
  const after = brief.slice(idx + 'Daftar Kebutuhan:'.length).trim()
  if (!after) return []
  return after
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*\d.)\s]+/, '').trim())
    .filter(Boolean)
}
const summary = ref<Record<string, number>>({})
const loading = ref(false)
const pagination = reactive({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
const filters = reactive({ source: 'all', status: 'all', search: '', assigned_to_me: false })
const feedback = ref<{ type: 'success' | 'error'; text: string } | null>(null)

// Detail modal
const modalOpen = ref(false)
const activeRow = ref<QueueRow | null>(null)
const detail = ref<any>(null)
const actionStatus = ref('in_progress')
const actionNote = ref('')
const actionResultLink = ref('')
const saving = ref(false)

// Edit modal
const editModalOpen = ref(false)
const editRow = ref<QueueRow | null>(null)
const editForm = reactive({
  title_or_position: '',
  brief_or_qualifications: '',
  deadline_at: '',
  priority: 'normal',
  notes: '',
})

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  revision: 'Revision',
  completed: 'Completed',
  rejected: 'Rejected',
}

const CONTENT_REVERSE_MAP: Record<string, string> = {
  pending: 'request_baru',
  in_progress: 'proses',
  revision: 'revisi',
  completed: 'selesai',
  rejected: 'dibatalkan',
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

async function fetchQueue(page = 1) {
  loading.value = true
  try {
    const res = await hrRequestApi.getProductionQueue({
      page,
      per_page: pagination.per_page,
      source: filters.source,
      status: filters.status,
      search: filters.search || undefined,
      assigned_to_me: filters.assigned_to_me ? 1 : 0,
    })
    rows.value = res.data?.data || []
    summary.value = res.summary || {}
    pagination.current_page = res.data?.current_page || 1
    pagination.last_page = res.data?.last_page || 1
    pagination.total = res.data?.total || 0
  } finally {
    loading.value = false
  }
}

async function openDetail(row: QueueRow) {
  activeRow.value = row
  actionStatus.value = row.status
  actionNote.value = ''
  actionResultLink.value = row.result_link || ''
  modalOpen.value = true
  detail.value = row.source === 'hr_request'
    ? await hrRequestApi.getRequest(row.id)
    : row.source === 'purchase_request'
      ? await purchaseRequestApi.getRequest(row.id)
      : await socmedApi.getRequest(row.id)
}

async function takeJob() {
  if (!activeRow.value) return
  saving.value = true
  try {
    if (activeRow.value.source === 'hr_request') {
      await hrRequestApi.takeRequest(activeRow.value.id)
    } else if (activeRow.value.source === 'purchase_request') {
      await purchaseRequestApi.takeRequest(activeRow.value.id)
    } else {
      const fresh = await socmedApi.getRequest(activeRow.value.id)
      if (fresh?.assigned_to) {
        feedback.value = { type: 'error', text: 'Pekerjaan ini sudah diambil PIC lain dan tidak dapat diambil ulang.' }
        await fetchQueue(pagination.current_page)
        return
      }
      await socmedApi.updateRequest(activeRow.value.id, { assigned_to: authStore.user?.id ?? null })
      if (activeRow.value.status === 'pending') {
        await socmedApi.updateRequestStatus(activeRow.value.id, 'proses', 'Diambil oleh tim produksi')
      }
    }
    feedback.value = { type: 'success', text: `Pekerjaan ${activeRow.value.code} berhasil diambil.` }
    await fetchQueue(pagination.current_page)
    await openDetail({ ...activeRow.value, status: 'in_progress' })
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal mengambil pekerjaan.' }
  } finally {
    saving.value = false
  }
}

async function openEdit(row: QueueRow) {
  editRow.value = row
  const d = row.source === 'hr_request'
    ? await hrRequestApi.getRequest(row.id)
    : row.source === 'purchase_request'
      ? await purchaseRequestApi.getRequest(row.id)
      : await socmedApi.getRequest(row.id)
  if (row.source === 'hr_request') {
    editForm.title_or_position = d.position_title || ''
    editForm.brief_or_qualifications = d.qualifications || ''
    editForm.deadline_at = d.deadline_at || ''
    editForm.priority = d.priority || 'normal'
    editForm.notes = d.notes || ''
  } else if (row.source === 'purchase_request') {
    editForm.title_or_position = d.title || ''
    editForm.brief_or_qualifications = d.description || ''
    editForm.deadline_at = d.deadline_at || ''
    editForm.priority = d.priority || 'normal'
    editForm.notes = d.reference_link || ''
  } else {
    editForm.title_or_position = d.title || ''
    editForm.brief_or_qualifications = d.brief || ''
    editForm.deadline_at = d.deadline_at ? String(d.deadline_at).slice(0, 10) : ''
    editForm.priority = d.priority || 'normal'
    editForm.notes = d.objective || ''
  }
  editModalOpen.value = true
}

async function submitEdit() {
  if (!editRow.value) return
  saving.value = true
  try {
    if (editRow.value.source === 'hr_request') {
      const payload: Record<string, any> = {
        deadline_at: editForm.deadline_at || null,
        priority: editForm.priority,
        notes: editForm.notes,
      }
      if (editRow.value.type === 'design_loker') {
        payload.position_title = editForm.title_or_position
        payload.qualifications = editForm.brief_or_qualifications
      }
      await hrRequestApi.updateRequest(editRow.value.id, payload)
    } else if (editRow.value.source === 'purchase_request') {
      await purchaseRequestApi.updateRequest(editRow.value.id, {
        title: editForm.title_or_position,
        description: editForm.brief_or_qualifications,
        deadline_at: editForm.deadline_at || null,
        priority: editForm.priority,
        reference_link: editForm.notes || null,
      })
    } else {
      await socmedApi.updateRequest(editRow.value.id, {
        title: editForm.title_or_position,
        brief: editForm.brief_or_qualifications,
        deadline_at: editForm.deadline_at || undefined,
        priority: editForm.priority,
        objective: editForm.notes,
      })
    }
    feedback.value = { type: 'success', text: `Request ${editRow.value.code} berhasil diperbarui.` }
    editModalOpen.value = false
    await fetchQueue(pagination.current_page)
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal memperbarui request.' }
  } finally {
    saving.value = false
  }
}

async function deleteRow(row: QueueRow) {
  if (!window.confirm(`Hapus request ${row.code} (${row.description})? Tindakan ini tidak dapat dibatalkan.`)) return
  try {
    if (row.source === 'hr_request') {
      await hrRequestApi.deleteRequest(row.id)
    } else if (row.source === 'purchase_request') {
      await purchaseRequestApi.deleteRequest(row.id)
    } else {
      await socmedApi.deleteRequest(row.id)
    }
    feedback.value = { type: 'success', text: `Request ${row.code} berhasil dihapus.` }
    await fetchQueue(pagination.current_page)
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal menghapus request.' }
  }
}

async function submitStatusUpdate() {
  if (!activeRow.value) return
  saving.value = true
  try {
    if (activeRow.value.source === 'hr_request') {
      await hrRequestApi.updateStatus(activeRow.value.id, actionStatus.value, actionNote.value, actionResultLink.value)
    } else if (activeRow.value.source === 'purchase_request') {
      await purchaseRequestApi.updateStatus(activeRow.value.id, actionStatus.value, actionNote.value, actionResultLink.value)
    } else {
      if (actionResultLink.value && actionResultLink.value !== activeRow.value.result_link) {
        const fd = new FormData()
        fd.append('result_link', actionResultLink.value)
        await socmedApi.uploadResult(activeRow.value.id, fd)
      }
      const mapped = CONTENT_REVERSE_MAP[actionStatus.value] || 'proses'
      await socmedApi.updateRequestStatus(activeRow.value.id, mapped, actionNote.value || undefined)
    }
    feedback.value = { type: 'success', text: `Status ${activeRow.value.code} diperbarui menjadi ${STATUS_LABELS[actionStatus.value]}.` }
    modalOpen.value = false
    await fetchQueue(pagination.current_page)
  } catch (err: any) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Gagal memperbarui status.' }
  } finally {
    saving.value = false
  }
}



async function addNoteOnly() {
  if (!activeRow.value || !actionNote.value.trim()) return
  saving.value = true
  try {
    if (activeRow.value.source === 'hr_request') {
      await hrRequestApi.addNote(activeRow.value.id, actionNote.value.trim())
      detail.value = await hrRequestApi.getRequest(activeRow.value.id)
      actionNote.value = ''
    } else if (activeRow.value.source === 'purchase_request') {
      await purchaseRequestApi.addNote(activeRow.value.id, actionNote.value.trim())
      detail.value = await purchaseRequestApi.getRequest(activeRow.value.id)
      actionNote.value = ''
    }
  } finally {
    saving.value = false
  }
}



watch(() => route.query.source, (s) => {
  filters.source = typeof s === 'string' && s ? s : 'all'
  fetchQueue(1)
})

function parseEventBriefMeta(brief?: string) {
  if (!brief) return { tipe: '', cetak: '', size: '', picFrom: '', ownerTo: '' }
  const get = (k: string) => {
    const m = brief.match(new RegExp(`\\[${k}\\]:\\s*(.+)`, 'i'))
    return m && m[1] ? m[1].trim() : ''
  }
  return {
    tipe: get('Tipe Project'),
    cetak: get('Kebutuhan Cetak'),
    size: get('Size'),
    picFrom: get('PIC \\(From\\)'),
    ownerTo: get('Owner \\(To\\)'),
  }
}

function stripEventBriefMeta(brief?: string) {
  if (!brief) return ''
  return brief
    .split('\n')
    .filter((line) => !/^\[(Tipe Project|Kebutuhan Cetak|Size|PIC \(From\)|Owner \(To\))\]:/i.test(line.trim()))
    .join('\n')
    .trim()
}

const productionTeam = ref<Array<{ id: number; name: string }>>([])

async function loadProductionTeam() {
  try {
    const list = await socmedApi.getProductionTeam()
    productionTeam.value = Array.isArray(list) ? list : []
  } catch {
    productionTeam.value = []
  }
}

async function assignPic(row: any, picIdStr: string) {
  const picId = picIdStr ? Number(picIdStr) : null
  try {
    await socmedApi.assignRequestPic(row.id, picId)
    const found = productionTeam.value.find((p) => p.id === picId)
    row.assignee = found ? found.name : null
    row.assigned_to = picId
    feedback.value = { type: 'success', text: found ? `PIC ${row.code} diubah ke ${found.name}.` : `PIC ${row.code} dikosongkan.` }
  } catch (err: any) {
    feedback.value = { type: 'error', text: err?.response?.data?.message || 'Gagal mengubah PIC.' }
  }
}

onMounted(() => {
  void loadProductionTeam()
  if (typeof route.query.source === 'string' && route.query.source) {
    filters.source = route.query.source
  }
  fetchQueue(1)
})
</script>

<template>
  <div class="space-y-5">
    <CorpPageHeader
      title="Dashboard Antrean Tim Produksi"
      subtitle="Integrasi pekerjaan dari HR Request (Loker & ID Card) dan Request Konten (Divisi Lain)"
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

    <!-- KPI Ringkasan Status -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <button
        v-for="(label, key) in STATUS_LABELS"
        :key="key"
        @click="filters.status = filters.status === key ? 'all' : key; fetchQueue(1)"
        :class="[
          'p-3.5 rounded-xl border text-left transition-all',
          filters.status === key
            ? 'border-[#C8102E] bg-red-50/50 dark:bg-red-950/20'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
        ]"
      >
        <div class="text-[11px] font-semibold text-slate-500">{{ label }}</div>
        <div class="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{{ summary[key] ?? 0 }}</div>
      </button>
    </div>

    <!-- Filter & Tabel Antrean -->
    <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <select v-if="!authStore.isPurchase && !authStore.isHR" v-model="filters.source" @change="fetchQueue(1)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold">
            <option value="all">Semua Sumber</option>
            <option value="hr_request">HR Request</option>
            <option value="purchase_request">Purchase Request</option>
          </select>
          <select v-model="filters.status" @change="fetchQueue(1)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold">
            <option value="all">Semua Status</option>
            <option v-for="(label, key) in STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
          <label class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
            <input type="checkbox" v-model="filters.assigned_to_me" @change="fetchQueue(1)" />
            <span>Tugas Saya</span>
          </label>
        </div>

        <div class="flex items-center gap-2">
          <div class="relative">
            <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              v-model="filters.search"
              @keyup.enter="fetchQueue(1)"
              type="text"
              placeholder="Cari ID, pengaju, deskripsi..."
              class="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
          </div>
          <button @click="fetchQueue(1)" class="px-3 py-1.5 rounded-lg bg-[#C8102E] text-white font-semibold">Cari</button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
            <tr>
              <th class="px-4 py-3">ID Request</th>
              <th class="px-4 py-3">Sumber</th>
              <th class="px-4 py-3">Divisi</th>
              <th class="px-4 py-3">Nama Pengaju</th>
              <th class="px-4 py-3">Tanggal</th>
              <th class="px-4 py-3">Deskripsi / Kebutuhan</th>
              <th class="px-4 py-3">PIC</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Link Hasil</th>
              <th class="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-if="loading">
              <td colspan="10" class="px-4 py-8 text-center text-slate-400">Memuat antrean produksi...</td>
            </tr>
            <tr v-else-if="rows.length === 0">
              <td colspan="10" class="px-4 py-8 text-center text-slate-400">Tidak ada pekerjaan pada filter ini.</td>
            </tr>
            <template v-else v-for="group in groupedRows" :key="group.key">
              <!-- Parent Group Row (Event dengan > 1 request) -->
              <tr
                v-if="group.isGroup"
                @click="toggleGroup(group.key)"
                class="cursor-pointer bg-slate-50/60 dark:bg-slate-800/30 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 font-medium"
              >
                <td class="px-4 py-3 font-mono font-semibold">
                  <div class="inline-flex items-center gap-1.5">
                    <ChevronDown v-if="expandedGroups[group.key]" class="w-4 h-4 text-slate-500 shrink-0" />
                    <ChevronRight v-else class="w-4 h-4 text-slate-500 shrink-0" />
                    <span>{{ group.items.length }} Request</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300">
                    Event
                  </span>
                </td>
                <td class="px-4 py-3 text-slate-600 dark:text-slate-300">{{ group.items[0]?.division }}</td>
                <td class="px-4 py-3">{{ group.items[0]?.requester || '-' }}</td>
                <td class="px-4 py-3 text-slate-500">{{ new Date(group.items[0]?.created_at).toLocaleDateString('id-ID') }}</td>
                <td class="px-4 py-3 max-w-xs truncate font-semibold text-slate-800 dark:text-slate-100" :title="group.eventName">
                  [Event] {{ group.eventName }}
                </td>
                <td class="px-4 py-3 text-slate-400">-</td>
                <td class="px-4 py-3">
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                    {{ group.items.filter((i) => i.status === 'completed').length }}/{{ group.items.length }} Selesai
                  </span>
                </td>
                <td class="px-4 py-3 text-slate-400">-</td>
                <td class="px-4 py-3 text-right">
                  <button
                    type="button"
                    @click.stop="toggleGroup(group.key)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {{ expandedGroups[group.key] ? 'Tutup' : 'Lihat Detail' }}
                  </button>
                </td>
              </tr>

              <!-- Child Rows (jika group dibuka) atau Single Row -->
              <template v-if="!group.isGroup || expandedGroups[group.key]">
                <template v-for="r in group.items" :key="r.key">
                <tr
                  :class="[
                    'hover:bg-slate-50/70 dark:hover:bg-slate-800/40',
                    group.isGroup ? 'bg-slate-50/30 dark:bg-slate-900/40' : ''
                  ]"
                >
                  <td :class="['px-4 py-3 font-mono font-semibold', group.isGroup ? 'pl-9' : '']">
                    <div class="inline-flex items-center gap-1.5">
                      <button
                        v-if="!group.isGroup && parseBriefNeeds(r.brief).length > 1"
                        type="button"
                        @click.stop="toggleGroup(r.key)"
                        class="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                        title="Lihat daftar kebutuhan"
                      >
                        <ChevronDown v-if="expandedGroups[r.key]" class="w-4 h-4" />
                        <ChevronRight v-else class="w-4 h-4" />
                      </button>
                      <span v-if="group.isGroup" class="text-slate-400 mr-1">↳</span>
                      <span>{{ r.code }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <span :class="['px-2 py-0.5 rounded-md text-[11px] font-semibold', r.source === 'hr_request' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300']">
                      {{ r.source_label }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-slate-600 dark:text-slate-300">{{ r.division }}</td>
                  <td class="px-4 py-3">{{ r.requester || '-' }}</td>
                  <td class="px-4 py-3 text-slate-500">{{ new Date(r.created_at).toLocaleDateString('id-ID') }}</td>
                  <td class="px-4 py-3 max-w-xs truncate" :title="r.description">{{ r.description }}</td>
                  <td class="px-4 py-3">
                    <select
                      :value="r.assigned_to ?? (productionTeam.find((p) => p.name === r.assignee)?.id || '')"
                      @change="assignPic(r, ($event.target as HTMLSelectElement).value)"
                      class="px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                    >
                      <option value="">-- Pilih PIC --</option>
                      <option v-for="pic in productionTeam" :key="pic.id" :value="pic.id">
                        {{ pic.name }}
                      </option>
                    </select>
                  </td>
                  <td class="px-4 py-3">
                    <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold', statusBadge(r.status)]">
                      {{ STATUS_LABELS[r.status] || r.status }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <a v-if="r.result_link" :href="r.result_link" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-[#C8102E] font-semibold hover:underline">
                      Hasil <ExternalLink class="w-3 h-3" />
                    </a>
                    <span v-else class="text-slate-400">-</span>
                  </td>
                  <td class="px-4 py-3 text-right">
                    <div class="inline-flex items-center gap-1">
                      <button @click="openDetail(r)" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold">
                        <Eye class="w-3.5 h-3.5" /> Kelola
                      </button>
                      <button @click="openEdit(r)" title="Edit" class="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">
                        <Pencil class="w-3.5 h-3.5" />
                      </button>
                      <button @click="deleteRow(r)" title="Hapus" class="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600">
                        <Trash2 class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="!group.isGroup && parseBriefNeeds(r.brief).length > 1 && expandedGroups[r.key]" class="bg-slate-50/70 dark:bg-slate-800/30">
                  <td colspan="10" class="px-8 py-3">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div
                        v-for="(need, idx) in parseBriefNeeds(r.brief)"
                        :key="idx"
                        class="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      >
                        <div class="flex items-center gap-2 min-w-0">
                          <span class="w-2 h-2 rounded-full bg-slate-400 shrink-0"></span>
                          <span class="truncate text-slate-700 dark:text-slate-200 font-medium" :title="need">{{ need }}</span>
                        </div>
                        <span :class="['px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0', statusBadge(r.status)]">
                          {{ STATUS_LABELS[r.status] || r.status }}
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
                </template>
              </template>
            </template>
          </tbody>
        </table>
      </div>

      <div v-if="pagination.last_page > 1" class="p-3 border-t border-slate-100 dark:border-slate-800">
        <CorpPagination
          :current-page="pagination.current_page"
          :page-size="pagination.per_page"
          :total-items="pagination.total"
          @update:current-page="fetchQueue"
        />
      </div>
    </div>

    <!-- Modal Detail & Kelola Pekerjaan -->
    <div v-if="modalOpen && activeRow" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-xs">
        <div class="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="font-mono font-bold text-sm">{{ activeRow.code }}</span>
            <span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold">{{ activeRow.source_label }}</span>
            <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold', statusBadge(activeRow.status)]">
              {{ STATUS_LABELS[activeRow.status] }}
            </span>
          </div>
          <button @click="modalOpen = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-5 overflow-y-auto space-y-4">
          <div class="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            <div><span class="text-slate-400 block">Jenis Request</span><strong>{{ activeRow.type_label }}</strong></div>
            <div><span class="text-slate-400 block">Divisi / Pengaju</span><strong>{{ activeRow.division }} · {{ activeRow.requester }}</strong></div>
            <div><span class="text-slate-400 block">PIC Produksi</span><strong>{{ detail?.assignee?.name || activeRow.assignee || 'Belum diambil' }}</strong></div>
            <div><span class="text-slate-400 block">Deadline</span><strong>{{ activeRow.deadline_at || '-' }}</strong></div>
          </div>

          <!-- Detail spesifik sumber -->
          <div v-if="detail && activeRow.source === 'hr_request'" class="space-y-2">
            <template v-if="detail.request_type === 'design_loker'">
              <div><span class="text-slate-400">Kota/Cabang:</span> <strong>{{ detail.branch_label }}</strong></div>
              <div><span class="text-slate-400">Kontak Loker:</span> {{ detail.contact_email }} | {{ detail.contact_phone }}</div>
              <div><span class="text-slate-400">Jabatan:</span> <strong>{{ detail.position_title }}</strong></div>
              <pre class="whitespace-pre-wrap font-sans p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">{{ detail.qualifications }}</pre>
            </template>
            <template v-else>
              <div><span class="text-slate-400">Nama Lengkap:</span> <strong>{{ detail.details?.full_name }}</strong> (NIP {{ detail.details?.nip }})</div>
              <div><span class="text-slate-400">Alasan Pengajuan:</span> {{ detail.details?.reason }}</div>
              <div v-if="detail.details?.photo_path"><a :href="detail.details.photo_path" target="_blank" class="text-[#C8102E] underline">Lihat / Unduh Foto</a></div>
            </template>
          </div>
          <div v-else-if="detail && activeRow.source === 'purchase_request'" class="space-y-2 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <template v-if="detail.request_type === 'spanduk_toko'">
              <div><span class="text-slate-400">Nama Toko:</span> <strong>{{ detail.details?.nama_toko }}</strong></div>
              <div><span class="text-slate-400">Ukuran &amp; Jumlah:</span> {{ detail.details?.ukuran }} ({{ detail.details?.jumlah }} pcs)</div>
              <div><span class="text-slate-400">No. Telepon Toko:</span> {{ detail.details?.no_telepon_toko }}</div>
              <div><span class="text-slate-400">Alamat Toko:</span> {{ detail.details?.alamat_toko }}</div>
            </template>
            <template v-else-if="detail.request_type === 'kartu_nama'">
              <div><span class="text-slate-400">Nama Lengkap:</span> <strong>{{ detail.details?.nama_lengkap }}</strong></div>
              <div><span class="text-slate-400">Jabatan:</span> {{ detail.details?.jabatan }}</div>
              <div><span class="text-slate-400">Jumlah Box:</span> {{ detail.details?.jumlah_box }} box</div>
              <div><span class="text-slate-400">Email Cabang:</span> {{ detail.details?.email_cabang }}</div>
              <div><span class="text-slate-400">Nomor Telepon:</span> {{ detail.details?.nomor_telepon }}</div>
            </template>
            <template v-else-if="detail.request_type === 'karangan_bunga'">
              <div><span class="text-slate-400">Ukuran:</span> <strong>{{ detail.details?.ukuran }}</strong></div>
              <div>
                <span class="text-slate-400 block mb-1">Kalimat Karangan Bunga:</span>
                <pre class="whitespace-pre-wrap font-sans p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">{{ detail.details?.kalimat }}</pre>
              </div>
            </template>
            <template v-else>
              <div><span class="text-slate-400">Judul:</span> <strong>{{ detail.title }}</strong></div>
              <pre class="whitespace-pre-wrap font-sans p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">{{ detail.description }}</pre>
            </template>
            <div v-if="detail.reference_link"><span class="text-slate-400">Referensi:</span> <a :href="detail.reference_link" target="_blank" class="text-[#C8102E] underline">Buka Referensi</a></div>
          </div>
          <div v-else-if="detail" class="space-y-3">
            <div class="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <div>
                <span class="text-slate-400 block text-xs">Nama Project</span>
                <strong>{{ detail.title }}</strong>
              </div>
              <div>
                <span class="text-slate-400 block text-xs">Tipe Project</span>
                <strong>{{ parseEventBriefMeta(detail.brief).tipe || detail.format || '-' }}</strong>
              </div>
              <div>
                <span class="text-slate-400 block text-xs">Kebutuhan Cetak</span>
                <strong>{{ parseEventBriefMeta(detail.brief).cetak || '-' }}</strong>
              </div>
              <div>
                <span class="text-slate-400 block text-xs">Size / Ukuran</span>
                <strong>{{ parseEventBriefMeta(detail.brief).size || '-' }}</strong>
              </div>
              <div v-if="parseEventBriefMeta(detail.brief).picFrom">
                <span class="text-slate-400 block text-xs">PIC (From)</span>
                <strong>{{ parseEventBriefMeta(detail.brief).picFrom }}</strong>
              </div>
              <div v-if="parseEventBriefMeta(detail.brief).ownerTo">
                <span class="text-slate-400 block text-xs">Owner (To)</span>
                <strong>{{ parseEventBriefMeta(detail.brief).ownerTo }}</strong>
              </div>
            </div>
            <div>
              <span class="text-slate-400 block text-xs mb-1">Brief</span>
              <pre class="whitespace-pre-wrap font-sans p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">{{ stripEventBriefMeta(detail.brief) || '-' }}</pre>
            </div>
            <div v-if="detail.references?.length">
              <span class="text-slate-400 block text-xs mb-1">References</span>
              <ul class="space-y-1">
                <li v-for="refItem in detail.references" :key="refItem.id">
                  <a :href="refItem.url" target="_blank" class="text-[#C8102E] underline text-xs break-all">{{ refItem.url }}</a>
                </li>
              </ul>
            </div>
          </div>

          <!-- Aksi Produksi -->
          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3 bg-slate-50/50 dark:bg-slate-800/30">
            <div class="flex items-center justify-between">
              <strong class="text-slate-800 dark:text-white">Update Pengerjaan</strong>
              <button
                v-if="!(detail?.assigned_to || activeRow.assigned_to)"
                @click="takeJob"
                :disabled="saving"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold"
              >
                <Play class="w-3.5 h-3.5" /> Ambil / Mulai Pekerjaan
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold mb-1">Status Pengerjaan</label>
                <select v-model="actionStatus" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                  <option v-for="(label, key) in STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold mb-1 flex items-center gap-1"><Link2 class="w-3.5 h-3.5" /> Link Hasil Desain / Konten</label>
                <input v-model="actionResultLink" type="url" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              </div>
            </div>

            <div>
              <label class="block font-semibold mb-1">Catatan / Informasi Revisi</label>
              <textarea v-model="actionNote" rows="2" placeholder="Wajib diisi jika memilih Revision atau Rejected..." class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"></textarea>
            </div>

            <div class="flex justify-end gap-2">
              <button v-if="activeRow.source === 'hr_request' && actionNote.trim()" @click="addNoteOnly" :disabled="saving" class="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 font-semibold">
                <MessageSquarePlus class="w-3.5 h-3.5" /> Tambah Catatan Saja
              </button>
              <button @click="submitStatusUpdate" :disabled="saving" class="px-4 py-2 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-semibold">
                {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Edit Request -->
    <div v-if="editModalOpen && editRow" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4 text-xs">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold">Edit {{ editRow.code }} ({{ editRow.source_label }})</h3>
          <button @click="editModalOpen = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="space-y-3">
          <div v-if="editRow.source === 'content_request' || editRow.type === 'design_loker'">
            <label class="block font-semibold mb-1">{{ editRow.source === 'hr_request' ? 'Jabatan' : 'Judul Konten' }}</label>
            <input v-model="editForm.title_or_position" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
          </div>
          <div v-if="editRow.source === 'content_request' || editRow.type === 'design_loker'">
            <label class="block font-semibold mb-1">{{ editRow.source === 'hr_request' ? 'Kualifikasi' : 'Brief' }}</label>
            <textarea v-model="editForm.brief_or_qualifications" rows="4" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Deadline</label>
              <input v-model="editForm.deadline_at" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Prioritas</label>
              <select v-model="editForm.priority" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block font-semibold mb-1">{{ editRow.source === 'hr_request' ? 'Catatan' : 'Objective' }}</label>
            <textarea v-model="editForm.notes" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"></textarea>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button @click="editModalOpen = false" class="px-3.5 py-2 rounded-lg border border-slate-200 font-semibold">Batal</button>
          <button @click="submitEdit" :disabled="saving" class="px-4 py-2 rounded-lg bg-[#C8102E] text-white font-semibold">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
