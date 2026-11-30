<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, ChevronUp, Image as ImageIcon, Trash2 } from 'lucide-vue-next'
import MediaModal from './MediaModal.vue'
import type { MediaItem } from '../../Media/types/media.types'

const props = defineProps<{
  imageUrl?: string
}>()

const emit = defineEmits<{
  (e: 'update:imageUrl', val: string): void
}>()

const isOpen = ref(true)
const showMediaModal = ref(false)

const openMediaModal = () => {
  showMediaModal.value = true
}

const handleSelectFeaturedImage = (data: { item: MediaItem }) => {
  emit('update:imageUrl', data.item.url)
  showMediaModal.value = false
}

const removeImage = () => {
  emit('update:imageUrl', '')
}

const onImgError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = '/images/petaa-cabang.svg'
}
</script>

<template>
  <div class="wp-postbox bg-white border border-wp-border rounded shadow-xs mb-4 dark:bg-slate-900">
    <!-- Header -->
    <div 
      @click="isOpen = !isOpen"
      class="wp-postbox-header flex items-center justify-between px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/80 border-b border-wp-border dark:border-slate-800 cursor-pointer select-none"
    >
      <span class="font-semibold text-xs text-gray-800 dark:text-slate-100">Featured Image</span>
      <button type="button" class="text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-white">
        <ChevronUp v-if="isOpen" class="w-3.5 h-3.5" />
        <ChevronDown v-else class="w-3.5 h-3.5" />
      </button>
    </div>

    <!-- Content -->
    <div v-show="isOpen" class="p-3 text-xs space-y-3">
      <!-- Thumbnail Preview if image is set -->
      <div v-if="imageUrl" class="space-y-2">
        <!-- Clickable Image Preview -->
        <div 
          @click="openMediaModal"
          class="relative aspect-video rounded border border-gray-200 overflow-hidden bg-gray-100 group cursor-pointer hover:border-[#2271b1] transition-all shadow-2xs dark:bg-slate-800 dark:border-slate-700/80"
          title="Click the image to edit or update"
        >
          <img 
            :src="imageUrl" 
            alt="Featured Image Preview" 
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            @error="onImgError"
          />
          <!-- Hover Overlay Hint -->
          <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-medium">
            <ImageIcon class="w-6 h-6 mb-1" />
            <span>Click to change image</span>
          </div>
        </div>

        <!-- Action Links Below Image -->
        <div class="flex items-center justify-between pt-1">
          <button 
            type="button" 
            @click="openMediaModal"
            class="text-[#2271b1] hover:underline text-xs cursor-pointer text-left"
          >
            Click the image to edit or update
          </button>
          <button 
            type="button" 
            @click="removeImage"
            class="text-rose-600 hover:text-rose-800 hover:underline flex items-center space-x-1 cursor-pointer shrink-0 ml-2"
          >
            <Trash2 class="w-3 h-3" />
            <span>Remove featured image</span>
          </button>
        </div>
      </div>

      <!-- If no image set -->
      <div 
        v-else 
        @click="openMediaModal"
        class="space-y-2.5 text-center py-6 border-2 border-dashed border-gray-200 dark:border-slate-700 hover:border-[#2271b1] hover:bg-blue-50/20 dark:hover:bg-blue-950/20 transition-all rounded-md cursor-pointer group"
      >
        <ImageIcon class="w-9 h-9 text-gray-300 group-hover:text-[#2271b1] mx-auto transition-colors" />
        <div>
          <button 
            type="button" 
            @click.stop="openMediaModal"
            class="text-[#2271b1] font-medium hover:underline text-xs cursor-pointer"
          >
            Set featured image
          </button>
          <p class="text-[11px] text-gray-400 mt-0.5">Choose from Media Library or upload new file</p>
        </div>
      </div>
    </div>

    <!-- WordPress Add Media Modal for Featured Image -->
    <MediaModal
      :show="showMediaModal"
      title="Featured Image"
      button-text="Set featured image"
      initial-action="featured"
      :initial-url="imageUrl"
      @close="showMediaModal = false"
      @insert="handleSelectFeaturedImage"
    />
  </div>
</template>
