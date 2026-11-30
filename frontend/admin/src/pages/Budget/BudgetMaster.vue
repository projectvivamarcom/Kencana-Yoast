<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  Layers,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Filter,
  RefreshCw,
  FolderTree,
  Briefcase,
  X
} from 'lucide-vue-next'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetCategory, BudgetProgram } from '../../types/budget'
import PageHeader from '../../components/common/PageHeader.vue'

// State
const activeTab = ref<'categories' | 'programs'>('categories')
const loading = ref(false)
const actionLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Categories / Subcategories state
const categories = ref<BudgetCategory[]>([])
const categorySearch = ref('')
const categoryFilter = ref('')
const showCategoryModal = ref(false)
const editingCategory = ref<BudgetCategory | null>(null)
const categoryForm = ref({
  category_id: 'ATL',
  category_name: 'Above The Line',
  subcategory_id: '',
  subcategory_name: '',
  status: 'Aktif' as 'Aktif' | 'Nonaktif'
})

// Programs state
const programs = ref<BudgetProgram[]>([])
const programSearch = ref('')
const programSubFilter = ref('')
const showProgramModal = ref(false)
const editingProgram = ref<BudgetProgram | null>(null)
const programForm = ref({
  program_id: '',
  name: '',
  subcategory_id: '',
  pic: '',
  status: 'Aktif' as 'Aktif' | 'Nonaktif',
  description: ''
})

// Delete modal state
const showDeleteModal = ref(false)
const itemToDelete = ref<{ type: 'category' | 'program'; id: number; name: string } | null>(null)

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [catRes, progRes] = await Promise.all([
      budgetApi.getCategories(),
      budgetApi.getPrograms()
    ])
    categories.value = catRes
    programs.value = progRes
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat master data'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

// Auto-populate Category Name when Category ID changes in Category Form
function onCategoryIdChange() {
  const map: Record<string, string> = {
    ATL: 'Above The Line',
    BTL: 'Below The Line',
    OTH: 'Others'
  }
  categoryForm.value.category_name = map[categoryForm.value.category_id] || categoryForm.value.category_id
}

// Open modal for Category
function openCategoryModal(cat?: BudgetCategory) {
  if (cat) {
    editingCategory.value = cat
    categoryForm.value = {
      category_id: cat.category_id,
      category_name: cat.category_name,
      subcategory_id: cat.subcategory_id,
      subcategory_name: cat.subcategory_name,
      status: cat.status
    }
  } else {
    editingCategory.value = null
    categoryForm.value = {
      category_id: 'ATL',
      category_name: 'Above The Line',
      subcategory_id: '',
      subcategory_name: '',
      status: 'Aktif'
    }
  }
  showCategoryModal.value = true
}

// Save Category
async function saveCategory() {
  if (!categoryForm.value.subcategory_id.trim() || !categoryForm.value.subcategory_name.trim()) {
    errorMessage.value = 'Kode Sub Divisi dan Nama Sub Divisi wajib diisi'
    return
  }
  actionLoading.value = true
  errorMessage.value = ''
  try {
    if (editingCategory.value) {
      await budgetApi.updateCategory(editingCategory.value.id, categoryForm.value)
      successMessage.value = 'Sub Divisi berhasil diperbarui'
    } else {
      await budgetApi.createCategory(categoryForm.value)
      successMessage.value = 'Sub Divisi berhasil ditambahkan'
    }
    showCategoryModal.value = false
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan data sub divisi'
  } finally {
    actionLoading.value = false
  }
}

// Open modal for Program
function openProgramModal(prog?: BudgetProgram) {
  if (prog) {
    editingProgram.value = prog
    programForm.value = {
      program_id: prog.program_id,
      name: prog.name,
      subcategory_id: prog.subcategory_id,
      pic: prog.pic || '',
      status: prog.status,
      description: prog.description || ''
    }
  } else {
    editingProgram.value = null
    const firstSub = categories.value.find(c => c.status === 'Aktif')?.subcategory_id || ''
    programForm.value = {
      program_id: '',
      name: '',
      subcategory_id: firstSub,
      pic: '',
      status: 'Aktif',
      description: ''
    }
  }
  showProgramModal.value = true
}

// Save Program
async function saveProgram() {
  if (!programForm.value.program_id.trim() || !programForm.value.name.trim() || !programForm.value.subcategory_id) {
    errorMessage.value = 'Program ID, Nama Program, dan Sub Divisi wajib diisi'
    return
  }
  actionLoading.value = true
  errorMessage.value = ''
  try {
    if (editingProgram.value) {
      await budgetApi.updateProgram(editingProgram.value.id, programForm.value)
      successMessage.value = 'Program Kerja berhasil diperbarui'
    } else {
      await budgetApi.createProgram(programForm.value)
      successMessage.value = 'Program Kerja berhasil ditambahkan'
    }
    showProgramModal.value = false
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan program kerja'
  } finally {
    actionLoading.value = false
  }
}

// Confirm Delete
function confirmDelete(type: 'category' | 'program', id: number, name: string) {
  itemToDelete.value = { type, id, name }
  showDeleteModal.value = true
}

async function executeDelete() {
  if (!itemToDelete.value) return
  actionLoading.value = true
  errorMessage.value = ''
  try {
    if (itemToDelete.value.type === 'category') {
      await budgetApi.deleteCategory(itemToDelete.value.id)
      successMessage.value = `Sub Divisi "${itemToDelete.value.name}" berhasil dihapus`
    } else {
      await budgetApi.deleteProgram(itemToDelete.value.id)
      successMessage.value = `Program "${itemToDelete.value.name}" berhasil dihapus`
    }
    showDeleteModal.value = false
    itemToDelete.value = null
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menghapus data'
  } finally {
    actionLoading.value = false
  }
}

// Filtered lists
const filteredCategories = computed(() => {
  return categories.value.filter(c => {
    const matchSearch =
      c.subcategory_name.toLowerCase().includes(categorySearch.value.toLowerCase()) ||
      c.subcategory_id.toLowerCase().includes(categorySearch.value.toLowerCase()) ||
      c.category_name.toLowerCase().includes(categorySearch.value.toLowerCase())
    const matchCat = categoryFilter.value ? c.category_id === categoryFilter.value : true
    return matchSearch && matchCat
  })
})

const filteredPrograms = computed(() => {
  return programs.value.filter(p => {
    const matchSearch =
      p.name.toLowerCase().includes(programSearch.value.toLowerCase()) ||
      p.program_id.toLowerCase().includes(programSearch.value.toLowerCase()) ||
      (p.pic && p.pic.toLowerCase().includes(programSearch.value.toLowerCase()))
    const matchSub = programSubFilter.value ? p.subcategory_id === programSubFilter.value : true
    return matchSearch && matchSub
  })
})
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Master Data Budget Marketing"
      subtitle="Kelola hierarki Divisi, Sub Divisi, dan Program Kerja marketing"
      :totalCount="programs.length"
      totalLabel="Program Kerja"
    >
      <template #right>
        <button
          @click="loadData"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data master"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Alert Messages -->
    <div v-if="successMessage" class="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
      <CheckCircle2 class="w-4 h-4 shrink-0" />
      <span>{{ successMessage }}</span>
    </div>
    <div v-if="errorMessage" class="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Tab Buttons -->
    <div class="flex gap-2 border-b border-slate-200 dark:border-slate-800">
      <button
        type="button"
        @click="activeTab = 'categories'"
        :class="[
          'flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all -mb-px',
          activeTab === 'categories'
            ? 'border-red-600 text-red-600 dark:text-red-400'
            : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
        ]"
      >
        <Layers class="w-4 h-4" />
        <span>Divisi & Sub Divisi ({{ categories.length }})</span>
      </button>
      <button
        type="button"
        @click="activeTab = 'programs'"
        :class="[
          'flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all -mb-px',
          activeTab === 'programs'
            ? 'border-red-600 text-red-600 dark:text-red-400'
            : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
        ]"
      >
        <Briefcase class="w-4 h-4" />
        <span>Program Kerja ({{ programs.length }})</span>
      </button>
    </div>

    <!-- ================= TAB 1: CATEGORIES & SUB-DIVISIONS ================= -->
    <div v-if="activeTab === 'categories'" class="space-y-4">
      <!-- Action Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div class="flex flex-wrap items-center gap-2.5 flex-1">
          <div class="relative w-full sm:w-64">
            <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="categorySearch"
              type="text"
              placeholder="Cari sub divisi..."
              class="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#C8102E] dark:placeholder-slate-500"
            />
          </div>
          <select
            v-model="categoryFilter"
            class="py-1.5 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#C8102E]"
          >
            <option value="">Semua Divisi Induk</option>
            <option value="ATL">ATL (Above The Line)</option>
            <option value="BTL">BTL (Below The Line)</option>
            <option value="OTH">OTH (Others)</option>
          </select>
        </div>
        <button
          @click="openCategoryModal()"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#C8102E] hover:bg-[#c90510] text-white transition-colors shadow-2xs cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Sub Divisi</span>
        </button>
      </div>

      <!-- Categories Table -->
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <th class="py-3 px-4">Divisi Induk</th>
                <th class="py-3 px-4">Kode Sub Divisi</th>
                <th class="py-3 px-4">Nama Sub Divisi</th>
                <th class="py-3 px-4 text-center">Jml Program</th>
                <th class="py-3 px-4 text-center">Status</th>
                <th class="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr
                v-for="cat in filteredCategories"
                :key="cat.id"
                class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700">
                      {{ cat.category_id }}
                    </span>
                    <span class="text-xs text-slate-600 dark:text-slate-400">{{ cat.category_name }}</span>
                  </div>
                </td>
                <td class="py-3 px-4 font-mono font-medium text-slate-900 dark:text-white">{{ cat.subcategory_id }}</td>
                <td class="py-3 px-4 font-medium text-slate-900 dark:text-white">{{ cat.subcategory_name }}</td>
                <td class="py-3 px-4 text-center">
                  <span class="px-2 py-0.5 text-xs rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                    {{ cat.programs_count || 0 }} program
                  </span>
                </td>
                <td class="py-3 px-4 text-center">
                  <span
                    :class="[
                      'text-xs font-semibold px-2 py-0.5 rounded-full',
                      cat.status === 'Aktif'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                    ]"
                  >
                    {{ cat.status }}
                  </span>
                </td>
                <td class="py-3 px-4 text-right">
                  <div class="inline-flex items-center gap-1">
                    <button
                      @click="openCategoryModal(cat)"
                      class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                      title="Edit Sub Divisi"
                    >
                      <Edit2 class="w-4 h-4" />
                    </button>
                    <button
                      @click="confirmDelete('category', cat.id, `${cat.subcategory_id} - ${cat.subcategory_name}`)"
                      class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Hapus Sub Divisi"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!filteredCategories.length">
                <td colspan="6" class="py-8 text-center text-slate-400 text-sm">
                  Tidak ada data sub divisi yang ditemukan.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ================= TAB 2: PROGRAMS ================= -->
    <div v-if="activeTab === 'programs'" class="space-y-4">
      <!-- Action Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div class="flex flex-wrap items-center gap-2.5 flex-1">
          <div class="relative w-full sm:w-64">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="programSearch"
              type="text"
              placeholder="Cari program kerja / PIC..."
              class="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 dark:placeholder-slate-500"
            />
          </div>
          <select
            v-model="programSubFilter"
            class="py-1.5 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">Semua Sub Divisi</option>
            <option v-for="cat in categories" :key="cat.subcategory_id" :value="cat.subcategory_id">
              {{ cat.subcategory_id }} - {{ cat.subcategory_name }}
            </option>
          </select>
        </div>
        <button
          @click="openProgramModal()"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#C8102E] hover:bg-[#c90510] text-white transition-colors shadow-2xs cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Program Kerja</span>
        </button>
      </div>

      <!-- Programs Table -->
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <th class="py-3 px-4">Program ID</th>
                <th class="py-3 px-4">Nama Program Kerja</th>
                <th class="py-3 px-4">Sub Divisi</th>
                <th class="py-3 px-4">PIC</th>
                <th class="py-3 px-4">Keterangan</th>
                <th class="py-3 px-4 text-center">Status</th>
                <th class="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr
                v-for="prog in filteredPrograms"
                :key="prog.id"
                class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td class="py-3 px-4 font-mono font-semibold text-xs text-red-600 dark:text-red-400">{{ prog.program_id }}</td>
                <td class="py-3 px-4 font-semibold text-slate-900 dark:text-white">{{ prog.name }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-1.5">
                    <span class="px-1.5 py-0.5 text-xs font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {{ prog.subcategory_id }}
                    </span>
                    <span class="text-xs text-slate-500 dark:text-slate-400">{{ prog.subcategory?.subcategory_name }}</span>
                  </div>
                </td>
                <td class="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium text-xs">{{ prog.pic || '-' }}</td>
                <td class="py-3 px-4 text-slate-500 text-xs max-w-xs truncate dark:text-slate-400">{{ prog.description || '-' }}</td>
                <td class="py-3 px-4 text-center">
                  <span
                    :class="[
                      'text-xs font-semibold px-2 py-0.5 rounded-full',
                      prog.status === 'Aktif'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                    ]"
                  >
                    {{ prog.status }}
                  </span>
                </td>
                <td class="py-3 px-4 text-right">
                  <div class="inline-flex items-center gap-1">
                    <button
                      @click="openProgramModal(prog)"
                      class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                      title="Edit Program"
                    >
                      <Edit2 class="w-4 h-4" />
                    </button>
                    <button
                      @click="confirmDelete('program', prog.id, `${prog.program_id} - ${prog.name}`)"
                      class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Hapus Program"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!filteredPrograms.length">
                <td colspan="7" class="py-8 text-center text-slate-400 text-sm">
                  Tidak ada program kerja yang ditemukan.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: CATEGORY (SUB DIVISI) ================= -->
    <div v-if="showCategoryModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ editingCategory ? 'Edit Sub Divisi' : 'Tambah Sub Divisi Baru' }}
          </h3>
          <button @click="showCategoryModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveCategory" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Divisi Induk *</label>
            <select
              v-model="categoryForm.category_id"
              @change="onCategoryIdChange"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            >
              <option value="ATL">ATL - Above The Line</option>
              <option value="BTL">BTL - Below The Line</option>
              <option value="OTH">OTH - Others</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kode Sub Divisi * (Contoh: ATL-01)</label>
            <input
              v-model="categoryForm.subcategory_id"
              type="text"
              required
              placeholder="ATL-01"
              class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 uppercase"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Sub Divisi *</label>
            <input
              v-model="categoryForm.subcategory_name"
              type="text"
              required
              placeholder="Contoh: Media Placement, Event Sponsorship"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
            <select
              v-model="categoryForm.status"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showCategoryModal = false"
              class="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="actionLoading"
              class="px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
            >
              {{ actionLoading ? 'Menyimpan...' : 'Simpan Sub Divisi' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: PROGRAM KERJA ================= -->
    <div v-if="showProgramModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ editingProgram ? 'Edit Program Kerja' : 'Tambah Program Kerja Baru' }}
          </h3>
          <button @click="showProgramModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveProgram" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Sub Divisi Induk *</label>
            <select
              v-model="programForm.subcategory_id"
              required
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            >
              <option value="" disabled>Pilih Sub Divisi</option>
              <option v-for="cat in categories" :key="cat.subcategory_id" :value="cat.subcategory_id">
                [{{ cat.category_id }}] {{ cat.subcategory_id }} - {{ cat.subcategory_name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Program ID * (Contoh: PRG-ATL-01-01)</label>
            <input
              v-model="programForm.program_id"
              type="text"
              required
              placeholder="PRG-ATL-01-01"
              class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 uppercase"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Program Kerja *</label>
            <input
              v-model="programForm.name"
              type="text"
              required
              placeholder="Contoh: Billboard Nasional, Endorsement Selebgram"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">PIC (Penanggung Jawab)</label>
              <input
                v-model="programForm.pic"
                type="text"
                placeholder="Nama PIC"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
              <select
                v-model="programForm.status"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Keterangan / Ruang Lingkup</label>
            <textarea
              v-model="programForm.description"
              rows="2"
              placeholder="Keterangan singkat tentang program..."
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            ></textarea>
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showProgramModal = false"
              class="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="actionLoading"
              class="px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
            >
              {{ actionLoading ? 'Menyimpan...' : 'Simpan Program' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: DELETE CONFIRMATION ================= -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 text-center space-y-4">
        <div class="w-10 h-10 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 rounded-lg flex items-center justify-center mx-auto">
          <Trash2 class="w-5 h-5" />
        </div>
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Hapus Data Ini?</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Data <strong>{{ itemToDelete?.name }}</strong> akan dihapus permanen jika belum memiliki transaksi anggaran.
          </p>
        </div>
        <div class="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            @click="showDeleteModal = false"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer dark:hover:bg-slate-800 dark:text-slate-300"
          >
            Batal
          </button>
          <button
            type="button"
            @click="executeDelete"
            :disabled="actionLoading"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors disabled:opacity-50 shadow-2xs cursor-pointer"
          >
            {{ actionLoading ? 'Menghapus...' : 'Ya, Hapus' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>