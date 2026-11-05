<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { 
  Users, 
  UserCheck, 
  UserPlus, 
  Shield, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Clock, 
  Mail, 
  Phone, 
  Calculator, 
  Briefcase, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  RefreshCw,
  Sparkles,
  Download,
  Plus,
  Edit2,
  AlertTriangle,
  Loader2,
  Bot,
  MessageSquare,
  X
} from 'lucide-vue-next'
import userService, { 
  type UserItem, 
  type RoleItem, 
  type RolePermission,
  type UserStats,
  type MicanChatSessionItem 
} from '../../services/user.service'
import UserModal from './components/UserModal.vue'
import RoleModal from './components/RoleModal.vue'
import MemberDetailModal from './components/MemberDetailModal.vue'
import DeleteConfirmModal from './components/DeleteConfirmModal.vue'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()

// State
const activeTab = ref<'staff' | 'members' | 'mican_chats' | 'roles'>('staff')
const isLoading = ref(false)
const stats = ref<UserStats>({
  total_staff: 0,
  total_members: 0,
  new_members_this_month: 0,
  total_estimations: 0,
  total_applications: 0,
  total_mican_chats: 0
})

// Mican Chats State
const micanChatsList = ref<MicanChatSessionItem[]>([])
const isMicanLoading = ref(false)
const micanPagination = ref({
  currentPage: 1,
  lastPage: 1,
  perPage: 15,
  total: 0
})
const micanSearchKeyword = ref('')
const selectedTranscriptChat = ref<MicanChatSessionItem | null>(null)
const isTranscriptModalOpen = ref(false)

const roles = ref<RoleItem[]>([])
const availablePermissions = ref<RolePermission[]>([])
const usersList = ref<UserItem[]>([])
const pagination = ref({
  currentPage: 1,
  lastPage: 1,
  perPage: 15,
  total: 0
})

// Filters
const searchKeyword = ref('')
const selectedRole = ref('all')

// Modals: User
const isUserModalOpen = ref(false)
const userToEdit = ref<UserItem | null>(null)

const isDetailModalOpen = ref(false)
const selectedMemberId = ref<number | null>(null)

const isDeleteModalOpen = ref(false)
const userToDelete = ref<UserItem | null>(null)

// Modals: Role
const isRoleModalOpen = ref(false)
const roleToEdit = ref<RoleItem | null>(null)
const isRoleDeleteModalOpen = ref(false)
const roleToDelete = ref<RoleItem | null>(null)
const isDeletingRole = ref(false)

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

// Fetch Initial Data
async function fetchStatsAndRoles() {
  try {
    const [statsData, rolesData] = await Promise.all([
      userService.getStats(),
      userService.getRoles()
    ])
    stats.value = statsData
    roles.value = rolesData
  } catch (err) {
    console.error('Failed to fetch stats/roles', err)
  }
}

async function fetchPermissions() {
  try {
    availablePermissions.value = await userService.getPermissions()
  } catch (err) {
    console.error('Failed to fetch permissions', err)
  }
}

// Fetch Users List based on active tab and filters
async function fetchUsers(page = 1) {
  isLoading.value = true
  try {
    const res = await userService.getUsers({
      type: activeTab.value === 'staff' ? 'staff' : (activeTab.value === 'members' ? 'member' : 'all'),
      role: selectedRole.value !== 'all' ? selectedRole.value : undefined,
      search: searchKeyword.value.trim() || undefined,
      page,
      per_page: pagination.value.perPage,
      sort_by: 'created_at',
      sort_order: 'desc'
    })

    usersList.value = res.data
    pagination.value.currentPage = res.meta.current_page
    pagination.value.lastPage = res.meta.last_page
    pagination.value.total = res.meta.total
  } catch (err) {
    console.error('Failed to fetch users', err)
  } finally {
    isLoading.value = false
  }
}

async function fetchMicanChats(page = 1) {
  isMicanLoading.value = true
  try {
    const res = await userService.getMicanChats({
      search: micanSearchKeyword.value.trim() || undefined,
      page,
      per_page: micanPagination.value.perPage
    })
    micanChatsList.value = res.data
    micanPagination.value.currentPage = res.meta.current_page
    micanPagination.value.lastPage = res.meta.last_page
    micanPagination.value.total = res.meta.total
  } catch (err) {
    console.error('Failed to fetch mican chats', err)
  } finally {
    isMicanLoading.value = false
  }
}

function openChatTranscript(chat: MicanChatSessionItem) {
  selectedTranscriptChat.value = chat
  isTranscriptModalOpen.value = true
}

async function deleteMicanChat(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus sesi percakapan ini?')) return
  try {
    await userService.deleteMicanChat(id)
    showToast('Percakapan MiCan berhasil dihapus.')
    fetchMicanChats(micanPagination.value.currentPage)
    fetchStatsAndRoles()
  } catch (err) {
    showToast('Gagal menghapus percakapan.')
  }
}

// Watchers
watch(activeTab, (newTab) => {
  searchKeyword.value = ''
  selectedRole.value = 'all'
  micanSearchKeyword.value = ''
  if (newTab === 'roles') {
    fetchStatsAndRoles()
    fetchPermissions()
  } else if (newTab === 'mican_chats') {
    fetchStatsAndRoles()
    fetchMicanChats(1)
  } else {
    fetchUsers(1)
  }
})

let searchDebounce: number | null = null
watch(searchKeyword, () => {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = window.setTimeout(() => {
    fetchUsers(1)
  }, 300)
})

let micanSearchDebounce: number | null = null
watch(micanSearchKeyword, () => {
  if (micanSearchDebounce) clearTimeout(micanSearchDebounce)
  micanSearchDebounce = window.setTimeout(() => {
    fetchMicanChats(1)
  }, 300)
})

watch(selectedRole, () => {
  fetchUsers(1)
})

// Actions: User
function openAddUser() {
  userToEdit.value = null
  isUserModalOpen.value = true
}

function openEditUser(user: UserItem) {
  userToEdit.value = user
  isUserModalOpen.value = true
}

function openDeleteUser(user: UserItem) {
  userToDelete.value = user
  isDeleteModalOpen.value = true
}

function openMemberDetail(user: UserItem) {
  selectedMemberId.value = user.id
  isDetailModalOpen.value = true
}

function onUserSaved() {
  showToast(userToEdit.value ? 'Data pengguna berhasil diperbarui!' : 'Pengguna baru berhasil ditambahkan!')
  fetchStatsAndRoles()
  fetchUsers(pagination.value.currentPage)
}

function onUserDeleted() {
  showToast('Pengguna telah berhasil dihapus.')
  fetchStatsAndRoles()
  fetchUsers(pagination.value.currentPage)
}

// Actions: Role
async function openAddRole() {
  roleToEdit.value = null
  isRoleModalOpen.value = true
  await fetchPermissions()
}

async function openEditRole(r: RoleItem) {
  roleToEdit.value = r
  isRoleModalOpen.value = true
  await fetchPermissions()
}

function openDeleteRole(r: RoleItem) {
  roleToDelete.value = r
  isRoleDeleteModalOpen.value = true
}

async function confirmDeleteRole() {
  if (!roleToDelete.value) return
  isDeletingRole.value = true
  try {
    await userService.deleteRole(roleToDelete.value.id)
    showToast(`Peran '${roleToDelete.value.label}' berhasil dihapus.`)
    isRoleDeleteModalOpen.value = false
    roleToDelete.value = null
    fetchStatsAndRoles()
  } catch (err: any) {
    showToast(err.response?.data?.message || 'Gagal menghapus peran.')
  } finally {
    isDeletingRole.value = false
  }
}

function onRoleSaved() {
  showToast(roleToEdit.value ? 'Peran berhasil diperbarui!' : 'Peran baru berhasil dibuat!')
  fetchStatsAndRoles()
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(d)
}

function getRoleBadge(roleName?: string) {
  switch (roleName) {
    case 'super_admin':
      return { label: 'Super Admin', color: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800' }
    case 'admin':
      return { label: 'Admin Web', color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800' }
    case 'content_writer':
      return { label: 'Content Writer', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800' }
    case 'hr':
      return { label: 'HR Officer', color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' }
    case 'telemarketing':
      return { label: 'Telemarketing', color: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800' }
    case 'member':
      return { label: 'Member User', color: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700' }
    default:
      return { label: roleName || 'User', color: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800' }
  }
}

function exportMembersCSV() {
  if (usersList.value.length === 0) return
  
  const headers = ['ID', 'Nama', 'Email', 'Username', 'Telepon', 'Jumlah Estimasi', 'Jumlah Lamaran', 'Tanggal Daftar']
  const rows = usersList.value.map(u => [
    u.id,
    `"${u.name}"`,
    u.email,
    u.username || '',
    u.phone || '',
    u.estimation_histories_count || 0,
    u.career_applications_count || 0,
    u.created_at
  ])

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `kencana-registered-members-${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function onRefresh() {
  if (activeTab.value === 'roles') {
    fetchStatsAndRoles()
    fetchPermissions()
  } else if (activeTab.value === 'mican_chats') {
    fetchStatsAndRoles()
    fetchMicanChats(micanPagination.value.currentPage)
  } else {
    fetchStatsAndRoles()
    fetchUsers(pagination.value.currentPage)
  }
}

onMounted(() => {
  fetchStatsAndRoles()
  fetchPermissions()
  fetchUsers(1)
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
        class="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-xs"
      >
        <CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0" />
        <span class="font-medium">{{ toastMessage }}</span>
      </div>
    </Transition>

    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
            Manajemen Pengguna &amp; Hak Akses
          </h1>
          <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-[#E30613] border border-red-100">
            RBAC
          </span>
        </div>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Kelola peran staf internal CMS, atur izin halaman apa saja yang bisa diakses, dan pantau seluruh member Kencana.
        </p>
      </div>

      <!-- Quick Action Buttons -->
      <div class="flex items-center gap-2.5">
        <button
          type="button"
          @click="onRefresh"
          class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          title="Segarkan data"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
        </button>

        <!-- Dynamic Primary Button based on Active Tab -->
        <button
          v-if="activeTab === 'roles'"
          type="button"
          @click="openAddRole"
          class="px-4 py-2.5 rounded-xl bg-[#E30613] hover:bg-[#C90510] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-[0_2px_8px_rgba(227,6,19,0.25)] transition-all cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Peran (Role) Baru</span>
        </button>

        <button
          v-else
          type="button"
          @click="openAddUser"
          class="px-4 py-2.5 rounded-xl bg-[#E30613] hover:bg-[#C90510] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-[0_2px_8px_rgba(227,6,19,0.25)] transition-all cursor-pointer"
        >
          <UserPlus class="w-4 h-4" />
          <span>Tambah Pengguna Baru</span>
        </button>
      </div>
    </div>

    <!-- KPI Metric Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      <!-- 1. Total Staff -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Staf &amp; Admin CMS</span>
          <div class="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Shield class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          {{ stats.total_staff }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Dengan hak akses khusus</span>
      </div>

      <!-- 2. Total Members -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Member Terdaftar</span>
          <div class="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          {{ stats.total_members }}
        </div>
        <span class="text-[11px] text-emerald-600 font-semibold mt-1 block">
          +{{ stats.new_members_this_month }} baru bulan ini
        </span>
      </div>

      <!-- 3. Total Estimations -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Kalkulasi Estimasi</span>
          <div class="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Calculator class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          {{ stats.total_estimations }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Diajukan pelanggan</span>
      </div>

      <!-- 4. Total Applications -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Lamaran Karir</span>
          <div class="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Briefcase class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          {{ stats.total_applications }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Berkas lamaran masuk</span>
      </div>

      <!-- 5. Total MiCan Chats -->
      <div class="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Chat MiCan AI</span>
          <div class="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/60 text-[#E30613] dark:text-red-400 flex items-center justify-center">
            <Bot class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          {{ stats.total_mican_chats || 0 }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Sesi chat tersimpan</span>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
      <button
        type="button"
        @click="activeTab = 'staff'"
        class="px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
        :class="activeTab === 'staff' 
          ? 'border-[#E30613] text-[#E30613]' 
          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
      >
        <Shield class="w-4 h-4" />
        <span>Staf &amp; Admin CMS</span>
        <span class="ml-1 text-[11px] px-2 py-0.2 rounded-full" :class="activeTab === 'staff' ? 'bg-red-50 text-[#E30613] dark:bg-red-950/60 dark:text-red-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'">
          {{ stats.total_staff }}
        </span>
      </button>

      <button
        type="button"
        @click="activeTab = 'members'"
        class="px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
        :class="activeTab === 'members' 
          ? 'border-[#E30613] text-[#E30613]' 
          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
      >
        <Users class="w-4 h-4" />
        <span>Member &amp; Pendaftar</span>
        <span class="ml-1 text-[11px] px-2 py-0.2 rounded-full" :class="activeTab === 'members' ? 'bg-red-50 text-[#E30613] dark:bg-red-950/60 dark:text-red-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'">
          {{ stats.total_members }}
        </span>
      </button>

      <button
        type="button"
        @click="activeTab = 'mican_chats'"
        class="px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
        :class="activeTab === 'mican_chats' 
          ? 'border-[#E30613] text-[#E30613]' 
          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
      >
        <Bot class="w-4 h-4" />
        <span>Percakapan MiCan AI</span>
        <span class="ml-1 text-[11px] px-2 py-0.2 rounded-full" :class="activeTab === 'mican_chats' ? 'bg-red-50 text-[#E30613] dark:bg-red-950/60 dark:text-red-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'">
          {{ stats.total_mican_chats || 0 }}
        </span>
      </button>

      <button
        type="button"
        @click="activeTab = 'roles'"
        class="px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
        :class="activeTab === 'roles' 
          ? 'border-[#E30613] text-[#E30613]' 
          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
      >
        <Sparkles class="w-4 h-4" />
        <span>Hak Akses &amp; Peran</span>
        <span class="ml-1 text-[11px] px-2 py-0.2 rounded-full" :class="activeTab === 'roles' ? 'bg-red-50 text-[#E30613] dark:bg-red-950/60 dark:text-red-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'">
          {{ roles.length }}
        </span>
      </button>
    </div>

    <!-- ============================================================== -->
    <!-- TAB 1 & 2: STAFF & MEMBERS TABLE VIEW                           -->
    <!-- ============================================================== -->
    <div v-if="activeTab === 'staff' || activeTab === 'members'" class="space-y-4">
      
      <!-- Filter and Search Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative flex-1 max-w-md">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search class="w-4 h-4" />
          </div>
          <input 
            v-model="searchKeyword"
            type="text" 
            :placeholder="activeTab === 'staff' ? 'Cari nama, email, atau username staf...' : 'Cari nama, email, no HP member...'"
            class="block w-full h-10 pl-10 pr-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all"
          />
        </div>

        <div class="flex items-center gap-2.5">
          <!-- Role Filter (Only for Staff Tab) -->
          <div v-if="activeTab === 'staff'" class="relative min-w-36">
            <select
              v-model="selectedRole"
              class="w-full h-10 pl-3 pr-8 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all cursor-pointer appearance-none"
            >
              <option value="all">Semua Role</option>
              <option v-for="r in roles.filter(x => x.name !== 'member')" :key="r.name" :value="r.name">
                {{ r.label }}
              </option>
            </select>
            <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <Filter class="w-3.5 h-3.5" />
            </div>
          </div>

          <!-- Export CSV (Only for Members Tab) -->
          <button
            v-if="activeTab === 'members'"
            type="button"
            @click="exportMembersCSV"
            class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download class="w-3.5 h-3.5" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      <!-- Users Table -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/80 text-[10px] sm:text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                <th class="py-3 px-4">Pengguna</th>
                <th class="py-3 px-4">Kontak</th>
                <th v-if="activeTab === 'staff'" class="py-3 px-4">Peran (Role)</th>
                <th v-if="activeTab === 'members'" class="py-3 px-4">Aktivitas</th>
                <th class="py-3 px-4">Terdaftar</th>
                <th class="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              <tr v-if="isLoading">
                <td :colspan="activeTab === 'staff' ? 5 : 5" class="py-12 text-center text-slate-400">
                  <div class="flex flex-col items-center justify-center gap-2">
                    <RefreshCw class="w-6 h-6 animate-spin text-[#E30613]" />
                    <span>Memuat data pengguna...</span>
                  </div>
                </td>
              </tr>

              <tr v-else-if="usersList.length === 0">
                <td :colspan="activeTab === 'staff' ? 5 : 5" class="py-12 text-center text-slate-400">
                  <div class="flex flex-col items-center justify-center gap-2">
                    <UserCheck class="w-8 h-8 text-slate-300" />
                    <span class="font-medium text-slate-500">Tidak ada data pengguna ditemukan</span>
                    <span class="text-[11px] text-slate-400">Coba ubah kata kunci pencarian atau filter peran</span>
                  </div>
                </td>
              </tr>

              <tr 
                v-for="u in usersList" 
                :key="u.id" 
                class="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group"
              >
                <!-- Column: Pengguna (Name & Username) -->
                <td class="py-3.5 px-4">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs flex items-center justify-center border border-slate-200/60 dark:border-slate-700 uppercase shrink-0">
                      {{ u.name.charAt(0) }}
                    </div>
                    <div class="min-w-0">
                      <div class="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate">
                        {{ u.name }}
                      </div>
                      <div class="text-[11px] text-slate-400 font-mono truncate">
                        @{{ u.username || 'user' }}
                      </div>
                    </div>
                  </div>
                </td>

                <!-- Column: Kontak -->
                <td class="py-3.5 px-4">
                  <div class="space-y-0.5">
                    <div class="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 text-xs">
                      <Mail class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span class="truncate">{{ u.email }}</span>
                    </div>
                    <div v-if="u.phone" class="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
                      <Phone class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{{ u.phone }}</span>
                    </div>
                  </div>
                </td>

                <!-- Column: Role (Only Staff) -->
                <td v-if="activeTab === 'staff'" class="py-3.5 px-4">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span 
                      v-for="r in u.roles" 
                      :key="r.name" 
                      class="text-[11px] font-bold px-2.5 py-0.5 rounded-full border shadow-2xs"
                      :class="getRoleBadge(r.name).color"
                    >
                      {{ r.label || getRoleBadge(r.name).label }}
                    </span>
                    <span v-if="!u.roles || u.roles.length === 0" class="text-[11px] text-slate-400 italic">
                      Tidak ada peran
                    </span>
                  </div>
                </td>

                <!-- Column: Aktivitas (Only Members) -->
                <td v-if="activeTab === 'members'" class="py-3.5 px-4">
                  <div class="flex items-center gap-2">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[11px] font-semibold" title="Estimasi diajukan">
                      <Calculator class="w-3 h-3" />
                      {{ u.estimation_histories_count || 0 }}
                    </span>
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold" title="Lamaran karir">
                      <Briefcase class="w-3 h-3" />
                      {{ u.career_applications_count || 0 }}
                    </span>
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/60 text-[#E30613] dark:text-red-400 text-[11px] font-semibold" title="Percakapan MiCan AI">
                      <Bot class="w-3 h-3" />
                      {{ u.mican_chat_sessions_count || 0 }}
                    </span>
                  </div>
                </td>

                <!-- Column: Terdaftar -->
                <td class="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-xs">
                  {{ formatDate(u.created_at) }}
                </td>

                <!-- Column: Aksi -->
                <td class="py-3.5 px-4 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <!-- Detail Member Button -->
                    <button
                      v-if="activeTab === 'members'"
                      type="button"
                      @click="openMemberDetail(u)"
                      class="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      title="Lihat Rincian Member"
                    >
                      <Eye class="w-4 h-4" />
                    </button>

                    <!-- Edit Staff Button -->
                    <button
                      v-if="activeTab === 'staff'"
                      type="button"
                      @click="openEditUser(u)"
                      class="p-1.5 text-slate-400 hover:text-[#E30613] dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                      title="Ubah Pengguna & Hak Akses"
                    >
                      <Edit class="w-4 h-4" />
                    </button>

                    <!-- Delete Button -->
                    <button
                      type="button"
                      @click="openDeleteUser(u)"
                      class="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                      title="Hapus Pengguna"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Table Footer / Pagination -->
        <div class="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Menampilkan data 
            <span class="font-bold text-slate-800 dark:text-slate-200">{{ usersList.length > 0 ? (pagination.currentPage - 1) * pagination.perPage + 1 : 0 }}</span> 
            sampai 
            <span class="font-bold text-slate-800 dark:text-slate-200">{{ (pagination.currentPage - 1) * pagination.perPage + usersList.length }}</span> 
            dari total 
            <span class="font-bold text-slate-800 dark:text-slate-200">{{ pagination.total }}</span> pengguna
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="pagination.currentPage <= 1 || isLoading"
              @click="fetchUsers(pagination.currentPage - 1)"
              class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1 text-xs"
            >
              <ChevronLeft class="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>

            <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-300">
              Hal. {{ pagination.currentPage }} / {{ pagination.lastPage || 1 }}
            </span>

            <button
              type="button"
              :disabled="pagination.currentPage >= pagination.lastPage || isLoading"
              @click="fetchUsers(pagination.currentPage + 1)"
              class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1 text-xs"
            >
              <span>Berikutnya</span>
              <ChevronRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

    </div>

    <!-- ============================================================== -->
    <!-- TAB: PERCAKAPAN MICAN AI TRACKING TABLE                        -->
    <!-- ============================================================== -->
    <div v-else-if="activeTab === 'mican_chats'" class="space-y-4">
      <!-- Search Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div class="relative flex-1 max-w-md">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search class="w-4 h-4" />
          </div>
          <input 
            v-model="micanSearchKeyword"
            type="text" 
            placeholder="Cari pesan, nama member, email, atau session ID..."
            class="block w-full h-10 pl-10 pr-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all"
          />
        </div>

        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-500 font-medium">
            Total Sesi: <strong class="text-slate-800 dark:text-slate-200">{{ micanPagination.total }}</strong>
          </span>
        </div>
      </div>

      <!-- Chats Table -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                <th class="py-3 px-4">Member / Pengguna</th>
                <th class="py-3 px-4">Pesan Terakhir</th>
                <th class="py-3 px-4">Jumlah Chat</th>
                <th class="py-3 px-4">Waktu Terakhir</th>
                <th class="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              <tr v-if="isMicanLoading">
                <td colspan="5" class="py-12 text-center text-slate-400">
                  <div class="flex flex-col items-center justify-center gap-2">
                    <RefreshCw class="w-6 h-6 animate-spin text-[#E30613]" />
                    <span>Memuat riwayat chat MiCan...</span>
                  </div>
                </td>
              </tr>

              <tr v-else-if="micanChatsList.length === 0">
                <td colspan="5" class="py-12 text-center text-slate-400">
                  <div class="flex flex-col items-center justify-center gap-2">
                    <Bot class="w-8 h-8 text-slate-300" />
                    <span class="font-medium text-slate-500">Belum ada riwayat percakapan MiCan</span>
                    <span class="text-[11px] text-slate-400">Chat akan otomatis tersimpan saat member yang login berkonsultasi dengan MiCan</span>
                  </div>
                </td>
              </tr>

              <tr 
                v-for="chat in micanChatsList" 
                :key="chat.id" 
                class="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group"
              >
                <!-- Member column -->
                <td class="py-3.5 px-4">
                  <div v-if="chat.user" class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-red-50 text-[#E30613] font-bold text-xs flex items-center justify-center border border-red-100 uppercase shrink-0">
                      {{ chat.user.name.charAt(0) }}
                    </div>
                    <div class="min-w-0">
                      <div class="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate">
                        {{ chat.user.name }}
                      </div>
                      <div class="text-[11px] text-slate-400 truncate">
                        {{ chat.user.email }}
                      </div>
                      <div v-if="chat.user.phone" class="text-[10.5px] text-slate-400 truncate">
                        {{ chat.user.phone }}
                      </div>
                    </div>
                  </div>
                  <div v-else class="text-slate-400 italic text-xs">
                    Pengunjung Anonim
                  </div>
                </td>

                <!-- Last message preview -->
                <td class="py-3.5 px-4 max-w-xs sm:max-w-md">
                  <p class="text-slate-700 text-xs line-clamp-2 leading-relaxed">
                    {{ chat.last_message || 'Tidak ada isi pesan' }}
                  </p>
                  <span class="text-[10px] text-slate-400 font-mono mt-0.5 block">
                    ID Sesi: {{ chat.session_id }}
                  </span>
                </td>

                <!-- Message count -->
                <td class="py-3.5 px-4">
                  <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-[#E30613] border border-red-200 text-xs font-bold">
                    <Bot class="w-3.5 h-3.5" />
                    {{ chat.message_count }} pesan
                  </span>
                </td>

                <!-- Waktu Terakhir -->
                <td class="py-3.5 px-4 text-slate-500 text-xs whitespace-nowrap">
                  {{ formatDate(chat.updated_at || chat.created_at) }}
                </td>

                <!-- Aksi -->
                <td class="py-3.5 px-4 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      @click="openChatTranscript(chat)"
                      class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-50 hover:bg-red-100 text-[#E30613] transition-colors flex items-center gap-1 cursor-pointer"
                      title="Lihat transkrip percakapan"
                    >
                      <Eye class="w-3.5 h-3.5" />
                      <span>Transkrip</span>
                    </button>
                    <button
                      type="button"
                      @click="deleteMicanChat(chat.id)"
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
        <div class="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Menampilkan data 
            <span class="font-bold text-slate-800">{{ micanChatsList.length > 0 ? (micanPagination.currentPage - 1) * micanPagination.perPage + 1 : 0 }}</span> 
            sampai 
            <span class="font-bold text-slate-800">{{ (micanPagination.currentPage - 1) * micanPagination.perPage + micanChatsList.length }}</span> 
            dari total 
            <span class="font-bold text-slate-800">{{ micanPagination.total }}</span> sesi
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="micanPagination.currentPage <= 1 || isMicanLoading"
              @click="fetchMicanChats(micanPagination.currentPage - 1)"
              class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1 text-xs"
            >
              <ChevronLeft class="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>

            <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-300">
              Hal. {{ micanPagination.currentPage }} / {{ micanPagination.lastPage || 1 }}
            </span>

            <button
              type="button"
              :disabled="micanPagination.currentPage >= micanPagination.lastPage || isMicanLoading"
              @click="fetchMicanChats(micanPagination.currentPage + 1)"
              class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1 text-xs"
            >
              <span>Berikutnya</span>
              <ChevronRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- TAB 3: ROLES & PERMISSIONS MATRIX                               -->
    <!-- ============================================================== -->
    <div v-else-if="activeTab === 'roles'" class="space-y-6">
      
      <!-- Roles Action Header Banner -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">
            Daftar Peran &amp; Matriks Hak Akses
          </h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Buat peran baru atau sesuaikan izin halaman dan modul yang boleh diakses oleh staf CMS.
          </p>
        </div>
        <button
          type="button"
          @click="openAddRole"
          class="px-4 py-2.5 rounded-xl bg-[#E30613] hover:bg-[#C90510] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus class="w-4 h-4" />
          <span>+ Tambah Peran Baru</span>
        </button>
      </div>

      <!-- Roles Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          v-for="r in roles" 
          :key="r.name"
          class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs p-5 flex flex-col justify-between transition-all hover:shadow-xs"
        >
          <div>
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-bold px-2.5 py-0.5 rounded-full border shadow-2xs" :class="getRoleBadge(r.name).color">
                {{ r.name }}
              </span>
              <span class="text-xs text-slate-400 font-semibold">
                {{ r.users_count || 0 }} Pengguna
              </span>
            </div>

            <h3 class="text-base font-bold text-slate-800 dark:text-slate-100">
              {{ r.label }}
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {{ r.description || 'Tidak ada deskripsi khusus.' }}
            </p>
          </div>

          <!-- Permissions list preview -->
          <div class="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">
              Hak Akses Terdaftar ({{ r.permissions?.length || 0 }} Izin)
            </span>
            <div class="flex flex-wrap gap-1 max-h-28 overflow-y-auto pr-1">
              <span 
                v-for="p in r.permissions?.slice(0, 8)" 
                :key="p.name"
                class="text-[10px] bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-100 dark:border-slate-700"
              >
                {{ p.name }}
              </span>
              <span v-if="(r.permissions?.length || 0) > 8" class="text-[10px] text-slate-400 self-center">
                +{{ (r.permissions?.length || 0) - 8 }} lainnya
              </span>
            </div>
          </div>

          <!-- Role Actions Footer -->
          <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span class="text-[10px] text-slate-400 font-medium">
              {{ r.users_count || 0 }} Pengguna Aktif
            </span>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                @click="openEditRole(r)"
                class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
                title="Sesuaikan hak akses peran ini"
              >
                <Edit2 class="w-3 h-3" />
                <span>Atur Hak Akses</span>
              </button>

              <button
                v-if="!['super_admin', 'admin', 'member'].includes(r.name)"
                type="button"
                @click="openDeleteRole(r)"
                class="p-1 text-xs rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                title="Hapus peran custom"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>

    </div>

    <!-- Modals -->
    <UserModal 
      :is-open="isUserModalOpen"
      :user-to-edit="userToEdit"
      :roles="roles"
      @close="isUserModalOpen = false"
      @saved="onUserSaved"
    />

    <RoleModal 
      :is-open="isRoleModalOpen"
      :role-to-edit="roleToEdit"
      :available-permissions="availablePermissions"
      @close="isRoleModalOpen = false"
      @saved="onRoleSaved"
    />

    <MemberDetailModal 
      :is-open="isDetailModalOpen"
      :user-id="selectedMemberId"
      @close="isDetailModalOpen = false"
    />

    <DeleteConfirmModal 
      :is-open="isDeleteModalOpen"
      :user="userToDelete"
      @close="isDeleteModalOpen = false"
      @deleted="onUserDeleted"
    />

    <!-- Modal: Delete Role Confirmation -->
    <div 
      v-if="isRoleDeleteModalOpen && roleToDelete" 
      class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      @click.self="isRoleDeleteModalOpen = false"
    >
      <div 
        class="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in p-6"
        role="dialog"
        aria-modal="true"
      >
        <div class="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 text-[#E30613] flex items-center justify-center mx-auto mb-4">
          <AlertTriangle class="w-6 h-6" />
        </div>

        <h3 class="text-base font-bold text-slate-800 dark:text-slate-100 text-center">
          Hapus Peran '{{ roleToDelete.label }}'?
        </h3>
        <p class="text-xs text-slate-500 text-center mt-2 leading-relaxed">
          Apakah Anda yakin ingin menghapus peran ini? Peran yang sudah dihapus tidak dapat dipulihkan kembali.
        </p>

        <div class="mt-6 flex items-center justify-center gap-3">
          <button 
            type="button" 
            @click="isRoleDeleteModalOpen = false"
            class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button 
            type="button" 
            @click="confirmDeleteRole"
            :disabled="isDeletingRole"
            class="px-5 py-2.5 rounded-xl bg-[#E30613] hover:bg-[#C90510] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            <Loader2 v-if="isDeletingRole" class="w-4 h-4 animate-spin" />
            <span>Ya, Hapus Peran</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: Transkrip Percakapan MiCan AI -->
    <div 
      v-if="isTranscriptModalOpen && selectedTranscriptChat" 
      class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      @click.self="isTranscriptModalOpen = false"
    >
      <div 
        class="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in"
        role="dialog"
        aria-modal="true"
      >
        <div class="px-6 py-4 bg-slate-50/80 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-red-100 text-[#E30613] flex items-center justify-center shrink-0">
              <Bot class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 leading-tight">
                Transkrip Percakapan MiCan AI
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Member: <strong class="text-slate-700">{{ selectedTranscriptChat.user?.name || 'Tamu / Pengunjung' }}</strong> 
                &bull; {{ formatDate(selectedTranscriptChat.updated_at || selectedTranscriptChat.created_at) }}
              </p>
            </div>
          </div>
          <button 
            type="button"
            @click="isTranscriptModalOpen = false"
            class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-6 max-h-[calc(80vh-120px)] overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div 
            v-for="(msg, mIdx) in (selectedTranscriptChat.messages || [])" 
            :key="mIdx"
            class="flex flex-col"
            :class="msg.role === 'user' ? 'items-end' : 'items-start'"
          >
            <div class="text-[10px] text-slate-400 mb-0.5 font-medium">
              {{ msg.role === 'user' ? (selectedTranscriptChat.user?.name || 'User') : 'MiCan AI' }} &bull; {{ msg.time || '' }}
            </div>
            <div 
              class="p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed"
              :class="msg.role === 'user' 
                ? 'bg-red-600 text-white rounded-tr-none shadow-xs' 
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none shadow-2xs'"
            >
              <p class="whitespace-pre-wrap">{{ msg.content }}</p>
              <div v-if="msg.image" class="mt-2">
                <img :src="msg.image" alt="Lampiran" class="max-h-40 rounded-lg border object-cover" />
              </div>
            </div>
          </div>
        </div>

        <div class="px-6 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
          <span class="text-xs text-slate-400 font-mono">
            Sesi #{{ selectedTranscriptChat.id }} &bull; {{ (selectedTranscriptChat.messages || []).length }} Pesan
          </span>
          <button 
            type="button"
            @click="isTranscriptModalOpen = false"
            class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Tutup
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
