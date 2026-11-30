<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronDown, ChevronUp } from 'lucide-vue-next'
import { usePostStore } from '../../../stores/postStore'

const props = defineProps<{
  selectedCategories: string[]
}>()

const emit = defineEmits<{
  (e: 'update:selectedCategories', val: string[]): void
}>()

const postStore = usePostStore()
const isOpen = ref(true)
const activeTab = ref<'all' | 'most_used'>('all')

// Add new category inline form
const showAddCategory = ref(false)
const newCategoryName = ref('')
const newCategoryParent = ref<number | null>(null)

// Sorted categories for display
const allCategoriesSorted = computed(() => {
  return [...postStore.categories].sort((a, b) => a.name.localeCompare(b.name))
})

const mostUsedCategories = computed(() => {
  return [...postStore.categories].sort((a, b) => (b.count || 0) - (a.count || 0)).slice(0, 10)
})

const displayedCategories = computed(() => {
  return activeTab.value === 'all' ? allCategoriesSorted.value : mostUsedCategories.value
})

const toggleCategory = (catName: string) => {
  const current = [...props.selectedCategories]
  const idx = current.indexOf(catName)
  if (idx === -1) {
    current.push(catName)
  } else {
    current.splice(idx, 1)
  }
  emit('update:selectedCategories', current)
}

const addNewCategory = () => {
  if (!newCategoryName.value.trim()) return
  const name = newCategoryName.value.trim()
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

  if (!postStore.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
    postStore.categories.push({
      id: Date.now(),
      name,
      slug,
      parent: newCategoryParent.value,
      count: 1,
      seoScore: 'poor',
      readabilityScore: 'na',
      cornerstone: false
    })
  }

  if (!props.selectedCategories.includes(name)) {
    toggleCategory(name)
  }

  newCategoryName.value = ''
  newCategoryParent.value = null
  showAddCategory.value = false
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#c3c4c7] dark:border-slate-800 rounded-[3px] shadow-xs mb-4">
    <!-- Header -->
    <div
      @click="isOpen = !isOpen"
      class="flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-slate-900 border-b border-[#c3c4c7] dark:border-slate-800 cursor-pointer select-none"
    >
      <span class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-100">Categories</span>
      <button type="button" class="text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-white">
        <ChevronUp v-if="isOpen" class="w-4 h-4 text-[#50575e] dark:text-slate-300" />
        <ChevronDown v-else class="w-4 h-4 text-[#50575e] dark:text-slate-300" />
      </button>
    </div>

    <!-- Body -->
    <div v-show="isOpen" class="p-3.5 text-[13px] space-y-3">
      <!-- Tabs: All Categories vs Most Used -->
      <div class="flex border-b border-[#dcdcde] dark:border-slate-800 text-[13px] -mb-1">
        <button
          type="button"
          @click="activeTab = 'all'"
          class="px-2.5 py-1.5 border-b-2 font-normal transition-colors cursor-pointer"
          :class="activeTab === 'all' ? 'border-[#2271b1] text-[#2271b1] font-semibold' : 'border-transparent text-[#50575e] hover:text-[#1d2327]'"
        >
          All Categories
        </button>
        <button
          type="button"
          @click="activeTab = 'most_used'"
          class="px-2.5 py-1.5 border-b-2 font-normal transition-colors cursor-pointer"
          :class="activeTab === 'most_used' ? 'border-[#2271b1] text-[#2271b1] font-semibold' : 'border-transparent text-[#50575e] hover:text-[#1d2327]'"
        >
          Most Used
        </button>
      </div>

      <!-- Categories Checkbox List Container -->
      <div class="border border-[#dcdcde] dark:border-slate-800 rounded-[3px] bg-[#fdfdfd] dark:bg-slate-950/60 p-3 max-h-[175px] overflow-y-auto space-y-2">
        <div
          v-for="cat in displayedCategories"
          :key="cat.id"
          class="flex items-center gap-2 text-[#2c3338] dark:text-slate-200 hover:text-[#1d2327] dark:hover:text-white"
        >
          <input
            type="checkbox"
            :id="`cat-${cat.id}`"
            :checked="selectedCategories.includes(cat.name)"
            @change="toggleCategory(cat.name)"
            class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
          />
          <label :for="`cat-${cat.id}`" class="cursor-pointer select-none text-[13px] flex-1 leading-snug">
            {{ cat.name }}
          </label>
        </div>
      </div>

      <!-- + Add New Category Link & Form -->
      <div>
        <button
          type="button"
          @click="showAddCategory = !showAddCategory"
          class="text-[#2271b1] hover:underline flex items-center gap-1 text-[13px] cursor-pointer"
        >
          <span>+ + Add New Category</span>
        </button>

        <div v-if="showAddCategory" class="mt-2.5 space-y-2.5 p-3 bg-[#f6f7f7] border border-[#dcdcde] rounded-[3px] dark:bg-slate-800/60">
          <div>
            <label class="block text-xs font-medium text-[#1d2327] mb-1 dark:text-white">New Category Name</label>
            <input
              type="text"
              v-model="newCategoryName"
              placeholder="e.g. Inovasi Material"
              class="w-full border border-[#8c8f94] rounded-[3px] px-2 py-1 text-xs bg-white text-[#2c3338] outline-none focus:border-[#2271b1] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
              @keyup.enter="addNewCategory"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1d2327] mb-1 dark:text-white">Parent Category</label>
            <select
              v-model="newCategoryParent"
              class="w-full border border-[#8c8f94] rounded-[3px] px-2 py-1 text-xs bg-white text-[#2c3338] outline-none focus:border-[#2271b1] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
            >
              <option :value="null">— Parent Category —</option>
              <option v-for="c in postStore.categories" :key="c.id" :value="c.id">
                {{ c.name }}
              </option>
            </select>
          </div>

          <button
            type="button"
            @click="addNewCategory"
            class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] text-xs px-3 py-1 rounded-[3px] cursor-pointer dark:bg-slate-800/60 dark:hover:bg-slate-800"
          >
            Add New Category
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
