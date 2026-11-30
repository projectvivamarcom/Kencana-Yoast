<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X,
  Search,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Users,
  CheckCircle2,
  Clock,
  Building2,
  Phone,
  User,
  AlertCircle
} from 'lucide-vue-next'
import { eventService } from '../../../services/eventService'

const props = defineProps<{
  isOpen: boolean
  eventId: number | null
  eventCode?: string
  eventName?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const loading = ref(false)
const eventData = ref<any | null>(null)
const responses = ref<any[]>([])
const searchQuery = ref('')
const isDownloadingExcel = ref(false)
const isDownloadingCsv = ref(false)
const errorMessage = ref('')

async function fetchResponses() {
  if (!props.eventId) return
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await eventService.getSurveyResponses(props.eventId)
    eventData.value = res.event
    responses.value = res.responses || []
  } catch (err: any) {
    console.error('Failed to load survey responses:', err)
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat data respon survei.'
  } finally {
    loading.value = false
  }
}

watch(
  () => props.isOpen,
  (open) => {
    if (open && props.eventId) {
      searchQuery.value = ''
      fetchResponses()
    } else {
      eventData.value = null
      responses.value = []
    }
  },
  { immediate: true }
)

const filteredResponses = computed(() => {
  if (!responses.value) return []
  if (!searchQuery.value.trim()) return responses.value
  const q = searchQuery.value.toLowerCase()
  return responses.value.filter((r) => {
    return (
      (r.respondent_name && r.respondent_name.toLowerCase().includes(q)) ||
      (r.respondent_organization && r.respondent_organization.toLowerCase().includes(q)) ||
      (r.respondent_phone && r.respondent_phone.toLowerCase().includes(q)) ||
      (r.occupation_category && r.occupation_category.toLowerCase().includes(q)) ||
      (r.unaided_brand_recall && r.unaided_brand_recall.toLowerCase().includes(q))
    )
  })
})

async function handleDownloadExcel() {
  if (!props.eventId) return
  isDownloadingExcel.value = true
  try {
    await eventService.exportSurveyToExcel(props.eventId, props.eventCode, props.eventName)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengunduh file Excel.')
  } finally {
    isDownloadingExcel.value = false
  }
}

async function handleDownloadCsv() {
  if (!props.eventId) return
  isDownloadingCsv.value = true
  try {
    await eventService.exportSurveyToCsv(props.eventId, props.eventCode)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengunduh file CSV.')
  } finally {
    isDownloadingCsv.value = false
  }
}
</script>

<template>
  <div v-if="isOpen" class="corp-modal-backdrop p-3 sm:p-4">
    <div class="corp-modal-panel w-full max-w-5xl flex flex-col max-h-[90vh]">
      <!-- Header Modal -->
      <div class="px-5 py-4 border-b border-[#E0E5EB] dark:border-slate-800 flex items-center justify-between bg-[#F3F5F7] dark:bg-slate-900">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#203B5B] dark:text-slate-300">
              Pratinjau Hasil Survei
            </span>
            <span v-if="eventCode" class="text-xs font-mono font-semibold text-[#64748B]">{{ eventCode }}</span>
          </div>
          <h2 class="text-base font-semibold text-[#263445] dark:text-white mt-0.5">
            {{ eventName || eventData?.name || 'Data Responden Survei Event' }}
          </h2>
          <p v-if="eventData" class="text-xs text-[#64748B] mt-0.5">
            Cabang: <strong>{{ eventData.branch }}</strong> &bull; Tanggal: {{ eventData.event_date }} &bull; Tujuan: {{ eventData.goal }}
          </p>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-md text-[#64748B] hover:bg-white cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Status Bar -->
      <div v-if="eventData" class="px-5 py-3 bg-white dark:bg-slate-900 border-b border-[#E0E5EB] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-3 text-[#64748B]">
          <span>Total Masuk: <strong class="text-[#263445] dark:text-white tabular-nums">{{ eventData.total_responses }}</strong></span>
          <span>&bull;</span>
          <span>Valid: <strong class="text-emerald-700 dark:text-emerald-300 tabular-nums">{{ eventData.valid_responses }}</strong></span>
          <span>&bull;</span>
          <span>Duplikat/Anomali: <strong class="text-amber-700 dark:text-amber-300 tabular-nums">{{ eventData.duplicate_responses }}</strong></span>
          <span>&bull;</span>
          <span>Relevansi: <strong class="text-[#263445] dark:text-white tabular-nums">{{ eventData.relevance_pct }}%</strong></span>
        </div>

        <div class="relative w-full sm:w-64">
          <Search class="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#64748B]" />
          <input v-model="searchQuery" type="text" placeholder="Cari nama, instansi, no hp..." class="corp-input pl-8 text-slate-800 dark:text-slate-100" />
        </div>
      </div>

      <!-- Table Area -->
      <div class="flex-1 overflow-y-auto p-5 bg-[#F3F5F7]/60 dark:bg-slate-900/40">
        <div v-if="loading" class="py-12 text-center text-[#64748B]">
          <RefreshCw class="w-6 h-6 animate-spin mx-auto mb-2 text-[#203B5B]" />
          <p class="text-xs font-medium">Memuat daftar responden...</p>
        </div>

        <div v-else-if="errorMessage" class="p-5 text-center text-red-700 bg-red-50 rounded-md border border-red-200 text-xs dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
          <AlertCircle class="w-6 h-6 mx-auto mb-1.5" />
          <p class="font-semibold">{{ errorMessage }}</p>
          <button @click="fetchResponses" class="corp-btn-secondary mt-3">Coba Lagi</button>
        </div>

        <div v-else-if="responses.length === 0" class="py-12 text-center text-[#64748B] text-xs">
          <Users class="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p class="font-semibold text-[#263445] dark:text-slate-200">Belum Ada Respon Survei</p>
          <p class="mt-1">Bagikan QR Code atau tautan survei kepada pengunjung.</p>
        </div>

        <div v-else-if="filteredResponses.length === 0" class="py-10 text-center text-[#64748B] text-xs">
          Tidak ditemukan responden yang cocok dengan "{{ searchQuery }}".
        </div>

        <div v-else class="corp-surface overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="corp-table-head">
              <tr>
                <th class="py-2.5 px-3 w-10 text-center">No</th>
                <th class="py-2.5 px-3">Nama &amp; Kontak</th>
                <th class="py-2.5 px-3">Instansi / Profesi</th>
                <th class="py-2.5 px-3">Validasi</th>
                <th class="py-2.5 px-3">Brand Recall</th>
                <th class="py-2.5 px-3">Kemitraan</th>
                <th class="py-2.5 px-3">Uplift</th>
                <th class="py-2.5 px-3">Waktu Submit</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
              <tr v-for="(resp, idx) in filteredResponses" :key="resp.id" class="hover:bg-[#F3F5F7]/60 dark:hover:bg-slate-800/40">
                <td class="py-2.5 px-3 text-center font-mono text-[#64748B]">{{ idx + 1 }}</td>
                <td class="py-2.5 px-3">
                  <div class="font-semibold text-[#263445] dark:text-white">{{ resp.respondent_name || '-' }}</div>
                  <div class="text-[11px] text-[#64748B] font-mono">{{ resp.respondent_phone || '-' }}</div>
                </td>
                <td class="py-2.5 px-3">
                  <div class="font-medium">{{ resp.respondent_organization || '-' }}</div>
                  <div class="text-[11px] text-[#64748B]">{{ resp.occupation_category || '-' }}</div>
                </td>
                <td class="py-2.5 px-3">
                  <span class="px-2 py-0.5 rounded text-[10px] font-semibold border" :class="resp.counted ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'">
                    {{ resp.status_validasi }}
                  </span>
                  <div v-if="resp.anomaly_note && resp.anomaly_note !== '-'" class="text-[10px] text-red-600 mt-0.5">{{ resp.anomaly_note }}</div>
                </td>
                <td class="py-2.5 px-3">
                  <div class="font-medium">{{ resp.unaided_brand_recall || '-' }}</div>
                  <div class="text-[10px] text-[#64748B]">Sebut Kencana: <strong>{{ resp.brand_recalled_kencana }}</strong></div>
                </td>
                <td class="py-2.5 px-3">{{ resp.relationship_status || '-' }}</td>
                <td class="py-2.5 px-3 font-mono tabular-nums">
                  <strong :class="Number(resp.awareness_uplift) > 0 ? 'text-emerald-600' : ''">{{ resp.awareness_uplift }}</strong>
                  <span class="text-[10px] text-[#64748B] ml-1">({{ resp.awareness_before }}→{{ resp.awareness_after }})</span>
                </td>
                <td class="py-2.5 px-3 text-[#64748B] font-mono text-[11px] whitespace-nowrap">{{ resp.submitted_at }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Footer Modal -->
      <div class="px-5 py-3.5 bg-white dark:bg-slate-900 border-t border-[#E0E5EB] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <span class="text-[#64748B]">
          {{ responses.length > 0 ? 'Periksa data responden di atas sebelum mengunduh.' : 'Belum ada berkas untuk diunduh.' }}
        </span>
        <div class="flex items-center gap-2 shrink-0">
          <button @click="emit('close')" class="corp-btn-secondary">Tutup</button>
          <button @click="handleDownloadCsv" :disabled="isDownloadingCsv || responses.length === 0" class="corp-btn-secondary">
            <RefreshCw v-if="isDownloadingCsv" class="w-3.5 h-3.5 animate-spin" />
            <Download v-else class="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button @click="handleDownloadExcel" :disabled="isDownloadingExcel || responses.length === 0" class="corp-btn-primary">
            <RefreshCw v-if="isDownloadingExcel" class="w-3.5 h-3.5 animate-spin" />
            <FileSpreadsheet v-else class="w-3.5 h-3.5" />
            <span>{{ isDownloadingExcel ? 'Mengunduh...' : 'Unduh Excel (.xlsx)' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
