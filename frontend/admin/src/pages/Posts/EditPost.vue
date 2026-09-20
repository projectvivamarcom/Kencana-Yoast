<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import ContentEditor from './components/ContentEditor.vue'
import PublishBox from './components/PublishBox.vue'
import CategoryBox from './components/CategoryBox.vue'
import TagBox from './components/TagBox.vue'
import FeaturedImageBox from './components/FeaturedImageBox.vue'
import SeoAnalyzerPanel from '../SEO/components/SeoAnalyzerPanel.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { usePostEditor } from './composables/usePostEditor'

const route = useRoute()
const postId = ref(Number(route.params.id))

const {
  postStore,
  title,
  slug,
  content,
  focusKeyphrase,
  seoTitle,
  metaDescription,
  canonicalUrl,
  robotsMeta,
  status,
  visibility,
  publishDate,
  selectedCategories,
  selectedTags,
  featuredImage,
  seoScore,
  readabilityScore,
  isSaving,
  notification,
  executeAnalysis,
  loadPost,
  handleUpdateExisting,
  handleDeletePost
} = usePostEditor(postId.value)

onMounted(() => {
  loadPost(postId.value)
})
</script>

<template>
  <div class="space-y-4">
    <!-- Page Header -->
    <PageHeader title="Edit Post">
      <template #actions>
        <router-link to="/posts/new" class="wp-btn text-xs py-1">
          Add New Post
        </router-link>
      </template>
      <template #right>
        <router-link to="/posts" class="wp-btn text-xs py-1">
          &larr; Back to Posts
        </router-link>
      </template>
    </PageHeader>

    <!-- Notifications Banner -->
    <AdminNotice 
      v-if="notification"
      :type="notification.type"
      :message="notification.message"
      dismissible
      @dismiss="notification = null"
    />

    <!-- Main 2-Column WordPress Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Left Column: Title, Editor, Kencana SEO Analysis -->
      <div class="lg:col-span-8 space-y-4">
        <ContentEditor 
          v-model:title="title"
          v-model:slug="slug"
          v-model:content="content"
        />

        <!-- Kencana SEO Analysis Panel -->
        <SeoAnalyzerPanel 
          :title="seoTitle || title"
          :slug="slug"
          :meta-description="metaDescription"
          :focus-keyphrase="focusKeyphrase"
          :content="content"
          :canonical-url="canonicalUrl"
          :robots-meta="robotsMeta"
          :featured-image="featuredImage"
          :seo-score="seoScore"
          :readability-score="readabilityScore"
          :analysis-response="postStore.lastAnalysisResponse"
          :is-analyzing="postStore.isAnalyzing"
          @update:focus-keyphrase="focusKeyphrase = $event"
          @update:seo-title="seoTitle = $event"
          @update:meta-description="metaDescription = $event"
          @run-analysis="executeAnalysis"
        />
      </div>

      <!-- Right Column: Sidebar Panels -->
      <div class="lg:col-span-4 space-y-4">
        <!-- 1. Publish Box -->
        <PublishBox 
          v-model:status="status"
          v-model:visibility="visibility"
          :publish-date="publishDate"
          :is-edit-mode="true"
          :is-saving="isSaving"
          @save-draft="handleUpdateExisting(postId)"
          @publish="handleUpdateExisting(postId)"
          @preview="executeAnalysis"
          @delete="handleDeletePost(postId)"
        />

        <!-- 2. Categories Box -->
        <CategoryBox 
          v-model:selected-categories="selectedCategories"
        />

        <!-- 3. Tags Box -->
        <TagBox 
          v-model:selected-tags="selectedTags"
        />

        <!-- 4. Featured Image Box -->
        <FeaturedImageBox 
          v-model:image-url="featuredImage"
        />
      </div>
    </div>
  </div>
</template>
