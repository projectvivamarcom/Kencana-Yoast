<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Download,
  Trash2,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Crop
} from 'lucide-vue-next'
import type { MediaItem } from '../types/media.types'
import ImageEditorModal from './ImageEditorModal.vue'

const props = withDefaults(
  defineProps<{
    show: boolean
    item: MediaItem | null
    items: MediaItem[]
    isPicker?: boolean
    pickerButtonText?: string
    initialAlign?: 'center' | 'left' | 'right' | 'none'
    initialLinkTo?: 'none' | 'media' | 'custom'
    initialCustomUrl?: string
    initialSize?: 'full' | 'large' | 'medium' | 'thumbnail'
  }>(),
  {
    isPicker: false,
    pickerButtonText: 'Insert into post',
    initialAlign: 'center',
    initialLinkTo: 'none',
    initialCustomUrl: '',
    initialSize: 'full'
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update', id: number, patch: Partial<MediaItem>): void
  (e: 'remove', id: number): void
  (e: 'select', item: MediaItem): void
  (e: 'insert', item: MediaItem, settings?: {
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

const showImageEditor = ref(false)
const editTitle = ref('')
const editAltText = ref('')
const editCaption = ref('')
const editDescription = ref('')
const isCopied = ref(false)
const isSaving = ref(false)
const saveMessage = ref('')

// Attachment display settings (for picker mode)
const attachmentAlign = ref<'center' | 'left' | 'right' | 'none'>(props.initialAlign || 'center')
const attachmentLinkTo = ref<'none' | 'media' | 'custom'>(props.initialLinkTo || 'none')
const customLinkUrl = ref(props.initialCustomUrl || '')
const attachmentSize = ref<'full' | 'large' | 'medium' | 'thumbnail'>(props.initialSize || 'full')

watch(() => props.initialAlign, (val) => { if (val) attachmentAlign.value = val })
watch(() => props.initialLinkTo, (val) => { if (val) attachmentLinkTo.value = val })
watch(() => props.initialCustomUrl, (val) => { if (val !== undefined) customLinkUrl.value = val })
watch(() => props.initialSize, (val) => { if (val) attachmentSize.value = val })

const handleInsertClick = () => {
  if (!props.item) return
  emit('insert', props.item, {
    align: attachmentAlign.value,
    linkTo: attachmentLinkTo.value,
    customUrl: customLinkUrl.value,
    size: attachmentSize.value,
    alt: editAltText.value || props.item.title || '',
    title: editTitle.value || props.item.title || '',
    caption: editCaption.value,
    description: editDescription.value
  })
}

const onImageEdited = (updatedItem: MediaItem) => {
  emit('update', updatedItem.id, updatedItem)
  emit('select', updatedItem)
}

// Navigation between items
const currentIndex = computed(() => {
  if (!props.item) return -1
  return props.items.findIndex(m => m.id === props.item?.id)
})

const hasPrev = computed(() => currentIndex.value > 0)
const hasNext = computed(() => currentIndex.value !== -1 && currentIndex.value < props.items.length - 1)

const goPrev = () => {
  if (hasPrev.value) {
    emit('select', props.items[currentIndex.value - 1])
  }
}

const goNext = () => {
  if (hasNext.value) {
    emit('select', props.items[currentIndex.value + 1])
  }
}

// Keyboard shortcuts for arrow navigation & Esc
const handleKeyDown = (e: KeyboardEvent) => {
  if (!props.show) return
  if (e.key === 'ArrowLeft') goPrev()
  if (e.key === 'ArrowRight') goNext()
  if (e.key === 'Escape') emit('close')
}

watch(
  () => props.item,
  (newItem) => {
    if (newItem) {
      editTitle.value = newItem.title || ''
      editAltText.value = newItem.alt_text || newItem.altText || newItem.title || ''
      editCaption.value = newItem.caption || ''
      editDescription.value = newItem.description || ''
    }
  },
  { immediate: true }
)

// Auto-save changes with debounce
let debounceTimer: any = null
const triggerSave = () => {
  if (!props.item) return
  isSaving.value = true
  saveMessage.value = 'Menyimpan...'
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    if (props.item) {
      emit('update', props.item.id, {
        title: editTitle.value,
        altText: editAltText.value,
        alt_text: editAltText.value,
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

const copyUrl = async () => {
  if (props.item?.url) {
    try {
      await navigator.clipboard.writeText(props.item.url)
      isCopied.value = true
      setTimeout(() => {
        isCopied.value = false
      }, 2000)
    } catch {
      // fallback
    }
  }
}

const confirmDelete = () => {
  if (!props.item) return
  if (confirm(`Apakah Anda yakin ingin menghapus "${props.item.title}" secara permanen? File dan link terkait tidak dapat dikembalikan.`)) {
    emit('remove', props.item.id)
    emit('close')
  }
}

// Fallback image handler
const onImageError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = '/images/petaa-cabang.svg'
}
</script>

<template>
  <div
    v-if="show && item"
    class="fixed inset-0 z-50 overflow-hidden bg-black/65 flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150"
    @click.self="emit('close')"
    @keydown="handleKeyDown"
  >
    <div
      class="bg-white dark:bg-slate-900 w-full max-w-5xl h-[92vh] max-h-[820px] rounded shadow-2xl flex flex-col overflow-hidden border border-gray-300 dark:border-slate-800 animate-in zoom-in-95 duration-150 text-gray-800 dark:text-slate-100 text-xs"
    >
      <!-- 1. HEADER -->
      <div class="px-4 py-2.5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-850 shrink-0">
        <div class="flex items-center space-x-3">
          <h2 class="text-sm font-semibold text-gray-800 dark:text-white">
            Attachment details
          </h2>
          <!-- Prev / Next arrows -->
          <div class="flex items-center space-x-1 border border-gray-300 dark:border-slate-700 rounded overflow-hidden">
            <button
              type="button"
              :disabled="!hasPrev"
              @click="goPrev"
              class="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600 dark:text-slate-300"
              title="Previous media (Left arrow)"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>
            <div class="w-px h-4 bg-gray-200 dark:bg-slate-700" />
            <button
              type="button"
              :disabled="!hasNext"
              @click="goNext"
              class="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600 dark:text-slate-300"
              title="Next media (Right arrow)"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>
          <span v-if="saveMessage" class="text-[11px] text-emerald-600 font-medium animate-pulse">
            {{ saveMessage }}
          </span>
        </div>

        <button
          type="button"
          @click="emit('close')"
          class="p-1 text-gray-400 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded transition-colors"
          title="Tutup dialog (Esc)"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- 2. BODY -->
      <div class="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
        <!-- LEFT: Preview & File Info -->
        <div class="md:w-7/12 bg-gray-900/90 flex flex-col justify-between overflow-y-auto p-4 sm:p-6 text-white">
          <div class="flex-1 flex items-center justify-center min-h-[260px] relative group">
            <!-- Image preview -->
            <img
              v-if="item.fileType === 'image'"
              :src="item.url"
              :alt="editAltText || item.title"
              class="max-w-full max-h-[460px] object-contain rounded shadow-lg"
              @error="onImageError"
            />
            <!-- Document preview -->
            <div v-else class="flex flex-col items-center justify-center p-8 bg-gray-800/80 rounded-lg border border-gray-700">
              <FileText class="w-20 h-20 text-gray-400 mb-3" />
              <p class="font-medium text-sm text-gray-200 text-center">{{ item.filename }}</p>
              <span class="text-xs text-gray-400 mt-1 uppercase">{{ item.fileType }}</span>
            </div>
          </div>

          <!-- Bottom quick metadata -->
          <div class="mt-4 pt-3 border-t border-gray-700/80 flex flex-wrap items-center justify-between text-[11px] text-gray-300 gap-2">
            <div class="space-x-2">
              <span class="font-semibold text-white">{{ item.filename }}</span>
              <span>&bull;</span>
              <span>{{ item.size }}</span>
              <span v-if="item.dimensions">&bull;</span>
              <span v-if="item.dimensions">{{ item.dimensions }}</span>
            </div>
            <div class="flex items-center space-x-3">
              <button
                v-if="item.fileType === 'image'"
                type="button"
                @click="showImageEditor = true"
                class="text-amber-400 hover:text-amber-300 flex items-center space-x-1.5 font-medium hover:underline cursor-pointer"
              >
                <Crop class="w-3.5 h-3.5" />
                <span>Edit Image</span>
              </button>
              <a
                :href="item.url"
                target="_blank"
                rel="noopener noreferrer"
                class="text-blue-400 hover:text-blue-300 flex items-center space-x-1 hover:underline"
              >
                <span>View full size</span>
                <ExternalLink class="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <!-- RIGHT: Metadata & Form Inputs -->
        <div class="md:w-5/12 bg-white dark:bg-slate-900 flex flex-col border-t md:border-t-0 md:border-l border-gray-200 dark:border-slate-800 overflow-y-auto">
          <!-- File info summary -->
          <div class="p-4 bg-gray-50 dark:bg-slate-850 border-b border-gray-200 dark:border-slate-800 text-[11px] text-gray-600 dark:text-slate-400 space-y-1">
            <p><strong class="text-gray-700 dark:text-slate-200">File name:</strong> {{ item.filename }}</p>
            <p><strong class="text-gray-700 dark:text-slate-200">File type:</strong> {{ item.mime_type || (item.fileType === 'image' ? 'image/jpeg' : 'document') }}</p>
            <p><strong class="text-gray-700 dark:text-slate-200">Uploaded on:</strong> {{ item.date }}</p>
            <p><strong class="text-gray-700 dark:text-slate-200">File size:</strong> {{ item.size }}</p>
            <p v-if="item.dimensions"><strong class="text-gray-700 dark:text-slate-200">Dimensions:</strong> {{ item.dimensions }}</p>
          </div>

          <!-- Edit Image button (WordPress-style) -->
          <div v-if="item.fileType === 'image'" class="px-4 py-2.5 bg-gray-50 dark:bg-slate-850 border-b border-gray-200 dark:border-slate-800">
            <button
              type="button"
              @click="showImageEditor = true"
              class="w-full py-1.5 px-3 bg-white dark:bg-slate-800 border border-[#2271b1] dark:border-blue-500 text-[#2271b1] dark:text-blue-400 hover:bg-[#2271b1] hover:text-white rounded text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Crop class="w-3.5 h-3.5" />
              <span>Edit Image</span>
            </button>
          </div>

          <!-- Metadata form fields -->
          <div class="p-4 space-y-4 flex-1">
            <!-- Alternative Text -->
            <div class="space-y-1">
              <label class="block font-semibold text-gray-700 dark:text-slate-300 text-xs">
                Alternative Text (Alt Text)
              </label>
              <input
                v-model="editAltText"
                type="text"
                @input="triggerSave"
                class="w-full px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] text-xs outline-none"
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
                @input="triggerSave"
                class="w-full px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] text-xs outline-none"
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
                @input="triggerSave"
                class="w-full px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] text-xs outline-none"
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
                rows="3"
                @input="triggerSave"
                class="w-full px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] text-xs outline-none"
                placeholder="Catatan atau deskripsi lengkap tentang media ini"
              />
            </div>

            <!-- File URL with Copy -->
            <div class="space-y-1 pt-2 border-t border-gray-100 dark:border-slate-800">
              <label class="block font-semibold text-gray-700 dark:text-slate-300 text-xs">
                File URL
              </label>
              <div class="flex items-center space-x-1.5">
                <input
                  type="text"
                  readonly
                  :value="item.url"
                  class="flex-1 px-2.5 py-1.5 bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded text-gray-600 dark:text-slate-300 text-xs outline-none select-all font-mono"
                />
                <button
                  type="button"
                  @click="copyUrl"
                  class="px-2.5 py-1.5 border border-gray-300 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 rounded text-gray-700 dark:text-slate-300 flex items-center space-x-1 shrink-0 transition-colors"
                  :title="isCopied ? 'Copied!' : 'Copy URL'"
                >
                  <Check v-if="isCopied" class="w-3.5 h-3.5 text-emerald-600" />
                  <Copy v-else class="w-3.5 h-3.5" />
                  <span class="text-[11px]">{{ isCopied ? 'Copied' : 'Copy' }}</span>
                </button>
              </div>
            </div>

            <!-- ATTACHMENT DISPLAY SETTINGS (Only in Picker mode) -->
            <div v-if="isPicker" class="pt-3 border-t border-gray-200 dark:border-slate-800 space-y-2.5 text-xs">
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

              <!-- Custom URL -->
              <div v-if="attachmentLinkTo === 'custom'">
                <input
                  v-model="customLinkUrl"
                  type="text"
                  placeholder="https://..."
                  class="w-full px-2 py-1 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded text-xs outline-none focus:border-[#2271b1]"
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

          <!-- FOOTER ACTIONS -->
          <div class="p-3 bg-gray-50 dark:bg-slate-850 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <button
              type="button"
              @click="confirmDelete"
              class="text-rose-600 hover:text-rose-800 hover:underline flex items-center space-x-1 text-xs cursor-pointer font-medium"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>Delete permanently</span>
            </button>

            <div class="flex items-center space-x-2">
              <a
                :href="item.url"
                download
                class="px-3 py-1.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 rounded text-xs flex items-center space-x-1 transition-colors"
              >
                <Download class="w-3.5 h-3.5" />
                <span>Download file</span>
              </a>

              <button
                v-if="isPicker"
                type="button"
                @click="handleInsertClick"
                class="wp-btn-primary py-1.5 px-4 text-xs font-semibold shadow-xs flex items-center space-x-1.5 cursor-pointer"
              >
                <Check class="w-3.5 h-3.5" />
                <span>{{ pickerButtonText }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Image Editor Modal -->
    <ImageEditorModal
      :show="showImageEditor"
      :item="item"
      @close="showImageEditor = false"
      @saved="onImageEdited"
    />
  </div>
</template>
