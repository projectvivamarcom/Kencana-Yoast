<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ZoomIn, ZoomOut, RotateCcw, X, Move } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { locale } = useI18n()

export interface ZoomModalItem {
  id?: string
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt?: string
}

const props = defineProps<{
  item: ZoomModalItem | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

// Transformation State
const scale = ref(1)
const translateX = ref(0)
const translateY = ref(0)
const isDragging = ref(false)

const viewportRef = ref<HTMLDivElement | null>(null)

// Dragging tracking
let startMouseX = 0
let startMouseY = 0
let startTranslateX = 0
let startTranslateY = 0
let hasMovedDuringDrag = false

// Touch tracking for pinch-to-zoom
let touchStartDistance = 0
let touchStartScale = 1
let touchStartCenter = { x: 0, y: 0 }
let lastTouchPos = { x: 0, y: 0 }

const zoomPercentage = computed(() => `${Math.round(scale.value * 100)}%`)

const resetTransform = () => {
  scale.value = 1
  translateX.value = 0
  translateY.value = 0
}

watch(() => props.item, () => {
  resetTransform()
})

// Set scale with boundaries and re-centering if scale resets to 1
const setScale = (newScale: number, centerX = 0, centerY = 0) => {
  const clampedScale = Math.min(Math.max(newScale, 1), 4.5)

  if (clampedScale <= 1.01) {
    resetTransform()
    return
  }

  // Zoom centered around focal point
  const currentScale = scale.value
  const factor = clampedScale / currentScale

  translateX.value = centerX - (centerX - translateX.value) * factor
  translateY.value = centerY - (centerY - translateY.value) * factor
  scale.value = clampedScale
}

const zoomIn = () => {
  setScale(Math.min(scale.value + 0.4, 4.5))
}

const zoomOut = () => {
  setScale(Math.max(scale.value - 0.4, 1))
}

const toggleZoomPreset = () => {
  if (scale.value > 1.2) {
    resetTransform()
  } else {
    setScale(2.2)
  }
}

// Mouse Wheel Zoom: Zoom into cursor position
const handleWheel = (e: WheelEvent) => {
  e.preventDefault()
  if (!viewportRef.value) return

  const rect = viewportRef.value.getBoundingClientRect()
  // Cursor position relative to center of viewport
  const cursorX = e.clientX - (rect.left + rect.width / 2)
  const cursorY = e.clientY - (rect.top + rect.height / 2)

  const delta = e.deltaY < 0 ? 0.25 : -0.25
  setScale(scale.value + delta, cursorX, cursorY)
}

// Mouse Drag / Pan Handlers
const handleMouseDown = (e: MouseEvent) => {
  // Only handle left click
  if (e.button !== 0) return

  isDragging.value = true
  hasMovedDuringDrag = false
  startMouseX = e.clientX
  startMouseY = e.clientY
  startTranslateX = translateX.value
  startTranslateY = translateY.value

  window.addEventListener('mousemove', handleWindowMouseMove)
  window.addEventListener('mouseup', handleWindowMouseUp)
}

const handleWindowMouseMove = (e: MouseEvent) => {
  if (!isDragging.value) return

  const dx = e.clientX - startMouseX
  const dy = e.clientY - startMouseY

  if (Math.hypot(dx, dy) > 4) {
    hasMovedDuringDrag = true
  }

  // Free pan when zoomed in; slightly dampened pan when at 1x
  const damp = scale.value <= 1 ? 0.2 : 1
  translateX.value = startTranslateX + dx * damp
  translateY.value = startTranslateY + dy * damp
}

const handleWindowMouseUp = () => {
  if (!isDragging.value) return
  isDragging.value = false
  window.removeEventListener('mousemove', handleWindowMouseMove)
  window.removeEventListener('mouseup', handleWindowMouseUp)

  // If dragged at 1x scale, bounce back to center
  if (scale.value <= 1) {
    translateX.value = 0
    translateY.value = 0
  }
}

// Double click to toggle zoom at clicked point
const handleDoubleClick = (e: MouseEvent) => {
  if (!viewportRef.value) return

  if (scale.value > 1.2) {
    resetTransform()
  } else {
    const rect = viewportRef.value.getBoundingClientRect()
    const cursorX = e.clientX - (rect.left + rect.width / 2)
    const cursorY = e.clientY - (rect.top + rect.height / 2)
    setScale(2.4, cursorX, cursorY)
  }
}

// Touch Support (Single finger pan, two-finger pinch-to-zoom)
const getTouchDistance = (t1: Touch, t2: Touch) => {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
}

const handleTouchStart = (e: TouchEvent) => {
  if (e.touches.length === 1) {
    isDragging.value = true
    hasMovedDuringDrag = false
    startMouseX = e.touches[0].clientX
    startMouseY = e.touches[0].clientY
    startTranslateX = translateX.value
    startTranslateY = translateY.value
    lastTouchPos = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  } else if (e.touches.length === 2 && viewportRef.value) {
    isDragging.value = false
    touchStartDistance = getTouchDistance(e.touches[0], e.touches[1])
    touchStartScale = scale.value

    const rect = viewportRef.value.getBoundingClientRect()
    const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2
    const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2
    touchStartCenter = {
      x: midX - (rect.left + rect.width / 2),
      y: midY - (rect.top + rect.height / 2)
    }
  }
}

const handleTouchMove = (e: TouchEvent) => {
  if (e.touches.length === 1 && isDragging.value) {
    const dx = e.touches[0].clientX - startMouseX
    const dy = e.touches[0].clientY - startMouseY
    if (Math.hypot(dx, dy) > 4) {
      hasMovedDuringDrag = true
    }
    translateX.value = startTranslateX + dx
    translateY.value = startTranslateY + dy
  } else if (e.touches.length === 2 && touchStartDistance > 0) {
    e.preventDefault()
    const currentDist = getTouchDistance(e.touches[0], e.touches[1])
    const newScale = touchStartScale * (currentDist / touchStartDistance)
    setScale(newScale, touchStartCenter.x, touchStartCenter.y)
  }
}

const handleTouchEnd = (e: TouchEvent) => {
  if (e.touches.length === 0) {
    isDragging.value = false
    if (scale.value <= 1) {
      resetTransform()
    }
  } else if (e.touches.length === 1) {
    // Transitioned from pinch to 1-finger pan
    isDragging.value = true
    startMouseX = e.touches[0].clientX
    startMouseY = e.touches[0].clientY
    startTranslateX = translateX.value
    startTranslateY = translateY.value
  }
}

// Keyboard shortcuts (Escape, +, -, 0, Arrow keys)
const handleKeydown = (e: KeyboardEvent) => {
  if (!props.item) return

  if (e.key === 'Escape') {
    emit('close')
  } else if (e.key === '+' || e.key === '=') {
    zoomIn()
  } else if (e.key === '-' || e.key === '_') {
    zoomOut()
  } else if (e.key === '0' || e.key === 'r' || e.key === 'R') {
    resetTransform()
  } else if (e.key === 'ArrowLeft') {
    translateX.value += 40
  } else if (e.key === 'ArrowRight') {
    translateX.value -= 40
  } else if (e.key === 'ArrowUp') {
    translateY.value += 40
  } else if (e.key === 'ArrowDown') {
    translateY.value -= 40
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeydown)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('mousemove', handleWindowMouseMove)
    window.removeEventListener('mouseup', handleWindowMouseUp)
  }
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
        v-if="item"
        class="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-xs select-none"
        @click.self="$emit('close')"
      >
        <div
          class="relative w-full max-w-5xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200"
        >
          <!-- Modal Header -->
          <div class="flex items-center justify-between px-5 sm:px-7 py-3.5 sm:py-4 border-b border-slate-100 bg-white shrink-0 z-20">
            <h3 class="text-sm sm:text-base lg:text-lg font-bold text-slate-900 leading-snug truncate pr-3">
              {{ translateProductText(item.title, locale) }}
            </h3>

            <!-- Top Header Actions: Zoom Level Controls & Close Button -->
            <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <!-- Floating Zoom Toolbar -->
              <div class="flex items-center bg-white rounded-lg border border-slate-200/90 shadow-2xs p-0.5 sm:p-1">
                <!-- Zoom Out Button -->
                <button
                  type="button"
                  @click="zoomOut"
                  :disabled="scale <= 1"
                  class="p-1 sm:p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent text-slate-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  :title="locale === 'en' ? 'Zoom Out (-)' : 'Kecilkan (-)'"
                  aria-label="Zoom Out"
                >
                  <ZoomOut class="w-4 h-4 text-slate-700" />
                </button>

                <!-- Zoom Percentage Indicator (Clickable to Reset) -->
                <button
                  type="button"
                  @click="toggleZoomPreset"
                  class="px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-slate-700 hover:text-red-600 transition-colors min-w-[44px] text-center cursor-pointer"
                  :title="locale === 'en' ? 'Click to toggle zoom' : 'Klik untuk ubah zoom'"
                >
                  {{ zoomPercentage }}
                </button>

                <!-- Zoom In Button -->
                <button
                  type="button"
                  @click="zoomIn"
                  :disabled="scale >= 4.5"
                  class="p-1 sm:p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent text-slate-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  :title="locale === 'en' ? 'Zoom In (+)' : 'Perbesar (+)'"
                  aria-label="Zoom In"
                >
                  <ZoomIn class="w-4 h-4 text-slate-700" />
                </button>

                <div class="w-px h-4 bg-slate-200 mx-1"></div>

                <!-- Reset / Fit Button -->
                <button
                  type="button"
                  @click="resetTransform"
                  :disabled="scale === 1 && translateX === 0 && translateY === 0"
                  class="p-1 sm:p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent text-slate-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  :title="locale === 'en' ? 'Reset Fit (0)' : 'Sesuaikan Layar / Reset'"
                  aria-label="Reset Fit"
                >
                  <RotateCcw class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-700" />
                </button>
              </div>

              <!-- Close Button -->
              <button
                type="button"
                @click="$emit('close')"
                class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200/90 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                :title="locale === 'en' ? 'Close (Esc)' : 'Tutup (Esc)'"
                aria-label="Close"
              >
                <X class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Modal Canvas: Interactive Zoom & Pan Area -->
          <div
            ref="viewportRef"
            class="relative flex-1 overflow-hidden p-4 sm:p-6 flex items-center justify-center bg-slate-50/70 min-h-[350px] sm:min-h-[460px] md:min-h-[520px] max-h-[78vh] touch-none select-none"
            :class="[
              isDragging ? 'cursor-grabbing' : (scale > 1.05 ? 'cursor-grab' : 'cursor-zoom-in')
            ]"
            @wheel="handleWheel"
            @mousedown="handleMouseDown"
            @dblclick="handleDoubleClick"
            @touchstart="handleTouchStart"
            @touchmove="handleTouchMove"
            @touchend="handleTouchEnd"
          >
            <!-- Movable & Scalable Transform Layer -->
            <div
              class="flex items-center justify-center will-change-transform"
              :style="{
                transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
                transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
              }"
            >
              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                class="max-w-[85vw] max-h-[60vh] sm:max-h-[70vh] w-auto h-auto object-contain select-none drop-shadow-md pointer-events-none"
                draggable="false"
                loading="eager"
              />
            </div>

            <!-- Helpful Floating UX Hint Pill at Bottom of Viewport -->
            <div class="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-medium shadow-md border border-white/10">
                <Move class="w-3 h-3 text-red-400 shrink-0" />
                <span class="hidden sm:inline">
                  {{ locale === 'en'
                    ? 'Scroll mouse to zoom • Click & drag to pan • Double click to zoom'
                    : 'Scroll mouse untuk zoom • Klik & geser untuk melihat detail • Dobel klik untuk perbesar'
                  }}
                </span>
                <span class="sm:hidden">
                  {{ locale === 'en'
                    ? 'Pinch or drag to explore details'
                    : 'Geser & cubit untuk melihat detail'
                  }}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
