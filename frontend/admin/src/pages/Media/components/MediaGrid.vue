<script setup lang="ts">
import { Trash2, FileText, Check, AlertCircle } from 'lucide-vue-next'
import type { MediaItem } from '../types/media.types'

const props = defineProps<{
  mediaItems: MediaItem[]
  isBulkMode?: boolean
  selectedIds?: number[]
}>()

const emit = defineEmits<{
  (e: 'remove', id: number): void
  (e: 'inspect', item: MediaItem): void
  (e: 'toggleSelect', id: number): void
}>()

const onItemClick = (item: MediaItem) => {
  if (props.isBulkMode) {
    emit('toggleSelect', item.id)
  } else {
    emit('inspect', item)
  }
}

const onRemoveClick = (e: MouseEvent, item: MediaItem) => {
  e.stopPropagation()
  if (confirm(`Apakah Anda yakin ingin menghapus "${item.title}"?`)) {
    emit('remove', item.id)
  }
}

const handleImgError = (e: Event) => {
  const target = e.target as HTMLImageElement
  // Fallback to local SVG asset so broken images never show up
  target.src = '/images/petaa-cabang.svg'
}
</script>

<template>
  <div>
    <!-- Empty state -->
    <div
      v-if="mediaItems.length === 0"
      class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded p-12 text-center text-gray-500 shadow-xs dark:text-slate-400"
    >
      <AlertCircle class="w-10 h-10 text-gray-300 mx-auto mb-2" />
      <p class="font-medium text-sm text-gray-700 dark:text-slate-300">Tidak ada media yang ditemukan</p>
      <p class="text-xs text-gray-400 mt-1">Coba sesuaikan kata kunci pencarian atau filter tipe file.</p>
    </div>

    <!-- Media Grid -->
    <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      <div 
        v-for="item in mediaItems" 
        :key="item.id"
        @click="onItemClick(item)"
        :class="[
          'bg-white dark:bg-slate-900 border rounded shadow-xs overflow-hidden group transition-all cursor-pointer relative select-none',
          selectedIds?.includes(item.id)
            ? 'border-[#2271b1] ring-2 ring-[#2271b1]/40'
            : 'border-wp-border hover:border-[#2271b1] hover:shadow-md'
        ]"
      >
        <!-- Selection Checkbox Badge in Bulk Mode -->
        <div
          v-if="isBulkMode"
          class="absolute top-2 left-2 z-10 w-5 h-5 rounded border flex items-center justify-center transition-colors shadow-sm"
          :class="[
            selectedIds?.includes(item.id)
              ? 'bg-[#2271b1] border-[#2271b1] text-white'
              : 'bg-white/90 border-gray-400 text-transparent hover:border-[#2271b1]'
          ]"
        >
          <Check class="w-3.5 h-3.5" />
        </div>

        <!-- Thumbnail / Document Preview -->
        <div class="aspect-square bg-gray-100 dark:bg-slate-800 overflow-hidden relative flex items-center justify-center">
          <img 
            v-if="item.fileType === 'image'"
            :src="item.url" 
            :alt="item.alt_text || item.altText || item.title" 
            loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            @error="handleImgError"
          />
          <div v-else class="flex flex-col items-center justify-center p-3 text-gray-400">
            <FileText class="w-10 h-10 mb-1 text-gray-400 group-hover:text-[#2271b1] transition-colors" />
            <span class="text-[10px] font-semibold uppercase text-gray-500 dark:text-slate-400">{{ item.fileType || 'Doc' }}</span>
          </div>

          <!-- Hover Overlay Hint -->
          <div
            v-if="!isBulkMode"
            class="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none"
          >
            <span class="text-white text-[11px] font-medium bg-black/60 px-2 py-1 rounded">
              Detail Media
            </span>
          </div>

          <!-- Delete button on hover -->
          <button 
            v-if="!isBulkMode"
            @click="onRemoveClick($event, item)"
            class="absolute top-1.5 right-1.5 bg-black/60 hover:bg-rose-600 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
            title="Hapus media"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Caption info -->
        <div class="p-2 text-xs bg-white dark:bg-slate-900">
          <p class="font-medium text-gray-800 dark:text-slate-100 truncate" :title="item.title">{{ item.title }}</p>
          <div class="flex justify-between text-[10px] text-gray-400 mt-1">
            <span>{{ item.date }}</span>
            <span>{{ item.size }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
