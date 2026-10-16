<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { X, ZoomIn, ZoomOut, Maximize2, Minimize2, Download } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()

const props = defineProps<{
  isOpen: boolean
  imageUrl: string
  title?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const isZoomed = ref(false)
const isFullscreen = ref(false)

const toggleZoom = () => {
  isZoomed.value = !isZoomed.value
}

const toggleFullscreen = () => {
  if (typeof document === 'undefined') return
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().then(() => {
      isFullscreen.value = true
    }).catch(() => {})
  } else {
    document.exitFullscreen().then(() => {
      isFullscreen.value = false
    }).catch(() => {})
  }
}

const onFullscreenChange = () => {
  if (typeof document === 'undefined') return
  isFullscreen.value = !!document.fullscreenElement
}

// Reset zoom & exit fullscreen when modal closes or when image URL changes
watch(() => props.isOpen, (open) => {
  if (!open) {
    isZoomed.value = false
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    }
  }
})

watch(() => props.imageUrl, () => {
  isZoomed.value = false
})

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.isOpen) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/80 backdrop-blur-xs overflow-auto select-none"
        @click.self="$emit('close')"
      >
        <!-- Top Right Clean Lightbox Controls -->
        <div class="fixed top-3 right-3 sm:top-5 sm:right-6 z-[110] flex items-center space-x-1 sm:space-x-2">
          <!-- Fullscreen Toggle -->
          <button
            type="button"
            @click.stop="toggleFullscreen"
            class="p-2 sm:p-2.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 active:bg-white/25 transition-all cursor-pointer focus:outline-none"
            :title="isFullscreen ? (locale === 'en' ? 'Exit Fullscreen' : 'Keluar Layar Penuh') : (locale === 'en' ? 'Fullscreen' : 'Layar Penuh')"
            :aria-label="isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'"
          >
            <Minimize2 v-if="isFullscreen" class="w-5 h-5 sm:w-6 sm:h-6" />
            <Maximize2 v-else class="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <!-- Zoom Toggle -->
          <button
            type="button"
            @click.stop="toggleZoom"
            class="p-2 sm:p-2.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 active:bg-white/25 transition-all cursor-pointer focus:outline-none"
            :title="isZoomed ? (locale === 'en' ? 'Zoom Out' : 'Perkecil') : (locale === 'en' ? 'Zoom In' : 'Perbesar')"
            :aria-label="isZoomed ? 'Zoom Out' : 'Zoom In'"
          >
            <ZoomOut v-if="isZoomed" class="w-5 h-5 sm:w-6 sm:h-6" />
            <ZoomIn v-else class="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <!-- Download -->
          <a
            v-if="imageUrl"
            :href="imageUrl"
            :download="imageUrl.split('/').pop() || 'spesifikasi-teknis.png'"
            class="p-2 sm:p-2.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 active:bg-white/25 transition-all cursor-pointer focus:outline-none"
            :title="locale === 'en' ? 'Download Image' : 'Unduh Gambar'"
            :aria-label="locale === 'en' ? 'Download Image' : 'Unduh Gambar'"
            @click.stop
          >
            <Download class="w-5 h-5 sm:w-6 sm:h-6" />
          </a>

          <!-- Close Button -->
          <button
            type="button"
            @click.stop="$emit('close')"
            class="p-2 sm:p-2.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 active:bg-white/25 transition-all cursor-pointer focus:outline-none"
            :title="locale === 'en' ? 'Close' : 'Tutup'"
            :aria-label="locale === 'en' ? 'Close' : 'Tutup'"
          >
            <X class="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <!-- Technical Drawing Image Only (Centered, proportional sizing like Image 2) -->
        <img
          v-if="imageUrl"
          :src="imageUrl"
          :alt="title || (locale === 'en' ? 'Technical Drawing Specification' : 'Gambar Teknis Spesifikasi')"
          class="transition-all duration-300 select-none drop-shadow-2xl animate-in fade-in zoom-in-95 pointer-events-auto"
          :class="isZoomed
            ? 'max-w-none max-h-none w-auto sm:min-w-[1100px] cursor-zoom-out my-auto'
            : 'max-w-[85vw] sm:max-w-xl md:max-w-2xl max-h-[58vh] sm:max-h-[62vh] w-auto h-auto object-contain cursor-zoom-in'"
          @click.stop="toggleZoom"
        />
      </div>
    </Transition>
  </Teleport>
</template>
