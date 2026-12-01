<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import Select from 'primevue/select'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Avatar from 'primevue/avatar'
import Dialog from 'primevue/dialog'

import PageHeader from '../../components/common/PageHeader.vue'
import userService, {
  type UserItem,
  type RoleItem,
  type RolePermission,
  type UserStats
} from '../../services/user.service'
import UserModal from './components/UserModal.vue'
import RoleModal from './components/RoleModal.vue'
import MemberDetailModal from './components/MemberDetailModal.vue'
import DeleteConfirmModal from './components/DeleteConfirmModal.vue'

const toast = useToast()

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

const roleFilterOptions = computed(() => [
  { label: 'Semua Role', value: 'all' },
  ...roles.value.filter(x => x.name !== 'member').map(r => ({ label: r.label, value: r.name }))
])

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

function notify(detail: string, severity: 'success' | 'error' | 'info' = 'success') {
  toast.add({
    severity,
    summary: severity === 'error' ? 'Gagal' : 'Berhasil',
    detail,
    life: 3200
  })
}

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

watch(activeTab, (newTab) => {
  searchKeyword.value = ''
  selectedRole.value = 'all'
  if (newTab === 'roles') {
    fetchStatsAndRoles()
    fetchPermissions()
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

watch(selectedRole, () => {
  fetchUsers(1)
})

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
  notify(userToEdit.value ? 'Data pengguna berhasil diperbarui!' : 'Pengguna baru berhasil ditambahkan!')
  fetchStatsAndRoles()
  fetchUsers(pagination.value.currentPage)
}

function onUserDeleted() {
  notify('Pengguna telah berhasil dihapus.')
  fetchStatsAndRoles()
  fetchUsers(pagination.value.currentPage)
}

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
    notify(`Peran '${roleToDelete.value.label}' berhasil dihapus.`)
    isRoleDeleteModalOpen.value = false
    roleToDelete.value = null
    fetchStatsAndRoles()
  } catch (err: any) {
    notify(err.response?.data?.message || 'Gagal menghapus peran.', 'error')
  } finally {
    isDeletingRole.value = false
  }
}

function onRoleSaved() {
  notify(roleToEdit.value ? 'Peran berhasil diperbarui!' : 'Peran baru berhasil dibuat!')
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

function getRoleMeta(roleName?: string): { label: string; severity: 'contrast' | 'secondary' } {
  switch (roleName) {
    case 'super_admin': return { label: 'Super Admin', severity: 'contrast' }
    case 'nmcc_super_admin': return { label: 'Super Admin IT NMCC', severity: 'contrast' }
    case 'nmcc_management': return { label: 'Management / Direksi (Read-Only)', severity: 'contrast' }
    case 'nmcc_manager': return { label: 'Manager Marketing NMCC', severity: 'contrast' }
    case 'nmcc_supervisor': return { label: 'Supervisor Marketing NMCC', severity: 'secondary' }
    case 'nmcc_pic': return { label: 'Marketing PIC NMCC', severity: 'secondary' }
    case 'nmcc_marketing': return { label: 'Staf Marketing NMCC', severity: 'secondary' }
    case 'event_direksi': return { label: 'Direksi', severity: 'contrast' }
    case 'event_marketing': return { label: 'Staf Event Marketing', severity: 'secondary' }
    case 'event_pic': return { label: 'PIC Cabang', severity: 'secondary' }
    case 'admin': return { label: 'Admin Web', severity: 'secondary' }
    case 'content_writer': return { label: 'Content Writer', severity: 'secondary' }
    case 'content_requester': return { label: 'Pemohon Konten (Divisi)', severity: 'secondary' }
    case 'hr': return { label: 'HR Officer', severity: 'secondary' }
    case 'telemarketing': return { label: 'Telemarketing', severity: 'secondary' }
    case 'member': return { label: 'Member User', severity: 'secondary' }
    default: return { label: roleName || 'User', severity: 'secondary' }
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
  <div class="space-y-5 pb-10">
    <!-- Page Header -->
    <PageHeader
      title="Manajemen Pengguna & Hak Akses"
      subtitle="Kelola peran staf internal CMS, atur izin modul yang dapat diakses, dan pantau seluruh member Kencana"
    >
      <template #actions>
        <Button
          v-if="activeTab === 'roles'"
          label="Tambah Peran Baru"
          icon="pi pi-plus"
          size="small"
          @click="openAddRole"
        />
        <Button
          v-else
          label="Tambah Pengguna Baru"
          icon="pi pi-user-plus"
          size="small"
          @click="openAddUser"
        />
      </template>

      <template #right>
        <Tag value="RBAC" severity="secondary" class="!text-[11px]" />
        <Button
          label="Segarkan"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          :loading="isLoading"
          @click="onRefresh"
        />
      </template>
    </PageHeader>

    <!-- Ketentuan Hak Akses NMCC (BRD v1.3 Bagian 3 & 5.2) -->
    <div class="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex flex-wrap items-center gap-2">
      <span class="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold uppercase">BRD v1.3 RBAC</span>
      <span>
        <strong>Marketing</strong> (Manager / Supervisor / PIC) adalah satu-satunya penginput operasional NMCC.
        <strong>Management / Direksi</strong> (`nmcc_management`) bersifat <em>read-only</em> &amp; terlindungi masking UU PDP.
        <strong>Super Admin IT</strong> (`nmcc_super_admin`) hanya mengelola akun &amp; konfigurasi.
        <strong>Cabang tidak memiliki akun login.</strong>
      </span>
    </div>

    <!-- 4 KPI Metric Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Staf &amp; Admin CMS</span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ stats.total_staff }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-shield text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              Dengan hak akses khusus
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Member Terdaftar</span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ stats.total_members }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-users text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              +{{ stats.new_members_this_month }} baru bulan ini
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Kalkulasi Estimasi</span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ stats.total_estimations }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-calculator text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              Diajukan pelanggan
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Lamaran Karir</span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ stats.total_applications }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-briefcase text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              Berkas lamaran masuk
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Navigation Tabs -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
      <Tabs v-model:value="activeTab">
        <TabList>
          <Tab value="staff">
            <div class="flex items-center gap-2 text-xs">
              <i class="pi pi-shield text-xs" />
              <span>Staf &amp; Admin CMS</span>
              <Tag :value="String(stats.total_staff)" severity="secondary" class="!text-[10px]" />
            </div>
          </Tab>
          <Tab value="members">
            <div class="flex items-center gap-2 text-xs">
              <i class="pi pi-users text-xs" />
              <span>Member &amp; Pendaftar</span>
              <Tag :value="String(stats.total_members)" severity="secondary" class="!text-[10px]" />
            </div>
          </Tab>
          <Tab value="roles">
            <div class="flex items-center gap-2 text-xs">
              <i class="pi pi-key text-xs" />
              <span>Hak Akses &amp; Peran</span>
              <Tag :value="String(roles.length)" severity="secondary" class="!text-[10px]" />
            </div>
          </Tab>
        </TabList>
      </Tabs>
    </div>

    <!-- TAB 1 & 2: STAFF & MEMBERS TABLE VIEW -->
    <div v-if="activeTab === 'staff' || activeTab === 'members'" class="space-y-4">
      <!-- Filter Bar -->
      <Card>
        <template #content>
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <IconField class="flex-1 max-w-md">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="searchKeyword"
                :placeholder="activeTab === 'staff' ? 'Cari nama, email, atau username staf...' : 'Cari nama, email, no HP member...'"
                size="small"
                class="w-full"
              />
            </IconField>

            <div class="flex items-center gap-2">
              <Select
                v-if="activeTab === 'staff'"
                v-model="selectedRole"
                :options="roleFilterOptions"
                optionLabel="label"
                optionValue="value"
                size="small"
                class="w-full sm:w-52"
              />

              <Button
                v-if="activeTab === 'members'"
                label="Ekspor CSV"
                icon="pi pi-download"
                severity="secondary"
                outlined
                size="small"
                @click="exportMembersCSV"
              />
            </div>
          </div>
        </template>
      </Card>

      <!-- Users DataTable -->
      <Card>
        <template #content>
          <DataTable
            :value="usersList"
            :loading="isLoading"
            size="small"
            stripedRows
            class="text-xs"
          >
            <template #empty>
              <div class="py-10 text-center text-slate-400">
                <i class="pi pi-user-minus text-2xl mb-2 block text-slate-300" />
                <div class="font-medium text-slate-500 dark:text-slate-400">Tidak ada data pengguna ditemukan</div>
                <div class="text-[11px] text-slate-400 mt-0.5">Coba ubah kata kunci pencarian atau filter peran</div>
              </div>
            </template>

            <Column header="Pengguna">
              <template #body="{ data }">
                <div class="flex items-center gap-3">
                  <Avatar
                    :label="data.name.charAt(0).toUpperCase()"
                    shape="square"
                    class="!bg-slate-100 dark:!bg-slate-800 !text-slate-700 dark:!text-slate-200 border border-slate-200/70 dark:border-slate-700 !w-8 !h-8 !text-xs !font-semibold shrink-0"
                  />
                  <div class="min-w-0">
                    <div class="font-medium text-slate-900 dark:text-slate-100 truncate">{{ data.name }}</div>
                    <div class="text-[11px] text-slate-400 font-mono truncate">@{{ data.username || 'user' }}</div>
                  </div>
                </div>
              </template>
            </Column>

            <Column header="Kontak">
              <template #body="{ data }">
                <div class="space-y-0.5">
                  <div class="text-slate-700 dark:text-slate-300">{{ data.email }}</div>
                  <div v-if="data.phone" class="text-[11px] text-slate-400">{{ data.phone }}</div>
                </div>
              </template>
            </Column>

            <Column v-if="activeTab === 'staff'" header="Peran (Role)">
              <template #body="{ data }">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <Tag
                    v-for="r in data.roles"
                    :key="r.name"
                    :value="r.label || getRoleMeta(r.name).label"
                    :severity="getRoleMeta(r.name).severity"
                    class="!text-[11px]"
                  />
                  <span v-if="!data.roles || data.roles.length === 0" class="text-[11px] text-slate-400 italic">
                    Tidak ada peran
                  </span>
                </div>
              </template>
            </Column>

            <Column v-if="activeTab === 'members'" header="Aktivitas">
              <template #body="{ data }">
                <div class="flex items-center gap-1.5">
                  <Tag :value="`${data.estimation_histories_count || 0} Est`" severity="secondary" class="!text-[11px] tabular-nums" v-tooltip.top="'Estimasi diajukan'" />
                  <Tag :value="`${data.career_applications_count || 0} Lmr`" severity="secondary" class="!text-[11px] tabular-nums" v-tooltip.top="'Lamaran karir'" />
                  <Tag :value="`${data.mican_chat_sessions_count || 0} Chat`" severity="secondary" class="!text-[11px] tabular-nums" v-tooltip.top="'Percakapan MiCan AI'" />
                </div>
              </template>
            </Column>

            <Column header="Terdaftar">
              <template #body="{ data }">
                <span class="text-slate-500 dark:text-slate-400">{{ formatDate(data.created_at) }}</span>
              </template>
            </Column>

            <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
              <template #body="{ data }">
                <div class="flex items-center justify-end gap-1">
                  <Button
                    v-if="activeTab === 'members'"
                    icon="pi pi-eye"
                    severity="secondary"
                    text
                    size="small"
                    v-tooltip.top="'Lihat Rincian Member'"
                    @click="openMemberDetail(data)"
                  />
                  <Button
                    v-if="activeTab === 'staff'"
                    icon="pi pi-pencil"
                    severity="secondary"
                    text
                    size="small"
                    v-tooltip.top="'Ubah Pengguna & Hak Akses'"
                    @click="openEditUser(data)"
                  />
                  <Button
                    icon="pi pi-trash"
                    severity="danger"
                    text
                    size="small"
                    v-tooltip.top="'Hapus Pengguna'"
                    @click="openDeleteUser(data)"
                  />
                </div>
              </template>
            </Column>
          </DataTable>

          <!-- Pagination -->
          <div class="pt-4 mt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div>
              Menampilkan data
              <span class="font-medium text-slate-800 dark:text-slate-200">{{ usersList.length > 0 ? (pagination.currentPage - 1) * pagination.perPage + 1 : 0 }}</span>
              sampai
              <span class="font-medium text-slate-800 dark:text-slate-200">{{ (pagination.currentPage - 1) * pagination.perPage + usersList.length }}</span>
              dari total
              <span class="font-medium text-slate-800 dark:text-slate-200">{{ pagination.total }}</span> pengguna
            </div>

            <div class="flex items-center gap-1.5">
              <Button
                label="Sebelumnya"
                icon="pi pi-chevron-left"
                severity="secondary"
                outlined
                size="small"
                :disabled="pagination.currentPage <= 1 || isLoading"
                @click="fetchUsers(pagination.currentPage - 1)"
              />
              <span class="px-3 py-1 font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                Hal. {{ pagination.currentPage }} / {{ pagination.lastPage || 1 }}
              </span>
              <Button
                label="Berikutnya"
                icon="pi pi-chevron-right"
                iconPos="right"
                severity="secondary"
                outlined
                size="small"
                :disabled="pagination.currentPage >= pagination.lastPage || isLoading"
                @click="fetchUsers(pagination.currentPage + 1)"
              />
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- TAB 3: ROLES & PERMISSIONS MATRIX -->
    <div v-else-if="activeTab === 'roles'" class="space-y-4">
      <Card>
        <template #content>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
                Daftar Peran &amp; Matriks Hak Akses
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Buat peran baru atau sesuaikan izin halaman dan modul yang boleh diakses oleh staf CMS.
              </p>
            </div>
            <Button
              label="Tambah Peran Baru"
              icon="pi pi-plus"
              size="small"
              @click="openAddRole"
            />
          </div>
        </template>
      </Card>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card v-for="r in roles" :key="r.name" class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-4">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <Tag :value="r.name" :severity="getRoleMeta(r.name).severity" class="!font-mono !text-[11px]" />
                  <span class="text-xs text-slate-500 font-medium tabular-nums dark:text-slate-400">
                    {{ r.users_count || 0 }} Pengguna
                  </span>
                </div>

                <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
                  {{ r.label }}
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {{ r.description || 'Tidak ada deskripsi khusus.' }}
                </p>
              </div>

              <div class="pt-3 border-t border-slate-100 dark:border-slate-800">
                <span class="text-[10px] uppercase font-medium text-slate-400 tracking-wider block mb-2">
                  Hak Akses Terdaftar ({{ r.permissions?.length || 0 }} Izin)
                </span>
                <div class="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                  <Tag
                    v-for="p in r.permissions?.slice(0, 8)"
                    :key="p.name"
                    :value="p.name"
                    severity="secondary"
                    class="!text-[10px]"
                  />
                  <span v-if="(r.permissions?.length || 0) > 8" class="text-[10px] text-slate-400 self-center">
                    +{{ (r.permissions?.length || 0) - 8 }} lainnya
                  </span>
                </div>
              </div>

              <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span class="text-[11px] text-slate-400">
                  {{ r.users_count || 0 }} Pengguna Aktif
                </span>
                <div class="flex items-center gap-1">
                  <Button
                    label="Atur Hak Akses"
                    icon="pi pi-pencil"
                    severity="secondary"
                    outlined
                    size="small"
                    @click="openEditRole(r)"
                  />
                  <Button
                    v-if="!['super_admin', 'admin', 'member'].includes(r.name)"
                    icon="pi pi-trash"
                    severity="danger"
                    text
                    size="small"
                    v-tooltip.top="'Hapus peran custom'"
                    @click="openDeleteRole(r)"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>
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

    <!-- Dialog: Delete Role Confirmation -->
    <Dialog
      v-model:visible="isRoleDeleteModalOpen"
      modal
      header="Hapus Peran"
      :style="{ width: '26rem', maxWidth: '95vw' }"
    >
      <div v-if="roleToDelete" class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        Apakah Anda yakin ingin menghapus peran <span class="font-semibold text-slate-900 dark:text-white">'{{ roleToDelete.label }}'</span>?
        Peran yang sudah dihapus tidak dapat dipulihkan kembali.
      </div>
      <template #footer>
        <Button label="Batal" severity="secondary" outlined size="small" @click="isRoleDeleteModalOpen = false" />
        <Button label="Ya, Hapus Peran" severity="danger" size="small" :loading="isDeletingRole" @click="confirmDeleteRole" />
      </template>
    </Dialog>
  </div>
</template>
