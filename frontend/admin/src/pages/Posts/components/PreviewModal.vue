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
  // If content contains HTML tags, return directly; otherwise wrap paragraphs
  if (/<[a-z][\s\S]*>/i.test(props.content)) {
    return props.content
  }
  return props.content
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
      class="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
    >
      <!-- Modal Header -->
      <div class="px-6 py-3.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Eye class="w-4 h-4 text-[#2271b1]" />
          <span class="font-semibold text-sm text-[#1d2327]">Post Preview</span>
          <span class="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
            Draft Preview Mode
          </span>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="text-gray-400 hover:text-gray-700 p-1 rounded-md hover:bg-gray-100 transition-colors"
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
            class="text-xs font-semibold px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full"
          >
            {{ cat }}
          </span>
        </div>

        <!-- Title -->
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
          {{ title || 'Untitled Post' }}
        </h1>

        <!-- Post Meta -->
        <div class="flex flex-wrap items-center gap-4 text-xs text-gray-500 border-y border-gray-100 py-3">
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
          class="rounded-lg overflow-hidden border border-gray-200 bg-gray-50 aspect-video max-h-[420px]"
        >
          <img
            :src="featuredImage"
            :alt="title"
            class="w-full h-full object-cover"
          />
        </div>

        <!-- Article Content -->
        <div
          class="prose max-w-none text-gray-800 text-[15px] leading-relaxed"
          v-html="formattedContent"
        ></div>

        <!-- Tags List -->
        <div v-if="tags && tags.length > 0" class="pt-6 border-t border-gray-100">
          <div class="flex items-center gap-2 flex-wrap">
            <TagIcon class="w-4 h-4 text-gray-400" />
            <span class="text-xs font-medium text-gray-600">Tags:</span>
            <span
              v-for="t in tags"
              :key="t"
              class="text-xs px-2.5 py-0.5 bg-gray-100 text-gray-700 rounded-md border border-gray-200"
            >
              #{{ t }}
            </span>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="px-6 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
        <button
          type="button"
          @click="emit('close')"
          class="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs px-4 py-2 rounded font-medium cursor-pointer"
        >
          Close Preview
        </button>
      </div>
    </div>
  </div>
</template>

