<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    totalItems: number
    currentPage: number
    pageSize: number
    pageSizeOptions?: number[]
  }>(),
  {
    pageSizeOptions: () => [10, 25, 50],
  }
)

const emit = defineEmits<{
  (e: 'update:currentPage', value: number): void
  (e: 'update:pageSize', value: number): void
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.totalItems / props.pageSize)))

const safePage = computed(() => Math.min(Math.max(1, props.currentPage), totalPages.value))

const rangeLabel = computed(() => {
  if (!props.totalItems) return '0 data'
  const start = (safePage.value - 1) * props.pageSize + 1
  const end = Math.min(safePage.value * props.pageSize, props.totalItems)
  return `${start}–${end} dari ${props.totalItems}`
})

const visiblePages = computed(() => {
  const total = totalPages.value
  const current = safePage.value
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  const start = Math.max(1, Math.min(current - 2, total - 4))
  return Array.from({ length: 5 }, (_, i) => start + i)
})

function goTo(page: number) {
  const next = Math.min(Math.max(1, page), totalPages.value)
  if (next !== props.currentPage) emit('update:currentPage', next)
}

function onPageSizeChange(e: Event) {
  const val = Number((e.target as HTMLSelectElement).value) || 10
  emit('update:pageSize', val)
  emit('update:currentPage', 1)
}
</script>

<template>
  <div class="px-4 py-2.5 border-t border-[#E0E5EB] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
    <div class="flex items-center gap-2.5">
      <span class="tabular-nums">{{ rangeLabel }}</span>
      <select
        :value="pageSize"
        @change="onPageSizeChange"
        class="corp-select py-1 px-2 text-xs text-slate-800 dark:text-slate-100"
      >
        <option v-for="opt in pageSizeOptions" :key="opt" :value="opt">{{ opt }} / hal</option>
      </select>
    </div>

    <div class="flex items-center gap-1">
      <button
        type="button"
        :disabled="safePage <= 1"
        @click="goTo(safePage - 1)"
        class="p-1.5 rounded border border-[#E0E5EB] dark:border-slate-700 hover:bg-[#F3F5F7] dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none"
        title="Sebelumnya"
      >
        <ChevronLeft class="w-3.5 h-3.5" />
      </button>

      <button
        v-for="p in visiblePages"
        :key="p"
        type="button"
        @click="goTo(p)"
        :class="[
          'min-w-[28px] h-7 px-2 rounded text-xs font-medium tabular-nums transition-colors',
          p === safePage
            ? 'bg-[#D62828] text-white border border-[#D62828]'
            : 'border border-[#E0E5EB] dark:border-slate-700 hover:bg-[#F3F5F7] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300',
        ]"
      >
        {{ p }}
      </button>

      <button
        type="button"
        :disabled="safePage >= totalPages"
        @click="goTo(safePage + 1)"
        class="p-1.5 rounded border border-[#E0E5EB] dark:border-slate-700 hover:bg-[#F3F5F7] dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none"
        title="Berikutnya"
      >
        <ChevronRight class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>
