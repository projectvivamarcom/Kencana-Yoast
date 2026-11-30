<script setup lang="ts">
import { ref, reactive, watch, onMounted, onBeforeUnmount, computed, nextTick } from 'vue'
import {
  X,
  Check,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Crop,
  SlidersHorizontal,
  Maximize2,
  Undo2,
  Loader2,
  Sparkles,
  Sun,
  Contrast,
  Droplet,
  RefreshCw,
  CheckCheck
} from 'lucide-vue-next'
import type { MediaItem } from '../types/media.types'
import { useMedia } from '../composables/useMedia'

const props = defineProps<{
  show: boolean
  item: MediaItem | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved', updated: MediaItem): void
}>()

const { editMediaImage } = useMedia()

// Active Tool Tab: 'crop' | 'rotate' | 'resize' | 'adjust' | 'filter'
const activeTool = ref<'crop' | 'rotate' | 'resize' | 'adjust' | 'filter'>('crop')

// Image Elements
const canvasRef = ref<HTMLCanvasElement | null>(null)
const canvasContainerRef = ref<HTMLDivElement | null>(null)
const isImageLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')

// Image Dimensions
const origWidth = ref(0)
const origHeight = ref(0)
const currentWidth = ref(0)
const currentHeight = ref(0)
let sourceImage: HTMLImageElement | null = null

// History for Undo
interface HistoryState {
  dataUrl: string
  width: number
  height: number
  rotation: number
  flipH: false
  flipV: false
}
const history = ref<HistoryState[]>([])

// Transformation State
const state = reactive({
  rotation: 0, // 0, 90, 180, 270
  flipH: false,
  flipV: false,
  // Crop settings
  isCropActive: true,
  cropRatio: 'free' as 'free' | '1:1' | '16:9' | '4:3' | '3:2',
  cropBox: { x: 10, y: 10, width: 80, height: 80 }, // in percentage [0..100]
  // Resize settings
  targetWidth: 0,
  targetHeight: 0,
  keepAspectRatio: true,
  // Adjustments
  brightness: 100, // 30 to 180 (100 = normal)
  contrast: 100,   // 40 to 180 (100 = normal)
  saturation: 100, // 0 to 200 (100 = normal)
  // Preset filter
  filterPreset: 'normal' as 'normal' | 'grayscale' | 'sepia' | 'warm' | 'cool' | 'contrast'
})

// Dragging & Resizing State
type DragMode = 'none' | 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
const dragMode = ref<DragMode>('none')
let dragStartMouse = { x: 0, y: 0 }
let dragStartBox = { x: 10, y: 10, width: 80, height: 80 }

// Helper to get ratio number
const getAspectRatioNumber = (ratio: string): number => {
  if (ratio === '1:1') return 1
  if (ratio === '16:9') return 16 / 9
  if (ratio === '4:3') return 4 / 3
  if (ratio === '3:2') return 3 / 2
  return 1
}

// Clean url to ensure local paths stay relative (avoid cross-origin tainting)
const getCleanUrl = (rawUrl: string): string => {
  if (!rawUrl) return ''
  return rawUrl.replace(/^https?:\/\/(127\.0\.0\.1|localhost):8080\/uploads\//, '/uploads/')
}

// Load image into memory safely using Blob objectURL to guarantee untainted canvas
const loadImage = async (isReset = false) => {
  if (!props.item?.url) return
  isImageLoading.value = true
  errorMessage.value = ''

  let targetUrl = getCleanUrl(props.item.url)
  if (isReset) {
    targetUrl += (targetUrl.includes('?') ? '&' : '?') + `t=${Date.now()}`
  }

  // Helper to init source image and trigger preview
  const initLoadedImage = (img: HTMLImageElement) => {
    origWidth.value = img.naturalWidth
    origHeight.value = img.naturalHeight
    currentWidth.value = img.naturalWidth
    currentHeight.value = img.naturalHeight
    state.targetWidth = img.naturalWidth
    state.targetHeight = img.naturalHeight

    if (!isReset) {
      history.value = []
    }
    resetTransformations(false)
    isImageLoading.value = false
    nextTick(() => {
      renderPreview()
    })
  }

  try {
    // 1. Fetch as Blob to create same-origin ObjectURL (guarantees canvas NEVER gets tainted!)
    const response = await fetch(targetUrl, { mode: 'cors' })
    if (response.ok) {
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      const blobImg = new Image()
      blobImg.onload = () => {
        sourceImage = blobImg
        initLoadedImage(blobImg)
      }
      blobImg.onerror = () => {
        fallbackDirectLoad(targetUrl, isReset, initLoadedImage)
      }
      blobImg.src = blobUrl
      return
    }
  } catch (err) {
    console.warn('Blob fetch failed, falling back to direct image load:', err)
  }

  // 2. Fallback to direct Image element load
  fallbackDirectLoad(targetUrl, isReset, initLoadedImage)
}

const fallbackDirectLoad = (url: string, isReset: boolean, onLoaded: (img: HTMLImageElement) => void) => {
  const directImg = new Image()
  directImg.crossOrigin = 'anonymous'

  directImg.onload = () => {
    sourceImage = directImg
    onLoaded(directImg)
  }

  directImg.onerror = () => {
    isImageLoading.value = false
    errorMessage.value = 'Gagal memuat gambar untuk diedit. Pastikan URL gambar dapat diakses.'
  }

  directImg.src = url
}

watch(
  () => [props.show, props.item?.url],
  ([isOpen]) => {
    if (isOpen) {
      activeTool.value = 'crop'
      state.isCropActive = true
      loadImage()
    }
  },
  { immediate: true }
)

// When switching to crop tab, ensure crop box is active
watch(activeTool, (tool) => {
  if (tool === 'crop') {
    state.isCropActive = true
  }
})

// Reset all transforms to original
const resetTransformations = (reRender = true) => {
  state.rotation = 0
  state.flipH = false
  state.flipV = false
  state.isCropActive = true
  state.cropRatio = 'free'
  state.cropBox = { x: 10, y: 10, width: 80, height: 80 }
  state.targetWidth = currentWidth.value
  state.targetHeight = currentHeight.value
  state.keepAspectRatio = true
  state.brightness = 100
  state.contrast = 100
  state.saturation = 100
  state.filterPreset = 'normal'
  if (reRender) {
    renderPreview()
  }
}

// Reset entire image back to DB version
const resetAll = () => {
  loadImage(true)
}

// Rotation actions
const rotateRight = () => {
  state.rotation = (state.rotation + 90) % 360
  renderPreview()
}

const rotateLeft = () => {
  state.rotation = (state.rotation + 270) % 360
  renderPreview()
}

const toggleFlipH = () => {
  state.flipH = !state.flipH
  renderPreview()
}

const toggleFlipV = () => {
  state.flipV = !state.flipV
  renderPreview()
}

// Aspect ratio change
const setCropRatio = (ratio: 'free' | '1:1' | '16:9' | '4:3' | '3:2') => {
  state.cropRatio = ratio
  state.isCropActive = true

  if (!canvasRef.value) return
  const imgW = canvasRef.value.width || currentWidth.value || 100
  const imgH = canvasRef.value.height || currentHeight.value || 100

  if (ratio === 'free') {
    state.cropBox = { x: 10, y: 10, width: 80, height: 80 }
    return
  }

  const targetRatio = getAspectRatioNumber(ratio)
  const currentRatio = imgW / imgH

  let boxW_pct = 80
  let boxH_pct = 80

  if (targetRatio > currentRatio) {
    boxW_pct = 85
    const pixelW = (boxW_pct / 100) * imgW
    const pixelH = pixelW / targetRatio
    boxH_pct = (pixelH / imgH) * 100
  } else {
    boxH_pct = 85
    const pixelH = (boxH_pct / 100) * imgH
    const pixelW = pixelH * targetRatio
    boxW_pct = (pixelW / imgW) * 100
  }

  state.cropBox = {
    x: Math.max(0, parseFloat(((100 - boxW_pct) / 2).toFixed(1))),
    y: Math.max(0, parseFloat(((100 - boxH_pct) / 2).toFixed(1))),
    width: Math.min(100, parseFloat(boxW_pct.toFixed(1))),
    height: Math.min(100, parseFloat(boxH_pct.toFixed(1)))
  }
}

// Real-time crop pixel dimensions
const cropPixelWidth = computed(() => {
  if (!canvasRef.value) return 0
  return Math.round((state.cropBox.width / 100) * canvasRef.value.width)
})

const cropPixelHeight = computed(() => {
  if (!canvasRef.value) return 0
  return Math.round((state.cropBox.height / 100) * canvasRef.value.height)
})

// Apply Crop (Slice current canvas directly)
const applyCrop = () => {
  if (!canvasRef.value || !sourceImage) return
  const canvas = canvasRef.value

  const srcX = Math.round((state.cropBox.x / 100) * canvas.width)
  const srcY = Math.round((state.cropBox.y / 100) * canvas.height)
  const srcW = Math.max(10, Math.round((state.cropBox.width / 100) * canvas.width))
  const srcH = Math.max(10, Math.round((state.cropBox.height / 100) * canvas.height))

  const tempCanvas = document.createElement('canvas')
  tempCanvas.width = srcW
  tempCanvas.height = srcH
  const tempCtx = tempCanvas.getContext('2d')
  if (!tempCtx) return

  tempCtx.drawImage(canvas, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH)
  const croppedDataUrl = tempCanvas.toDataURL('image/png')

  // Save history
  history.value.push({
    dataUrl: sourceImage.src,
    width: currentWidth.value,
    height: currentHeight.value,
    rotation: state.rotation,
    flipH: false,
    flipV: false
  })

  // Load cropped slice as new working source
  const newImg = new Image()
  newImg.onload = () => {
    sourceImage = newImg
    currentWidth.value = srcW
    currentHeight.value = srcH
    state.targetWidth = srcW
    state.targetHeight = srcH
    state.rotation = 0
    state.flipH = false
    state.flipV = false
    state.cropBox = { x: 10, y: 10, width: 80, height: 80 }
    state.isCropActive = false
    renderPreview()
  }
  newImg.src = croppedDataUrl
}

// Undo Last Action
const undoLastAction = () => {
  if (history.value.length === 0) return
  const prev = history.value.pop()
  if (!prev) return

  const restored = new Image()
  restored.onload = () => {
    sourceImage = restored
    currentWidth.value = prev.width
    currentHeight.value = prev.height
    state.targetWidth = prev.width
    state.targetHeight = prev.height
    state.rotation = prev.rotation
    state.flipH = prev.flipH
    state.flipV = prev.flipV
    state.isCropActive = false
    renderPreview()
  }
  restored.src = prev.dataUrl
}

// Resize handlers
const onTargetWidthChange = (val: number) => {
  state.targetWidth = Math.max(10, Math.round(val))
  if (state.keepAspectRatio && currentWidth.value > 0) {
    const ratio = currentHeight.value / currentWidth.value
    state.targetHeight = Math.max(10, Math.round(state.targetWidth * ratio))
  }
}

const onTargetHeightChange = (val: number) => {
  state.targetHeight = Math.max(10, Math.round(val))
  if (state.keepAspectRatio && currentHeight.value > 0) {
    const ratio = currentWidth.value / currentHeight.value
    state.targetWidth = Math.max(10, Math.round(state.targetHeight * ratio))
  }
}

const scaleByPercent = (pct: number) => {
  const newW = Math.round((currentWidth.value * pct) / 100)
  onTargetWidthChange(newW)
}

// Drag & Resize Mouse/Touch Handlers
const getDomDimensions = () => {
  if (!canvasContainerRef.value) return { w: 1, h: 1 }
  const rect = canvasContainerRef.value.getBoundingClientRect()
  return { w: Math.max(1, rect.width), h: Math.max(1, rect.height) }
}

const onBoxMouseDown = (e: MouseEvent) => {
  e.preventDefault()
  e.stopPropagation()
  dragMode.value = 'move'
  dragStartMouse = { x: e.clientX, y: e.clientY }
  dragStartBox = { ...state.cropBox }
  window.addEventListener('mousemove', onWindowMouseMove)
  window.addEventListener('mouseup', onWindowMouseUp)
}

const onHandleMouseDown = (handle: DragMode, e: MouseEvent) => {
  e.preventDefault()
  e.stopPropagation()
  dragMode.value = handle
  dragStartMouse = { x: e.clientX, y: e.clientY }
  dragStartBox = { ...state.cropBox }
  window.addEventListener('mousemove', onWindowMouseMove)
  window.addEventListener('mouseup', onWindowMouseUp)
}

const onWindowMouseMove = (e: MouseEvent) => {
  if (dragMode.value === 'none') return
  const { w, h } = getDomDimensions()
  const dxPct = ((e.clientX - dragStartMouse.x) / w) * 100
  const dyPct = ((e.clientY - dragStartMouse.y) / h) * 100

  if (dragMode.value === 'move') {
    const maxX = 100 - dragStartBox.width
    const maxY = 100 - dragStartBox.height
    state.cropBox.x = Math.max(0, Math.min(maxX, parseFloat((dragStartBox.x + dxPct).toFixed(1))))
    state.cropBox.y = Math.max(0, Math.min(maxY, parseFloat((dragStartBox.y + dyPct).toFixed(1))))
  } else {
    let newX = dragStartBox.x
    let newY = dragStartBox.y
    let newW = dragStartBox.width
    let newH = dragStartBox.height
    const minSize = 5

    if (dragMode.value.includes('w')) {
      const allowedDx = Math.min(dxPct, dragStartBox.width - minSize)
      const clampedDx = Math.max(-dragStartBox.x, allowedDx)
      newX = dragStartBox.x + clampedDx
      newW = dragStartBox.width - clampedDx
    }
    if (dragMode.value.includes('e')) {
      const maxW = 100 - dragStartBox.x
      newW = Math.max(minSize, Math.min(maxW, dragStartBox.width + dxPct))
    }
    if (dragMode.value.includes('n')) {
      const allowedDy = Math.min(dyPct, dragStartBox.height - minSize)
      const clampedDy = Math.max(-dragStartBox.y, allowedDy)
      newY = dragStartBox.y + clampedDy
      newH = dragStartBox.height - clampedDy
    }
    if (dragMode.value.includes('s')) {
      const maxH = 100 - dragStartBox.y
      newH = Math.max(minSize, Math.min(maxH, dragStartBox.height + dyPct))
    }

    if (state.cropRatio !== 'free' && canvasRef.value) {
      const targetAspect = getAspectRatioNumber(state.cropRatio)
      const imgAspect = canvasRef.value.width / canvasRef.value.height
      newH = (newW * imgAspect) / targetAspect

      if (newY + newH > 100) {
        newH = 100 - newY
        newW = (newH * targetAspect) / imgAspect
      }
    }

    state.cropBox.x = Math.max(0, Math.min(100 - minSize, parseFloat(newX.toFixed(1))))
    state.cropBox.y = Math.max(0, Math.min(100 - minSize, parseFloat(newY.toFixed(1))))
    state.cropBox.width = Math.max(minSize, Math.min(100 - state.cropBox.x, parseFloat(newW.toFixed(1))))
    state.cropBox.height = Math.max(minSize, Math.min(100 - state.cropBox.y, parseFloat(newH.toFixed(1))))
  }
}

const onWindowMouseUp = () => {
  dragMode.value = 'none'
  window.removeEventListener('mousemove', onWindowMouseMove)
  window.removeEventListener('mouseup', onWindowMouseUp)
}

// Touch support
const onBoxTouchStart = (e: TouchEvent) => {
  if (e.touches.length !== 1) return
  const t = e.touches[0]
  dragMode.value = 'move'
  dragStartMouse = { x: t.clientX, y: t.clientY }
  dragStartBox = { ...state.cropBox }
  window.addEventListener('touchmove', onWindowTouchMove, { passive: false })
  window.addEventListener('touchend', onWindowTouchEnd)
}

const onHandleTouchStart = (handle: DragMode, e: TouchEvent) => {
  if (e.touches.length !== 1) return
  const t = e.touches[0]
  dragMode.value = handle
  dragStartMouse = { x: t.clientX, y: t.clientY }
  dragStartBox = { ...state.cropBox }
  window.addEventListener('touchmove', onWindowTouchMove, { passive: false })
  window.addEventListener('touchend', onWindowTouchEnd)
}

const onWindowTouchMove = (e: TouchEvent) => {
  if (dragMode.value === 'none' || e.touches.length !== 1) return
  e.preventDefault()
  const t = e.touches[0]
  onWindowMouseMove({ clientX: t.clientX, clientY: t.clientY } as MouseEvent)
}

const onWindowTouchEnd = () => {
  dragMode.value = 'none'
  window.removeEventListener('touchmove', onWindowTouchMove)
  window.removeEventListener('touchend', onWindowTouchEnd)
}

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', onWindowMouseMove)
  window.removeEventListener('mouseup', onWindowMouseUp)
  window.removeEventListener('touchmove', onWindowTouchMove)
  window.removeEventListener('touchend', onWindowTouchEnd)
})

// Render Preview on HTML5 Canvas
const renderPreview = () => {
  if (!canvasRef.value || !sourceImage) return
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const isRotated90or270 = state.rotation === 90 || state.rotation === 270
  const drawWidth = isRotated90or270 ? currentHeight.value : currentWidth.value
  const drawHeight = isRotated90or270 ? currentWidth.value : currentHeight.value

  canvas.width = drawWidth
  canvas.height = drawHeight

  ctx.clearRect(0, 0, drawWidth, drawHeight)
  ctx.save()

  // Apply filters
  let filterStr = `brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturation}%)`
  if (state.filterPreset === 'grayscale') filterStr += ' grayscale(100%)'
  if (state.filterPreset === 'sepia') filterStr += ' sepia(90%)'
  if (state.filterPreset === 'warm') filterStr += ' sepia(35%) saturate(130%)'
  if (state.filterPreset === 'cool') filterStr += ' hue-rotate(180deg) saturate(90%)'
  if (state.filterPreset === 'contrast') filterStr += ' contrast(140%)'
  ctx.filter = filterStr

  // Move origin to center for rotation and flip
  ctx.translate(drawWidth / 2, drawHeight / 2)
  ctx.rotate((state.rotation * Math.PI) / 180)
  ctx.scale(state.flipH ? -1 : 1, state.flipV ? -1 : 1)

  // Draw original image centered
  ctx.drawImage(sourceImage, -currentWidth.value / 2, -currentHeight.value / 2, currentWidth.value, currentHeight.value)
  ctx.restore()
}

// Execute Save and submit to backend
const handleSave = async () => {
  if (!props.item?.id || !canvasRef.value) return
  isSaving.value = true
  errorMessage.value = ''

  try {
    const previewCanvas = canvasRef.value
    const outCanvas = document.createElement('canvas')
    const outCtx = outCanvas.getContext('2d')
    if (!outCtx) throw new Error('Canvas context not available')

    let srcX = 0
    let srcY = 0
    let srcW = previewCanvas.width
    let srcH = previewCanvas.height

    // If crop is currently active, apply the crop box
    if (state.isCropActive && activeTool.value === 'crop') {
      srcX = Math.round((state.cropBox.x / 100) * previewCanvas.width)
      srcY = Math.round((state.cropBox.y / 100) * previewCanvas.height)
      srcW = Math.round((state.cropBox.width / 100) * previewCanvas.width)
      srcH = Math.round((state.cropBox.height / 100) * previewCanvas.height)
    }

    // Determine target width & height
    const finalWidth = state.targetWidth > 0 && state.targetWidth !== currentWidth.value ? state.targetWidth : srcW
    const finalHeight = state.targetHeight > 0 && state.targetHeight !== currentHeight.value ? state.targetHeight : srcH

    outCanvas.width = finalWidth
    outCanvas.height = finalHeight

    // Draw cropped / scaled slice
    outCtx.drawImage(previewCanvas, srcX, srcY, srcW, srcH, 0, 0, finalWidth, finalHeight)

    // Export image as dataURL (WebP or fallback PNG) for 100% reliable transport
    let dataUrl = ''
    try {
      dataUrl = outCanvas.toDataURL('image/webp', 0.92)
    } catch {
      dataUrl = outCanvas.toDataURL('image/png')
    }

    if (!props.item?.id || !dataUrl) {
      errorMessage.value = 'Gagal memproses gambar dari canvas'
      isSaving.value = false
      return
    }

    const updated = await editMediaImage(props.item.id, dataUrl, props.item.title)
    isSaving.value = false

    if (updated) {
      emit('saved', updated)
      emit('close')
    } else {
      errorMessage.value = 'Gagal menyimpan gambar ke server. Coba ulangi kembali.'
    }
  } catch (err: any) {
    console.error('Save image error:', err)
    errorMessage.value = err?.message || 'Terjadi kesalahan saat memproses gambar'
    isSaving.value = false
  }
}
</script>

<template>
  <div
    v-if="show && item"
    class="fixed inset-0 z-60 overflow-hidden bg-black/80 flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150"
    @click.self="emit('close')"
  >
    <div
      class="bg-gray-900 text-white w-full max-w-5xl h-[94vh] max-h-[880px] rounded-lg shadow-2xl flex flex-col overflow-hidden border border-gray-700 animate-in zoom-in-95 duration-150 text-xs"
    >
      <!-- 1. TOP HEADER -->
      <div class="px-4 py-2.5 bg-gray-950 border-b border-gray-800 flex items-center justify-between shrink-0 select-none">
        <div class="flex items-center space-x-3">
          <h2 class="text-sm font-semibold text-white flex items-center space-x-1.5">
            <Sparkles class="w-4 h-4 text-amber-400" />
            <span class="truncate max-w-[280px] sm:max-w-md">Edit Image: {{ item.title }}</span>
          </h2>
          <span class="text-[11px] text-gray-400 font-mono">
            ({{ currentWidth }} &times; {{ currentHeight }} px)
          </span>
        </div>

        <div class="flex items-center space-x-2">
          <!-- Undo button -->
          <button
            v-if="history.length > 0"
            type="button"
            @click="undoLastAction"
            class="px-2.5 py-1 text-[11px] text-sky-300 hover:text-white bg-sky-950/60 border border-sky-800 hover:bg-sky-900/60 rounded transition-colors flex items-center space-x-1 cursor-pointer"
            title="Urungkan aksi sebelumnya"
          >
            <Undo2 class="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <!-- Reset button -->
          <button
            type="button"
            @click="resetAll"
            class="px-2.5 py-1 text-[11px] text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 rounded transition-colors flex items-center space-x-1 cursor-pointer border border-gray-700"
            title="Kembalikan ke gambar asli awal"
          >
            <RefreshCw class="w-3.5 h-3.5" />
            <span>Reset Asli</span>
          </button>

          <!-- Close button -->
          <button
            type="button"
            @click="emit('close')"
            class="p-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
            title="Tutup editor"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- 2. TOOLBAR TABS -->
      <div class="px-4 py-2 bg-gray-900 border-b border-gray-800 flex items-center space-x-2 overflow-x-auto shrink-0 select-none">
        <button
          type="button"
          @click="activeTool = 'crop'"
          :class="[
            'px-3 py-1.5 rounded flex items-center space-x-1.5 text-xs font-medium transition-colors cursor-pointer',
            activeTool === 'crop' ? 'bg-[#2271b1] text-white shadow-xs' : 'text-gray-300 hover:bg-gray-800'
          ]"
        >
          <Crop class="w-3.5 h-3.5" />
          <span>Crop / Pangkas</span>
        </button>

        <button
          type="button"
          @click="activeTool = 'rotate'"
          :class="[
            'px-3 py-1.5 rounded flex items-center space-x-1.5 text-xs font-medium transition-colors cursor-pointer',
            activeTool === 'rotate' ? 'bg-[#2271b1] text-white shadow-xs' : 'text-gray-300 hover:bg-gray-800'
          ]"
        >
          <RotateCw class="w-3.5 h-3.5" />
          <span>Rotate & Flip</span>
        </button>

        <button
          type="button"
          @click="activeTool = 'resize'"
          :class="[
            'px-3 py-1.5 rounded flex items-center space-x-1.5 text-xs font-medium transition-colors cursor-pointer',
            activeTool === 'resize' ? 'bg-[#2271b1] text-white shadow-xs' : 'text-gray-300 hover:bg-gray-800'
          ]"
        >
          <Maximize2 class="w-3.5 h-3.5" />
          <span>Scale & Resize</span>
        </button>

        <button
          type="button"
          @click="activeTool = 'adjust'"
          :class="[
            'px-3 py-1.5 rounded flex items-center space-x-1.5 text-xs font-medium transition-colors cursor-pointer',
            activeTool === 'adjust' ? 'bg-[#2271b1] text-white shadow-xs' : 'text-gray-300 hover:bg-gray-800'
          ]"
        >
          <SlidersHorizontal class="w-3.5 h-3.5" />
          <span>Adjustments</span>
        </button>

        <button
          type="button"
          @click="activeTool = 'filter'"
          :class="[
            'px-3 py-1.5 rounded flex items-center space-x-1.5 text-xs font-medium transition-colors cursor-pointer',
            activeTool === 'filter' ? 'bg-[#2271b1] text-white shadow-xs' : 'text-gray-300 hover:bg-gray-800'
          ]"
        >
          <Sparkles class="w-3.5 h-3.5" />
          <span>Filters</span>
        </button>
      </div>

      <!-- 3. MAIN EDITOR WORKSPACE -->
      <div class="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 bg-gray-950">
        <!-- CENTER: CANVAS PREVIEW AREA -->
        <div
          class="flex-1 p-4 sm:p-6 flex items-center justify-center overflow-auto relative select-none bg-gray-950"
        >
          <div v-if="isImageLoading" class="flex flex-col items-center justify-center text-gray-400">
            <Loader2 class="w-8 h-8 animate-spin text-[#2271b1] mb-2" />
            <p class="text-xs">Memuat canvas gambar...</p>
          </div>

          <!-- Exact Canvas Container Wrapper -->
          <div
            v-else
            ref="canvasContainerRef"
            class="relative inline-flex items-center justify-center select-none shadow-2xl rounded"
          >
            <!-- HTML5 Preview Canvas -->
            <canvas
              ref="canvasRef"
              class="block max-w-full max-h-[500px] object-contain rounded shadow-lg border border-gray-800 bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:16px_16px]"
            ></canvas>

            <!-- Interactive Crop Overlay (when in Crop tool and crop is active) -->
            <div
              v-if="activeTool === 'crop' && state.isCropActive"
              class="absolute inset-0 overflow-hidden select-none pointer-events-auto"
            >
              <!-- Draggable Crop Box -->
              <div
                class="absolute border-2 border-dashed border-[#38bdf8] shadow-[0_0_0_9999px_rgba(0,0,0,0.65)] cursor-move select-none"
                :style="{
                  left: `${state.cropBox.x}%`,
                  top: `${state.cropBox.y}%`,
                  width: `${state.cropBox.width}%`,
                  height: `${state.cropBox.height}%`
                }"
                @mousedown.stop="onBoxMouseDown"
                @touchstart.stop="onBoxTouchStart"
              >
                <!-- Rule of Thirds 3x3 Grid Lines -->
                <div class="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                  <div class="border-r border-b border-white/25"></div>
                  <div class="border-r border-b border-white/25"></div>
                  <div class="border-b border-white/25"></div>
                  <div class="border-r border-b border-white/25"></div>
                  <div class="border-r border-b border-white/25"></div>
                  <div class="border-b border-white/25"></div>
                  <div class="border-r border-white/25"></div>
                  <div class="border-r border-white/25"></div>
                  <div></div>
                </div>

                <!-- Realtime Dimension Badge -->
                <div class="absolute -top-7 left-0 bg-black/85 text-white font-mono text-[10px] px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap border border-gray-700">
                  {{ cropPixelWidth }} &times; {{ cropPixelHeight }} px
                  <span v-if="state.cropRatio !== 'free'" class="text-sky-300 ml-1">({{ state.cropRatio }})</span>
                </div>

                <!-- 8 Interactive Resize Handles -->
                <!-- Top-Left -->
                <div
                  class="w-3.5 h-3.5 bg-white border-2 border-[#0284c7] absolute -top-1.5 -left-1.5 cursor-nwse-resize rounded-xs shadow-xs dark:bg-slate-900"
                  @mousedown.stop="onHandleMouseDown('nw', $event)"
                  @touchstart.stop="onHandleTouchStart('nw', $event)"
                ></div>
                <!-- Top-Right -->
                <div
                  class="w-3.5 h-3.5 bg-white border-2 border-[#0284c7] absolute -top-1.5 -right-1.5 cursor-nesw-resize rounded-xs shadow-xs dark:bg-slate-900"
                  @mousedown.stop="onHandleMouseDown('ne', $event)"
                  @touchstart.stop="onHandleTouchStart('ne', $event)"
                ></div>
                <!-- Bottom-Right -->
                <div
                  class="w-3.5 h-3.5 bg-white border-2 border-[#0284c7] absolute -bottom-1.5 -right-1.5 cursor-nwse-resize rounded-xs shadow-xs dark:bg-slate-900"
                  @mousedown.stop="onHandleMouseDown('se', $event)"
                  @touchstart.stop="onHandleTouchStart('se', $event)"
                ></div>
                <!-- Bottom-Left -->
                <div
                  class="w-3.5 h-3.5 bg-white border-2 border-[#0284c7] absolute -bottom-1.5 -left-1.5 cursor-nesw-resize rounded-xs shadow-xs dark:bg-slate-900"
                  @mousedown.stop="onHandleMouseDown('sw', $event)"
                  @touchstart.stop="onHandleTouchStart('sw', $event)"
                ></div>

                <!-- Top Center -->
                <div
                  class="w-3.5 h-3.5 bg-white border-2 border-[#0284c7] absolute -top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize rounded-xs shadow-xs dark:bg-slate-900"
                  @mousedown.stop="onHandleMouseDown('n', $event)"
                  @touchstart.stop="onHandleTouchStart('n', $event)"
                ></div>
                <!-- Bottom Center -->
                <div
                  class="w-3.5 h-3.5 bg-white border-2 border-[#0284c7] absolute -bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize rounded-xs shadow-xs dark:bg-slate-900"
                  @mousedown.stop="onHandleMouseDown('s', $event)"
                  @touchstart.stop="onHandleTouchStart('s', $event)"
                ></div>
                <!-- Left Center -->
                <div
                  class="w-3.5 h-3.5 bg-white border-2 border-[#0284c7] absolute top-1/2 -translate-y-1/2 -left-1.5 cursor-ew-resize rounded-xs shadow-xs dark:bg-slate-900"
                  @mousedown.stop="onHandleMouseDown('w', $event)"
                  @touchstart.stop="onHandleTouchStart('w', $event)"
                ></div>
                <!-- Right Center -->
                <div
                  class="w-3.5 h-3.5 bg-white border-2 border-[#0284c7] absolute top-1/2 -translate-y-1/2 -right-1.5 cursor-ew-resize rounded-xs shadow-xs dark:bg-slate-900"
                  @mousedown.stop="onHandleMouseDown('e', $event)"
                  @touchstart.stop="onHandleTouchStart('e', $event)"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT: TOOL CONTROLS PANEL -->
        <div class="w-full md:w-80 bg-gray-900 border-t md:border-t-0 md:border-l border-gray-800 p-4 overflow-y-auto shrink-0 select-none">
          <!-- A. CROP CONTROLS -->
          <div v-if="activeTool === 'crop'" class="space-y-4">
            <div>
              <h3 class="font-semibold text-white text-xs mb-1">Aspect Ratio Presets</h3>
              <p class="text-[11px] text-gray-400">Pilih rasio crop sesuai standar tampilan artikel atau geser kotak pemotong di gambar.</p>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                @click="setCropRatio('free')"
                :class="[
                  'p-2 rounded border text-left text-xs font-medium transition-colors cursor-pointer',
                  state.cropRatio === 'free' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800/80 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold">Bebas (Free)</div>
                <div class="text-[10px] text-gray-400">Ukuran custom bebas</div>
              </button>

              <button
                type="button"
                @click="setCropRatio('1:1')"
                :class="[
                  'p-2 rounded border text-left text-xs font-medium transition-colors cursor-pointer',
                  state.cropRatio === '1:1' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800/80 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold">1 : 1 (Persegi)</div>
                <div class="text-[10px] text-gray-400">Avatar / Produk</div>
              </button>

              <button
                type="button"
                @click="setCropRatio('16:9')"
                :class="[
                  'p-2 rounded border text-left text-xs font-medium transition-colors cursor-pointer',
                  state.cropRatio === '16:9' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800/80 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold">16 : 9 (Widescreen)</div>
                <div class="text-[10px] text-gray-400">Featured Image Banner</div>
              </button>

              <button
                type="button"
                @click="setCropRatio('4:3')"
                :class="[
                  'p-2 rounded border text-left text-xs font-medium transition-colors cursor-pointer',
                  state.cropRatio === '4:3' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800/80 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold">4 : 3 (Standar)</div>
                <div class="text-[10px] text-gray-400">Foto artikel edukasi</div>
              </button>
            </div>

            <!-- Crop Action Buttons -->
            <div class="pt-3 border-t border-gray-800 space-y-2">
              <button
                type="button"
                @click="applyCrop"
                class="w-full py-2 px-3 rounded bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-semibold cursor-pointer shadow-xs flex items-center justify-center space-x-1.5 transition-colors"
              >
                <Crop class="w-3.5 h-3.5" />
                <span>Terapkan Pangkasan (Apply Crop)</span>
              </button>

              <button
                type="button"
                @click="setCropRatio('free')"
                class="w-full py-1.5 px-3 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 text-xs font-medium cursor-pointer transition-colors"
              >
                Reset Kotak Crop
              </button>
            </div>

            <div class="p-2.5 rounded bg-gray-800/60 border border-gray-700/60 text-[11px] text-gray-400 flex items-start space-x-2">
              <span class="text-blue-400 font-semibold shrink-0">Tip:</span>
              <span>Anda dapat langsung menggeser atau menarik 8 sudut kotak di atas gambar untuk mengatur area potongan.</span>
            </div>
          </div>

          <!-- B. ROTATE & FLIP CONTROLS -->
          <div v-else-if="activeTool === 'rotate'" class="space-y-4">
            <div>
              <h3 class="font-semibold text-white text-xs mb-1">Putar & Balik Gambar</h3>
              <p class="text-[11px] text-gray-400">Atur orientasi gambar dengan putaran 90° atau flip horizontal/vertikal.</p>
            </div>

            <div class="space-y-2">
              <label class="block text-[11px] font-semibold text-gray-300">Rotasi Derajat</label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  @click="rotateLeft"
                  class="p-2.5 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 flex items-center justify-center space-x-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw class="w-4 h-4 text-blue-400" />
                  <span>Kiri (-90°)</span>
                </button>
                <button
                  type="button"
                  @click="rotateRight"
                  class="p-2.5 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 flex items-center justify-center space-x-1.5 cursor-pointer transition-colors"
                >
                  <RotateCw class="w-4 h-4 text-blue-400" />
                  <span>Kanan (+90°)</span>
                </button>
              </div>
            </div>

            <div class="space-y-2 pt-2 border-t border-gray-800">
              <label class="block text-[11px] font-semibold text-gray-300">Pencerminan (Flip Mirror)</label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  @click="toggleFlipH"
                  :class="[
                    'p-2.5 rounded border text-xs flex items-center justify-center space-x-1.5 cursor-pointer transition-colors',
                    state.flipH ? 'bg-blue-900/40 border-blue-500 text-blue-200' : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-gray-200'
                  ]"
                >
                  <FlipHorizontal class="w-4 h-4" />
                  <span>Flip Horizontal</span>
                </button>
                <button
                  type="button"
                  @click="toggleFlipV"
                  :class="[
                    'p-2.5 rounded border text-xs flex items-center justify-center space-x-1.5 cursor-pointer transition-colors',
                    state.flipV ? 'bg-blue-900/40 border-blue-500 text-blue-200' : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-gray-200'
                  ]"
                >
                  <FlipVertical class="w-4 h-4" />
                  <span>Flip Vertical</span>
                </button>
              </div>
            </div>

            <div class="p-2.5 rounded bg-gray-800/60 border border-gray-700/60 text-[11px] text-gray-400">
              Rotasi aktif: <strong class="text-white">{{ state.rotation }}°</strong>
            </div>
          </div>

          <!-- C. SCALE & RESIZE CONTROLS -->
          <div v-else-if="activeTool === 'resize'" class="space-y-4">
            <div>
              <h3 class="font-semibold text-white text-xs mb-1">Skala & Resolusi Pixel</h3>
              <p class="text-[11px] text-gray-400">Ubah ukuran pixel gambar agar lebih ringan dan optimal untuk website.</p>
            </div>

            <div class="space-y-3">
              <div>
                <label class="block text-[11px] text-gray-300 mb-1 font-medium">Width (Lebar px)</label>
                <input
                  type="number"
                  :value="state.targetWidth"
                  @input="onTargetWidthChange(Number(($event.target as HTMLInputElement).value))"
                  class="w-full px-3 py-1.5 bg-gray-800 border border-gray-700 rounded text-white text-xs outline-none focus:border-[#2271b1]"
                />
              </div>

              <div>
                <label class="block text-[11px] text-gray-300 mb-1 font-medium">Height (Tinggi px)</label>
                <input
                  type="number"
                  :value="state.targetHeight"
                  @input="onTargetHeightChange(Number(($event.target as HTMLInputElement).value))"
                  class="w-full px-3 py-1.5 bg-gray-800 border border-gray-700 rounded text-white text-xs outline-none focus:border-[#2271b1]"
                />
              </div>

              <label class="flex items-center space-x-2 text-xs text-gray-300 cursor-pointer pt-1">
                <input
                  v-model="state.keepAspectRatio"
                  type="checkbox"
                  class="rounded bg-gray-800 border-gray-700 text-[#2271b1] focus:ring-0 cursor-pointer text-slate-800 dark:text-slate-100"
                />
                <span>Kunci rasio proporsional (Maintain Aspect Ratio)</span>
              </label>

              <!-- Skala Persen -->
              <div class="pt-3 border-t border-gray-800 space-y-1.5">
                <span class="text-[11px] text-gray-400 font-semibold block">Skala Persen Cepat:</span>
                <div class="grid grid-cols-4 gap-1.5 text-center">
                  <button
                    type="button"
                    @click="scaleByPercent(100)"
                    class="py-1 px-1.5 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[11px] text-gray-300 cursor-pointer"
                  >
                    100%
                  </button>
                  <button
                    type="button"
                    @click="scaleByPercent(75)"
                    class="py-1 px-1.5 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[11px] text-gray-300 cursor-pointer"
                  >
                    75%
                  </button>
                  <button
                    type="button"
                    @click="scaleByPercent(50)"
                    class="py-1 px-1.5 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[11px] text-gray-300 cursor-pointer"
                  >
                    50%
                  </button>
                  <button
                    type="button"
                    @click="scaleByPercent(25)"
                    class="py-1 px-1.5 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[11px] text-gray-300 cursor-pointer"
                  >
                    25%
                  </button>
                </div>
              </div>

              <!-- Standard Web Resolutions -->
              <div class="pt-2 border-t border-gray-800 space-y-1.5">
                <span class="text-[11px] text-gray-400 font-semibold block">Preset Resolusi Standar:</span>
                <div class="grid grid-cols-3 gap-1.5 text-center">
                  <button
                    type="button"
                    @click="onTargetWidthChange(1920)"
                    class="py-1 px-2 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[10px] text-gray-300 cursor-pointer"
                  >
                    1920 Full HD
                  </button>
                  <button
                    type="button"
                    @click="onTargetWidthChange(1280)"
                    class="py-1 px-2 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[10px] text-gray-300 cursor-pointer"
                  >
                    1280 HD
                  </button>
                  <button
                    type="button"
                    @click="onTargetWidthChange(800)"
                    class="py-1 px-2 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[10px] text-gray-300 cursor-pointer"
                  >
                    800 Artikel
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- D. ADJUSTMENTS CONTROLS (Brightness, Contrast, Saturation) -->
          <div v-else-if="activeTool === 'adjust'" class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-semibold text-white text-xs mb-1">Warna & Pencahayaan</h3>
                <p class="text-[11px] text-gray-400">Sesuaikan kecerahan, kontras, dan saturasi.</p>
              </div>
              <button
                type="button"
                @click="state.brightness = 100; state.contrast = 100; state.saturation = 100; renderPreview()"
                class="text-[10px] text-blue-400 hover:underline cursor-pointer"
              >
                Reset Nilai
              </button>
            </div>

            <!-- Brightness -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-300 flex items-center space-x-1.5">
                  <Sun class="w-3.5 h-3.5 text-amber-400" />
                  <span>Kecerahan (Brightness)</span>
                </span>
                <span class="text-gray-400 font-mono text-[11px]">{{ state.brightness }}%</span>
              </div>
              <input
                v-model.number="state.brightness"
                type="range"
                min="30"
                max="180"
                @input="renderPreview"
                class="w-full accent-[#2271b1] cursor-pointer text-slate-800 dark:text-slate-100"
              />
            </div>

            <!-- Contrast -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-300 flex items-center space-x-1.5">
                  <Contrast class="w-3.5 h-3.5 text-blue-400" />
                  <span>Kontras (Contrast)</span>
                </span>
                <span class="text-gray-400 font-mono text-[11px]">{{ state.contrast }}%</span>
              </div>
              <input
                v-model.number="state.contrast"
                type="range"
                min="40"
                max="180"
                @input="renderPreview"
                class="w-full accent-[#2271b1] cursor-pointer text-slate-800 dark:text-slate-100"
              />
            </div>

            <!-- Saturation -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-300 flex items-center space-x-1.5">
                  <Droplet class="w-3.5 h-3.5 text-emerald-400" />
                  <span>Kejenuhan (Saturation)</span>
                </span>
                <span class="text-gray-400 font-mono text-[11px]">{{ state.saturation }}%</span>
              </div>
              <input
                v-model.number="state.saturation"
                type="range"
                min="0"
                max="200"
                @input="renderPreview"
                class="w-full accent-[#2271b1] cursor-pointer text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <!-- E. FILTER PRESETS -->
          <div v-else-if="activeTool === 'filter'" class="space-y-4">
            <div>
              <h3 class="font-semibold text-white text-xs mb-1">Preset Filter Estetika</h3>
              <p class="text-[11px] text-gray-400">Pilih efek visual instan untuk mempercantik nuansa gambar.</p>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                @click="state.filterPreset = 'normal'; renderPreview()"
                :class="[
                  'p-2.5 rounded border text-left text-xs transition-colors cursor-pointer',
                  state.filterPreset === 'normal' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold flex items-center justify-between">
                  <span>Original / Asli</span>
                  <Check v-if="state.filterPreset === 'normal'" class="w-3 h-3 text-[#2271b1]" />
                </div>
                <div class="text-[10px] text-gray-400 mt-0.5">Warna natural awal</div>
              </button>

              <button
                type="button"
                @click="state.filterPreset = 'grayscale'; renderPreview()"
                :class="[
                  'p-2.5 rounded border text-left text-xs transition-colors cursor-pointer',
                  state.filterPreset === 'grayscale' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold flex items-center justify-between">
                  <span>Hitam Putih</span>
                  <Check v-if="state.filterPreset === 'grayscale'" class="w-3 h-3 text-[#2271b1]" />
                </div>
                <div class="text-[10px] text-gray-400 mt-0.5">Monochrome klasik</div>
              </button>

              <button
                type="button"
                @click="state.filterPreset = 'sepia'; renderPreview()"
                :class="[
                  'p-2.5 rounded border text-left text-xs transition-colors cursor-pointer',
                  state.filterPreset === 'sepia' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold flex items-center justify-between">
                  <span>Sepia Vintage</span>
                  <Check v-if="state.filterPreset === 'sepia'" class="w-3 h-3 text-[#2271b1]" />
                </div>
                <div class="text-[10px] text-gray-400 mt-0.5">Nuansa retro hangat</div>
              </button>

              <button
                type="button"
                @click="state.filterPreset = 'warm'; renderPreview()"
                :class="[
                  'p-2.5 rounded border text-left text-xs transition-colors cursor-pointer',
                  state.filterPreset === 'warm' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold flex items-center justify-between">
                  <span>Golden Warm</span>
                  <Check v-if="state.filterPreset === 'warm'" class="w-3 h-3 text-[#2271b1]" />
                </div>
                <div class="text-[10px] text-gray-400 mt-0.5">Sore hari natural</div>
              </button>

              <button
                type="button"
                @click="state.filterPreset = 'cool'; renderPreview()"
                :class="[
                  'p-2.5 rounded border text-left text-xs transition-colors cursor-pointer',
                  state.filterPreset === 'cool' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold flex items-center justify-between">
                  <span>Cool Cyan</span>
                  <Check v-if="state.filterPreset === 'cool'" class="w-3 h-3 text-[#2271b1]" />
                </div>
                <div class="text-[10px] text-gray-400 mt-0.5">Nuansa sejuk modern</div>
              </button>

              <button
                type="button"
                @click="state.filterPreset = 'contrast'; renderPreview()"
                :class="[
                  'p-2.5 rounded border text-left text-xs transition-colors cursor-pointer',
                  state.filterPreset === 'contrast' ? 'border-[#2271b1] bg-blue-900/40 text-blue-200' : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                ]"
              >
                <div class="font-semibold flex items-center justify-between">
                  <span>Bold Contrast</span>
                  <Check v-if="state.filterPreset === 'contrast'" class="w-3 h-3 text-[#2271b1]" />
                </div>
                <div class="text-[10px] text-gray-400 mt-0.5">Kontras arsitektur</div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. BOTTOM ACTION FOOTER -->
      <div class="px-4 py-3 bg-gray-950 border-t border-gray-800 flex items-center justify-between shrink-0 select-none">
        <div class="flex items-center space-x-2 text-xs">
          <span v-if="errorMessage" class="text-rose-400 font-medium">
            {{ errorMessage }}
          </span>
          <span v-else class="text-gray-400">
            Format keluaran otomatis dioptimalkan ke WebP berkualitas tinggi.
          </span>
        </div>

        <div class="flex items-center space-x-2">
          <button
            type="button"
            :disabled="isSaving"
            @click="emit('close')"
            class="px-3 py-1.5 text-xs text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 rounded transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            :disabled="isSaving || isImageLoading"
            @click="handleSave"
            class="wp-btn-primary py-1.5 px-4 text-xs font-semibold shadow-xs flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
          >
            <Loader2 v-if="isSaving" class="w-3.5 h-3.5 animate-spin" />
            <Check v-else class="w-3.5 h-3.5" />
            <span>{{ isSaving ? 'Menyimpan Gambar...' : 'Simpan Perubahan' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
