<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { trackPixelContact } from '~/composables/useMetaPixel'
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
  LogOut,
  Check,
  MessageSquare,
  ShieldCheck,
  ShoppingCart
} from 'lucide-vue-next'
import { useMemberAuth, type EstimationRecord, type CareerApplicationRecord } from '~/composables/useMemberAuth'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

const {
  user,
  isLoggedIn,
  isHistoryDrawerOpen,
  historyDrawerTab,
  closeHistoryDrawer,
  logout,
  getEstimations,
  deleteEstimation,
  markEstimationCompleted,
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
  if (confirm(t('member.delete_estimation_confirm'))) {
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
    return d.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'id-ID', {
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

// ==============================================
// Estimation Completion & Halo KENCANA WhatsApp Helpers
// ==============================================
const completingItemId = ref<number | null>(null)
const isCompleting = ref(false)
const completeError = ref<string | null>(null)

const formatCalculationType = (type?: string) => {
  switch (type) {
    case 'rangkaAtap': return locale.value === 'en' ? 'Roof Truss' : 'Rangka Atap'
    case 'kebutuhanAtap': return locale.value === 'en' ? 'Roof Cover' : 'Penutup Atap'
    case 'paraPara': return locale.value === 'en' ? 'Para-Para Ceiling' : 'Plafon Para-Para'
    case 'furing': return locale.value === 'en' ? 'Furing Frame' : 'Rangka Furing'
    default: return (type || '').replace(/([A-Z])/g, ' $1').trim()
  }
}

const getTicketCode = (item: EstimationRecord) => {
  if (item.ticket_code) return item.ticket_code
  return `EST-${String(item.id).padStart(5, '0')}`
}

const getStatusInfo = (status?: string) => {
  switch (status) {
    case 'order':
      return {
        label: t('member.status_order') || 'Order',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold',
        dotClass: 'bg-emerald-600'
      }
    case 'completed':
      return {
        label: t('member.status_completed'),
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500'
      }
    case 'escalated':
      return {
        label: t('member.status_handled'),
        badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
        dotClass: 'bg-orange-500'
      }
    case 'follow_up':
      return {
        label: t('member.status_followup'),
        badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
        dotClass: 'bg-purple-500'
      }
    case 'inbound_cs':
    default:
      return {
        label: t('member.status_cs'),
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        dotClass: 'bg-blue-500'
      }
  }
}

const openConfirmComplete = (id: number) => {
  completingItemId.value = id
  completeError.value = null
}

const cancelConfirmComplete = () => {
  completingItemId.value = null
  completeError.value = null
}

const handleMarkCompleted = async () => {
  if (!completingItemId.value) return
  isCompleting.value = true
  completeError.value = null
  try {
    const res = await markEstimationCompleted(completingItemId.value)
    if (res.success && res.data) {
      const idx = estimations.value.findIndex(e => e.id === completingItemId.value)
      if (idx !== -1) {
        estimations.value[idx] = { ...estimations.value[idx], ...res.data }
      }
      completingItemId.value = null
    } else {
      completeError.value = res.message || (locale.value === 'en' ? 'Failed to update consultation status.' : 'Gagal memperbarui status konsultasi.')
    }
  } catch (err: any) {
    completeError.value = err.message || (locale.value === 'en' ? 'System error occurred.' : 'Terjadi kesalahan sistem.')
  } finally {
    isCompleting.value = false
  }
}

const continueWhatsAppChat = (item: EstimationRecord) => {
  trackPixelContact({
    content_name: `Member History WhatsApp: ${item.title || 'Estimasi'}`,
    content_category: 'WhatsApp Sales'
  })
  const ticket = getTicketCode(item)
  const phone = '6281130189000'
  const text = encodeURIComponent(
    locale.value === 'en'
      ? `Hello Halo KENCANA, I would like to continue consulting regarding material estimation [Ticket No.: #${ticket}]:\nTitle: ${item.title}\nIs there any info on stock availability? Thank you.`
      : `Halo KENCANA, saya ingin melanjutkan konsultasi terkait estimasi material [No. Tiket: #${ticket}]:\nJudul: ${item.title}\nApakah ada info ketersediaan stok? Terima kasih.`
  )
  const waUrl = `https://wa.me/${phone}?text=${text}`
  const isMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  if (isMobile) {
    window.location.href = waUrl
  } else {
    window.open(waUrl, '_blank')
  }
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
              :aria-label="t('auth.close')"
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
              <span>{{ t('member.tab_estimations') }} ({{ estimations.length }})</span>
            </button>
            <button 
              type="button"
              @click="activeTab = 'applications'"
              class="flex-1 py-3 px-3 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2"
              :class="activeTab === 'applications' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'"
            >
              <Briefcase class="w-3.5 h-3.5" />
              <span>{{ t('member.tab_applications') }} ({{ applications.length }})</span>
            </button>
            <button 
              type="button"
              @click="activeTab = 'profile'"
              class="flex-1 py-3 px-3 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2"
              :class="activeTab === 'profile' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'"
            >
              <User class="w-3.5 h-3.5" />
              <span>{{ t('member.tab_profile') }}</span>
            </button>
          </div>

          <!-- Drawer Content -->
          <div class="flex-1 overflow-y-auto p-5 space-y-4">
            <!-- Loading -->
            <div v-if="isLoading" class="text-center py-12 text-slate-400 space-y-2">
              <div class="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p class="text-xs">{{ locale === 'en' ? 'Loading your account data...' : 'Memuat data akun Anda...' }}</p>
            </div>

            <!-- ============================================== -->
            <!-- 1. ESTIMATIONS LIST -->
            <!-- ============================================== -->
            <div v-else-if="activeTab === 'estimations'" class="space-y-3">
              <div v-if="estimations.length === 0" class="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6 space-y-3">
                <Calculator class="w-10 h-10 text-slate-300 mx-auto" />
                <h4 class="text-sm font-bold text-slate-700">{{ t('member.empty_estimations') }}</h4>
                <p class="text-xs text-slate-500 max-w-xs mx-auto">
                  {{ locale === 'en' ? 'Use the Kencana Calculator to calculate your lightweight steel, roofing, or ceiling needs. Results will be saved here automatically.' : 'Gunakan Kalkulator Kencana untuk menghitung kebutuhan baja ringan, atap, atau plafon Anda. Rincian hasil akan otomatis tersimpan di sini.' }}
                </p>
                <NuxtLink 
                  to="/kalkulator-kencana" 
                  @click="closeHistoryDrawer"
                  class="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors shadow-sm"
                >
                  {{ t('member.calc_now_btn') }}
                  <ChevronRight class="w-3.5 h-3.5" />
                </NuxtLink>
              </div>

              <div 
                v-for="item in estimations" 
                :key="item.id" 
                class="bg-white border rounded-2xl p-4 sm:p-5 shadow-xs transition-all space-y-3.5"
                :class="item.contact_status === 'completed' ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200/90 hover:border-slate-300'"
              >
                <!-- Top Row: Badges -->
                <div class="flex items-start justify-between gap-3">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wider bg-red-50 text-red-600 border border-red-200/70 shadow-2xs">
                      {{ formatCalculationType(item.calculation_type) }}
                    </span>
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-slate-900 text-white tracking-wider shadow-xs">
                      #{{ getTicketCode(item) }}
                    </span>
                  </div>
                </div>

                <!-- Title & Date -->
                <div>
                  <h5 class="text-sm font-bold text-slate-900 leading-snug tracking-tight">{{ item.title }}</h5>
                  <p class="text-[11px] text-slate-400 flex items-center gap-1.5 mt-1 font-medium">
                    <Calendar class="w-3.5 h-3.5 text-slate-400" />
                    <span>{{ formatDate(item.created_at) }}</span>
                  </p>
                </div>

                <!-- Status Banner -->
                <div 
                  class="flex items-center justify-between py-2 px-3 rounded-xl border text-xs"
                  :class="getStatusInfo(item.contact_status).badgeClass"
                >
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full shrink-0 animate-pulse" :class="getStatusInfo(item.contact_status).dotClass"></span>
                    <span class="font-bold text-[11px]">{{ getStatusInfo(item.contact_status).label }}</span>
                  </div>
                  <span v-if="item.contact_status === 'order'" class="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                    <ShoppingCart class="w-3.5 h-3.5 text-emerald-700" /> {{ item.sp_number ? `SP: ${item.sp_number}` : (locale === 'en' ? 'Order' : 'Order') }}
                  </span>
                  <span v-else-if="item.contact_status === 'completed'" class="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle class="w-3.5 h-3.5 text-emerald-600" /> {{ locale === 'en' ? 'Completed' : 'Selesai' }}
                  </span>
                  <span v-else class="text-[11px] text-slate-500 font-medium">
                    {{ item.contact_status === 'escalated' ? (locale === 'en' ? 'Kencana Sales Team' : 'Tim Sales Kencana') : 'Halo KENCANA' }}
                  </span>
                </div>

                <!-- Estimation Summary Badges -->
                <div v-if="item.results" class="bg-slate-50/80 rounded-xl p-3.5 text-xs space-y-1.5 border border-slate-200/60">
                  <div v-if="item.results.totalBiayaMaterial" class="flex justify-between items-center font-bold text-red-600 pb-1.5 border-b border-slate-200/60">
                    <span class="text-slate-600 font-medium">{{ locale === 'en' ? 'Estimated Cost:' : 'Estimasi Biaya:' }}</span>
                    <span class="text-sm font-extrabold text-red-600 font-mono">{{ formatCurrency(item.results.totalBiayaMaterial) }}</span>
                  </div>
                  <!-- Rangka Atap -->
                  <div v-if="item.results.volumeAtap" class="flex justify-between items-center text-slate-600 py-0.5">
                    <span class="text-slate-500 font-medium">{{ locale === 'en' ? 'Roof Area Volume:' : 'Volume Luas Atap:' }}</span>
                    <span class="font-bold text-slate-900 font-mono">{{ item.results.volumeAtap }} m²</span>
                  </div>
                  <div v-if="item.results.jumlahKanalCRounded || item.results.totalKanalC" class="flex justify-between items-center text-slate-600 py-0.5">
                    <span class="text-slate-500 font-medium">{{ locale === 'en' ? 'Kencana C-Channel:' : 'Kanal C Kencana:' }}</span>
                    <span class="font-bold text-slate-900 font-mono">{{ item.results.jumlahKanalCRounded || item.results.totalKanalC }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</span>
                  </div>
                  <div v-if="item.results.jumlahRengRounded || item.results.totalReng" class="flex justify-between items-center text-slate-600 py-0.5">
                    <span class="text-slate-500 font-medium">{{ locale === 'en' ? 'Kencana Batten:' : 'Reng Kencana:' }}</span>
                    <span class="font-bold text-slate-900 font-mono">{{ item.results.jumlahRengRounded || item.results.totalReng }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</span>
                  </div>
                  <!-- Penutup Atap -->
                  <div v-if="item.results.totalLembarOrder || item.results.totalLembar" class="flex justify-between items-center text-slate-600 py-0.5">
                    <span class="text-slate-500 font-medium">{{ locale === 'en' ? 'Total Roof Covering:' : 'Total Penutup Atap:' }}</span>
                    <span class="font-bold text-slate-900 font-mono">{{ item.results.totalLembarOrder || item.results.totalLembar }} {{ locale === 'en' ? 'Sheets' : 'Lembar' }} ({{ item.results.totalMeterOrder }} m')</span>
                  </div>
                  <!-- Para-Para -->
                  <div v-if="item.results.jumlahParaPara || item.results.totalHollow" class="flex justify-between items-center text-slate-600 py-0.5">
                    <span class="text-slate-500 font-medium">{{ locale === 'en' ? 'Hollow Pipes:' : 'Batang Hollow:' }}</span>
                    <span class="font-bold text-slate-900 font-mono">{{ item.results.jumlahParaPara || item.results.totalHollow }} {{ locale === 'en' ? 'Bars' : 'Batang' }} ({{ item.results.totalPanjangParaPara }} m)</span>
                  </div>
                  <!-- Furing -->
                  <div v-if="item.results.jumlahBatangFuring" class="flex justify-between items-center text-slate-600 py-0.5">
                    <span class="text-slate-500 font-medium">{{ locale === 'en' ? 'Ceiling Furing Bars:' : 'Batang Furing Plafon:' }}</span>
                    <span class="font-bold text-slate-900 font-mono">{{ item.results.jumlahBatangFuring }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</span>
                  </div>
                  <!-- Notes / Sumber Info / Kontak -->
                  <div v-if="item.notes" class="pt-2 border-t border-slate-200/70 text-[11px] text-slate-500 leading-relaxed italic">
                    {{ item.notes }}
                  </div>
                </div>

                <!-- Action Buttons: Tandai Selesai & Chat Halo KENCANA -->
                <div class="pt-1 flex flex-wrap items-center gap-2.5">
                  <template v-if="item.contact_status !== 'completed' && item.contact_status !== 'order'">
                    <button
                      type="button"
                      @click="openConfirmComplete(item.id)"
                      class="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-[0.98]"
                      :title="locale === 'en' ? 'Click if your consultation has been completed' : 'Klik jika penawaran Anda sudah selesai dikonsultasikan'"
                    >
                      <CheckCircle class="w-3.5 h-3.5" />
                      <span>{{ t('member.btn_mark_complete') }}</span>
                    </button>

                    <button
                      type="button"
                      @click="continueWhatsAppChat(item)"
                      class="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs shadow-red-600/20 cursor-pointer active:scale-[0.98]"
                      :title="locale === 'en' ? 'Continue chat via WhatsApp Halo KENCANA' : 'Lanjutkan chat via WhatsApp Halo KENCANA'"
                    >
                      <MessageSquare class="w-3.5 h-3.5" />
                      <span>{{ locale === 'en' ? 'Chat Halo KENCANA' : 'Chat Halo KENCANA' }}</span>
                    </button>
                  </template>

                  <template v-else>
                    <div class="w-full flex items-center text-xs text-slate-500 bg-emerald-50/80 border border-emerald-200/60 rounded-xl px-3.5 py-2.5">
                      <span class="text-[11px] text-emerald-800 font-semibold flex items-center gap-2">
                        <CheckCircle class="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{{ locale === 'en' ? 'Consultation has been completed.' : 'Konsultasi telah selesai ditangani.' }}</span>
                      </span>
                    </div>
                  </template>
                </div>
              </div>
            </div>

            <!-- ============================================== -->
            <!-- 2. CAREER APPLICATIONS LIST -->
            <!-- ============================================== -->
            <div v-else-if="activeTab === 'applications'" class="space-y-3">
              <!-- Quick links to dedicated career pages -->
              <div class="grid grid-cols-2 gap-2 mb-1">
                <NuxtLink
                  to="/profil-karir"
                  @click="closeHistoryDrawer"
                  class="flex items-center gap-2 px-3 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-700 transition-colors"
                >
                  <span>📝</span><span>{{ locale === 'en' ? 'My Career Profile' : 'Profil Karir Saya' }}</span>
                </NuxtLink>
                <NuxtLink
                  to="/riwayat-lamaran"
                  @click="closeHistoryDrawer"
                  class="flex items-center gap-2 px-3 py-2.5 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors"
                >
                  <span>📋</span><span>{{ locale === 'en' ? 'Application History' : 'Riwayat Lengkap' }}</span>
                </NuxtLink>
              </div>
              <div v-if="applications.length === 0" class="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6 space-y-3">
                <Briefcase class="w-10 h-10 text-slate-300 mx-auto" />
                <h4 class="text-sm font-bold text-slate-700">{{ t('member.empty_applications') }}</h4>
                <p class="text-xs text-slate-500 max-w-xs mx-auto">
                  {{ locale === 'en' ? 'You have not submitted any job applications to PT Kencana Maju Bersama yet.' : 'Anda belum pernah mengajukan lamaran ke posisi lowongan PT Kencana Maju Bersama.' }}
                </p>
                <NuxtLink 
                  to="/karir" 
                  @click="closeHistoryDrawer"
                  class="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors shadow-sm"
                >
                  {{ t('member.view_vacancies_btn') }}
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
                      {{ locale === 'en' ? 'Submitted on' : 'Diajukan pada' }} {{ formatDate(app.created_at) }}
                    </p>
                  </div>
                  <span 
                    class="px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider"
                    :class="{
                      'bg-gray-100 text-gray-700': app.status === 'pending',
                      'bg-gray-100 text-gray-800': app.status === 'reviewed',
                      'bg-gray-900 text-white': app.status === 'interview',
                      'bg-red-600 text-white': app.status === 'accepted',
                      'bg-red-50 text-red-700': app.status === 'rejected'
                    }"
                  >
                    {{ app.status }}
                  </span>
                </div>

                <div class="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 space-y-1">
                  <div class="flex justify-between">
                    <span class="text-slate-400">{{ locale === 'en' ? 'Applicant:' : 'Pelamar:' }}</span>
                    <span class="font-semibold text-slate-800">{{ app.full_name }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-400">{{ locale === 'en' ? 'Contact:' : 'Kontak:' }}</span>
                    <span class="font-semibold text-slate-800">{{ app.email }} · {{ app.phone }}</span>
                  </div>
                  <div v-if="app.cv_filename" class="flex justify-between items-center pt-1">
                    <span class="text-slate-400">{{ locale === 'en' ? 'CV File:' : 'Berkas CV:' }}</span>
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
                <h4 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">{{ t('member.profile_title') }}</h4>

                <div v-if="profileStatus.message" class="p-3 rounded-xl text-xs font-medium" :class="profileStatus.success ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'">
                  {{ profileStatus.message }}
                </div>

                <!-- Name -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 tracking-wider mb-1">{{ t('auth.full_name') }}</label>
                  <input 
                    v-model="profileForm.name" 
                    type="text" 
                    required 
                    class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                  />
                </div>

                <!-- Username (read only) -->
                <div>
                  <label class="block text-xs font-bold text-slate-500 tracking-wider mb-1">{{ t('auth.username') }}</label>
                  <input 
                    :value="user?.username" 
                    type="text" 
                    disabled 
                    class="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 cursor-not-allowed font-mono"
                  />
                </div>

                <!-- Email (read only) -->
                <div>
                  <label class="block text-xs font-bold text-slate-500 tracking-wider mb-1">{{ t('auth.email') }}</label>
                  <input 
                    :value="user?.email" 
                    type="email" 
                    disabled 
                    class="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 cursor-not-allowed font-mono"
                  />
                </div>

                <!-- Phone -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 tracking-wider mb-1">{{ t('auth.phone') }}</label>
                  <input 
                    v-model="profileForm.phone" 
                    type="tel" 
                    required 
                    class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                  />
                </div>

                <div class="pt-3 border-t border-slate-100 space-y-3">
                  <h5 class="text-xs font-bold text-slate-700">{{ t('member.change_password_title') }}</h5>
                  <div>
                    <label class="block text-[11px] text-slate-500 mb-1">{{ t('member.current_password') }}</label>
                    <input 
                      v-model="profileForm.current_password" 
                      type="password" 
                      :placeholder="locale === 'en' ? 'Enter current password if changing' : 'Masukkan kata sandi lama jika ingin ubah'" 
                      class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] text-slate-500 mb-1">{{ t('member.new_password') }}</label>
                    <input 
                      v-model="profileForm.new_password" 
                      type="password" 
                      :placeholder="t('auth.password_placeholder')" 
                      class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] text-slate-500 mb-1">{{ t('member.confirm_new_password') }}</label>
                    <input 
                      v-model="profileForm.new_password_confirmation" 
                      type="password" 
                      :placeholder="t('auth.password_confirmation_placeholder')" 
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
                    <span v-if="isUpdatingProfile">{{ t('member.saving') }}</span>
                    <span v-else>{{ t('member.save_changes') }}</span>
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
              <span>{{ t('member.logout') }}</span>
            </button>
            <button 
              type="button"
              @click="closeHistoryDrawer"
              class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {{ t('auth.close') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Confirmation Modal for "Tandai Selesai" -->
    <Transition name="drawer-fade">
      <div 
        v-if="completingItemId !== null" 
        class="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4"
        @click.self="cancelConfirmComplete"
      >
        <div class="w-full max-w-[320px] bg-white rounded-2xl shadow-xl border border-slate-100 p-5 text-center space-y-3.5">
          <!-- Icon Bulat Hijau Simpel -->
          <div class="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle class="w-6 h-6 stroke-[2.2]" />
          </div>

          <!-- Teks Ringkas & Jelas -->
          <div class="space-y-1">
            <h4 class="text-base font-bold text-slate-900">
              {{ locale === 'en' ? 'Mark as Completed?' : 'Tandai Selesai?' }}
            </h4>
            <p class="text-xs text-slate-500 leading-relaxed">
              {{ locale === 'en' ? 'Has this estimation consultation been completed?' : 'Apakah konsultasi estimasi ini sudah selesai?' }}
            </p>
          </div>

          <div v-if="completeError" class="p-2.5 rounded-xl bg-red-50 text-red-600 text-xs font-medium">
            {{ completeError }}
          </div>

          <!-- Tombol Aksi Simpel -->
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              @click="cancelConfirmComplete"
              :disabled="isCompleting"
              class="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {{ locale === 'en' ? 'Cancel' : 'Batal' }}
            </button>
            <button
              type="button"
              @click="handleMarkCompleted"
              :disabled="isCompleting"
              class="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <span v-if="isCompleting">{{ locale === 'en' ? 'Processing...' : 'Memproses...' }}</span>
              <span v-else>{{ locale === 'en' ? 'Yes, Complete' : 'Ya, Selesai' }}</span>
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
