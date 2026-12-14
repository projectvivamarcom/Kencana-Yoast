<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Search, ChevronDown, X, Plus } from 'lucide-vue-next'

export interface SelectOption {
  value: number | string
  label: string
  sublabel?: string
}

const props = withDefaults(defineProps<{
  modelValue: number | string | null | undefined
  options: SelectOption[]
  placeholder?: string
  searchPlaceholder?: string
  loading?: boolean
  disabled?: boolean
  showSearchButton?: boolean
  allowManual?: boolean
  manualLabel?: string
  manualPlaceholder?: string
}>(), {
  placeholder: 'Pilih...',
  searchPlaceholder: 'Ketik kata kunci...',
  loading: false,
  disabled: false,
  showSearchButton: true,
  allowManual: false,
  manualLabel: 'Lainnya (Tambah Manual)',
  manualPlaceholder: 'Masukkan nilai baru...',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | string | null): void
  (e: 'search', query: string): void
  (e: 'add-manual', payload: { value: string; label: string }): void
}>()

const rootRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const query = ref('')
const showManualForm = ref(false)
const manualValue = ref('')
const manualSubLabel = ref('')

function submitManual() {
  const val = manualValue.value.trim()
  if (!val) return
  emit('add-manual', { value: val, label: manualSubLabel.value.trim() })
  manualValue.value = ''
  manualSubLabel.value = ''
  showManualForm.value = false
  isOpen.value = false
}

const selectedOption = computed(() =>
  props.options.find((o) => String(o.value) === String(props.modelValue ?? ''))
)

const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.options
  return props.options.filter(
    (o) => o.label.toLowerCase().includes(q) || (o.sublabel && o.sublabel.toLowerCase().includes(q))
  )
})

function toggle() {
  if (props.disabled) return
  isOpen.value = !isOpen.value
}

function select(opt: SelectOption) {
  emit('update:modelValue', opt.value)
  isOpen.value = false
}

function clear() {
  emit('update:modelValue', null)
  query.value = ''
}

function triggerSearch() {
  if (!isOpen.value) isOpen.value = true
  emit('search', query.value.trim())
}

function onOutsideClick(e: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}

watch(isOpen, (open) => {
  if (open && props.options.length === 0) emit('search', query.value.trim())
})

onMounted(() => document.addEventListener('click', onOutsideClick))
onUnmounted(() => document.removeEventListener('click', onOutsideClick))
</script>

<template>
  <div ref="rootRef" class="relative">
    <div
      @click="toggle"
      :class="[
        'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer',
        disabled
          ? 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
          : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
      ]"
    >
      <div class="truncate flex-1">
        <span v-if="selectedOption" class="font-medium">{{ selectedOption.label }}</span>
        <span v-else class="text-slate-400">{{ placeholder }}</span>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button
          v-if="selectedOption && !disabled"
          type="button"
          @click.stop="clear"
          class="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600"
          title="Kosongkan"
        >
          <X class="w-3.5 h-3.5" />
        </button>
        <ChevronDown class="w-4 h-4 text-slate-400" />
      </div>
    </div>

    <div
      v-if="isOpen"
      class="absolute z-50 mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden"
    >
      <div class="p-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
        <input
          v-model="query"
          type="text"
          :placeholder="searchPlaceholder"
          @keydown.enter.prevent="triggerSearch"
          class="flex-1 px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#C8102E]"
        />
        <button
          v-if="showSearchButton"
          type="button"
          @click="triggerSearch"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#C8102E] hover:bg-red-700 text-white text-xs font-medium shrink-0"
        >
          <Search class="w-3.5 h-3.5" />
          <span>Search</span>
        </button>
      </div>

      <div class="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
        <!-- Opsi Lainnya paling atas untuk tambah manual -->
        <div v-if="allowManual" class="bg-slate-50/80 dark:bg-slate-800/60">
          <button
            v-if="!showManualForm"
            type="button"
            @click.stop="showManualForm = true"
            class="w-full text-left px-3 py-2 text-xs font-semibold text-[#C8102E] hover:bg-red-50/70 dark:hover:bg-red-950/30 flex items-center gap-1.5"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>{{ manualLabel }}</span>
          </button>
          <div v-else class="p-2.5 space-y-1.5" @click.stop>
            <input
              v-model="manualValue"
              type="text"
              :placeholder="manualPlaceholder"
              class="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              v-model="manualSubLabel"
              type="text"
              placeholder="Label / Cabang (opsional)"
              class="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <div class="flex justify-end gap-1.5">
              <button type="button" @click="showManualForm = false" class="px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700">Batal</button>
              <button type="button" @click="submitManual" class="px-2.5 py-1 text-[11px] rounded bg-[#C8102E] text-white font-semibold">Simpan &amp; Pilih</button>
            </div>
          </div>
        </div>

        <div v-if="loading" class="p-3 text-center text-xs text-slate-400">Memuat data...</div>
        <div v-else-if="filteredOptions.length === 0" class="p-3 text-center text-xs text-slate-400">
          Data tidak ditemukan.
        </div>
        <button
          v-else
          v-for="opt in filteredOptions"
          :key="opt.value"
          type="button"
          @click="select(opt)"
          :class="[
            'w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors',
            String(opt.value) === String(modelValue ?? '') ? 'bg-red-50/70 dark:bg-red-950/30 text-[#C8102E] font-semibold' : 'text-slate-700 dark:text-slate-200'
          ]"
        >
          <div class="truncate">{{ opt.label }}</div>
          <div v-if="opt.sublabel" class="text-[11px] text-slate-400 truncate">{{ opt.sublabel }}</div>
        </button>
      </div>
    </div>
  </div>
</template>
