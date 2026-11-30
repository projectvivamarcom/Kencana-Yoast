<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import QRCode from 'qrcode'
import Card from 'primevue/card'
import Button from 'primevue/button'
import SelectButton from 'primevue/selectbutton'
import Select from 'primevue/select'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import { useAuthStore } from '../../stores/authStore'
import { eventService, type DashboardData } from '../../services/eventService'
import EventCreateModal from './components/EventCreateModal.vue'
import EventSurveyPreviewModal from './components/EventSurveyPreviewModal.vue'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpLoadingState from '../../components/corporate/CorpLoadingState.vue'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const dashboardData = ref<DashboardData | null>(null)
const selectedPortfolio = ref<string>('all')
const selectedEventId = ref<number | null>(null)
const showSurveyPreviewModal = ref(false)
const activeTab = ref<'summary' | 'finance' | 'results' | 'decision'>('summary')

const showCreateModal = ref(false)
const savingDecision = ref(false)
const savingVerification = ref(false)

const directorDecision = ref('')
const directorNote = ref('')
const verificationStatus = ref('belum_diperiksa')
const verificationNote = ref('')

const portfolioOptions = [
  { key: 'all', label: 'Semua Event' },
  { key: 'operational', label: 'Operasional Resmi' },
  { key: 'demo', label: 'Simulasi (DEMO)' },
  { key: 'uat', label: 'Uji Sistem (UAT)' }
]

const directorDecisionOptions = [
  { label: 'Belum Ada Keputusan', value: '' },
  { label: 'Disetujui untuk Diikuti Kembali', value: 'Disetujui untuk Diikuti Kembali' },
  { label: 'Tidak Disetujui / Ditolak', value: 'Tidak Disetujui / Ditolak' },
  { label: 'Dalam Pertimbangan / Evaluasi Lanjutan', value: 'Dalam Pertimbangan / Evaluasi Lanjutan' }
]

const verificationStatusOptions = [
  { label: 'Belum Diperiksa', value: 'belum_diperiksa' },
  { label: 'Perlu Koreksi dari Cabang', value: 'perlu_koreksi' },
  { label: 'Sudah Lengkap & Terverifikasi', value: 'terverifikasi' }
]

const showQrPreviewModal = ref(false)
const qrModalCanvas = ref<HTMLCanvasElement | null>(null)
const copiedLink = ref(false)

function copySurveyUrl(url: string) {
  navigator.clipboard.writeText(url)
  copiedLink.value = true
  setTimeout(() => {
    copiedLink.value = false
  }, 2000)
}

function showQrModal(url: string) {
  showQrPreviewModal.value = true
  setTimeout(async () => {
    if (qrModalCanvas.value) {
      await QRCode.toCanvas(qrModalCanvas.value, url, {
        width: 250,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' }
      })
    }
  }, 100)
}

async function downloadQrCode(url: string, code: string) {
  try {
    const dataUrl = await QRCode.toDataURL(url, {
      width: 800,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' }
    })
    const link = document.createElement('a')
    link.download = `QR_SURVEI_${code}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (err) {
    console.error('Failed to download QR code:', err)
  }
}

const canDecide = computed(() =>
  authStore.hasPermission('events.decision') || authStore.role === 'super_admin' || authStore.role === 'event_direksi'
)

const canVerify = computed(() =>
  authStore.hasPermission('events.verify') || authStore.role === 'super_admin' || authStore.role === 'event_marketing'
)

const canCreate = computed(() =>
  authStore.hasPermission('events.create') || authStore.role === 'super_admin' || authStore.role === 'event_pic' || authStore.role === 'event_marketing'
)

async function fetchDashboard() {
  loading.value = true
  try {
    const data = await eventService.getDashboard({
      portfolio: selectedPortfolio.value,
      event_id: selectedEventId.value || undefined
    })
    dashboardData.value = data
    if (data.selected_event) {
      selectedEventId.value = data.selected_event.id
      directorDecision.value = data.selected_event.director_decision || ''
      directorNote.value = data.selected_event.director_note || ''
      verificationStatus.value = data.selected_event.verification_status || 'belum_diperiksa'
      verificationNote.value = data.selected_event.verification_note || ''
    }
  } catch (err) {
    console.error('Failed to load event dashboard:', err)
  } finally {
    loading.value = false
  }
}

function selectEvent(id: number) {
  selectedEventId.value = id
  fetchDashboard()
}

function onPortfolioChange(p: string) {
  if (!p) return
  selectedPortfolio.value = p
  selectedEventId.value = null
  fetchDashboard()
}

const eventSelectOptions = computed(() =>
  (dashboardData.value?.event_options || []).map((opt) => ({
    ...opt,
    displayLabel: `${opt.code} - ${opt.name}`
  }))
)

const quickEventOptions = computed(() => {
  if (!dashboardData.value?.event_options) return []
  return dashboardData.value.event_options.slice(0, 4)
})

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined) return 'Belum dilaporkan'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

const formatRupiahShort = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  const num = Number(val)
  if (num >= 1_000_000_000) return 'Rp ' + (num / 1_000_000_000).toFixed(1) + ' Miliar'
  if (num >= 1_000_000) return 'Rp ' + (num / 1_000_000).toFixed(0) + ' Juta'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num)
}

async function handleSaveDecision() {
  if (!selectedEventId.value || !directorDecision.value) return
  savingDecision.value = true
  try {
    await eventService.saveDirectorDecision(selectedEventId.value, {
      director_decision: directorDecision.value,
      director_note: directorNote.value
    })
    alert('Keputusan Direksi berhasil disimpan.')
    await fetchDashboard()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan keputusan Direksi.')
  } finally {
    savingDecision.value = false
  }
}

async function handleSaveVerification() {
  if (!selectedEventId.value) return
  savingVerification.value = true
  try {
    await eventService.verifyEvent(selectedEventId.value, {
      verification_status: verificationStatus.value,
      verification_note: verificationNote.value
    })
    alert('Status verifikasi berhasil diperbarui.')
    await fetchDashboard()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan status verifikasi.')
  } finally {
    savingVerification.value = false
  }
}

const actionableEvents = computed(() => {
  if (!dashboardData.value?.event_options) return []
  return (dashboardData.value.event_options as any[]).filter((e: any) =>
    e.needs_post_report || e.awaiting_verification || e.h90_deadline ||
    e.post_event_status === 'belum_lapor' || e.verification_status === 'menunggu_verifikasi' ||
    e.evaluation_status === 'menunggu_h90'
  ).slice(0, 8)
})

function getActionLabel(event: any): string {
  if (event.h90_deadline || event.evaluation_status === 'menunggu_h90') return 'H+90 Evaluasi'
  if (event.awaiting_verification || event.verification_status === 'menunggu_verifikasi') return 'Menunggu Verifikasi'
  if (event.needs_post_report || event.post_event_status === 'belum_lapor') return 'Belum Lapor'
  return 'Perlu Tindakan'
}

function getActionSeverity(event: any): 'danger' | 'warn' | 'secondary' {
  if (event.h90_deadline || event.evaluation_status === 'menunggu_h90') return 'danger'
  if (event.awaiting_verification || event.verification_status === 'menunggu_verifikasi') return 'warn'
  return 'secondary'
}

function activeSurveyUrl(ev: any) {
  return ev.survey_url || `https://kencanaindonesia.co.id/event/survei/${ev.slug || ev.survey_token}`
}

function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

onMounted(() => {
  fetchDashboard()
})
</script>

<template>
  <div class="space-y-5">
    <!-- HEADER HALAMAN -->
    <CorpPageHeader
      eyebrow="Sistem Evaluasi Event (H+90)"
      title="Dashboard Evaluasi Event Kencana"
      description="Pantau anggaran, hasil kegiatan, survei QR peserta, dan keputusan kelayakan event cabang."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events/dashboard' },
        { label: 'Dashboard Evaluasi' }
      ]"
    >
      <template #actions>
        <Button
          v-if="selectedEventId"
          label="Cetak A4"
          icon="pi pi-print"
          severity="secondary"
          outlined
          size="small"
          @click="router.push(`/events/print/${selectedEventId}`)"
        />
        <Button
          v-if="selectedEventId"
          label="Hasil Survei"
          icon="pi pi-eye"
          severity="contrast"
          size="small"
          @click="showSurveyPreviewModal = true"
        />
        <Button
          v-if="canCreate"
          label="Pengajuan Event Baru"
          icon="pi pi-plus"
          size="small"
          @click="showCreateModal = true"
        />
        <Button
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          :loading="loading"
          v-tooltip.top="'Segarkan data terbaru'"
          @click="fetchDashboard"
        />
      </template>

      <template #filters>
        <div class="flex flex-wrap items-center gap-3">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Portofolio:</span>
          <SelectButton
            :modelValue="selectedPortfolio"
            :options="portfolioOptions"
            optionLabel="label"
            optionValue="key"
            :allowEmpty="false"
            size="small"
            @update:modelValue="onPortfolioChange"
          />
        </div>
      </template>
    </CorpPageHeader>

    <!-- BUTUH TINDAKAN -->
    <Card v-if="actionableEvents.length > 0">
      <template #title>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-sm font-semibold text-slate-900 dark:text-white">Butuh Tindakan</span>
            <Tag :value="`${actionableEvents.length} event`" severity="warn" class="!text-[10px]" />
          </div>
          <Button label="Lihat Semua" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/events')" />
        </div>
      </template>
      <template #content>
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div v-for="event in actionableEvents" :key="event.id" class="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <div class="min-w-0">
              <div class="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">{{ event.name || event.code }}</div>
              <div class="text-[11px] text-slate-500 mt-0.5 dark:text-slate-400">{{ event.lokasi || event.location || '-' }} &middot; {{ event.code }}</div>
            </div>
            <Tag :value="getActionLabel(event)" :severity="getActionSeverity(event)" class="!text-[10px] shrink-0" />
          </div>
        </div>
      </template>
    </Card>

    <!-- LOADING STATE -->
    <CorpLoadingState v-if="loading" message="Memuat data evaluasi event..." />

    <!-- KONTEN DASHBOARD UTAMA -->
    <template v-else-if="dashboardData">
      <!-- 4 KARTU KPI UTAMA -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <CorpKpiCard
          label="Event Terverifikasi"
          :value="dashboardData.kpi.verified_events"
          :unit="`dari ${dashboardData.kpi.total_events} event`"
          context="Laporan kegiatan resmi divalidasi Marketing"
          accent="success"
        />
        <CorpKpiCard
          label="Menunggu Verifikasi"
          :value="dashboardData.kpi.pending_verification"
          :unit="dashboardData.kpi.correction_needed > 0 ? `(${dashboardData.kpi.correction_needed} revisi)` : 'antrean'"
          context="Laporan cabang dalam antrean pemeriksaan"
          accent="warning"
        />
        <CorpKpiCard
          label="Total Realisasi Biaya"
          :value="formatRupiahShort(dashboardData.kpi.verified_actual_cost)"
          :context="`Total rencana anggaran: ${formatRupiahShort(dashboardData.kpi.total_budget)}`"
          accent="navy"
        />
        <CorpKpiCard
          label="Realisasi Omzet (H+90)"
          :value="formatRupiahShort(dashboardData.kpi.verified_revenue)"
          context="Penjualan terverifikasi berdasarkan bukti faktur"
          accent="orange"
        />
      </div>

      <!-- PEMILIHAN EVENT -->
      <Card>
        <template #content>
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="min-w-0">
              <span class="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                Event Terpilih untuk Evaluasi
              </span>
              <h2 class="text-base font-semibold text-slate-900 dark:text-white mt-0.5 truncate m-0">
                {{ dashboardData.selected_event ? dashboardData.selected_event.name : 'Silakan pilih salah satu event' }}
              </h2>
              <div v-if="dashboardData.selected_event" class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
                Kode: <span class="font-medium font-mono text-slate-800 dark:text-slate-200">{{ dashboardData.selected_event.code }}</span> &bull; Cabang: {{ dashboardData.selected_event.branch?.name || '-' }}
              </div>
            </div>

            <Select
              :modelValue="selectedEventId"
              :options="eventSelectOptions"
              optionLabel="displayLabel"
              optionValue="id"
              filter
              filterPlaceholder="Ketik kode atau nama event..."
              placeholder="Pilih event yang akan ditinjau..."
              size="small"
              class="w-full md:w-96 text-slate-800 dark:text-slate-100"
              @update:modelValue="(val) => val && selectEvent(val)"
            >
              <template #option="{ option }">
                <div class="flex items-center justify-between gap-2 w-full text-xs">
                  <div class="truncate">
                    <span class="font-mono font-medium">{{ option.code }}</span>
                    <span class="mx-1">&bull;</span>
                    <span>{{ option.name }}</span>
                    <div class="text-[10px] text-slate-400">{{ option.event_date_formatted }}</div>
                  </div>
                  <CorpStatusBadge :label="option.goal_label" :variant="option.is_verified ? 'success' : 'warning'" />
                </div>
              </template>
            </Select>
          </div>

          <div v-if="quickEventOptions.length > 0" class="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span class="text-[11px] font-medium text-slate-500 mr-1 dark:text-slate-400">Akses Cepat:</span>
            <Button
              v-for="q in quickEventOptions"
              :key="q.id"
              :label="`${q.code} · ${q.name}`"
              :severity="selectedEventId === q.id ? 'contrast' : 'secondary'"
              :outlined="selectedEventId !== q.id"
              size="small"
              @click="selectEvent(q.id)"
            />
          </div>
        </template>
      </Card>

      <!-- KONTEN DETAIL EVENT TERPILIH -->
      <template v-if="dashboardData.selected_event && dashboardData.evaluation">
        <!-- REKOMENDASI EVALUASI -->
        <Card>
          <template #title>
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div class="text-sm font-semibold text-slate-900 dark:text-white">Kelayakan Event untuk Diikuti Kembali</div>
                <div class="text-xs font-normal text-slate-500 dark:text-slate-400">Rekomendasi Sistem Evaluasi Event</div>
              </div>
              <CorpStatusBadge
                :label="dashboardData.evaluation.recommendation_label"
                :variant="
                  dashboardData.evaluation.recommendation === 'layak_diikuti_lagi'
                    ? 'success'
                    : dashboardData.evaluation.recommendation === 'perlu_evaluasi'
                    ? 'warning'
                    : dashboardData.evaluation.recommendation === 'tidak_layak'
                    ? 'danger'
                    : 'neutral'
                "
              />
            </div>
          </template>
          <template #content>
            <div class="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <span class="font-medium text-slate-800 dark:text-slate-200">Ringkasan Sistem:</span> {{ dashboardData.evaluation.recommendation_reason }}
            </div>

            <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div class="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-md border border-slate-200 dark:border-slate-700">
                <span class="text-[11px] font-medium text-slate-500 block dark:text-slate-400">Status Anggaran</span>
                <span class="text-xs font-semibold mt-1 block" :class="dashboardData.evaluation.cost.status === 'hemat_atau_sesuai' ? 'text-emerald-600' : 'text-red-600'">
                  {{ dashboardData.evaluation.cost.status_label }}
                </span>
                <span class="text-[11px] text-slate-500 block mt-0.5 tabular-nums dark:text-slate-400">
                  Realisasi: {{ formatRupiahShort(dashboardData.evaluation.cost.total_actual) }}
                </span>
              </div>

              <div class="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-md border border-slate-200 dark:border-slate-700">
                <span class="text-[11px] font-medium text-slate-500 block dark:text-slate-400">Respon Survei Pengunjung</span>
                <span class="text-xs font-semibold mt-1 block" :class="dashboardData.evaluation.survey.is_sufficient ? 'text-emerald-600' : 'text-amber-600'">
                  {{ dashboardData.evaluation.survey.collected }} Responden ({{ dashboardData.evaluation.survey.is_sufficient ? 'Memadai' : 'Kurang' }})
                </span>
                <span class="text-[11px] text-slate-500 block mt-0.5 tabular-nums dark:text-slate-400">
                  Relevansi audiens: {{ dashboardData.evaluation.survey.relevance_pct ?? '-' }}%
                </span>
              </div>

              <div class="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-md border border-slate-200 dark:border-slate-700">
                <span class="text-[11px] font-medium text-slate-500 block dark:text-slate-400">Target {{ dashboardData.selected_event.goal_label }}</span>
                <span class="text-xs font-semibold mt-1 block" :class="dashboardData.evaluation.goal_result?.passed ? 'text-emerald-600' : 'text-amber-600'">
                  {{ dashboardData.evaluation.goal_result?.passed ? 'Target Tercapai' : 'Belum Memenuhi Target' }}
                </span>
                <span class="text-[11px] text-slate-500 block mt-0.5 truncate tabular-nums dark:text-slate-400">
                  {{ dashboardData.selected_event.goal === 'sales' ? `Omzet: ${formatRupiahShort(dashboardData.evaluation.goal_result?.revenue)}` : 'Evaluasi survei & audiens' }}
                </span>
              </div>
            </div>
          </template>
        </Card>

        <!-- TAB NAVIGASI RINCIAN -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <Tabs v-model:value="activeTab" scrollable>
            <TabList>
              <Tab value="summary" class="flex items-center gap-2 text-xs">
                <i class="pi pi-file text-xs" />
                <span>1. Ringkasan Acara</span>
              </Tab>
              <Tab value="finance" class="flex items-center gap-2 text-xs">
                <i class="pi pi-dollar text-xs" />
                <span>2. Keuangan &amp; Anggaran</span>
              </Tab>
              <Tab value="results" class="flex items-center gap-2 text-xs">
                <i class="pi pi-bullseye text-xs" />
                <span>3. Hasil &amp; Survei QR</span>
              </Tab>
              <Tab value="decision" class="flex items-center gap-2 text-xs">
                <i class="pi pi-check-square text-xs" />
                <span>4. Keputusan &amp; Verifikasi</span>
              </Tab>
            </TabList>

            <TabPanels class="!p-5">
              <!-- TAB 1: RINGKASAN -->
              <TabPanel value="summary">
                <div class="space-y-4">
                  <div class="text-sm font-semibold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
                    Informasi Lengkap Event: {{ dashboardData.selected_event.name }}
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span class="text-[11px] font-medium text-slate-500 uppercase block dark:text-slate-400">Kode Resmi Event</span>
                      <span class="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100 mt-1 block">{{ dashboardData.selected_event.code }}</span>
                    </div>
                    <div>
                      <span class="text-[11px] font-medium text-slate-500 uppercase block dark:text-slate-400">Cabang Pelaksana</span>
                      <span class="text-sm font-medium text-slate-900 dark:text-slate-100 mt-1 block">{{ dashboardData.selected_event.branch?.name || '-' }} ({{ dashboardData.selected_event.branch?.city || '-' }})</span>
                    </div>
                    <div>
                      <span class="text-[11px] font-medium text-slate-500 uppercase block dark:text-slate-400">Tanggal Acara</span>
                      <span class="text-sm font-medium text-slate-900 dark:text-slate-100 mt-1 block tabular-nums">{{ dashboardData.selected_event.event_date_formatted }}</span>
                    </div>
                    <div>
                      <span class="text-[11px] font-medium text-slate-500 uppercase block dark:text-slate-400">Penanggung Jawab (PIC)</span>
                      <span class="text-sm font-medium text-slate-900 dark:text-slate-100 mt-1 block">{{ dashboardData.selected_event.pic_name || 'Tim Marketing Cabang' }}</span>
                    </div>
                    <div>
                      <span class="text-[11px] font-medium text-slate-500 uppercase block dark:text-slate-400">Tujuan Pokok Kegiatan</span>
                      <div class="mt-1"><CorpStatusBadge :label="dashboardData.selected_event.goal_label" variant="navy" /></div>
                    </div>
                    <div>
                      <span class="text-[11px] font-medium text-slate-500 uppercase block dark:text-slate-400">Status Verifikasi Marketing</span>
                      <div class="mt-1">
                        <CorpStatusBadge
                          :label="dashboardData.selected_event.verification_status_label"
                          :variant="dashboardData.selected_event.verification_status === 'terverifikasi' ? 'success' : dashboardData.selected_event.verification_status === 'belum_diperiksa' ? 'warning' : 'danger'"
                        />
                      </div>
                    </div>
                  </div>

                  <Message v-if="dashboardData.evaluation.flags.follow_ups?.length" severity="warn">
                    <div class="text-xs space-y-1">
                      <div class="font-semibold uppercase">Catatan &amp; Tindak Lanjut</div>
                      <ul class="list-disc list-inside space-y-0.5 pl-1">
                        <li v-for="(item, idx) in dashboardData.evaluation.flags.follow_ups" :key="idx">{{ item }}</li>
                      </ul>
                    </div>
                  </Message>
                </div>
              </TabPanel>

              <!-- TAB 2: KEUANGAN -->
              <TabPanel value="finance">
                <div class="space-y-4">
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <CorpKpiCard
                      label="Total Rencana Anggaran"
                      :value="formatRupiah(dashboardData.evaluation.cost.total_budget)"
                      context="Gabungan proposal + anggaran tim cabang"
                      accent="navy"
                    />
                    <CorpKpiCard
                      label="Total Pengeluaran Nyata"
                      :value="formatRupiah(dashboardData.evaluation.cost.total_actual)"
                      context="Biaya riil yang benar-benar dikeluarkan"
                      accent="orange"
                    />
                    <CorpKpiCard
                      label="Selisih Anggaran"
                      :value="formatRupiah(dashboardData.evaluation.cost.budget_gap)"
                      :context="(dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'Realisasi sesuai rencana' : 'Realisasi melebihi anggaran'"
                      :accent="(dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'success' : 'danger'"
                    />
                  </div>

                  <div class="divide-y divide-slate-100 dark:divide-slate-800 text-xs border border-slate-200 dark:border-slate-800 rounded-md p-4">
                    <div class="flex justify-between items-center py-3">
                      <div>
                        <span class="font-medium text-slate-800 dark:text-slate-200 block">Biaya Proposal (Penyelenggara)</span>
                        <span class="text-slate-500 dark:text-slate-400">Biaya sewa stan/booth atau kepesertaan tetap</span>
                      </div>
                      <span class="font-medium tabular-nums">{{ formatRupiah(dashboardData.evaluation.cost.proposal_cost) }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3">
                      <div>
                        <span class="font-medium text-slate-800 dark:text-slate-200 block">Rencana Budget Tim Cabang</span>
                        <span class="text-slate-500 dark:text-slate-400">Rencana akomodasi, konsumsi, dan operasional</span>
                      </div>
                      <span class="font-medium tabular-nums">{{ formatRupiah(dashboardData.evaluation.cost.team_budget) }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3">
                      <div>
                        <span class="font-medium text-slate-800 dark:text-slate-200 block">Biaya Aktual Tim Cabang (Realisasi)</span>
                        <span class="text-slate-500 dark:text-slate-400">Berdasarkan nota dan kuitansi laporan</span>
                      </div>
                      <span class="font-medium tabular-nums">{{ formatRupiah(dashboardData.evaluation.cost.actual_team_cost) }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3 bg-slate-50 dark:bg-slate-800/60 px-3 rounded mt-2">
                      <span class="font-semibold text-slate-900 dark:text-white">Total Biaya Keseluruhan</span>
                      <span class="font-semibold text-sm tabular-nums">{{ formatRupiah(dashboardData.evaluation.cost.total_actual) }}</span>
                    </div>
                  </div>
                </div>
              </TabPanel>

              <!-- TAB 3: HASIL & QR SURVEI -->
              <TabPanel value="results">
                <div class="space-y-4">
                  <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <span class="text-[11px] font-medium text-slate-500 uppercase block dark:text-slate-400">Tujuan Utama</span>
                      <div class="text-sm font-semibold text-slate-900 dark:text-white">Capaian Target: {{ dashboardData.selected_event.goal_label }}</div>
                    </div>
                    <CorpStatusBadge
                      v-if="dashboardData.evaluation.goal_result?.passed !== undefined"
                      :label="dashboardData.evaluation.goal_result.passed ? 'Target Tercapai' : 'Target Belum Tercapai'"
                      :variant="dashboardData.evaluation.goal_result.passed ? 'success' : 'danger'"
                    />
                  </div>

                  <div v-if="dashboardData.selected_event.goal === 'sales'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <CorpKpiCard label="Omzet Penjualan (H+90)" :value="formatRupiah(dashboardData.evaluation.goal_result?.revenue)" context="Disertai bukti faktur sah" accent="navy" />
                    <CorpKpiCard
                      label="Rasio Omzet / Biaya Proposal"
                      :value="dashboardData.evaluation.goal_result?.ratio !== null && dashboardData.evaluation.goal_result?.ratio !== undefined ? `${dashboardData.evaluation.goal_result.ratio}x` : 'Menunggu H+90'"
                      context="Standar target Kencana: minimal 10.0x"
                      :accent="(dashboardData.evaluation.goal_result?.ratio ?? 0) >= 10 ? 'success' : 'warning'"
                    />
                    <CorpKpiCard label="Kontak Calon Pembeli (Leads)" :value="dashboardData.selected_event.report?.valid_leads ?? '-'" unit="kontak valid" context="Data calon pembeli pasca-event" />
                  </div>

                  <div v-else-if="dashboardData.selected_event.goal === 'awareness'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <CorpKpiCard
                      label="Ingatan Merek Kencana"
                      :value="dashboardData.evaluation.goal_result?.recall_pct !== null && dashboardData.evaluation.goal_result?.recall_pct !== undefined ? `${dashboardData.evaluation.goal_result.recall_pct}%` : 'Belum Cukup'"
                      context="Target minimal: 50% peserta ingat"
                      :accent="(dashboardData.evaluation.goal_result?.recall_pct ?? 0) >= 50 ? 'success' : 'warning'"
                    />
                    <CorpKpiCard
                      label="Kenaikan Persepsi Kualitas"
                      :value="dashboardData.evaluation.goal_result?.avg_uplift !== null && dashboardData.evaluation.goal_result?.avg_uplift !== undefined ? `+${dashboardData.evaluation.goal_result.avg_uplift}` : 'Belum Cukup'"
                      unit="poin"
                      context="Target minimal naik +0.5 poin"
                      :accent="(dashboardData.evaluation.goal_result?.avg_uplift ?? 0) >= 0.5 ? 'success' : 'warning'"
                    />
                    <CorpKpiCard label="Responden Menyebut Kencana" :value="dashboardData.evaluation.goal_result?.kencana_count ?? 0" unit="orang" context="Menyebut spontan tanpa dipandu" />
                  </div>

                  <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <CorpKpiCard
                      label="Mitra / Pelanggan Hadir"
                      :value="dashboardData.evaluation.goal_result?.partner_count ?? 0"
                      unit="orang"
                      context="Target minimal: 5 partner kunci"
                      :accent="(dashboardData.evaluation.goal_result?.partner_count ?? 0) >= 5 ? 'success' : 'warning'"
                    />
                    <CorpKpiCard
                      label="Skor Hubungan Kemitraan"
                      :value="dashboardData.evaluation.goal_result?.avg_relationship_score !== null && dashboardData.evaluation.goal_result?.avg_relationship_score !== undefined ? `${dashboardData.evaluation.goal_result.avg_relationship_score} / 5.0` : 'Belum Cukup'"
                      context="Target minimal: 4.0 dari 5.0"
                      :accent="(dashboardData.evaluation.goal_result?.avg_relationship_score ?? 0) >= 4.0 ? 'success' : 'warning'"
                    />
                  </div>

                  <div class="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div class="min-w-0">
                      <span class="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Tautan &amp; QR Code Survei Peserta</span>
                      <div class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">Kuesioner Digital Pengunjung Event</div>
                      <div class="mt-2 text-xs font-mono text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 px-3 py-2 rounded border border-slate-200 dark:border-slate-700 break-all">
                        {{ activeSurveyUrl(dashboardData.selected_event) }}
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                      <Button label="Pratinjau Hasil" icon="pi pi-eye" severity="contrast" size="small" @click="showSurveyPreviewModal = true" />
                      <Button
                        :label="copiedLink ? 'Tersalin' : 'Salin Link'"
                        :icon="copiedLink ? 'pi pi-check' : 'pi pi-copy'"
                        severity="secondary"
                        outlined
                        size="small"
                        @click="copySurveyUrl(activeSurveyUrl(dashboardData.selected_event))"
                      />
                      <Button
                        label="Buka Form"
                        icon="pi pi-external-link"
                        severity="secondary"
                        outlined
                        size="small"
                        @click="openExternal(activeSurveyUrl(dashboardData.selected_event))"
                      />
                      <Button
                        label="Lihat QR"
                        icon="pi pi-qrcode"
                        severity="secondary"
                        outlined
                        size="small"
                        @click="showQrModal(activeSurveyUrl(dashboardData.selected_event))"
                      />
                      <Button
                        label="Unduh QR"
                        icon="pi pi-download"
                        size="small"
                        @click="downloadQrCode(activeSurveyUrl(dashboardData.selected_event), dashboardData.selected_event.code)"
                      />
                    </div>
                  </div>
                </div>
              </TabPanel>

              <!-- TAB 4: KEPUTUSAN & VERIFIKASI -->
              <TabPanel value="decision">
                <div class="space-y-5">
                  <div class="p-4 rounded-md border border-slate-200 dark:border-slate-800 space-y-4">
                    <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <span class="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Keputusan Manajemen Puncak</span>
                        <div class="text-sm font-semibold text-slate-900 dark:text-white">Persetujuan &amp; Catatan Keputusan Direksi</div>
                      </div>
                      <CorpStatusBadge v-if="!canDecide" label="Hanya Lihat" variant="neutral" />
                    </div>

                    <form @submit.prevent="handleSaveDecision" class="space-y-4 text-xs">
                      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="flex flex-col gap-1.5">
                          <label class="font-medium text-slate-700 dark:text-slate-300">Keputusan Akhir Direksi</label>
                          <Select
                            v-model="directorDecision"
                            :options="directorDecisionOptions"
                            optionLabel="label"
                            optionValue="value"
                            :disabled="!canDecide || savingDecision"
                            size="small"
                            class="w-full text-slate-800 dark:text-slate-100"
                          />
                        </div>
                        <div class="md:col-span-2 flex flex-col gap-1.5">
                          <label class="font-medium text-slate-700 dark:text-slate-300">Catatan &amp; Arahan Khusus Direksi</label>
                          <InputText
                            v-model="directorNote"
                            placeholder="Contoh: Tahun depan perluas stan dan tambah brosur produk..."
                            :disabled="!canDecide || savingDecision"
                            size="small"
                            class="w-full"
                          />
                        </div>
                      </div>
                      <div v-if="canDecide" class="flex justify-end">
                        <Button
                          type="submit"
                          :label="savingDecision ? 'Menyimpan...' : 'Simpan Keputusan Direksi'"
                          icon="pi pi-save"
                          size="small"
                          :loading="savingDecision"
                          :disabled="!directorDecision"
                        />
                      </div>
                    </form>
                  </div>

                  <div v-if="canVerify" class="p-4 rounded-md border border-slate-200 dark:border-slate-800 space-y-4">
                    <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <span class="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Verifikasi Dokumen</span>
                        <div class="text-sm font-semibold text-slate-900 dark:text-white">Pemeriksaan Berkas &amp; Verifikasi Marketing</div>
                      </div>
                      <CorpStatusBadge label="Marketing / Admin" variant="navy" />
                    </div>

                    <form @submit.prevent="handleSaveVerification" class="space-y-4 text-xs">
                      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="flex flex-col gap-1.5">
                          <label class="font-medium text-slate-700 dark:text-slate-300">Status Verifikasi</label>
                          <Select
                            v-model="verificationStatus"
                            :options="verificationStatusOptions"
                            optionLabel="label"
                            optionValue="value"
                            :disabled="savingVerification"
                            size="small"
                            class="w-full text-slate-800 dark:text-slate-100"
                          />
                        </div>
                        <div class="md:col-span-2 flex flex-col gap-1.5">
                          <label class="font-medium text-slate-700 dark:text-slate-300">Catatan Verifikasi untuk Cabang</label>
                          <InputText
                            v-model="verificationNote"
                            placeholder="Contoh: Bukti faktur penjualan sudah sesuai, laporan disetujui..."
                            :disabled="savingVerification"
                            size="small"
                            class="w-full"
                          />
                        </div>
                      </div>
                      <div class="flex justify-end">
                        <Button
                          type="submit"
                          :label="savingVerification ? 'Menyimpan...' : 'Perbarui Status Verifikasi'"
                          icon="pi pi-check"
                          severity="contrast"
                          size="small"
                          :loading="savingVerification"
                        />
                      </div>
                    </form>
                  </div>
                </div>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </div>
      </template>

      <!-- TABEL 10 EVENT TERBARU -->
      <Card>
        <template #title>
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Daftar 10 Event Terbaru</div>
              <div class="text-xs font-normal text-slate-500 dark:text-slate-400">Klik baris atau tombol Tinjau untuk melihat evaluasi event.</div>
            </div>
            <Button label="Seluruh Master Data Event" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/events')" />
          </div>
        </template>
        <template #content>
          <DataTable
            :value="dashboardData.recent_events"
            size="small"
            stripedRows
            selectionMode="single"
            class="text-xs cursor-pointer"
            @row-click="(e) => selectEvent(e.data.id)"
          >
            <Column field="code" header="Kode">
              <template #body="{ data }">
                <span class="font-mono font-medium text-slate-800 dark:text-slate-200">{{ data.code }}</span>
              </template>
            </Column>
            <Column field="name" header="Nama Acara">
              <template #body="{ data }">
                <span class="font-medium text-slate-900 dark:text-white">{{ data.name }}</span>
              </template>
            </Column>
            <Column field="event_date_formatted" header="Tanggal" />
            <Column field="branch_name" header="Cabang" />
            <Column header="Tujuan">
              <template #body="{ data }">
                <CorpStatusBadge :label="data.goal_label" variant="neutral" />
              </template>
            </Column>
            <Column header="Verifikasi">
              <template #body="{ data }">
                <CorpStatusBadge
                  :label="data.verification_status_label"
                  :variant="data.verification_status === 'terverifikasi' ? 'success' : data.verification_status === 'belum_diperiksa' ? 'warning' : 'danger'"
                />
              </template>
            </Column>
            <Column header="Kelayakan">
              <template #body="{ data }">
                <CorpStatusBadge
                  :label="data.recommendation_label"
                  :variant="data.recommendation === 'layak_diikuti_lagi' ? 'success' : data.recommendation === 'perlu_evaluasi' ? 'warning' : data.recommendation === 'tidak_layak' ? 'danger' : 'neutral'"
                />
              </template>
            </Column>
            <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
              <template #body="{ data }">
                <Button label="Tinjau" size="small" outlined severity="secondary" @click.stop="selectEvent(data.id)" />
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>
    </template>

    <!-- MODAL PENGAJUAN EVENT BARU -->
    <EventCreateModal
      v-if="showCreateModal"
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="fetchDashboard"
    />

    <!-- MODAL PREVIEW QR CODE SURVEI (PrimeVue Dialog) -->
    <Dialog
      v-model:visible="showQrPreviewModal"
      modal
      :header="`QR Code Survei: ${dashboardData?.selected_event?.name || ''}`"
      :style="{ width: '26rem', maxWidth: '95vw' }"
    >
      <div v-if="dashboardData?.selected_event" class="text-center space-y-4 py-2">
        <div class="bg-white p-3 rounded-md border border-slate-200 inline-block dark:bg-slate-900 dark:border-slate-700/80">
          <canvas ref="qrModalCanvas" class="w-52 h-52 block mx-auto"></canvas>
        </div>
        <div class="space-y-1">
          <div class="font-mono text-xs font-semibold text-slate-900 dark:text-slate-200">{{ dashboardData.selected_event.code }}</div>
          <div class="text-[11px] font-mono text-slate-500 break-all px-2 dark:text-slate-400">
            {{ activeSurveyUrl(dashboardData.selected_event) }}
          </div>
        </div>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <Button label="Tutup" severity="secondary" outlined size="small" @click="showQrPreviewModal = false" />
          <Button
            v-if="dashboardData?.selected_event"
            label="Unduh Gambar QR"
            icon="pi pi-download"
            size="small"
            @click="downloadQrCode(activeSurveyUrl(dashboardData.selected_event), dashboardData.selected_event.code)"
          />
        </div>
      </template>
    </Dialog>

    <!-- MODAL PRATINJAU RESPON SURVEI -->
    <EventSurveyPreviewModal
      v-if="showSurveyPreviewModal && dashboardData?.selected_event"
      :is-open="showSurveyPreviewModal"
      :event-id="dashboardData.selected_event.id"
      :event-code="dashboardData.selected_event.code"
      :event-name="dashboardData.selected_event.name"
      @close="showSurveyPreviewModal = false"
    />
  </div>
</template>
