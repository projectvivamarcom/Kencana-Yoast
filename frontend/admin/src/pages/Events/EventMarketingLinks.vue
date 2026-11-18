<script setup lang="ts">
import { ref, onMounted } from 'vue'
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

const loading = ref(true)
const events = ref<any[]>([])
const branches = ref<any[]>([])
const search = ref('')
const selectedBranch = ref('')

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
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-red-100 text-[#E30613]">
            Event Marketing
          </span>
          <span class="text-xs text-slate-500">Tautan Form, Survei & QR Code</span>
        </div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
          Distribusi Survei Peserta & QR Code
        </h1>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Unduh QR code resmi untuk meja registrasi dan bagikan link survei peserta per kode event.
        </p>
      </div>
    </div>

    <!-- Alert Message Toast -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="transform -translate-y-2 opacity-0"
      enter-to-class="transform translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="transform translate-y-0 opacity-100"
      leave-to-class="transform -translate-y-2 opacity-0"
    >
      <div
        v-if="alertMessage"
        class="p-3.5 rounded-2xl text-xs font-medium flex items-center justify-between shadow-sm border"
        :class="{
          'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800': alertMessage.type === 'success',
          'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800': alertMessage.type === 'error',
          'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800': alertMessage.type === 'info',
        }"
      >
        <div class="flex items-center space-x-2">
          <Check v-if="alertMessage.type === 'success'" class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span class="font-medium">{{ alertMessage.text }}</span>
        </div>
        <button @click="alertMessage = null" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold ml-3 text-sm">×</button>
      </div>
    </transition>

    <!-- Instructions Banner -->
    <div class="p-4 bg-slate-900 text-white rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div class="space-y-1 text-xs">
        <p class="font-bold text-sm text-red-400">Panduan Meja Registrasi Event Marketing (Manual Hal 6):</p>
        <p class="text-slate-300">
          • Unduh file gambar dengan penamaan standar: <code class="bg-slate-800 px-2 py-0.5 rounded text-amber-300">QR_SURVEI_[KODE].png</code>
        </p>
        <p class="text-slate-300">
          • Cetak dan letakkan pada meja registrasi, layar presentasi, atau poster event.
        </p>
        <p class="text-slate-300">
          • Setiap responden diverifikasi otomatis 1 email valid per kode event untuk mencegah anomali data.
        </p>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-3 text-xs">
      <div class="relative flex-1 w-full">
        <Search class="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
        <input
          v-model="search"
          @keyup.enter="loadData"
          type="text"
          placeholder="Cari kode atau nama event..."
          class="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
        />
      </div>

      <div class="w-full sm:w-64">
        <select
          v-model="selectedBranch"
          @change="loadData"
          class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
        >
          <option value="">Semua Cabang</option>
          <option v-for="b in branches" :key="b.id" :value="b.id">
            {{ b.name }}
          </option>
        </select>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <div v-if="loading" class="p-12 text-center text-slate-400">
        <RefreshCw class="w-8 h-8 animate-spin mx-auto mb-2 text-[#E30613]" />
        <p class="text-xs">Memuat tautan dan QR survei...</p>
      </div>

      <div v-else-if="events.length === 0" class="p-12 text-center text-slate-400 text-xs">
        Tidak ada event yang ditemukan.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-900/60 text-slate-500 uppercase tracking-wider text-[10px]">
            <tr>
              <th class="p-3">Kode & Event</th>
              <th class="p-3">Cabang & Tanggal</th>
              <th class="p-3">Tautan Publik Survei</th>
              <th class="p-3 text-center">Respon</th>
              <th class="p-3 text-right">Aksi QR & Riset</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="evt in events"
              :key="evt.id"
              class="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition"
            >
              <td class="p-3">
                <span class="font-bold text-slate-900 dark:text-slate-100 font-mono">{{ evt.code }}</span>
                <div class="font-medium text-slate-700 dark:text-slate-300 truncate max-w-xs mt-0.5">
                  {{ evt.name }}
                </div>
              </td>

              <td class="p-3">
                <div class="font-medium text-slate-800 dark:text-slate-200">{{ evt.branch_name }}</div>
                <div class="text-[11px] text-slate-400">{{ evt.event_date_formatted }}</div>
              </td>

              <td class="p-3">
                <div class="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 rounded-xl border border-slate-200/80 max-w-xs">
                  <span class="truncate text-[11px] font-mono text-slate-600 dark:text-slate-300">
                    {{ evt.survey_url }}
                  </span>
                  <button
                    @click="copyLink(evt.id, evt.survey_url)"
                    class="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-500 shrink-0 transition"
                    title="Salin Tautan Survei"
                  >
                    <Check v-if="copiedId === evt.id" class="w-3.5 h-3.5 text-emerald-600" />
                    <Copy v-else class="w-3.5 h-3.5" />
                  </button>
                  <a
                    :href="evt.survey_url"
                    target="_blank"
                    class="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-500 shrink-0 transition"
                    title="Buka Survei di Tab Baru"
                  >
                    <ExternalLink class="w-3.5 h-3.5" />
                  </a>
                </div>
              </td>

              <td class="p-3 text-center">
                <button
                  @click="openSurveyPreview(evt)"
                  class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer"
                  :class="evt.counted_responses_count > 0 
                    ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' 
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'"
                  title="Klik untuk melihat siapa yang mengisi survei"
                >
                  <Eye class="w-3 h-3 mr-1" />
                  {{ evt.counted_responses_count }} valid
                </button>
                <div v-if="evt.responses_count > evt.counted_responses_count" class="text-[10px] text-slate-400 mt-0.5">
                  ({{ evt.responses_count }} total)
                </div>
              </td>

              <td class="p-3 text-right">
                <div class="flex items-center justify-end space-x-1.5">
                  <!-- Pratinjau QR -->
                  <button
                    @click="showQrModal(evt)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition cursor-pointer"
                  >
                    <QrIcon class="w-3.5 h-3.5 mr-1 text-[#E30613]" />
                    Lihat QR
                  </button>

                  <!-- Unduh PNG Langsung -->
                  <button
                    @click="downloadQrImage(evt)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white transition shadow-xs cursor-pointer"
                    title="Unduh PNG Resolusi Tinggi"
                  >
                    <Download class="w-3.5 h-3.5 mr-1" />
                    Unduh PNG
                  </button>

                  <!-- Pratinjau & Unduh Hasil Survei -->
                  <button
                    @click="openSurveyPreview(evt)"
                    class="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition cursor-pointer"
                    title="Lihat siapa yang mengisi dan unduh hasil survei jika sudah sesuai"
                  >
                    <Eye class="w-3.5 h-3.5 mr-1" />
                    Hasil Survei
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Pratinjau QR Code -->
    <div
      v-if="previewQrEvent"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center space-y-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#E30613]">
            QR Code Survei Peserta
          </span>
          <h2 class="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {{ previewQrEvent.code }}
          </h2>
          <p class="text-xs text-slate-500 truncate mt-0.5">
            {{ previewQrEvent.name }}
          </p>
        </div>

        <div class="flex justify-center p-4 bg-white rounded-xl border border-slate-200 shadow-inner">
          <canvas ref="qrCanvas" class="max-w-full h-auto"></canvas>
        </div>

        <p class="text-[11px] text-slate-500">
          Format unduhan otomatis: <strong class="text-slate-800 dark:text-slate-200">QR_SURVEI_{{ previewQrEvent.code }}.png</strong>
        </p>

        <div class="flex items-center space-x-2 pt-2">
          <button
            @click="previewQrEvent = null"
            class="flex-1 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            Tutup
          </button>
          <button
            @click="downloadQrImage(previewQrEvent)"
            class="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-sm transition"
          >
            <Download class="w-3.5 h-3.5 mr-1.5" />
            Unduh PNG
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Pratinjau Respon Survei (Preview Siapa yang Mengisi) -->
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
