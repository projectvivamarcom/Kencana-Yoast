<script setup lang="ts">
import { Plus, RefreshCw, Layers } from 'lucide-vue-next'
import { useProductCategories } from '../Products/composables/useProductCategories'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'
import ProductCategoryModal from '../Products/components/ProductCategoryModal.vue'
import { TEMPLATE_OPTIONS } from '../Products/types/product.types'

const {
  categories,
  isLoading,
  noticeMessage,
  noticeType,
  isModalOpen,
  editingCategory,
  isDeleteModalOpen,
  categoryToDelete,
  isSaving,
  form,
  openCreate,
  openEdit,
  closeModal,
  saveCategory,
  requestDelete,
  confirmDelete,
  cancelDelete,
  fetchCategories
} = useProductCategories()

function getTemplateLabel(val: string): string {
  return TEMPLATE_OPTIONS.find(o => o.value === val)?.label ?? val
}
</script>

<template>
  <div class="space-y-4">
    <!-- Header -->
    <PageHeader
      title="Kategori Produk"
      :total-count="categories.length"
      total-label="Kategori"
    >
      <template #actions>
        <button
          @click="fetchCategories"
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
          <span>Tambah Kategori</span>
        </button>
      </template>
    </PageHeader>

    <!-- Notice -->
    <AdminNotice
      :message="noticeMessage"
      :type="noticeType ?? 'success'"
      @dismiss="noticeMessage = null"
    />

    <!-- Info box -->
    <div class="wp-card p-4 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/60 text-sm text-blue-800 dark:text-blue-300">
      <p class="font-medium mb-1">📋 Tentang Kategori Produk</p>
      <p>Setiap kategori memiliki <strong>template layout</strong> yang menentukan tampilan halaman produk di website.
        Admin dapat menambah kategori baru dan memilih template yang paling sesuai.
      </p>
    </div>

    <!-- Table -->
    <div class="wp-card overflow-hidden">
      <div v-if="isLoading" class="flex items-center justify-center py-16 text-gray-400">
        <RefreshCw class="w-5 h-5 animate-spin mr-2" />
        <span class="text-sm">Memuat kategori...</span>
      </div>

      <div v-else-if="categories.length === 0" class="text-center py-16">
        <Layers class="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p class="text-gray-400 text-sm mb-3">Belum ada kategori produk</p>
        <button @click="openCreate" class="wp-btn-primary text-xs py-1.5 px-3">
          <Plus class="w-3.5 h-3.5 inline mr-1" /> Buat Kategori Pertama
        </button>
      </div>

      <table v-else class="w-full text-sm">
        <thead class="bg-gray-50 dark:bg-slate-800/80 border-b dark:border-slate-800">
          <tr>
            <th class="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Kategori</th>
            <th class="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Template</th>
            <th class="text-center px-4 py-3 text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Produk</th>
            <th class="text-center px-4 py-3 text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Status</th>
            <th class="text-right px-4 py-3 text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-slate-800/60">
          <tr v-for="cat in categories" :key="cat.id" class="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <span v-if="cat.icon" class="text-xl">{{ cat.icon }}</span>
                <div>
                  <div class="font-medium text-gray-800 dark:text-slate-100">{{ cat.name }}</div>
                  <div class="text-xs text-gray-400">/produk?kategori={{ cat.slug }}</div>
                </div>
              </div>
            </td>
            <td class="px-4 py-3">
              <span class="text-xs bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-transparent dark:border-blue-900/50 px-2 py-0.5 rounded">
                {{ getTemplateLabel(cat.template_type) }}
              </span>
            </td>
            <td class="px-4 py-3 text-center text-gray-600 dark:text-slate-300">
              {{ cat.products_count ?? 0 }} produk
            </td>
            <td class="px-4 py-3 text-center">
              <span
                class="text-xs px-2 py-0.5 rounded font-medium"
                :class="cat.is_active ? 'bg-green-100 dark:bg-emerald-950/50 text-green-700 dark:text-emerald-300' : 'bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400'"
              >
                {{ cat.is_active ? 'Aktif' : 'Nonaktif' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <div class="flex items-center justify-end gap-3">
                <button @click="openEdit(cat)" class="text-xs text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                <button
                  @click="requestDelete(cat)"
                  class="text-xs text-red-500 hover:text-red-700 font-medium"
                  :disabled="(cat.products_count ?? 0) > 0"
                  :title="(cat.products_count ?? 0) > 0 ? 'Tidak bisa hapus — masih ada produk' : ''"
                  :class="{ 'opacity-40 cursor-not-allowed': (cat.products_count ?? 0) > 0 }"
                >
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Category Modal -->
    <ProductCategoryModal
      :is-open="isModalOpen"
      :editing-category="editingCategory"
      :form="form"
      :is-saving="isSaving"
      @update:form="form = $event"
      @save="saveCategory"
      @close="closeModal"
    />

    <!-- Delete Confirm -->
    <ConfirmDeleteModal
      :is-open="isDeleteModalOpen"
      title="Hapus Kategori"
      message="Yakin ingin menghapus kategori ini?"
      :item-name="categoryToDelete?.name"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
