<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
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
        class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
        @click.self="$emit('close')"
      >
        <!-- Modal Container -->
        <div class="relative w-full max-w-5xl max-h-[92vh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-700/20 animate-in fade-in zoom-in-95 duration-200">
          <!-- Header Bar -->
          <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center space-x-2">
              <span class="w-2.5 h-2.5 rounded-full bg-red-600"></span>
              <h3 class="text-sm sm:text-base font-bold tracking-tight">
                {{ title || (locale === 'en' ? '3D Ceiling Technical Drawing Specifications' : 'Gambar Teknis Spesifikasi Ceiling 3D') }}
              </h3>
            </div>

            <!-- Controls -->
            <div class="flex items-center space-x-2">
              <button
                type="button"
                @click="toggleZoom"
                class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                :title="isZoomed ? t('product_page.zoom_out') : t('product_page.zoom_in')"
              >
                <ZoomOut v-if="isZoomed" :size="18" />
                <ZoomIn v-else :size="18" />
              </button>

              <a
                :href="imageUrl"
                :download="imageUrl.split('/').pop() || 'spesifikasi-teknis.png'"
                class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                :title="t('product_page.download_image')"
              >
                <Download :size="18" />
              </a>

              <button
                type="button"
                @click="$emit('close')"
                class="p-2 rounded-lg bg-red-600/90 hover:bg-red-600 text-white transition-colors cursor-pointer"
                :title="t('product_page.close')"
              >
                <X :size="18" />
              </button>
            </div>
          </div>

          <!-- Image Viewer Content -->
          <div class="flex-1 overflow-auto p-4 sm:p-6 bg-slate-100 flex items-center justify-center">
            <img
              :src="imageUrl"
              :alt="title || (locale === 'en' ? 'Technical Drawing Specification' : 'Gambar Teknis Spesifikasi')"
              class="h-auto transition-all duration-300 select-none"
              :class="isZoomed ? 'max-w-none w-[150%] cursor-zoom-out' : 'max-w-full max-h-[75vh] object-contain cursor-zoom-in'"
              @click="toggleZoom"
            />
          </div>

          <!-- Footer Caption -->
          <div class="px-5 py-2.5 bg-slate-900/90 text-slate-300 text-[11px] sm:text-xs flex items-center justify-between">
            <span>PT Kencana Maju Bersama &mdash; {{ locale === 'en' ? 'Official Technical Document' : 'Dokumen Teknis Resmi' }}</span>
            <span class="text-slate-400">{{ t('product_page.click_zoom') }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
