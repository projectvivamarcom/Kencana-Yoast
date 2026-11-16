<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import {
  Users,
  Search,
  Download,
  Upload,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  UserCheck,
  RefreshCw,
  AlertTriangle
} from 'lucide-vue-next'
import userService, { type PicItem } from '../../services/user.service'
import eventService from '../../services/eventService'
import BulkImportPicModal from './components/BulkImportPicModal.vue'

// State
const isLoading = ref(false)
const picList = ref<PicItem[]>([])
const pagination = ref({
  currentPage: 1,
  lastPage: 1,
  perPage: 20,
  total: 0
})
const searchKeyword = ref('')
const searchTimer = ref<ReturnType<typeof setTimeout> | null>(null)

// Modals
const isImportModalOpen = ref(false)

// Delete state
const deletingId = ref<number | null>(null)

async function loadPicList(page = 1) {
  isLoading.value = true
  try {
    const res = await userService.getPicList({
      search: searchKeyword.value || undefined,
      page
    })
    picList.value = res.data
    pagination.value = {
      currentPage: res.meta.current_page,
      lastPage: res.meta.last_page,
      perPage: res.meta.per_page,
      total: res.meta.total
    }
  } catch (err) {
    console.error('Failed to load PIC list', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadPicList()
})

watch(searchKeyword, () => {
  if (searchTimer.value) clearTimeout(searchTimer.value)
  searchTimer.value = setTimeout(() => {
    loadPicList(1)
  }, 400)
})

function goToPage(page: number) {
  if (page < 1 || page > pagination.value.lastPage) return
  loadPicList(page)
}

async function handleDelete(pic: PicItem) {
  const confirmed = confirm(`Hapus PIC "${pic.name}" (${pic.email})?\n\nTindakan ini tidak dapat dibatalkan.`)
  if (!confirmed) return
  deletingId.value = pic.id
  try {
    await userService.deletePic(pic.id)
    await loadPicList(pagination.value.currentPage)
  } catch (err: any) {
    alert(err.response?.data?.message || 'Gagal menghapus PIC.')
  } finally {
    deletingId.value = null
  }
}

async function downloadTemplate() {
  let branches: Array<{ id: number; name: string; city: string }> = []
  try {
    branches = await eventService.getBranches()
  } catch (err) {
    console.error('Failed to get branches for template', err)
  }

  let csvContent = ''
  if (branches && branches.length > 0) {
    // Siapkan template lengkap 65 cabang resmi Kencana
    csvContent = 'branch_id,nama_cabang,nama_pic,email_pic,password\n'
    branches.forEach(b => {
      csvContent += `${b.id},"${b.name}",,,\n`
    })
  } else {
    // Fallback format ringkas
    csvContent = 'nama,email,password,cabang\nContoh PIC Surabaya,pic.surabaya@kencana.id,Password123!,Surabaya\nContoh PIC Bandung,pic.bandung@kencana.id,Password123!,Bandung\n'
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'template_65_cabang_pic_kencana.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function onImported() {
  loadPicList(1)
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <div class="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center">
              <UserCheck class="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 class="text-xl font-bold text-slate-800 dark:text-white">Kelola PIC Cabang</h1>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 ml-10">
            Manajemen Person In Charge (PIC) untuk setiap cabang
          </p>
        </div>

        <div class="flex items-center gap-2 flex-shrink-0">
          <button
            @click="downloadTemplate"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-all cursor-pointer"
          >
            <Download class="w-4 h-4" />
            <span class="hidden sm:inline">Download Template</span>
          </button>

          <button
            @click="isImportModalOpen = true"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Upload class="w-4 h-4" />
            <span>Import CSV</span>
          </button>
        </div>
      </div>

      <!-- Main Card -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">

        <!-- Toolbar -->
        <div class="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
          <!-- Search -->
          <div class="relative flex-1">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search class="w-4 h-4" />
            </div>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="Cari nama atau email PIC..."
              class="block w-full h-9 pl-10 pr-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-all"
            />
          </div>

          <!-- Refresh + Count -->
          <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span v-if="!isLoading" class="hidden sm:inline">{{ pagination.total }} PIC</span>
            <button
              @click="loadPicList(pagination.currentPage)"
              :disabled="isLoading"
              class="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
            </button>
          </div>
        </div>

        <!-- Table -->
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-slate-50/80 dark:bg-slate-800/60">
              <tr>
                <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nama</th>
                <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
                <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Cabang</th>
                <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">

              <!-- Loading -->
              <tr v-if="isLoading">
                <td colspan="4" class="py-16 text-center">
                  <Loader2 class="w-7 h-7 animate-spin text-blue-500 mx-auto mb-2" />
                  <p class="text-xs text-slate-400">Memuat data PIC...</p>
                </td>
              </tr>

              <!-- Empty State -->
              <tr v-else-if="picList.length === 0">
                <td colspan="4" class="py-16 text-center">
                  <div class="flex flex-col items-center gap-3">
                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <Users class="w-7 h-7 text-slate-300 dark:text-slate-600" />
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">Belum ada PIC</p>
                      <p class="text-xs text-slate-400 mt-1">
                        {{ searchKeyword ? 'Tidak ditemukan PIC dengan kata kunci tersebut.' : 'Mulai dengan mengimport PIC dari file CSV.' }}
                      </p>
                    </div>
                    <button
                      v-if="!searchKeyword"
                      @click="isImportModalOpen = true"
                      class="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Upload class="w-3.5 h-3.5" />
                      Import CSV
                    </button>
                  </div>
                </td>
              </tr>

              <!-- Data Rows -->
              <tr
                v-else
                v-for="pic in picList"
                :key="pic.id"
                class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
              >
                <!-- Nama -->
                <td class="px-5 py-3.5">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center shrink-0">
                      <span class="text-xs font-bold text-blue-600 dark:text-blue-400">
                        {{ (pic.name || '?').charAt(0).toUpperCase() }}
                      </span>
                    </div>
                    <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">{{ pic.name }}</span>
                  </div>
                </td>

                <!-- Email -->
                <td class="px-5 py-3.5">
                  <span class="text-xs text-slate-500 dark:text-slate-400">{{ pic.email }}</span>
                </td>

                <!-- Cabang -->
                <td class="px-5 py-3.5">
                  <span
                    v-if="pic.branch?.name"
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800/50"
                  >
                    {{ pic.branch.name }}
                  </span>
                  <span v-else class="text-xs text-slate-400">—</span>
                </td>

                <!-- Aksi -->
                <td class="px-5 py-3.5">
                  <button
                    @click="handleDelete(pic)"
                    :disabled="deletingId === pic.id"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent hover:border-red-200 dark:hover:border-red-800/50 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Loader2 v-if="deletingId === pic.id" class="w-3.5 h-3.5 animate-spin" />
                    <Trash2 v-else class="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div
          v-if="!isLoading && pagination.lastPage > 1"
          class="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between"
        >
          <p class="text-xs text-slate-500 dark:text-slate-400">
            Halaman {{ pagination.currentPage }} dari {{ pagination.lastPage }}
            <span class="hidden sm:inline">&nbsp;·&nbsp;Total {{ pagination.total }} PIC</span>
          </p>
          <div class="flex items-center gap-1.5">
            <button
              @click="goToPage(pagination.currentPage - 1)"
              :disabled="pagination.currentPage <= 1"
              class="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>
            <button
              @click="goToPage(pagination.currentPage + 1)"
              :disabled="pagination.currentPage >= pagination.lastPage"
              class="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

    </div>
  </div>

  <!-- Bulk Import Modal -->
  <BulkImportPicModal
    :is-open="isImportModalOpen"
    @close="isImportModalOpen = false"
    @imported="onImported"
  />
</template>
