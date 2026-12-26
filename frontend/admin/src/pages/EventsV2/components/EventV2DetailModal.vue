<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import QRCode from 'qrcode'
import { eventsV2Api } from '../../../services/eventsV2Api'
import { laravelClient as api } from '../../../services/http/laravelClient'
import { socmedApi } from '../../../services/socmedApi'
import { useAuthStore } from '../../../stores/authStore'
import {
  X,
  AlertTriangle,
  QrCode,
  Copy,
  Check,
  Download,
  FileText,
  Wallet,
  ListChecks,
  BarChart3,
  Clock,
  ShieldAlert,
  Lock,
  Calendar,
  MapPin,
  User,
  Package,
  ChevronDown,
  ChevronUp,
  Users,
  Target,
  CheckCircle2,
  MessageSquarePlus
} from 'lucide-vue-next'
import {
  TIER_KPI_TARGETS,
  computeKpiAchievementStatus,
  formatRupiahCompact,
  formatRupiahId,
  sumBudgetActual,
  sumBudgetApproved,
  sumBudgetProposed,
  type EventV2,
  type EventStatusV2,
} from '../../../data/eventsV2Mock'
import { useEventsV2Store } from '../../../composables/useEventsV2Store'
import EventV2StatusBadge from './EventV2StatusBadge.vue'
import CorpStatusBadge from '../../../components/corporate/CorpStatusBadge.vue'

const authStore = useAuthStore()

const props = defineProps<{
  event: EventV2 | null
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useEventsV2Store()
const activeTab = ref<'overview' | 'budget' | 'tracker' | 'evaluation' | 'qr'>('overview')
const actionNote = ref('')
const showNoteInput = ref(false)
const showHistory = ref(false)
const copied = ref(false)
const qrCanvas = ref<HTMLCanvasElement | null>(null)

const mainStages: EventStatusV2[] = [
  'Draft', 'Submitted', 'Review', 'Approved', 'Preparation', 'Ready', 'In Progress', 'Evaluation', 'Closed'
]

const currentStageIdx = computed(() => {
  if (!props.event) return 0
  if (props.event.status === 'Completed') return 7
  const idx = mainStages.indexOf(props.event.status)
  return idx >= 0 ? idx : 0
})

const isTerminalNegative = computed(() =>
  props.event ? ['Rejected', 'Cancelled', 'Revision Required'].includes(props.event.status) : false
)

const hasWorkflowActions = computed(() => {
  if (!props.event) return false
  return !['Closed', 'Rejected', 'Cancelled'].includes(props.event.status)
})

const kpiTarget = computed(() => {
  if (!props.event) return TIER_KPI_TARGETS.C
  return TIER_KPI_TARGETS[props.event.effectiveKpiTier]
})

const totalProposed = computed(() => (props.event ? sumBudgetProposed(props.event.budgets) : 0))
const totalApproved = computed(() => (props.event ? sumBudgetApproved(props.event.budgets) : 0))
const totalActual = computed(() => (props.event ? sumBudgetActual(props.event.budgets) : 0))
const budgetVariance = computed(() => totalActual.value - totalApproved.value)
const budgetUtilization = computed(() =>
  totalApproved.value > 0 ? Math.round((totalActual.value / totalApproved.value) * 100) : 0
)
const isOverbudget = computed(() => totalApproved.value > 0 && totalActual.value > totalApproved.value)

const checklistDone = computed(() => props.event?.checklist.filter((c) => c.status === 'Completed').length || 0)
const checklistTotal = computed(() => props.event?.checklist.length || 0)
const checklistPct = computed(() => (checklistTotal.value > 0 ? Math.round((checklistDone.value / checklistTotal.value) * 100) : 0))

const omzetBiayaRatio = computed(() => {
  if (!props.event) return '-'
  const cost = totalActual.value > 0 ? totalActual.value : totalApproved.value
  if (!cost || !props.event.execution.revenue30d) return '-'
  return `${(props.event.execution.revenue30d / cost).toFixed(2)}x`
})

const achievement = computed(() =>
  props.event ? computeKpiAchievementStatus(props.event) : null
)

const avgAwarenessUplift = computed(() => {
  const resps = props.event?.survey.responses || []
  if (!resps.length) return '-'
  const avg = resps.reduce((s, r) => s + (r.awarenessAfter - r.awarenessBefore), 0) / resps.length
  return `+${avg.toFixed(1)}`
})

const avgRelationship = computed(() => {
  const resps = props.event?.survey.responses || []
  if (!resps.length) return '-'
  const avg = resps.reduce((s, r) => s + r.relationshipScore, 0) / resps.length
  return `${avg.toFixed(1)}/5`
})

async function renderQr() {
  if (!props.event || activeTab.value !== 'qr') return
  await nextTick()
  if (qrCanvas.value) {
    await QRCode.toCanvas(qrCanvas.value, props.event.survey.surveyUrl, {
      width: 180,
      margin: 2,
      color: { dark: '#203B5B', light: '#ffffff' },
    })
  }
}

watch([() => props.isOpen, () => props.event?.id, activeTab], () => {
  if (props.isOpen && activeTab.value === 'qr') renderQr()
  if (!props.isOpen) {
    showNoteInput.value = false
    showHistory.value = false
  }
})

function copySurveyLink() {
  if (!props.event) return
  navigator.clipboard.writeText(props.event.survey.surveyUrl)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}

async function downloadQr() {
  if (!props.event) return
  const dataUrl = await QRCode.toDataURL(props.event.survey.surveyUrl, {
    width: 800,
    margin: 2,
    color: { dark: '#203B5B', light: '#ffffff' },
  })
  const link = document.createElement('a')
  link.download = `QR_SURVEI_${props.event.code}.png`
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const modalError = ref('')
const modalSuccess = ref('')
const savingBudget = ref(false)
async function saveApprovedBudget() {
  if (!props.event || !authStore.isSuperAdmin) return
  modalError.value = ''
  modalSuccess.value = ''
  savingBudget.value = true
  try {
    await api.patch(`/admin/events/${props.event.id}/approved-budget`, {
      team_budget: totalApproved.value,
    })
    const isApprovedStage = ['Approved', 'Preparation', 'Ready', 'In Progress', 'Completed', 'Evaluation', 'Closed'].includes(props.event.status)
    modalSuccess.value = isApprovedStage
      ? 'Budget disetujui tersimpan. Saldo Budget Nasional ikut disesuaikan.'
      : 'Budget disetujui tersimpan. Saldo nasional terpotong saat event di-Approve.'
  } catch (err: any) {
    modalError.value = err?.response?.data?.message || 'Gagal menyimpan budget disetujui.'
  } finally {
    savingBudget.value = false
  }
}

async function triggerStatus(status: EventStatusV2) {
  if (!props.event) return
  modalError.value = ''
  if ((status === 'Rejected' || status === 'Cancelled') && !actionNote.value.trim()) {
    showNoteInput.value = true
    modalError.value = `Isi alasan singkat untuk status ${status}.`
    return
  }
  const result = await store.changeStatus(Number(props.event.id), status, actionNote.value.trim())
  if (!result.ok) {
    modalError.value = result.message || 'Gagal mengubah status.'
    return
  }
  props.event.status = status
  if (result.teamBudget !== undefined && props.event.budgets.length === 1) {
    props.event.budgets[0].approved = result.teamBudget
  }
  if (status === 'Approved') {
    modalSuccess.value = 'Event disetujui. Saldo Budget Nasional sudah terpotong sesuai nominal yang disetujui.'
  }
  actionNote.value = ''
  showNoteInput.value = false
}

const newChecklistTitle = ref('')
const newChecklistCetak = ref<'Non Cetak' | 'Cetak'>('Non Cetak')
const newChecklistSize = ref('')
const isSavingChecklist = ref(false)
const checklistResultLinks = ref<Record<string, string>>({})
const checklistRequestStatuses = ref<Record<string, string>>({})

async function loadChecklistResults() {
  if (!props.event) return
  try {
    const res = await socmedApi.getRequests({ division: 'Event', per_page: 100 })
    const rows: any[] = res?.data?.data ?? res?.data ?? []
    const linkMap: Record<string, string> = {}
    const statusMap: Record<string, string> = {}
    for (const r of rows) {
      if (r.result_link) {
        if (r.id) linkMap[String(r.id)] = r.result_link
        if (r.title) linkMap[r.title] = r.result_link
      }
      if (r.status) {
        if (r.id) statusMap[String(r.id)] = r.status
        if (r.title) statusMap[r.title] = r.status
      }
    }
    checklistResultLinks.value = linkMap
    checklistRequestStatuses.value = statusMap
  } catch {
    // ignore
  }
}

function getChecklistItemStatus(item: any): string {
  if (item.status === 'Completed') return 'Completed'
  if (!props.event) return item.status
  const keyById = item.content_request_id ? String(item.content_request_id) : ''
  const expectedTitle = `${props.event.name} - ${item.activity}`
  const legacyTitle = `[Event] ${props.event.name} - ${item.activity}`
  const groupedPrefix = `${props.event.name} (`
  const dmStatus =
    (keyById && checklistRequestStatuses.value[keyById]) ||
    checklistRequestStatuses.value[expectedTitle] ||
    checklistRequestStatuses.value[legacyTitle] ||
    Object.entries(checklistRequestStatuses.value).find(([k]) => k.startsWith(groupedPrefix))?.[1]
  return dmStatus || item.status
}

function getChecklistResultLink(item: any): string {
  if (!props.event) return ''
  if (item.content_request_id && checklistResultLinks.value[String(item.content_request_id)]) {
    return checklistResultLinks.value[String(item.content_request_id)]
  }
  const expectedTitle = `${props.event.name} - ${item.activity}`
  const legacyTitle = `[Event] ${props.event.name} - ${item.activity}`
  const groupedPrefix = `${props.event.name} (`
  return (
    checklistResultLinks.value[expectedTitle] ||
    checklistResultLinks.value[legacyTitle] ||
    Object.entries(checklistResultLinks.value).find(([k]) => k.startsWith(groupedPrefix))?.[1] ||
    ''
  )
}

watch(
  () => [props.isOpen, props.event?.id],
  ([open]) => {
    if (open) void loadChecklistResults()
  },
  { immediate: true }
)
async function addChecklistItem() {
  if (!props.event || !newChecklistTitle.value.trim() || isSavingChecklist.value) return
  isSavingChecklist.value = true
  const activity = newChecklistTitle.value.trim()
  const cetak = newChecklistCetak.value
  const size = newChecklistSize.value.trim()
  const deadline = props.event.date || new Date().toISOString().slice(0, 10)
  props.event.checklist.push({
    id: `chk-${Date.now()}`,
    activity,
    pic: props.event.picName || 'PIC Event',
    deadline,
    status: 'Not Started',
  })
  newChecklistTitle.value = ''
  newChecklistCetak.value = 'Non Cetak'
  newChecklistSize.value = ''
  const today = new Date().toISOString().slice(0, 10)
  const requestDeadline = deadline >= today ? deadline : today
  try {
    await eventsV2Api.updateChecklist(props.event.id, props.event.checklist)
  } catch (err: any) {
    console.error('Gagal menyimpan checklist:', err)
    alert(err?.response?.data?.message || 'Gagal menyimpan checklist ke server.')
  } finally {
    isSavingChecklist.value = false
  }
  const briefLines = [
    `[Kebutuhan Cetak]: ${cetak}`,
    size ? `[Size]: ${size}` : null,
    `Kebutuhan event ${props.event.name} (${props.event.code}) di ${props.event.location} pada ${deadline}: ${activity}`,
  ].filter(Boolean)
  void socmedApi
    .createRequest({
      content_type: 'organik',
      source: 'request_divisi',
      title: `${props.event.name} - ${activity}`,
      division: 'Event',
      objective: props.event.goal || 'Awareness',
      platform: 'instagram',
      format: 'Feed',
      target_product: props.event.products?.[0] || '',
      priority: 'normal',
      deadline_at: requestDeadline,
      brief: briefLines.join('\n'),
      references: [],
    })
    .catch(() => {})
}

function toggleChecklist(item: any) {
  item.status = item.status === 'Completed' ? 'Pending' : 'Completed'
  if (props.event && props.event.checklist.length > 0) {
    const allDone = props.event.checklist.every((c) => c.status === 'Completed')
    if (allDone && props.event.status === 'Preparation') {
      props.event.status = 'Ready'
    } else if (!allDone && props.event.status === 'Ready') {
      props.event.status = 'Preparation'
    }
  }
  if (props.event) {
    void eventsV2Api.updateChecklist(props.event.id, props.event.checklist).catch(() => {})
  }
}
</script>

<template>
  <div v-if="isOpen && event" class="corp-modal-backdrop p-3 sm:p-5">
    <div class="corp-modal-panel w-full max-w-4xl max-h-[90vh] flex flex-col">
      <!-- Clean Header -->
      <div class="px-5 py-3.5 border-b border-[#E0E5EB] dark:border-slate-800 flex items-start justify-between gap-4 bg-[#F3F5F7] dark:bg-slate-900">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-xs font-mono font-semibold text-[#64748B]">{{ event.code }}</span>
            <EventV2StatusBadge :status="event.status" />
            <span class="text-xs px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700 font-medium text-[#203B5B] dark:text-slate-200">
              Tier {{ event.effectiveKpiTier }}
            </span>
          </div>
          <h2 class="text-base font-bold text-[#263445] dark:text-white truncate mt-1">{{ event.name }}</h2>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B] mt-1">
            <span class="inline-flex items-center gap-1"><MapPin class="w-3.5 h-3.5" /> {{ event.branchName }} · {{ event.location }}</span>
            <span class="inline-flex items-center gap-1"><Calendar class="w-3.5 h-3.5" /> {{ event.date }} ({{ event.timeRange }})</span>
            <span class="inline-flex items-center gap-1"><User class="w-3.5 h-3.5" /> {{ event.staffSlot }}</span>
          </div>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-md text-[#64748B] hover:bg-white dark:hover:bg-slate-800 cursor-pointer shrink-0">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Compact Tabs -->
      <div class="px-5 border-b border-[#E0E5EB] dark:border-slate-800 flex gap-1 overflow-x-auto bg-white dark:bg-slate-900">
        <button
          v-for="tab in [
            { id: 'overview', label: 'Ringkasan', icon: FileText },
            { id: 'budget', label: `Budget (${event.budgets.length})`, icon: Wallet },
            { id: 'tracker', label: `Checklist (${checklistDone}/${checklistTotal})`, icon: ListChecks },
            { id: 'evaluation', label: 'Hasil & KPI', icon: BarChart3 },
            { id: 'qr', label: `Survei (${event.survey.responses.length})`, icon: QrCode },
          ]"
          :key="tab.id"
          @click="activeTab = tab.id as any"
          class="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer"
          :class="activeTab === tab.id ? 'border-[#E05A1E] text-[#203B5B] dark:text-white' : 'border-transparent text-[#64748B] hover:text-[#263445] dark:hover:text-slate-200'"
        >
          <component :is="tab.icon" class="w-3.5 h-3.5" />
          {{ tab.label }}
        </button>
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
        <div v-if="modalError" class="flex items-center justify-between gap-2 p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <div class="flex items-center gap-2">
            <AlertTriangle class="w-4 h-4 shrink-0" />
            <span>{{ modalError }}</span>
          </div>
          <button @click="modalError = ''" class="p-0.5 rounded hover:bg-red-100 dark:hover:bg-red-900/40">
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
        <div v-if="modalSuccess" class="flex items-center justify-between gap-2 p-3 rounded-lg border border-emerald-200 bg-emerald-50 text-xs text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <div class="flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 shrink-0" />
            <span>{{ modalSuccess }}</span>
          </div>
          <button @click="modalSuccess = ''" class="p-0.5 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900/40">
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
        <!-- TAB 1: RINGKASAN VISUAL -->
        <div v-if="activeTab === 'overview'" class="space-y-4">
          <!-- Alert Banner if conflict -->
          <div v-if="store.hasAreaScheduleConflict(event)" class="flex items-center gap-2 px-3 py-2 rounded-md bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300">
            <AlertTriangle class="w-4 h-4 shrink-0" />
            <span>Bentrok jadwal di area <strong>{{ event.area }}</strong> ({{ event.date }})</span>
          </div>

          <!-- Visual Stage Stepper -->
          <div v-if="!isTerminalNegative" class="p-3.5 rounded-lg border border-[#E0E5EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/60 overflow-x-auto">
            <div class="flex items-center justify-between min-w-[660px] gap-1">
              <div v-for="(st, i) in mainStages" :key="st" class="flex items-center flex-1 last:flex-none">
                <div class="flex flex-col items-center gap-1">
                  <div
                    class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors"
                    :class="i <= currentStageIdx ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'"
                  >
                    <Check v-if="i < currentStageIdx || event.status === 'Closed'" class="w-3.5 h-3.5" />
                    <span v-else>{{ i + 1 }}</span>
                  </div>
                  <span class="text-xs whitespace-nowrap" :class="i <= currentStageIdx ? 'font-semibold text-[#263445] dark:text-white' : 'text-[#94A3B8]'">{{ st }}</span>
                </div>
                <div v-if="i < mainStages.length - 1" class="h-0.5 flex-1 mx-1.5 -mt-4" :class="i < currentStageIdx ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'"></div>
              </div>
            </div>
          </div>

          <!-- 4 Visual KPI Tiles -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div @click="activeTab = 'budget'" class="p-3.5 rounded-lg border border-[#E0E5EB] dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-[#203B5B]/40 transition cursor-pointer">
              <div class="flex items-center justify-between text-[#64748B] mb-1">
                <span class="text-xs font-medium">Realisasi Budget</span>
                <Wallet class="w-3.5 h-3.5 text-[#E05A1E]" />
              </div>
              <div class="text-sm font-bold text-[#263445] dark:text-white tabular-nums">{{ formatRupiahCompact(totalActual || totalProposed) }}</div>
              <div class="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-2 overflow-hidden">
                <div class="h-full rounded-full" :class="isOverbudget ? 'bg-red-500' : 'bg-emerald-500'" :style="{ width: `${Math.min(100, budgetUtilization)}%` }"></div>
              </div>
              <span class="text-xs text-[#64748B] mt-1 block">{{ budgetUtilization }}% dari pagu</span>
            </div>

            <div @click="activeTab = 'tracker'" class="p-3.5 rounded-lg border border-[#E0E5EB] dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-[#203B5B]/40 transition cursor-pointer">
              <div class="flex items-center justify-between text-[#64748B] mb-1">
                <span class="text-xs font-medium">Kesiapan</span>
                <ListChecks class="w-3.5 h-3.5 text-blue-600" />
              </div>
              <div class="text-sm font-bold text-[#263445] dark:text-white tabular-nums">{{ checklistDone }} / {{ checklistTotal }}</div>
              <div class="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-2 overflow-hidden">
                <div class="h-full rounded-full bg-blue-600" :style="{ width: `${checklistPct}%` }"></div>
              </div>
              <span class="text-xs text-[#64748B] mt-1 block">{{ checklistPct }}% selesai</span>
            </div>

            <div @click="activeTab = 'evaluation'" class="p-3.5 rounded-lg border border-[#E0E5EB] dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-[#203B5B]/40 transition cursor-pointer">
              <div class="flex items-center justify-between text-[#64748B] mb-1">
                <span class="text-xs font-medium">Peserta &amp; Leads</span>
                <Users class="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div class="text-sm font-bold text-[#263445] dark:text-white tabular-nums">{{ event.execution.actualParticipants }} / {{ kpiTarget.pesertaHadir }}</div>
              <div class="flex items-center gap-1.5 mt-2">
                <span class="text-xs px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold">{{ event.execution.totalLeads }} Leads</span>
                <span class="text-xs px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-semibold">{{ event.execution.hotLeads }} Hot</span>
              </div>
            </div>

            <div @click="activeTab = 'qr'" class="p-3.5 rounded-lg border border-[#E0E5EB] dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-[#203B5B]/40 transition cursor-pointer">
              <div class="flex items-center justify-between text-[#64748B] mb-1">
                <span class="text-xs font-medium">Survei QR</span>
                <QrCode class="w-3.5 h-3.5 text-purple-600" />
              </div>
              <div class="text-sm font-bold text-[#263445] dark:text-white tabular-nums">{{ event.survey.responses.length }} / {{ event.survey.minRequired }}</div>
              <div class="flex items-center gap-1.5 mt-2">
                <span class="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">★ {{ avgRelationship }}</span>
                <span class="text-xs text-[#64748B]">Uplift {{ avgAwarenessUplift }}</span>
              </div>
            </div>
          </div>

          <!-- Compact Icon Info Strip (No prose wall) -->
          <div class="p-3.5 rounded-lg border border-[#E0E5EB] dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-3 bg-white dark:bg-slate-900/40">
            <div>
              <span class="text-xs uppercase tracking-wider text-[#64748B] block">Jenis &amp; Format</span>
              <span class="font-semibold text-[#263445] dark:text-white">{{ event.eventType }} · {{ event.format }}</span>
            </div>
            <div>
              <span class="text-xs uppercase tracking-wider text-[#64748B] block">PIC</span>
              <span class="font-semibold text-[#263445] dark:text-white">{{ event.picName }}</span>
            </div>
            <div>
              <span class="text-xs uppercase tracking-wider text-[#64748B] block">Proposal</span>
              <span class="font-medium text-[#203B5B] dark:text-blue-400 truncate block">{{ event.proposalPdfName }}</span>
            </div>
            <div>
              <span class="text-xs uppercase tracking-wider text-[#64748B] block">Produk Fokus</span>
              <div class="flex flex-wrap gap-1 mt-0.5">
                <span v-for="p in event.products" :key="p" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#F3F5F7] dark:bg-slate-800 text-xs font-medium">
                  <Package class="w-3 h-3 text-[#E05A1E]" /> {{ p }}
                </span>
              </div>
            </div>
            <div v-if="event.goal" class="sm:col-span-2 lg:col-span-4 pt-2 border-t border-[#E0E5EB]/60 dark:border-slate-800 flex items-center gap-2 text-xs text-[#64748B]">
              <Target class="w-3.5 h-3.5 shrink-0 text-[#E05A1E]" />
              <span class="truncate" :title="event.goal">{{ event.goal }}</span>
            </div>
          </div>

          <!-- Contextual Workflow Actions (Only when actionable) -->
          <div v-if="hasWorkflowActions" class="p-3.5 rounded-lg border border-[#E0E5EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/70 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap gap-2">
                <button v-if="event.status === 'Draft' || event.status === 'Revision Required'" @click="triggerStatus('Submitted')" class="corp-btn-navy">Kirim</button>
                <button v-if="authStore.isSuperAdmin && event.status === 'Submitted'" @click="triggerStatus('Review')" class="corp-btn-navy">Review</button>
                <button v-if="authStore.isSuperAdmin && event.status === 'Review'" @click="triggerStatus('Approved')" class="corp-btn-primary">Approve</button>
                <button v-if="authStore.isSuperAdmin && event.status === 'Review'" @click="triggerStatus('Revision Required')" class="corp-btn-secondary">Revisi</button>
                <button v-if="authStore.isSuperAdmin && event.status === 'Review'" @click="triggerStatus('Rejected')" class="corp-btn-secondary text-red-600 border-red-200 dark:border-red-900/60">Tolak</button>
                <button v-if="event.status === 'Approved'" @click="triggerStatus('Preparation')" class="corp-btn-navy">Persiapan</button>
                <button v-if="event.status === 'Ready' || event.status === 'Preparation'" @click="triggerStatus('In Progress')" class="corp-btn-navy">Mulai</button>
                <button v-if="event.status === 'In Progress'" @click="triggerStatus('Completed')" class="corp-btn-navy">Selesai</button>
                <button v-if="event.status === 'Completed'" @click="triggerStatus('Evaluation')" class="corp-btn-navy">Evaluasi</button>
                <button v-if="event.status === 'Evaluation'" @click="triggerStatus('Closed')" class="corp-btn-primary">Tutup</button>
                <button
                  v-if="authStore.isSuperAdmin && !['Completed', 'Evaluation'].includes(event.status)"
                  @click="triggerStatus('Cancelled')"
                  class="corp-btn-secondary text-red-600 border-red-200 dark:border-red-900/60"
                >
                  Batalkan
                </button>
              </div>
              <button @click="showNoteInput = !showNoteInput" class="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#263445] dark:hover:text-white cursor-pointer">
                <MessageSquarePlus class="w-3.5 h-3.5" /> {{ showNoteInput ? 'Tutup Catatan' : '+ Catatan' }}
              </button>
            </div>
            <input
              v-if="showNoteInput"
              v-model="actionNote"
              type="text"
              placeholder="Catatan / alasan (wajib untuk Tolak/Batal)..."
              class="corp-input text-slate-800 dark:text-slate-100"
            />
          </div>

          <!-- Collapsible Status History -->
          <div class="rounded-lg border border-[#E0E5EB] dark:border-slate-800 overflow-hidden">
            <button
              @click="showHistory = !showHistory"
              class="w-full px-3.5 py-2.5 flex items-center justify-between text-left bg-white dark:bg-slate-900 hover:bg-[#F8FAFC] dark:hover:bg-slate-800/50 cursor-pointer"
            >
              <span class="inline-flex items-center gap-1.5 font-semibold text-[#263445] dark:text-white">
                <Clock class="w-3.5 h-3.5 text-[#64748B]" /> Riwayat Status ({{ event.auditTrail.length }})
              </span>
              <ChevronUp v-if="showHistory" class="w-4 h-4 text-[#64748B]" />
              <ChevronDown v-else class="w-4 h-4 text-[#64748B]" />
            </button>
            <div v-if="showHistory" class="px-4 py-3 border-t border-[#E0E5EB] dark:border-slate-800 space-y-2 bg-[#F8FAFC] dark:bg-slate-900/40">
              <div v-for="log in event.auditTrail" :key="log.id" class="flex items-center justify-between gap-3 text-xs">
                <div class="flex items-center gap-2 min-w-0">
                  <CheckCircle2 class="w-3 h-3 text-emerald-600 shrink-0" />
                  <span class="font-semibold text-[#263445] dark:text-white">{{ log.toStatus }}</span>
                  <span class="text-[#64748B] truncate">— {{ log.actor }}{{ log.note ? ` (${log.note})` : '' }}</span>
                </div>
                <span class="text-[#94A3B8] font-mono whitespace-nowrap">{{ log.timestamp }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: BUDGET -->
        <div v-else-if="activeTab === 'budget'" class="space-y-4">
          <div v-if="isOverbudget" class="flex items-center gap-2 px-3 py-2 rounded-md bg-red-50 border border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
            <ShieldAlert class="w-4 h-4 shrink-0" />
            <span>Overbudget {{ formatRupiahId(budgetVariance) }} ({{ budgetUtilization }}%)</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="p-3 rounded-lg bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#64748B] block">Diajukan</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ formatRupiahId(totalProposed) }}</strong>
            </div>
            <div class="p-3 rounded-lg bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#64748B] block">Disetujui</span>
              <strong class="text-sm text-[#203B5B] dark:text-white tabular-nums mt-0.5 block">{{ formatRupiahId(totalApproved) }}</strong>
            </div>
            <div class="p-3 rounded-lg bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#64748B] block">Realisasi</span>
              <strong class="text-sm tabular-nums mt-0.5 block" :class="isOverbudget ? 'text-red-600' : 'text-emerald-700'">{{ formatRupiahId(totalActual) }}</strong>
            </div>
            <div class="p-3 rounded-lg bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#64748B] block">Utilisasi / Rasio</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ budgetUtilization }}% · {{ omzetBiayaRatio }}</strong>
            </div>
          </div>

          <div class="overflow-x-auto rounded-lg border border-[#E0E5EB] dark:border-slate-800">
            <table class="w-full text-left">
              <thead class="corp-table-head">
                <tr>
                  <th class="px-4 py-2.5">Pos Anggaran</th>
                  <th class="px-4 py-2.5 text-right">Diajukan</th>
                  <th class="px-4 py-2.5 text-right">Disetujui</th>
                  <th class="px-4 py-2.5 text-right">Realisasi</th>
                  <th class="px-4 py-2.5 text-right">Selisih</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
                <tr v-for="b in event.budgets" :key="b.category">
                  <td class="px-4 py-2 font-medium">{{ b.label }}</td>
                  <td class="px-4 py-2 text-right tabular-nums">{{ formatRupiahId(b.proposed) }}</td>
                  <td class="px-4 py-2 text-right tabular-nums">
                    <input
                      v-model.number="b.approved"
                      type="number"
                      min="0"
                      :disabled="!authStore.isSuperAdmin"
                      @change="saveApprovedBudget"
                      class="w-32 px-2 py-1 text-right text-xs rounded border border-[#E0E5EB] bg-white dark:bg-slate-900 dark:border-slate-700 tabular-nums"
                    />
                  </td>
                  <td class="px-4 py-2 text-right font-semibold tabular-nums">
                    <input
                      v-model.number="b.actual"
                      type="number"
                      min="0"
                      class="w-32 px-2 py-1 text-right text-xs rounded border border-[#E0E5EB] bg-white dark:bg-slate-900 dark:border-slate-700 tabular-nums font-semibold"
                    />
                  </td>
                  <td class="px-4 py-2 text-right font-semibold tabular-nums" :class="b.actual - b.approved > 0 ? 'text-red-600' : 'text-emerald-700'">
                    {{ b.actual - b.approved > 0 ? '+' : '' }}{{ formatRupiahId(b.actual - b.approved) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="authStore.isSuperAdmin" class="flex justify-end">
            <button
              @click="saveApprovedBudget"
              :disabled="savingBudget"
              class="corp-btn-primary text-xs"
            >
              {{ savingBudget ? 'Menyimpan...' : 'Simpan Budget Disetujui' }}
            </button>
          </div>
        </div>

        <!-- TAB 3: CHECKLIST -->
        <div v-else-if="activeTab === 'tracker'" class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex-1 max-w-xs flex items-center gap-2">
              <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div class="h-full bg-emerald-500 rounded-full" :style="{ width: `${checklistPct}%` }"></div>
              </div>
              <span class="font-semibold tabular-nums">{{ checklistPct }}%</span>
            </div>
            <CorpStatusBadge :label="`${checklistDone} / ${checklistTotal} Selesai`" variant="navy" />
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <input
              v-model="newChecklistTitle"
              type="text"
              placeholder="Tambah item checklist persiapan (mis. Spanduk 3x1m)..."
              @keyup.enter="addChecklistItem"
              class="flex-1 min-w-[200px] px-3 py-1.5 text-xs rounded-lg border border-[#E0E5EB] bg-white dark:bg-slate-900 dark:border-slate-700"
            />
            <select
              v-model="newChecklistCetak"
              class="px-2.5 py-1.5 text-xs rounded-lg border border-[#E0E5EB] bg-white dark:bg-slate-900 dark:border-slate-700"
            >
              <option value="Non Cetak">Non Cetak</option>
              <option value="Cetak">Cetak</option>
            </select>
            <input
              v-model="newChecklistSize"
              type="text"
              placeholder="Size / Ukuran (opsional)"
              @keyup.enter="addChecklistItem"
              class="w-36 px-2.5 py-1.5 text-xs rounded-lg border border-[#E0E5EB] bg-white dark:bg-slate-900 dark:border-slate-700"
            />
            <button type="button" @click="addChecklistItem" class="corp-btn-primary text-xs py-1.5 px-3">
              + Tambah
            </button>
          </div>

          <div v-if="event.checklist.length === 0" class="p-6 text-center text-[#64748B] border border-dashed border-[#E0E5EB] rounded-lg dark:border-slate-700">
            Checklist aktif setelah event disetujui.
          </div>

          <div v-else class="divide-y divide-[#E0E5EB] dark:divide-slate-800 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
            <div v-for="item in event.checklist" :key="item.id" class="flex items-center justify-between gap-4 p-3">
              <div class="flex items-center gap-3">
                <input type="checkbox" :checked="item.status === 'Completed'" @change="toggleChecklist(item)" class="w-4 h-4 rounded accent-[#203B5B] cursor-pointer" />
                <div>
                  <p class="font-semibold" :class="{ 'line-through text-[#64748B]': item.status === 'Completed' }">{{ item.activity }}</p>
                  <p class="text-xs text-[#64748B]">{{ item.pic }} · {{ item.deadline }}</p>
                  <a
                    v-if="getChecklistResultLink(item)"
                    :href="getChecklistResultLink(item)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 mt-1 text-xs font-medium text-blue-600 hover:underline"
                  >
                    Lihat Hasil Produksi ↗
                  </a>
                </div>
              </div>
              <CorpStatusBadge
                :label="getChecklistItemStatus(item)"
                :variant="getChecklistItemStatus(item) === 'Completed' ? 'success' : getChecklistItemStatus(item) === 'Delayed' || getChecklistItemStatus(item) === 'Rejected' ? 'danger' : getChecklistItemStatus(item) === 'In Progress' || getChecklistItemStatus(item) === 'Revision' ? 'navy' : 'neutral'"
              />
            </div>
          </div>
        </div>

        <!-- TAB 4: HASIL & KPI -->
        <div v-else-if="activeTab === 'evaluation'" class="space-y-4">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-[#64748B] block">Peserta</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ event.execution.actualParticipants }} / {{ kpiTarget.pesertaHadir }}</strong>
              <span class="text-xs text-[#64748B]">Baru: {{ event.execution.newParticipants }}</span>
            </div>
            <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-[#64748B] block">Leads</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ event.execution.totalLeads }} / {{ kpiTarget.leadsValid }}</strong>
              <span class="text-xs text-[#64748B]">Hot: {{ event.execution.hotLeads }} · Qual: {{ event.execution.qualifiedLeads }}</span>
            </div>
            <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-[#64748B] block">SPK &amp; Order 30h</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ event.execution.dayHOrders }} / {{ event.execution.wonOrders30d }} SP</strong>
              <span class="text-xs text-[#64748B]">Target: {{ kpiTarget.transaksi30Hari }} SP</span>
            </div>
            <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-[#64748B] block">Omzet 30h</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ formatRupiahCompact(event.execution.revenue30d) }}</strong>
              <span class="text-xs font-semibold text-emerald-600">{{ achievement?.statusLabel }} ({{ omzetBiayaRatio }})</span>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-xs uppercase font-semibold text-[#64748B] block mb-1">Ringkasan</span>
              <p class="text-slate-700 dark:text-slate-300">{{ event.execution.summary || 'Belum diisi' }}</p>
            </div>
            <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-xs uppercase font-semibold text-[#64748B] block mb-1">Kendala</span>
              <p class="text-slate-700 dark:text-slate-300">{{ event.execution.obstacles || '-' }}</p>
            </div>
            <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-xs uppercase font-semibold text-[#64748B] block mb-1">Rekomendasi ({{ event.execution.photosCount }} Foto)</span>
              <p class="text-slate-700 dark:text-slate-300">{{ event.execution.recommendations || '-' }}</p>
            </div>
          </div>
        </div>

        <!-- TAB 5: QR SURVEY -->
        <div v-else-if="activeTab === 'qr'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="p-4 rounded-lg border border-[#E0E5EB] dark:border-slate-800 flex flex-col items-center text-center bg-[#F3F5F7] dark:bg-slate-800/40">
            <canvas ref="qrCanvas" class="rounded border border-[#E0E5EB] bg-white p-2 dark:bg-slate-900 dark:border-slate-700"></canvas>
            <a
              v-if="props.event?.survey?.surveyUrl"
              :href="props.event?.survey?.surveyUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-2.5 w-full px-2.5 py-1.5 text-[11px] rounded border border-[#E0E5EB] bg-white dark:bg-slate-900 dark:border-slate-700 text-[#203B5B] dark:text-sky-300 hover:underline break-all text-left"
            >
              {{ props.event?.survey?.surveyUrl }}
            </a>
            <div class="flex flex-wrap justify-center gap-2 mt-3">
              <button @click="copySurveyLink" class="corp-btn-secondary">
                <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-600" />
                <Copy v-else class="w-3.5 h-3.5" />
                {{ copied ? 'Tersalin' : 'Salin' }}
              </button>
              <button @click="downloadQr" class="corp-btn-primary">
                <Download class="w-3.5 h-3.5" /> PNG
              </button>
            </div>
          </div>

          <div class="md:col-span-2 space-y-3">
            <div class="grid grid-cols-3 gap-3">
              <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
                <span class="text-[#64748B] block">Responden</span>
                <strong class="text-base tabular-nums">{{ event.survey.responses.length }} / {{ event.survey.minRequired }}</strong>
              </div>
              <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
                <span class="text-[#64748B] block">Awareness Uplift</span>
                <strong class="text-base text-[#203B5B] dark:text-white tabular-nums">{{ avgAwarenessUplift }}</strong>
              </div>
              <div class="p-3 rounded-lg border border-[#E0E5EB] dark:border-slate-800">
                <span class="text-[#64748B] block">Relationship</span>
                <strong class="text-base text-emerald-700 tabular-nums dark:text-emerald-300">★ {{ avgRelationship }}</strong>
              </div>
            </div>

            <div v-if="!store.canSeeLeadPii.value" class="p-3 rounded-lg bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700 flex items-center gap-2 text-[#64748B]">
              <Lock class="w-4 h-4 shrink-0" />
              <span>Identitas responden dilindungi (UU PDP).</span>
            </div>

            <div v-else class="overflow-x-auto rounded-lg border border-[#E0E5EB] dark:border-slate-800">
              <table class="w-full text-left">
                <thead class="corp-table-head">
                  <tr>
                    <th class="px-3 py-2">Responden</th>
                    <th class="px-3 py-2">Instansi</th>
                    <th class="px-3 py-2">Awareness</th>
                    <th class="px-3 py-2">Skor</th>
                    <th class="px-3 py-2">Minat Produk</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
                  <tr v-if="event.survey.responses.length === 0">
                    <td colspan="5" class="px-3 py-6 text-center text-[#64748B]">Belum ada responden.</td>
                  </tr>
                  <tr v-for="resp in event.survey.responses" :key="resp.id">
                    <td class="px-3 py-2 font-semibold">{{ resp.respondentName }}</td>
                    <td class="px-3 py-2 text-[#64748B]">{{ resp.organization }}</td>
                    <td class="px-3 py-2 tabular-nums">{{ resp.awarenessBefore }} → <strong>{{ resp.awarenessAfter }}</strong></td>
                    <td class="px-3 py-2 tabular-nums">{{ resp.relationshipScore }}/5</td>
                    <td class="px-3 py-2">{{ resp.mostInterestingProduct }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
