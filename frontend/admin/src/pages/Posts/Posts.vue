<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Plus, BarChart2, FileText, ClipboardList } from 'lucide-vue-next'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import PostFilters from './components/PostFilters.vue'
import PostTable from './components/PostTable.vue'
import QuickEditModal from './components/QuickEditModal.vue'
import ArticleSurveyPanel from './components/ArticleSurveyPanel.vue'
import { usePosts } from './composables/usePosts'
import { articleSurveyService } from './services/articleSurvey.service'

const {
  postStore,
  noticeMessage,
  handleSaveQuickEdit,
  clearNotice
} = usePosts()

const activeTab = ref<'articles' | 'surveys'>('articles')
const totalSurveyResponses = ref(0)

onMounted(async () => {
  try {
    const stats = await articleSurveyService.getSurveyStats({ per_page: 5 })
    totalSurveyResponses.value = stats.total_responses || 0
  } catch {
    // Ignore if offline
  }
})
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

    <!-- Sub-Navigation Tabs: Daftar Artikel | Hasil Kuisioner Pembaca -->
    <div class="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
      <button
        type="button"
        @click="activeTab = 'articles'"
        class="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
        :class="activeTab === 'articles'
          ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-xs'
          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
      >
        <FileText class="w-3.5 h-3.5" />
        <span>Semua Artikel</span>
        <span
          class="px-1.5 py-0.5 rounded-full text-[10px]"
          :class="activeTab === 'articles' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'"
        >
          {{ postStore.posts.length }}
        </span>
      </button>

      <button
        type="button"
        @click="activeTab = 'surveys'"
        class="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
        :class="activeTab === 'surveys'
          ? 'bg-[#E3000F] text-white shadow-xs'
          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-rose-50/40 dark:hover:bg-slate-800'"
      >
        <ClipboardList class="w-3.5 h-3.5" />
        <span>Hasil Kuisioner Pembaca</span>
        <span
          class="px-1.5 py-0.5 rounded-full text-[10px]"
          :class="activeTab === 'surveys' ? 'bg-white/20 text-white' : 'bg-rose-50 dark:bg-rose-950/40 text-[#E3000F] border border-rose-200/80 dark:border-rose-800/60'"
        >
          {{ totalSurveyResponses }}
        </span>
      </button>
    </div>

    <!-- Admin Notice if any -->
    <AdminNotice 
      v-if="noticeMessage"
      type="success"
      :message="noticeMessage"
      dismissible
      @dismiss="clearNotice"
    />

    <template v-if="activeTab === 'articles'">
      <!-- Filters & Bulk Controls -->
      <PostFilters />

      <!-- Table of Posts -->
      <PostTable />
    </template>

    <ArticleSurveyPanel
      v-else
      @loaded="totalSurveyResponses = $event"
    />

    <!-- Quick Edit Modal -->
    <QuickEditModal 
      :post-data="postStore.quickEditPost"
      @save="handleSaveQuickEdit"
      @close="postStore.closeQuickEdit"
    />
  </div>
</template>
