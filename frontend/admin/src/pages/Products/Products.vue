<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { useProducts } from './composables/useProducts'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'
import ProductFilters from './components/ProductFilters.vue'
import ProductTable from './components/ProductTable.vue'

const {
  products,
  search,
  selectedCategory,
  categories,
  filteredProducts,
  noticeMessage,
  isDeleteModalOpen,
  productToDelete,
  requestDelete,
  confirmDelete,
  cancelDelete
} = useProducts()
</script>

<template>
  <div class="space-y-4">
    <!-- Page Header -->
    <PageHeader 
      title="Products" 
      :total-count="products.length" 
      total-label="Produk"
    >
      <template #actions>
        <button class="wp-btn-primary text-xs py-1 px-2.5 flex items-center space-x-1 cursor-pointer">
          <Plus class="w-3.5 h-3.5" />
          <span>Add New Product</span>
        </button>
      </template>
    </PageHeader>

    <!-- Notice -->
    <AdminNotice 
      :message="noticeMessage" 
      type="success" 
      @dismiss="noticeMessage = null" 
    />

    <!-- Filters & Search Toolbar -->
    <ProductFilters
      :categories="categories"
      :selected-category="selectedCategory"
      :search="search"
      @update:selected-category="selectedCategory = $event"
      @update:search="search = $event"
    />

    <!-- Products Table -->
    <ProductTable
      :products="filteredProducts"
      @delete="requestDelete"
    />

    <!-- Confirm Delete Modal -->
    <ConfirmDeleteModal
      :is-open="isDeleteModalOpen"
      title="Hapus Produk"
      message="Yakin ingin menghapus produk ini dari database?"
      :item-name="productToDelete?.name"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
