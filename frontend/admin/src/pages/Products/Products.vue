<script setup lang="ts">
import { Plus, RefreshCw } from 'lucide-vue-next'
import { useProducts } from './composables/useProducts'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'
import ProductModal from './components/ProductModal.vue'

const {
  products,
  categories,
  filteredProducts,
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

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  active:       { label: 'Aktif',        cls: 'bg-green-100 text-green-700' },
  coming_soon:  { label: 'Coming Soon',  cls: 'bg-yellow-100 text-yellow-700' },
  discontinued: { label: 'Discontinued', cls: 'bg-red-100 text-red-700' }
}
</script>

<template>
  <div class="space-y-4">
    <!-- Page Header -->
    <PageHeader
      title="Halaman Produk"
      :total-count="products.length"
      total-label="Produk"
    >
      <template #actions>
        <button
          @click="fetchAll"
          class="wp-btn-secondary text-xs py-1 px-2.5 flex items-center space-x-1 cursor-pointer"
          :disabled="isLoading"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
          <span>Refresh</span>
        </button>
        <button
          @click="openCreate"
          class="wp-btn-primary text-xs py-1 px-2.5 flex items-center space-x-1 cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Produk</span>
        </button>
      </template>
    </PageHeader>

    <!-- Notice -->
    <AdminNotice
      :message="noticeMessage"
      :type="noticeType ?? 'success'"
      @dismiss="noticeMessage = null"
    />

    <!-- Filters -->
    <div class="wp-card p-3 flex flex-wrap gap-3 items-center">
      <input
        v-model="search"
        type="text"
        placeholder="Cari produk..."
        class="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[200px]"
      />
      <select
        v-model="selectedCategoryId"
        class="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option :value="null">Semua Kategori</option>
        <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
      </select>
      <select
        v-model="selectedStatus"
        class="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Semua Status</option>
        <option value="active">Aktif</option>
        <option value="coming_soon">Coming Soon</option>
        <option value="discontinued">Discontinued</option>
      </select>
      <span class="text-xs text-gray-400 ml-auto">{{ filteredProducts.length }} produk ditemukan</span>
    </div>

    <!-- Products Table -->
    <div class="wp-card overflow-hidden">
      <!-- Loading -->
      <div v-if="isLoading" class="flex items-center justify-center py-16 text-gray-400">
        <RefreshCw class="w-5 h-5 animate-spin mr-2" />
        <span class="text-sm">Memuat data...</span>
      </div>

      <!-- Empty -->
      <div v-else-if="filteredProducts.length === 0" class="text-center py-16">
        <p class="text-gray-400 text-sm mb-3">Belum ada produk</p>
        <button @click="openCreate" class="wp-btn-primary text-xs py-1.5 px-3">
          <Plus class="w-3.5 h-3.5 inline mr-1" /> Tambah Produk Pertama
        </button>
      </div>

      <!-- Table -->
      <table v-else class="w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Produk</th>
            <th class="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
            <th class="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Template</th>
            <th class="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th class="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="product in filteredProducts" :key="product.id" class="hover:bg-gray-50 transition-colors">
            <td class="px-4 py-3">
              <div class="font-medium text-gray-800">{{ product.name }}</div>
              <div class="text-xs text-gray-400">{{ product.page_url || `/produk/${product.slug}` }}</div>
              <div v-if="product.tagline" class="text-xs text-gray-500 italic mt-0.5">{{ product.tagline }}</div>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ product.category?.name ?? '—' }}</td>
            <td class="px-4 py-3">
              <span class="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                {{ product.category?.template_type ?? '—' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span
                class="text-xs px-2 py-0.5 rounded font-medium"
                :class="STATUS_LABEL[product.status]?.cls"
              >
                {{ STATUS_LABEL[product.status]?.label ?? product.status }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <div class="flex items-center justify-end gap-2">
                <a
                  :href="product.page_url || `/produk/${product.slug}`"
                  target="_blank"
                  class="text-xs text-gray-500 hover:text-blue-600 underline"
                >
                  Preview
                </a>
                <button
                  @click="openEdit(product)"
                  class="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Edit
                </button>
                <button
                  @click="requestDelete(product)"
                  class="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Product Modal (Add/Edit) -->
    <ProductModal
      :is-open="isModalOpen"
      :editing-product="editingProduct"
      :form="form"
      :categories="categories"
      :is-saving="isSaving"
      @update:form="form = $event"
      @save="saveProduct"
      @close="closeModal"
    />

    <!-- Confirm Delete -->
    <ConfirmDeleteModal
      :is-open="isDeleteModalOpen"
      title="Hapus Produk"
      message="Yakin ingin menghapus produk ini? Tindakan ini tidak bisa dibatalkan."
      :item-name="productToDelete?.name"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
