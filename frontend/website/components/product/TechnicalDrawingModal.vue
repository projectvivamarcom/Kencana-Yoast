<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { X, ZoomIn, ZoomOut, Download } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

const props = defineProps<{
  isOpen: boolean
  imageUrl: string
  title?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const isZoomed = ref(false)

const toggleZoom = () => {
  isZoomed.value = !isZoomed.value
}

// Reset zoom when modal opens/closes or when image URL changes
watch(() => props.isOpen, (open) => {
  if (!open) {
    isZoomed.value = false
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
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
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
        class="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 md:p-6 bg-slate-950/80 backdrop-blur-xs"
        @click.self="$emit('close')"
      >
        <!-- Modal Container (Sleek, compact & precisely proportioned) -->
        <div
          class="relative w-full max-w-xl sm:max-w-2xl max-h-[85vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-slate-700/30 animate-in fade-in zoom-in-95 duration-200"
          @click.stop
        >
          <!-- Header Bar -->
          <div class="px-4 py-2.5 sm:px-5 sm:py-3 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 gap-3">
            <div class="flex items-center space-x-2.5 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0"></span>
              <h3 class="text-xs sm:text-sm font-semibold tracking-tight truncate text-slate-100" :title="title">
                {{ title || (locale === 'en' ? 'Technical Drawing Specifications' : 'Gambar Teknis Spesifikasi') }}
              </h3>
            </div>

            <!-- Controls -->
            <div class="flex items-center space-x-1.5 shrink-0">
              <button
                type="button"
                @click.stop="toggleZoom"
                class="p-1.5 sm:p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer focus:outline-none"
                :title="isZoomed ? (locale === 'en' ? 'Zoom Out' : 'Perkecil') : (locale === 'en' ? 'Zoom In' : 'Perbesar')"
                :aria-label="isZoomed ? 'Zoom Out' : 'Zoom In'"
              >
                <ZoomOut v-if="isZoomed" :size="16" />
                <ZoomIn v-else :size="16" />
              </button>

              <a
                v-if="imageUrl"
                :href="imageUrl"
                :download="imageUrl.split('/').pop() || 'spesifikasi-teknis.png'"
                class="p-1.5 sm:p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer focus:outline-none"
                :title="locale === 'en' ? 'Download Image' : 'Unduh Gambar'"
                :aria-label="locale === 'en' ? 'Download Image' : 'Unduh Gambar'"
                @click.stop
              >
                <Download :size="16" />
              </a>

              <button
                type="button"
                @click.stop="$emit('close')"
                class="p-1.5 sm:p-2 rounded-lg bg-red-600/90 hover:bg-red-600 text-white transition-colors cursor-pointer focus:outline-none"
                :title="locale === 'en' ? 'Close' : 'Tutup'"
                :aria-label="locale === 'en' ? 'Close' : 'Tutup'"
              >
                <X :size="16" />
              </button>
            </div>
          </div>

          <!-- Image Viewer Content -->
          <div
            class="flex-1 overflow-auto p-4 sm:p-6 bg-slate-50/70 flex items-center justify-center select-none"
            :class="isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'"
            @click="toggleZoom"
          >
            <img
              v-if="imageUrl"
              :src="imageUrl"
              :alt="title || (locale === 'en' ? 'Technical Drawing Specification' : 'Gambar Teknis Spesifikasi')"
              class="transition-all duration-300 select-none m-auto"
              :class="isZoomed ? 'max-w-none w-[160%] sm:w-[180%]' : 'max-w-full max-h-[44vh] sm:max-h-[50vh] object-contain'"
            />
          </div>

          <!-- Footer Caption -->
          <div class="px-4 py-2 sm:px-5 sm:py-2.5 bg-slate-900 border-t border-slate-800 text-slate-400 text-[10px] sm:text-xs flex items-center justify-between">
            <span class="truncate pr-2">PT Kencana Maju Bersama &mdash; {{ locale === 'en' ? 'Official Technical Document' : 'Dokumen Teknis Resmi' }}</span>
            <span class="text-slate-400 shrink-0 font-medium">
              {{ isZoomed ? (locale === 'en' ? 'Click image to reset' : 'Klik gambar untuk reset') : (locale === 'en' ? 'Click image to zoom' : 'Klik gambar untuk zoom') }}
            </span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
