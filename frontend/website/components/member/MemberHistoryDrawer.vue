<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { 
  X, 
  Calculator, 
  Briefcase, 
  User, 
  Trash2, 
  Calendar, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  LogOut
} from 'lucide-vue-next'
import { useMemberAuth, type EstimationRecord, type CareerApplicationRecord } from '~/composables/useMemberAuth'

const {
  user,
  isLoggedIn,
  isHistoryDrawerOpen,
  historyDrawerTab,
  closeHistoryDrawer,
  logout,
  getEstimations,
  deleteEstimation,
  getCareerApplications,
  updateProfile,
} = useMemberAuth()

const activeTab = ref<'estimations' | 'applications' | 'profile'>('estimations')

watch(historyDrawerTab, (tab) => {
  activeTab.value = tab
})

watch(isHistoryDrawerOpen, (isOpen) => {
  if (isOpen) {
    activeTab.value = historyDrawerTab.value
    loadData()
    if (process.client) {
      document.body.style.overflow = 'hidden'
    }
  } else {
    if (process.client) {
      document.body.style.overflow = ''
    }
  }
})

// Data state
const estimations = ref<EstimationRecord[]>([])
const applications = ref<CareerApplicationRecord[]>([])
const isLoading = ref(false)

// Profile form
const profileForm = ref({
  name: '',
  phone: '',
  current_password: '',
  new_password: '',
  new_password_confirmation: '',
})
const profileStatus = ref<{ success?: boolean; message?: string }>({})
const isUpdatingProfile = ref(false)

const loadData = async () => {
  if (!isLoggedIn.value) return
  isLoading.value = true

  // Set profile form
  if (user.value) {
    profileForm.value.name = user.value.name || ''
    profileForm.value.phone = user.value.phone || ''
  }

  try {
    const [estRes, appRes] = await Promise.all([
      getEstimations(1),
      getCareerApplications(1)
    ])
    estimations.value = estRes.data || []
    applications.value = appRes.data || []
  } finally {
    isLoading.value = false
  }
}

const handleDeleteEstimation = async (id: number) => {
  if (confirm('Apakah Anda yakin ingin menghapus catatan estimasi ini?')) {
    const success = await deleteEstimation(id)
    if (success) {
      estimations.value = estimations.value.filter(e => e.id !== id)
    }
  }
}

const handleProfileSubmit = async () => {
  profileStatus.value = {}
  isUpdatingProfile.value = true
  const res = await updateProfile({
    name: profileForm.value.name,
    phone: profileForm.value.phone,
    current_password: profileForm.value.current_password || undefined,
    new_password: profileForm.value.new_password || undefined,
    new_password_confirmation: profileForm.value.new_password_confirmation || undefined,
  })
  isUpdatingProfile.value = false
  profileStatus.value = res
  if (res.success) {
    profileForm.value.current_password = ''
    profileForm.value.new_password = ''
    profileForm.value.new_password_confirmation = ''
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return dateStr
  }
}

const formatCurrency = (val?: number | null) => {
  if (!val) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div 
        v-if="isHistoryDrawerOpen && isLoggedIn"
        class="fixed inset-0 z-[100] flex justify-end bg-slate-950/60 backdrop-blur-sm"
        @click.self="closeHistoryDrawer"
      >
        <div 
          class="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-slide-left"
          role="dialog"
          aria-modal="true"
        >
          <!-- Drawer Header -->
          <div class="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-red-600 text-white font-bold flex items-center justify-center text-sm shadow-md">
                {{ user?.name ? user.name.charAt(0).toUpperCase() : 'M' }}
              </div>
              <div>
                <h3 class="text-base font-bold text-white">{{ user?.name || user?.username }}</h3>
                <p class="text-xs text-slate-400">{{ user?.email }} · {{ user?.phone || 'No phone' }}</p>
              </div>
            </div>
            <button 
              type="button"
              @click="closeHistoryDrawer"
              class="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Tutup"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Tabs -->
          <div class="flex border-b border-slate-200 bg-slate-50 text-xs font-bold">
            <button 
              type="button"
              @click="activeTab = 'estimations'"
              class="flex-1 py-3 px-3 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2"
              :class="activeTab === 'estimations' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'"
            >
              <Calculator class="w-3.5 h-3.5" />
              <span>Riwayat Estimasi ({{ estimations.length }})</span>
            </button>
            <button 
              type="button"
              @click="activeTab = 'applications'"
              class="flex-1 py-3 px-3 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2"
              :class="activeTab === 'applications' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'"
            >
              <Briefcase class="w-3.5 h-3.5" />
              <span>Lamaran Karir ({{ applications.length }})</span>
            </button>
            <button 
              type="button"
              @click="activeTab = 'profile'"
              class="flex-1 py-3 px-3 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2"
              :class="activeTab === 'profile' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'"
            >
              <User class="w-3.5 h-3.5" />
              <span>Profil Saya</span>
            </button>
          </div>

          <!-- Drawer Content -->
          <div class="flex-1 overflow-y-auto p-5 space-y-4">
            <!-- Loading -->
            <div v-if="isLoading" class="text-center py-12 text-slate-400 space-y-2">
              <div class="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p class="text-xs">Memuat data akun Anda...</p>
            </div>

            <!-- ============================================== -->
            <!-- 1. ESTIMATIONS LIST -->
            <!-- ============================================== -->
            <div v-else-if="activeTab === 'estimations'" class="space-y-3">
              <div v-if="estimations.length === 0" class="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6 space-y-3">
                <Calculator class="w-10 h-10 text-slate-300 mx-auto" />
                <h4 class="text-sm font-bold text-slate-700">Belum ada riwayat estimasi</h4>
                <p class="text-xs text-slate-500 max-w-xs mx-auto">
                  Gunakan Kalkulator Kencana untuk menghitung kebutuhan baja ringan, atap, atau plafon Anda. Rincian hasil akan otomatis tersimpan di sini.
                </p>
                <NuxtLink 
                  to="/kalkulator-kencana" 
                  @click="closeHistoryDrawer"
                  class="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors shadow-sm"
                >
                  Buka Kalkulator Kencana
                  <ChevronRight class="w-3.5 h-3.5" />
                </NuxtLink>
              </div>

              <div 
                v-for="item in estimations" 
                :key="item.id" 
                class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-red-300 transition-all space-y-2.5"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-600 mb-1">
                      {{ item.calculation_type }}
                    </span>
                    <h5 class="text-sm font-bold text-slate-900 leading-snug">{{ item.title }}</h5>
                    <p class="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Calendar class="w-3 h-3" />
                      {{ formatDate(item.created_at) }}
                    </p>
                  </div>
                  <button 
                    type="button"
                    @click="handleDeleteEstimation(item.id)"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Hapus riwayat"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>

                <!-- Estimation Summary Badges -->
                <div v-if="item.results" class="bg-slate-50 rounded-xl p-3 text-xs space-y-1 text-slate-700">
                  <div v-if="item.results.totalBiayaMaterial" class="flex justify-between font-bold text-red-600">
                    <span>Estimasi Biaya:</span>
                    <span>{{ formatCurrency(item.results.totalBiayaMaterial) }}</span>
                  </div>
                  <!-- Rangka Atap -->
                  <div v-if="item.results.volumeAtap" class="flex justify-between">
                    <span class="text-slate-500">Volume Luas Atap:</span>
                    <span class="font-bold text-slate-800">{{ item.results.volumeAtap }} m²</span>
                  </div>
                  <div v-if="item.results.jumlahKanalCRounded || item.results.totalKanalC" class="flex justify-between">
                    <span class="text-slate-500">Kanal C Kencana:</span>
                    <span class="font-semibold">{{ item.results.jumlahKanalCRounded || item.results.totalKanalC }} Batang</span>
                  </div>
                  <div v-if="item.results.jumlahRengRounded || item.results.totalReng" class="flex justify-between">
                    <span class="text-slate-500">Reng Kencana:</span>
                    <span class="font-semibold">{{ item.results.jumlahRengRounded || item.results.totalReng }} Batang</span>
                  </div>
                  <!-- Penutup Atap -->
                  <div v-if="item.results.totalLembarOrder || item.results.totalLembar" class="flex justify-between">
                    <span class="text-slate-500">Total Penutup Atap:</span>
                    <span class="font-semibold">{{ item.results.totalLembarOrder || item.results.totalLembar }} Lembar ({{ item.results.totalMeterOrder }} m')</span>
                  </div>
                  <!-- Para-Para -->
                  <div v-if="item.results.jumlahParaPara || item.results.totalHollow" class="flex justify-between">
                    <span class="text-slate-500">Batang Hollow:</span>
                    <span class="font-semibold">{{ item.results.jumlahParaPara || item.results.totalHollow }} Batang ({{ item.results.totalPanjangParaPara }} m)</span>
                  </div>
                  <!-- Furing -->
                  <div v-if="item.results.jumlahBatangFuring" class="flex justify-between">
                    <span class="text-slate-500">Batang Furing Plafon:</span>
                    <span class="font-semibold">{{ item.results.jumlahBatangFuring }} Batang</span>
                  </div>
                  <!-- Notes / Sumber Info / Kontak -->
                  <div v-if="item.notes" class="pt-1.5 border-t border-slate-200/80 text-[11px] text-slate-500 italic">
                    {{ item.notes }}
                  </div>
                </div>
              </div>
            </div>

            <!-- ============================================== -->
            <!-- 2. CAREER APPLICATIONS LIST -->
            <!-- ============================================== -->
            <div v-else-if="activeTab === 'applications'" class="space-y-3">
              <div v-if="applications.length === 0" class="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6 space-y-3">
                <Briefcase class="w-10 h-10 text-slate-300 mx-auto" />
                <h4 class="text-sm font-bold text-slate-700">Belum ada lamaran karir</h4>
                <p class="text-xs text-slate-500 max-w-xs mx-auto">
                  Anda belum pernah mengajukan lamaran ke posisi lowongan PT Kencana Maju Bersama.
                </p>
                <NuxtLink 
                  to="/karir" 
                  @click="closeHistoryDrawer"
                  class="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors shadow-sm"
                >
                  Lihat Lowongan Karir
                  <ChevronRight class="w-3.5 h-3.5" />
                </NuxtLink>
              </div>

              <div 
                v-for="app in applications" 
                :key="app.id" 
                class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <h5 class="text-sm font-bold text-slate-900">{{ app.job_title }}</h5>
                    <p class="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Calendar class="w-3 h-3" />
                      Diajukan pada {{ formatDate(app.created_at) }}
                    </p>
                  </div>
                  <span 
                    class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                    :class="{
                      'bg-amber-100 text-amber-700': app.status === 'pending',
                      'bg-blue-100 text-blue-700': app.status === 'reviewed',
                      'bg-purple-100 text-purple-700': app.status === 'interview',
                      'bg-emerald-100 text-emerald-700': app.status === 'accepted',
                      'bg-slate-100 text-slate-600': app.status === 'rejected'
                    }"
                  >
                    {{ app.status }}
                  </span>
                </div>

                <div class="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 space-y-1">
                  <div class="flex justify-between">
                    <span class="text-slate-400">Pelamar:</span>
                    <span class="font-semibold text-slate-800">{{ app.full_name }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-400">Kontak:</span>
                    <span class="font-semibold text-slate-800">{{ app.email }} · {{ app.phone }}</span>
                  </div>
                  <div v-if="app.cv_filename" class="flex justify-between items-center pt-1">
                    <span class="text-slate-400">Berkas CV:</span>
                    <span class="font-medium text-slate-700 flex items-center gap-1 truncate max-w-[200px]">
                      <FileText class="w-3 h-3 text-red-500" />
                      {{ app.cv_filename }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- ============================================== -->
            <!-- 3. PROFILE FORM -->
            <!-- ============================================== -->
            <div v-else-if="activeTab === 'profile'" class="space-y-4">
              <form @submit.prevent="handleProfileSubmit" class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <h4 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">Informasi Akun Member</h4>

                <div v-if="profileStatus.message" class="p-3 rounded-xl text-xs font-medium" :class="profileStatus.success ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'">
                  {{ profileStatus.message }}
                </div>

                <!-- Username (read only) -->
                <div>
                  <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Username</label>
                  <input 
                    :value="user?.username" 
                    type="text" 
                    disabled 
                    class="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 cursor-not-allowed font-mono"
                  />
                </div>

                <!-- Email (read only) -->
                <div>
                  <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Email</label>
                  <input 
                    :value="user?.email" 
                    type="email" 
                    disabled 
                    class="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 cursor-not-allowed font-mono"
                  />
                </div>

                <!-- Name -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Nama Lengkap</label>
                  <input 
                    v-model="profileForm.name" 
                    type="text" 
                    required 
                    class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                  />
                </div>

                <!-- Phone -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Nomor Telepon / WhatsApp</label>
                  <input 
                    v-model="profileForm.phone" 
                    type="tel" 
                    required 
                    class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                  />
                </div>

                <div class="pt-3 border-t border-slate-100 space-y-3">
                  <h5 class="text-xs font-bold text-slate-700">Ubah Kata Sandi (Opsional)</h5>
                  <div>
                    <label class="block text-[11px] text-slate-500 mb-1">Kata Sandi Saat Ini</label>
                    <input 
                      v-model="profileForm.current_password" 
                      type="password" 
                      placeholder="Masukkan kata sandi lama jika ingin ubah" 
                      class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] text-slate-500 mb-1">Kata Sandi Baru</label>
                    <input 
                      v-model="profileForm.new_password" 
                      type="password" 
                      placeholder="Minimal 6 karakter" 
                      class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] text-slate-500 mb-1">Konfirmasi Kata Sandi Baru</label>
                    <input 
                      v-model="profileForm.new_password_confirmation" 
                      type="password" 
                      placeholder="Ulangi kata sandi baru" 
                      class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div class="pt-2">
                  <button 
                    type="submit" 
                    :disabled="isUpdatingProfile"
                    class="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
                  >
                    <span v-if="isUpdatingProfile">Menyimpan Perubahan...</span>
                    <span v-else>Simpan Perubahan Profil</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- Drawer Footer -->
          <div class="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <button 
              type="button"
              @click="logout"
              class="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut class="w-4 h-4" />
              <span>Keluar dari Akun</span>
            </button>
            <button 
              type="button"
              @click="closeHistoryDrawer"
              class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.3s ease;
}
.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

@keyframes slideLeft {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

.animate-slide-left {
  animation: slideLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
