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
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs"
  >
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
      
      <!-- Header Modal -->
      <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/80">
        <div>
          <div class="flex items-center space-x-2">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-red-100 text-[#E30613] dark:bg-red-950/60 dark:text-red-300">
              Pratinjau Hasil Survei
            </span>
            <span v-if="eventCode" class="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
              {{ eventCode }}
            </span>
          </div>
          <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
            {{ eventName || eventData?.name || 'Data Responden Survei Event' }}
          </h2>
          <p v-if="eventData" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cabang: <strong>{{ eventData.branch }}</strong> &bull; Tanggal: {{ eventData.event_date }} &bull; Tujuan: {{ eventData.goal }}
          </p>
        </div>

        <button
          @click="emit('close')"
          class="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Ringkasan Metrik / Status Bar -->
      <div v-if="eventData" class="px-6 py-3 bg-white dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center space-x-1.5">
            <Users class="w-4 h-4 text-slate-400" />
            <span class="text-slate-500">Total Masuk:</span>
            <strong class="text-slate-800 dark:text-slate-200 font-bold">{{ eventData.total_responses }} Orang</strong>
          </div>
          <span class="text-slate-300 dark:text-slate-700">&bull;</span>
          <div class="flex items-center space-x-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span class="text-slate-500">Valid (Dihitung):</span>
            <strong class="text-emerald-700 dark:text-emerald-300 font-bold">{{ eventData.valid_responses }}</strong>
          </div>
          <span class="text-slate-300 dark:text-slate-700">&bull;</span>
          <div class="flex items-center space-x-1.5">
            <span class="w-2 h-2 rounded-full bg-amber-500"></span>
            <span class="text-slate-500">Duplikat / Anomali:</span>
            <strong class="text-amber-700 dark:text-amber-300 font-bold">{{ eventData.duplicate_responses }}</strong>
          </div>
          <span class="text-slate-300 dark:text-slate-700">&bull;</span>
          <div class="flex items-center space-x-1.5">
            <span class="text-slate-500">Relevansi Sasaran:</span>
            <strong class="text-slate-800 dark:text-slate-200 font-bold">{{ eventData.relevance_pct }}%</strong>
          </div>
        </div>

        <!-- Kolom Pencarian Cepat -->
        <div class="relative w-full sm:w-64">
          <Search class="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama, instansi, no hp..."
            class="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E30613]"
          />
        </div>
      </div>

      <!-- Area Tabel Responden (Scrollable) -->
      <div class="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-900/40">
        
        <!-- Loading State -->
        <div v-if="loading" class="py-16 text-center text-slate-500">
          <RefreshCw class="w-8 h-8 animate-spin mx-auto mb-2 text-[#E30613]" />
          <p class="text-xs font-semibold">Memuat daftar responden...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="errorMessage" class="p-6 text-center text-rose-600 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-800">
          <AlertCircle class="w-8 h-8 mx-auto mb-2" />
          <p class="text-xs font-bold">{{ errorMessage }}</p>
          <button @click="fetchResponses" class="mt-3 px-3 py-1.5 text-xs font-bold bg-white dark:bg-slate-800 rounded-lg border border-slate-200">
            Coba Lagi
          </button>
        </div>

        <!-- Kosong (Belum ada respon) -->
        <div v-else-if="responses.length === 0" class="py-16 text-center text-slate-400">
          <Users class="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
          <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300">Belum Ada Respon Survei</h3>
          <p class="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Belum ada pengunjung yang mengisi kuesioner digital untuk event ini. Bagikan QR Code atau tautan survei kepada pengunjung.
          </p>
        </div>

        <!-- Tidak ada hasil pencarian -->
        <div v-else-if="filteredResponses.length === 0" class="py-12 text-center text-slate-400">
          <Search class="w-8 h-8 mx-auto mb-2 text-slate-300" />
          <p class="text-xs font-semibold">Tidak ditemukan responden yang cocok dengan "{{ searchQuery }}".</p>
        </div>

        <!-- Tabel Data Responden -->
        <div v-else class="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th class="py-3 px-3.5 w-12 text-center">No</th>
                <th class="py-3 px-3.5">Nama & Kontak</th>
                <th class="py-3 px-3.5">Instansi / Profesi</th>
                <th class="py-3 px-3.5">Status Validasi</th>
                <th class="py-3 px-3.5">Unaided Brand Recall</th>
                <th class="py-3 px-3.5">Status Kemitraan</th>
                <th class="py-3 px-3.5">Uplift Pemahaman</th>
                <th class="py-3 px-3.5">Waktu Submit</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr
                v-for="(resp, idx) in filteredResponses"
                :key="resp.id"
                class="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
              >
                <td class="py-3 px-3.5 text-center font-mono text-slate-400">
                  {{ idx + 1 }}
                </td>

                <td class="py-3 px-3.5">
                  <div class="font-bold text-slate-800 dark:text-slate-100">
                    {{ resp.respondent_name || '-' }}
                  </div>
                  <div class="text-[11px] text-slate-500 font-mono mt-0.5">
                    {{ resp.respondent_phone || '-' }}
                  </div>
                </td>

                <td class="py-3 px-3.5">
                  <div class="font-semibold text-slate-700 dark:text-slate-200">
                    {{ resp.respondent_organization || '-' }}
                  </div>
                  <div class="text-[11px] text-slate-400 mt-0.5">
                    {{ resp.occupation_category || '-' }}
                  </div>
                </td>

                <td class="py-3 px-3.5">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold"
                    :class="resp.counted ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'"
                  >
                    {{ resp.status_validasi }}
                  </span>
                  <div v-if="resp.anomaly_note && resp.anomaly_note !== '-'" class="text-[10px] text-rose-500 mt-0.5 italic">
                    {{ resp.anomaly_note }}
                  </div>
                </td>

                <td class="py-3 px-3.5">
                  <div class="font-semibold text-slate-800 dark:text-slate-200">
                    {{ resp.unaided_brand_recall || '-' }}
                  </div>
                  <div class="text-[10px] text-slate-400 mt-0.5">
                    Sebut Kencana: <span class="font-bold text-slate-600 dark:text-slate-300">{{ resp.brand_recalled_kencana }}</span>
                  </div>
                </td>

                <td class="py-3 px-3.5">
                  <span class="text-slate-700 dark:text-slate-300">
                    {{ resp.relationship_status || '-' }}
                  </span>
                </td>

                <td class="py-3 px-3.5">
                  <span class="font-mono font-bold" :class="Number(resp.awareness_uplift) > 0 ? 'text-emerald-600' : 'text-slate-600'">
                    {{ resp.awareness_uplift }}
                  </span>
                  <span class="text-[10px] text-slate-400 ml-1">
                    ({{ resp.awareness_before }} &rarr; {{ resp.awareness_after }})
                  </span>
                </td>

                <td class="py-3 px-3.5 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                  {{ resp.submitted_at }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Footer Modal: Konfirmasi & Tombol Unduh -->
      <div class="px-6 py-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs text-slate-500 dark:text-slate-400">
          <span v-if="responses.length > 0">
            Periksa data responden di atas. Jika data sudah sesuai, klik tombol unduh di samping.
          </span>
          <span v-else>
            Belum ada berkas untuk diunduh.
          </span>
        </div>

        <div class="flex items-center space-x-2 shrink-0">
          <button
            @click="emit('close')"
            class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
          >
            Tutup
          </button>

          <!-- Tombol Unduh CSV -->
          <button
            @click="handleDownloadCsv"
            :disabled="isDownloadingCsv || responses.length === 0"
            class="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition disabled:opacity-50 flex items-center cursor-pointer"
            title="Unduh format CSV"
          >
            <RefreshCw v-if="isDownloadingCsv" class="w-3.5 h-3.5 mr-1.5 animate-spin" />
            <Download v-else class="w-3.5 h-3.5 mr-1.5" />
            <span>CSV</span>
          </button>

          <!-- Tombol Unduh Excel -->
          <button
            @click="handleDownloadExcel"
            :disabled="isDownloadingExcel || responses.length === 0"
            class="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition disabled:opacity-50 flex items-center cursor-pointer"
            title="Unduh seluruh rekap responden ke Microsoft Excel"
          >
            <RefreshCw v-if="isDownloadingExcel" class="w-3.5 h-3.5 mr-1.5 animate-spin" />
            <FileSpreadsheet v-else class="w-3.5 h-3.5 mr-1.5" />
            <span>{{ isDownloadingExcel ? 'Mengunduh...' : 'Unduh Excel (.xlsx)' }}</span>
          </button>
        </div>
      </div>

    </div>
  </div>
</template>
