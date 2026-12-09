<script setup lang="ts">
import { computed } from 'vue'
import { X, Calendar, User, Tag as TagIcon, Eye } from 'lucide-vue-next'

const props = defineProps<{
  show: boolean
  title: string
  content: string
  categories: string[]
  tags: string[]
  featuredImage?: string
  publishDate?: string
  author?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

// Convert line breaks and basic formatting for preview if plain text
const formattedContent = computed(() => {
  if (!props.content) return '<p class="text-gray-400 italic">No content written yet.</p>'
  const cleaned = props.content.replace(
    /<mark\b[^>]*\bdata-review-comment-id=(["'])[^"']*\1[^>]*>([\s\S]*?)<\/mark>/gi,
    '$2'
  )
  // If content contains HTML tags, return directly; otherwise wrap paragraphs
  if (/<[a-z][\s\S]*>/i.test(cleaned)) {
    return cleaned
  }
  return cleaned
    .split('\n\n')
    .map((p) => `<p class="mb-4 leading-relaxed">${p.replace(/\n/g, '<br/>')}</p>`)
    .join('')
})
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
    @click.self="emit('close')"
  >
    <div
      class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-transparent dark:border-slate-800 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
    >
      <!-- Modal Header -->
      <div class="px-6 py-3.5 bg-gray-50 dark:bg-slate-850 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Eye class="w-4 h-4 text-[#2271b1]" />
          <span class="font-semibold text-sm text-[#1d2327] dark:text-slate-100">Pratinjau Artikel</span>
          <span class="text-xs bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 px-2 py-0.5 rounded-full font-medium">
            Pratinjau
          </span>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="text-gray-400 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Preview Content Body -->
      <div class="p-6 sm:p-10 overflow-y-auto space-y-6">
        <!-- Categories Badges -->
        <div v-if="categories && categories.length > 0" class="flex flex-wrap gap-2">
          <span
            v-for="cat in categories"
            :key="cat"
            class="text-xs font-semibold px-2.5 py-1 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 rounded-full"
          >
            {{ cat }}
          </span>
        </div>

        <!-- Title -->
        <h1 class="text-2xl sm:text-3xl font-semibold text-gray-900 dark:text-white leading-[1.25] font-sans tracking-normal">
          {{ title || 'Tanpa Judul' }}
        </h1>

        <!-- Post Meta -->
        <div class="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-slate-400 border-y border-gray-100 dark:border-slate-800 py-3">
          <span class="flex items-center gap-1.5">
            <User class="w-3.5 h-3.5 text-gray-400" />
            <span>{{ author || 'Admin Kencana' }}</span>
          </span>
          <span class="flex items-center gap-1.5">
            <Calendar class="w-3.5 h-3.5 text-gray-400" />
            <span>{{ publishDate || '16 September 2026' }}</span>
          </span>
        </div>

        <!-- Featured Image -->
        <div
          v-if="featuredImage"
          class="rounded-lg overflow-hidden border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-850 aspect-video max-h-[420px]"
        >
          <img
            :src="featuredImage"
            :alt="title"
            class="w-full h-full object-cover"
          />
        </div>

        <!-- Article Content -->
        <div
          class="article-content max-w-none text-gray-700 text-base leading-normal font-sans tracking-normal dark:text-slate-300"
          v-html="formattedContent"
        ></div>

        <!-- Tags List -->
        <div v-if="tags && tags.length > 0" class="pt-6 border-t border-gray-100 dark:border-slate-800">
          <div class="flex items-center gap-2 flex-wrap">
            <TagIcon class="w-4 h-4 text-gray-400" />
            <span class="text-xs font-medium text-gray-600 dark:text-slate-400">Tags:</span>
            <span
              v-for="t in tags"
              :key="t"
              class="text-xs px-2.5 py-0.5 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-md border border-gray-200 dark:border-slate-700"
            >
              #{{ t }}
            </span>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="px-6 py-3 bg-gray-50 dark:bg-slate-850 border-t border-gray-200 dark:border-slate-800 flex justify-end">
        <button
          type="button"
          @click="emit('close')"
          class="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs px-4 py-2 rounded font-medium cursor-pointer"
        >
          Tutup
        </button>
      </div>
    </div>
  </div>
</template>


<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Fira+Code:wght@400;600&family=Inter:wght@400;600;700&family=Lato:wght@400;700&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@400;600;700&family=Nunito:wght@400;600;700&family=Open+Sans:wght@400;600;700&family=Oswald:wght@400;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;600;700&family=Poppins:wght@400;600;700&family=Roboto:wght@400;500;700&display=swap');

.article-content {
  font-family: 'Figtree', sans-serif;
  font-size: 1rem;
  line-height: 1.6;
  letter-spacing: 0em;
  color: #374151;
}

.article-content :deep(p) {
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
  letter-spacing: 0em;
  margin-top: 0;
  margin-bottom: 20px;
  color: #374151;
  text-align: left;
}

.article-content :deep(p + p) {
  margin-top: 20px;
}

.article-content :deep(h1) {
  font-family: inherit;
  font-size: 2rem;
  line-height: 1.2;
  font-weight: 800;
  color: #111827;
  margin-top: 2.25rem;
  margin-bottom: 1rem;
  letter-spacing: 0em;
}

.article-content :deep(h2) {
  font-family: inherit;
  font-size: 1.5rem;
  line-height: 1.25;
  font-weight: 800;
  color: #111827;
  margin-top: 2rem;
  margin-bottom: 0.75rem;
  letter-spacing: 0em;
}

.article-content :deep(h3) {
  font-family: inherit;
  font-size: 1.25rem;
  line-height: 1.3;
  font-weight: 600;
  color: #1f2937;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
  letter-spacing: 0em;
}

.article-content :deep(h4) {
  font-family: inherit;
  font-size: 1.125rem;
  line-height: 1.35;
  font-weight: 600;
  color: #1f2937;
  margin-top: 1.25rem;
  margin-bottom: 0.5rem;
  letter-spacing: 0em;
}

.article-content :deep(h5),
.article-content :deep(h6) {
  font-family: inherit;
  font-size: 1rem;
  line-height: 1.4;
  font-weight: 600;
  color: #374151;
  margin-top: 1rem;
  margin-bottom: 0.25rem;
  letter-spacing: 0em;
}

.article-content :deep(ul) {
  list-style-type: disc;
  padding-left: 1.75rem;
  margin-top: 1rem;
  margin-bottom: 1.25rem;
}

.article-content :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.75rem;
  margin-top: 1rem;
  margin-bottom: 1.25rem;
}

.article-content :deep(li) {
  font-family: inherit;
  margin-bottom: 0.5rem;
  font-size: inherit;
  line-height: 1.6;
  letter-spacing: 0em;
  color: #374151;
}

.article-content :deep(li > p) {
  margin-top: 0.25rem;
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

.article-content :deep(blockquote) {
  font-family: inherit;
  border-left: 4px solid #E3000F;
  background-color: #FEF2F2;
  padding: 1.25rem 1.5rem;
  border-radius: 0 0.75rem 0.75rem 0;
  margin: 1.75rem 0;
  font-style: italic;
  font-size: inherit;
  line-height: 1.6;
  letter-spacing: 0em;
  color: #1f2937;
}

.article-content :deep(a) {
  color: #E3000F;
  text-decoration: underline;
  text-underline-offset: 3px;
  font-weight: 600;
  transition: color 0.15s ease-in-out;
}

.article-content :deep(img) {
  max-width: 100% !important;
  height: auto !important;
  border-radius: 0.75rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  margin: 1.75rem auto;
  display: block;
}

.article-content :deep([align="center"]) {
  text-align: center;
}

.article-content :deep([align="right"]) {
  text-align: right;
}

.article-content :deep([align="left"]) {
  text-align: left;
}
</style>
