<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { useArticles } from './composables/useArticles'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'
import ArticleFilters from './components/ArticleFilters.vue'
import ArticleTable from './components/ArticleTable.vue'

const {
  articles,
  search,
  selectedCategory,
  categories,
  filteredArticles,
  noticeMessage,
  isDeleteModalOpen,
  articleToDelete,
  requestDelete,
  confirmDelete,
  cancelDelete
} = useArticles()
</script>

<template>
  <div class="space-y-4">
    <!-- Page Header -->
    <PageHeader 
      title="Articles" 
      :total-count="articles.length" 
      total-label="Artikel"
    >
      <template #actions>
        <router-link to="/posts/new" class="wp-btn-primary text-xs py-1 px-2.5 flex items-center space-x-1 cursor-pointer">
          <Plus class="w-3.5 h-3.5" />
          <span>Add New Article</span>
        </router-link>
      </template>
    </PageHeader>

    <!-- Notice -->
    <AdminNotice 
      :message="noticeMessage" 
      type="success" 
      @dismiss="noticeMessage = null" 
    />

    <!-- Filters & Search Toolbar -->
    <ArticleFilters
      :categories="categories"
      :selected-category="selectedCategory"
      :search="search"
      @update:selected-category="selectedCategory = $event"
      @update:search="search = $event"
    />

    <!-- Articles Table -->
    <ArticleTable
      :articles="filteredArticles"
      @delete="requestDelete"
    />

    <!-- Confirm Delete Modal -->
    <ConfirmDeleteModal
      :is-open="isDeleteModalOpen"
      title="Hapus Artikel"
      message="Yakin ingin menghapus artikel ini?"
      :item-name="articleToDelete?.title"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
