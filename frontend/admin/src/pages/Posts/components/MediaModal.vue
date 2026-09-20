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
  Image as ImageIcon
} from 'lucide-vue-next'
import { useMedia } from '../../Media/composables/useMedia'
import type { MediaItem } from '../../Media/types/media.types'

const props = defineProps<{
  show: boolean
  title?: string
  buttonText?: string
  initialAction?: string
}>()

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

const { mediaItems, removeMedia, addMedia, updateMedia } = useMedia()

// Modal Tabs
const activeTab = ref<'upload' | 'library'>('library')
const activeAction = ref(props.initialAction || 'add_media')

watch(() => props.show, (isOpen) => {
  if (isOpen && props.initialAction) {
    activeAction.value = props.initialAction
  }
})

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

// Sync selected item fields to editable inputs
watch(
  selectedItem,
  (item) => {
    if (item) {
      editAltText.value = item.altText || item.title || ''
      editTitle.value = item.title || ''
      editCaption.value = item.caption || ''
      editDescription.value = item.description || ''
    }
  },
  { immediate: true }
)

// Save metadata changes back to store
const onMetadataChange = () => {
  if (selectedId.value) {
    updateMedia(selectedId.value, {
      altText: editAltText.value,
      title: editTitle.value,
      caption: editCaption.value,
      description: editDescription.value
    })
  }
}

// Filtered Media Library list
const filteredItems = computed(() => {
  return mediaItems.value.filter(item => {
    // Filter type
    if (filterType.value === 'image' && item.fileType !== 'image') return false
    if (filterType.value === 'document' && item.fileType !== 'document') return false

    // Filter date
    if (filterDate.value !== 'all') {
      if (!item.date.toLowerCase().includes(filterDate.value.toLowerCase())) return false
    }

    // Search query
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      const matchTitle = item.title.toLowerCase().includes(q)
      const matchFilename = item.filename?.toLowerCase().includes(q) || false
      const matchAlt = item.altText?.toLowerCase().includes(q) || false
      if (!matchTitle && !matchFilename && !matchAlt) return false
    }

    return true
  })
})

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

const uploadFiles = (files: File[]) => {
  for (const file of files) {
    const isImg = file.type.startsWith('image/')
    const url = URL.createObjectURL(file)
    const sizeInKb = Math.round(file.size / 1024)
    const sizeStr = sizeInKb > 1024 ? `${(sizeInKb / 1024).toFixed(1)} MB` : `${sizeInKb} KB`
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')

    const newItem = addMedia({
      title: baseTitle,
      filename: file.name,
      url,
      date: dateStr,
      size: sizeStr,
      dimensions: isImg ? '1200 by 800 pixels' : undefined,
      altText: baseTitle,
      caption: '',
      description: '',
      fileType: isImg ? 'image' : 'document'
    })

    // Auto-select newly uploaded item and switch to library tab
    selectedId.value = newItem.id
    activeTab.value = 'library'
  }
}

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
      class="bg-white w-full max-w-6xl h-[92vh] max-h-[850px] rounded shadow-2xl flex flex-col overflow-hidden border border-gray-300 animate-in zoom-in-95 duration-150 text-gray-800 text-xs"
    >
      <!-- 1. MODAL HEADER -->
      <div class="px-4 py-2.5 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
        <h2 class="text-base font-semibold text-gray-800">
          {{ title || 'Add media' }}
        </h2>
        <button
          type="button"
          @click="emit('close')"
          class="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
          title="Close dialog"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- 2. MODAL BODY (Sidebar + Main + Details Panel) -->
      <div class="flex-1 flex overflow-hidden min-h-0">
        <!-- LEFT SIDEBAR: Actions Navigation -->
        <div class="w-44 border-r border-gray-200 bg-gray-50/70 shrink-0 flex flex-col py-3 select-none">
          <div class="px-4 text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">
            Actions
          </div>
          <button
            type="button"
            @click="activeAction = 'add_media'"
            class="px-4 py-1.5 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
            :class="activeAction === 'add_media' ? 'text-[#2271b1] bg-white border-l-4 border-[#2271b1] shadow-2xs' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'"
          >
            <span>Add media</span>
          </button>
          <button
            type="button"
            @click="activeAction = 'gallery'"
            class="px-4 py-1.5 text-left text-xs font-normal text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <span>Create gallery</span>
          </button>
          <button
            type="button"
            @click="activeAction = 'audio'"
            class="px-4 py-1.5 text-left text-xs font-normal text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <span>Create audio playlist</span>
          </button>
          <button
            type="button"
            @click="activeAction = 'video'"
            class="px-4 py-1.5 text-left text-xs font-normal text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <span>Create video playlist</span>
          </button>
          <button
            type="button"
            @click="activeAction = 'featured'"
            class="px-4 py-1.5 text-left text-xs font-normal text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <span>Featured image</span>
          </button>

          <hr class="my-2.5 border-gray-200" />

          <button
            type="button"
            @click="activeAction = 'url'"
            class="px-4 py-1.5 text-left text-xs font-normal text-[#2271b1] hover:underline transition-colors cursor-pointer"
          >
            <span>Insert from URL</span>
          </button>
          <button
            type="button"
            @click="activeAction = 'icons'"
            class="px-4 py-1.5 text-left text-xs font-normal text-[#2271b1] hover:underline transition-colors cursor-pointer"
          >
            <span>Choose Icons</span>
          </button>
          <button
            type="button"
            @click="activeAction = 'svg_icons'"
            class="px-4 py-1.5 text-left text-xs font-normal text-[#2271b1] hover:underline transition-colors cursor-pointer"
          >
            <span>SVG Icons</span>
          </button>
        </div>

        <!-- CENTER AREA: Tabs & Media Content -->
        <div class="flex-1 flex flex-col min-w-0 bg-white border-r border-gray-200 overflow-hidden">
          <!-- TABS: Upload Files vs Media Library -->
          <div class="px-4 pt-3 flex items-center space-x-6 border-b border-gray-200 shrink-0">
            <button
              type="button"
              @click="activeTab = 'upload'"
              class="pb-2.5 text-xs font-medium border-b-2 transition-all cursor-pointer"
              :class="activeTab === 'upload' ? 'border-[#2271b1] text-[#2271b1] font-semibold' : 'border-transparent text-gray-600 hover:text-gray-900'"
            >
              Upload files
            </button>
            <button
              type="button"
              @click="activeTab = 'library'"
              class="pb-2.5 text-xs font-medium border-b-2 transition-all cursor-pointer"
              :class="activeTab === 'library' ? 'border-[#2271b1] text-[#2271b1] font-semibold' : 'border-transparent text-gray-600 hover:text-gray-900'"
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
              accept="image/*,.pdf,.doc,.docx"
              class="hidden"
              @change="handleFileSelect"
            />

            <div
              class="w-full max-w-xl p-12 border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer"
              :class="isDragging ? 'border-[#2271b1] bg-blue-50/50 scale-[1.01]' : 'border-gray-300 hover:border-gray-400 bg-gray-50/50'"
              @click="triggerFileInput"
            >
              <UploadCloud class="w-12 h-12 text-[#2271b1] mb-3 stroke-[1.5]" />
              <p class="text-sm font-semibold text-gray-800 mb-1">
                Drop files anywhere to upload
              </p>
              <p class="text-xs text-gray-500 mb-4">
                or click to browse from your computer
              </p>
              <button
                type="button"
                @click.stop="triggerFileInput"
                class="wp-btn text-xs py-1.5 px-4 font-semibold shadow-2xs"
              >
                Select Files
              </button>
              <p class="text-[11px] text-gray-400 mt-5">
                Maximum upload file size: 128 MB. Supported: JPG, PNG, WEBP, SVG, PDF.
              </p>
            </div>
          </div>

          <!-- TAB 2: MEDIA LIBRARY GRID -->
          <div v-else class="flex-1 flex flex-col min-h-0 overflow-hidden">
            <!-- Filter Bar -->
            <div class="px-4 py-2.5 flex items-center justify-between flex-wrap gap-2 border-b border-gray-100 shrink-0 bg-white">
              <div class="flex items-center space-x-2">
                <!-- Filter by type -->
                <select
                  v-model="filterType"
                  class="bg-white border border-gray-300 rounded px-2.5 py-1 text-xs text-gray-700 hover:border-gray-400 focus:outline-none focus:border-[#2271b1] h-7 cursor-pointer"
                >
                  <option value="all">All media items</option>
                  <option value="image">Images</option>
                  <option value="document">Documents</option>
                </select>

                <!-- Filter by date -->
                <select
                  v-model="filterDate"
                  class="bg-white border border-gray-300 rounded px-2.5 py-1 text-xs text-gray-700 hover:border-gray-400 focus:outline-none focus:border-[#2271b1] h-7 cursor-pointer"
                >
                  <option value="all">All dates</option>
                  <option value="September 2026">September 2026</option>
                  <option value="August 2026">August 2026</option>
                  <option value="February 2026">February 2026</option>
                </select>
              </div>

              <!-- Search media -->
              <div class="flex items-center space-x-1.5">
                <label class="text-xs text-gray-500 font-medium">Search media</label>
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Search media..."
                  class="bg-white border border-gray-300 rounded px-2.5 py-1 text-xs text-gray-700 focus:outline-none focus:border-[#2271b1] h-7 w-44"
                />
              </div>
            </div>

            <!-- Media Grid -->
            <div class="flex-1 p-3 overflow-y-auto">
              <div
                v-if="filteredItems.length > 0"
                class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5"
              >
                <div
                  v-for="item in filteredItems"
                  :key="item.id"
                  @click="selectItem(item)"
                  class="relative aspect-square rounded bg-gray-50 border overflow-hidden cursor-pointer group transition-all"
                  :class="selectedId === item.id ? 'border-[#2271b1] ring-3 ring-[#2271b1] shadow-xs' : 'border-gray-200 hover:border-gray-400'"
                >
                  <!-- Thumbnail Image -->
                  <img
                    v-if="item.fileType === 'image'"
                    :src="item.url"
                    :alt="item.title"
                    class="w-full h-full object-cover select-none"
                    loading="lazy"
                  />
                  <!-- Document / PDF preview -->
                  <div
                    v-else
                    class="w-full h-full flex flex-col items-center justify-center p-2 bg-gray-100 text-center select-none"
                  >
                    <FileText class="w-8 h-8 text-rose-500 mb-1" />
                    <span class="text-[10px] text-gray-600 font-medium truncate w-full px-1" :title="item.filename || item.title">
                      {{ item.filename || item.title }}
                    </span>
                  </div>

                  <!-- Overlay title -->
                  <div class="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] px-1.5 py-0.5 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                    {{ item.title }}
                  </div>

                  <!-- Selected Checkmark Badge (top-right corner) -->
                  <div
                    v-if="selectedId === item.id"
                    class="absolute top-1 right-1 w-5 h-5 bg-[#2271b1] text-white flex items-center justify-center rounded-xs shadow-xs"
                  >
                    <Check class="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </div>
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
        <div class="w-72 bg-gray-50/80 shrink-0 flex flex-col overflow-y-auto border-l border-gray-200">
          <div v-if="selectedItem" class="p-3.5 space-y-3.5">
            <h3 class="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              ATTACHMENT DETAILS
            </h3>

            <!-- Thumbnail & Specs -->
            <div class="flex items-start space-x-2.5 pb-3 border-b border-gray-200">
              <div class="w-16 h-16 rounded border border-gray-200 overflow-hidden bg-white shrink-0">
                <img
                  v-if="selectedItem.fileType === 'image'"
                  :src="selectedItem.url"
                  :alt="selectedItem.title"
                  class="w-full h-full object-cover"
                />
                <div v-else class="w-full h-full flex items-center justify-center bg-gray-100">
                  <FileText class="w-7 h-7 text-rose-500" />
                </div>
              </div>
              <div class="min-w-0 text-[11px] leading-tight space-y-0.5">
                <p class="font-bold text-gray-800 truncate" :title="selectedItem.filename || selectedItem.title">
                  {{ selectedItem.filename || selectedItem.title }}
                </p>
                <p class="text-gray-500 text-[10px]">{{ selectedItem.date }}</p>
                <p class="text-gray-500 text-[10px]">{{ selectedItem.size }}</p>
                <p v-if="selectedItem.dimensions" class="text-gray-500 text-[10px]">{{ selectedItem.dimensions }}</p>
                <div class="pt-1 flex items-center space-x-2 text-[10px]">
                  <a href="#" @click.prevent class="text-[#2271b1] hover:underline">Edit Image</a>
                  <span class="text-gray-300">|</span>
                  <button
                    type="button"
                    @click="removeMedia(selectedItem.id); clearSelection()"
                    class="text-rose-600 hover:underline cursor-pointer"
                  >
                    Delete permanently
                  </button>
                </div>
              </div>
            </div>

            <!-- Form Fields -->
            <div class="space-y-2.5 text-xs">
              <!-- Alt Text -->
              <div>
                <label class="block text-[11px] font-medium text-gray-700 mb-0.5">Alt Text</label>
                <textarea
                  v-model="editAltText"
                  @change="onMetadataChange"
                  rows="2"
                  class="wp-input text-xs w-full py-1 px-2 resize-none"
                  placeholder="Describe image for SEO & accessibility..."
                ></textarea>
                <p class="text-[9px] text-gray-400 leading-tight mt-0.5">
                  <a href="#" @click.prevent class="text-[#2271b1] hover:underline">Learn how to describe the purpose of the image</a>. Leave empty if purely decorative.
                </p>
              </div>

              <!-- Title -->
              <div>
                <label class="block text-[11px] font-medium text-gray-700 mb-0.5">Title</label>
                <input
                  v-model="editTitle"
                  @change="onMetadataChange"
                  type="text"
                  class="wp-input text-xs w-full py-1 px-2 h-7"
                />
              </div>

              <!-- Image Caption -->
              <div>
                <label class="block text-[11px] font-medium text-gray-700 mb-0.5">Image Caption</label>
                <textarea
                  v-model="editCaption"
                  @change="onMetadataChange"
                  rows="2"
                  class="wp-input text-xs w-full py-1 px-2 resize-none"
                  placeholder="Caption displayed under image..."
                ></textarea>
              </div>

              <!-- Description -->
              <div>
                <label class="block text-[11px] font-medium text-gray-700 mb-0.5">Description</label>
                <textarea
                  v-model="editDescription"
                  @change="onMetadataChange"
                  rows="2"
                  class="wp-input text-xs w-full py-1 px-2 resize-none"
                  placeholder="Internal description..."
                ></textarea>
              </div>

              <!-- File URL -->
              <div>
                <label class="block text-[11px] font-medium text-gray-700 mb-0.5">File URL</label>
                <div class="flex items-center space-x-1">
                  <input
                    :value="selectedItem.url"
                    readonly
                    type="text"
                    class="wp-input text-xs flex-1 py-1 px-2 h-7 bg-gray-100 text-gray-500 font-mono text-[10px]"
                  />
                  <button
                    type="button"
                    @click="copyFileUrl"
                    class="wp-btn text-[11px] px-2 py-1 h-7 flex items-center space-x-1 shrink-0 cursor-pointer"
                    :title="isCopied ? 'Copied!' : 'Copy URL to clipboard'"
                  >
                    <CheckCheck v-if="isCopied" class="w-3.5 h-3.5 text-emerald-600" />
                    <Copy v-else class="w-3.5 h-3.5" />
                    <span class="text-[10px] hidden sm:inline">{{ isCopied ? 'Copied!' : 'Copy' }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- ATTACHMENT DISPLAY SETTINGS -->
            <div class="pt-3 border-t border-gray-200 space-y-2.5 text-xs">
              <h4 class="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                ATTACHMENT DISPLAY SETTINGS
              </h4>

              <!-- Alignment -->
              <div class="flex items-center justify-between">
                <label class="text-[11px] text-gray-600">Alignment</label>
                <select
                  v-model="attachmentAlign"
                  class="bg-white border border-gray-300 rounded px-2 py-0.5 text-xs text-gray-700 focus:outline-none focus:border-[#2271b1] h-6 w-36 cursor-pointer"
                >
                  <option value="center">Center</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                  <option value="none">None</option>
                </select>
              </div>

              <!-- Link To -->
              <div class="flex items-center justify-between">
                <label class="text-[11px] text-gray-600">Link To</label>
                <select
                  v-model="attachmentLinkTo"
                  class="bg-white border border-gray-300 rounded px-2 py-0.5 text-xs text-gray-700 focus:outline-none focus:border-[#2271b1] h-6 w-36 cursor-pointer"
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
                  class="wp-input text-xs w-full py-1 px-2 h-7"
                />
              </div>

              <!-- Size -->
              <div class="flex items-center justify-between">
                <label class="text-[11px] text-gray-600">Size</label>
                <select
                  v-model="attachmentSize"
                  class="bg-white border border-gray-300 rounded px-2 py-0.5 text-xs text-gray-700 focus:outline-none focus:border-[#2271b1] h-6 w-36 cursor-pointer"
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
      <div class="px-4 py-2.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between shrink-0 select-none">
        <!-- Left Selection Indicator -->
        <div class="flex items-center space-x-2">
          <div v-if="selectedItem" class="flex items-center space-x-2">
            <div class="w-7 h-7 rounded border border-gray-300 overflow-hidden bg-white shrink-0">
              <img
                v-if="selectedItem.fileType === 'image'"
                :src="selectedItem.url"
                :alt="selectedItem.title"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex items-center justify-center bg-gray-100">
                <FileText class="w-4 h-4 text-rose-500" />
              </div>
            </div>
            <span class="text-xs text-gray-600 font-medium">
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
  </div>
</template>

<style scoped>
.ring-3 {
  box-shadow: 0 0 0 3px #2271b1;
}
</style>

