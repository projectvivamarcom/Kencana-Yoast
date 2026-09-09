<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ContentEditor from './components/ContentEditor.vue'
import PublishBox from './components/PublishBox.vue'
import CategoryBox from './components/CategoryBox.vue'
import TagBox from './components/TagBox.vue'
import FeaturedImageBox from './components/FeaturedImageBox.vue'
import SeoAnalyzerPanel from '../SEO/components/SeoAnalyzerPanel.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { usePostEditor } from './composables/usePostEditor'

const router = useRouter()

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
  handlePublishNew,
  handleSaveDraftNew
} = usePostEditor()

onMounted(() => {
  title.value = 'Keunggulan Rangka Baja Ringan Kencana untuk Hunian Modern'
  slug.value = 'keunggulan-rangka-baja-ringan-kencana-hunian-modern'
  focusKeyphrase.value = 'baja ringan kencana'
  seoTitle.value = 'Keunggulan Rangka Baja Ringan Kencana untuk Hunian Modern | Kencana'
  metaDescription.value = 'Temukan keunggulan baja ringan Kencana berstandar SNI. Tahan karat, anti rayap, dan presisi tinggi untuk konstruksi atap rumah yang kuat dan kokoh.'
  content.value = `Penggunaan baja ringan Kencana kini menjadi standar utama dalam pembangunan hunian modern di Indonesia. Material ini memberikan proteksi maksimal terhadap rayap, korosi, dan gempa.\n\nKelebihan Menggunakan Baja Ringan Kencana\nKencana menggunakan baja lapis seng dan aluminium berkualitas tinggi yang dirancang dengan ketebalan presisi. Hal ini memudahkan proses instalasi sekaligus menghemat biaya konstruksi hingga 30% dibanding kayu tradisional.\n\nTips Pemasangan yang Tepat\nPastikan rangka dipasang oleh tenaga aplikator tersertifikasi agar distribusi beban atap genteng merata dan aman.`
  selectedCategories.value = ['Konstruksi', 'Material']
  selectedTags.value = ['Baja Ringan', 'Kencana Truss']

  executeAnalysis()
})
</script>

<template>
  <div class="space-y-4">
    <!-- Page Header -->
    <PageHeader title="Add New Post">
      <template #right>
        <router-link to="/posts" class="wp-btn text-xs py-1">
          Back to Posts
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
        <!-- Content Editor -->
        <ContentEditor 
          v-model:title="title"
          v-model:slug="slug"
          v-model:content="content"
        />

        <!-- Kencana SEO Analysis Panel directly under editor -->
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
          :is-saving="isSaving"
          @save-draft="handleSaveDraftNew"
          @publish="handlePublishNew"
          @preview="executeAnalysis"
          @delete="router.push('/posts')"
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
