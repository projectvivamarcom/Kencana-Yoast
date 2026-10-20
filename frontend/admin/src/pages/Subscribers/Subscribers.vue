<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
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
  ToggleLeft,
  ToggleRight,
  Globe,
  Monitor
} from 'lucide-vue-next'
import { subscriberService, type SubscriberItem, type SubscriberStats } from '../../services/subscriberService'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'

// State
const subscribers = ref<SubscriberItem[]>([])
const stats = ref<SubscriberStats>({
  total: 0,
  subscribed: 0,
  unsubscribed: 0,
  this_month: 0
})
const isLoading = ref(false)
const isExporting = ref(false)

// Filters & Pagination
const searchQuery = ref('')
const selectedStatus = ref<'all' | 'subscribed' | 'unsubscribed'>('all')
const currentPage = ref(1)
const perPage = ref(15)
const totalItems = ref(0)
const lastPage = ref(1)

// Selection & Bulk Actions
const selectedIds = ref<number[]>([])

// Modals & Actions
const isDeleteModalOpen = ref(false)
const subscriberToDelete = ref<SubscriberItem | null>(null)
const isDeleting = ref(false)

const isBulkDeleteModalOpen = ref(false)
const isBulkDeleting = ref(false)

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

// Fetch Subscribers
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

    subscribers.value = res.data || []
    if (res.pagination) {
      currentPage.value = res.pagination.current_page
      lastPage.value = res.pagination.last_page
      totalItems.value = res.pagination.total
    }
    if (res.stats) {
      stats.value = res.stats
    }
    // Clear selection on page change or reload
    selectedIds.value = []
  } catch (err: any) {
    showNotice('error', err?.response?.data?.message || 'Gagal memuat data subscriber.')
  } finally {
    isLoading.value = false
  }
}

// Watch filters with debounce for search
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

// Checkbox helpers
const isAllSelected = computed(() => {
  return subscribers.value.length > 0 && subscribers.value.every(s => selectedIds.value.includes(s.id))
})

const toggleSelectAll = () => {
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

// Single Delete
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

// Bulk Delete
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
    // Update stats locally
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

onMounted(() => {
  fetchSubscribers()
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
      subtitle="Manajemen pendaftaran email langganan promo & info penawaran terbaik website Kencana"
      :totalCount="stats.total"
      totalLabel="Total Pelanggan"
    >
      <template #actions>
        <div class="flex items-center gap-2">
          <!-- Refresh -->
          <button
            @click="fetchSubscribers"
            :disabled="isLoading"
            class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs disabled:opacity-60 cursor-pointer"
            title="Muat ulang data"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
            <span class="hidden sm:inline">Refresh</span>
          </button>

          <!-- Export CSV -->
          <button
            @click="exportSubscribers"
            :disabled="isExporting || stats.total === 0"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 transition shadow-xs disabled:opacity-60 cursor-pointer"
          >
            <Download class="w-3.5 h-3.5" :class="{ 'animate-bounce': isExporting }" />
            <span>{{ isExporting ? 'Mengekspor...' : 'Ekspor CSV' }}</span>
          </button>
        </div>
      </template>
    </PageHeader>

    <!-- Stats Cards Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      <!-- Total Subscribers -->
      <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Total Pelanggan</span>
          <div class="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/50 flex items-center justify-center text-[#E30613]">
            <Mail class="w-4 h-4" />
          </div>
        </div>
        <p class="text-2xl font-bold text-slate-900 dark:text-white mt-2">{{ stats.total }}</p>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Semua data tersimpan</p>
      </div>

      <!-- Active Subscribed -->
      <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Aktif Berlangganan</span>
          <div class="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 class="w-4 h-4" />
          </div>
        </div>
        <p class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">{{ stats.subscribed }}</p>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Siap menerima blast email</p>
      </div>

      <!-- Unsubscribed -->
      <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Berhenti (Unsubscribed)</span>
          <div class="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600">
            <AlertCircle class="w-4 h-4" />
          </div>
        </div>
        <p class="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-2">{{ stats.unsubscribed }}</p>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Opt-out dari newsletter</p>
      </div>

      <!-- This Month -->
      <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Bulan Ini</span>
          <div class="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center text-purple-600">
            <Sparkles class="w-4 h-4" />
          </div>
        </div>
        <p class="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-2">{{ stats.this_month }}</p>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Pertumbuhan bulan berjalan</p>
      </div>
    </div>

    <!-- Filters & Bulk Actions Card -->
    <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <!-- Search & Filter Controls -->
        <div class="flex flex-wrap items-center gap-2.5 flex-1">
          <!-- Search input -->
          <div class="relative flex-1 min-w-[220px] max-w-md">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari email, URL sumber, atau IP..."
              class="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
            />
          </div>

          <!-- Status Filter -->
          <div class="w-44">
            <select
              v-model="selectedStatus"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
            >
              <option value="all">Semua Status</option>
              <option value="subscribed">Subscribed (Aktif)</option>
              <option value="unsubscribed">Unsubscribed (Berhenti)</option>
            </select>
          </div>
        </div>

        <!-- Bulk Action Button (Active when items selected) -->
        <div v-if="selectedIds.length > 0" class="flex items-center gap-2">
          <span class="text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2.5 py-1 rounded-lg">
            {{ selectedIds.length }} dipilih
          </span>
          <button
            @click="openBulkDeleteModal"
            class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white transition shadow-xs cursor-pointer"
          >
            <Trash2 class="w-3.5 h-3.5" />
            <span>Hapus Terpilih</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Data Table Card -->
    <div class="bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl shadow-xs overflow-hidden">
      <!-- Loading Skeleton -->
      <div v-if="isLoading && subscribers.length === 0" class="p-8 text-center space-y-3">
        <RefreshCw class="w-6 h-6 text-slate-400 animate-spin mx-auto" />
        <p class="text-xs text-slate-500">Memuat data subscriber...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="subscribers.length === 0" class="p-12 text-center space-y-3">
        <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center text-slate-400 mx-auto">
          <Mail class="w-6 h-6" />
        </div>
        <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">Tidak ada subscriber ditemukan</p>
        <p class="text-xs text-slate-500 max-w-sm mx-auto">
          Belum ada subscriber yang sesuai dengan pencarian atau filter yang dipilih.
        </p>
      </div>

      <!-- Table -->
      <div v-else class="w-full overflow-hidden">
        <table class="w-full text-left text-xs border-collapse">
          <thead class="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-700/80">
            <tr>
              <!-- Checkbox Master -->
              <th class="w-10 px-3 py-3 text-center">
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  @change="toggleSelectAll"
                  class="rounded text-[#E30613] focus:ring-[#E30613]/20 border-slate-300 dark:border-slate-600 cursor-pointer"
                />
              </th>
              <th class="px-3.5 py-3">Email &amp; Perangkat</th>
              <th class="px-3 py-3">Halaman Asal</th>
              <th class="px-3 py-3 text-center">Status</th>
              <th class="px-3 py-3">Tanggal Subscribe</th>
              <th class="w-20 px-3 py-3 text-right">Aksi</th>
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
                  class="rounded text-[#E30613] focus:ring-[#E30613]/20 border-slate-300 dark:border-slate-600 cursor-pointer"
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
                    class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0"
                    title="Salin email"
                  >
                    <Check v-if="copiedId === sub.id" class="w-3.5 h-3.5 text-emerald-500" />
                    <Copy v-else class="w-3.5 h-3.5" />
                  </button>
                </div>
                <div class="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono mt-0.5" :title="sub.user_agent ? `User-Agent: ${sub.user_agent}` : undefined">
                  <Monitor class="w-3 h-3 text-slate-400 shrink-0" />
                  <span class="truncate max-w-[190px]">{{ sub.ip_address || 'IP tidak tercatat' }}</span>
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
                    class="truncate hover:text-[#E30613] hover:underline"
                  >
                    {{ formatSourceUrl(sub.source_url) }}
                  </a>
                  <span v-else class="truncate text-slate-500">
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
              <td class="w-20 px-3 py-3 text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                  <!-- Toggle Status -->
                  <button
                    @click="toggleStatus(sub)"
                    class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                    :title="sub.status === 'subscribed' ? 'Ubah ke Unsubscribed' : 'Ubah ke Subscribed'"
                  >
                    <ToggleRight v-if="sub.status === 'subscribed'" class="w-4 h-4 text-emerald-600" />
                    <ToggleLeft v-else class="w-4 h-4 text-slate-400" />
                  </button>

                  <!-- Delete -->
                  <button
                    @click="openDeleteModal(sub)"
                    class="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition"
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
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200">
            Hal {{ currentPage }} / {{ lastPage }}
          </span>
          <button
            @click="currentPage++; fetchSubscribers()"
            :disabled="currentPage >= lastPage || isLoading"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Single Confirm Delete Modal -->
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

    <!-- Bulk Confirm Delete Modal -->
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
  </div>
</template>

