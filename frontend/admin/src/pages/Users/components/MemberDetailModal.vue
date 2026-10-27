<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, User, Mail, Phone, Calendar, Calculator, Briefcase, ExternalLink, Loader2, Clock } from 'lucide-vue-next'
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
const activeTab = ref<'estimations' | 'careers'>('estimations')

watch(() => props.isOpen, async (val) => {
  if (val && props.userId) {
    isLoading.value = true
    try {
      user.value = await userService.getUser(props.userId)
    } catch (e) {
      console.error('Failed to load member detail', e)
    } finally {
      isLoading.value = false
    }
  } else {
    user.value = null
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
      class="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-scale-in"
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <div class="px-6 py-4.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-red-100 text-[#E30613] font-bold text-sm flex items-center justify-center shrink-0">
            {{ user?.name ? user.name.charAt(0).toUpperCase() : 'M' }}
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-800 leading-tight">
              Detail Member &amp; Pendaftar
            </h3>
            <p class="text-xs text-slate-500 mt-0.5">
              Informasi registrasi akun dan catatan aktivitas di website Kencana
            </p>
          </div>
        </div>
        <button 
          @click="emit('close')"
          class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="p-12 text-center text-slate-400">
        <Loader2 class="w-8 h-8 animate-spin mx-auto text-[#E30613] mb-2" />
        <span class="text-xs">Memuat data member...</span>
      </div>

      <!-- Content -->
      <div v-else-if="user" class="p-6 max-h-[calc(85vh-120px)] overflow-y-auto space-y-6">
        
        <!-- Profile Overview Card -->
        <div class="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="flex items-center gap-2.5">
            <User class="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <span class="text-[10.5px] text-slate-400 block">Nama Lengkap</span>
              <span class="font-bold text-slate-800">{{ user.name }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <Mail class="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <span class="text-[10.5px] text-slate-400 block">Alamat Email</span>
              <span class="font-bold text-slate-800 break-all">{{ user.email }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <Phone class="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <span class="text-[10.5px] text-slate-400 block">No. WhatsApp / HP</span>
              <span class="font-bold text-slate-800">{{ user.phone || 'Belum diisi' }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <Calendar class="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <span class="text-[10.5px] text-slate-400 block">Tanggal Terdaftar</span>
              <span class="font-bold text-slate-800">{{ formatDate(user.created_at) }}</span>
            </div>
          </div>
        </div>

        <!-- Activity Stats Counter -->
        <div class="grid grid-cols-2 gap-3">
          <button 
            type="button"
            @click="activeTab = 'estimations'"
            class="p-3.5 rounded-xl border text-left transition-all cursor-pointer"
            :class="activeTab === 'estimations' 
              ? 'border-amber-300 bg-amber-50/60 ring-2 ring-amber-400/20' 
              : 'border-slate-100 bg-white hover:bg-slate-50'"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-semibold text-slate-600">Riwayat Estimasi</span>
              <Calculator class="w-4 h-4 text-amber-500" />
            </div>
            <div class="text-xl font-bold text-slate-900">
              {{ user.estimation_histories_count || user.estimation_histories?.length || 0 }}
            </div>
            <span class="text-[10.5px] text-slate-400">Permintaan kalkulasi atap</span>
          </button>

          <button 
            type="button"
            @click="activeTab = 'careers'"
            class="p-3.5 rounded-xl border text-left transition-all cursor-pointer"
            :class="activeTab === 'careers' 
              ? 'border-blue-300 bg-blue-50/60 ring-2 ring-blue-400/20' 
              : 'border-slate-100 bg-white hover:bg-slate-50'"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-semibold text-slate-600">Lamaran Karir</span>
              <Briefcase class="w-4 h-4 text-blue-500" />
            </div>
            <div class="text-xl font-bold text-slate-900">
              {{ user.career_applications_count || user.career_applications?.length || 0 }}
            </div>
            <span class="text-[10.5px] text-slate-400">Posisi kerja yang dilamar</span>
          </button>
        </div>

        <!-- Tab 1: Riwayat Estimasi -->
        <div v-if="activeTab === 'estimations'" class="space-y-3">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Daftar Perhitungan Estimasi
            </h4>
            <span class="text-[11px] text-slate-400">
              {{ user.estimation_histories?.length || 0 }} data terbaru
            </span>
          </div>

          <div v-if="!user.estimation_histories || user.estimation_histories.length === 0" class="p-6 text-center bg-slate-50 rounded-xl text-xs text-slate-400">
            Member ini belum pernah mengajukan perhitungan estimasi atap.
          </div>

          <div v-else class="space-y-2">
            <div 
              v-for="item in user.estimation_histories" 
              :key="item.id"
              class="p-3 bg-white border border-slate-100 rounded-xl shadow-2xs hover:border-slate-200 transition-colors flex items-center justify-between text-xs"
            >
              <div class="min-w-0 flex-1 pr-3">
                <div class="flex items-center gap-2 mb-1">
                  <span class="font-bold text-slate-800">
                    {{ item.building_type || 'Rumah Tinggal' }} &bull; {{ item.roof_model || 'Pelana' }}
                  </span>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full border" :class="getContactStatusBadge(item.contact_status)">
                    {{ item.contact_status || 'Belum Dihubungi' }}
                  </span>
                </div>
                <div class="text-[11px] text-slate-500 flex items-center gap-3">
                  <span>Luas: {{ item.building_area || item.roof_area || '-' }} m²</span>
                  <span>&bull;</span>
                  <span class="flex items-center gap-1 text-slate-400">
                    <Clock class="w-3 h-3" />
                    {{ formatDate(item.created_at) }}
                  </span>
                </div>
              </div>

              <div class="text-right shrink-0">
                <div class="font-bold text-slate-900">
                  Rp {{ Number(item.total_cost || item.estimated_cost || 0).toLocaleString('id-ID') }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: Lamaran Karir -->
        <div v-else class="space-y-3">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Daftar Lamaran Karir
            </h4>
            <span class="text-[11px] text-slate-400">
              {{ user.career_applications?.length || 0 }} data terbaru
            </span>
          </div>

          <div v-if="!user.career_applications || user.career_applications.length === 0" class="p-6 text-center bg-slate-50 rounded-xl text-xs text-slate-400">
            Member ini belum pernah melamar posisi karir di Kencana.
          </div>

          <div v-else class="space-y-2">
            <div 
              v-for="app in user.career_applications" 
              :key="app.id"
              class="p-3 bg-white border border-slate-100 rounded-xl shadow-2xs hover:border-slate-200 transition-colors flex items-center justify-between text-xs"
            >
              <div class="min-w-0 flex-1 pr-3">
                <div class="flex items-center gap-2 mb-1">
                  <span class="font-bold text-slate-800">
                    {{ app.job_posting?.title || 'Posisi Karir #' + app.job_posting_id }}
                  </span>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full border" :class="getCareerStatusBadge(app.status)">
                    {{ app.status || 'Terkirim' }}
                  </span>
                </div>
                <div class="text-[11px] text-slate-500 flex items-center gap-3">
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

      </div>

      <!-- Footer -->
      <div class="px-6 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end">
        <button 
          type="button"
          @click="emit('close')"
          class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition-colors cursor-pointer"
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

