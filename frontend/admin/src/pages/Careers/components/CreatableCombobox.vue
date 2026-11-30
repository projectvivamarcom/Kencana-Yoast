<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { Check, ChevronDown, Plus, X } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: string[]
    placeholder?: string
    label?: string
    required?: boolean
    allowCustom?: boolean
  }>(),
  {
    placeholder: 'Pilih opsi yang ada atau ketik baru lalu tekan Enter...',
    label: '',
    required: false,
    allowCustom: true,
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'addNew', value: string): void
}>()

const isOpen = ref(false)
const searchQuery = ref('')
const highlightedIndex = ref(-1)
const containerRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

// Sync search query when modelValue changes externally
watch(
  () => props.modelValue,
  (newVal) => {
    if (!isOpen.value) {
      searchQuery.value = newVal || ''
    }
  },
  { immediate: true }
)

// Filtered options based on user typing
const filteredOptions = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) {
    return props.options
  }
  return props.options.filter((opt) => opt.toLowerCase().includes(query))
})

// Check if user query is completely new (not in existing options)
const isNewOption = computed(() => {
  if (!props.allowCustom) return false
  const query = searchQuery.value.trim()
  if (!query) return false
  return !props.options.some((opt) => opt.toLowerCase() === query.toLowerCase())
})

function toggleDropdown() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    highlightedIndex.value = -1
    nextTick(() => inputRef.value?.focus())
  }
}

function openDropdown() {
  if (!isOpen.value) {
    isOpen.value = true
    highlightedIndex.value = -1
  }
}

function selectOption(option: string) {
  emit('update:modelValue', option)
  searchQuery.value = option
  isOpen.value = false
  highlightedIndex.value = -1
}

function addNewOption() {
  const trimmed = searchQuery.value.trim()
  if (!trimmed) return

  emit('addNew', trimmed)
  emit('update:modelValue', trimmed)
  isOpen.value = false
  highlightedIndex.value = -1
}

function clearSelection(event?: MouseEvent) {
  if (event) event.stopPropagation()
  emit('update:modelValue', '')
  searchQuery.value = ''
  highlightedIndex.value = -1
  nextTick(() => inputRef.value?.focus())
}

function onInput(e: Event) {
  const val = (e.target as HTMLInputElement).value
  searchQuery.value = val
  if (!isOpen.value) {
    isOpen.value = true
  }
  highlightedIndex.value = -1
}

function onKeyDown(e: KeyboardEvent) {
  if (!isOpen.value) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') {
      isOpen.value = true
      return
    }
  }

  // Calculate total navigable items
  const hasAddRow = isNewOption.value
  const totalItems = filteredOptions.value.length + (hasAddRow ? 1 : 0)

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (totalItems > 0) {
      highlightedIndex.value = (highlightedIndex.value + 1) % totalItems
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (totalItems > 0) {
      highlightedIndex.value = (highlightedIndex.value - 1 + totalItems) % totalItems
    }
  } else if (e.key === 'Enter') {
    e.preventDefault()
    if (hasAddRow && highlightedIndex.value === 0) {
      addNewOption()
    } else {
      const optionIndex = hasAddRow ? highlightedIndex.value - 1 : highlightedIndex.value
      if (optionIndex >= 0 && optionIndex < filteredOptions.value.length) {
        selectOption(filteredOptions.value[optionIndex])
      } else if (hasAddRow) {
        addNewOption()
      } else if (filteredOptions.value.length > 0) {
        selectOption(filteredOptions.value[0])
      }
    }
  } else if (e.key === 'Escape') {
    isOpen.value = false
    highlightedIndex.value = -1
  }
}

// Close on outside click
function handleClickOutside(event: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(event.target as Node)) {
    isOpen.value = false
    highlightedIndex.value = -1
    searchQuery.value = props.modelValue || ''
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div ref="containerRef" class="relative w-full text-xs">
    <!-- Optional Label -->
    <label v-if="label" class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
      {{ label }}
      <span v-if="required" class="text-red-600">*</span>
    </label>

    <!-- Combobox Input Box -->
    <div
      class="relative flex items-center w-full border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 transition-all duration-150 focus-within:ring-2 focus-within:ring-red-500 focus-within:border-red-500"
      :class="{ 'ring-2 ring-red-500 border-red-500': isOpen }"
    >
      <input
        ref="inputRef"
        type="text"
        :value="searchQuery"
        :placeholder="placeholder"
        :required="required && !modelValue"
        @input="onInput"
        @focus="openDropdown"
        @keydown="onKeyDown"
        class="w-full pl-3 pr-16 py-2 text-xs text-gray-800 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 bg-transparent rounded-lg outline-none"
      />

      <!-- Right Action Buttons -->
      <div class="absolute right-2 flex items-center space-x-1 text-gray-400 dark:text-slate-500">
        <!-- Clear Button -->
        <button
          v-if="searchQuery || modelValue"
          type="button"
          @click="clearSelection"
          class="p-1 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
          title="Hapus pilihan"
        >
          <X class="w-3.5 h-3.5" />
        </button>

        <!-- Toggle Chevron -->
        <button
          type="button"
          @click="toggleDropdown"
          class="p-1 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
        >
          <ChevronDown
            class="w-4 h-4 transition-transform duration-200"
            :class="{ 'rotate-180 text-red-600': isOpen }"
          />
        </button>
      </div>
    </div>

    <!-- Dropdown Menu -->
    <div
      v-if="isOpen"
      class="absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto bg-white dark:bg-slate-900 rounded-lg shadow-xl dark:shadow-2xl border border-gray-200 dark:border-slate-800 py-1.5 animate-in fade-in zoom-in-95 duration-150"
    >
      <!-- "Add New Option" Action Row -->
      <div
        v-if="isNewOption"
        @click="addNewOption"
        class="px-3 py-2 cursor-pointer flex items-center space-x-2 text-xs border-b border-gray-100 dark:border-slate-800 bg-red-50/50 dark:bg-red-950/40 hover:bg-red-100/70 dark:hover:bg-red-900/50 transition-colors"
        :class="{ 'bg-red-100 dark:bg-red-900/60 text-red-800 dark:text-red-200 font-semibold': highlightedIndex === 0 }"
      >
        <div class="w-5 h-5 rounded bg-red-600 text-white flex items-center justify-center shrink-0">
          <Plus class="w-3.5 h-3.5" />
        </div>
        <div class="flex-1 truncate">
          <span class="text-gray-600 dark:text-slate-300">Tambah baru: </span>
          <span class="font-semibold text-red-700 dark:text-red-400">"{{ searchQuery.trim() }}"</span>
        </div>
        <span class="text-[10px] text-gray-400 dark:text-slate-500 font-medium">Tekan Enter ↵</span>
      </div>

      <!-- Existing Options List -->
      <div v-if="filteredOptions.length > 0">
        <div
          v-for="(option, idx) in filteredOptions"
          :key="option"
          @click="selectOption(option)"
          class="px-3 py-2 cursor-pointer flex items-center justify-between text-xs hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-800 dark:text-slate-200 transition-colors"
          :class="{
            'bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white font-semibold': (isNewOption ? highlightedIndex === idx + 1 : highlightedIndex === idx),
            'text-red-600 dark:text-red-400 font-semibold bg-red-50/30 dark:bg-red-950/40': option === modelValue
          }"
        >
          <span class="truncate">{{ option }}</span>
          <Check v-if="option === modelValue" class="w-3.5 h-3.5 text-red-600 shrink-0 ml-2" />
        </div>
      </div>

      <!-- No Matching Results Notice -->
      <div
        v-else-if="!isNewOption"
        class="px-4 py-4 text-center text-gray-400 dark:text-slate-500 text-xs italic"
      >
        Tidak ada opsi yang cocok
      </div>
    </div>
  </div>
</template>
