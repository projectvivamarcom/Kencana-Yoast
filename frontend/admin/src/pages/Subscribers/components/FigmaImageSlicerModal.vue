<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X,
  Scissors,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  ImagePlus,
  CheckCircle2
} from 'lucide-vue-next'
import {
  subscriberCampaignService,
  type EmailImageBlock
} from '../../../services/subscriberCampaignService'

const props = defineProps<{
  isOpen: boolean
  initialFile?: File | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'applied', blocks: EmailImageBlock[]): void
}>()

interface BandConfig {
  colsCount: number
  colWidths: number[]
  colUrls: string[]
}

const quickLinkPresets = [
  { label: 'Produk', url: 'https://kencanaindonesia.co.id/produk' },
  { label: 'Cabang', url: 'https://kencanaindonesia.co.id/kontak' },
  { label: 'Kalkulator', url: 'https://kencanaindonesia.co.id/kalkulator-kencana' },
  { label: 'Promo', url: 'https://kencanaindonesia.co.id/promo' },
  { label: 'Beranda', url: 'https://kencanaindonesia.co.id' },
  { label: 'IG', url: 'https://www.instagram.com' },
  { label: 'YT', url: 'https://www.youtube.com' },
  { label: 'LI', url: 'https://www.linkedin.com' }
]

const fileInputRef = ref<HTMLInputElement | null>(null)
const imageContainerRef = ref<HTMLDivElement | null>(null)

const sourceFile = ref<File | null>(null)
const previewUrl = ref<string>('')
const naturalWidth = ref(0)
const naturalHeight = ref(0)

// Horizontal cut percentages (0..100, excluding 0 and 100)
const cutPcts = ref<number[]>([])
const draggingCutIndex = ref<number | null>(null)

// Per-band configuration keyed by band index (0..cutPcts.length)
const bandConfigs = ref<BandConfig[]>([])

const isProcessing = ref(false)
const progressText = ref('')
const errorMessage = ref<string | null>(null)

const revokePreviewUrl = () => {
  if (previewUrl.value && previewUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(previewUrl.value)
  }
}

const makeDefaultBand = (): BandConfig => ({
  colsCount: 1,
  colWidths: [100],
  colUrls: ['']
})

const syncBandConfigsCount = (targetCount: number) => {
  while (bandConfigs.value.length < targetCount) {
    bandConfigs.value.push(makeDefaultBand())
  }
  if (bandConfigs.value.length > targetCount) {
    bandConfigs.value.length = targetCount
  }
}

const loadFile = (file: File) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowed.includes(file.type)) {
    errorMessage.value = 'Gunakan gambar format PNG, JPG, atau WEBP.'
    return
  }
  errorMessage.value = null
  revokePreviewUrl()
  sourceFile.value = file
  previewUrl.value = URL.createObjectURL(file)
  cutPcts.value = []
  bandConfigs.value = [makeDefaultBand()]
}

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      errorMessage.value = null
      isProcessing.value = false
      progressText.value = ''
      if (props.initialFile) {
        loadFile(props.initialFile)
      }
    } else {
      draggingCutIndex.value = null
    }
  }
)

const onImageLoaded = (event: Event) => {
  const img = event.target as HTMLImageElement
  naturalWidth.value = img.naturalWidth
  naturalHeight.value = img.naturalHeight
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (file) loadFile(file)
}

const sortedCuts = computed(() => [...cutPcts.value].sort((a, b) => a - b))

const bands = computed(() => {
  const points = [0, ...sortedCuts.value, 100]
  return points.slice(0, -1).map((startPct, idx) => {
    const endPct = points[idx + 1]
    return {
      index: idx,
      startPct,
      endPct,
      heightPct: Math.max(0.5, endPct - startPct)
    }
  })
})

watch(
  () => bands.value.length,
  (len) => syncBandConfigsCount(len),
  { immediate: true }
)

const addCutAt = (pct: number) => {
  if (cutPcts.value.length >= 11) {
    errorMessage.value = 'Maksimal 12 baris potongan (11 garis potong).'
    return
  }
  const clamped = Math.round(Math.min(97, Math.max(3, pct)) * 10) / 10
  const tooClose = cutPcts.value.some((c) => Math.abs(c - clamped) < 2)
  if (tooClose) return
  errorMessage.value = null
  cutPcts.value = [...cutPcts.value, clamped].sort((a, b) => a - b)
}

const handleCanvasClick = (event: MouseEvent) => {
  if (draggingCutIndex.value !== null || !imageContainerRef.value) return
  const rect = imageContainerRef.value.getBoundingClientRect()
  if (rect.height <= 0) return
  const pct = ((event.clientY - rect.top) / rect.height) * 100
  addCutAt(pct)
}

const startDragCut = (cutIndex: number, event: PointerEvent) => {
  event.stopPropagation()
  draggingCutIndex.value = cutIndex
  const target = event.currentTarget as HTMLElement
  target.setPointerCapture?.(event.pointerId)
}

const onPointerMove = (event: PointerEvent) => {
  if (draggingCutIndex.value === null || !imageContainerRef.value) return
  const rect = imageContainerRef.value.getBoundingClientRect()
  if (rect.height <= 0) return
  const pct = Math.round(Math.min(98, Math.max(2, ((event.clientY - rect.top) / rect.height) * 100)) * 10) / 10
  const updated = [...cutPcts.value]
  updated[draggingCutIndex.value] = pct
  cutPcts.value = updated
}

const stopDragCut = () => {
  if (draggingCutIndex.value !== null) {
    cutPcts.value = [...cutPcts.value].sort((a, b) => a - b)
    draggingCutIndex.value = null
  }
}

const removeCut = (cutIndex: number) => {
  const updated = [...cutPcts.value]
  updated.splice(cutIndex, 1)
  cutPcts.value = updated
}

const setBandCols = (bandIndex: number, count: number) => {
  const cfg = bandConfigs.value[bandIndex]
  if (!cfg) return
  const equalWidth = Math.round((100 / count) * 10) / 10
  const widths = Array.from({ length: count }, (_, i) =>
    i === count - 1 ? Math.round((100 - equalWidth * (count - 1)) * 10) / 10 : equalWidth
  )
  const urls = Array.from({ length: count }, (_, i) => cfg.colUrls[i] ?? '')
  cfg.colsCount = count
  cfg.colWidths = widths
  cfg.colUrls = urls
}

const normalizeColWidths = (widths: number[]): number[] => {
  const sum = widths.reduce((acc, w) => acc + Math.max(5, Number(w) || 0), 0)
  if (sum <= 0) return widths.map(() => 100 / widths.length)
  return widths.map((w) => (Math.max(5, Number(w) || 0) / sum) * 100)
}

const getColBoundariesPct = (bandIndex: number): number[] => {
  const cfg = bandConfigs.value[bandIndex]
  if (!cfg || cfg.colsCount <= 1) return []
  const norm = normalizeColWidths(cfg.colWidths)
  const boundaries: number[] = []
  let acc = 0
  for (let i = 0; i < norm.length - 1; i++) {
    acc += norm[i]
    boundaries.push(acc)
  }
  return boundaries
}

const cropAndUpload = async () => {
  if (!sourceFile.value || !previewUrl.value || naturalWidth.value === 0 || naturalHeight.value === 0) {
    errorMessage.value = 'Pilih gambar desain dari Figma/Canva terlebih dahulu.'
    return
  }

  isProcessing.value = true
  errorMessage.value = null

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Gagal memuat gambar untuk dipotong.'))
      el.src = previewUrl.value
    })

    const isJpeg = sourceFile.value.type === 'image/jpeg'
    const outputMime = isJpeg ? 'image/jpeg' : 'image/png'
    const outputExt = isJpeg ? 'jpg' : 'png'

    const totalSlices = bands.value.reduce((sum, _, idx) => sum + (bandConfigs.value[idx]?.colsCount || 1), 0)
    let processedCount = 0

    const cropSliceToFile = async (sx: number, sy: number, sw: number, sh: number, name: string): Promise<File> => {
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(sw))
      canvas.height = Math.max(1, Math.round(sh))
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Browser tidak mendukung canvas 2D.')
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Gagal membuat file potongan gambar.'))),
          outputMime,
          isJpeg ? 0.92 : undefined
        )
      })
      return new File([blob], name, { type: outputMime })
    }

    const resultBlocks: EmailImageBlock[] = []

    for (const band of bands.value) {
      const cfg = bandConfigs.value[band.index] || makeDefaultBand()
      const sy = (band.startPct / 100) * naturalHeight.value
      const sh = ((band.endPct - band.startPct) / 100) * naturalHeight.value

      if (cfg.colsCount <= 1) {
        processedCount++
        progressText.value = `Memotong & mengunggah ${processedCount} / ${totalSlices}...`
        const sliceFile = await cropSliceToFile(
          0,
          sy,
          naturalWidth.value,
          sh,
          `slice-r${band.index + 1}.${outputExt}`
        )
        const uploaded = await subscriberCampaignService.uploadImage(sliceFile)
        resultBlocks.push({
          image: uploaded.relative_url || uploaded.url,
          url: cfg.colUrls[0]?.trim() || '',
          alt: `Bagian ${band.index + 1}`
        })
      } else {
        const normWidths = normalizeColWidths(cfg.colWidths)
        const cols: NonNullable<EmailImageBlock['columns']> = []
        let cursorX = 0

        for (let c = 0; c < cfg.colsCount; c++) {
          processedCount++
          progressText.value = `Memotong & mengunggah ${processedCount} / ${totalSlices}...`
          const colW = c === cfg.colsCount - 1
            ? naturalWidth.value - cursorX
            : (normWidths[c] / 100) * naturalWidth.value

          const sliceFile = await cropSliceToFile(
            cursorX,
            sy,
            colW,
            sh,
            `slice-r${band.index + 1}-c${c + 1}.${outputExt}`
          )
          cursorX += colW

          const uploaded = await subscriberCampaignService.uploadImage(sliceFile)
          cols.push({
            image: uploaded.relative_url || uploaded.url,
            url: cfg.colUrls[c]?.trim() || '',
            alt: `Bagian ${band.index + 1} Kolom ${c + 1}`,
            width_pct: Math.round(normWidths[c] * 100) / 100
          })
        }

        resultBlocks.push({ columns: cols })
      }
    }

    emit('applied', resultBlocks)
    emit('close')
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || err?.message || 'Gagal memotong dan mengunggah gambar.'
  } finally {
    isProcessing.value = false
    progressText.value = ''
  }
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-xs">
    <div class="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
      <!-- Header -->
      <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2.5">
          <Scissors class="w-5 h-5 text-red-400" />
          <div>
            <h3 class="text-sm font-semibold">Potong 1 Gambar Utuh Jadi Beberapa Link &amp; Kolom</h3>
            <p class="text-[11px] text-slate-300">
              100% lokal di browser tanpa batas kuota API — klik pada gambar untuk menambah garis potong, atau geser garis merah.
            </p>
          </div>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer">
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-5 overflow-y-auto flex-1 space-y-4">
        <div v-if="errorMessage" class="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Upload trigger if no file yet -->
        <div
          v-if="!previewUrl"
          @click="fileInputRef?.click()"
          class="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-12 text-center cursor-pointer hover:border-[#C8102E] transition bg-slate-50 dark:bg-slate-800/40"
        >
          <ImagePlus class="w-10 h-10 text-[#C8102E] mx-auto mb-2" />
          <p class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Pilih Gambar Utuh dari Figma / Canva (PNG / JPG)
          </p>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Export desain dari Figma sebagai PNG/JPG, lalu buka di sini untuk dipotong per tombol/produk.
          </p>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <!-- Left: Interactive Image with Cut Lines -->
          <div class="lg:col-span-6 space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-slate-700 dark:text-slate-200">
                Klik gambar untuk tambah garis potong ({{ bands.length }} baris)
              </span>
              <button
                type="button"
                @click="fileInputRef?.click()"
                class="text-xs font-semibold text-[#C8102E] hover:underline cursor-pointer"
              >
                Ganti Gambar
              </button>
            </div>

            <div class="bg-slate-100 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 max-h-[60vh] overflow-y-auto">
              <div
                ref="imageContainerRef"
                @click="handleCanvasClick"
                @pointermove="onPointerMove"
                @pointerup="stopDragCut"
                @pointerleave="stopDragCut"
                class="relative w-full select-none cursor-crosshair shadow-sm bg-white overflow-hidden"
              >
                <img
                  :src="previewUrl"
                  alt="Design to slice"
                  @load="onImageLoaded"
                  class="w-full h-auto block pointer-events-none"
                />

                <!-- Band labels & vertical column split guides -->
                <div
                  v-for="band in bands"
                  :key="'band-' + band.index"
                  class="absolute left-0 right-0 pointer-events-none border-b border-transparent"
                  :style="{ top: band.startPct + '%', height: band.heightPct + '%' }"
                >
                  <span class="inline-block m-1.5 px-2 py-0.5 rounded bg-slate-900/75 text-white text-[10px] font-bold">
                    Baris #{{ band.index + 1 }}
                    <template v-if="(bandConfigs[band.index]?.colsCount || 1) > 1">
                      ({{ bandConfigs[band.index]?.colsCount }} kolom)
                    </template>
                  </span>

                  <!-- Vertical column divider dashed lines -->
                  <div
                    v-for="(xPct, vIdx) in getColBoundariesPct(band.index)"
                    :key="'v-' + vIdx"
                    class="absolute top-0 bottom-0 border-l-2 border-dashed border-blue-500/80"
                    :style="{ left: xPct + '%' }"
                  ></div>
                </div>

                <!-- Draggable Horizontal Cut Lines -->
                <div
                  v-for="(pct, cIdx) in cutPcts"
                  :key="'cut-' + cIdx"
                  @pointerdown="startDragCut(cIdx, $event)"
                  @click.stop
                  class="absolute left-0 right-0 h-3 -mt-1.5 cursor-ns-resize flex items-center group z-10"
                  :style="{ top: pct + '%' }"
                >
                  <div class="w-full border-t-2 border-dashed border-[#C8102E] shadow-xs"></div>
                  <button
                    type="button"
                    @pointerdown.stop
                    @click.stop="removeCut(cIdx)"
                    class="absolute right-1 px-1.5 py-0.5 rounded bg-[#C8102E] text-white text-[10px] font-bold shadow cursor-pointer hover:bg-red-700"
                    title="Hapus garis potong ini"
                  >
                    &times;
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Band Link & Column Configuration -->
          <div class="lg:col-span-6 space-y-3 max-h-[64vh] overflow-y-auto pr-1">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Atur Kolom &amp; Link Tiap Baris
              </span>
              <button
                type="button"
                @click="addCutAt(50)"
                class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Plus class="w-3.5 h-3.5" /> Tambah Garis di Tengah
              </button>
            </div>

            <div
              v-for="band in bands"
              :key="'cfg-' + band.index"
              class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-2.5"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-900 dark:text-white">
                  Baris #{{ band.index + 1 }}
                </span>

                <!-- Column count selector -->
                <div class="flex items-center gap-1">
                  <span class="text-[11px] text-slate-500 mr-1">Kolom:</span>
                  <button
                    v-for="n in [1, 2, 3, 4, 5]"
                    :key="n"
                    type="button"
                    @click="setBandCols(band.index, n)"
                    class="w-6 h-6 rounded text-xs font-bold cursor-pointer transition"
                    :class="(bandConfigs[band.index]?.colsCount || 1) === n
                      ? 'bg-[#C8102E] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
                  >
                    {{ n }}
                  </button>
                </div>
              </div>

              <!-- Column Links -->
              <div class="space-y-2">
                <div
                  v-for="cIdx in (bandConfigs[band.index]?.colsCount || 1)"
                  :key="cIdx"
                  class="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5"
                >
                  <div class="flex items-center gap-2">
                    <span
                      v-if="(bandConfigs[band.index]?.colsCount || 1) > 1"
                      class="text-[11px] font-semibold text-slate-500 shrink-0"
                    >
                      Kolom {{ cIdx }}
                    </span>
                    <input
                      v-model="bandConfigs[band.index].colUrls[cIdx - 1]"
                      type="url"
                      placeholder="Link saat diklik (opsional, https://...)"
                      class="flex-1 px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                    />
                    <div v-if="(bandConfigs[band.index]?.colsCount || 1) > 1" class="flex items-center gap-1 shrink-0">
                      <input
                        v-model.number="bandConfigs[band.index].colWidths[cIdx - 1]"
                        type="number"
                        min="5"
                        max="90"
                        class="w-12 px-1.5 py-1 text-xs text-center rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                        title="Persentase lebar kolom"
                      />
                      <span class="text-[11px] text-slate-400">%</span>
                    </div>
                  </div>

                  <!-- Quick link pills -->
                  <div class="flex flex-wrap items-center gap-1">
                    <button
                      v-for="preset in quickLinkPresets"
                      :key="preset.label"
                      type="button"
                      @click="bandConfigs[band.index].colUrls[cIdx - 1] = preset.url"
                      class="px-1.5 py-0.5 text-[10px] rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      {{ preset.label }}
                    </button>
                    <button
                      v-if="bandConfigs[band.index]?.colUrls[cIdx - 1]"
                      type="button"
                      @click="bandConfigs[band.index].colUrls[cIdx - 1] = ''"
                      class="px-1.5 py-0.5 text-[10px] text-red-500 hover:bg-red-50 rounded cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <input
          ref="fileInputRef"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          class="hidden"
          @change="handleFileSelect"
        />
      </div>

      <!-- Footer -->
      <div class="px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <button
          type="button"
          @click="emit('close')"
          :disabled="isProcessing"
          class="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300 cursor-pointer"
        >
          Batal
        </button>

        <div class="flex items-center gap-3">
          <span v-if="progressText" class="text-xs font-medium text-slate-600 dark:text-slate-300">
            {{ progressText }}
          </span>
          <button
            type="button"
            @click="cropAndUpload"
            :disabled="!previewUrl || isProcessing"
            class="px-5 py-2 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white transition shadow-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Loader2 v-if="isProcessing" class="w-4 h-4 animate-spin" />
            <CheckCircle2 v-else class="w-4 h-4" />
            <span>{{ isProcessing ? 'Memproses...' : `Potong & Masukkan (${bands.length} Baris)` }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
