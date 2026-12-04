<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import {
  Mail,
  Send,
  Search,
  Download,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Calendar,
  Sparkles,
  Globe,
  MapPin,
  Users,
  Clock,
  Eye,
  Ban,
  Play,
  Plus,
  SendHorizontal
} from 'lucide-vue-next'
import { subscriberService, type SubscriberItem, type SubscriberStats } from '../../services/subscriberService'
import {
  subscriberCampaignService,
  type SubscriberCampaign,
  type CampaignStats
} from '../../services/subscriberCampaignService'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'
import BroadcastEmailModal from './components/BroadcastEmailModal.vue'
import CampaignDetailModal from './components/CampaignDetailModal.vue'

// ==========================================
// 1. Top View Tabs: Subscribers vs Campaigns
// ==========================================
const currentMainTab = ref<'subscribers' | 'campaigns'>('subscribers')

// ==========================================
// 2. Subscribers State
// ==========================================
const subscribers = ref<SubscriberItem[]>([])
const stats = ref<SubscriberStats>({
  total: 0,
  subscribed: 0,
  unsubscribed: 0,
  this_month: 0
})
const isLoading = ref(false)
const isExporting = ref(false)

// Filters & Pagination for Subscribers
const searchQuery = ref('')
const selectedStatus = ref<'all' | 'subscribed' | 'unsubscribed'>('all')
const currentPage = ref(1)
const perPage = ref(15)
const totalItems = ref(0)
const lastPage = ref(1)

// Selection & Bulk Actions
const selectedIds = ref<number[]>([])

// Modals & Actions for Subscribers
const isDeleteModalOpen = ref(false)
const subscriberToDelete = ref<SubscriberItem | null>(null)
const isDeleting = ref(false)

const isBulkDeleteModalOpen = ref(false)
const isBulkDeleting = ref(false)

// ==========================================
// 3. Campaigns & Scheduling State
// ==========================================
const campaigns = ref<SubscriberCampaign[]>([])
const campaignStats = ref<CampaignStats>({
  total_campaigns: 0,
  scheduled: 0,
  sent: 0,
  total_emails_sent: 0,
  total_active_subscribers: 0
})
const isCampaignsLoading = ref(false)
const campaignSearchQuery = ref('')
const selectedCampaignStatus = ref<string>('all')
const campaignsCurrentPage = ref(1)
const campaignsPerPage = ref(10)
const campaignsTotal = ref(0)
const campaignsLastPage = ref(1)

// Modals for Campaigns
const isBroadcastModalOpen = ref(false)
const broadcastSelectedSubscribers = ref<SubscriberItem[]>([])

const isDetailModalOpen = ref(false)
const detailCampaignId = ref<number | null>(null)

const isDeleteCampaignModalOpen = ref(false)
const campaignToDelete = ref<SubscriberCampaign | null>(null)
const isDeletingCampaign = ref(false)

// Notice / Toast
const notice = ref<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
let noticeTimer: any = null

const showNotice = (type: 'success' | 'error' | 'info', message: string) => {
  notice.value = { type, message }
  if (noticeTimer) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    notice.value = null
  }, 5000)
}

// Copy to clipboard helper
const copiedId = ref<number | null>(null)
const copyEmail = async (sub: SubscriberItem) => {
  try {
    await navigator.clipboard.writeText(sub.email)
    copiedId.value = sub.id
    setTimeout(() => {
      copiedId.value = null
    }, 2000)
  } catch (err) {
    showNotice('error', 'Gagal menyalin email.')
  }
}

// ==========================================
// 4. Fetch Subscribers
// ==========================================
const fetchSubscribers = async () => {
  isLoading.value = true
  try {
    const res = await subscriberService.getSubscribers({
      page: currentPage.value,
      per_page: perPage.value,
      search: searchQuery.value || undefined,
      status: selectedStatus.value !== 'all' ? selectedStatus.value : undefined,
      sort_by: 'created_at',
      sort_dir: 'desc'
    })

    subscribers.value = Array.isArray(res?.data) ? res.data : []
    if (res.pagination) {
      currentPage.value = res.pagination.current_page
      lastPage.value = res.pagination.last_page
      totalItems.value = res.pagination.total
    }
    if (res.stats) {
      stats.value = res.stats
    }
    selectedIds.value = []
  } catch (err: any) {
    showNotice('error', err?.response?.data?.message || 'Gagal memuat data subscriber.')
  } finally {
    isLoading.value = false
  }
}

// Watch filters for Subscribers
let searchDebounce: any = null
watch(searchQuery, () => {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => {
    currentPage.value = 1
    fetchSubscribers()
  }, 350)
})

watch(selectedStatus, () => {
  currentPage.value = 1
  fetchSubscribers()
})

// ==========================================
// 5. Fetch Campaigns & Schedules
// ==========================================
const fetchCampaigns = async (silent = false) => {
  if (!silent) isCampaignsLoading.value = true
  try {
    const res = await subscriberCampaignService.getCampaigns({
      page: campaignsCurrentPage.value,
      per_page: campaignsPerPage.value,
      search: campaignSearchQuery.value || undefined,
      status: selectedCampaignStatus.value !== 'all' ? selectedCampaignStatus.value : undefined
    })

    campaigns.value = Array.isArray(res?.data) ? res.data : []
    if (res.pagination) {
      campaignsCurrentPage.value = res.pagination.current_page
      campaignsLastPage.value = res.pagination.last_page
      campaignsTotal.value = res.pagination.total
    }
    if (res.stats) {
      campaignStats.value = res.stats
    }
  } catch (err: any) {
    if (!silent) {
      showNotice('error', err?.response?.data?.message || 'Gagal memuat riwayat kampanye broadcast.')
    }
  } finally {
    if (!silent) isCampaignsLoading.value = false
  }
}

// Watch filters for Campaigns
let campaignSearchDebounce: any = null
watch(campaignSearchQuery, () => {
  if (campaignSearchDebounce) clearTimeout(campaignSearchDebounce)
  campaignSearchDebounce = setTimeout(() => {
    campaignsCurrentPage.value = 1
    fetchCampaigns()
  }, 350)
})

watch(selectedCampaignStatus, () => {
  campaignsCurrentPage.value = 1
  fetchCampaigns()
})

// Checkbox helpers
const isAllSelected = computed(() => {
  return Array.isArray(subscribers.value) && subscribers.value.length > 0 && subscribers.value.every(s => selectedIds.value.includes(s.id))
})

const toggleSelectAll = () => {
  if (!Array.isArray(subscribers.value)) return
  if (isAllSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = subscribers.value.map(s => s.id)
  }
}

const toggleSelect = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
  } else {
    selectedIds.value.push(id)
  }
}

const selectedSubscribersList = computed(() => {
  return Array.isArray(subscribers.value) ? subscribers.value.filter(s => selectedIds.value.includes(s.id)) : []
})

// Single Delete Subscriber
const openDeleteModal = (item: SubscriberItem) => {
  subscriberToDelete.value = item
  isDeleteModalOpen.value = true
}

const confirmDelete = async () => {
  if (!subscriberToDelete.value) return
  isDeleting.value = true
  try {
    await subscriberService.deleteSubscriber(subscriberToDelete.value.id)
    showNotice('success', `Subscriber ${subscriberToDelete.value.email} berhasil dihapus.`)
    isDeleteModalOpen.value = false
    subscriberToDelete.value = null
    await fetchSubscribers()
  } catch (err: any) {
    showNotice('error', err?.response?.data?.message || 'Gagal menghapus subscriber.')
  } finally {
    isDeleting.value = false
  }
}

// Bulk Delete Subscribers
const openBulkDeleteModal = () => {
  if (selectedIds.value.length === 0) return
  isBulkDeleteModalOpen.value = true
}

const confirmBulkDelete = async () => {
  isBulkDeleting.value = true
  try {
    await subscriberService.bulkDeleteSubscribers(selectedIds.value)
    showNotice('success', `${selectedIds.value.length} subscriber terpilih berhasil dihapus.`)
    isBulkDeleteModalOpen.value = false
    selectedIds.value = []
    await fetchSubscribers()
  } catch (err: any) {
    showNotice('error', err?.response?.data?.message || 'Gagal menghapus subscriber terpilih.')
  } finally {
    isBulkDeleting.value = false
  }
}

// Toggle Status (Subscribed <-> Unsubscribed)
const toggleStatus = async (item: SubscriberItem) => {
  try {
    const updated = await subscriberService.toggleStatus(item.id)
    item.status = updated.status
    item.unsubscribed_at = updated.unsubscribed_at
    showNotice('success', `Status ${item.email} diubah menjadi ${item.status}.`)
    if (item.status === 'subscribed') {
      stats.value.subscribed++
      stats.value.unsubscribed = Math.max(0, stats.value.unsubscribed - 1)
    } else {
      stats.value.unsubscribed++
      stats.value.subscribed = Math.max(0, stats.value.subscribed - 1)
    }
  } catch (err: any) {
    showNotice('error', err?.response?.data?.message || 'Gagal mengubah status subscriber.')
  }
}

// Export CSV
const exportSubscribers = async () => {
  isExporting.value = true
  try {
    const blob = await subscriberService.exportCsv({
      search: searchQuery.value || undefined,
      status: selectedStatus.value !== 'all' ? selectedStatus.value : undefined
    })

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `kencana-subscribers-${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    showNotice('success', 'File CSV subscriber berhasil diunduh.')
  } catch (err: any) {
    showNotice('error', 'Gagal mengekspor data subscriber.')
  } finally {
    isExporting.value = false
  }
}

// ==========================================
// 6. Campaign Actions
// ==========================================
const openBroadcastModal = (targetSubs?: SubscriberItem[]) => {
  broadcastSelectedSubscribers.value = targetSubs || []
  isBroadcastModalOpen.value = true
}

const onCampaignCreated = (campaign: SubscriberCampaign) => {
  showNotice('success', campaign.status === 'sent'
    ? `Email broadcast berhasil dikirim ke ${campaign.total_sent} pelanggan!`
    : 'Email broadcast berhasil dijadwalkan!'
  )
  fetchCampaigns()
  currentMainTab.value = 'campaigns'
}

const openCampaignDetail = (id: number) => {
  detailCampaignId.value = id
  isDetailModalOpen.value = true
}

const sendCampaignNow = async (camp: SubscriberCampaign) => {
  if (!confirm(`Kirim broadcast "${camp.title}" sekarang ke seluruh target?`)) return
  try {
    await subscriberCampaignService.sendNow(camp.id)
    showNotice('success', `Kampanye "${camp.title}" berhasil diproses sekarang.`)
    fetchCampaigns()
  } catch (err: any) {
    showNotice('error', err?.response?.data?.message || 'Gagal memproses kampanye.')
  }
}

const cancelCampaign = async (camp: SubscriberCampaign) => {
  if (!confirm(`Batalkan jadwal pengiriman "${camp.title}"?`)) return
  try {
    await subscriberCampaignService.cancelCampaign(camp.id)
    showNotice('success', `Jadwal kampanye "${camp.title}" dibatalkan.`)
    fetchCampaigns()
  } catch (err: any) {
    showNotice('error', err?.response?.data?.message || 'Gagal membatalkan jadwal kampanye.')
  }
}

const openDeleteCampaignModal = (camp: SubscriberCampaign) => {
  campaignToDelete.value = camp
  isDeleteCampaignModalOpen.value = true
}

const confirmDeleteCampaign = async () => {
  if (!campaignToDelete.value) return
  isDeletingCampaign.value = true
  try {
    await subscriberCampaignService.deleteCampaign(campaignToDelete.value.id)
    showNotice('success', `Kampanye "${campaignToDelete.value.title}" berhasil dihapus.`)
    isDeleteCampaignModalOpen.value = false
    campaignToDelete.value = null
    await fetchCampaigns()
  } catch (err: any) {
    showNotice('error', err?.response?.data?.message || 'Gagal menghapus kampanye.')
  } finally {
    isDeletingCampaign.value = false
  }
}

// Format Date
const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(d)
  } catch {
    return dateStr
  }
}

// Clean Source URL for Display
const formatSourceUrl = (url?: string) => {
  if (!url) return '-'
  try {
    const parsed = new URL(url)
    return parsed.pathname === '/' ? 'Halaman Beranda' : parsed.pathname
  } catch {
    return url === '/' ? 'Halaman Beranda' : url
  }
}

const getCategoryLabel = (cat: string) => {
  const map: Record<string, string> = {
    promo: '🏷️ Promo Diskon',
    event: '🎪 Undangan Event',
    product: '🚀 Produk Baru',
    announcement: '📢 Pengumuman'
  }
  return map[cat] || cat
}

let campaignPollingTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  fetchSubscribers()
  fetchCampaigns()

  // Poll every 15s while there are scheduled/sending campaigns so due schedules execute & refresh automatically
  campaignPollingTimer = setInterval(() => {
    const hasPending = campaignStats.value.scheduled > 0 ||
      campaigns.value.some(c => c.status === 'scheduled' || c.status === 'sending')
    if (hasPending) {
      fetchCampaigns(true)
    }
  }, 15000)
})

onUnmounted(() => {
  if (campaignPollingTimer) {
    clearInterval(campaignPollingTimer)
    campaignPollingTimer = null
  }
})
</script>

<template>
  <div class="space-y-6">
    <!-- Notice Toast -->
    <AdminNotice
      v-if="notice"
      :type="notice.type"
      :message="notice.message"
      @close="notice = null"
    />

    <!-- Header -->
    <PageHeader
      title="Pelanggan Newsletter"
      subtitle="Manajemen pendaftaran email langganan promo, diskon, event & kirim blast email terjadwal"
      :totalCount="stats.total"
      totalLabel="Total Pelanggan"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <!-- Main Button: Kirim Broadcast Email -->
          <button
            @click="openBroadcastModal()"
            class="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#C8102E] hover:bg-[#A80D26] text-white transition cursor-pointer"
          >
            <Send class="w-3.5 h-3.5" />
            <span>Kirim Broadcast / Promo</span>
          </button>

          <!-- Refresh -->
          <button
            @click="currentMainTab === 'subscribers' ? fetchSubscribers() : fetchCampaigns()"
            :disabled="isLoading || isCampaignsLoading"
            class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-60 cursor-pointer"
            title="Muat ulang data"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading || isCampaignsLoading }" />
            <span class="hidden sm:inline">Refresh</span>
          </button>

          <!-- Export CSV -->
          <button
            v-if="currentMainTab === 'subscribers'"
            @click="exportSubscribers"
            :disabled="isExporting || stats.total === 0"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 transition disabled:opacity-60 cursor-pointer"
          >
            <Download class="w-3.5 h-3.5" :class="{ 'animate-bounce': isExporting }" />
            <span>{{ isExporting ? 'Mengekspor...' : 'Ekspor CSV' }}</span>
          </button>
        </div>
      </template>
    </PageHeader>

    <!-- Top View Switcher Navigation -->
    <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
      <div class="flex items-center gap-2">
        <!-- Tab 1: Pelanggan -->
        <button
          @click="currentMainTab = 'subscribers'"
          class="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition cursor-pointer"
          :class="currentMainTab === 'subscribers'
            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'"
        >
          <Users class="w-4 h-4" />
          <span>Daftar Pelanggan</span>
          <span
            class="text-[10px] px-2 py-0.5 rounded-full"
            :class="currentMainTab === 'subscribers' ? 'bg-white/20 dark:bg-slate-900/20' : 'bg-slate-200 dark:bg-slate-700'"
          >
            {{ stats.total }}
          </span>
        </button>

        <!-- Tab 2: Riwayat & Jadwal Broadcast -->
        <button
          @click="currentMainTab = 'campaigns'; fetchCampaigns()"
          class="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition cursor-pointer relative"
          :class="currentMainTab === 'campaigns'
            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'"
        >
          <Clock class="w-4 h-4" />
          <span>Riwayat &amp; Jadwal Broadcast</span>

          <!-- Scheduled Badge Notification -->
          <span
            v-if="campaignStats.scheduled > 0"
            class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#C8102E] text-white flex items-center gap-1 animate-pulse"
            title="Ada email dalam antrean jadwal pengiriman"
          >
            <Clock class="w-3 h-3" />
            {{ campaignStats.scheduled }} Terjadwal
          </span>
          <span
            v-else
            class="text-[10px] px-2 py-0.5 rounded-full"
            :class="currentMainTab === 'campaigns' ? 'bg-white/20 dark:bg-slate-900/20' : 'bg-slate-200 dark:bg-slate-700'"
          >
            {{ campaignStats.total_campaigns }}
          </span>
        </button>
      </div>

      <!-- Quick Action on Right -->
      <button
        v-if="currentMainTab === 'campaigns'"
        @click="openBroadcastModal()"
        class="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8102E] hover:underline cursor-pointer"
      >
        <Plus class="w-3.5 h-3.5" />
        <span>Buat Jadwal Baru</span>
      </button>
    </div>

    <!-- ========================================== -->
    <!-- VIEW 1: DAFTAR PELANGGAN NEWSLETTER       -->
    <!-- ========================================== -->
    <div v-show="currentMainTab === 'subscribers'" class="space-y-6">
      
      <!-- Stats Cards Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <!-- Total Subscribers -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Total Pelanggan</span>
            <div class="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300">
              <Mail class="w-4 h-4" />
            </div>
          </div>
          <p class="text-2xl font-semibold text-slate-900 dark:text-white mt-2 tabular-nums">{{ stats.total }}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Semua data tersimpan</p>
        </div>

        <!-- Active Subscribed -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Aktif Berlangganan</span>
            <div class="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300">
              <CheckCircle2 class="w-4 h-4" />
            </div>
          </div>
          <p class="text-2xl font-semibold text-slate-900 dark:text-white mt-2 tabular-nums">{{ stats.subscribed }}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Siap menerima blast email</p>
        </div>

        <!-- Unsubscribed -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Berhenti (Unsubscribed)</span>
            <div class="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300">
              <AlertCircle class="w-4 h-4" />
            </div>
          </div>
          <p class="text-2xl font-semibold text-slate-900 dark:text-white mt-2 tabular-nums">{{ stats.unsubscribed }}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Opt-out dari newsletter</p>
        </div>

        <!-- This Month -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Bulan Ini</span>
            <div class="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300">
              <Sparkles class="w-4 h-4" />
            </div>
          </div>
          <p class="text-2xl font-semibold text-slate-900 dark:text-white mt-2 tabular-nums">{{ stats.this_month }}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Pertumbuhan bulan berjalan</p>
        </div>
      </div>

      <!-- Filters & Bulk Actions Card -->
      <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-4 shadow-xs space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <!-- Search & Filter Controls -->
          <div class="flex flex-wrap items-center gap-2.5 flex-1">
            <!-- Search input -->
            <div class="relative flex-1 min-w-[220px] max-w-md">
              <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Cari email, kota, atau URL sumber..."
                class="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E] dark:placeholder-slate-500"
              />
            </div>

            <!-- Status Filter -->
            <div class="w-44">
              <select
                v-model="selectedStatus"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              >
                <option value="all">Semua Status</option>
                <option value="subscribed">Subscribed (Aktif)</option>
                <option value="unsubscribed">Unsubscribed (Berhenti)</option>
              </select>
            </div>
          </div>

          <!-- Bulk Action Button (Active when items selected) -->
          <div v-if="selectedIds.length > 0" class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2.5 py-1 rounded-lg">
              {{ selectedIds.length }} dipilih
            </span>

            <!-- Send email to selected -->
            <button
              @click="openBroadcastModal(selectedSubscribersList)"
              class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition shadow-xs cursor-pointer"
            >
              <Send class="w-3.5 h-3.5" />
              <span>Kirim Email ke ({{ selectedIds.length }}) Terpilih</span>
            </button>

            <!-- Bulk Delete -->
            <button
              @click="openBulkDeleteModal"
              class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white transition shadow-xs cursor-pointer"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>Hapus Terpilih</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Data Table Card -->
      <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg shadow-xs overflow-hidden">
        <!-- Loading Skeleton -->
        <div v-if="isLoading && subscribers.length === 0" class="p-8 text-center space-y-3">
          <RefreshCw class="w-6 h-6 text-slate-400 animate-spin mx-auto" />
          <p class="text-xs text-slate-500 dark:text-slate-400">Memuat data subscriber...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="subscribers.length === 0" class="p-12 text-center space-y-3">
          <div class="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center text-slate-400 mx-auto">
            <Mail class="w-6 h-6" />
          </div>
          <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">Tidak ada subscriber ditemukan</p>
          <p class="text-xs text-slate-500 max-w-sm mx-auto dark:text-slate-400">
            Belum ada subscriber yang sesuai dengan pencarian atau filter yang dipilih.
          </p>
        </div>

        <!-- Table -->
        <div v-else class="w-full overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse min-w-[700px]">
            <thead class="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-700/80">
              <tr>
                <!-- Checkbox Master -->
                <th class="w-10 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    :checked="isAllSelected"
                    @change="toggleSelectAll"
                    class="rounded text-[#C8102E] focus:ring-[#C8102E]/20 border-slate-300 dark:border-slate-600 cursor-pointer bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                </th>
                <th class="px-3.5 py-3">Email &amp; Kota</th>
                <th class="px-3 py-3">Halaman Asal</th>
                <th class="px-3 py-3 text-center">Status</th>
                <th class="px-3 py-3">Tanggal Subscribe</th>
                <th class="w-24 px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr
                v-for="sub in subscribers"
                :key="sub.id"
                class="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
                :class="{ 'bg-red-50/30 dark:bg-red-950/10': selectedIds.includes(sub.id) }"
              >
                <!-- Checkbox -->
                <td class="w-10 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    :checked="selectedIds.includes(sub.id)"
                    @change="toggleSelect(sub.id)"
                    class="rounded text-[#C8102E] focus:ring-[#C8102E]/20 border-slate-300 dark:border-slate-600 cursor-pointer bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                </td>

                <!-- Email & Perangkat / IP -->
                <td class="px-3.5 py-3">
                  <div class="flex items-center gap-1.5">
                    <span class="font-medium text-slate-900 dark:text-slate-100 select-all truncate max-w-[220px] sm:max-w-[260px]" :title="sub.email">
                      {{ sub.email }}
                    </span>
                    <button
                      @click="copyEmail(sub)"
                      class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0 cursor-pointer"
                      title="Salin email"
                    >
                      <Check v-if="copiedId === sub.id" class="w-3.5 h-3.5 text-emerald-500" />
                      <Copy v-else class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div class="mt-1 flex flex-col gap-0.5">
                    <!-- Lokasi Pengunjung (Kota) -->
                    <div
                      v-if="sub.city"
                      class="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                      :title="[sub.city, sub.region, sub.country].filter(Boolean).join(', ')"
                    >
                      <MapPin class="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span class="truncate max-w-[210px]">
                        {{ sub.city }}<span v-if="sub.region" class="font-normal text-slate-500 dark:text-slate-400">, {{ sub.region }}</span>
                      </span>
                    </div>
                    <div
                      v-else
                      class="flex items-center gap-1.5 text-[11px] text-slate-400"
                    >
                      <MapPin class="w-3 h-3 text-slate-400 shrink-0" />
                      <span>Kota tidak tercatat</span>
                    </div>
                  </div>
                </td>

                <!-- Source URL -->
                <td class="px-3 py-3">
                  <div class="flex items-center gap-1.5 max-w-[180px] lg:max-w-[220px]" :title="sub.source_url || '-'">
                    <Globe class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <a
                      v-if="sub.source_url && sub.source_url.startsWith('http')"
                      :href="sub.source_url"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="truncate hover:text-[#C8102E] hover:underline"
                    >
                      {{ formatSourceUrl(sub.source_url) }}
                    </a>
                    <span v-else class="truncate text-slate-500 dark:text-slate-400">
                      {{ formatSourceUrl(sub.source_url) }}
                    </span>
                  </div>
                </td>

                <!-- Status Badge -->
                <td class="px-3 py-3 text-center whitespace-nowrap">
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                    :class="sub.status === 'subscribed'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700'"
                  >
                    <span
                      class="w-1.5 h-1.5 rounded-full"
                      :class="sub.status === 'subscribed' ? 'bg-emerald-500' : 'bg-slate-400'"
                    ></span>
                    {{ sub.status === 'subscribed' ? 'Subscribed' : 'Unsubscribed' }}
                  </span>
                </td>

                <!-- Created At -->
                <td class="px-3 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  <div class="flex items-center gap-1.5">
                    <Calendar class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{{ formatDate(sub.created_at) }}</span>
                  </div>
                </td>

                <!-- Actions -->
                <td class="w-24 px-3 py-3 text-right whitespace-nowrap">
                  <div class="inline-flex items-center gap-1">
                    <!-- Send Direct Email -->
                    <button
                      @click="openBroadcastModal([sub])"
                      class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 transition cursor-pointer"
                      title="Kirim email broadcast ke pelanggan ini"
                    >
                      <Send class="w-4 h-4" />
                    </button>

                    <!-- Delete -->
                    <button
                      @click="openDeleteModal(sub)"
                      class="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition cursor-pointer"
                      title="Hapus Subscriber"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div
          v-if="totalItems > 0"
          class="px-4 py-3.5 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400"
        >
          <div>
            Menampilkan <span class="font-semibold text-slate-700 dark:text-slate-200">{{ (currentPage - 1) * perPage + 1 }}</span>
            sampai <span class="font-semibold text-slate-700 dark:text-slate-200">{{ Math.min(currentPage * perPage, totalItems) }}</span>
            dari <span class="font-semibold text-slate-700 dark:text-slate-200">{{ totalItems }}</span> subscriber
          </div>

          <div class="flex items-center gap-1">
            <button
              @click="currentPage--; fetchSubscribers()"
              :disabled="currentPage <= 1 || isLoading"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>
            <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200">
              Hal {{ currentPage }} / {{ lastPage }}
            </span>
            <button
              @click="currentPage++; fetchSubscribers()"
              :disabled="currentPage >= lastPage || isLoading"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================================================== -->
    <!-- VIEW 2: RIWAYAT & JADWAL EMAIL BROADCAST (CAMPAIGNS) -->
    <!-- ==================================================== -->
    <div v-show="currentMainTab === 'campaigns'" class="space-y-6">
      
      <!-- Campaign Stats Cards Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <!-- Total Campaigns -->
        <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-4 shadow-xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Total Kampanye</span>
            <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center text-slate-700 dark:text-slate-300">
              <Mail class="w-4 h-4" />
            </div>
          </div>
          <p class="text-2xl font-semibold text-slate-900 dark:text-white mt-2">{{ campaignStats.total_campaigns }}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Semua riwayat pengiriman</p>
        </div>

        <!-- Scheduled (In Queue) -->
        <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-4 shadow-xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Jadwal Menunggu (Scheduled)</span>
            <div class="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600">
              <Clock class="w-4 h-4" />
            </div>
          </div>
          <p class="text-2xl font-semibold text-blue-600 dark:text-blue-400 mt-2">{{ campaignStats.scheduled }}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Menunggu waktu kirim otomatis</p>
        </div>

        <!-- Sent Successfully -->
        <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-4 shadow-xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Kampanye Selesai</span>
            <div class="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 class="w-4 h-4" />
            </div>
          </div>
          <p class="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 mt-2">{{ campaignStats.sent }}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Berhasil terkirim ke subscriber</p>
        </div>

        <!-- Total Emails Delivered -->
        <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-4 shadow-xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Total Email Terkirim</span>
            <div class="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center text-purple-600">
              <SendHorizontal class="w-4 h-4" />
            </div>
          </div>
          <p class="text-2xl font-semibold text-purple-600 dark:text-purple-400 mt-2">{{ campaignStats.total_emails_sent }}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Akumulasi penerima blast</p>
        </div>
      </div>

      <!-- Filters & Action Bar -->
      <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-4 shadow-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5 flex-1">
            <!-- Search -->
            <div class="relative flex-1 min-w-[220px] max-w-md">
              <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="campaignSearchQuery"
                type="text"
                placeholder="Cari subjek email atau konten..."
                class="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E] dark:placeholder-slate-500"
              />
            </div>

            <!-- Status Filter -->
            <div class="w-44">
              <select
                v-model="selectedCampaignStatus"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              >
                <option value="all">Semua Status</option>
                <option value="scheduled">Terjadwal (Scheduled)</option>
                <option value="sending">Sedang Mengirim</option>
                <option value="sent">Terkirim (Sent)</option>
                <option value="cancelled">Dibatalkan</option>
                <option value="failed">Gagal</option>
              </select>
            </div>
          </div>

          <!-- Create Campaign Button -->
          <button
            @click="openBroadcastModal()"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white transition shadow-xs cursor-pointer shrink-0"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Buat Broadcast / Jadwal Baru</span>
          </button>
        </div>
      </div>

      <!-- Campaigns Table Card -->
      <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-lg shadow-xs overflow-hidden">
        <!-- Loading -->
        <div v-if="isCampaignsLoading && campaigns.length === 0" class="p-8 text-center space-y-3">
          <RefreshCw class="w-6 h-6 text-slate-400 animate-spin mx-auto" />
          <p class="text-xs text-slate-500 dark:text-slate-400">Memuat riwayat email broadcast...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="campaigns.length === 0" class="p-12 text-center space-y-3">
          <div class="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center text-slate-400 mx-auto">
            <Mail class="w-6 h-6" />
          </div>
          <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">Belum ada email broadcast dibuat</p>
          <p class="text-xs text-slate-500 max-w-sm mx-auto dark:text-slate-400">
            Gunakan tombol "Kirim Broadcast / Promo" untuk mengirimkan email otomatis diskon atau event ke semua subscriber Kencana.
          </p>
          <button
            @click="openBroadcastModal()"
            class="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white transition shadow-xs cursor-pointer"
          >
            <Send class="w-3.5 h-3.5" />
            <span>Kirim Broadcast Sekarang</span>
          </button>
        </div>

        <!-- Table -->
        <div v-else class="w-full overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse min-w-[750px]">
            <thead class="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-700/80">
              <tr>
                <th class="px-4 py-3">Subjek &amp; Kategori</th>
                <th class="px-3 py-3">Target Penerima</th>
                <th class="px-3 py-3 text-center">Status</th>
                <th class="px-3 py-3">Jadwal / Waktu Kirim</th>
                <th class="px-3 py-3 text-center">Terkirim / Gagal</th>
                <th class="w-28 px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr
                v-for="camp in campaigns"
                :key="camp.id"
                class="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
              >
                <!-- Subject & Category -->
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2 mb-0.5">
                    <span
                      class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold"
                      :class="{
                        'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 border border-red-200/60': camp.category === 'promo',
                        'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200/60': camp.category === 'event',
                        'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200/60': camp.category === 'product',
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200': camp.category === 'announcement'
                      }"
                    >
                      {{ getCategoryLabel(camp.category) }}
                    </span>
                    <span class="text-[11px] text-slate-400">#{{ camp.id }}</span>
                  </div>
                  <p class="font-semibold text-slate-900 dark:text-slate-100 max-w-sm truncate" :title="camp.title">
                    {{ camp.title }}
                  </p>
                  <p v-if="camp.preview_text" class="text-[11px] text-slate-400 italic max-w-sm truncate">
                    {{ camp.preview_text }}
                  </p>
                </td>

                <!-- Target -->
                <td class="px-3 py-3">
                  <div class="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                    <Users class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{{ camp.total_recipients }} Pelanggan</span>
                  </div>
                  <span class="text-[10px] text-slate-400">
                    {{ camp.target_type === 'all_active' ? 'Semua subscriber aktif' : 'Subscriber terpilih' }}
                  </span>
                </td>

                <!-- Status Badge -->
                <td class="px-3 py-3 text-center whitespace-nowrap">
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                    :class="{
                      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200': camp.status === 'sent',
                      'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200': camp.status === 'scheduled',
                      'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 animate-pulse': camp.status === 'sending',
                      'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200': camp.status === 'cancelled',
                      'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 border border-red-200': camp.status === 'failed'
                    }"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-current"></span>
                    <span v-if="camp.status === 'scheduled'">Terjadwal</span>
                    <span v-else-if="camp.status === 'sending'">Sedang Mengirim</span>
                    <span v-else-if="camp.status === 'sent'">Terkirim</span>
                    <span v-else-if="camp.status === 'cancelled'">Dibatalkan</span>
                    <span v-else-if="camp.status === 'failed'">Gagal</span>
                  </span>
                </td>

                <!-- Scheduled / Sent Time -->
                <td class="px-3 py-3 whitespace-nowrap">
                  <div class="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                    <Clock class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{{ formatDate(camp.scheduled_at || camp.completed_at || camp.created_at) }}</span>
                  </div>
                  <span v-if="camp.status === 'scheduled'" class="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">
                    Dijadwalkan otomatis
                  </span>
                  <span v-else-if="camp.status === 'sent'" class="text-[10px] text-emerald-600 dark:text-emerald-400">
                    Selesai diproses
                  </span>
                </td>

                <!-- Delivered stats -->
                <td class="px-3 py-3 text-center whitespace-nowrap">
                  <div class="font-semibold text-slate-800 dark:text-slate-200">
                    <span class="text-emerald-600">{{ camp.total_sent }}</span>
                    <span class="text-slate-400 font-normal"> / </span>
                    <span class="text-red-500">{{ camp.total_failed }}</span>
                  </div>
                </td>

                <!-- Actions -->
                <td class="w-28 px-4 py-3 text-right whitespace-nowrap">
                  <div class="inline-flex items-center gap-1">
                    <!-- If Scheduled: Quick Send Now -->
                    <button
                      v-if="camp.status === 'scheduled'"
                      @click="sendCampaignNow(camp)"
                      class="p-1.5 rounded-lg border border-blue-200 dark:border-blue-900/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-blue-600 dark:text-blue-400 transition cursor-pointer"
                      title="Kirim Sekarang Tanpa Menunggu Jadwal"
                    >
                      <Play class="w-3.5 h-3.5" />
                    </button>

                    <!-- If Scheduled: Cancel Schedule -->
                    <button
                      v-if="camp.status === 'scheduled'"
                      @click="cancelCampaign(camp)"
                      class="p-1.5 rounded-lg border border-amber-200 dark:border-amber-900/60 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-600 dark:text-amber-400 transition cursor-pointer"
                      title="Batalkan Jadwal Pengiriman"
                    >
                      <Ban class="w-3.5 h-3.5" />
                    </button>

                    <!-- View Details & Logs -->
                    <button
                      @click="openCampaignDetail(camp.id)"
                      class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
                      title="Lihat Rincian & Log Penerima"
                    >
                      <Eye class="w-3.5 h-3.5" />
                    </button>

                    <!-- Delete -->
                    <button
                      @click="openDeleteCampaignModal(camp)"
                      class="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition cursor-pointer"
                      title="Hapus Riwayat Kampanye"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination for Campaigns -->
        <div
          v-if="campaignsTotal > 0"
          class="px-4 py-3.5 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400"
        >
          <div>
            Menampilkan <span class="font-semibold text-slate-700 dark:text-slate-200">{{ (campaignsCurrentPage - 1) * campaignsPerPage + 1 }}</span>
            sampai <span class="font-semibold text-slate-700 dark:text-slate-200">{{ Math.min(campaignsCurrentPage * campaignsPerPage, campaignsTotal) }}</span>
            dari <span class="font-semibold text-slate-700 dark:text-slate-200">{{ campaignsTotal }}</span> kampanye
          </div>

          <div class="flex items-center gap-1">
            <button
              @click="campaignsCurrentPage--; fetchCampaigns()"
              :disabled="campaignsCurrentPage <= 1 || isCampaignsLoading"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>
            <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200">
              Hal {{ campaignsCurrentPage }} / {{ campaignsLastPage }}
            </span>
            <button
              @click="campaignsCurrentPage++; fetchCampaigns()"
              :disabled="campaignsCurrentPage >= campaignsLastPage || isCampaignsLoading"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- MODALS                                     -->
    <!-- ========================================== -->

    <!-- 1. Broadcast / Promo Compose & Schedule Modal -->
    <BroadcastEmailModal
      :isOpen="isBroadcastModalOpen"
      :totalActiveSubscribers="stats.subscribed"
      :selectedSubscribers="broadcastSelectedSubscribers"
      @close="isBroadcastModalOpen = false; broadcastSelectedSubscribers = []"
      @created="onCampaignCreated"
    />

    <!-- 2. Campaign Detail Modal -->
    <CampaignDetailModal
      :isOpen="isDetailModalOpen"
      :campaignId="detailCampaignId"
      @close="isDetailModalOpen = false; detailCampaignId = null"
      @updated="fetchCampaigns"
    />

    <!-- 3. Single Confirm Delete Subscriber Modal -->
    <ConfirmDeleteModal
      :isOpen="isDeleteModalOpen"
      title="Hapus Subscriber"
      :message="`Apakah Anda yakin ingin menghapus pelanggan ${subscriberToDelete?.email || ''} dari daftar newsletter?`"
      :itemName="subscriberToDelete?.email"
      confirmLabel="Ya, Hapus Subscriber"
      :isLoading="isDeleting"
      @close="isDeleteModalOpen = false"
      @confirm="confirmDelete"
    />

    <!-- 4. Bulk Confirm Delete Subscribers Modal -->
    <ConfirmDeleteModal
      :isOpen="isBulkDeleteModalOpen"
      title="Hapus Banyak Subscriber"
      :message="`Apakah Anda yakin ingin menghapus ${selectedIds.length} subscriber terpilih secara permanen?`"
      :itemName="`${selectedIds.length} Pelanggan Newsletter`"
      confirmLabel="Ya, Hapus Semua Terpilih"
      :isLoading="isBulkDeleting"
      @close="isBulkDeleteModalOpen = false"
      @confirm="confirmBulkDelete"
    />

    <!-- 5. Delete Campaign Modal -->
    <ConfirmDeleteModal
      :isOpen="isDeleteCampaignModalOpen"
      title="Hapus Kampanye Broadcast"
      :message="`Apakah Anda yakin ingin menghapus riwayat kampanye '${campaignToDelete?.title || ''}' berserta seluruh catatan log penerimanya?`"
      :itemName="campaignToDelete?.title"
      confirmLabel="Ya, Hapus Kampanye"
      :isLoading="isDeletingCampaign"
      @close="isDeleteCampaignModalOpen = false"
      @confirm="confirmDeleteCampaign"
    />
  </div>
</template>
