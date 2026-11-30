<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X,
  Check,
  UploadCloud,
  FileText,
  Trash2,
  Copy,
  CheckCheck,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Crop,
  ExternalLink,
  Download
} from 'lucide-vue-next'
import { useMedia } from '../../Media/composables/useMedia'
import type { MediaItem } from '../../Media/types/media.types'
import ImageEditorModal from '../../Media/components/ImageEditorModal.vue'

const props = defineProps<{
  show: boolean
  title?: string
  buttonText?: string
  initialAction?: string
  initialUrl?: string
}>()

const showImageEditor = ref(false)
const isSaving = ref(false)
const saveMessage = ref('')
let debounceTimer: any = null

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'insert', data: {
    item: MediaItem
    align: 'center' | 'left' | 'right' | 'none'
    linkTo: 'none' | 'media' | 'custom'
    customUrl?: string
    size: 'full' | 'large' | 'medium' | 'thumbnail'
    alt: string
    title: string
    caption: string
    description: string
  }): void
}>()

const {
  mediaItems,
  removeMedia,
  addMedia,
  updateMedia,
  uploadFiles: uploadFilesService,
  isUploading
} = useMedia()

// Modal Tabs & View Mode
const activeTab = ref<'upload' | 'library'>('library')
const activeAction = ref(props.initialAction || 'add_media')
const viewMode = ref<'grid' | 'list'>('grid')

// Filters
const filterType = ref('all')
const filterDate = ref('all')
const searchQuery = ref('')

// Selected Item & Display Options
const selectedId = ref<number | null>(1) // Default to Peta Persebaran Cabang KENCANA (id: 1)
const selectedItem = computed(() => mediaItems.value.find(m => m.id === selectedId.value) || null)

// Attachment display settings
const attachmentAlign = ref<'center' | 'left' | 'right' | 'none'>('center')
const attachmentLinkTo = ref<'none' | 'media' | 'custom'>('none')
const customLinkUrl = ref('')
const attachmentSize = ref<'full' | 'large' | 'medium' | 'thumbnail'>('full')

// Editable metadata for current selected item
const editAltText = ref('')
const editTitle = ref('')
const editCaption = ref('')
const editDescription = ref('')
const isCopied = ref(false)

// Filtered Media Library list
const filteredItems = computed(() => {
  return mediaItems.value.filter(item => {
    // Filter type
    if (filterType.value !== 'all') {
      const type = (item.file_type || item.fileType || '').toLowerCase()
      if (filterType.value === 'image' && type !== 'image') return false
      if (filterType.value === 'document' && type !== 'document') return false
      if (filterType.value === 'audio' && type !== 'audio') return false
      if (filterType.value === 'video' && type !== 'video') return false
    }

    // Filter date
    if (filterDate.value !== 'all') {
      if (!item.date.toLowerCase().includes(filterDate.value.toLowerCase())) return false
    }

    // Search query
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

// Navigation between items in filtered list
const currentIndex = computed(() => {
  if (!selectedId.value) return -1
  return filteredItems.value.findIndex(m => m.id === selectedId.value)
})
const hasPrev = computed(() => currentIndex.value > 0)
const hasNext = computed(() => currentIndex.value !== -1 && currentIndex.value < filteredItems.value.length - 1)

const goPrev = () => {
  if (hasPrev.value) {
    selectItem(filteredItems.value[currentIndex.value - 1])
  }
}

const goNext = () => {
  if (hasNext.value) {
    selectItem(filteredItems.value[currentIndex.value + 1])
  }
}

watch(() => props.show, (isOpen) => {
  if (isOpen) {
    if (props.initialAction) {
      activeAction.value = props.initialAction
    }
    activeTab.value = 'library'
    if (props.initialUrl) {
      const match = mediaItems.value.find(m => m.url === props.initialUrl || props.initialUrl?.endsWith(m.filename || '---'))
      if (match) {
        selectedId.value = match.id
        return
      }
    }
    if (filteredItems.value.length > 0 && (!selectedId.value || !filteredItems.value.some(m => m.id === selectedId.value))) {
      selectedId.value = filteredItems.value[0].id
    }
  }
})

// Sync selected item fields to editable inputs
watch(
  selectedItem,
  (item) => {
    if (item) {
      editAltText.value = item.alt_text || item.altText || item.title || ''
      editTitle.value = item.title || ''
      editCaption.value = item.caption || ''
      editDescription.value = item.description || ''
    }
  },
  { immediate: true }
)

// Auto-save metadata changes back to store with debounce
const triggerAutoSave = () => {
  if (!selectedId.value) return
  isSaving.value = true
  saveMessage.value = 'Menyimpan...'
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    if (selectedId.value) {
      updateMedia(selectedId.value, {
        altText: editAltText.value,
        alt_text: editAltText.value,
        title: editTitle.value,
        caption: editCaption.value,
        description: editDescription.value
      })
      isSaving.value = false
      saveMessage.value = 'Tersimpan otomatis'
      setTimeout(() => {
        saveMessage.value = ''
      }, 2500)
    }
  }, 400)
}

// Save metadata changes back to store
const onMetadataChange = () => {
  if (selectedId.value) {
    updateMedia(selectedId.value, {
      altText: editAltText.value,
      alt_text: editAltText.value,
      title: editTitle.value,
      caption: editCaption.value,
      description: editDescription.value
    })
  }
}

const onImageEdited = (updatedItem: MediaItem) => {
  updateMedia(updatedItem.id, updatedItem)
  if (selectedId.value === updatedItem.id) {
    editAltText.value = updatedItem.altText || updatedItem.alt_text || updatedItem.title || ''
    editTitle.value = updatedItem.title || ''
    editCaption.value = updatedItem.caption || ''
    editDescription.value = updatedItem.description || ''
  }
}

const confirmDelete = (item: MediaItem) => {
  if (confirm(`Apakah Anda yakin ingin menghapus "${item.title}" secara permanen? File dan link terkait tidak dapat dikembalikan.`)) {
    removeMedia(item.id)
    clearSelection()
  }
}

// Auto-select first item if current selection is invalid
watch(
  filteredItems,
  (items) => {
    if (items.length > 0) {
      if (!selectedId.value || !items.some(m => m.id === selectedId.value)) {
        selectedId.value = items[0].id
      }
    } else {
      selectedId.value = null
    }
  },
  { immediate: true }
)

const selectItem = (item: MediaItem) => {
  selectedId.value = item.id
}

const clearSelection = () => {
  selectedId.value = null
}

const copyFileUrl = async () => {
  if (selectedItem.value?.url) {
    try {
      await navigator.clipboard.writeText(selectedItem.value.url)
      isCopied.value = true
      setTimeout(() => {
        isCopied.value = false
      }, 2000)
    } catch {
      // fallback
    }
  }
}

// File Upload Handler
const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)

const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    uploadFiles(Array.from(target.files))
  }
}

const handleDrop = (e: DragEvent) => {
  isDragging.value = false
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    uploadFiles(Array.from(e.dataTransfer.files))
  }
}

const uploadFiles = async (files: File[]) => {
  const uploaded = await uploadFilesService(files)
  if (uploaded && uploaded.length > 0) {
    selectedId.value = uploaded[0].id
    activeTab.value = 'library'
  }
}

const onImgError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = '/images/petaa-cabang.svg'
}

const availableDates = computed(() => {
  const datesSet = new Set<string>()
  for (const item of mediaItems.value) {
    if (item.date) {
      const parts = item.date.split(' ')
      if (parts.length >= 3) {
        datesSet.add(`${parts[0]} ${parts[2]}`)
      } else {
        datesSet.add(item.date)
      }
    }
  }
  return Array.from(datesSet)
})

// Handle Insert into post
const handleInsert = () => {
  if (!selectedItem.value) return
  onMetadataChange()

  emit('insert', {
    item: selectedItem.value,
    align: attachmentAlign.value,
    linkTo: attachmentLinkTo.value,
    customUrl: customLinkUrl.value,
    size: attachmentSize.value,
    alt: editAltText.value || selectedItem.value.title,
    title: editTitle.value || selectedItem.value.title,
    caption: editCaption.value,
    description: editDescription.value
  })

  emit('close')
}
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 overflow-hidden bg-black/60 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150"
    @click.self="emit('close')"
  >
    <!-- Modal Dialog Window (WordPress Media Modal) -->
    <div
      class="bg-white dark:bg-slate-900 w-full max-w-6xl h-[92vh] max-h-[850px] rounded shadow-2xl flex flex-col overflow-hidden border border-gray-300 dark:border-slate-800 animate-in zoom-in-95 duration-150 text-gray-800 dark:text-slate-100 text-xs"
    >
      <!-- 1. MODAL HEADER -->
      <div class="px-4 py-2.5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-850 shrink-0">
        <h2 class="text-base font-semibold text-gray-800 dark:text-white">
          {{ title || 'Add media' }}
        </h2>
        <button
          type="button"
          @click="emit('close')"
          class="p-1 text-gray-400 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
          title="Close dialog"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- 2. MODAL BODY (Main Content + Details Panel) -->
      <div class="flex-1 flex overflow-hidden min-h-0">
        <!-- MAIN AREA: Tabs & Media Content -->
        <div class="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 overflow-hidden">
          <!-- TABS: Upload Files vs Media Library -->
          <div class="px-5 pt-3 flex items-center space-x-6 border-b border-gray-200 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-850">
            <button
              type="button"
              @click="activeTab = 'upload'"
              class="pb-2.5 text-xs font-medium border-b-2 transition-all cursor-pointer"
              :class="activeTab === 'upload' ? 'border-[#2271b1] dark:border-blue-500 text-[#2271b1] dark:text-blue-400 font-semibold' : 'border-transparent text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'"
            >
              Upload files
            </button>
            <button
              type="button"
              @click="activeTab = 'library'"
              class="pb-2.5 text-xs font-medium border-b-2 transition-all cursor-pointer"
              :class="activeTab === 'library' ? 'border-[#2271b1] dark:border-blue-500 text-[#2271b1] dark:text-blue-400 font-semibold' : 'border-transparent text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'"
            >
              Media Library
            </button>
          </div>

          <!-- TAB 1: UPLOAD FILES -->
          <div
            v-if="activeTab === 'upload'"
            class="flex-1 p-8 flex flex-col items-center justify-center text-center overflow-y-auto"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleDrop"
          >
            <input
              ref="fileInputRef"
              type="file"
              multiple
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,video/*,audio/*"
              class="hidden text-slate-800 dark:text-slate-100"
              @change="handleFileSelect"
            />

            <div
              class="w-full max-w-xl p-10 border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer select-none"
              :class="isDragging ? 'border-[#2271b1] dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 scale-[1.01]' : 'border-gray-300 dark:border-slate-700 hover:border-[#2271b1] hover:bg-gray-50/60 dark:hover:bg-slate-800/60'"
              @click="triggerFileInput"
            >
              <div class="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#2271b1] dark:text-blue-400 flex items-center justify-center mb-4 shadow-2xs">
                <Loader2 v-if="isUploading" class="w-8 h-8 animate-spin" />
                <UploadCloud v-else class="w-8 h-8" />
              </div>
              <h3 class="text-base font-semibold text-gray-800 dark:text-slate-100 mb-1">
                {{ isUploading ? 'Mengunggah file ke Media Library...' : 'Drop files to upload' }}
              </h3>
              <p class="text-xs text-gray-500 dark:text-slate-400 mb-4 max-w-sm">
                Tarik dan lepas file di sini, atau klik tombol di bawah untuk memilih file dari komputer Anda.
              </p>
              <button
                type="button"
                :disabled="isUploading"
                @click.stop="triggerFileInput"
                class="wp-btn-primary py-2 px-5 text-xs font-medium cursor-pointer shadow-xs disabled:opacity-50"
              >
                <span v-if="isUploading">Sedang Mengunggah...</span>
                <span v-else>Select Files</span>
              </button>
              <p class="text-[11px] text-gray-400 dark:text-slate-500 mt-4">
                Maximum upload file size: <strong>50 MB</strong>. Format didukung: JPG, PNG, WEBP, SVG, PDF, DOC, XLS, MP4.
              </p>
            </div>
          </div>

          <!-- TAB 2: MEDIA LIBRARY GRID -->
          <div v-else class="flex-1 flex flex-col min-h-0 overflow-hidden">
            <!-- Filter Bar -->
            <div class="px-3.5 py-2 flex items-center justify-between flex-wrap gap-2 border-b border-gray-200 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-850 text-xs">
              <div class="flex items-center space-x-2">
                <!-- Grid / List Switcher -->
                <div class="flex items-center border border-gray-300 dark:border-slate-700 rounded overflow-hidden">
                  <button
                    type="button"
                    @click="viewMode = 'grid'"
                    :class="[
                      'p-1.5 transition-colors',
                      viewMode === 'grid' ? 'bg-[#2271b1] text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                    ]"
                    title="Grid view"
                  >
                    <LayoutGrid class="w-3.5 h-3.5" />
                  </button>
                  <div class="w-px h-3.5 bg-gray-200 dark:bg-slate-700" />
                  <button
                    type="button"
                    @click="viewMode = 'list'"
                    :class="[
                      'p-1.5 transition-colors',
                      viewMode === 'list' ? 'bg-[#2271b1] text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                    ]"
                    title="List view"
                  >
                    <List class="w-3.5 h-3.5" />
                  </button>
                </div>

                <!-- Filter by type -->
                <select
                  v-model="filterType"
                  class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-2.5 py-1 text-xs text-gray-700 dark:text-slate-200 hover:border-gray-400 focus:outline-none focus:border-[#2271b1] h-7 cursor-pointer"
                >
                  <option value="all">All media items</option>
                  <option value="image">Images</option>
                  <option value="document">Documents</option>
                  <option value="audio">Audio</option>
                  <option value="video">Video</option>
                </select>

                <!-- Filter by date -->
                <select
                  v-model="filterDate"
                  class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-2.5 py-1 text-xs text-gray-700 dark:text-slate-200 hover:border-gray-400 focus:outline-none focus:border-[#2271b1] h-7 cursor-pointer"
                >
                  <option value="all">All dates</option>
                  <option v-for="d in availableDates" :key="d" :value="d">
                    {{ d }}
                  </option>
                </select>
              </div>

              <!-- Search media & Counter -->
              <div class="flex items-center space-x-2">
                <div class="relative w-44">
                  <input
                    v-model="searchQuery"
                    type="text"
                    placeholder="Search media..."
                    class="w-full pl-7 pr-6 py-1 border border-gray-300 dark:border-slate-700 rounded text-xs bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 outline-none focus:border-[#2271b1] h-7"
                  />
                  <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <button
                    v-if="searchQuery"
                    type="button"
                    @click="searchQuery = ''"
                    class="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 dark:hover:text-white"
                  >
                    <X class="w-3 h-3" />
                  </button>
                </div>
                <span class="text-gray-400 text-[11px] shrink-0">
                  {{ filteredItems.length }} {{ filteredItems.length === 1 ? 'item' : 'items' }}
                </span>
              </div>
            </div>

            <!-- Media Content Area: Grid or List -->
            <div class="flex-1 p-3 overflow-y-auto">
              <!-- Grid View -->
              <div
                v-if="viewMode === 'grid' && filteredItems.length > 0"
                class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-3"
              >
                <div
                  v-for="item in filteredItems"
                  :key="item.id"
                  @click="selectItem(item)"
                  :class="[
                    'bg-white border rounded shadow-xs overflow-hidden group transition-all cursor-pointer relative select-none flex flex-col',
                    selectedId === item.id
                      ? 'border-[#2271b1] ring-2 ring-[#2271b1]'
                      : 'border-wp-border hover:border-[#2271b1] hover:shadow-md'
                  ]"
                >
                  <!-- Selected Checkmark Badge (top-right corner) -->
                  <div
                    v-if="selectedId === item.id"
                    class="absolute top-1.5 right-1.5 z-10 w-5 h-5 bg-[#2271b1] text-white flex items-center justify-center rounded-xs shadow-xs"
                  >
                    <Check class="w-3.5 h-3.5 stroke-[3]" />
                  </div>

                  <!-- Thumbnail / Document Preview -->
                  <div class="aspect-square bg-gray-100 overflow-hidden relative flex items-center justify-center dark:bg-slate-800">
                    <img
                      v-if="item.fileType === 'image'"
                      :src="item.url"
                      :alt="item.alt_text || item.altText || item.title"
                      loading="lazy"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      @error="onImgError"
                    />
                    <div v-else class="flex flex-col items-center justify-center p-3 text-gray-400">
                      <FileText class="w-10 h-10 mb-1 text-gray-400 group-hover:text-[#2271b1] transition-colors" />
                      <span class="text-[10px] font-semibold uppercase text-gray-500 dark:text-slate-400">{{ item.fileType || 'Doc' }}</span>
                    </div>
                  </div>

                  <!-- Card Metadata Info (Title, Date, Size) matching Media page -->
                  <div class="p-2 text-xs bg-white border-t border-gray-100 flex-1 flex flex-col justify-between dark:bg-slate-900 dark:border-slate-800">
                    <p class="font-medium text-gray-800 truncate dark:text-slate-100" :title="item.title">{{ item.title }}</p>
                    <div class="flex justify-between text-[10px] text-gray-400 mt-1">
                      <span>{{ item.date }}</span>
                      <span>{{ item.size }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- List View -->
              <div
                v-else-if="viewMode === 'list' && filteredItems.length > 0"
                class="bg-white border border-wp-border rounded shadow-xs overflow-hidden"
              >
                <table class="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr class="bg-gray-50 border-b border-wp-border text-gray-700 font-semibold select-none dark:bg-slate-800/60 dark:text-slate-300">
                      <th class="py-2 px-3">File</th>
                      <th class="py-2 px-3">Tipe</th>
                      <th class="py-2 px-3">Ukuran</th>
                      <th class="py-2 px-3">Tanggal Unggah</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 dark:divide-slate-800">
                    <tr
                      v-for="item in filteredItems"
                      :key="item.id"
                      @click="selectItem(item)"
                      :class="[
                        'hover:bg-blue-50/40 transition-colors cursor-pointer group',
                        selectedId === item.id ? 'bg-blue-50/60 border-l-4 border-l-[#2271b1] font-medium' : ''
                      ]"
                    >
                      <td class="py-2 px-3">
                        <div class="flex items-center space-x-2.5">
                          <div class="w-9 h-9 rounded border border-gray-200 overflow-hidden bg-gray-100 shrink-0 flex items-center justify-center dark:bg-slate-800 dark:border-slate-700/80">
                            <img
                              v-if="item.fileType === 'image'"
                              :src="item.url"
                              :alt="item.title"
                              class="w-full h-full object-cover"
                              @error="onImgError"
                            />
                            <FileText v-else class="w-5 h-5 text-gray-400" />
                          </div>
                          <div class="min-w-0 max-w-[200px] sm:max-w-xs">
                            <p class="text-xs truncate text-gray-800 group-hover:text-[#2271b1] dark:text-slate-100">
                              {{ item.title }}
                            </p>
                            <p class="text-[10px] text-gray-400 truncate">{{ item.filename }}</p>
                          </div>
                        </div>
                      </td>
                      <td class="py-2 px-3 uppercase text-[10px] text-gray-500 font-semibold dark:text-slate-400">
                        {{ item.fileType || 'Doc' }}
                      </td>
                      <td class="py-2 px-3 text-gray-600 whitespace-nowrap text-[11px] dark:text-slate-300">
                        {{ item.size }}
                      </td>
                      <td class="py-2 px-3 text-gray-500 whitespace-nowrap text-[11px] dark:text-slate-400">
                        {{ item.date }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Empty State -->
              <div v-else class="h-64 flex flex-col items-center justify-center text-gray-400">
                <ImageIcon class="w-10 h-10 mb-2 opacity-40" />
                <p class="text-xs">No media items found matching your filter.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT SIDEBAR: ATTACHMENT DETAILS PANEL -->
        <div class="w-80 bg-gray-50/80 dark:bg-slate-900 shrink-0 flex flex-col overflow-y-auto border-l border-gray-200 dark:border-slate-800">
          <div v-if="selectedItem" class="p-3.5 space-y-3.5">
            <!-- Sidebar Header with < > Navigation & Auto-save Status -->
            <div class="pb-2.5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
              <h3 class="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-slate-400">
                ATTACHMENT DETAILS
              </h3>
              <div class="flex items-center space-x-2">
                <span v-if="saveMessage" class="text-[10px] text-emerald-600 font-medium animate-pulse">
                  {{ saveMessage }}
                </span>
                <div class="flex items-center space-x-0.5 border border-gray-300 rounded overflow-hidden bg-white dark:bg-slate-900 dark:border-slate-700/80">
                  <button
                    type="button"
                    :disabled="!hasPrev"
                    @click="goPrev"
                    class="p-1 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600 cursor-pointer dark:hover:bg-slate-800 dark:text-slate-300"
                    title="Previous media (Left arrow)"
                  >
                    <ChevronLeft class="w-3.5 h-3.5" />
                  </button>
                  <div class="w-px h-3.5 bg-gray-200 dark:bg-slate-700" />
                  <button
                    type="button"
                    :disabled="!hasNext"
                    @click="goNext"
                    class="p-1 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600 cursor-pointer dark:hover:bg-slate-800 dark:text-slate-300"
                    title="Next media (Right arrow)"
                  >
                    <ChevronRight class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Thumbnail Preview & File Info Box -->
            <div class="space-y-2.5 pb-3 border-b border-gray-200 dark:border-slate-700/80">
              <!-- Thumbnail Preview -->
              <div
                class="relative rounded border border-gray-200 overflow-hidden bg-white shadow-2xs aspect-video flex items-center justify-center dark:bg-slate-900 dark:border-slate-700/80"
              >
                <img
                  v-if="selectedItem.fileType === 'image'"
                  :src="selectedItem.url"
                  :alt="selectedItem.title"
                  class="w-full h-full object-contain bg-gray-900/5"
                  @error="onImgError"
                />
                <div v-else class="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-slate-800">
                  <FileText class="w-8 h-8 text-rose-500" />
                </div>
              </div>

              <!-- File Info Box (1:1 with MediaDetailsModal) -->
              <div class="p-2.5 bg-white border border-gray-200 rounded text-[11px] text-gray-600 space-y-1 shadow-2xs dark:bg-slate-900 dark:border-slate-700/80 dark:text-slate-300">
                <p class="truncate" :title="selectedItem.filename || selectedItem.title">
                  <strong class="text-gray-700 dark:text-slate-300">File name:</strong> {{ selectedItem.filename || selectedItem.title }}
                </p>
                <p><strong class="text-gray-700 dark:text-slate-300">File type:</strong> {{ selectedItem.mime_type || (selectedItem.fileType === 'image' ? 'image/jpeg' : 'document') }}</p>
                <p><strong class="text-gray-700 dark:text-slate-300">Uploaded on:</strong> {{ selectedItem.date }}</p>
                <p><strong class="text-gray-700 dark:text-slate-300">File size:</strong> {{ selectedItem.size }}</p>
                <p v-if="selectedItem.dimensions"><strong class="text-gray-700 dark:text-slate-300">Dimensions:</strong> {{ selectedItem.dimensions }}</p>
              </div>

              <!-- Prominent Edit Image Button -->
              <div v-if="selectedItem.fileType === 'image'" class="pt-1">
                <button
                  type="button"
                  @click="showImageEditor = true"
                  class="w-full py-1.5 px-3 bg-white border border-[#2271b1] text-[#2271b1] hover:bg-[#2271b1] hover:text-white rounded text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shadow-xs dark:bg-slate-900"
                >
                  <Crop class="w-3.5 h-3.5" />
                  <span>Edit Image</span>
                </button>
              </div>
            </div>

            <!-- Form Fields (1:1 with MediaDetailsModal) -->
            <div class="space-y-2.5 text-xs">
              <!-- Alt Text -->
              <div class="space-y-1">
                <label class="block font-semibold text-gray-700 dark:text-slate-300 text-xs">
                  Alternative Text (Alt Text)
                </label>
                <input
                  v-model="editAltText"
                  type="text"
                  @input="triggerAutoSave"
                  class="w-full px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] text-xs outline-none bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100"
                  placeholder="Deskripsikan gambar untuk SEO dan aksesibilitas"
                />
                <p class="text-[10px] text-gray-400">
                  Penting untuk Google SEO & screen reader. Jelaskan apa isi gambar ini.
                </p>
              </div>

              <!-- Title -->
              <div class="space-y-1">
                <label class="block font-semibold text-gray-700 dark:text-slate-300 text-xs">
                  Title
                </label>
                <input
                  v-model="editTitle"
                  type="text"
                  @input="triggerAutoSave"
                  class="w-full px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] text-xs outline-none bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100"
                />
              </div>

              <!-- Caption -->
              <div class="space-y-1">
                <label class="block font-semibold text-gray-700 dark:text-slate-300 text-xs">
                  Caption
                </label>
                <textarea
                  v-model="editCaption"
                  rows="2"
                  @input="triggerAutoSave"
                  class="w-full px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] text-xs outline-none bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 resize-none"
                  placeholder="Keterangan teks yang tampil di bawah gambar"
                />
              </div>

              <!-- Description -->
              <div class="space-y-1">
                <label class="block font-semibold text-gray-700 dark:text-slate-300 text-xs">
                  Description
                </label>
                <textarea
                  v-model="editDescription"
                  rows="2"
                  @input="triggerAutoSave"
                  class="w-full px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] text-xs outline-none bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 resize-none"
                  placeholder="Catatan atau deskripsi lengkap tentang media ini"
                />
              </div>

              <!-- File URL with Copy -->
              <div class="space-y-1 pt-1 border-t border-gray-200 dark:border-slate-700/80">
                <label class="block font-semibold text-gray-700 dark:text-slate-300 text-xs">
                  File URL
                </label>
                <div class="flex items-center space-x-1.5">
                  <input
                    :value="selectedItem.url"
                    readonly
                    type="text"
                    class="flex-1 px-2.5 py-1.5 bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded text-gray-600 dark:text-slate-300 text-xs outline-none select-all font-mono text-[10px]"
                  />
                  <button
                    type="button"
                    @click="copyFileUrl"
                    class="px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-750 rounded text-gray-700 dark:text-slate-200 flex items-center space-x-1 shrink-0 transition-colors cursor-pointer bg-white dark:bg-slate-800"
                    :title="isCopied ? 'Copied!' : 'Copy URL'"
                  >
                    <CheckCheck v-if="isCopied" class="w-3.5 h-3.5 text-emerald-600" />
                    <Copy v-else class="w-3.5 h-3.5" />
                    <span class="text-[11px]">{{ isCopied ? 'Copied' : 'Copy' }}</span>
                  </button>
                </div>
              </div>

              <!-- Quick Sidebar Actions: Delete & Download -->
              <div class="pt-2 border-t border-gray-200 flex items-center justify-between text-[11px] dark:border-slate-700/80">
                <button
                  type="button"
                  @click="confirmDelete(selectedItem)"
                  class="text-rose-600 hover:text-rose-800 hover:underline flex items-center space-x-1 cursor-pointer font-medium"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  <span>Delete permanently</span>
                </button>

                <a
                  :href="selectedItem.url"
                  download
                  class="text-gray-600 hover:text-gray-900 hover:underline flex items-center space-x-1 dark:text-slate-300 dark:hover:text-white"
                >
                  <Download class="w-3.5 h-3.5" />
                  <span>Download file</span>
                </a>
              </div>
            </div>

            <!-- ATTACHMENT DISPLAY SETTINGS -->
            <div class="pt-3 border-t border-gray-200 dark:border-slate-800 space-y-2.5 text-xs">
              <h4 class="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                ATTACHMENT DISPLAY SETTINGS
              </h4>

              <!-- Alignment -->
              <div class="flex items-center justify-between">
                <label class="text-[11px] text-gray-600 dark:text-slate-400">Alignment</label>
                <select
                  v-model="attachmentAlign"
                  class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-2 py-0.5 text-xs text-gray-700 dark:text-slate-200 focus:outline-none focus:border-[#2271b1] h-6 w-36 cursor-pointer"
                >
                  <option value="center">Center</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                  <option value="none">None</option>
                </select>
              </div>

              <!-- Link To -->
              <div class="flex items-center justify-between">
                <label class="text-[11px] text-gray-600 dark:text-slate-400">Link To</label>
                <select
                  v-model="attachmentLinkTo"
                  class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-2 py-0.5 text-xs text-gray-700 dark:text-slate-200 focus:outline-none focus:border-[#2271b1] h-6 w-36 cursor-pointer"
                >
                  <option value="none">None</option>
                  <option value="media">Media File</option>
                  <option value="custom">Custom URL</option>
                </select>
              </div>

              <!-- Custom URL if Link To is Custom -->
              <div v-if="attachmentLinkTo === 'custom'">
                <input
                  v-model="customLinkUrl"
                  type="text"
                  placeholder="https://..."
                  class="wp-input text-xs w-full py-1 px-2 h-7 text-slate-800 dark:text-slate-100"
                />
              </div>

              <!-- Size -->
              <div class="flex items-center justify-between">
                <label class="text-[11px] text-gray-600 dark:text-slate-400">Size</label>
                <select
                  v-model="attachmentSize"
                  class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-2 py-0.5 text-xs text-gray-700 dark:text-slate-200 focus:outline-none focus:border-[#2271b1] h-6 w-36 cursor-pointer"
                >
                  <option value="full">Full Size</option>
                  <option value="large">Large (600px)</option>
                  <option value="medium">Medium (300px)</option>
                  <option value="thumbnail">Thumbnail (150px)</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Empty details state -->
          <div v-else class="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-400">
            <ImageIcon class="w-8 h-8 mb-1.5 opacity-40" />
            <p class="text-xs">Select a media item to view details</p>
          </div>
        </div>
      </div>

      <!-- 3. MODAL FOOTER BAR -->
      <div class="px-4 py-2.5 bg-gray-50 dark:bg-slate-850 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between shrink-0 select-none">
        <!-- Left Selection Indicator -->
        <div class="flex items-center space-x-2">
          <div v-if="selectedItem" class="flex items-center space-x-2">
            <div class="w-7 h-7 rounded border border-gray-300 overflow-hidden bg-white shrink-0 dark:bg-slate-900 dark:border-slate-700/80">
              <img
                v-if="selectedItem.fileType === 'image'"
                :src="selectedItem.url"
                :alt="selectedItem.title"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-slate-800">
                <FileText class="w-4 h-4 text-rose-500" />
              </div>
            </div>
            <span class="text-xs text-gray-600 dark:text-slate-300 font-medium">
              1 item selected
            </span>
            <button
              type="button"
              @click="clearSelection"
              class="text-rose-600 hover:underline text-xs cursor-pointer ml-1"
            >
              Clear
            </button>
          </div>
          <span v-else class="text-xs text-gray-400">
            No item selected
          </span>
        </div>

        <!-- Right: Insert into post Button -->
        <div class="flex items-center space-x-2">
          <button
            type="button"
            @click="handleInsert"
            :disabled="!selectedItem"
            class="wp-btn-primary py-1 px-4 text-xs font-semibold shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {{ buttonText || 'Insert into post' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Image Editor Modal -->
    <ImageEditorModal
      :show="showImageEditor"
      :item="selectedItem"
      @close="showImageEditor = false"
      @saved="onImageEdited"
    />
  </div>
</template>

<style scoped>
.ring-3 {
  box-shadow: 0 0 0 3px #2271b1;
}
</style>

