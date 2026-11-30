<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, User, Mail, Phone, Calendar, Calculator, Briefcase, ExternalLink, Loader2, Clock, Bot, MessageSquare } from 'lucide-vue-next'
import userService, { type UserItem } from '../../../services/user.service'

const props = defineProps<{
  isOpen: boolean
  userId: number | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const isLoading = ref(false)
const user = ref<UserItem | null>(null)
const activeTab = ref<'estimations' | 'careers' | 'mican'>('estimations')
const expandedChatId = ref<number | null>(null)

function toggleChatTranscript(id: number) {
  if (expandedChatId.value === id) {
    expandedChatId.value = null
  } else {
    expandedChatId.value = id
  }
}

watch(() => props.isOpen, async (val) => {
  if (val && props.userId) {
    isLoading.value = true
    expandedChatId.value = null
    try {
      user.value = await userService.getUser(props.userId)
    } catch (e) {
      console.error('Failed to load member detail', e)
    } finally {
      isLoading.value = false
    }
  } else {
    user.value = null
    expandedChatId.value = null
  }
})

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d)
}

function getContactStatusBadge(status?: string) {
  switch (status) {
    case 'order':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold'
    case 'contacted':
    case 'completed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'in_progress':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'closed':
      return 'bg-slate-50 text-slate-700 border-slate-200'
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200'
  }
}

function getCareerStatusBadge(status?: string) {
  switch (status) {
    case 'accepted':
    case 'hired':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'interview':
      return 'bg-purple-50 text-purple-700 border-purple-200'
    case 'rejected':
      return 'bg-red-50 text-red-700 border-red-200'
    case 'shortlisted':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200'
  }
}
</script>

<template>
  <div 
    v-if="isOpen" 
    class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
    @click.self="emit('close')"
  >
    <div 
      class="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in"
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <div class="px-6 py-4 bg-slate-50/80 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/60 text-[#C8102E] dark:text-red-400 font-semibold text-sm flex items-center justify-center shrink-0">
            {{ user?.name ? user.name.charAt(0).toUpperCase() : 'M' }}
          </div>
          <div>
            <h3 class="text-base font-semibold text-slate-800 dark:text-white leading-tight">
              Detail Member &amp; Pendaftar
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Informasi registrasi akun dan catatan aktivitas di website Kencana
            </p>
          </div>
        </div>
        <button 
          @click="emit('close')"
          class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="p-12 text-center text-slate-400 dark:text-slate-500">
        <Loader2 class="w-8 h-8 animate-spin mx-auto text-[#C8102E] mb-2" />
        <span class="text-xs">Memuat data member...</span>
      </div>

      <!-- Content -->
      <div v-else-if="user" class="p-6 max-h-[calc(85vh-120px)] overflow-y-auto space-y-6">
        
        <!-- Profile Overview Card -->
        <div class="p-4 bg-slate-50/80 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="flex items-center gap-2.5">
            <User class="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <span class="text-[10.5px] text-slate-400 dark:text-slate-500 block">Nama Lengkap</span>
              <span class="font-semibold text-slate-800 dark:text-slate-100">{{ user.name }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <Mail class="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <span class="text-[10.5px] text-slate-400 dark:text-slate-500 block">Alamat Email</span>
              <span class="font-semibold text-slate-800 dark:text-slate-100 break-all">{{ user.email }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <Phone class="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <span class="text-[10.5px] text-slate-400 dark:text-slate-500 block">No. WhatsApp / HP</span>
              <span class="font-semibold text-slate-800 dark:text-slate-100">{{ user.phone || 'Belum diisi' }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <Calendar class="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <span class="text-[10.5px] text-slate-400 dark:text-slate-500 block">Tanggal Terdaftar</span>
              <span class="font-semibold text-slate-800 dark:text-slate-100">{{ formatDate(user.created_at) }}</span>
            </div>
          </div>
        </div>

        <!-- Activity Stats Counter -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button 
            type="button"
            @click="activeTab = 'estimations'"
            class="p-3.5 rounded-lg border text-left transition-all cursor-pointer"
            :class="activeTab === 'estimations' 
              ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50/60 dark:bg-amber-950/30 ring-2 ring-amber-400/20' 
              : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750'"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-semibold text-slate-600 dark:text-slate-300">Riwayat Estimasi</span>
              <Calculator class="w-4 h-4 text-amber-500" />
            </div>
            <div class="text-xl font-semibold text-slate-900 dark:text-white">
              {{ user.estimation_histories_count || user.estimation_histories?.length || 0 }}
            </div>
            <span class="text-[10.5px] text-slate-400 dark:text-slate-500">Permintaan kalkulasi</span>
          </button>

          <button 
            type="button"
            @click="activeTab = 'careers'"
            class="p-3.5 rounded-lg border text-left transition-all cursor-pointer"
            :class="activeTab === 'careers' 
              ? 'border-blue-300 dark:border-blue-700/70 bg-blue-50/60 dark:bg-blue-950/30 ring-2 ring-blue-400/20' 
              : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750'"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-semibold text-slate-600 dark:text-slate-300">Lamaran Karir</span>
              <Briefcase class="w-4 h-4 text-blue-500" />
            </div>
            <div class="text-xl font-semibold text-slate-900 dark:text-white">
              {{ user.career_applications_count || user.career_applications?.length || 0 }}
            </div>
            <span class="text-[10.5px] text-slate-400 dark:text-slate-500">Posisi kerja dilamar</span>
          </button>

          <button 
            type="button"
            @click="activeTab = 'mican'"
            class="p-3.5 rounded-lg border text-left transition-all cursor-pointer"
            :class="activeTab === 'mican' 
              ? 'border-red-300 dark:border-red-700/70 bg-red-50/60 dark:bg-red-950/30 ring-2 ring-red-400/20' 
              : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750'"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-semibold text-slate-600 dark:text-slate-300">Chat MiCan AI</span>
              <Bot class="w-4 h-4 text-[#C8102E] dark:text-red-400" />
            </div>
            <div class="text-xl font-semibold text-slate-900 dark:text-white">
              {{ user.mican_chat_sessions_count || user.mican_chat_sessions?.length || 0 }}
            </div>
            <span class="text-[10.5px] text-slate-400 dark:text-slate-500">Sesi konsultasi AI</span>
          </button>
        </div>

        <!-- Tab 1: Riwayat Estimasi -->
        <div v-if="activeTab === 'estimations'" class="space-y-3">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
              Daftar Perhitungan Estimasi
            </h4>
            <span class="text-[11px] text-slate-400">
              {{ user.estimation_histories?.length || 0 }} data terbaru
            </span>
          </div>

          <div v-if="!user.estimation_histories || user.estimation_histories.length === 0" class="p-6 text-center bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs text-slate-400 dark:text-slate-500">
            Member ini belum pernah mengajukan perhitungan estimasi atap.
          </div>

          <div v-else class="space-y-2">
            <div 
              v-for="item in user.estimation_histories" 
              :key="item.id"
              class="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg shadow-2xs hover:border-slate-200 dark:hover:border-slate-600 transition-colors flex items-center justify-between text-xs"
            >
              <div class="min-w-0 flex-1 pr-3">
                <div class="flex items-center gap-2 mb-1">
                  <span class="font-semibold text-slate-800 dark:text-slate-100">
                    {{ item.building_type || 'Rumah Tinggal' }} &bull; {{ item.roof_model || 'Pelana' }}
                  </span>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full border" :class="getContactStatusBadge(item.contact_status)">
                    {{ item.contact_status || 'Belum Dihubungi' }}
                  </span>
                </div>
                <div class="text-[11px] text-slate-500 flex items-center gap-3 dark:text-slate-400">
                  <span>Luas: {{ item.building_area || item.roof_area || '-' }} m²</span>
                  <span>&bull;</span>
                  <span class="flex items-center gap-1 text-slate-400">
                    <Clock class="w-3 h-3" />
                    {{ formatDate(item.created_at) }}
                  </span>
                </div>
              </div>

              <div class="text-right shrink-0">
                <div class="font-semibold text-slate-900 dark:text-white">
                  Rp {{ Number(item.total_cost || item.estimated_cost || 0).toLocaleString('id-ID') }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: Lamaran Karir -->
        <div v-else-if="activeTab === 'careers'" class="space-y-3">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
              Daftar Lamaran Karir
            </h4>
            <span class="text-[11px] text-slate-400">
              {{ user.career_applications?.length || 0 }} data terbaru
            </span>
          </div>

          <div v-if="!user.career_applications || user.career_applications.length === 0" class="p-6 text-center bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs text-slate-400 dark:text-slate-500">
            Member ini belum pernah melamar posisi karir di Kencana.
          </div>

          <div v-else class="space-y-2">
            <div 
              v-for="app in user.career_applications" 
              :key="app.id"
              class="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg shadow-2xs hover:border-slate-200 dark:hover:border-slate-600 transition-colors flex items-center justify-between text-xs"
            >
              <div class="min-w-0 flex-1 pr-3">
                <div class="flex items-center gap-2 mb-1">
                  <span class="font-semibold text-slate-800 dark:text-slate-100">
                    {{ app.job_posting?.title || 'Posisi Karir #' + app.job_posting_id }}
                  </span>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full border" :class="getCareerStatusBadge(app.status)">
                    {{ app.status || 'Terkirim' }}
                  </span>
                </div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-3">
                  <span>{{ app.job_posting?.location || 'Indonesia' }}</span>
                  <span>&bull;</span>
                  <span class="flex items-center gap-1 text-slate-400">
                    <Clock class="w-3 h-3" />
                    {{ formatDate(app.created_at) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 3: Percakapan MiCan AI -->
        <div v-else-if="activeTab === 'mican'" class="space-y-3">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
              Daftar Percakapan MiCan AI
            </h4>
            <span class="text-[11px] text-slate-400">
              {{ user.mican_chat_sessions?.length || 0 }} sesi tersimpan
            </span>
          </div>

          <div v-if="!user.mican_chat_sessions || user.mican_chat_sessions.length === 0" class="p-6 text-center bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs text-slate-400 dark:text-slate-500">
            Member ini belum memiliki riwayat obrolan dengan MiCan AI.
          </div>

          <div v-else class="space-y-2.5">
            <div 
              v-for="chat in user.mican_chat_sessions" 
              :key="chat.id"
              class="p-3.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg shadow-2xs hover:border-slate-200 dark:hover:border-slate-600 transition-colors text-xs space-y-2"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="font-mono font-semibold text-[11px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                    Sesi #{{ chat.id }}
                  </span>
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/40 text-[#C8102E] dark:text-red-300 border border-red-200 dark:border-red-900/60">
                    {{ chat.message_count || (chat.messages ? chat.messages.length : 0) }} Pesan
                  </span>
                </div>
                <span class="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock class="w-3 h-3" />
                  {{ formatDate(chat.updated_at || chat.created_at) }}
                </span>
              </div>

              <!-- Preview Last Message -->
              <div v-if="chat.last_message" class="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-700 text-[11px] line-clamp-2">
                <span class="font-semibold text-slate-700 dark:text-slate-200">Pesan Terakhir:</span> "{{ chat.last_message }}"
              </div>

              <!-- Action to toggle transcript -->
              <div class="flex items-center justify-end pt-1">
                <button
                  type="button"
                  @click="toggleChatTranscript(chat.id)"
                  class="inline-flex items-center gap-1.5 text-xs text-[#C8102E] dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold px-2.5 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                >
                  <MessageSquare class="w-3.5 h-3.5" />
                  <span>{{ expandedChatId === chat.id ? 'Tutup Transkrip' : 'Lihat Transkrip Lengkap' }}</span>
                </button>
              </div>

              <!-- Transcript Viewer (Accordion) -->
              <div v-if="expandedChatId === chat.id" class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2.5 max-h-80 overflow-y-auto p-2.5 bg-slate-50/70 dark:bg-slate-900/60 rounded-lg">
                <div 
                  v-for="(msg, mIdx) in (chat.messages || [])" 
                  :key="mIdx"
                  class="flex flex-col"
                  :class="msg.role === 'user' ? 'items-end' : 'items-start'"
                >
                  <div class="text-[10px] text-slate-400 mb-0.5 font-medium">
                    {{ msg.role === 'user' ? (user.name || 'User') : 'MiCan AI' }} &bull; {{ msg.time || '' }}
                  </div>
                  <div 
                    class="p-2.5 rounded-lg max-w-[85%] text-xs leading-relaxed"
                    :class="msg.role === 'user' 
                      ? 'bg-red-600 text-white rounded-tr-none shadow-xs' 
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none shadow-2xs'"
                  >
                    <p class="whitespace-pre-wrap">{{ msg.content }}</p>
                    <div v-if="msg.image" class="mt-2">
                      <img :src="msg.image" alt="Lampiran Foto" class="max-h-32 rounded-lg border dark:border-slate-700 object-cover" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- Footer -->
      <div class="px-6 py-3.5 bg-slate-50/80 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
        <button 
          type="button"
          @click="emit('close')"
          class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          Tutup
        </button>
      </div>

    </div>
  </div>
</template>

<style scoped>
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}
.animate-scale-in {
  animation: scaleIn 0.15s ease-out;
}
</style>
