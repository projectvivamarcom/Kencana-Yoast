<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import {
  Bot,
  Search,
  RefreshCw,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Copy,
  Check,
  User,
  Users,
  MessageSquare,
  Clock,
  Mail,
  Phone,
  Sparkles,
  X,
  Loader2,
  MessageCircle,
  ShieldCheck,
  ExternalLink,
  MapPin
} from 'lucide-vue-next'
import micanService, {
  type MicanChatSessionItem,
  type MicanStats
} from '../../services/mican.service'

// State
const isLoading = ref(false)
const chatsList = ref<MicanChatSessionItem[]>([])
const pagination = ref({
  currentPage: 1,
  lastPage: 1,
  perPage: 15,
  total: 0
})
const perPageOptions = [15, 30, 45, 60, 75, 90, 150]
const stats = ref<MicanStats>({
  total: 0,
  member: 0,
  guest: 0,
  total_messages: 0
})

// Search & Filters
const searchKeyword = ref('')
const filterType = ref<'all' | 'member' | 'guest'>('all')

// Transcript Modal State
const isTranscriptModalOpen = ref(false)
const selectedChat = ref<MicanChatSessionItem | null>(null)
const isCopied = ref(false)

// Delete Modal State
const isDeleteModalOpen = ref(false)
const chatToDelete = ref<MicanChatSessionItem | null>(null)
const isDeleting = ref(false)

// Toast
const toastMessage = ref<string | null>(null)
let toastTimer: number | null = null

function showToast(msg: string) {
  toastMessage.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastMessage.value = null
  }, 3500)
}

function isMemberChat(chat: MicanChatSessionItem): boolean {
  return chat.user_id !== null && Boolean(chat.user)
}

// Fetch chats
async function fetchChats(page = 1) {
  isLoading.value = true
  try {
    const res = await micanService.getChats({
      search: searchKeyword.value.trim() || undefined,
      type: filterType.value !== 'all' ? filterType.value : undefined,
      page,
      per_page: pagination.value.perPage
    })
    chatsList.value = res.data || []
    pagination.value.currentPage = res.meta.current_page
    pagination.value.lastPage = res.meta.last_page
    pagination.value.perPage = res.meta.per_page || pagination.value.perPage
    pagination.value.total = res.meta.total

    if (res.stats) {
      stats.value = res.stats
    } else {
      stats.value = {
        total: res.meta.total,
        member: chatsList.value.filter(isMemberChat).length,
        guest: chatsList.value.filter(c => !isMemberChat(c)).length,
        total_messages: chatsList.value.reduce((acc, c) => acc + (c.message_count || (c.messages?.length || 0)), 0)
      }
    }
  } catch (err) {
    console.error('Failed to fetch MiCan chats', err)
    showToast('Gagal memuat daftar percakapan MiCan.')
  } finally {
    isLoading.value = false
  }
}

const filteredChats = computed(() => chatsList.value)

// Global KPI Metrics
const totalSessions = computed(() => stats.value.total)
const memberSessionsCount = computed(() => stats.value.member)
const guestSessionsCount = computed(() => stats.value.guest)
const totalMessagesCount = computed(() => stats.value.total_messages)

// Debounced search & filter watchers
let searchDebounce: number | null = null
watch(searchKeyword, () => {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = window.setTimeout(() => {
    fetchChats(1)
  }, 300)
})

watch(filterType, () => {
  fetchChats(1)
})

function onPerPageChange() {
  fetchChats(1)
}

const visiblePageNumbers = computed<(number | '...')[]>(() => {
  const total = pagination.value.lastPage || 1
  const current = pagination.value.currentPage
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: (number | '...')[] = [1]
  if (current > 3) pages.push('...')

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let p = start; p <= end; p++) {
    pages.push(p)
  }

  if (current < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

// Modal Actions
function openTranscript(chat: MicanChatSessionItem) {
  selectedChat.value = chat
  isTranscriptModalOpen.value = true
  isCopied.value = false
}

function openDelete(chat: MicanChatSessionItem) {
  chatToDelete.value = chat
  isDeleteModalOpen.value = true
}

async function confirmDelete() {
  if (!chatToDelete.value) return
  isDeleting.value = true
  try {
    await micanService.deleteChat(chatToDelete.value.id)
    showToast('Percakapan MiCan berhasil dihapus.')
    isDeleteModalOpen.value = false
    if (selectedChat.value?.id === chatToDelete.value.id) {
      isTranscriptModalOpen.value = false
    }
    chatToDelete.value = null
    fetchChats(pagination.value.currentPage)
  } catch (err: any) {
    showToast(err.response?.data?.message || 'Gagal menghapus percakapan.')
  } finally {
    isDeleting.value = false
  }
}

function copyTranscript() {
  if (!selectedChat.value) return
  const chat = selectedChat.value
  const isMember = isMemberChat(chat)
  const locationText = [chat.city, chat.region, chat.country].filter(Boolean).join(', ')
  const lines: string[] = [
    `=== TRANSKRIP PERCAKAPAN MICAN AI ===`,
    `ID Sesi: ${chat.session_id}`,
    `Tipe: ${isMember ? 'Member Terdaftar' : 'Pengunjung Tamu (Non-Login)'}`,
    `Pengguna: ${isMember && chat.user ? `${chat.user.name} (${chat.user.email})` : 'Pengunjung Tamu'}`,
    ...(locationText ? [`Kota/Lokasi: ${locationText}`] : []),
    `Waktu: ${formatDate(chat.updated_at || chat.created_at)}`,
    `--------------------------------------\n`
  ]

  const msgs = chat.messages || []
  msgs.forEach((m) => {
    const sender = m.role === 'user' ? (chat.user?.name || 'Pengunjung Tamu') : 'MiCan AI'
    lines.push(`[${m.time || '-'}] ${sender}:`)
    lines.push(`${m.content}\n`)
  })

  navigator.clipboard.writeText(lines.join('\n')).then(() => {
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 2000)
  })
}

function exportCSV() {
  if (chatsList.value.length === 0) return

  const headers = ['ID', 'Session ID', 'Tipe Pengguna', 'Nama Member', 'Email', 'No Telepon', 'Kota', 'Provinsi', 'Jumlah Pesan', 'Pesan Terakhir', 'Waktu']
  const rows = chatsList.value.map(c => [
    c.id,
    `"${c.session_id}"`,
    isMemberChat(c) ? 'Member' : 'Pengunjung Tamu (Non-Login)',
    `"${c.user?.name || '-'}"`,
    `"${c.user?.email || '-'}"`,
    `"${c.user?.phone || '-'}"`,
    `"${c.city || '-'}"`,
    `"${c.region || '-'}"`,
    c.message_count || (c.messages?.length || 0),
    `"${(c.last_message || '').replace(/"/g, '""')}"`,
    `"${c.updated_at || c.created_at}"`
  ])

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `kencana-mican-chats-${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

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

onMounted(() => {
  fetchChats(1)
})
</script>

<template>
  <div class="space-y-6">
    <!-- Toast Notification -->
    <Transition
      enter-active-class="transform ease-out duration-200 transition"
      enter-from-class="translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition ease-in duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div 
        v-if="toastMessage" 
        class="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-3 text-xs"
      >
        <CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0" />
        <span class="font-medium">{{ toastMessage }}</span>
      </div>
    </Transition>

    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
            <Bot class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
                Percakapan MiCan AI
              </h1>
              <span class="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                AI Assistant
              </span>
            </div>
            <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Pantau dan audit seluruh riwayat percakapan konsultasi member &amp; calon pelanggan dengan asisten virtual MiCan AI Kencana.
            </p>
          </div>
        </div>
      </div>

      <!-- Quick Action Buttons -->
      <div class="flex items-center gap-2.5">
        <button
          type="button"
          @click="fetchChats(pagination.currentPage)"
          class="p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          title="Segarkan data chat"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
        </button>

        <button
          type="button"
          @click="exportCSV"
          :disabled="chatsList.length === 0"
          class="px-3.5 py-2 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium flex items-center gap-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          title="Ekspor daftar ke CSV"
        >
          <Download class="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <span>Ekspor CSV</span>
        </button>
      </div>
    </div>

    <!-- KPI Metric Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      <!-- 1. Total Sesi Chat -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Total Sesi Chat</span>
          <div class="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center">
            <Bot class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
          {{ totalSessions }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Tersimpan di database</span>
      </div>

      <!-- 2. Sesi Member Terdaftar -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Member Terdaftar</span>
          <div class="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center">
            <Users class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
          {{ memberSessionsCount }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">
          Akun terautentikasi
        </span>
      </div>

      <!-- 3. Pengunjung Tamu -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Pengunjung Tamu</span>
          <div class="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center">
            <User class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
          {{ guestSessionsCount }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Tamu non-login</span>
      </div>

      <!-- 4. Total Pesan -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Pesan Konsultasi</span>
          <div class="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center">
            <MessageSquare class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
          {{ totalMessagesCount }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Total pesan tercatat</span>
      </div>
    </div>

    <!-- Filter and Search Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-100 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      <!-- Search Input -->
      <div class="relative flex-1 max-w-md">
        <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search class="w-4 h-4" />
        </div>
        <input 
          v-model="searchKeyword"
          type="text" 
          placeholder="Cari pesan, nama member, email, kota, atau ID sesi..."
          class="block w-full h-10 pl-10 pr-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
        />
      </div>

      <!-- Filter Pills -->
      <div class="flex items-center gap-2">
        <div class="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-semibold">
          <button
            type="button"
            @click="filterType = 'all'"
            class="px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            :class="filterType === 'all' 
              ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-2xs font-semibold' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            Semua ({{ totalSessions }})
          </button>
          <button
            type="button"
            @click="filterType = 'member'"
            class="px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            :class="filterType === 'member' 
              ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs font-semibold' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            Member ({{ memberSessionsCount }})
          </button>
          <button
            type="button"
            @click="filterType = 'guest'"
            class="px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            :class="filterType === 'guest' 
              ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-2xs font-semibold' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            Tamu ({{ guestSessionsCount }})
          </button>
        </div>
      </div>
    </div>

    <!-- Chats Table -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 shadow-2xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-800/60 dark:border-slate-800">
              <th class="py-3 px-4">Member / Pengguna</th>
              <th class="py-3 px-4">Pesan Terakhir</th>
              <th class="py-3 px-4">Jumlah Chat</th>
              <th class="py-3 px-4">Waktu Terakhir</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
            <tr v-if="isLoading">
              <td colspan="5" class="py-12 text-center text-slate-400">
                <div class="flex flex-col items-center justify-center gap-2">
                  <RefreshCw class="w-6 h-6 animate-spin text-[#C8102E]" />
                  <span>Memuat riwayat chat MiCan...</span>
                </div>
              </td>
            </tr>

            <tr v-else-if="filteredChats.length === 0">
              <td colspan="5" class="py-12 text-center text-slate-400">
                <div class="flex flex-col items-center justify-center gap-2">
                  <Bot class="w-8 h-8 text-slate-300" />
                  <span class="font-medium text-slate-500 dark:text-slate-400">Belum ada riwayat percakapan MiCan</span>
                  <span class="text-[11px] text-slate-400">Percakapan otomatis tersimpan saat pengguna berkonsultasi dengan MiCan AI</span>
                </div>
              </td>
            </tr>

            <tr 
              v-for="chat in filteredChats" 
              :key="chat.id" 
              class="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group"
            >
              <!-- Member / Guest column -->
              <td class="py-3.5 px-4">
                <div v-if="isMemberChat(chat) && chat.user" class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold text-xs flex items-center justify-center border border-blue-200/80 dark:border-blue-800/70 uppercase shrink-0">
                    {{ chat.user.name.charAt(0) }}
                  </div>
                  <div class="min-w-0">
                    <div class="font-semibold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate flex items-center gap-1.5">
                      <span class="truncate">{{ chat.user.name }}</span>
                      <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800 shrink-0">
                        <ShieldCheck class="w-2.5 h-2.5" />
                        Member
                      </span>
                    </div>
                    <div class="text-[11px] text-slate-400 truncate">
                      {{ chat.user.email }}
                    </div>
                    <div v-if="chat.user.phone" class="text-[10.5px] text-slate-400 truncate">
                      {{ chat.user.phone }}
                    </div>
                  </div>
                </div>
                <div v-else class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-semibold text-xs flex items-center justify-center border border-amber-200/80 dark:border-amber-800/60 shrink-0">
                    <User class="w-4 h-4" />
                  </div>
                  <div class="min-w-0">
                    <div class="font-semibold text-slate-700 dark:text-slate-200 text-xs flex items-center gap-1.5 flex-wrap">
                      <span>Pengunjung Tamu</span>
                      <span class="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800/70">
                        Non-Login
                      </span>
                    </div>
                    <div
                      v-if="chat.city"
                      class="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                      :title="[chat.city, chat.region, chat.country].filter(Boolean).join(', ')"
                    >
                      <MapPin class="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span class="truncate max-w-[210px]">
                        {{ chat.city }}<span v-if="chat.region" class="font-normal text-slate-500 dark:text-slate-400">, {{ chat.region }}</span>
                      </span>
                    </div>
                    <div
                      v-else
                      class="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400"
                    >
                      <MapPin class="w-3 h-3 text-slate-400 shrink-0" />
                      <span>Kota tidak tercatat</span>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Last message preview -->
              <td class="py-3.5 px-4 max-w-xs sm:max-w-md">
                <p class="text-slate-700 dark:text-slate-300 text-xs line-clamp-2 leading-relaxed">
                  {{ chat.last_message || 'Tidak ada isi pesan' }}
                </p>
                <div class="flex items-center gap-2 mt-1">
                  <span class="text-[10px] text-slate-400 font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                    ID Sesi: {{ chat.session_id }}
                  </span>
                </div>
              </td>

              <!-- Message count -->
              <td class="py-3.5 px-4 whitespace-nowrap">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-950/40 text-[#C8102E] dark:text-red-400 border border-red-200 dark:border-red-900/60 text-xs font-semibold">
                  <Bot class="w-3.5 h-3.5" />
                  {{ chat.message_count || (chat.messages?.length || 0) }} pesan
                </span>
              </td>

              <!-- Waktu Terakhir -->
              <td class="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap">
                {{ formatDate(chat.updated_at || chat.created_at) }}
              </td>

              <!-- Aksi -->
              <td class="py-3.5 px-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    @click="openTranscript(chat)"
                    class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-50 hover:bg-red-100 text-[#C8102E] dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-900/60 transition-colors flex items-center gap-1 cursor-pointer"
                    title="Lihat transkrip percakapan"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    <span>Transkrip</span>
                  </button>
                  <button
                    type="button"
                    @click="openDelete(chat)"
                    class="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                    title="Hapus sesi percakapan"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination for Mican chats -->
      <div class="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-3">
          <div>
            Menampilkan data 
            <span class="font-semibold text-slate-800 dark:text-slate-200">{{ chatsList.length > 0 ? (pagination.currentPage - 1) * pagination.perPage + 1 : 0 }}</span> 
            sampai 
            <span class="font-semibold text-slate-800 dark:text-slate-200">{{ (pagination.currentPage - 1) * pagination.perPage + chatsList.length }}</span> 
            dari total 
            <span class="font-semibold text-slate-800 dark:text-slate-200">{{ pagination.total }}</span> sesi percakapan
          </div>

          <div class="flex items-center gap-1.5">
            <label for="mican-per-page" class="text-slate-500 dark:text-slate-400">Tampilkan:</label>
            <select
              id="mican-per-page"
              v-model.number="pagination.perPage"
              @change="onPerPageChange"
              :disabled="isLoading"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] cursor-pointer disabled:opacity-50"
            >
              <option v-for="opt in perPageOptions" :key="opt" :value="opt">
                {{ opt }} / hal
              </option>
            </select>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            :disabled="pagination.currentPage <= 1 || isLoading"
            @click="fetchChats(pagination.currentPage - 1)"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1 text-xs"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>Sebelumnya</span>
          </button>

          <template v-for="(pageItem, idx) in visiblePageNumbers" :key="`${pageItem}-${idx}`">
            <span
              v-if="pageItem === '...'"
              class="px-1.5 py-1 text-slate-400 select-none"
            >
              ...
            </span>
            <button
              v-else
              type="button"
              :disabled="isLoading"
              @click="fetchChats(pageItem)"
              class="min-w-[30px] h-[30px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              :class="pageItem === pagination.currentPage
                ? 'bg-[#C8102E] text-white shadow-2xs'
                : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'"
            >
              {{ pageItem }}
            </button>
          </template>

          <button
            type="button"
            :disabled="pagination.currentPage >= pagination.lastPage || isLoading"
            @click="fetchChats(pagination.currentPage + 1)"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1 text-xs"
          >
            <span>Berikutnya</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: Transkrip Percakapan MiCan AI -->
    <div 
      v-if="isTranscriptModalOpen && selectedChat" 
      class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      @click.self="isTranscriptModalOpen = false"
    >
      <div 
        class="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in"
        role="dialog"
        aria-modal="true"
      >
        <!-- Modal Header -->
        <div class="px-6 py-4 bg-slate-50/80 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-950/60 text-[#C8102E] dark:text-red-400 flex items-center justify-center shrink-0">
              <Bot class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                Transkrip Percakapan MiCan AI
              </h3>
              <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span>Pengguna:</span>
                <strong class="text-slate-700 dark:text-slate-200">{{ selectedChat.user?.name || 'Pengunjung Tamu' }}</strong>
                <span
                  v-if="isMemberChat(selectedChat)"
                  class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
                >
                  Member
                </span>
                <span
                  v-else
                  class="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800/70"
                >
                  Non-Login
                </span>
                <span v-if="!isMemberChat(selectedChat) && selectedChat.city" class="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                  &bull; <MapPin class="w-3 h-3" /> {{ selectedChat.city }}
                </span>
                <span>&bull; {{ formatDate(selectedChat.updated_at || selectedChat.created_at) }}</span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button
              type="button"
              @click="copyTranscript"
              class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Salin transkrip"
            >
              <Check v-if="isCopied" class="w-3.5 h-3.5 text-emerald-500" />
              <Copy v-else class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>{{ isCopied ? 'Tersalin!' : 'Salin' }}</span>
            </button>
            <button 
              type="button"
              @click="isTranscriptModalOpen = false"
              class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Chat History Body -->
        <div class="p-6 max-h-[calc(80vh-140px)] overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div 
            v-if="!selectedChat.messages || selectedChat.messages.length === 0"
            class="text-center py-8 text-slate-400 text-xs"
          >
            Tidak ada riwayat pesan dalam sesi ini.
          </div>

          <div 
            v-for="(msg, mIdx) in (selectedChat.messages || [])" 
            :key="mIdx"
            class="flex flex-col"
            :class="msg.role === 'user' ? 'items-end' : 'items-start'"
          >
            <div class="text-[10px] text-slate-400 mb-0.5 font-medium flex items-center gap-1">
              <span v-if="msg.role !== 'user'" class="font-semibold text-[#C8102E]">MiCan AI</span>
              <span v-else class="font-semibold text-slate-700 dark:text-slate-300">{{ selectedChat.user?.name || 'Pengguna' }}</span>
              <span v-if="msg.time">&bull; {{ msg.time }}</span>
            </div>
            <div 
              class="p-3 rounded-lg max-w-[85%] text-xs leading-relaxed"
              :class="msg.role === 'user' 
                ? 'bg-[#C8102E] text-white rounded-tr-none shadow-xs' 
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none shadow-2xs'"
            >
              <p class="whitespace-pre-wrap">{{ msg.content }}</p>
              <div v-if="msg.image" class="mt-2">
                <img :src="msg.image" alt="Lampiran" class="max-h-40 rounded-lg border object-cover" />
              </div>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="px-6 py-3 bg-slate-50/80 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span class="text-xs text-slate-400 font-mono">
            Sesi #{{ selectedChat.id }} &bull; {{ (selectedChat.messages || []).length }} Pesan &bull; {{ selectedChat.session_id }}
          </span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="openDelete(selectedChat)"
              class="px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
            >
              Hapus Sesi
            </button>
            <button 
              type="button"
              @click="isTranscriptModalOpen = false"
              class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Konfirmasi Hapus Chat -->
    <div 
      v-if="isDeleteModalOpen && chatToDelete" 
      class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      @click.self="isDeleteModalOpen = false"
    >
      <div 
        class="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in p-6"
        role="dialog"
        aria-modal="true"
      >
        <div class="w-12 h-12 rounded-lg bg-red-50 border border-red-100 text-[#C8102E] flex items-center justify-center mx-auto mb-4 dark:bg-red-950/40 dark:border-red-900/60">
          <AlertTriangle class="w-6 h-6" />
        </div>

        <h3 class="text-base font-semibold text-slate-800 dark:text-slate-100 text-center">
          Hapus Sesi Percakapan?
        </h3>
        <p class="text-xs text-slate-500 text-center mt-2 leading-relaxed dark:text-slate-400">
          Apakah Anda yakin ingin menghapus sesi percakapan dari 
          <strong class="text-slate-700 dark:text-slate-200">{{ chatToDelete.user?.name || 'Pengunjung Tamu' }}</strong> (ID: {{ chatToDelete.session_id }})?
          Data riwayat obrolan yang dihapus tidak dapat dipulihkan kembali.
        </p>

        <div class="mt-6 flex items-center justify-center gap-3">
          <button 
            type="button" 
            @click="isDeleteModalOpen = false"
            class="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button 
            type="button" 
            @click="confirmDelete"
            :disabled="isDeleting"
            class="px-5 py-2.5 rounded-lg bg-[#C8102E] hover:bg-[#C90510] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            <Loader2 v-if="isDeleting" class="w-4 h-4 animate-spin" />
            <span>Ya, Hapus Sesi</span>
          </button>
        </div>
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
