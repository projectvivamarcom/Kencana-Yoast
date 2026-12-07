<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import {
  FolderTree,
  Share2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Plus,
  Key,
  Layers,
  Sparkles,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  ShieldCheck,
  X,
  Power,
  Activity,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Users,
  UserPlus,
  Phone,
  Mail
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import PageHeader from '../../components/common/PageHeader.vue'

const loading = ref(true)
const pillars = ref<any[]>([])
const accounts = ref<any[]>([])

// ==========================================
// SEARCH & FILTER: ACCOUNTS
// ==========================================
const accountSearch = ref('')
const accountPlatformFilter = ref('all')

const filteredAccounts = computed(() => {
  return accounts.value.filter(acc => {
    if (accountPlatformFilter.value !== 'all' && acc.platform !== accountPlatformFilter.value) {
      return false
    }
    if (accountSearch.value) {
      const q = accountSearch.value.toLowerCase()
      const nameMatch = acc.account_name?.toLowerCase().includes(q)
      const handleMatch = acc.account_handle?.toLowerCase().includes(q)
      if (!nameMatch && !handleMatch) return false
    }
    return true
  })
})

// ==========================================
// SEARCH, FILTER & PAGINATION: CONTENT PILLARS
// ==========================================
const pillarSearch = ref('')
const pillarAccountFilter = ref<string>('all')
const pillarStatusFilter = ref('all')
const pillarCurrentPage = ref(1)
const pillarPerPage = ref(8)

const filteredPillars = computed(() => {
  return pillars.value.filter(pil => {
    if (pillarAccountFilter.value !== 'all') {
      if (pillarAccountFilter.value === 'global') {
        if (pil.account_id != null) return false
      } else if (Number(pil.account_id) !== Number(pillarAccountFilter.value)) {
        return false
      }
    }
    if (pillarStatusFilter.value !== 'all') {
      const wantActive = pillarStatusFilter.value === 'active'
      if (pil.is_active !== wantActive) return false
    }
    if (pillarSearch.value) {
      const q = pillarSearch.value.toLowerCase()
      const nameMatch = pil.name?.toLowerCase().includes(q)
      const codeMatch = pil.code?.toLowerCase().includes(q)
      const descMatch = pil.description?.toLowerCase().includes(q)
      const accMatch = pil.account?.account_handle?.toLowerCase().includes(q) || pil.account?.account_name?.toLowerCase().includes(q)
      if (!nameMatch && !codeMatch && !descMatch && !accMatch) return false
    }
    return true
  })
})

const totalPillarPages = computed(() => {
  return Math.ceil(filteredPillars.value.length / pillarPerPage.value) || 1
})

const paginatedPillars = computed(() => {
  const start = (pillarCurrentPage.value - 1) * pillarPerPage.value
  return filteredPillars.value.slice(start, start + pillarPerPage.value)
})

watch([pillarSearch, pillarAccountFilter, pillarStatusFilter], () => {
  pillarCurrentPage.value = 1
})

// Modal State: Account
const showAccountModal = ref(false)
const isEditing = ref(false)
const savingAccount = ref(false)
const showToken = ref(false)
const testingAccountId = ref<number | null>(null)

const accountForm = ref({
  id: null as number | null,
  platform: 'instagram',
  account_name: '',
  account_handle: '',
  external_id: '',
  access_token: '',
  is_active: true,
})

// Modal State: Content Pillar CRUD
const showPillarModal = ref(false)
const isEditingPillar = ref(false)
const savingPillar = ref(false)
const pillarForm = reactive({
  id: null as number | null,
  account_id: null as number | null,
  name: '',
  code: '',
  description: '',
  target_quota: 10,
  color: '#E30613',
  is_active: true
})

// Feedback Toast
const toast = ref({
  show: false,
  message: '',
  type: 'success' as 'success' | 'error',
})

function showToast(message: string, type: 'success' | 'error' = 'success') {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 4500)
}

async function loadData() {
  loading.value = true
  try {
    const [pRes, aRes, teamRes] = await Promise.all([
      socmedApi.getPillars(),
      socmedApi.getAccounts(),
      socmedApi.getProductionTeam().catch(() => [])
    ])
    pillars.value = pRes || []
    accounts.value = aRes || []
    productionTeam.value = teamRes || []
  } catch (e: any) {
    console.error('Failed to load master data:', e)
    showToast('Gagal memuat master data.', 'error')
  } finally {
    loading.value = false
  }
}

// ==========================================
// ACCOUNT METHODS
// ==========================================
function openCreateModal() {
  isEditing.value = false
  showToken.value = false
  accountForm.value = {
    id: null,
    platform: 'instagram',
    account_name: '',
    account_handle: '',
    external_id: '',
    access_token: '',
    is_active: true,
  }
  showAccountModal.value = true
}

function openEditModal(acc: any) {
  isEditing.value = true
  showToken.value = false
  accountForm.value = {
    id: acc.id,
    platform: acc.platform,
    account_name: acc.account_name,
    account_handle: acc.account_handle,
    external_id: acc.external_id || '',
    access_token: acc.access_token || '',
    is_active: acc.is_active,
  }
  showAccountModal.value = true
}

async function saveAccount() {
  if (!accountForm.value.account_name.trim() || !accountForm.value.account_handle.trim()) {
    showToast('Nama akun dan handle/username wajib diisi.', 'error')
    return
  }

  savingAccount.value = true
  try {
    if (isEditing.value && accountForm.value.id) {
      await socmedApi.updateAccount(accountForm.value.id, {
        platform: accountForm.value.platform,
        account_name: accountForm.value.account_name.trim(),
        account_handle: accountForm.value.account_handle.trim(),
        external_id: accountForm.value.external_id?.trim() || null,
        access_token: accountForm.value.access_token?.trim() || null,
        is_active: accountForm.value.is_active,
      })
      showToast('Akun sosial media berhasil diperbarui.')
    } else {
      await socmedApi.storeAccount({
        platform: accountForm.value.platform,
        account_name: accountForm.value.account_name.trim(),
        account_handle: accountForm.value.account_handle.trim(),
        external_id: accountForm.value.external_id?.trim() || undefined,
        access_token: accountForm.value.access_token?.trim() || undefined,
        is_active: accountForm.value.is_active,
      })
      showToast('Akun sosial media baru berhasil ditambahkan.')
    }

    showAccountModal.value = false
    await loadData()
  } catch (e: any) {
    console.error('Failed to save account:', e)
    const errMsg = e.response?.data?.message || 'Gagal menyimpan akun sosial media.'
    showToast(errMsg, 'error')
  } finally {
    savingAccount.value = false
  }
}

async function testConnection(acc: any) {
  testingAccountId.value = acc.id
  try {
    const res = await socmedApi.testAccountConnection(acc.id)
    if (res.connected) {
      showToast(`${acc.account_name}: ${res.message}`, 'success')
    } else {
      showToast(`${acc.account_name}: ${res.message}`, 'error')
    }
  } catch (err: any) {
    showToast(err.response?.data?.message || 'Gagal menguji koneksi API platform.', 'error')
  } finally {
    testingAccountId.value = null
  }
}

async function toggleActive(acc: any) {
  try {
    await socmedApi.updateAccount(acc.id, {
      is_active: !acc.is_active,
    })
    showToast(`Status akun ${acc.account_name} berhasil diubah.`)
    await loadData()
  } catch (e) {
    showToast('Gagal mengubah status akun.', 'error')
  }
}

async function deleteAccount(acc: any) {
  const confirmMsg = acc.posts_count > 0
    ? `Akun ${acc.account_name} memiliki ${acc.posts_count} riwayat postingan pelacakan. Akun akan dinonaktifkan (arsip). Lanjutkan?`
    : `Apakah Anda yakin ingin menghapus akun ${acc.account_name} (${acc.account_handle})?`

  if (!confirm(confirmMsg)) return

  try {
    const res = await socmedApi.deleteAccount(acc.id)
    showToast(res.message || 'Akun berhasil dihapus.')
    await loadData()
  } catch (e: any) {
    const msg = e.response?.data?.message || 'Gagal menghapus akun.'
    showToast(msg, 'error')
  }
}

// ==========================================
// PILLAR METHODS (CRUD)
// ==========================================
function openCreatePillar() {
  isEditingPillar.value = false
  pillarForm.id = null
  if (pillarAccountFilter.value !== 'all' && pillarAccountFilter.value !== 'global') {
    pillarForm.account_id = Number(pillarAccountFilter.value)
  } else {
    pillarForm.account_id = accounts.value[0]?.id ?? null
  }
  pillarForm.name = ''
  pillarForm.code = ''
  pillarForm.description = ''
  pillarForm.target_quota = 10
  pillarForm.color = '#E30613'
  pillarForm.is_active = true
  showPillarModal.value = true
}

function openEditPillar(pil: any) {
  isEditingPillar.value = true
  pillarForm.id = pil.id
  pillarForm.account_id = pil.account_id ?? null
  pillarForm.name = pil.name
  pillarForm.code = pil.code
  pillarForm.description = pil.description || ''
  pillarForm.target_quota = pil.target_quota || 10
  pillarForm.color = pil.color || '#E30613'
  pillarForm.is_active = pil.is_active
  showPillarModal.value = true
}

async function savePillar() {
  if (!pillarForm.name.trim() || !pillarForm.code.trim()) {
    showToast('Nama dan Kode Pillar wajib diisi.', 'error')
    return
  }
  savingPillar.value = true
  try {
    const payload = {
      account_id: pillarForm.account_id ? Number(pillarForm.account_id) : null,
      name: pillarForm.name.trim(),
      code: pillarForm.code.trim().toUpperCase(),
      description: pillarForm.description.trim(),
      target_quota: Number(pillarForm.target_quota),
      color: pillarForm.color,
      is_active: pillarForm.is_active
    }
    if (isEditingPillar.value && pillarForm.id) {
      await socmedApi.updatePillar(pillarForm.id, payload)
      showToast('Content Pillar berhasil diperbarui.')
    } else {
      await socmedApi.storePillar(payload)
      showToast('Content Pillar baru berhasil ditambahkan.')
    }
    showPillarModal.value = false
    await loadData()
  } catch (err: any) {
    showToast(err.response?.data?.message || 'Gagal menyimpan Content Pillar.', 'error')
  } finally {
    savingPillar.value = false
  }
}

async function deletePillar(pil: any) {
  if (!confirm(`Hapus atau arsipkan Content Pillar "${pil.name}"?`)) return
  try {
    const res = await socmedApi.deletePillar(pil.id)
    showToast(res.message || 'Pillar berhasil dihapus.')
    await loadData()
  } catch (err: any) {
    showToast(err.response?.data?.message || 'Gagal menghapus Pillar.', 'error')
  }
}

function getPlatformBadgeClass(platform: string) {
  switch (platform.toLowerCase()) {
    case 'instagram':
      return 'bg-pink-50 text-pink-700 border border-pink-200 dark:bg-pink-950/40 dark:text-pink-300 dark:border-pink-800'
    case 'tiktok':
      return 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
    case 'youtube':
      return 'bg-red-500/10 text-red-600 border border-red-200 dark:border-red-900/30'
    case 'facebook':
      return 'bg-blue-500/10 text-blue-600 border border-blue-200 dark:border-blue-900/30'
    case 'linkedin':
      return 'bg-sky-500/10 text-sky-600 border border-sky-200 dark:border-sky-900/30'
    default:
      return 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
  }
}

// ==========================================
// PRODUCTION TEAM (PIC) STATE & METHODS
// ==========================================
const productionTeam = ref<any[]>([])
const teamSearch = ref('')
const showTeamModal = ref(false)
const savingTeam = ref(false)
const teamForm = reactive({
  name: '',
  username: '',
  email: '',
  phone: '',
  password: 'password123',
})

const filteredTeam = computed(() => {
  if (!teamSearch.value) return productionTeam.value
  const q = teamSearch.value.toLowerCase()
  return productionTeam.value.filter(m => {
    return (
      m.name?.toLowerCase().includes(q) ||
      m.username?.toLowerCase().includes(q) ||
      m.email?.toLowerCase().includes(q) ||
      m.phone?.toLowerCase().includes(q)
    )
  })
})

function openCreateTeamModal() {
  teamForm.name = ''
  teamForm.username = ''
  teamForm.email = ''
  teamForm.phone = ''
  teamForm.password = 'password123'
  showTeamModal.value = true
}

async function handleSaveTeam() {
  if (!teamForm.name.trim()) {
    showToast('Nama anggota tim produksi wajib diisi.', 'error')
    return
  }
  savingTeam.value = true
  try {
    const res = await socmedApi.createProductionTeam({
      name: teamForm.name.trim(),
      username: teamForm.username?.trim() || undefined,
      email: teamForm.email?.trim() || undefined,
      phone: teamForm.phone?.trim() || undefined,
      password: teamForm.password || 'password123',
    })
    showToast(res.message || `Anggota '${teamForm.name}' berhasil ditambahkan ke tim produksi.`, 'success')
    showTeamModal.value = false
    const updated = await socmedApi.getProductionTeam().catch(() => [])
    productionTeam.value = updated || []
  } catch (err: any) {
    const msg = err.response?.data?.message || 'Gagal menambahkan anggota tim produksi.'
    showToast(msg, 'error')
  } finally {
    savingTeam.value = false
  }
}

async function handleDeleteTeam(member: any) {
  if (!confirm(`Hapus '${member.name}' dari Tim Produksi? Semua tugas yang ditugaskan ke PIC ini akan dikosongkan.`)) return
  try {
    const res = await socmedApi.deleteProductionTeam(member.id)
    showToast(res.message || 'Anggota PIC berhasil dihapus dari tim produksi.', 'success')
    const updated = await socmedApi.getProductionTeam().catch(() => [])
    productionTeam.value = updated || []
  } catch (err: any) {
    const msg = err.response?.data?.message || 'Gagal menghapus anggota tim produksi.'
    showToast(msg, 'error')
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Toast Notification -->
    <transition
      enter-active-class="transform ease-out duration-300 transition"
      enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
      leave-active-class="transition ease-in duration-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="toast.show"
        class="fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-4 py-3 rounded-lg shadow-lg border text-xs font-semibold"
        :class="toast.type === 'success' ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-rose-500 text-white border-rose-600'"
      >
        <CheckCircle2 v-if="toast.type === 'success'" class="w-4 h-4 shrink-0" />
        <AlertTriangle v-else class="w-4 h-4 shrink-0" />
        <span>{{ toast.message }}</span>
      </div>
    </transition>

    <!-- Top Page Header -->
    <PageHeader
      title="Master Data Sosmed"
      subtitle="Konfigurasi Content Pillar (kuota bulanan) dan integrasi akun platform resmi PT Kencana Maju Bersama"
      :totalCount="accounts.length"
      totalLabel="Akun Resmi"
    >
      <template #actions>
        <button
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Akun</span>
        </button>

        <button
          @click="openCreateTeamModal"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-semibold shadow-xs transition cursor-pointer dark:hover:bg-slate-800"
        >
          <UserPlus class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Tambah PIC</span>
        </button>
      </template>

      <template #right>
        <button
          @click="loadData"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer dark:hover:bg-slate-800"
          title="Segarkan Data"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Section 1: Akun Platform Terhubung -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2
          class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2"
          title="Akun resmi yang terhubung dengan API adapter untuk pelacakan metrik insight otomatis 7 hari"
        >
          <Share2 class="w-4 h-4 text-rose-600" />
          <span>Akun Platform Resmi</span>
        </h2>

        <button
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Akun</span>
        </button>
      </div>

      <!-- Filter Bar Akun -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs pt-1">
        <div class="relative flex-1 w-full sm:max-w-xs">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="accountSearch"
            type="text"
            placeholder="Cari akun..."
            class="w-full bg-slate-50 dark:bg-slate-800/80 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden text-xs text-slate-800 dark:text-slate-100"
          />
        </div>

        <select
          v-model="accountPlatformFilter"
          class="w-full sm:w-auto bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
        >
          <option value="all">Semua Platform</option>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
          <option value="youtube">YouTube</option>
          <option value="facebook">Facebook</option>
        </select>
      </div>

      <!-- Grid Akun -->
      <div v-if="filteredAccounts.length === 0" class="p-8 text-center text-xs text-slate-400 bg-slate-50/50 dark:bg-slate-800/30 rounded-lg border border-slate-100 dark:border-slate-800">
        Tidak ada akun platform yang sesuai dengan pencarian.
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          v-for="acc in filteredAccounts"
          :key="acc.id"
          class="p-4 rounded-lg border transition flex flex-col justify-between"
          :class="acc.is_active
            ? 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
            : 'border-slate-200/50 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/30 opacity-70'"
        >
          <div class="space-y-3">
            <!-- Platform & Status Badges -->
            <div class="flex items-center justify-between gap-2">
              <span
                class="text-xs font-semibold uppercase px-2.5 py-0.5 rounded-md"
                :class="getPlatformBadgeClass(acc.platform)"
              >
                {{ acc.platform }}
              </span>

              <div class="flex items-center space-x-1">
                <span
                  v-if="acc.is_active"
                  class="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 flex items-center space-x-1"
                >
                  <CheckCircle2 class="w-3 h-3" />
                  <span>Aktif</span>
                </span>
                <span
                  v-else
                  class="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                >
                  Nonaktif
                </span>
              </div>
            </div>

            <!-- Account Details -->
            <div>
              <h3 class="font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">
                {{ acc.account_name }}
              </h3>
              <p class="text-xs text-rose-600 dark:text-rose-400 font-semibold">
                {{ acc.account_handle }}
              </p>
            </div>

            <!-- API / Adapter Connection Info -->
            <div class="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700/60 space-y-1.5">
              <div class="flex items-center justify-between">
                <span>ID Eksternal</span>
                <span class="font-mono text-slate-700 dark:text-slate-300 text-xs font-medium truncate max-w-[150px]">
                  {{ acc.external_id || 'Default' }}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span>Pelacakan</span>
                <span
                  v-if="acc.has_token"
                  class="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1"
                  title="Token API resmi terpasang"
                >
                  <ShieldCheck class="w-3.5 h-3.5" />
                  <span>Live API</span>
                </span>
                <span
                  v-else
                  class="text-blue-600 dark:text-blue-400 font-semibold flex items-center space-x-1"
                  title="Menggunakan continuous growth adapter"
                >
                  <Sparkles class="w-3.5 h-3.5" />
                  <span>Smart Adapter</span>
                </span>
              </div>

              <div v-if="acc.has_token && acc.masked_token" class="flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Token</span>
                <span>{{ acc.masked_token }}</span>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-1">
            <button
              @click="toggleActive(acc)"
              class="text-xs font-medium flex items-center space-x-1 transition cursor-pointer"
              :class="acc.is_active ? 'text-slate-400 hover:text-amber-600' : 'text-emerald-600 hover:text-emerald-700'"
              :title="acc.is_active ? 'Nonaktifkan akun' : 'Aktifkan akun'"
            >
              <Power class="w-3.5 h-3.5" />
              <span>{{ acc.is_active ? 'Nonaktifkan' : 'Aktifkan' }}</span>
            </button>

            <div class="flex items-center space-x-1">
              <button
                @click="testConnection(acc)"
                :disabled="testingAccountId === acc.id"
                class="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition cursor-pointer"
                title="Test Validasi Koneksi Token API"
              >
                <Activity class="w-3.5 h-3.5" :class="{ 'animate-spin text-blue-600': testingAccountId === acc.id }" />
              </button>

              <button
                @click="openEditModal(acc)"
                class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                title="Edit Akun & Token API"
              >
                <Edit3 class="w-3.5 h-3.5" />
              </button>

              <button
                @click="deleteAccount(acc)"
                class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                title="Hapus Akun"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Section 2: Master Content Pillars & Kuota (Dengan CRUD Penuh) -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2
          class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2"
          title="Kelola alokasi kuota bulanan dan kategori pilar pemasaran konten Kencana"
        >
          <Layers class="w-4 h-4 text-blue-600" />
          <span>Content Pillar &amp; Kuota</span>
        </h2>

        <button
          @click="openCreatePillar"
          class="flex items-center space-x-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 py-2 px-3.5 rounded-lg font-semibold text-xs transition cursor-pointer dark:hover:bg-blue-950/60"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Pillar</span>
        </button>
      </div>

      <!-- Filter Bar Content Pillars -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs pt-1">
        <div class="relative flex-1 w-full sm:max-w-xs">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="pillarSearch"
            type="text"
            placeholder="Cari pillar atau akun..."
            class="w-full bg-slate-50 dark:bg-slate-800/80 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden text-xs text-slate-800 dark:text-slate-100"
          />
        </div>

        <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            v-model="pillarAccountFilter"
            class="flex-1 sm:flex-initial bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
          >
            <option value="all">Semua Akun</option>
            <option v-for="acc in accounts" :key="acc.id" :value="String(acc.id)">
              {{ acc.account_handle }} ({{ acc.platform }})
            </option>
            <option value="global">Umum / Global</option>
          </select>

          <select
            v-model="pillarStatusFilter"
            class="flex-1 sm:flex-initial bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
          >
            <option value="all">Semua ({{ pillars.length }})</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700 dark:text-slate-400">
            <tr>
              <th class="p-3">Akun</th>
              <th class="p-3">Pillar</th>
              <th class="p-3">Kode</th>
              <th class="p-3">Deskripsi</th>
              <th class="p-3 text-center">Kuota/Bln</th>
              <th class="p-3 text-center">Warna</th>
              <th class="p-3 text-center">Status</th>
              <th class="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-if="filteredPillars.length === 0">
              <td colspan="8" class="p-6 text-center text-xs text-slate-400">
                Tidak ada content pillar yang sesuai.
              </td>
            </tr>
            <tr v-for="pil in paginatedPillars" :key="pil.id" class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
              <td class="p-3 whitespace-nowrap">
                <span
                  v-if="pil.account"
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  :class="getPlatformBadgeClass(pil.account.platform)"
                >
                  {{ pil.account.account_handle }}
                </span>
                <span v-else class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  Umum (Global)
                </span>
              </td>
              <td class="p-3 font-semibold" :style="{ color: pil.color }">{{ pil.name }}</td>
              <td class="p-3 font-mono text-xs uppercase">{{ pil.code }}</td>
              <td class="p-3 text-slate-500 dark:text-slate-400 max-w-sm">{{ pil.description || '-' }}</td>
              <td class="p-3 text-center font-semibold text-sm text-slate-900 dark:text-white">
                {{ pil.target_quota }} konten
              </td>
              <td class="p-3 text-center">
                <span class="inline-block w-4 h-4 rounded-full border border-slate-200 shadow-2xs dark:border-slate-700/80" :style="{ backgroundColor: pil.color }"></span>
              </td>
              <td class="p-3 text-center">
                <span
                  class="text-xs font-semibold px-2 py-0.5 rounded-full"
                  :class="pil.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400' : 'bg-slate-200 text-slate-600'"
                >
                  {{ pil.is_active ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td class="p-3 text-right space-x-1 whitespace-nowrap">
                <button
                  @click="openEditPillar(pil)"
                  class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                  title="Edit Target Kuota & Pillar"
                >
                  <Edit3 class="w-3.5 h-3.5" />
                </button>
                <button
                  @click="deletePillar(pil)"
                  class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  title="Hapus / Arsipkan Pillar"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar Content Pillars -->
      <div
        v-if="filteredPillars.length > 0"
        class="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500"
      >
        <div>
          <span class="font-semibold text-slate-700 dark:text-slate-300">{{ (pillarCurrentPage - 1) * pillarPerPage + 1 }}</span>–<span class="font-semibold text-slate-700 dark:text-slate-300">{{ Math.min(pillarCurrentPage * pillarPerPage, filteredPillars.length) }}</span>
          dari
          <span class="font-semibold text-slate-700 dark:text-slate-300">{{ filteredPillars.length }}</span>
        </div>

        <div class="flex items-center space-x-2">
          <button
            :disabled="pillarCurrentPage === 1"
            @click="pillarCurrentPage = 1"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Pertama"
          >
            <ChevronsLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="pillarCurrentPage === 1"
            @click="pillarCurrentPage--"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Sebelumnya"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>

          <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            {{ pillarCurrentPage }} / {{ totalPillarPages }}
          </span>

          <button
            :disabled="pillarCurrentPage >= totalPillarPages"
            @click="pillarCurrentPage++"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Selanjutnya"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
          <button
            :disabled="pillarCurrentPage >= totalPillarPages"
            @click="pillarCurrentPage = totalPillarPages"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Terakhir"
          >
            <ChevronsRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Section 3: Tim Produksi & PIC Sosial Media -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2
          class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2"
          title="Daftar tim kreatif internal untuk penugasan request konten"
        >
          <Users class="w-4 h-4 text-rose-600" />
          <span>Tim Produksi &amp; PIC</span>
        </h2>

        <button
          @click="openCreateTeamModal"
          class="inline-flex items-center space-x-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 cursor-pointer"
        >
          <UserPlus class="w-3.5 h-3.5" />
          <span>Tambah PIC</span>
        </button>
      </div>

      <!-- Search Tim Produksi -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs pt-1">
        <div class="relative flex-1 w-full sm:max-w-xs">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="teamSearch"
            type="text"
            placeholder="Cari nama, email, HP..."
            class="w-full bg-slate-50 dark:bg-slate-800/80 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden text-xs text-slate-800 dark:text-slate-100"
          />
        </div>
        <div class="text-xs text-slate-500 dark:text-slate-400">
          <span class="font-semibold text-slate-800 dark:text-slate-200">{{ filteredTeam.length }}</span> anggota
        </div>
      </div>

      <!-- Tabel Tim Produksi (Compact & Space-Saving) -->
      <div v-if="filteredTeam.length === 0" class="p-8 text-center text-xs text-slate-400 bg-slate-50/50 dark:bg-slate-800/30 rounded-lg border border-slate-100 dark:border-slate-800">
        Belum ada anggota tim produksi.
      </div>

      <div v-else class="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-lg">
        <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700 dark:text-slate-400">
            <tr>
              <th class="p-3">PIC</th>
              <th class="p-3">Username</th>
              <th class="p-3">Kontak</th>
              <th class="p-3 text-center">Tugas Aktif</th>
              <th class="p-3 text-center">Status</th>
              <th class="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="member in filteredTeam"
              :key="member.id"
              class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition"
            >
              <td class="p-3">
                <div class="flex items-center space-x-2.5">
                  <div class="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950/40 text-[#C8102E] font-semibold flex items-center justify-center text-xs uppercase border border-rose-200/60 dark:border-rose-900/40 shrink-0">
                    {{ member.name ? member.name.substring(0, 2) : 'PIC' }}
                  </div>
                  <div>
                    <span class="font-semibold text-slate-900 dark:text-white block">{{ member.name }}</span>
                    <span class="text-xs text-slate-400">#{{ member.id }}</span>
                  </div>
                </div>
              </td>

              <td class="p-3">
                <span class="font-mono text-xs text-slate-700 dark:text-slate-300 block">@{{ member.username || '-' }}</span>
                <span class="inline-block mt-0.5 text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
                  Tim Produksi
                </span>
              </td>

              <td class="p-3">
                <div class="space-y-0.5 text-xs">
                  <div v-if="member.email" class="flex items-center space-x-1 text-slate-600 dark:text-slate-400">
                    <Mail class="w-3 h-3 text-slate-400 shrink-0" />
                    <span class="truncate max-w-[180px]">{{ member.email }}</span>
                  </div>
                  <div v-if="member.phone" class="flex items-center space-x-1 text-slate-600 dark:text-slate-400">
                    <Phone class="w-3 h-3 text-emerald-500 shrink-0" />
                    <span>{{ member.phone }}</span>
                  </div>
                  <div v-if="!member.email && !member.phone" class="text-slate-400">-</div>
                </div>
              </td>

              <td class="p-3 text-center">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                  :class="member.active_tasks_count > 0 ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/30' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'"
                >
                  {{ member.active_tasks_count || 0 }} tugas aktif
                </span>
              </td>

              <td class="p-3 text-center">
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                  Aktif
                </span>
              </td>

              <td class="p-3 text-right">
                <button
                  @click="handleDeleteTeam(member)"
                  class="inline-flex items-center space-x-1 text-xs text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 font-semibold p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                  title="Hapus dari Tim Produksi"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Tambah Anggota Tim Produksi -->
    <div
      v-if="showTeamModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-2.5">
            <div class="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600">
              <UserPlus class="w-5 h-5" />
            </div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
                Tambah PIC Produksi
              </h2>
          </div>

          <button
            @click="showTeamModal = false"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="handleSaveTeam" class="space-y-3.5 text-xs">
          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Nama PIC *</label>
            <input
              v-model="teamForm.name"
              type="text"
              placeholder="Mis. Dimas Pratama (Video Editor)"
              required
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">No. WhatsApp</label>
              <input
                v-model="teamForm.phone"
                type="text"
                placeholder="08123456789"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Username</label>
              <input
                v-model="teamForm.username"
                type="text"
                placeholder="Otomatis jika kosong"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Email</label>
            <input
              v-model="teamForm.email"
              type="email"
              placeholder="Otomatis jika kosong"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div class="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              @click="showTeamModal = false"
              class="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="savingTeam"
              class="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold flex items-center space-x-1.5 shadow-xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCw v-if="savingTeam" class="w-3.5 h-3.5 animate-spin" />
              <span>{{ savingTeam ? 'Menyimpan...' : 'Simpan' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Tambah / Edit Akun Sosmed -->
    <div
      v-if="showAccountModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
        <!-- Modal Header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-2.5">
            <div class="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600">
              <Key class="w-5 h-5" />
            </div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
              {{ isEditing ? 'Edit Akun' : 'Tambah Akun' }}
            </h2>
          </div>

          <button
            @click="showAccountModal = false"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Form Body -->
        <div class="space-y-3.5 text-xs">
          <!-- Platform & Handle -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Platform *</label>
              <select
                v-model="accountForm.platform"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
                <option value="facebook">Facebook</option>
                <option value="twitter">X / Twitter</option>
                <option value="linkedin">LinkedIn</option>
              </select>
            </div>

            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Username / Handle *</label>
              <input
                v-model="accountForm.account_handle"
                type="text"
                placeholder="@kencana.id"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <!-- Account Name -->
          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Nama Akun *</label>
            <input
              v-model="accountForm.account_name"
              type="text"
              placeholder="Contoh: Kencana Indonesia Official"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <!-- External ID -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="font-semibold text-slate-700 dark:text-slate-300">ID Eksternal</label>
              <span class="text-xs text-slate-400">IG Business / Channel ID</span>
            </div>
            <input
              v-model="accountForm.external_id"
              type="text"
              placeholder="ig_1784140001 / UCkencana001"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <!-- Access Token / API Key -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="font-semibold text-slate-700 dark:text-slate-300">Access Token / API Key</label>
              <button
                type="button"
                @click="showToken = !showToken"
                class="text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center space-x-1"
              >
                <component :is="showToken ? EyeOff : Eye" class="w-3.5 h-3.5" />
                <span>{{ showToken ? 'Sembunyikan' : 'Tampilkan' }}</span>
              </button>
            </div>
            <textarea
              v-model="accountForm.access_token"
              :rows="showToken ? 3 : 2"
              placeholder="Token API Meta Graph atau YouTube..."
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
            ></textarea>
            <p class="text-xs text-slate-400 mt-1">
              Kosongkan untuk menggunakan <strong>Smart Simulation Adapter</strong>.
            </p>
          </div>

          <!-- Active Toggle -->
          <div class="pt-2">
            <label class="flex items-center space-x-2.5 cursor-pointer">
              <input
                v-model="accountForm.is_active"
                type="checkbox"
                class="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              />
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Akun aktif
              </span>
            </label>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            @click="showAccountModal = false"
            class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            @click="saveAccount"
            :disabled="savingAccount"
            class="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw v-if="savingAccount" class="w-3.5 h-3.5 animate-spin" />
            <span>{{ savingAccount ? 'Menyimpan...' : 'Simpan Akun' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL TAMBAH / EDIT CONTENT PILLAR -->
    <div
      v-if="showPillarModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 text-xs animate-in fade-in zoom-in-95">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-2">
            <div class="p-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40">
              <Layers class="w-4 h-4" />
            </div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
              {{ isEditingPillar ? 'Edit Content Pillar' : 'Tambah Content Pillar' }}
            </h2>
          </div>
          <button @click="showPillarModal = false"><X class="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-white" /></button>
        </div>

        <form @submit.prevent="savePillar" class="space-y-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Akun Sosial Media</label>
            <select v-model="pillarForm.account_id" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs focus:outline-none text-slate-800 dark:text-slate-100">
              <option :value="null">Umum / Semua Akun (Global)</option>
              <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                {{ acc.account_name }} ({{ acc.account_handle }}) — {{ acc.platform }}
              </option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Pillar *</label>
            <input v-model="pillarForm.name" type="text" placeholder="Mis. Edukasi Baja Ringan" required class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs focus:outline-none text-slate-800 dark:text-slate-100" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kode *</label>
              <input v-model="pillarForm.code" type="text" placeholder="EDU" required class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs font-mono uppercase focus:outline-none text-slate-800 dark:text-slate-100" />
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kuota/Bulan</label>
              <input v-model.number="pillarForm.target_quota" type="number" min="1" required class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs font-semibold focus:outline-none text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Warna Label</label>
            <div class="flex items-center space-x-2">
              <input v-model="pillarForm.color" type="color" class="w-10 h-9 p-0.5 border rounded-lg cursor-pointer bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
              <input v-model="pillarForm.color" type="text" class="flex-1 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border text-xs font-mono text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Deskripsi</label>
            <textarea v-model="pillarForm.description" rows="2" placeholder="Fokus konten, objektif, atau pedoman materi..." class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border text-xs focus:outline-none text-slate-800 dark:text-slate-100"></textarea>
          </div>

          <div>
            <label class="flex items-center space-x-2 cursor-pointer pt-1">
              <input v-model="pillarForm.is_active" type="checkbox" class="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 text-slate-800 dark:text-slate-100" />
              <span class="font-semibold text-slate-700 dark:text-slate-300">Pillar aktif</span>
            </label>
          </div>

          <div class="flex justify-end space-x-2 pt-3 border-t">
            <button type="button" @click="showPillarModal = false" class="px-4 py-2 border rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
            <button type="submit" :disabled="savingPillar" class="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs">
              {{ savingPillar ? 'Menyimpan...' : 'Simpan Pillar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
