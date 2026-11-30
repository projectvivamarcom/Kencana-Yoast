<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, CheckCircle2, AlertCircle } from 'lucide-vue-next'
import { useMedia } from './composables/useMedia'
import type { MediaItem } from './types/media.types'
import PageHeader from '../../components/common/PageHeader.vue'
import MediaToolbar from './components/MediaToolbar.vue'
import MediaGrid from './components/MediaGrid.vue'
import MediaList from './components/MediaList.vue'
import MediaUploadDropzone from './components/MediaUploadDropzone.vue'
import MediaDetailsModal from './components/MediaDetailsModal.vue'

const route = useRoute()
const router = useRouter()
const {
  mediaItems,
  isLoading,
  isUploading,
  error,
  uploadFiles,
  removeMedia,
  bulkRemoveMedia,
  updateMedia
} = useMedia()

// View Mode: 'grid' | 'list'
const viewMode = ref<'grid' | 'list'>('grid')

// Upload Dropzone Toggle
const showUploadDropzone = ref(false)

// Bulk Selection
const isBulkMode = ref(false)
const selectedIds = ref<number[]>([])

// Filters
const filterType = ref('all')
const filterDate = ref('all')
const searchQuery = ref('')

// Details Modal
const showDetailsModal = ref(false)
const inspectingItem = ref<MediaItem | null>(null)

// Notifications
const notification = ref<{ type: 'success' | 'error'; message: string } | null>(null)

const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
  notification.value = { type, message }
  setTimeout(() => {
    notification.value = null
  }, 4000)
}

function openUpload() {
  showUploadDropzone.value = true
}

onMounted(() => {
  if (route.query.action === 'upload') {
    openUpload()
    router.replace({ query: { ...route.query, action: undefined } })
  }
  window.addEventListener('kencana:open-upload-media', openUpload)
})

onUnmounted(() => {
  window.removeEventListener('kencana:open-upload-media', openUpload)
})

watch(() => route.query.action, (action: any) => {
  if (action === 'upload') {
    openUpload()
    router.replace({ query: { ...route.query, action: undefined } })
  }
})

// Filtered Media Items
const filteredMediaItems = computed(() => {
  return mediaItems.value.filter((item) => {
    // 1. Type filter
    if (filterType.value !== 'all') {
      const itemType = (item.file_type || item.fileType || '').toLowerCase()
      if (filterType.value === 'image' && itemType !== 'image') return false
      if (filterType.value === 'document' && itemType !== 'document') return false
      if (filterType.value === 'audio' && itemType !== 'audio') return false
      if (filterType.value === 'video' && itemType !== 'video') return false
    }

    // 2. Date filter (e.g. "September 2026")
    if (filterDate.value !== 'all') {
      const itemDate = item.date || ''
      if (!itemDate.toLowerCase().includes(filterDate.value.toLowerCase())) {
        return false
      }
    }

    // 3. Search query
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      const matchTitle = (item.title || '').toLowerCase().includes(q)
      const matchFilename = (item.filename || '').toLowerCase().includes(q)
      const matchAlt = (item.alt_text || item.altText || '').toLowerCase().includes(q)
      const matchDesc = (item.description || '').toLowerCase().includes(q)
      if (!matchTitle && !matchFilename && !matchAlt && !matchDesc) return false
    }

    return true
  })
})

// Handlers
const handleUpload = async (files: File[]) => {
  const uploaded = await uploadFiles(files)
  if (uploaded.length > 0) {
    showNotification(`${uploaded.length} file berhasil diunggah ke Media Library!`, 'success')
  }
}

const handleInspect = (item: MediaItem) => {
  inspectingItem.value = item
  showDetailsModal.value = true
}

const handleRemove = async (id: number) => {
  await removeMedia(id)
  selectedIds.value = selectedIds.value.filter(selId => selId !== id)
  if (inspectingItem.value?.id === id) {
    showDetailsModal.value = false
    inspectingItem.value = null
  }
  showNotification('File media berhasil dihapus secara permanen.', 'success')
}

const handleUpdate = async (id: number, patch: Partial<MediaItem>) => {
  await updateMedia(id, patch)
  if (inspectingItem.value?.id === id) {
    inspectingItem.value = { ...inspectingItem.value, ...patch }
  }
}

// Bulk Selection Handlers
const toggleBulkMode = () => {
  isBulkMode.value = !isBulkMode.value
  if (!isBulkMode.value) {
    selectedIds.value = []
  }
}

const toggleSelect = (id: number) => {
  const idx = selectedIds.value.indexOf(id)
  if (idx !== -1) {
    selectedIds.value.splice(idx, 1)
  } else {
    selectedIds.value.push(id)
  }
}

const selectAll = () => {
  selectedIds.value = filteredMediaItems.value.map(m => m.id)
}

const deselectAll = () => {
  selectedIds.value = []
}

const deleteSelected = async () => {
  if (selectedIds.value.length === 0) return
  if (confirm(`Apakah Anda yakin ingin menghapus ${selectedIds.value.length} media terpilih secara permanen?`)) {
    const count = await bulkRemoveMedia(selectedIds.value)
    selectedIds.value = []
    isBulkMode.value = false
    showNotification(`${count} file media berhasil dihapus secara permanen.`, 'success')
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- 1. PAGE HEADER -->
    <PageHeader title="Media Library">
      <template #actions>
        <button
          type="button"
          @click="showUploadDropzone = !showUploadDropzone"
          class="wp-btn-primary text-xs py-1.5 px-3 flex items-center space-x-1.5 cursor-pointer shadow-2xs"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>{{ showUploadDropzone ? 'Tutup Unggah' : 'Add New Media File' }}</span>
        </button>
      </template>
    </PageHeader>

    <!-- Notification Toast / Banner -->
    <div
      v-if="notification"
      :class="[
        'flex items-center space-x-2 p-3 rounded text-xs border animate-in fade-in slide-in-from-top-2 duration-200',
        notification.type === 'success'
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
          : 'bg-rose-50 text-rose-800 border-rose-200'
      ]"
    >
      <CheckCircle2 v-if="notification.type === 'success'" class="w-4 h-4 text-emerald-600 shrink-0" />
      <AlertCircle v-else class="w-4 h-4 text-rose-600 shrink-0" />
      <span>{{ notification.message }}</span>
    </div>

    <!-- 2. COLLAPSIBLE UPLOAD DROPZONE -->
    <MediaUploadDropzone
      v-if="showUploadDropzone"
      :is-uploading="isUploading"
      @upload="handleUpload"
      @close="showUploadDropzone = false"
    />

    <!-- 3. WORDPRESS MEDIA TOOLBAR -->
    <MediaToolbar
      v-model:view-mode="viewMode"
      v-model:filter-type="filterType"
      v-model:filter-date="filterDate"
      v-model:search-query="searchQuery"
      :media-items="filteredMediaItems"
      :is-bulk-mode="isBulkMode"
      :selected-ids="selectedIds"
      @toggle-bulk-mode="toggleBulkMode"
      @select-all="selectAll"
      @deselect-all="deselectAll"
      @delete-selected="deleteSelected"
    />

    <!-- 4. MEDIA VIEW (GRID OR LIST) -->
    <div v-if="isLoading" class="p-12 text-center text-gray-500 bg-white rounded border border-wp-border dark:bg-slate-900 dark:text-slate-400">
      <div class="inline-block w-6 h-6 border-2 border-[#2271b1] border-t-transparent rounded-full animate-spin mb-2" />
      <p class="text-xs">Memuat berkas media...</p>
    </div>

    <template v-else>
      <!-- Grid View -->
      <MediaGrid
        v-if="viewMode === 'grid'"
        :media-items="filteredMediaItems"
        :is-bulk-mode="isBulkMode"
        :selected-ids="selectedIds"
        @inspect="handleInspect"
        @remove="handleRemove"
        @toggle-select="toggleSelect"
      />

      <!-- List View -->
      <MediaList
        v-else
        :media-items="filteredMediaItems"
        :is-bulk-mode="isBulkMode"
        :selected-ids="selectedIds"
        @inspect="handleInspect"
        @remove="handleRemove"
        @toggle-select="toggleSelect"
      />
    </template>

    <!-- 5. ATTACHMENT DETAILS MODAL -->
    <MediaDetailsModal
      :show="showDetailsModal"
      :item="inspectingItem"
      :items="filteredMediaItems"
      @close="showDetailsModal = false"
      @update="handleUpdate"
      @remove="handleRemove"
      @select="item => inspectingItem = item"
    />
  </div>
</template>
