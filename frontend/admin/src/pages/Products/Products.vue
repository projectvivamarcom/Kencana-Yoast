<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Plus, RefreshCw, Search, RotateCcw, ExternalLink,
  Edit2, Trash2, Package, Layers, CheckCircle2,
  ChevronLeft, ChevronRight, X, Sparkles, Filter
} from 'lucide-vue-next'
import { useProducts } from './composables/useProducts'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'
import ProductEditor from './components/ProductEditor.vue'
import { TEMPLATE_OPTIONS } from './types/product.types'

const {
  products,
  categories,
  filteredProducts,
  paginatedProducts,
  currentPage,
  perPage,
  totalPages,
  stats,
  resetFilters,
  isLoading,
  noticeMessage,
  noticeType,
  search,
  selectedCategoryId,
  selectedStatus,
  isModalOpen,
  editingProduct,
  isDeleteModalOpen,
  productToDelete,
  isSaving,
  form,
  openCreate,
  openEdit,
  closeModal,
  saveProduct,
  requestDelete,
  confirmDelete,
  cancelDelete,
  fetchAll
} = useProducts()


const route = useRoute()
const router = useRouter()

onMounted(() => {
  if (route.query.action === 'new') {
    openCreate()
    router.replace({ query: { ...route.query, action: undefined } })
  }
  window.addEventListener('kencana:open-create-product', openCreate)
})

onUnmounted(() => {
  window.removeEventListener('kencana:open-create-product', openCreate)
})

watch(() => route.query.action, (action: any) => {
  if (action === 'new') {
    openCreate()
    router.replace({ query: { ...route.query, action: undefined } })
  }
})

const isFilterActive = computed(() => !!search.value || selectedCategoryId.value !== null || !!selectedStatus.value)

function getTemplateLabel(val?: string): string {
  if (!val) return '—'
  return TEMPLATE_OPTIONS.find(o => o.value === val)?.label ?? val
}

const STATUS_BADGE: Record<string, { label: string; dot: string; cls: string }> = {
  active: {
    label: 'Aktif',
    dot: 'bg-emerald-500',
    cls: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60'
  },
  coming_soon: {
    label: 'Coming Soon',
    dot: 'bg-amber-500',
    cls: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60'
  },
  discontinued: {
    label: 'Discontinued',
    dot: 'bg-slate-400',
    cls: 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
  }
}
</script>

<template>
  <div>
    <!-- Global Notice Message -->
    <AdminNotice
      :message="noticeMessage"
      :type="noticeType ?? 'success'"
      class="mb-4"
      @dismiss="noticeMessage = null"
    />

    <!-- Full-page Product Page Editor View -->
    <ProductEditor
      v-if="isModalOpen"
      :product="editingProduct"
      :form="form"
      :categories="categories"
      :is-saving="isSaving"
      @update:form="form = $event"
      @save="saveProduct"
      @back="closeModal"
    />

    <!-- Catalog Table & Metrics View -->
    <div v-else class="space-y-6">
      <!-- Top Page Header -->
      <PageHeader
        title="Katalog & Halaman Produk"
        subtitle="Kelola tampilan landing page, spesifikasi teknis, varian warna, dan brosur seluruh produk Kencana"
        :total-count="stats.total"
        total-label="Produk Terdaftar"
      >
        <template #actions>
          <button
            @click="fetchAll"
            class="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            :disabled="isLoading"
            title="Segarkan data dari server"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
            <span>Refresh</span>
          </button>

          <button
            @click="openCreate"
            class="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus class="w-4 h-4" />
            <span>Tambah Produk Baru</span>
          </button>
        </template>
      </PageHeader>

    <!-- KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total Produk -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Package class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Produk</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ stats.total }} <span class="text-xs font-normal text-slate-400">Item</span></div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Tersimpan di database</div>
        </div>
      </div>

      <!-- Produk Aktif -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status Terpublikasi</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ stats.active }} <span class="text-xs font-normal text-emerald-600 font-semibold">Aktif</span></div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Tampil di halaman website</div>
        </div>
      </div>

      <!-- Kategori Produk -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <Layers class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Kategori Produk</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ stats.cats }} <span class="text-xs font-normal text-slate-400">Kategori</span></div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Template layout terpasang</div>
        </div>
      </div>

      <!-- Template Layouts -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Sparkles class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Template Tersedia</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">5 <span class="text-xs font-normal text-slate-400">Format</span></div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Modular &amp; responsif</div>
        </div>
      </div>
    </div>

    <!-- Filters & Search Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-96">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari produk berdasarkan nama, tagline, spesifikasi..."
            class="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-blue-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
          />
          <button
            v-if="search"
            @click="search = ''"
            class="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 ml-auto">
          <span class="font-semibold text-slate-800 dark:text-slate-200">{{ filteredProducts.length }}</span> produk ditemukan
        </div>
      </div>

      <!-- Category & Status Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
        <div class="flex items-center gap-1.5 text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">
          <Filter class="w-3.5 h-3.5" />
          <span>Filter:</span>
        </div>

        <!-- Category Dropdown -->
        <select
          v-model="selectedCategoryId"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-blue-500"
        >
          <option :value="null">Semua Kategori ({{ products.length }})</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ cat.name }} ({{ cat.products_count ?? 0 }})
          </option>
        </select>

        <!-- Status Dropdown -->
        <select
          v-model="selectedStatus"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-blue-500"
        >
          <option value="">Semua Status</option>
          <option value="active">Aktif ({{ stats.active }})</option>
          <option value="coming_soon">Coming Soon</option>
          <option value="discontinued">Discontinued</option>
        </select>

        <!-- Reset Button -->
        <button
          v-if="isFilterActive"
          @click="resetFilters"
          class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold px-2 py-1 flex items-center gap-1 cursor-pointer transition-colors ml-auto sm:ml-0"
        >
          <RotateCcw class="w-3 h-3" />
          <span>Reset Filter</span>
        </button>
      </div>
    </div>

    <!-- Products Table Card -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <!-- Loading State -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-24 text-slate-400 space-y-2">
        <RefreshCw class="w-6 h-6 animate-spin text-blue-600" />
        <span class="text-xs font-medium">Memuat katalog produk...</span>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredProducts.length === 0" class="flex flex-col items-center justify-center py-20 text-center px-4">
        <div class="w-14 h-14 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 mb-3 dark:bg-slate-800">
          <Package class="w-7 h-7" />
        </div>
        <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">Tidak ada produk yang cocok</h3>
        <p class="text-xs text-slate-500 max-w-sm mt-1 mb-4 dark:text-slate-400">
          Coba ubah kata kunci pencarian atau reset filter untuk menampilkan kembali semua produk.
        </p>
        <button
          v-if="isFilterActive"
          @click="resetFilters"
          class="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
        >
          Reset Filter
        </button>
        <button
          v-else
          @click="openCreate"
          class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
        >
          Tambah Produk Pertama
        </button>
      </div>

      <!-- Modern Table -->
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50/75 dark:bg-slate-800/80 border-b border-slate-200/90 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-wider text-[11px] select-none">
              <th class="py-3 px-4 w-12 text-center">#</th>
              <th class="py-3 px-4 min-w-[280px]">Nama Produk &amp; Informasi</th>
              <th class="py-3 px-4 min-w-[160px]">Kategori</th>
              <th class="py-3 px-4 min-w-[150px]">Template Layout</th>
              <th class="py-3 px-4 text-center min-w-[110px]">Status</th>
              <th class="py-3 px-4 text-right min-w-[160px]">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
            <tr
              v-for="(product, idx) in paginatedProducts"
              :key="product.id"
              class="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors group"
            >
              <!-- Index Number -->
              <td class="py-3.5 px-4 text-center text-slate-400 font-mono text-[11px]">
                {{ (currentPage - 1) * perPage + idx + 1 }}
              </td>

              <!-- Product Info & Visual Thumbnail -->
              <td class="py-3.5 px-4">
                <div class="flex items-start space-x-3">
                  <!-- Thumbnail Avatar -->
                  <div class="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                    <img
                      v-if="product.thumbnail || product.hero_image"
                      :src="(product.thumbnail || product.hero_image)!"
                      :alt="product.name"
                      class="w-full h-full object-contain"
                      loading="lazy"
                      @error="($event.target as HTMLElement).style.display = 'none'"
                    />
                    <Package v-else class="w-5 h-5 text-slate-400" />
                  </div>

                  <!-- Name, URL, Tagline -->
                  <div class="min-w-0 flex-1">
                    <div class="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-sm">
                      {{ product.name }}
                    </div>
                    <div class="text-[11px] text-blue-600/80 dark:text-blue-400 font-mono mt-0.5 truncate max-w-md">
                      {{ product.page_url || `/produk/${product.slug}` }}
                    </div>
                    <div v-if="product.tagline" class="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {{ product.tagline }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- Category -->
              <td class="py-3.5 px-4">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs border border-slate-200/70 dark:border-slate-700">
                  <span>{{ product.category?.icon || '📁' }}</span>
                  <span>{{ product.category?.name ?? '—' }}</span>
                </span>
              </td>

              <!-- Template Layout -->
              <td class="py-3.5 px-4">
                <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-medium text-[11px] border border-blue-200/70 dark:border-blue-900/60">
                  {{ getTemplateLabel(product.category?.template_type) }}
                </span>
              </td>

              <!-- Status -->
              <td class="py-3.5 px-4 text-center">
                <span
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border"
                  :class="STATUS_BADGE[product.status]?.cls || 'bg-slate-50 text-slate-600 border-slate-200'"
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="STATUS_BADGE[product.status]?.dot || 'bg-slate-400'"
                  ></span>
                  <span>{{ STATUS_BADGE[product.status]?.label ?? product.status }}</span>
                </span>
              </td>

              <!-- Action Buttons -->
              <td class="py-3.5 px-4 text-right">
                <div class="inline-flex items-center justify-end space-x-1">
                  <!-- Preview in Frontend Link -->
                  <a
                    :href="product.page_url || `/produk/${product.slug}`"
                    target="_blank"
                    class="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold"
                    title="Buka tampilan landing page produk di tab baru"
                  >
                    <ExternalLink class="w-3.5 h-3.5" />
                    <span class="hidden xl:inline">Lihat</span>
                  </a>

                  <!-- Edit Button -->
                  <button
                    @click="openEdit(product)"
                    class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold"
                    title="Edit konten halaman produk"
                  >
                    <Edit2 class="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <!-- Delete Button -->
                  <button
                    @click="requestDelete(product)"
                    class="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    title="Hapus produk ini"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Modern Pagination Footer -->
      <div class="p-4 border-t border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
        <div>
          Menampilkan
          <span class="font-semibold text-slate-800 dark:text-slate-200">{{ (currentPage - 1) * perPage + 1 }}</span>
          hingga
          <span class="font-semibold text-slate-800 dark:text-slate-200">{{ Math.min(currentPage * perPage, filteredProducts.length) }}</span>
          dari
          <span class="font-semibold text-slate-800 dark:text-slate-200">{{ filteredProducts.length }}</span>
          produk
        </div>

        <div class="flex items-center space-x-1.5">
          <!-- Previous Button -->
          <button
            @click="currentPage--"
            :disabled="currentPage <= 1"
            class="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 font-semibold"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>Sebelumnya</span>
          </button>

          <!-- Page Numbers -->
          <div class="flex items-center space-x-1">
            <button
              v-for="p in totalPages"
              :key="p"
              @click="currentPage = p"
              class="w-7 h-7 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              :class="currentPage === p ? 'bg-blue-600 text-white shadow-xs' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'"
            >
              {{ p }}
            </button>
          </div>

          <!-- Next Button -->
          <button
            @click="currentPage++"
            :disabled="currentPage >= totalPages"
            class="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 font-semibold"
          >
            <span>Selanjutnya</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
    </div>

    <!-- Confirm Delete Modal -->
    <ConfirmDeleteModal
      :is-open="isDeleteModalOpen"
      title="Hapus Produk"
      message="Yakin ingin menghapus produk ini dari katalog? Tindakan ini tidak dapat dibatalkan."
      :item-name="productToDelete?.name"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
