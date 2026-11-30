<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import QRCode from 'qrcode'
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
} from 'lucide-vue-next'
import {
  TIER_KPI_TARGETS,
  computeKpiAchievementStatus,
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
const copied = ref(false)
const qrCanvas = ref<HTMLCanvasElement | null>(null)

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
  return `+${avg.toFixed(1)} poin`
})

const avgRelationship = computed(() => {
  const resps = props.event?.survey.responses || []
  if (!resps.length) return '-'
  const avg = resps.reduce((s, r) => s + r.relationshipScore, 0) / resps.length
  return `${avg.toFixed(1)} / 5.0`
})

async function renderQr() {
  if (!props.event || activeTab.value !== 'qr') return
  await nextTick()
  if (qrCanvas.value) {
    await QRCode.toCanvas(qrCanvas.value, props.event.survey.surveyUrl, {
      width: 200,
      margin: 2,
      color: { dark: '#203B5B', light: '#ffffff' },
    })
  }
}

watch([() => props.isOpen, () => props.event?.id, activeTab], () => {
  if (props.isOpen && activeTab.value === 'qr') {
    renderQr()
  }
})

function copySurveyLink() {
  if (!props.event) return
  navigator.clipboard.writeText(props.event.survey.surveyUrl)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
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

function triggerStatus(status: EventStatusV2) {
  if (!props.event) return
  if ((status === 'Rejected' || status === 'Cancelled') && !actionNote.value.trim()) {
    alert(`Alasan wajib diisi untuk status ${status}.`)
    return
  }
  store.changeStatus(props.event.id, status, actionNote.value.trim())
  actionNote.value = ''
}
</script>

<template>
  <div v-if="isOpen && event" class="corp-modal-backdrop p-3 sm:p-5">
    <div class="corp-modal-panel w-full max-w-5xl max-h-[92vh] flex flex-col">
      <!-- Header -->
      <div class="px-5 py-4 border-b border-[#E0E5EB] dark:border-slate-800 flex items-start justify-between gap-4 bg-[#F3F5F7] dark:bg-slate-900">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="text-xs font-mono font-semibold text-[#203B5B] dark:text-slate-200">{{ event.code }}</span>
            <EventV2StatusBadge :status="event.status" />
            <CorpStatusBadge :label="`${event.area} · ${event.staffSlot}`" variant="navy" />
            <CorpStatusBadge :label="`${event.format} (KPI Tier ${event.effectiveKpiTier})`" variant="neutral" />
          </div>
          <h2 class="text-base font-semibold text-[#263445] dark:text-white truncate">{{ event.name }}</h2>
          <p class="text-xs text-[#64748B] mt-0.5">
            {{ event.branchName }} ({{ event.cluster }}) · {{ event.date }} ({{ event.timeRange }}) · {{ event.location }}
          </p>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-md text-[#64748B] hover:bg-white cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Tabs -->
      <div class="px-5 border-b border-[#E0E5EB] dark:border-slate-800 flex gap-1 overflow-x-auto bg-white dark:bg-slate-900">
        <button
          v-for="tab in [
            { id: 'overview', label: 'Overview & Approval', icon: FileText },
            { id: 'budget', label: 'Budget Control (8 Pos)', icon: Wallet },
            { id: 'tracker', label: 'Operational Tracker', icon: ListChecks },
            { id: 'evaluation', label: 'Evaluasi H+2 & H+30', icon: BarChart3 },
            { id: 'qr', label: 'QR Survey & Responden', icon: QrCode },
          ]"
          :key="tab.id"
          @click="activeTab = tab.id as any"
          class="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer"
          :class="activeTab === tab.id ? 'border-[#E05A1E] text-[#203B5B] dark:text-white' : 'border-transparent text-[#64748B] hover:text-[#263445]'"
        >
          <component :is="tab.icon" class="w-3.5 h-3.5" />
          {{ tab.label }}
        </button>
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
        <div v-if="activeTab === 'overview'" class="space-y-4">
          <div v-if="store.hasAreaScheduleConflict(event)" class="flex items-start gap-2.5 p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300">
            <AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Peringatan Bentrok Jadwal Area ({{ event.area }}):</strong>
              Terdapat lebih dari satu event pada {{ event.date }} di area {{ event.staffSlot }}.
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 rounded-md border border-[#E0E5EB] dark:border-slate-800 space-y-2">
              <h3 class="font-semibold text-sm text-[#263445] dark:text-white mb-2">Informasi Pengajuan</h3>
              <div class="flex justify-between gap-2"><span class="text-[#64748B]">Jenis Event:</span><span class="font-semibold">{{ event.eventType }}</span></div>
              <div class="flex justify-between gap-2"><span class="text-[#64748B]">Format &amp; Tier:</span><span class="font-semibold">{{ event.format }} · Tier {{ event.branchTier }} (KPI Tier {{ event.effectiveKpiTier }})</span></div>
              <div class="flex justify-between gap-2"><span class="text-[#64748B]">PIC Event:</span><span class="font-semibold">{{ event.picName }}</span></div>
              <div class="flex justify-between gap-2"><span class="text-[#64748B]">Produk Fokus:</span><span class="font-semibold">{{ event.products.join(', ') }}</span></div>
              <div class="flex justify-between gap-2"><span class="text-[#64748B]">Proposal PDF:</span><span class="font-semibold text-[#203B5B]">{{ event.proposalPdfName }}</span></div>
              <div class="pt-2 border-t border-[#E0E5EB] dark:border-slate-800">
                <span class="text-[#64748B] block mb-0.5">Tujuan Event:</span>
                <p>{{ event.goal }}</p>
              </div>
            </div>

            <div class="p-4 rounded-md border border-[#E0E5EB] dark:border-slate-800 space-y-3">
              <h3 class="font-semibold text-sm text-[#263445] dark:text-white">Aksi Workflow &amp; Approval</h3>
              <textarea v-model="actionNote" rows="2" placeholder="Catatan / alasan (wajib untuk Rejected atau Cancelled)..." class="corp-input text-slate-800 dark:text-slate-100"></textarea>
              <div class="flex flex-wrap gap-2">
                <button v-if="event.status === 'Draft' || event.status === 'Revision Required'" @click="triggerStatus('Submitted')" class="corp-btn-navy">Kirim (Submitted)</button>
                <button v-if="event.status === 'Submitted'" @click="triggerStatus('Review')" class="corp-btn-navy">Verifikasi Awal → Review</button>
                <button v-if="event.status === 'Review'" @click="triggerStatus('Approved')" class="corp-btn-primary">Approve Final (Direktur)</button>
                <button v-if="event.status === 'Review'" @click="triggerStatus('Revision Required')" class="corp-btn-secondary">Minta Revisi</button>
                <button v-if="event.status === 'Review'" @click="triggerStatus('Rejected')" class="corp-btn-secondary text-red-600 border-red-200 dark:border-red-900/60">Tolak</button>
                <button v-if="event.status === 'Approved'" @click="triggerStatus('Preparation')" class="corp-btn-navy">Mulai Persiapan</button>
                <button v-if="event.status === 'Ready' || event.status === 'Preparation'" @click="triggerStatus('In Progress')" class="corp-btn-navy">Mulai Event</button>
                <button v-if="event.status === 'In Progress'" @click="triggerStatus('Completed')" class="corp-btn-navy">Selesai (Completed)</button>
                <button v-if="event.status === 'Completed'" @click="triggerStatus('Evaluation')" class="corp-btn-navy">Evaluasi H+2</button>
                <button v-if="event.status === 'Evaluation'" @click="triggerStatus('Closed')" class="corp-btn-primary">Validasi &amp; Tutup (Closed)</button>
                <button
                  v-if="!['Completed', 'Evaluation', 'Closed', 'Cancelled', 'Rejected'].includes(event.status)"
                  @click="triggerStatus('Cancelled')"
                  class="corp-btn-secondary text-red-600 border-red-200 dark:border-red-900/60"
                >
                  Batalkan (Manager)
                </button>
              </div>
            </div>
          </div>

          <div class="p-4 rounded-md border border-[#E0E5EB] dark:border-slate-800">
            <h3 class="font-semibold text-sm text-[#263445] dark:text-white mb-3 flex items-center gap-1.5">
              <Clock class="w-4 h-4 text-[#64748B]" /> Histori Perubahan Status
            </h3>
            <div class="space-y-2">
              <div v-for="log in event.auditTrail" :key="log.id" class="flex items-start gap-3 border-l-2 border-[#E0E5EB] pl-3 dark:border-slate-700/80">
                <span class="text-[#64748B] font-mono whitespace-nowrap">{{ log.timestamp }}</span>
                <div>
                  <strong>{{ log.actor }}</strong>
                  <span class="text-[#64748B]"> ({{ log.fromStatus }} → <strong>{{ log.toStatus }}</strong>)</span>
                  <p class="text-[#64748B] mt-0.5">{{ log.note }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="activeTab === 'budget'" class="space-y-4">
          <div v-if="isOverbudget" class="flex items-center gap-2.5 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
            <ShieldAlert class="w-4 h-4 shrink-0" />
            <span><strong>Peringatan Overbudget:</strong> Realisasi melebihi anggaran disetujui sebesar {{ formatRupiahId(budgetVariance) }} ({{ budgetUtilization }}%).</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#64748B] block">Diajukan</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ formatRupiahId(totalProposed) }}</strong>
            </div>
            <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#64748B] block">Disetujui</span>
              <strong class="text-sm text-[#203B5B] dark:text-white tabular-nums mt-0.5 block">{{ formatRupiahId(totalApproved) }}</strong>
            </div>
            <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#64748B] block">Realisasi</span>
              <strong class="text-sm tabular-nums mt-0.5 block" :class="isOverbudget ? 'text-red-600' : 'text-emerald-700'">{{ formatRupiahId(totalActual) }}</strong>
            </div>
            <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#64748B] block">Utilization / Omzet:Biaya</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ budgetUtilization }}% · {{ omzetBiayaRatio }}</strong>
            </div>
          </div>

          <div class="overflow-x-auto rounded-md border border-[#E0E5EB] dark:border-slate-800">
            <table class="w-full text-left">
              <thead class="corp-table-head">
                <tr>
                  <th class="px-4 py-2.5">Kategori Anggaran</th>
                  <th class="px-4 py-2.5 text-right">Diajukan</th>
                  <th class="px-4 py-2.5 text-right">Disetujui</th>
                  <th class="px-4 py-2.5 text-right">Realisasi</th>
                  <th class="px-4 py-2.5 text-right">Variance</th>
                  <th class="px-4 py-2.5">Bukti</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
                <tr v-for="b in event.budgets" :key="b.category">
                  <td class="px-4 py-2.5 font-medium">{{ b.label }}</td>
                  <td class="px-4 py-2.5 text-right tabular-nums">{{ formatRupiahId(b.proposed) }}</td>
                  <td class="px-4 py-2.5 text-right tabular-nums">{{ formatRupiahId(b.approved) }}</td>
                  <td class="px-4 py-2.5 text-right font-semibold tabular-nums">{{ formatRupiahId(b.actual) }}</td>
                  <td class="px-4 py-2.5 text-right font-semibold tabular-nums" :class="b.actual - b.approved > 0 ? 'text-red-600' : 'text-emerald-700'">
                    {{ b.actual - b.approved > 0 ? '+' : '' }}{{ formatRupiahId(b.actual - b.approved) }}
                  </td>
                  <td class="px-4 py-2.5 text-[#64748B]">{{ b.receiptNote || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-else-if="activeTab === 'tracker'" class="space-y-3">
          <div class="flex items-center justify-between">
            <p class="text-[#64748B]">Saat semua butir Completed pada status Preparation, sistem otomatis beralih ke Ready.</p>
            <CorpStatusBadge :label="`${event.checklist.filter((c) => c.status === 'Completed').length} / ${event.checklist.length} Selesai`" variant="navy" />
          </div>

          <div v-if="event.checklist.length === 0" class="p-6 text-center text-[#64748B] border border-dashed border-[#E0E5EB] rounded-md dark:border-slate-700/80">
            Checklist persiapan dibuat setelah pengajuan disetujui.
          </div>

          <div v-else class="divide-y divide-[#E0E5EB] dark:divide-slate-800 rounded-md border border-[#E0E5EB] dark:border-slate-800">
            <div v-for="item in event.checklist" :key="item.id" class="flex items-center justify-between gap-4 p-3.5">
              <div class="flex items-start gap-3">
                <input type="checkbox" :checked="item.status === 'Completed'" @change="store.toggleChecklistItem(event.id, item.id)" class="mt-0.5 w-4 h-4 rounded accent-[#203B5B] cursor-pointer text-slate-800 dark:text-slate-100" />
                <div>
                  <p class="font-semibold" :class="{ 'line-through text-[#64748B]': item.status === 'Completed' }">{{ item.activity }}</p>
                  <p class="text-[#64748B] mt-0.5">PIC: {{ item.pic }} · Deadline: {{ item.deadline }}</p>
                  <p v-if="item.note" class="text-amber-700 mt-0.5 dark:text-amber-300">{{ item.note }}</p>
                </div>
              </div>
              <CorpStatusBadge
                :label="item.status"
                :variant="item.status === 'Completed' ? 'success' : item.status === 'Delayed' ? 'danger' : item.status === 'In Progress' ? 'navy' : 'neutral'"
              />
            </div>
          </div>
        </div>

        <div v-else-if="activeTab === 'evaluation'" class="space-y-4">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="p-3 rounded-md border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-[#64748B] block">Peserta / Target Tier {{ event.effectiveKpiTier }}</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ event.execution.actualParticipants }} / {{ kpiTarget.pesertaHadir }}</strong>
              <span class="text-[11px] text-[#64748B]">Baru: {{ event.execution.newParticipants }}</span>
            </div>
            <div class="p-3 rounded-md border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-[#64748B] block">Leads / Target Tier {{ event.effectiveKpiTier }}</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ event.execution.totalLeads }} / {{ kpiTarget.leadsValid }}</strong>
              <span class="text-[11px] text-[#64748B]">Hot: {{ event.execution.hotLeads }} · Qualified: {{ event.execution.qualifiedLeads }}</span>
            </div>
            <div class="p-3 rounded-md border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-[#64748B] block">Order Hari H &amp; SP 30h</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ event.execution.dayHOrders }} / {{ event.execution.wonOrders30d }} SP</strong>
              <span class="text-[11px] text-[#64748B]">Target 30h: {{ kpiTarget.transaksi30Hari }} SP</span>
            </div>
            <div class="p-3 rounded-md border border-[#E0E5EB] dark:border-slate-800">
              <span class="text-[#64748B] block">Omzet 30h &amp; Capaian</span>
              <strong class="text-sm tabular-nums mt-0.5 block">{{ formatRupiahId(event.execution.revenue30d) }}</strong>
              <span class="text-[11px] font-semibold">{{ achievement?.statusLabel }} ({{ omzetBiayaRatio }})</span>
            </div>
          </div>

          <div class="p-4 rounded-md border border-[#E0E5EB] dark:border-slate-800 space-y-1.5">
            <h3 class="font-semibold text-sm mb-1">Ringkasan Laporan Pasca-Event (Batas 2 Hari Kerja)</h3>
            <p><strong class="text-[#64748B]">Ringkasan:</strong> {{ event.execution.summary || 'Belum diisi' }}</p>
            <p><strong class="text-[#64748B]">Kendala:</strong> {{ event.execution.obstacles || '-' }}</p>
            <p><strong class="text-[#64748B]">Rekomendasi:</strong> {{ event.execution.recommendations || '-' }}</p>
            <p><strong class="text-[#64748B]">Dokumentasi Foto (JPG maks. 10 MB):</strong> {{ event.execution.photosCount }} file</p>
          </div>
        </div>

        <div v-else-if="activeTab === 'qr'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="p-4 rounded-md border border-[#E0E5EB] dark:border-slate-800 flex flex-col items-center text-center bg-[#F3F5F7] dark:bg-slate-800/40">
            <canvas ref="qrCanvas" class="rounded border border-[#E0E5EB] bg-white p-2 dark:bg-slate-900 dark:border-slate-700/80"></canvas>
            <p class="text-[11px] font-mono text-[#64748B] mt-3 break-all">{{ event.survey.surveyUrl }}</p>
            <div class="flex flex-wrap justify-center gap-2 mt-3">
              <button @click="copySurveyLink" class="corp-btn-secondary">
                <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-600" />
                <Copy v-else class="w-3.5 h-3.5" />
                {{ copied ? 'Tersalin' : 'Salin Link' }}
              </button>
              <button @click="downloadQr" class="corp-btn-primary">
                <Download class="w-3.5 h-3.5" /> Unduh PNG
              </button>
            </div>
          </div>

          <div class="md:col-span-2 space-y-3">
            <div class="grid grid-cols-3 gap-3">
              <div class="p-3 rounded-md border border-[#E0E5EB] dark:border-slate-800">
                <span class="text-[#64748B] block">Responden</span>
                <strong class="text-base tabular-nums">{{ event.survey.responses.length }} / {{ event.survey.minRequired }}</strong>
              </div>
              <div class="p-3 rounded-md border border-[#E0E5EB] dark:border-slate-800">
                <span class="text-[#64748B] block">Awareness Uplift</span>
                <strong class="text-base text-[#203B5B] dark:text-white tabular-nums">{{ avgAwarenessUplift }}</strong>
              </div>
              <div class="p-3 rounded-md border border-[#E0E5EB] dark:border-slate-800">
                <span class="text-[#64748B] block">Relationship Score</span>
                <strong class="text-base text-emerald-700 tabular-nums dark:text-emerald-300">{{ avgRelationship }}</strong>
              </div>
            </div>

            <div v-if="!store.canSeeLeadPii.value" class="p-3.5 rounded-md bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700 flex items-center gap-2.5 text-[#64748B]">
              <Lock class="w-4 h-4 shrink-0" />
              <span>Detail identitas responden disembunyikan untuk role Anda sesuai kebijakan privasi UU PDP BRD v1.3.</span>
            </div>

            <div v-else class="overflow-x-auto rounded-md border border-[#E0E5EB] dark:border-slate-800">
              <table class="w-full text-left">
                <thead class="corp-table-head">
                  <tr>
                    <th class="px-3 py-2">Responden</th>
                    <th class="px-3 py-2">Profesi / Instansi</th>
                    <th class="px-3 py-2">Awareness</th>
                    <th class="px-3 py-2">Relasi</th>
                    <th class="px-3 py-2">Produk Diminati</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
                  <tr v-if="event.survey.responses.length === 0">
                    <td colspan="5" class="px-3 py-6 text-center text-[#64748B]">Belum ada responden survei QR.</td>
                  </tr>
                  <tr v-for="resp in event.survey.responses" :key="resp.id">
                    <td class="px-3 py-2 font-semibold">{{ resp.respondentName }}</td>
                    <td class="px-3 py-2 text-[#64748B]">{{ resp.occupation }} · {{ resp.organization }}</td>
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
