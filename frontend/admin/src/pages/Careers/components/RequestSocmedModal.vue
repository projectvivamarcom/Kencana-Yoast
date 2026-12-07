<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import {
  X,
  Share2,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  Layers,
  Send
} from 'lucide-vue-next'
import type { JobPosting } from '../types/career.types'
import { socmedApi } from '../../../services/socmedApi'
import { filterPillarsByAccount } from '../../../utils/socmedPillars'

const props = defineProps<{
  isOpen: boolean
  job: JobPosting | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'success', message: string): void
}>()

const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const pillars = ref<any[]>([])
const accounts = ref<any[]>([])

const form = reactive({
  platform: 'instagram',
  account_id: '' as string | number,
  format: 'Feed Poster (1:1 / 4:5)',
  pillar_id: '' as string | number,
  priority: 'normal',
  deadline_at: '',
  planned_post_at: '',
  title: '',
  objective: '',
  brief: '',
  caption: '',
})

// Generate formatted brief from job details
function generateBriefAndCaption(job: JobPosting) {
  const reqs = Array.isArray(job.requirements) 
    ? job.requirements.join('\n• ') 
    : (job.requirements || '- Tidak ada kualifikasi spesifik -')

  const resps = Array.isArray(job.responsibilities)
    ? job.responsibilities.join('\n• ')
    : (job.responsibilities || '')

  const applyUrl = `https://kencana.id/karir/${job.slug || job.id}`

  const generatedBrief = `[BRIEF DESAIN LOWONGAN KERJA]
Posisi: ${job.title}
Departemen: ${job.department || 'Umum'}
Penempatan: ${job.location || 'Semua Cabang'}
Tipe Pekerjaan: ${job.type}
Pendidikan: ${job.education_level || 'Semua Jurusan'}
Pengalaman: ${job.experience_level || 'Fresh Graduate / Berpengalaman'}

KUALIFIKASI KUNCI:
• ${reqs}

${resps ? `TANGGUNG JAWAB UTAMA:\n• ${resps}\n` : ''}
CALL TO ACTION (CTA):
Apply online di: ${applyUrl}
Format Desain: Logo Kencana jelas, branding merah-putih kokoh SNI, foto representatif pekerja/kantor modern.`

  const generatedCaption = `📢 WE ARE HIRING! 🇮🇩
PT Kencana Maju Bersama membuka kesempatan bagi talenta terbaik untuk bergabung bersama kami sebagai:

💼 ${job.title}
📍 Penempatan: ${job.location || 'Surabaya / Seluruh Cabang'}

Kualifikasi:
• ${reqs.length > 250 ? reqs.substring(0, 250) + '...' : reqs}

Tertarik bergabung dengan keluarga besar pelopor baja ringan berkualitas SNI?
Daftarkan diri Anda sekarang melalui link resmi:
🔗 ${applyUrl}

#LokerKencana #LowonganKerja #KarirKencana #Hiring #LokerIndonesia #BajaRinganSNI`

  return { generatedBrief, generatedCaption, applyUrl }
}

function initDefaultDates() {
  const now = new Date()
  
  // Deadline desain: 3 hari dari sekarang
  const deadline = new Date(now)
  deadline.setDate(deadline.getDate() + 3)
  form.deadline_at = deadline.toISOString().split('T')[0]

  // Target posting: 4 hari dari sekarang
  const postDate = new Date(now)
  postDate.setDate(postDate.getDate() + 4)
  form.planned_post_at = postDate.toISOString().split('T')[0]
}

const filteredAccountsByPlatform = computed(() => {
  const plat = (form.platform || '').toLowerCase()
  return accounts.value.filter(a => !plat || a.platform?.toLowerCase() === plat)
})

const filteredPillars = computed(() =>
  filterPillarsByAccount(pillars.value, form.account_id, form.platform, accounts.value)
)

watch(() => form.platform, () => {
  const list = filteredAccountsByPlatform.value
  if (!list.some(a => Number(a.id) === Number(form.account_id))) {
    form.account_id = list[0]?.id ?? ''
  }
})

watch(filteredPillars, (list) => {
  if (!list.some(p => Number(p.id) === Number(form.pillar_id))) {
    const defaultPillar = list.find(p => p.code?.toLowerCase() === 'informasi' || p.code?.toLowerCase() === 'promosi')
    form.pillar_id = defaultPillar?.id ?? list[0]?.id ?? ''
  }
})

async function fetchPillars() {
  try {
    const [pRes, aRes] = await Promise.all([
      socmedApi.getPillars(),
      socmedApi.getAccounts().catch(() => [])
    ])
    pillars.value = pRes || []
    accounts.value = aRes || []
    if (!form.account_id && filteredAccountsByPlatform.value.length > 0) {
      form.account_id = filteredAccountsByPlatform.value[0].id
    }
    const list = filteredPillars.value
    const defaultPillar = list.find(p => p.code?.toLowerCase() === 'informasi' || p.code?.toLowerCase() === 'promosi')
    if (defaultPillar) {
      form.pillar_id = defaultPillar.id
    } else if (list.length > 0) {
      form.pillar_id = list[0].id
    }
  } catch (e) {
    console.error('Gagal mengambil content pillars:', e)
  }
}

watch(
  () => props.job,
  (newJob) => {
    if (newJob) {
      initDefaultDates()
      const { generatedBrief, generatedCaption } = generateBriefAndCaption(newJob)
      form.title = `[Loker] ${newJob.title} - ${newJob.department || 'Kencana'}`
      form.objective = `Merekrut kandidat berkualitas untuk posisi ${newJob.title} (${newJob.location || 'Indonesia'}) via media sosial.`
      form.brief = generatedBrief
      form.caption = generatedCaption
      form.platform = 'instagram'
      form.format = 'Feed Poster (1:1 / 4:5)'
      form.priority = 'normal'
    }
  },
  { immediate: true }
)

onMounted(() => {
  fetchPillars()
})

async function submitRequest() {
  if (!props.job) return
  if (!form.title.trim() || !form.brief.trim() || !form.deadline_at) {
    errorMessage.value = 'Harap lengkapi judul, brief, dan deadline pengerjaan.'
    return
  }

  isSubmitting.value = true
  errorMessage.value = null

  try {
    const payload = {
      content_type: 'organik',
      platform: form.platform,
      account_id: form.account_id ? Number(form.account_id) : null,
      format: form.format,
      pillar_id: form.pillar_id ? Number(form.pillar_id) : null,
      priority: form.priority,
      deadline_at: form.deadline_at,
      planned_post_at: form.planned_post_at || null,
      title: form.title,
      objective: form.objective,
      brief: form.brief,
      caption: form.caption,
      target_product: 'Rekrutmen & Karir Kencana',
      headline: `LOWONGAN KERJA: ${props.job.title.toUpperCase()}`,
      subheadline: props.job.location ? `Penempatan: ${props.job.location}` : 'PT Kencana Maju Bersama',
    }

    await socmedApi.createRequest(payload)
    emit('success', `Berhasil mengirim request materi loker "${props.job.title}" ke Tim Produksi Medsos!`)
    emit('close')
  } catch (e: any) {
    errorMessage.value = e.response?.data?.message || e.message || 'Gagal mengirim request ke Tim Medsos.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div
    v-if="isOpen && job"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
  >
    <div
      class="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in duration-200"
    >
      <!-- Header Modal -->
      <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-red-50/50 via-white to-white dark:from-red-950/20 dark:via-slate-900 dark:to-slate-900">
        <div class="flex items-center space-x-3">
          <div class="p-2.5 rounded-lg bg-[#C8102E]/10 text-[#C8102E]">
            <Share2 class="w-5 h-5" />
          </div>
          <div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Request Materi Sosmed</span>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-[#C8102E]">
                Tim Medsos
              </span>
            </h2>
          </div>
        </div>

        <button
          @click="emit('close')"
          class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Content Scrollable -->
      <div class="p-6 overflow-y-auto space-y-5 text-xs">
        <!-- Error Notice -->
        <div
          v-if="errorMessage"
          class="p-3 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-2 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300"
        >
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Target Job Overview Card -->
        <div class="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <span class="text-xs uppercase font-semibold text-slate-400 tracking-wider">Lowongan</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
              {{ job.title }}
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              {{ job.department || 'Semua Departemen' }} • {{ job.location || 'Semua Cabang' }} • {{ job.type }}
            </p>
          </div>
          <div class="text-left md:text-right">
            <span class="text-xs uppercase font-semibold text-slate-400 tracking-wider">URL Karir</span>
            <div class="font-mono text-xs text-red-600 dark:text-red-400 font-medium">
              /karir/{{ job.slug || job.id }}
            </div>
          </div>
        </div>

        <!-- Settings Bar (Grid 4 Kolom) -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Platform -->
          <div class="space-y-1.5">
            <label class="font-semibold text-slate-700 dark:text-slate-300">
              Platform <span class="text-rose-500">*</span>
            </label>
            <select
              v-model="form.platform"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            >
              <option value="instagram">Instagram</option>
              <option value="linkedin">LinkedIn</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
            </select>
          </div>

          <!-- Akun Target -->
          <div class="space-y-1.5">
            <label class="font-semibold text-slate-700 dark:text-slate-300">
              Akun Target
            </label>
            <select
              v-model="form.account_id"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            >
              <option value="">Default Platform</option>
              <option v-for="acc in filteredAccountsByPlatform" :key="acc.id" :value="acc.id">
                {{ acc.account_name }} ({{ acc.account_handle }})
              </option>
            </select>
          </div>

          <!-- Format Konten -->
          <div class="space-y-1.5">
            <label class="font-semibold text-slate-700 dark:text-slate-300">
              Format Desain <span class="text-rose-500">*</span>
            </label>
            <select
              v-model="form.format"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            >
              <option value="Feed Poster (1:1 / 4:5)">Feed Poster (1:1 / 4:5)</option>
              <option value="Story / Vertical (9:16)">Story / Vertical (9:16)</option>
              <option value="Carousel Slide">Carousel Slide</option>
              <option value="Motion Video">Motion Video</option>
            </select>
          </div>

          <!-- Pillar Konten -->
          <div class="space-y-1.5">
            <label class="font-semibold text-slate-700 dark:text-slate-300">
              Content Pillar
            </label>
            <select
              v-model="form.pillar_id"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            >
              <option v-for="pil in filteredPillars" :key="pil.id" :value="pil.id">
                {{ pil.name }} ({{ pil.code }})
              </option>
            </select>
          </div>
        </div>

        <!-- Jadwal & Prioritas (Grid 3 Kolom) -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <!-- Deadline Produksi Desain -->
          <div class="space-y-1.5">
            <label class="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Clock class="w-3.5 h-3.5 text-rose-600" />
              <span>Deadline Desain <span class="text-rose-500">*</span></span>
            </label>
            <input
              type="date"
              v-model="form.deadline_at"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            />
          </div>

          <!-- Rencana Tayang Medsos -->
          <div class="space-y-1.5">
            <label class="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Calendar class="w-3.5 h-3.5 text-teal-600" />
              <span>Tanggal Tayang</span>
            </label>
            <input
              type="date"
              v-model="form.planned_post_at"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            />
          </div>

          <!-- Prioritas -->
          <div class="space-y-1.5">
            <label class="font-semibold text-slate-700 dark:text-slate-300">
              Prioritas
            </label>
            <select
              v-model="form.priority"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            >
              <option value="normal">Normal</option>
              <option value="high">Tinggi</option>
              <option value="urgent">Mendesak</option>
              <option value="low">Rendah</option>
            </select>
          </div>
        </div>

        <!-- Brief Visual & Kualifikasi Otomatis -->
        <div class="space-y-1.5">
          <label
            v-tooltip.top="'Diisi otomatis dari detail lowongan, dapat disesuaikan'"
            class="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
          >
            <FileText class="w-3.5 h-3.5 text-blue-600" />
            <span>Brief Desainer</span>
          </label>
          <textarea
            v-model="form.brief"
            rows="6"
            class="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            placeholder="Tulis detail brief untuk desainer..."
          ></textarea>
        </div>

        <!-- Draft Caption Medsos -->
        <div class="space-y-1.5">
          <label class="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Sparkles class="w-3.5 h-3.5 text-amber-500" />
            <span>Draft Caption</span>
          </label>
          <textarea
            v-model="form.caption"
            rows="4"
            class="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
            placeholder="Draft caption medsos..."
          ></textarea>
        </div>
      </div>

      <!-- Footer Modal -->
      <div class="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between">
        <div class="text-xs text-slate-500 dark:text-slate-400">
          Status: <strong class="text-blue-600">Request Baru</strong>
        </div>

        <div class="flex items-center space-x-2">
          <button
            type="button"
            @click="emit('close')"
            class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            @click="submitRequest"
            :disabled="isSubmitting"
            class="inline-flex items-center space-x-1.5 px-5 py-2 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white text-xs font-semibold shadow-xs hover:shadow-md transition-all disabled:opacity-50"
          >
            <Send v-if="!isSubmitting" class="w-3.5 h-3.5" />
            <div v-else class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>{{ isSubmitting ? 'Mengirim...' : 'Kirim Request' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
