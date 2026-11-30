<script setup lang="ts">
import { ref } from 'vue'
import {
  FileText,
  Trash2,
  Copy,
  Check,
  CheckSquare,
  Square,
  ExternalLink,
  AlertCircle
} from 'lucide-vue-next'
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

const copiedId = ref<number | null>(null)

const copyUrl = async (e: MouseEvent, item: MediaItem) => {
  e.stopPropagation()
  if (item.url) {
    try {
      await navigator.clipboard.writeText(item.url)
      copiedId.value = item.id
      setTimeout(() => {
        copiedId.value = null
      }, 2000)
    } catch {
      // fallback
    }
  }
}

const onRemove = (e: MouseEvent, item: MediaItem) => {
  e.stopPropagation()
  if (confirm(`Apakah Anda yakin ingin menghapus "${item.title}"?`)) {
    emit('remove', item.id)
  }
}

const handleImgError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = '/images/petaa-cabang.svg'
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded shadow-xs overflow-hidden">
    <!-- Empty state -->
    <div
      v-if="mediaItems.length === 0"
      class="p-12 text-center text-gray-500 dark:text-slate-400"
    >
      <AlertCircle class="w-10 h-10 text-gray-300 mx-auto mb-2" />
      <p class="font-medium text-sm text-gray-700 dark:text-slate-300">Tidak ada media yang ditemukan</p>
      <p class="text-xs text-gray-400 mt-1">Coba sesuaikan kata kunci pencarian atau filter tipe file.</p>
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto">
      <table class="w-full text-left text-xs border-collapse">
        <thead>
          <tr class="bg-gray-50 dark:bg-slate-850 border-b border-wp-border dark:border-slate-800 text-gray-700 dark:text-slate-300 font-semibold select-none">
            <th v-if="isBulkMode" class="w-10 py-2.5 px-3 text-center">
              <span class="sr-only">Select</span>
            </th>
            <th class="py-2.5 px-3">File</th>
            <th class="py-2.5 px-3">Tipe</th>
            <th class="py-2.5 px-3">Ukuran</th>
            <th class="py-2.5 px-3">Dimensi</th>
            <th class="py-2.5 px-3">Tanggal Unggah</th>
            <th class="py-2.5 px-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-slate-800/60">
          <tr
            v-for="item in mediaItems"
            :key="item.id"
            @click="emit('inspect', item)"
            class="hover:bg-blue-50/30 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
            :class="{ 'bg-blue-50/50': selectedIds?.includes(item.id) }"
          >
            <!-- Checkbox Column -->
            <td v-if="isBulkMode" class="py-2.5 px-3 text-center" @click.stop="emit('toggleSelect', item.id)">
              <div class="flex items-center justify-center">
                <CheckSquare v-if="selectedIds?.includes(item.id)" class="w-4 h-4 text-[#2271b1]" />
                <Square v-else class="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
              </div>
            </td>

            <!-- File Thumbnail + Details -->
            <td class="py-2.5 px-3">
              <div class="flex items-center space-x-3">
                <div class="w-12 h-12 rounded border border-gray-200 overflow-hidden bg-gray-100 shrink-0 flex items-center justify-center dark:bg-slate-800 dark:border-slate-700/80">
                  <img
                    v-if="item.fileType === 'image'"
                    :src="item.url"
                    :alt="item.title"
                    class="w-full h-full object-cover"
                    @error="handleImgError"
                  />
                  <FileText v-else class="w-6 h-6 text-gray-400" />
                </div>
                <div class="min-w-0 max-w-xs sm:max-w-md">
                  <p class="font-semibold text-gray-800 truncate group-hover:text-[#2271b1] transition-colors dark:text-slate-100">
                    {{ item.title }}
                  </p>
                  <p class="text-[11px] text-gray-400 truncate">{{ item.filename }}</p>
                </div>
              </div>
            </td>

            <!-- File Type -->
            <td class="py-2.5 px-3 text-gray-600 uppercase font-medium text-[11px] dark:text-slate-300">
              {{ item.fileType || 'Doc' }}
            </td>

            <!-- Size -->
            <td class="py-2.5 px-3 text-gray-600 whitespace-nowrap dark:text-slate-300">
              {{ item.size }}
            </td>

            <!-- Dimensions -->
            <td class="py-2.5 px-3 text-gray-500 whitespace-nowrap text-[11px] dark:text-slate-400">
              {{ item.dimensions || '—' }}
            </td>

            <!-- Date -->
            <td class="py-2.5 px-3 text-gray-500 whitespace-nowrap dark:text-slate-400">
              {{ item.date }}
            </td>

            <!-- Actions -->
            <td class="py-2.5 px-3 text-right whitespace-nowrap" @click.stop>
              <div class="flex items-center justify-end space-x-1">
                <!-- Copy URL -->
                <button
                  type="button"
                  @click="copyUrl($event, item)"
                  class="p-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white"
                  :title="copiedId === item.id ? 'URL Tersalin!' : 'Salin URL Media'"
                >
                  <Check v-if="copiedId === item.id" class="w-3.5 h-3.5 text-emerald-600" />
                  <Copy v-else class="w-3.5 h-3.5" />
                </button>

                <!-- Open full size -->
                <a
                  :href="item.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="p-1 text-gray-500 hover:text-[#2271b1] hover:bg-gray-100 rounded transition-colors dark:hover:bg-slate-800 dark:text-slate-400"
                  title="Lihat file asli"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                </a>

                <!-- Delete -->
                <button
                  type="button"
                  @click="onRemove($event, item)"
                  class="p-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors dark:hover:bg-red-950/60"
                  title="Hapus media"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
