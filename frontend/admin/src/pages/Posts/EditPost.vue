<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import ContentEditor from './components/ContentEditor.vue'
import PublishBox from './components/PublishBox.vue'
import CategoryBox from './components/CategoryBox.vue'
import TagBox from './components/TagBox.vue'
import FeaturedImageBox from './components/FeaturedImageBox.vue'
import ArticleSurveySidebarBox from './components/ArticleSurveySidebarBox.vue'
import ArticleReviewCommentsBox from './components/ArticleReviewCommentsBox.vue'
import PreviewModal from './components/PreviewModal.vue'
import KencanaModernSeoPanel from '../SEO/components/KencanaModernSeoPanel.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { usePostEditor } from './composables/usePostEditor'
import { laravelClient } from '../../services/http/laravelClient'

const route = useRoute()
const postId = ref(Number(route.params.id))
const showPreviewModal = ref(false)

const {
  title,
  slug,
  content,
  focusKeyphrase,
  seoTitle,
  metaDescription,
  canonicalUrl,
  status,
  visibility,
  publishDate,
  selectedCategories,
  selectedTags,
  featuredImage,
  // English (Bilingual)
  activeLocaleTab,
  isTranslating,
  titleEn,
  contentEn,
  excerptEn,
  focusKeyphraseEn,
  seoTitleEn,
  metaDescriptionEn,
  ogTitleEn,
  ogDescriptionEn,
  twitterTitleEn,
  twitterDescriptionEn,
  translatedAt,
  handleTranslateToEnglish,
  // Yoast fields
  isCornerstone,
  robotsIndex,
  robotsFollow,
  schemaPageType,
  schemaArticleType,
  ogTitle,
  ogDescription,
  ogImage,
  twitterTitle,
  twitterDescription,
  twitterImage,
  // Scores
  seoScore,
  readabilityScore,
  isSaving,
  notification,
  handleScoresChanged,
  loadPost,
  handleUpdateExisting,
  handleDeletePost
} = usePostEditor(postId.value)

onMounted(() => {
  loadPost(postId.value)
})

const handlePublishClick = (id: number) => {
  if (status.value === 'Draft' || status.value === 'Pending Review') {
    status.value = 'Published'
  }
  handleUpdateExisting(id)
}

// Google Docs-style Review Comments State & Handlers
const contentEditorRef = ref<InstanceType<typeof ContentEditor> | null>(null)
const activeCommentMarkerId = ref<string | null>(null)
const pendingCommentQuote = ref<{
  quoteText: string
  markerId: string
  locale: 'id' | 'en'
} | null>(null)

const syncContentMarkersSilently = async () => {
  if (!postId.value) return
  try {
    await laravelClient.put(`/articles/${postId.value}`, {
      content: content.value,
      content_en: contentEn.value
    })
  } catch {
    // Reviewer without articles.update permission still keeps comment & quote_text safely in DB
  }
}

const handleRequestAddComment = (payload: { quoteText: string; markerId: string; locale: 'id' | 'en' }) => {
  // If there was an unsubmitted previous quote marker, unwrap it first
  if (pendingCommentQuote.value?.markerId && pendingCommentQuote.value.markerId !== payload.markerId) {
    contentEditorRef.value?.unwrapCommentMarker(pendingCommentQuote.value.markerId)
  }
  pendingCommentQuote.value = payload
  if (payload.markerId) {
    activeCommentMarkerId.value = payload.markerId
  }
}

const handleClearPendingQuote = (cancelledMarkerId?: string) => {
  if (cancelledMarkerId) {
    contentEditorRef.value?.unwrapCommentMarker(cancelledMarkerId)
    if (activeCommentMarkerId.value === cancelledMarkerId) {
      activeCommentMarkerId.value = null
    }
  }
  pendingCommentQuote.value = null
}

const handleCommentCreated = (payload: { markerId?: string | null; locale: 'id' | 'en' }) => {
  if (payload.markerId) {
    activeCommentMarkerId.value = payload.markerId
    nextTick(() => syncContentMarkersSilently())
  }
}

const handleCommentResolvedOrDeleted = (markerId: string | null) => {
  if (!markerId) return
  contentEditorRef.value?.unwrapCommentMarker(markerId)
  if (activeCommentMarkerId.value === markerId) {
    activeCommentMarkerId.value = null
  }
  nextTick(() => syncContentMarkersSilently())
}

const handleFocusCommentMarker = (markerId: string) => {
  activeCommentMarkerId.value = markerId
}

const handleSelectMarkerFromBox = (payload: { markerId: string | null; quoteText?: string | null; locale?: 'id' | 'en' }) => {
  if (payload.locale && payload.locale !== activeLocaleTab.value) {
    activeLocaleTab.value = payload.locale
  }
  activeCommentMarkerId.value = payload.markerId
  if (payload.markerId) {
    nextTick(() => {
      contentEditorRef.value?.scrollToCommentMarker(payload.markerId)
    })
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- Page Header -->
    <PageHeader title="Edit Artikel">
      <template #actions>
        <router-link to="/posts/new" class="wp-btn text-xs py-1">
          Tulis Artikel
        </router-link>
      </template>
      <template #right>
        <router-link to="/posts" class="wp-btn text-xs py-1" title="Kembali ke daftar artikel">
          &larr; Kembali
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
      <!-- Left Column: Title, Editor, Kencana Modern SEO Panel -->
      <div class="lg:col-span-8 space-y-4">
        <ContentEditor 
          ref="contentEditorRef"
          v-model:title="title"
          v-model:slug="slug"
          v-model:content="content"
          v-model:title-en="titleEn"
          v-model:content-en="contentEn"
          v-model:active-locale-tab="activeLocaleTab"
          :is-translating="isTranslating"
          :translated-at="translatedAt"
          :enable-review-comments="true"
          :active-comment-marker-id="activeCommentMarkerId"
          @translate-to-english="handleTranslateToEnglish"
          @request-add-comment="handleRequestAddComment"
          @focus-comment-marker="handleFocusCommentMarker"
        />

        <!-- Modern Kencana SEO Panel with Accurate Scores & AI Assistant -->
        <KencanaModernSeoPanel
          :title="title"
          :slug="slug"
          :content="content"
          :focus-keyphrase="focusKeyphrase"
          :seo-title="seoTitle"
          :meta-description="metaDescription"
          :canonical-url="canonicalUrl"
          :is-cornerstone="isCornerstone"
          :robots-index="robotsIndex"
          :robots-follow="robotsFollow"
          :schema-page-type="schemaPageType"
          :schema-article-type="schemaArticleType"
          :og-title="ogTitle"
          :og-description="ogDescription"
          :og-image="ogImage"
          :twitter-title="twitterTitle"
          :twitter-description="twitterDescription"
          :twitter-image="twitterImage"
          :featured-image="featuredImage"
          :saved-seo-score="seoScore"
          :saved-readability-score="readabilityScore"
          :is-saving="isSaving"
          @update:focus-keyphrase="focusKeyphrase = $event"
          @update:seo-title="seoTitle = $event"
          @update:slug="slug = $event"
          @update:meta-description="metaDescription = $event"
          @update:canonical-url="canonicalUrl = $event"
          @update:content="content = $event"
          @update:is-cornerstone="isCornerstone = $event"
          @update:robots-index="robotsIndex = $event"
          @update:robots-follow="robotsFollow = $event"
          @update:schema-page-type="schemaPageType = $event"
          @update:schema-article-type="schemaArticleType = $event"
          @update:og-title="ogTitle = $event"
          @update:og-description="ogDescription = $event"
          @update:og-image="ogImage = $event"
          @update:twitter-title="twitterTitle = $event"
          @update:twitter-description="twitterDescription = $event"
          @update:twitter-image="twitterImage = $event"
          @scores-changed="handleScoresChanged"
        />
      </div>

      <!-- Right Column: Sidebar Panels -->
      <div class="lg:col-span-4 space-y-4">
        <!-- 1. Publish Box -->
        <PublishBox 
          v-model:status="status"
          v-model:visibility="visibility"
          v-model:publish-date="publishDate"
          :is-edit-mode="true"
          :is-saving="isSaving"
          @save-draft="status = 'Draft'; handleUpdateExisting(postId)"
          @publish="handlePublishClick(postId)"
          @preview="showPreviewModal = true"
          @delete="handleDeletePost(postId)"
        />

        <!-- 2. Google Docs-style Internal Review Comments -->
        <ArticleReviewCommentsBox
          :article-id="postId"
          :active-locale-tab="activeLocaleTab"
          :active-marker-id="activeCommentMarkerId"
          :pending-quote="pendingCommentQuote"
          @clear-pending-quote="handleClearPendingQuote"
          @comment-created="handleCommentCreated"
          @comment-resolved="handleCommentResolvedOrDeleted"
          @comment-deleted="handleCommentResolvedOrDeleted"
          @select-marker="handleSelectMarkerFromBox"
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

        <!-- 5. Reader Questionnaire Results -->
        <ArticleSurveySidebarBox
          :article-id="postId"
        />
      </div>
    </div>

    <!-- Post Preview Modal -->
    <PreviewModal
      :show="showPreviewModal"
      :title="title"
      :content="content"
      :categories="selectedCategories"
      :tags="selectedTags"
      :featured-image="featuredImage"
      :publish-date="publishDate"
      @close="showPreviewModal = false"
    />
  </div>
</template>
