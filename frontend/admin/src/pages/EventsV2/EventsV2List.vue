<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { Plus, Search, QrCode, AlertTriangle, Eye, FileSpreadsheet, Pencil, Trash2 } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/authStore'
import { eventsV2Api } from '../../services/eventsV2Api'
import {
  EVENT_STATUS_FLOW,
  formatRupiahCompact,
  sumBudgetProposed,
  type EventStatusV2,
  type EventV2,
} from '../../data/eventsV2Mock'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpEmptyState from '../../components/corporate/CorpEmptyState.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'
import EventV2CreateModal from './components/EventV2CreateModal.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'

const authStore = useAuthStore()

const apiEvents = ref<EventV2[]>([])
const loading = ref(false)

function mapApiToEventV2(item: any): EventV2 {
  return {
    id: String(item.id),
    code: item.event_code || item.code || `EVT-${item.id}`,
    name: item.name || '-',
    eventType: item.event_type || 'Joint Event',
    format: item.event_format || 'Offline',
    area: item.area || '-',
    staffSlot: item.staff_slot || '-',
    branchName: item.branch?.name || '-',
    branchCode: item.branch?.code || '-',
    effectiveKpiTier: (['A', 'B', 'C'].includes(item.effective_kpi_tier) ? item.effective_kpi_tier : 'B'),
    date: item.event_date ? String(item.event_date).slice(0, 10) : '-',
    status: ((() => {
      const v2Statuses = ['Draft', 'Submitted', 'Review', 'Approved', 'Revision Required', 'Rejected', 'Preparation', 'Ready', 'In Progress', 'Completed', 'Evaluation', 'Closed', 'Cancelled']
      if (item.director_decision && v2Statuses.includes(item.director_decision)) return item.director_decision
      const s = String(item.verification_status || item.status || '').toLowerCase()
      if (s === 'approved' || s === 'terverifikasi') return 'Approved'
      if (s === 'rejected' || s === 'cancelled' || s === 'ditolak') return 'Cancelled'
      if (s === 'completed' || s === 'selesai') return 'Completed'
      if (s === 'review') return 'Review'
      if (s === 'preparation') return 'Preparation'
      if (s === 'ready') return 'Ready'
      if (s === 'in progress') return 'In Progress'
      if (s === 'evaluation') return 'Evaluation'
      if (s === 'closed') return 'Closed'
      return 'Submitted'
    })() as EventStatusV2),
    picName: item.pic_name || '-',
    isBranchOverlap: Boolean(item.is_branch_overlap),
    budgets: Array.isArray(item.budgets) && item.budgets.length > 0
      ? item.budgets
      : Number(item.proposal_cost || 0) > 0
        ? [{ category: 'venue', label: 'Pengajuan Anggaran', proposed: Number(item.proposal_cost), approved: Number(item.team_budget || 0), actual: 0 }]
        : [],
    checklist: item.checklist || [],
    execution: item.execution || {
      invitationsSent: 0,
      confirmedParticipants: 0,
      actualParticipants: 0,
      newParticipants: 0,
      existingCustomers: 0,
      dayHOrders: 0,
      totalLeads: 0,
      contactedLeads: 0,
      qualifiedLeads: 0,
      hotLeads: 0,
      wonOrders30d: 0,
      revenue30d: 0,
      summary: '',
      obstacles: '',
      recommendations: '',
      photosCount: 0,
    },
    products: item.products || (item.theme_product ? [item.theme_product] : []),
    location: item.location || '-',
    goal: item.goal || '-',
    auditTrail: item.auditTrail || [],
    survey: item.survey || { enabled: true, surveyUrl: item.survey_url || '', minRequired: 10, responses: [] },
  } as unknown as EventV2
}

async function loadEvents() {
  loading.value = true
  try {
    const res = await eventsV2Api.getEvents({ per_page: 200 })
    const raw: any[] = res?.data?.data ?? res?.data ?? res ?? []
    apiEvents.value = Array.isArray(raw) ? raw.map(mapApiToEventV2) : []
  } catch (e) {
    console.error('Failed to load events-v2:', e)
  } finally {
    loading.value = false
  }
}

onMounted(loadEvents)

const search = ref('')
const selectedStatus = ref<'' | EventStatusV2>('')
const selectedArea = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

watch([search, selectedStatus, selectedArea, pageSize], () => {
  currentPage.value = 1
})
const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)
const showCreateModal = ref(false)

const canCreate = computed(() =>
  authStore.hasPermission('events.create') ||
  authStore.hasPermission('events.manage') ||
  authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing'])
)

const filteredEvents = computed(() => {
  const q = search.value.trim().toLowerCase()
  return apiEvents.value.filter((e) => {
    if (selectedStatus.value && e.status !== selectedStatus.value) return false
    if (selectedArea.value && e.area !== selectedArea.value) return false
    if (q) {
      return (
        e.code.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.branchName.toLowerCase().includes(q) ||
        e.picName.toLowerCase().includes(q)
      )
    }
    return true
  })
})

const paginatedEvents = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredEvents.value.slice(start, start + pageSize.value)
})

function openDetail(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}

const showEditModal = ref(false)
const editSubmitting = ref(false)
const editForm = ref({
  id: 0,
  title: '',
  event_date: '',
  location: '',
  budget_proposed: 0,
})

function openEdit(evt: EventV2) {
  editForm.value = {
    id: evt.id,
    title: evt.name || '',
    event_date: evt.date || '',
    location: evt.location || '',
    budget_proposed: sumBudgetProposed(evt.budgets) || 0,
  }
  showEditModal.value = true
}

async function submitEdit() {
  if (editSubmitting.value) return
  if (!editForm.value.title.trim()) return
  editSubmitting.value = true
  try {
    const fd = new FormData()
    fd.append('title', editForm.value.title.trim())
    if (editForm.value.event_date) fd.append('event_date', editForm.value.event_date)
    if (editForm.value.location) fd.append('location', editForm.value.location)
    fd.append('budget_proposed', String(editForm.value.budget_proposed || 0))
    await eventsV2Api.updateEvent(editForm.value.id, fd)
    showEditModal.value = false
    await loadEvents()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal memperbarui event.')
  } finally {
    editSubmitting.value = false
  }
}

const deleteTarget = ref<EventV2 | null>(null)
const deleteSubmitting = ref(false)

function handleDelete(evt: EventV2) {
  deleteTarget.value = evt
}

function cancelDelete() {
  if (deleteSubmitting.value) return
  deleteTarget.value = null
}

async function confirmDelete() {
  const evt = deleteTarget.value
  if (!evt || deleteSubmitting.value) return
  deleteSubmitting.value = true
  try {
    await eventsV2Api.deleteEvent(evt.id)
    deleteTarget.value = null
    await loadEvents()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus event.')
  } finally {
    deleteSubmitting.value = false
  }
}

function exportCsvPreview() {
  const rows = [
    ['Kode', 'Nama Event', 'Jenis', 'Format', 'Area', 'Staff', 'Cabang', 'Tier KPI', 'Tanggal', 'Status', 'Diajukan', 'QR Survey'],
    ...filteredEvents.value.map((e) => [
      e.code,
      e.name,
      e.eventType,
      e.format,
      e.area,
      e.staffSlot,
      e.branchName,
      e.effectiveKpiTier,
      e.date,
      e.status,
      sumBudgetProposed(e.budgets),
      e.survey.responses.length,
    ]),
  ]
  const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `event_management_brd_${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing"
      title="Event Management"
      description=""
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Event Management' },
      ]"
    >
      <template #actions>
        <button @click="exportCsvPreview" class="corp-btn-secondary">
          <FileSpreadsheet class="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
        <button v-if="canCreate" @click="showCreateModal = true" class="corp-btn-primary">
          <Plus class="w-3.5 h-3.5" />
          <span>Ajukan Event</span>
        </button>
      </template>

      <template #filters>
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative flex-1 min-w-[220px]">
            <Search class="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-2.5" />
            <input v-model="search" type="text" placeholder="Cari kode, event, cabang, PIC..." class="corp-input pl-8 text-slate-800 dark:text-slate-100" />
          </div>
          <select v-model="selectedStatus" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Semua ({{ apiEvents.length }})</option>
            <option
              v-for="st in EVENT_STATUS_FLOW.filter(s => apiEvents.some(e => e.status === s))"
              :key="st"
              :value="st"
            >
              {{ st }} ({{ apiEvents.filter(e => e.status === st).length }})
            </option>
          </select>
          <select v-model="selectedArea" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Semua Area</option>
            <option value="Indonesia Barat">Indonesia Barat</option>
            <option value="Indonesia Timur">Indonesia Timur</option>
          </select>
        </div>
      </template>
    </CorpPageHeader>

    <div class="corp-surface overflow-hidden">
      <CorpEmptyState
        v-if="filteredEvents.length === 0"
        title="Tidak ada event"
        description="Ubah kata kunci atau filter."
      />

      <div v-else class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-3">Event</th>
              <th class="px-4 py-3">Cabang</th>
              <th class="px-4 py-3">Format</th>
              <th class="px-4 py-3 text-right">Budget</th>
              <th class="px-4 py-3">Checklist</th>
              <th class="px-4 py-3">QR Survey</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr
              v-for="evt in paginatedEvents"
              :key="evt.id"
              @click="openDetail(evt)"
              class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <td class="px-4 py-3">
                <span class="font-mono text-xs text-[#64748B] block">{{ evt.code }} · {{ evt.date }}</span>
                <span class="font-semibold text-[#263445] dark:text-white">{{ evt.name }}</span>
                <span v-if="(evt as any).isBranchOverlap" class="inline-flex items-center gap-1 ml-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300">
                  <AlertTriangle class="w-3 h-3" /> Bentrok
                </span>
              </td>
              <td class="px-4 py-3">
                <span class="font-semibold block">{{ evt.branchName }} (Tier {{ evt.branchTier }})</span>
                <span class="text-xs text-[#64748B]">{{ evt.staffSlot }} · {{ evt.cluster }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-medium block">{{ evt.format }}</span>
                <span class="text-xs text-[#64748B]">{{ evt.eventType }}</span>
              </td>
              <td class="px-4 py-3 text-right font-semibold tabular-nums">
                {{ formatRupiahCompact(sumBudgetProposed(evt.budgets)) }}
              </td>
              <td class="px-4 py-3 tabular-nums">
                <span v-if="!evt.checklist || evt.checklist.length === 0" class="text-[#64748B]">-</span>
                <span v-else class="font-medium">{{ evt.checklist.filter(c => c.status === 'Completed').length }}/{{ evt.checklist.length }}</span>
              </td>
              <td class="px-4 py-3 tabular-nums">
                <span class="inline-flex items-center gap-1 text-[#203B5B] dark:text-slate-200 font-medium">
                  <QrCode class="w-3.5 h-3.5 text-[#64748B]" /> {{ evt.survey?.responses?.length || 0 }}
                </span>
              </td>
              <td class="px-4 py-3"><EventV2StatusBadge :status="evt.status" /></td>
              <td class="px-4 py-3 text-center">
                <div class="inline-flex items-center gap-1">
                  <button @click.stop="openDetail(evt)" class="corp-btn-secondary py-1 px-2 text-xs" title="Detail">
                    <Eye class="w-3 h-3" /> Detail
                  </button>
                  <button @click.stop="openEdit(evt)" class="corp-btn-secondary py-1 px-2 text-xs text-blue-600 hover:bg-blue-50" title="Edit">
                    <Pencil class="w-3 h-3" />
                  </button>
                  <button @click.stop="handleDelete(evt)" class="corp-btn-secondary py-1 px-2 text-xs text-red-600 hover:bg-red-50" title="Hapus">
                    <Trash2 class="w-3 h-3" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-if="filteredEvents.length > 0"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="filteredEvents.length"
      />
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
    <EventV2CreateModal
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="(id) => { loadEvents().then(() => { const found = apiEvents.find(e => String(e.id) === String(id)); if (found) openDetail(found) }) }"
    />

    <!-- Edit Event Modal -->
    <div v-if="showEditModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div class="bg-white rounded-xl shadow-xl w-full max-w-md p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-800">Edit Event</h3>
          <button @click="showEditModal = false" class="text-xs text-slate-400 hover:text-slate-600">Tutup</button>
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Nama Event</label>
            <input v-model="editForm.title" type="text" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Tanggal Event</label>
            <input v-model="editForm.event_date" type="date" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Lokasi</label>
            <input v-model="editForm.location" type="text" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Budget Proposed (Rp)</label>
            <input v-model.number="editForm.budget_proposed" type="number" min="0" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="showEditModal = false" class="corp-btn-secondary py-1.5 px-3 text-xs">Batal</button>
          <button @click="submitEdit" :disabled="editSubmitting" class="corp-btn-primary py-1.5 px-3 text-xs">
            {{ editSubmitting ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </div>
    </div>

    <ConfirmDeleteModal
      :is-open="!!deleteTarget"
      title="Hapus Event"
      message="Apakah Anda yakin ingin menghapus event ini? Data yang sudah dihapus tidak dapat dikembalikan."
      :item-name="deleteTarget ? `${deleteTarget.code} — ${deleteTarget.name}` : ''"
      :confirm-label="deleteSubmitting ? 'Menghapus...' : 'Hapus Event'"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
