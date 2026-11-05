<script setup lang="ts">
import { Plus, BarChart2 } from 'lucide-vue-next'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import PostFilters from './components/PostFilters.vue'
import PostTable from './components/PostTable.vue'
import QuickEditModal from './components/QuickEditModal.vue'
import { usePosts } from './composables/usePosts'

const {
  postStore,
  noticeMessage,
  handleSaveQuickEdit,
  clearNotice
} = usePosts()
</script>

<template>
  <div class="space-y-4">
    <!-- Page Header -->
    <PageHeader title="Posts">
      <template #actions>
        <router-link
          to="/posts/new"
          class="wp-btn-primary text-xs py-1.5 px-3 flex items-center space-x-1.5 shadow-xs"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Add New Post</span>
        </router-link>
      </template>

      <template #right>
        <div class="hidden sm:flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs">
          <BarChart2 class="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span class="font-medium">Kencana SEO Active</span>
        </div>
      </template>
    </PageHeader>

    <!-- Admin Notice if any -->
    <AdminNotice 
      v-if="noticeMessage"
      type="success"
      :message="noticeMessage"
      dismissible
      @dismiss="clearNotice"
    />

    <!-- Filters & Bulk Controls -->
    <PostFilters />

    <!-- Table of Posts -->
    <PostTable />

    <!-- Quick Edit Modal -->
    <QuickEditModal 
      :post-data="postStore.quickEditPost"
      @save="handleSaveQuickEdit"
      @close="postStore.closeQuickEdit"
    />
  </div>
</template>
