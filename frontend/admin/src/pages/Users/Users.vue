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
  Download
} from 'lucide-vue-next'
import userService, { 
  type UserItem, 
  type RoleItem, 
  type UserStats 
} from '../../services/user.service'
import UserModal from './components/UserModal.vue'
import MemberDetailModal from './components/MemberDetailModal.vue'
import DeleteConfirmModal from './components/DeleteConfirmModal.vue'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()

// State
const activeTab = ref<'staff' | 'members' | 'roles'>('staff')
const isLoading = ref(false)
const stats = ref<UserStats>({
  total_staff: 0,
  total_members: 0,
  new_members_this_month: 0,
  total_estimations: 0,
  total_applications: 0
})

const roles = ref<RoleItem[]>([])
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

// Modals
const isUserModalOpen = ref(false)
const userToEdit = ref<UserItem | null>(null)

const isDetailModalOpen = ref(false)
const selectedMemberId = ref<number | null>(null)

const isDeleteModalOpen = ref(false)
const userToDelete = ref<UserItem | null>(null)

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

// Watchers
watch(activeTab, (newTab) => {
  searchKeyword.value = ''
  selectedRole.value = 'all'
  if (newTab !== 'roles') {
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

watch(selectedRole, () => {
  fetchUsers(1)
})

// Actions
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
      return { label: 'Super Admin', color: 'bg-purple-50 text-purple-700 border-purple-200' }
    case 'admin':
      return { label: 'Admin Web', color: 'bg-blue-50 text-blue-700 border-blue-200' }
    case 'content_writer':
      return { label: 'Content Writer', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
    case 'hr':
      return { label: 'HR Officer', color: 'bg-amber-50 text-amber-700 border-amber-200' }
    case 'member':
      return { label: 'Member User', color: 'bg-slate-100 text-slate-700 border-slate-200' }
    default:
      return { label: roleName || 'User', color: 'bg-slate-50 text-slate-600 border-slate-200' }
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

onMounted(() => {
  fetchStatsAndRoles()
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
          <h1 class="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
            Manajemen Pengguna &amp; Hak Akses
          </h1>
          <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-[#E30613] border border-red-100">
            RBAC
          </span>
        </div>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">
          Kelola peran staf internal CMS dan pantau seluruh member yang mendaftar di ekosistem Kencana.
        </p>
      </div>

      <!-- Quick Action: Add User -->
      <div class="flex items-center gap-2.5">
        <button
          type="button"
          @click="fetchUsers(pagination.currentPage)"
          class="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
          title="Segarkan data"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
        </button>

        <button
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
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <!-- 1. Total Staff -->
      <div class="p-4 sm:p-5 bg-white rounded-2xl border border-slate-100 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500">Staf &amp; Admin CMS</span>
          <div class="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Shield class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800">
          {{ stats.total_staff }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Dengan hak akses khusus</span>
      </div>

      <!-- 2. Total Members -->
      <div class="p-4 sm:p-5 bg-white rounded-2xl border border-slate-100 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500">Member Terdaftar</span>
          <div class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800">
          {{ stats.total_members }}
        </div>
        <span class="text-[11px] text-emerald-600 font-semibold mt-1 block">
          +{{ stats.new_members_this_month }} baru bulan ini
        </span>
      </div>

      <!-- 3. Total Estimations -->
      <div class="p-4 sm:p-5 bg-white rounded-2xl border border-slate-100 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500">Kalkulasi Estimasi</span>
          <div class="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calculator class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800">
          {{ stats.total_estimations }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Diajukan pelanggan</span>
      </div>

      <!-- 4. Total Applications -->
      <div class="p-4 sm:p-5 bg-white rounded-2xl border border-slate-100 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500">Lamaran Karir</span>
          <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Briefcase class="w-4 h-4" />
          </div>
        </div>
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-800">
          {{ stats.total_applications }}
        </div>
        <span class="text-[11px] text-slate-400 mt-1 block">Berkas lamaran masuk</span>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex items-center gap-2 border-b border-slate-200">
      <button
        type="button"
        @click="activeTab = 'staff'"
        class="px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer"
        :class="activeTab === 'staff' 
          ? 'border-[#E30613] text-[#E30613]' 
          : 'border-transparent text-slate-500 hover:text-slate-800'"
      >
        <Shield class="w-4 h-4" />
        <span>Staf &amp; Admin CMS</span>
        <span class="ml-1 text-[11px] px-2 py-0.2 rounded-full" :class="activeTab === 'staff' ? 'bg-red-50 text-[#E30613]' : 'bg-slate-100 text-slate-600'">
          {{ stats.total_staff }}
        </span>
      </button>

      <button
        type="button"
        @click="activeTab = 'members'"
        class="px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer"
        :class="activeTab === 'members' 
          ? 'border-[#E30613] text-[#E30613]' 
          : 'border-transparent text-slate-500 hover:text-slate-800'"
      >
        <Users class="w-4 h-4" />
        <span>Member &amp; Pendaftar</span>
        <span class="ml-1 text-[11px] px-2 py-0.2 rounded-full" :class="activeTab === 'members' ? 'bg-red-50 text-[#E30613]' : 'bg-slate-100 text-slate-600'">
          {{ stats.total_members }}
        </span>
      </button>

      <button
        type="button"
        @click="activeTab = 'roles'"
        class="px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer"
        :class="activeTab === 'roles' 
          ? 'border-[#E30613] text-[#E30613]' 
          : 'border-transparent text-slate-500 hover:text-slate-800'"
      >
        <Sparkles class="w-4 h-4" />
        <span>Hak Akses &amp; Peran</span>
      </button>
    </div>

    <!-- ============================================================== -->
    <!-- TAB 1 & 2: STAFF & MEMBERS TABLE VIEW                           -->
    <!-- ============================================================== -->
    <div v-if="activeTab === 'staff' || activeTab === 'members'" class="space-y-4">
      
      <!-- Filter and Search Bar -->
      <div class="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative flex-1 max-w-md">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search class="w-4 h-4" />
          </div>
          <input 
            v-model="searchKeyword"
            type="text" 
            :placeholder="activeTab === 'staff' ? 'Cari nama, email, atau username staf...' : 'Cari nama, email, no HP member...'"
            class="block w-full h-10 pl-10 pr-3 bg-slate-50 text-slate-800 placeholder-slate-400 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all"
          />
        </div>

        <div class="flex items-center gap-2.5">
          <!-- Role Filter (Only for Staff Tab) -->
          <div v-if="activeTab === 'staff'" class="flex items-center gap-2">
            <select
              v-model="selectedRole"
              class="h-10 px-3 bg-slate-50 text-slate-700 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] cursor-pointer"
            >
              <option value="all">Semua Role</option>
              <option v-for="r in roles.filter(x => x.name !== 'member')" :key="r.name" :value="r.name">
                {{ r.label }}
              </option>
            </select>
          </div>

          <!-- Export CSV (Only for Members Tab) -->
          <button
            v-if="activeTab === 'members'"
            type="button"
            @click="exportMembersCSV"
            class="h-10 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Download CSV"
          >
            <Download class="w-3.5 h-3.5" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      <!-- Users Table Card -->
      <div class="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th class="py-3.5 px-4 sm:px-6">Pengguna</th>
                <th class="py-3.5 px-4">Kontak</th>
                <th v-if="activeTab === 'staff'" class="py-3.5 px-4">Peran (Role)</th>
                <th v-if="activeTab === 'members'" class="py-3.5 px-4">Aktivitas</th>
                <th class="py-3.5 px-4">Terdaftar</th>
                <th class="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-slate-100 text-xs sm:text-sm">
              <!-- Loading Skeleton -->
              <tr v-if="isLoading" v-for="i in 5" :key="i" class="animate-pulse">
                <td colspan="6" class="py-4 px-6 text-slate-400 text-xs">
                  Memuat data pengguna...
                </td>
              </tr>

              <!-- Empty State -->
              <tr v-else-if="usersList.length === 0">
                <td colspan="6" class="py-12 px-6 text-center text-slate-400">
                  <div class="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-2 text-slate-400">
                    <Users class="w-6 h-6" />
                  </div>
                  <p class="font-semibold text-slate-700">Tidak ada pengguna ditemukan</p>
                  <p class="text-xs text-slate-400 mt-0.5">Coba gunakan kata kunci pencarian lain.</p>
                </td>
              </tr>

              <!-- User Rows -->
              <tr 
                v-else
                v-for="u in usersList" 
                :key="u.id"
                class="hover:bg-slate-50/80 transition-colors group"
              >
                <!-- User Profile -->
                <td class="py-3.5 px-4 sm:px-6">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                      {{ u.name ? u.name.charAt(0).toUpperCase() : 'U' }}
                    </div>
                    <div class="min-w-0">
                      <div class="font-bold text-slate-800 truncate">{{ u.name }}</div>
                      <div class="text-[11px] text-slate-400 font-mono">@{{ u.username || 'user' }}</div>
                    </div>
                  </div>
                </td>

                <!-- Contact -->
                <td class="py-3.5 px-4">
                  <div class="space-y-0.5 text-xs">
                    <div class="flex items-center gap-1.5 text-slate-600">
                      <Mail class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span class="truncate">{{ u.email }}</span>
                    </div>
                    <div v-if="u.phone" class="flex items-center gap-1.5 text-slate-400 text-[11px]">
                      <Phone class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{{ u.phone }}</span>
                    </div>
                  </div>
                </td>

                <!-- Staff Role Badge -->
                <td v-if="activeTab === 'staff'" class="py-3.5 px-4">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span 
                      v-for="r in u.roles" 
                      :key="r.name"
                      class="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border shadow-2xs"
                      :class="getRoleBadge(r.name).color"
                    >
                      {{ r.label || r.name }}
                    </span>
                  </div>
                </td>

                <!-- Member Activity Badges -->
                <td v-if="activeTab === 'members'" class="py-3.5 px-4">
                  <div class="flex items-center gap-2 flex-wrap text-[11px]">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                      <Calculator class="w-3 h-3" />
                      <span>{{ u.estimation_histories_count || 0 }} Estimasi</span>
                    </span>

                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                      <Briefcase class="w-3 h-3" />
                      <span>{{ u.career_applications_count || 0 }} Karir</span>
                    </span>
                  </div>
                </td>

                <!-- Registered At -->
                <td class="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                  {{ formatDate(u.created_at) }}
                </td>

                <!-- Actions -->
                <td class="py-3.5 px-4 text-right whitespace-nowrap">
                  <!-- Staff Tab Actions -->
                  <div v-if="activeTab === 'staff'" class="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      @click="openEditUser(u)"
                      class="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                      title="Edit Pengguna"
                    >
                      <Edit class="w-4 h-4" />
                    </button>

                    <button
                      v-if="u.id !== authStore.user?.id"
                      type="button"
                      @click="openDeleteUser(u)"
                      class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Hapus Pengguna"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>

                  <!-- Member Tab Actions -->
                  <div v-else class="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      @click="openMemberDetail(u)"
                      class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Eye class="w-3.5 h-3.5" />
                      <span>Detail</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Bar -->
        <div class="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Menampilkan data 
            <span class="font-bold text-slate-700">{{ ((pagination.currentPage - 1) * pagination.perPage) + (usersList.length ? 1 : 0) }}</span> 
            sampai 
            <span class="font-bold text-slate-700">{{ ((pagination.currentPage - 1) * pagination.perPage) + usersList.length }}</span> 
            dari total <span class="font-bold text-slate-700">{{ pagination.total }}</span> pengguna
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="pagination.currentPage <= 1 || isLoading"
              @click="fetchUsers(pagination.currentPage - 1)"
              class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft class="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>

            <span class="font-semibold text-slate-700">
              Hal. {{ pagination.currentPage }} / {{ pagination.lastPage || 1 }}
            </span>

            <button
              type="button"
              :disabled="pagination.currentPage >= pagination.lastPage || isLoading"
              @click="fetchUsers(pagination.currentPage + 1)"
              class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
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
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          v-for="r in roles" 
          :key="r.name"
          class="bg-white rounded-2xl border border-slate-100 shadow-2xs p-5 flex flex-col justify-between"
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

            <h3 class="text-base font-bold text-slate-800">
              {{ r.label }}
            </h3>
            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
              {{ r.description }}
            </p>
          </div>

          <!-- Permissions list preview -->
          <div class="mt-4 pt-4 border-t border-slate-100">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">
              Hak Akses Terdaftar ({{ r.permissions?.length || 0 }} Izin)
            </span>
            <div class="flex flex-wrap gap-1 max-h-28 overflow-y-auto pr-1">
              <span 
                v-for="p in r.permissions?.slice(0, 8)" 
                :key="p.name"
                class="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded-md border border-slate-100"
              >
                {{ p.name }}
              </span>
              <span v-if="(r.permissions?.length || 0) > 8" class="text-[10px] text-slate-400 self-center">
                +{{ (r.permissions?.length || 0) - 8 }} lainnya
              </span>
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

  </div>
</template>

