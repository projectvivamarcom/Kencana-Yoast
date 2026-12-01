<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import QRCode from 'qrcode'
import {
  QrCode as QrIcon,
  Download,
  Copy,
  Check,
  Search,
  ExternalLink,
  FileSpreadsheet,
  RefreshCw,
  Building2,
  Calendar,
  Eye
} from 'lucide-vue-next'
import { eventService } from '../../services/eventService'
import EventSurveyPreviewModal from './components/EventSurveyPreviewModal.vue'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpLoadingState from '../../components/corporate/CorpLoadingState.vue'
import CorpEmptyState from '../../components/corporate/CorpEmptyState.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'

const loading = ref(true)
const events = ref<any[]>([])
const branches = ref<any[]>([])
const search = ref('')
const selectedBranch = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

watch(pageSize, () => {
  currentPage.value = 1
})

const paginatedEvents = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return events.value.slice(start, start + pageSize.value)
})

const copiedId = ref<number | null>(null)
const previewQrEvent = ref<any | null>(null)
const qrCanvas = ref<HTMLCanvasElement | null>(null)

const showSurveyPreview = ref(false)
const selectedSurveyEvent = ref<any | null>(null)

function openSurveyPreview(evt: any) {
  selectedSurveyEvent.value = evt
  showSurveyPreview.value = true
}

const exportingExcelId = ref<number | null>(null)
const exportingCsvId = ref<number | null>(null)
const alertMessage = ref<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)

function showAlert(type: 'success' | 'error' | 'info', text: string) {
  alertMessage.value = { type, text }
  setTimeout(() => {
    alertMessage.value = null
  }, 4000)
}

async function loadData() {
  loading.value = true
  try {
    const res = await eventService.getMarketingLinks({
      search: search.value || undefined,
      branch_id: selectedBranch.value || undefined,
    })
    events.value = res.data
    currentPage.value = 1
  } catch (err) {
    console.error('Failed to load marketing links:', err)
  } finally {
    loading.value = false
  }
}

async function loadBranches() {
  try {
    branches.value = await eventService.getBranches()
  } catch (err) {
    console.error('Failed to load branches:', err)
  }
}

function copyLink(id: number, url: string) {
  navigator.clipboard.writeText(url)
  copiedId.value = id
  setTimeout(() => {
    copiedId.value = null
  }, 2000)
}

async function showQrModal(evt: any) {
  previewQrEvent.value = evt
  setTimeout(async () => {
    if (qrCanvas.value) {
      await QRCode.toCanvas(qrCanvas.value, evt.survey_url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#1e293b',
          light: '#ffffff',
        },
      })
    }
  }, 100)
}

async function downloadQrImage(evt: any) {
  try {
    const dataUrl = await QRCode.toDataURL(evt.survey_url, {
      width: 800,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })

    const link = document.createElement('a')
    link.download = `QR_SURVEI_${evt.code}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (err) {
    console.error('Failed to download QR code:', err)
  }
}

async function exportResponsesExcel(evt: any) {
  exportingExcelId.value = evt.id
  try {
    await eventService.exportSurveyToExcel(evt.id, evt.code, evt.name)
    showAlert('success', `File Excel respon survei untuk event ${evt.code} berhasil diunduh.`)
  } catch (err: any) {
    console.error('Failed to export responses to Excel:', err)
    showAlert('error', err?.response?.data?.message || 'Gagal mengekspor respon survei ke Excel.')
  } finally {
    exportingExcelId.value = null
  }
}

async function exportResponsesCsv(evt: any) {
  exportingCsvId.value = evt.id
  try {
    await eventService.exportSurveyToCsv(evt.id, evt.code)
    showAlert('success', `File CSV respon survei untuk event ${evt.code} berhasil diunduh.`)
  } catch (err: any) {
    console.error('Failed to export responses to CSV:', err)
    showAlert('error', err?.response?.data?.message || 'Gagal mengekspor respon survei ke CSV.')
  } finally {
    exportingCsvId.value = null
  }
}

onMounted(() => {
  loadBranches()
  loadData()
})
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <!-- Header -->
    <CorpPageHeader
      eyebrow="Sistem Evaluasi Event (H+90)"
      title="Distribusi Survei Peserta & QR Code"
      description="Unduh QR code resmi untuk meja registrasi dan bagikan tautan survei peserta per kode event."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events/dashboard' },
        { label: 'Tautan & QR Survei' },
      ]"
    >
      <template #filters>
        <div class="flex flex-col sm:flex-row items-center gap-3 text-xs">
          <div class="relative flex-1 w-full">
            <Search class="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#64748B]" />
            <input
              v-model="search"
              @keyup.enter="loadData"
              type="text"
              placeholder="Cari kode atau nama event..."
              class="corp-input pl-8 text-slate-800 dark:text-slate-100"
            />
          </div>
          <div class="w-full sm:w-64">
            <select v-model="selectedBranch" @change="loadData" class="corp-select w-full text-slate-800 dark:text-slate-100">
              <option value="">Semua Cabang</option>
              <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
            </select>
          </div>
        </div>
      </template>
    </CorpPageHeader>

    <!-- Alert Toast -->
    <div
      v-if="alertMessage"
      class="px-4 py-3 rounded-md text-xs font-medium flex items-center justify-between border"
      :class="{
        'bg-emerald-50 text-emerald-800 border-emerald-200': alertMessage.type === 'success',
        'bg-red-50 text-red-800 border-red-200': alertMessage.type === 'error',
        'bg-[#F3F5F7] text-[#203B5B] border-[#E0E5EB]': alertMessage.type === 'info',
      }"
    >
      <div class="flex items-center gap-2">
        <Check v-if="alertMessage.type === 'success'" class="w-4 h-4 text-emerald-600 shrink-0" />
        <span>{{ alertMessage.text }}</span>
      </div>
      <button @click="alertMessage = null" class="text-[#64748B] hover:text-[#263445] font-semibold ml-3 cursor-pointer">×</button>
    </div>

    <!-- Guidelines Strip -->
    <div class="bg-[#203B5B] text-white rounded-lg p-4 text-xs space-y-1">
      <p class="font-semibold text-white">Panduan Meja Registrasi Event Marketing:</p>
      <p class="text-slate-200">• Format file gambar standar: <code class="bg-white/15 px-1.5 py-0.5 rounded font-mono dark:bg-slate-900">QR_SURVEI_[KODE].png</code></p>
      <p class="text-slate-200">• Cetak pada meja registrasi atau layar presentasi. Setiap responden diverifikasi 1 email valid per kode event.</p>
    </div>

    <!-- Table -->
    <CorpLoadingState v-if="loading" message="Memuat tautan dan QR survei..." />

    <div v-else class="corp-surface overflow-hidden">
      <CorpEmptyState v-if="events.length === 0" title="Tidak ada event ditemukan" description="Coba sesuaikan pencarian atau filter cabang." />

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="corp-table-head">
            <tr>
              <th class="p-3.5">Kode &amp; Event</th>
              <th class="p-3.5">Cabang &amp; Tanggal</th>
              <th class="p-3.5">Tautan Publik Survei</th>
              <th class="p-3.5 text-center">Respon</th>
              <th class="p-3.5 text-right">Aksi QR &amp; Riset</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr v-for="evt in paginatedEvents" :key="evt.id" class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors">
              <td class="p-3.5">
                <span class="font-semibold font-mono text-[#203B5B] dark:text-slate-200">{{ evt.code }}</span>
                <div class="font-medium text-[#263445] dark:text-slate-300 truncate max-w-xs mt-0.5">{{ evt.name }}</div>
              </td>

              <td class="p-3.5">
                <div class="font-medium text-[#263445] dark:text-slate-200">{{ evt.branch_name }}</div>
                <div class="text-[11px] text-[#64748B] tabular-nums">{{ evt.event_date_formatted }}</div>
              </td>

              <td class="p-3.5">
                <div class="flex items-center gap-1.5 bg-[#F3F5F7] dark:bg-slate-800 px-2.5 py-1.5 rounded-md border border-[#E0E5EB] dark:border-slate-700 max-w-xs">
                  <span class="truncate text-[11px] font-mono text-[#263445] dark:text-slate-300">{{ evt.survey_url }}</span>
                  <button @click="copyLink(evt.id, evt.survey_url)" class="p-1 rounded hover:bg-white text-[#64748B] shrink-0 cursor-pointer" title="Salin Tautan">
                    <Check v-if="copiedId === evt.id" class="w-3.5 h-3.5 text-emerald-600" />
                    <Copy v-else class="w-3.5 h-3.5" />
                  </button>
                  <a :href="evt.survey_url" target="_blank" class="p-1 rounded hover:bg-white text-[#64748B] shrink-0" title="Buka di Tab Baru">
                    <ExternalLink class="w-3.5 h-3.5" />
                  </a>
                </div>
              </td>

              <td class="p-3.5 text-center">
                <button @click="openSurveyPreview(evt)" class="cursor-pointer">
                  <CorpStatusBadge :label="`${evt.counted_responses_count} valid`" :variant="evt.counted_responses_count > 0 ? 'success' : 'neutral'" />
                </button>
                <div v-if="evt.responses_count > evt.counted_responses_count" class="text-[10px] text-[#64748B] mt-0.5">
                  ({{ evt.responses_count }} total)
                </div>
              </td>

              <td class="p-3.5 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button @click="showQrModal(evt)" class="corp-btn-secondary py-1 px-2.5">
                    <QrIcon class="w-3.5 h-3.5" />
                    <span>QR</span>
                  </button>
                  <button @click="downloadQrImage(evt)" class="corp-btn-primary py-1 px-2.5">
                    <Download class="w-3.5 h-3.5" />
                    <span>PNG</span>
                  </button>
                  <button @click="openSurveyPreview(evt)" class="corp-btn-navy py-1 px-2.5">
                    <Eye class="w-3.5 h-3.5" />
                    <span>Hasil</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-if="events.length > 0"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="events.length"
      />
    </div>

    <!-- Modal Pratinjau QR Code -->
    <div v-if="previewQrEvent" class="corp-modal-backdrop">
      <div class="corp-modal-panel w-full max-w-sm p-5 text-center space-y-4">
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">QR Code Survei Peserta</span>
          <h2 class="text-sm font-semibold text-[#263445] dark:text-white mt-0.5 font-mono">{{ previewQrEvent.code }}</h2>
          <p class="text-xs text-[#64748B] truncate mt-0.5">{{ previewQrEvent.name }}</p>
        </div>

        <div class="flex justify-center p-3 bg-white rounded-md border border-[#E0E5EB] dark:bg-slate-900 dark:border-slate-700/80">
          <canvas ref="qrCanvas" class="max-w-full h-auto"></canvas>
        </div>

        <p class="text-[11px] text-[#64748B]">
          Format unduhan: <strong class="text-[#263445] dark:text-slate-200 font-mono">QR_SURVEI_{{ previewQrEvent.code }}.png</strong>
        </p>

        <div class="flex items-center gap-2 pt-1">
          <button @click="previewQrEvent = null" class="corp-btn-secondary flex-1">Tutup</button>
          <button @click="downloadQrImage(previewQrEvent)" class="corp-btn-primary flex-1">
            <Download class="w-3.5 h-3.5" />
            <span>Unduh PNG</span>
          </button>
        </div>
      </div>
    </div>

    <EventSurveyPreviewModal
      v-if="showSurveyPreview && selectedSurveyEvent"
      :is-open="showSurveyPreview"
      :event-id="selectedSurveyEvent.id"
      :event-code="selectedSurveyEvent.code"
      :event-name="selectedSurveyEvent.name"
      @close="showSurveyPreview = false"
    />
  </div>
</template>
