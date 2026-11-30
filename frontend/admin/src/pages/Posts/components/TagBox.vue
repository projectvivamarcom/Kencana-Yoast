<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronDown, ChevronUp } from 'lucide-vue-next'
import { usePostStore } from '../../../stores/postStore'

const props = defineProps<{
  selectedTags: string[]
}>()

const emit = defineEmits<{
  (e: 'update:selectedTags', val: string[]): void
}>()

const postStore = usePostStore()
const isOpen = ref(true)
const inputTag = ref('')

// Suggested / Most used tags from screenshot
const popularTags = computed(() => {
  const preferred = ['Architecture', 'Baja Ringan', 'Branding', 'Company', 'Events']
  // Ensure these tags exist in the returned list
  return preferred
})

const addTag = (tagName?: string) => {
  const raw = (tagName || inputTag.value).trim()
  if (!raw) return

  // Support comma-separated tags: "Branding, Baja Ringan, Kencana"
  const tagList = raw.split(',').map(t => t.trim()).filter(Boolean)
  const current = [...props.selectedTags]

  tagList.forEach((tag) => {
    if (!current.some(t => t.toLowerCase() === tag.toLowerCase())) {
      current.push(tag)
    }

    // Register into store if not already exists
    if (!postStore.tags.some(t => t.name.toLowerCase() === tag.toLowerCase())) {
      postStore.tags.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: tag,
        slug: tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        count: 1,
        seoScore: 'poor',
        readabilityScore: 'na',
        cornerstone: false
      })
    }
  })

  emit('update:selectedTags', current)
  inputTag.value = ''
}

const removeTag = (name: string) => {
  emit('update:selectedTags', props.selectedTags.filter(t => t !== name))
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#c3c4c7] dark:border-slate-800 rounded-[3px] shadow-xs mb-4">
    <!-- Header -->
    <div
      @click="isOpen = !isOpen"
      class="flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-slate-900 border-b border-[#c3c4c7] dark:border-slate-800 cursor-pointer select-none"
    >
      <span class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-100">Tags</span>
      <button type="button" class="text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-white">
        <ChevronUp v-if="isOpen" class="w-4 h-4 text-[#50575e] dark:text-slate-300" />
        <ChevronDown v-else class="w-4 h-4 text-[#50575e] dark:text-slate-300" />
      </button>
    </div>

    <!-- Body -->
    <div v-show="isOpen" class="p-3.5 text-[13px] space-y-3">
      <!-- Tag Input & Add Button -->
      <div class="flex items-center gap-1.5">
        <input
          type="text"
          v-model="inputTag"
          @keyup.enter="addTag()"
          placeholder="Add new tag"
          class="flex-1 border border-[#8c8f94] dark:border-slate-700 rounded-[3px] px-2.5 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 outline-none focus:border-[#2271b1]"
        />
        <button
          type="button"
          @click="addTag()"
          class="border border-[#8c8f94] dark:border-slate-700 bg-[#f6f7f7] dark:bg-slate-800 hover:bg-[#f0f0f1] dark:hover:bg-slate-700 text-[#2c3338] dark:text-slate-200 px-3.5 py-1 text-[13px] rounded-[3px] font-normal cursor-pointer transition-colors shadow-2xs"
        >
          Add
        </button>
      </div>

      <!-- Hint -->
      <p class="text-[12px] text-[#646970] italic dark:text-slate-300">Separate tags with commas</p>

      <!-- Selected Tags Chips (matching screenshot exactly) -->
      <div v-if="selectedTags.length > 0" class="flex flex-wrap gap-2 pt-1 pb-1">
        <span
          v-for="tag in selectedTags"
          :key="tag"
          class="bg-[#f0f0f1] dark:bg-slate-800 border border-[#dcdcde] dark:border-slate-700 text-[#2c3338] dark:text-slate-200 text-[12px] px-2.5 py-1 rounded-[3px] inline-flex items-center gap-1.5 font-normal select-none"
        >
          <span>{{ tag }}</span>
          <button
            type="button"
            @click="removeTag(tag)"
            class="text-[#8c8f94] hover:text-[#b32d2e] cursor-pointer font-semibold leading-none ml-0.5"
            title="Remove tag"
          >
            ✕
          </button>
        </span>
      </div>

      <!-- Most Used Tags Suggestion -->
      <div class="pt-2 border-t border-[#f0f0f1] dark:border-slate-800">
        <span class="text-[12px] text-[#646970] block mb-1.5 dark:text-slate-300">Most used tags:</span>
        <div class="flex flex-wrap gap-x-2 gap-y-1">
          <button
            v-for="t in popularTags"
            :key="t"
            type="button"
            @click="addTag(t)"
            class="text-[12px] text-[#2271b1] hover:underline cursor-pointer"
          >
            {{ t }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
