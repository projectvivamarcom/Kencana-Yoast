<template>
  <div v-if="isOpen" class="fixed inset-0 z-100001 flex items-center justify-center p-2 sm:p-4">
    <div class="fixed inset-0 bg-slate-950/80 backdrop-blur-xs" @click="$emit('close')"></div>

    <div class="relative z-10 w-full max-w-6xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[94vh] overflow-hidden">
      <!-- Header -->
      <div class="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-900">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-900/20 text-[#C8102E] flex items-center justify-center shrink-0">
            <MousePointerClick class="w-5 h-5" />
          </div>
          <div class="min-w-0">
            <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              Pasang Area Link di Gambar Email
            </h3>
            <p class="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
              Tarik kotak langsung di atas tombol, kartu produk, atau ikon sosmed footer yang ingin bisa diklik.
            </p>
          </div>
        </div>
        <button type="button" @click="$emit('close')" class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer shrink-0">
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-hidden flex flex-col lg:flex-row">
        <!-- Left: Interactive Hotspot Canvas -->
        <div class="flex-1 bg-slate-950 flex flex-col overflow-hidden min-h-[340px]">
          <!-- Canvas Toolbar -->
          <div v-if="previewUrl" class="px-4 py-2 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-medium">
                <SquareDashedMousePointer class="w-3.5 h-3.5 text-[#C8102E]" />
                Tahan &amp; tarik di atas gambar untuk menandai area klik
              </span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="text-[11px] text-slate-400 mr-1">Perbesar:</span>
              <button
                v-for="z in [1, 1.4]"
                :key="z"
                type="button"
                @click="zoomScale = z"
                class="px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition"
                :class="zoomScale === z ? 'bg-[#C8102E] text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'"
              >
                {{ z === 1 ? 'Pas' : 'Zoom Footer' }}
              </button>
              <button
                type="button"
                @click="fileInputRef?.click()"
                class="ml-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer"
              >
                Ganti Gambar
              </button>
            </div>
          </div>

          <div ref="scrollContainerRef" class="flex-1 overflow-auto p-4 sm:p-6 flex items-start justify-center">
            <!-- Empty upload state -->
            <div
              v-if="!previewUrl"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleDrop"
              @click="fileInputRef?.click()"
              class="w-full max-w-lg my-auto p-10 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition"
              :class="isDragging ? 'border-[#C8102E] bg-red-500/10' : 'border-slate-700 hover:border-[#C8102E] bg-slate-900'"
            >
              <Upload class="w-10 h-10 text-[#C8102E] mb-3" />
              <p class="text-sm font-semibold text-white">Pilih atau Tarik Gambar Email Utuh di Sini</p>
              <p class="text-xs text-slate-400 mt-1">Export 1 file JPG / PNG dari Figma atau Canva, lalu tandai tombol &amp; ikonnya langsung di sini.</p>
            </div>

            <!-- Drawable Image Surface -->
            <div
              v-else
              ref="canvasBoxRef"
              class="relative select-none shadow-2xl rounded-lg overflow-hidden bg-white touch-none cursor-crosshair shrink-0 transition-all"
              :style="{ width: zoomScale > 1 ? '760px' : '540px', maxWidth: zoomScale > 1 ? 'none' : '100%' }"
              @pointerdown="startDrawing"
              @pointermove="moveDrawing"
              @pointerup="finishDrawing"
              @pointercancel="cancelDrawing"
            >
              <img
                ref="imgRef"
                :src="previewUrl"
                alt="Preview Desain Newsletter"
                class="w-full h-auto block pointer-events-none select-none"
                draggable="false"
                @load="onImageLoad"
              />

              <!-- Existing Hotspot Rectangles -->
              <div
                v-for="(spot, idx) in hotspots"
                :key="spot.id"
                @pointerdown.stop="selectHotspot(spot.id)"
                class="absolute rounded transition-shadow cursor-pointer group"
                :class="[
                  selectedHotspotId === spot.id
                    ? 'border-2 border-[#C8102E] bg-[#C8102E]/20 ring-2 ring-white/90 z-20'
                    : spot.url.trim()
                      ? 'border-2 border-emerald-400 bg-emerald-500/15 hover:bg-emerald-500/25 z-10'
                      : 'border-2 border-amber-400 bg-amber-400/20 hover:bg-amber-400/30 z-10'
                ]"
                :style="{
                  left: `${spot.xPct}%`,
                  top: `${spot.yPct}%`,
                  width: `${spot.wPct}%`,
                  height: `${spot.hPct}%`
                }"
              >
                <!-- Corner Index Badge -->
                <div
                  class="absolute -top-5 left-0 px-1.5 py-0.5 rounded text-[10px] font-bold text-white shadow whitespace-nowrap flex items-center gap-1"
                  :class="selectedHotspotId === spot.id ? 'bg-[#C8102E]' : spot.url.trim() ? 'bg-emerald-600' : 'bg-amber-600'"
                >
                  <span>#{{ idx + 1 }}</span>
                  <span v-if="spot.label" class="max-w-[110px] truncate font-normal opacity-95">{{ spot.label }}</span>
                </div>

                <!-- Quick Delete Button -->
                <button
                  type="button"
                  @pointerdown.stop
                  @click.stop="removeHotspot(spot.id)"
                  class="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-slate-900 hover:bg-red-600 text-white text-[11px] font-bold flex items-center justify-center shadow cursor-pointer opacity-90 group-hover:opacity-100"
                  title="Hapus kotak ini"
                >
                  ×
                </button>
              </div>

              <!-- Live Drawing Rubber-Band Box -->
              <div
                v-if="drawingRect"
                class="absolute border-2 border-dashed border-sky-400 bg-sky-400/20 rounded pointer-events-none z-30"
                :style="{
                  left: `${drawingRect.xPct}%`,
                  top: `${drawingRect.yPct}%`,
                  width: `${drawingRect.wPct}%`,
                  height: `${drawingRect.hPct}%`
                }"
              ></div>
            </div>
          </div>

          <input ref="fileInputRef" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleFileSelect" />
        </div>

        <!-- Right: Hotspot URL Mapper & Controls -->
        <div class="w-full lg:w-[400px] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
          <div class="flex-1 overflow-y-auto p-4 space-y-4">
            <!-- Quick Guide Card -->
            <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
              <div class="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles class="w-3.5 h-3.5 text-[#C8102E]" />
                Cara Mudah Bikin Tombol &amp; Footer Bisa Diklik:
              </div>
              <p>1. Seret mouse membuat kotak pas di atas tombol, kartu produk, atau masing-masing ikon footer (Globe, TikTok, IG, YouTube).</p>
              <p>2. Pilih atau ketik link tujuannya di panel kanan ini.</p>
              <p>3. Gambar akan dipotong otomatis tanpa merusak tampilan email.</p>
            </div>

            <!-- Selected Hotspot Editor -->
            <div v-if="selectedHotspot" class="p-3.5 rounded-xl border-2 border-[#C8102E]/40 bg-red-50/40 dark:bg-red-900/10 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-[#C8102E]">
                  Atur Link untuk Kotak #{{ selectedHotspotIndex + 1 }}
                </span>
                <button
                  type="button"
                  @click="removeHotspot(selectedHotspot.id)"
                  class="inline-flex items-center gap-1 text-[11px] text-red-600 hover:underline cursor-pointer"
                >
                  <Trash2 class="w-3.5 h-3.5" /> Hapus Kotak
                </button>
              </div>

              <div>
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Link Tujuan Saat Diklik <span class="text-red-500">*</span>
                </label>
                <input
                  ref="urlInputRef"
                  v-model="selectedHotspot.url"
                  type="url"
                  placeholder="https://kencanaindonesia.co.id/..."
                  class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#C8102E]/30 focus:border-[#C8102E] outline-none"
                />
              </div>

              <div>
                <span class="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  Pilih Cepat Halaman Website &amp; Sosmed KENCANA:
                </span>
                <input
                  v-model="linkSearchQuery"
                  type="text"
                  placeholder="Cari halaman website atau sosmed..."
                  class="w-full mb-2 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#C8102E]"
                />
                <div class="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  <button
                    v-for="preset in filteredLinkPresets"
                    :key="preset.label"
                    type="button"
                    @click="applyPresetToSelected(preset)"
                    class="px-2 py-1 text-[11px] rounded-lg border transition cursor-pointer"
                    :class="selectedHotspot.url === preset.url
                      ? 'bg-[#C8102E] text-white border-[#C8102E] font-semibold'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#C8102E]'"
                  >
                    {{ preset.label }}
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Nama Tombol / Area (Opsional)
                </label>
                <input
                  v-model="selectedHotspot.label"
                  type="text"
                  placeholder="Contoh: Tombol Jelajahi Produk / Ikon TikTok"
                  class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>

            <div v-else-if="previewUrl" class="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
              <p class="font-semibold text-slate-700 dark:text-slate-300">Belum ada kotak dipilih</p>
              <p class="mt-1 text-[11px]">
                {{ hotspots.length === 0 ? 'Mulai tarik kotak di atas gambar sebelah kiri untuk menandai tombol pertama.' : 'Klik salah satu kotak di gambar atau di daftar bawah untuk mengubah linknya.' }}
              </p>
            </div>

            <!-- All Hotspots List -->
            <div v-if="hotspots.length > 0" class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Daftar Area Klik ({{ hotspots.length }})
                </span>
                <button
                  type="button"
                  @click="clearAllHotspots"
                  class="text-[11px] text-slate-400 hover:text-red-500 cursor-pointer"
                >
                  Hapus Semua
                </button>
              </div>

              <div class="space-y-1.5">
                <div
                  v-for="(spot, idx) in hotspots"
                  :key="spot.id"
                  @click="focusHotspot(spot)"
                  class="p-2.5 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between gap-2"
                  :class="selectedHotspotId === spot.id
                    ? 'border-[#C8102E] bg-red-50/60 dark:bg-red-900/15'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 hover:border-slate-300'"
                >
                  <div class="min-w-0 flex items-center gap-2">
                    <span
                      class="w-5 h-5 rounded-md text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                      :class="spot.url.trim() ? 'bg-emerald-600' : 'bg-amber-500'"
                    >
                      {{ idx + 1 }}
                    </span>
                    <div class="min-w-0">
                      <div class="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {{ spot.label || `Area Link #${idx + 1}` }}
                      </div>
                      <div class="text-[11px] truncate" :class="spot.url.trim() ? 'text-slate-500' : 'text-amber-600 font-medium'">
                        {{ spot.url.trim() || 'Link belum diisi' }}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    @click.stop="removeHotspot(spot.id)"
                    class="p-1 text-slate-400 hover:text-red-500 shrink-0 cursor-pointer"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Computed Slice Plan Info -->
            <div v-if="previewUrl && naturalWidth > 0" class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between">
              <span>Estimasi potongan email:</span>
              <span class="font-bold" :class="slicePlanSummary.rows > 30 || slicePlanSummary.maxCols > 10 ? 'text-red-600' : 'text-slate-900 dark:text-white'">
                {{ slicePlanSummary.rows }} baris / maks {{ slicePlanSummary.maxCols }} kolom
              </span>
            </div>

            <div v-if="errorMsg" class="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
              <span>{{ errorMsg }}</span>
            </div>
          </div>

          <!-- Footer Actions -->
          <div class="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2">
            <button
              type="button"
              @click="$emit('close')"
              class="px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              @click="cropAndUpload"
              :disabled="!previewUrl || isProcessing"
              class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#C8102E] hover:bg-[#a50d26] text-white shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Loader2 v-if="isProcessing" class="w-4 h-4 animate-spin" />
              <Check v-else class="w-4 h-4" />
              <span>{{ isProcessing ? progressLabel : 'Potong & Pasang ke Email' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { laravelApi } from '../../../services/api'
import {
  X,
  Upload,
  Check,
  Loader2,
  MousePointerClick,
  SquareDashedMousePointer,
  Trash2,
  Sparkles,
  AlertCircle
} from 'lucide-vue-next'
import subscriberCampaignService, { EmailImageBlock } from '@/services/subscriberCampaignService'

interface HotspotBox {
  id: number
  xPct: number
  yPct: number
  wPct: number
  hPct: number
  url: string
  label: string
}

interface DrawRect {
  startX: number
  startY: number
  xPct: number
  yPct: number
  wPct: number
  hPct: number
}

interface PlannedSegment {
  x0: number
  x1: number
  url: string | null
  alt: string
}

interface PlannedBand {
  y0: number
  y1: number
  segments: PlannedSegment[]
}

const props = defineProps<{
  isOpen: boolean
  initialFile?: File | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'applied', blocks: EmailImageBlock[]): void
}>()

const fileInputRef = ref<HTMLInputElement | null>(null)
const scrollContainerRef = ref<HTMLDivElement | null>(null)
const canvasBoxRef = ref<HTMLDivElement | null>(null)
const imgRef = ref<HTMLImageElement | null>(null)
const urlInputRef = ref<HTMLInputElement | null>(null)

const isDragging = ref(false)
const previewUrl = ref<string | null>(null)
const naturalWidth = ref(0)
const naturalHeight = ref(0)
const zoomScale = ref(1)

const hotspots = ref<HotspotBox[]>([])
const selectedHotspotId = ref<number | null>(null)
const drawingRect = ref<DrawRect | null>(null)
const isDrawing = ref(false)
let nextHotspotId = 1

const isProcessing = ref(false)
const progressLabel = ref('Memproses...')
const errorMsg = ref<string | null>(null)

const linkSearchQuery = ref('')
const dynamicLinkResults = ref<{ label: string; url: string }[]>([])
let linkSearchTimer: ReturnType<typeof setTimeout> | null = null

watch(linkSearchQuery, (val) => {
  if (linkSearchTimer) clearTimeout(linkSearchTimer)
  const q = val.trim()
  if (q.length < 2) {
    dynamicLinkResults.value = []
    return
  }
  linkSearchTimer = setTimeout(async () => {
    try {
      const [prodRes, artRes] = await Promise.allSettled([
        laravelApi.get('/products', { params: { search: q, per_page: 5 } }),
        laravelApi.get('/articles', { params: { search: q, per_page: 5 } }),
      ])
      const results: { label: string; url: string }[] = []
      if (prodRes.status === 'fulfilled') {
        const items = prodRes.value.data?.data?.data || prodRes.value.data?.data || []
        for (const p of items.slice(0, 5)) {
          if (p.slug) results.push({ label: `Produk: ${p.name || p.title}`, url: `https://kencanaindonesia.co.id/produk/${p.slug}` })
        }
      }
      if (artRes.status === 'fulfilled') {
        const items = artRes.value.data?.data?.data || artRes.value.data?.data || []
        for (const a of items.slice(0, 5)) {
          if (a.slug) results.push({ label: `Artikel: ${a.title}`, url: `https://kencanaindonesia.co.id/artikel/${a.slug}` })
        }
      }
      dynamicLinkResults.value = results
    } catch {
      dynamicLinkResults.value = []
    }
  }, 300)
})

const linkPresets = [
  { label: 'Beranda', url: 'https://kencanaindonesia.co.id' },
  { label: 'Perusahaan', url: 'https://kencanaindonesia.co.id/perusahaan' },
  { label: 'Katalog Produk', url: 'https://kencanaindonesia.co.id/katalog' },
  { label: 'Distributor Kencana', url: 'https://kencanaindonesia.co.id/distributor-kencana' },
  { label: 'Kalkulator Kencana', url: 'https://kencanaindonesia.co.id/kalkulator-kencana' },
  { label: 'Penawaran', url: 'https://kencanaindonesia.co.id/penawaran' },
  { label: 'Proyek Kencana', url: 'https://kencanaindonesia.co.id/proyek-kencana' },
  { label: 'Profil & Karir', url: 'https://kencanaindonesia.co.id/profil-karir' },
  { label: 'MiCan', url: 'https://kencanaindonesia.co.id/mican' },
  { label: 'Instagram', url: 'https://www.instagram.com/kencana.bajaringan/' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@kencana.bajaringan' },
  { label: 'YouTube', url: 'https://www.youtube.com/@kencanabajaringan' },
  { label: 'WhatsApp MiCan', url: 'https://wa.me/6281131158000?text=Halo%20MiCan%21%20Aku%20baru%20baca%20Info%20KENCANA%20nih.%20Jadi%20penasaran%20dan%20ingin%20tahu%20lebih%20banyak.%20Bisa%20bantu%20informasinya%20lebih%20lanjut%20%F0%9F%98%8A' },
  // Halaman Kategori & Sub-Kategori Produk Website Kencana
  { label: 'Kategori Dekoratif: Ceiling', url: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-ceilling' },
  { label: 'Kategori Dekoratif: Louvre', url: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-louvre' },
  { label: 'Kategori Dekoratif: Pintu', url: 'https://kencanaindonesia.co.id/produk-sub-dekoratif-pintu' },
  { label: 'Kategori Dekoratif: Para-Para', url: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-para-para' },
  { label: 'Kategori Roofing & Walling', url: 'https://kencanaindonesia.co.id/produk-roofing-wailling-2' },
  { label: 'Kategori Roofing: Atap', url: 'https://kencanaindonesia.co.id/produk-roofing-wailling-atap' },
  { label: 'Kategori Roofing: Genteng', url: 'https://kencanaindonesia.co.id/sub-produk-roofing-wailling-genteng' },
  { label: 'Kategori Roofing: Aksesoris', url: 'https://kencanaindonesia.co.id/sub-produk-roofing-wailling-aksesoris' },
  { label: 'Kategori Struktural', url: 'https://kencanaindonesia.co.id/produk-struktural-2' },
  { label: 'Kategori Struktural: Rangka Baja Ringan', url: 'https://kencanaindonesia.co.id/produk-struktural-rangkaatap' },
  { label: 'Kategori Struktural: Rangka Baja Berat', url: 'https://kencanaindonesia.co.id/produk-sub-struktural-rangka-baja-berat' },
  { label: 'Kategori Struktural: Rangka Partisi', url: 'https://kencanaindonesia.co.id/produk-sub-struktural-rangka-partisi' },
  { label: 'Kategori Struktural: Rangka Plafon', url: 'https://kencanaindonesia.co.id/produk-sub-struktural-rangka-plafon' },
  { label: 'Kategori Struktural: Struktural Decking', url: 'https://kencanaindonesia.co.id/produk-sub-struktural-struktural-decking' },
  { label: 'Kategori Pendukung', url: 'https://kencanaindonesia.co.id/produk-pendukung' },
  // Halaman Produk & Sub-Produk Website Kencana (sesuai slug pages/)
  { label: 'Atap KR5 750', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr5-750' },
  { label: 'Atap KR3 760', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr3-760' },
  { label: 'Atap KR10 760', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr10-760' },
  { label: 'Atap KR12 930', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr12-930' },
  { label: 'Atap KR9/KR10/KR12', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930' },
  { label: 'Atap Ecosnap', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-ecosnap' },
  { label: 'Atap Ecolip', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecolip' },
  { label: 'Atap Econine', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-econine' },
  { label: 'Atap Ecospan 750/1000', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecospan-7501000' },
  { label: 'Atap Ecotrim 1060', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecotrim-1060' },
  { label: 'Atap Trimlock', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-trimlock' },
  { label: 'Atap Airclad', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-airclad' },
  { label: 'Atap Lengkung', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-atap-lengkung' },
  { label: 'Atap Lengkung Flora', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-lengkung-flora' },
  { label: 'Atap Gelombang Bulat', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-gelombang-bulat' },
  { label: 'Atap UPVC', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-upvc' },
  { label: 'Genteng Cakra', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-genteng-genteng-cakra' },
  { label: 'Genteng Klasik', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-genteng-genteng-klasik' },
  { label: 'Genteng Rocky', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-genteng-genteng-rocky' },
  { label: 'Genteng Tora-Tora', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-genteng-genteng-tora-tora' },
  { label: 'Aksesoris Atap Lengkung', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-atap-lengkung' },
  { label: 'Aksesoris Nok Bulat', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokbulat' },
  { label: 'Aksesoris Nok Cropping', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokcropping' },
  { label: 'Nok Atap Standart', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-atap-standart' },
  { label: 'Nok Genteng', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-genteng' },
  { label: 'Nok SPC', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-spc' },
  { label: 'Turbin Ventilator', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-turbin-ventilator' },
  { label: 'CNP Baja Hitam', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-baja-berat-cnp-baja-hitam' },
  { label: 'Kanalum', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-baja-berat-kanalum' },
  { label: 'Green House Spring Clip', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-green-house-spring-clip' },
  { label: 'Pipa Galvanis', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-pipa-galvanis' },
  { label: 'Rangka Atap Kanal C', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-rangka-atap-kanal-c' },
  { label: 'Rangka Atap Reng', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-rangka-atap-reng' },
  { label: 'Rangka Atap Shadow Line', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-rangka-atap-shadow-line' },
  { label: 'Partisi Metal Stud', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-rangka-partisi-metal-stud' },
  { label: 'Partisi U-Runner', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-rangka-partisi-urunner' },
  { label: 'Plafon Furing', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-rangka-plafon-furing' },
  { label: 'Plafon Hollow', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-rangka-plafon-hollow' },
  { label: 'Plafon Wall Angle', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-rangka-plafon-wall-angle' },
  { label: 'Decking Ecodeck', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-struktural-decking-ecodeck' },
  { label: 'Decking Ecodeck NT', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-struktural-decking-ecodeck-nt' },
  { label: 'Decking Endstop', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-struktural-decking-endstop' },
  { label: 'Decking KF-620', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-struktural-decking-kf-620' },
  { label: 'Decking Wiremesh', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-struktural-decking-wiremesh' },
  { label: 'Bubble Insulation', url: 'https://kencanaindonesia.co.id/detail-produk-pendukung-bubble-insulation' },
  { label: 'Talang', url: 'https://kencanaindonesia.co.id/detail-produk-pendukung-talang' },
  { label: 'Pintu Ruangan', url: 'https://kencanaindonesia.co.id/detail-produk-dekoratif-pintu-ruangan' },
  { label: 'Para-Para', url: 'https://kencanaindonesia.co.id/detail-produk-dekoratif-para-para' }
]

const filteredLinkPresets = computed(() => {
  const q = linkSearchQuery.value.trim().toLowerCase()
  const base = !q
    ? linkPresets
    : linkPresets.filter((p) => p.label.toLowerCase().includes(q) || p.url.toLowerCase().includes(q))
  return [...base, ...dynamicLinkResults.value]
})

const selectedHotspotIndex = computed(() =>
  hotspots.value.findIndex((s) => s.id === selectedHotspotId.value)
)

const selectedHotspot = computed(() =>
  hotspots.value.find((s) => s.id === selectedHotspotId.value) || null
)

const loadFile = (file: File) => {
  errorMsg.value = null
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = URL.createObjectURL(file)
  hotspots.value = []
  selectedHotspotId.value = null
  zoomScale.value = 1
}

watch(
  () => props.initialFile,
  (file) => {
    if (file && props.isOpen) loadFile(file)
  }
)

watch(
  () => props.isOpen,
  (open) => {
    if (open && props.initialFile) loadFile(props.initialFile)
    if (!open) {
      isProcessing.value = false
      errorMsg.value = null
    }
  }
)

onBeforeUnmount(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})

const onImageLoad = () => {
  if (!imgRef.value) return
  naturalWidth.value = imgRef.value.naturalWidth
  naturalHeight.value = imgRef.value.naturalHeight
}

const handleFileSelect = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) loadFile(file)
}

const handleDrop = (e: DragEvent) => {
  isDragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file && file.type.startsWith('image/')) loadFile(file)
}

const getRelativePct = (e: PointerEvent): { x: number; y: number } => {
  const el = canvasBoxRef.value
  if (!el) return { x: 0, y: 0 }
  const rect = el.getBoundingClientRect()
  const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
  const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))
  return { x, y }
}

const startDrawing = (e: PointerEvent) => {
  if (!previewUrl.value || isProcessing.value) return
  if (e.button !== 0 && e.pointerType === 'mouse') return
  errorMsg.value = null
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
  const pt = getRelativePct(e)
  isDrawing.value = true
  drawingRect.value = {
    startX: pt.x,
    startY: pt.y,
    xPct: pt.x,
    yPct: pt.y,
    wPct: 0,
    hPct: 0
  }
}

const moveDrawing = (e: PointerEvent) => {
  if (!isDrawing.value || !drawingRect.value) return
  const pt = getRelativePct(e)
  const x0 = Math.min(drawingRect.value.startX, pt.x)
  const y0 = Math.min(drawingRect.value.startY, pt.y)
  const x1 = Math.max(drawingRect.value.startX, pt.x)
  const y1 = Math.max(drawingRect.value.startY, pt.y)
  drawingRect.value = {
    ...drawingRect.value,
    xPct: Number(x0.toFixed(2)),
    yPct: Number(y0.toFixed(2)),
    wPct: Number((x1 - x0).toFixed(2)),
    hPct: Number((y1 - y0).toFixed(2))
  }
}

const finishDrawing = async (e: PointerEvent) => {
  if (!isDrawing.value || !drawingRect.value) return
  ;(e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId)
  const box = drawingRect.value
  isDrawing.value = false
  drawingRect.value = null

  // Ignore accidental tiny taps smaller than ~1.5% width or ~0.6% height
  if (box.wPct < 1.5 || box.hPct < 0.6) return

  const newSpot: HotspotBox = {
    id: nextHotspotId++,
    xPct: box.xPct,
    yPct: box.yPct,
    wPct: box.wPct,
    hPct: box.hPct,
    url: '',
    label: ''
  }

  hotspots.value = [...hotspots.value, newSpot].sort((a, b) =>
    Math.abs(a.yPct - b.yPct) > 1.2 ? a.yPct - b.yPct : a.xPct - b.xPct
  )
  selectedHotspotId.value = newSpot.id

  await nextTick()
  urlInputRef.value?.focus()
}

const cancelDrawing = () => {
  isDrawing.value = false
  drawingRect.value = null
}

const selectHotspot = async (id: number) => {
  selectedHotspotId.value = id
  await nextTick()
  urlInputRef.value?.focus()
}

const focusHotspot = (spot: HotspotBox) => {
  selectedHotspotId.value = spot.id
  if (scrollContainerRef.value && canvasBoxRef.value) {
    const targetY = (spot.yPct / 100) * canvasBoxRef.value.clientHeight - 80
    scrollContainerRef.value.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' })
  }
}

const removeHotspot = (id: number) => {
  hotspots.value = hotspots.value.filter((s) => s.id !== id)
  if (selectedHotspotId.value === id) {
    selectedHotspotId.value = hotspots.value[0]?.id ?? null
  }
}

const clearAllHotspots = () => {
  hotspots.value = []
  selectedHotspotId.value = null
}

const applyPresetToSelected = (preset: { label: string; url: string }) => {
  if (!selectedHotspot.value) return
  selectedHotspot.value.url = preset.url
  if (!selectedHotspot.value.label.trim()) {
    selectedHotspot.value.label = preset.label
  }
}

const normalizeUrl = (raw: string): string => {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

/**
 * Convert user-drawn hotspot rectangles into seamless non-overlapping 2D bands
 * (horizontal rows of either 1 full-width image or proportional multi-column cells)
 * so links work in every email client without image maps or CSS positioning.
 */
const buildSlicePlan = (spots: HotspotBox[]): PlannedBand[] => {
  if (spots.length === 0) {
    return [{ y0: 0, y1: 100, segments: [{ x0: 0, x1: 100, url: null, alt: '' }] }]
  }

  // 1. Cluster hotspots that sit on the same horizontal row so slightly uneven drags stay on 1 row
  const sortedY = [...spots].sort((a, b) => a.yPct - b.yPct)
  interface RowCluster {
    y0: number
    y1: number
    items: HotspotBox[]
  }
  const clusters: RowCluster[] = []

  for (const spot of sortedY) {
    const s0 = spot.yPct
    const s1 = Math.min(100, spot.yPct + spot.hPct)
    const match = clusters.find((c) => {
      const overlap = Math.min(c.y1, s1) - Math.max(c.y0, s0)
      const minHeight = Math.min(c.y1 - c.y0, s1 - s0)
      return minHeight > 0 && overlap / minHeight >= 0.4
    })
    if (match) {
      match.items.push(spot)
      match.y0 = Math.min(match.y0, s0)
      match.y1 = Math.max(match.y1, s1)
    } else {
      clusters.push({ y0: s0, y1: s1, items: [spot] })
    }
  }

  // Snap clusters very close to edges or each other so we avoid hairline sliver slices
  clusters.sort((a, b) => a.y0 - b.y0)
  for (let i = 0; i < clusters.length; i++) {
    if (clusters[i].y0 < 0.6) clusters[i].y0 = 0
    if (100 - clusters[i].y1 < 0.6) clusters[i].y1 = 100
    if (i > 0 && clusters[i].y0 - clusters[i - 1].y1 < 0.5) {
      const mid = Number(((clusters[i].y0 + clusters[i - 1].y1) / 2).toFixed(2))
      clusters[i - 1].y1 = mid
      clusters[i].y0 = mid
    }
  }

  // Build alternating gap + hotspot Y-bands from 0..100
  const bands: PlannedBand[] = []
  let cursorY = 0

  for (const cluster of clusters) {
    if (cluster.y0 - cursorY >= 0.35) {
      bands.push({
        y0: cursorY,
        y1: cluster.y0,
        segments: [{ x0: 0, x1: 100, url: null, alt: '' }]
      })
    }

    // Build X segments across [0..100] inside this row cluster
    const rowItems = [...cluster.items].sort((a, b) => a.xPct - b.xPct)
    const segments: PlannedSegment[] = []
    let cursorX = 0

    for (let i = 0; i < rowItems.length; i++) {
      const item = rowItems[i]
      let ix0 = Math.max(cursorX, item.xPct)
      let ix1 = Math.min(100, item.xPct + item.wPct)

      // Snap nearly full-width box cleanly to 0..100
      if (rowItems.length === 1 && ix0 < 3 && 100 - ix1 < 3) {
        ix0 = 0
        ix1 = 100
      }

      if (ix1 - ix0 < 0.5) continue

      // Snap tiny horizontal gaps (< 2.2%) between columns cleanly so icons stay separated without sliver columns
      if (ix0 - cursorX > 0 && ix0 - cursorX < 2.2) {
        if (segments.length > 0 && cursorX > 0) {
          const mid = Number(((cursorX + ix0) / 2).toFixed(2))
          segments[segments.length - 1].x1 = mid
          ix0 = mid
        } else {
          ix0 = cursorX
        }
      } else if (ix0 - cursorX >= 2.2) {
        segments.push({ x0: cursorX, x1: ix0, url: null, alt: '' })
      }

      segments.push({
        x0: ix0,
        x1: ix1,
        url: normalizeUrl(item.url) || null,
        alt: item.label.trim()
      })
      cursorX = ix1
    }

    if (100 - cursorX >= 2.2) {
      segments.push({ x0: cursorX, x1: 100, url: null, alt: '' })
    } else if (segments.length > 0) {
      segments[segments.length - 1].x1 = 100
    }

    bands.push({
      y0: cluster.y0,
      y1: cluster.y1,
      segments: segments.length > 0 ? segments : [{ x0: 0, x1: 100, url: null, alt: '' }]
    })
    cursorY = cluster.y1
  }

  if (100 - cursorY >= 0.35) {
    bands.push({
      y0: cursorY,
      y1: 100,
      segments: [{ x0: 0, x1: 100, url: null, alt: '' }]
    })
  } else if (bands.length > 0) {
    bands[bands.length - 1].y1 = 100
  }

  return bands
}

const slicePlan = computed(() => buildSlicePlan(hotspots.value))

const slicePlanSummary = computed(() => {
  const rows = slicePlan.value.length
  const maxCols = slicePlan.value.reduce((m, b) => Math.max(m, b.segments.length), 1)
  return { rows, maxCols }
})

const canvasSliceToBlob = (
  sourceImg: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  destW: number,
  destH: number
): Promise<{ blob: Blob; bgColor: string | null }> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, destW)
    canvas.height = Math.max(1, destH)
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      reject(new Error('Canvas context tidak tersedia'))
      return
    }
    ctx.drawImage(sourceImg, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)

    // Sample the bottom edge color so the email cell can be filled with it. Sliced columns in 1 row
    // can end up a fraction of a pixel shorter than their neighbours after scaling/rounding, which
    // otherwise exposes the white/gray background as a thin horizontal line.
    let bgColor: string | null = null
    try {
      const row = ctx.getImageData(0, canvas.height - 1, canvas.width, 1).data
      let r = 0, g = 0, bl = 0, n = 0
      for (let p = 0; p < row.length; p += 4) {
        if (row[p + 3] < 128) continue
        r += row[p]; g += row[p + 1]; bl += row[p + 2]; n++
      }
      if (n > 0) {
        const hex = (v: number) => Math.round(v / n).toString(16).padStart(2, '0')
        bgColor = `#${hex(r)}${hex(g)}${hex(bl)}`
      }
    } catch {
      bgColor = null
    }

    canvas.toBlob(
      (b) => {
        if (b) resolve({ blob: b, bgColor })
        else reject(new Error('Gagal memproses potongan gambar'))
      },
      'image/png',
      0.95
    )
  })
}

const cropAndUpload = async () => {
  if (!imgRef.value || naturalWidth.value === 0 || naturalHeight.value === 0) return

  const emptyUrlSpot = hotspots.value.find((s) => !s.url.trim())
  if (emptyUrlSpot) {
    selectedHotspotId.value = emptyUrlSpot.id
    errorMsg.value = `Kotak #${hotspots.value.findIndex((s) => s.id === emptyUrlSpot.id) + 1} belum diisi link tujuannya.`
    await nextTick()
    urlInputRef.value?.focus()
    return
  }

  const plan = slicePlan.value
  if (plan.length > 30) {
    errorMsg.value = `Hasil potongan mencapai ${plan.length} baris (maksimal 30 baris). Rapikan letak kotak agar sejajar atau kurangi kotak.`
    return
  }
  const overColBand = plan.findIndex((b) => b.segments.length > 10)
  if (overColBand !== -1) {
    errorMsg.value = `Baris #${overColBand + 1} memiliki ${plan[overColBand].segments.length} kolom (maksimal 10 kolom sejajar per baris).`
    return
  }

  isProcessing.value = true
  errorMsg.value = null
  const imgEl = imgRef.value
  const srcW = naturalWidth.value
  const srcH = naturalHeight.value
  const scaleFactor = srcW > 1200 ? 1200 / srcW : 1

  try {
    // Prepare flat upload jobs
    interface SliceJob {
      bandIdx: number
      segIdx: number
      sx: number
      sy: number
      sw: number
      sh: number
      url: string | null
      alt: string
      widthPct: number
    }

    const jobs: SliceJob[] = []
    for (let bIdx = 0; bIdx < plan.length; bIdx++) {
      const band = plan[bIdx]
      const sy = Math.round((band.y0 / 100) * srcH)
      const syEnd = bIdx === plan.length - 1 ? srcH : Math.round((band.y1 / 100) * srcH)
      const sh = Math.max(2, syEnd - sy)

      let pctUsed = 0
      for (let sIdx = 0; sIdx < band.segments.length; sIdx++) {
        const seg = band.segments[sIdx]
        const sx = Math.round((seg.x0 / 100) * srcW)
        const sxEnd = sIdx === band.segments.length - 1 ? srcW : Math.round((seg.x1 / 100) * srcW)
        const sw = Math.max(2, sxEnd - sx)

        const rawPct =
          sIdx === band.segments.length - 1
            ? Number((100 - pctUsed).toFixed(2))
            : Number(((sw / srcW) * 100).toFixed(2))
        pctUsed += rawPct

        jobs.push({
          bandIdx: bIdx,
          segIdx: sIdx,
          sx,
          sy,
          sw,
          sh,
          url: seg.url,
          alt: seg.alt,
          widthPct: Math.max(0.5, rawPct)
        })
      }
    }

    const uploadedGrid: { image: string; url: string; alt: string; width_pct: number; bg_color: string | null }[][] = plan.map(() => [])
    let completed = 0
    const total = jobs.length

    // Upload 4 slices concurrently for speed without overloading the server
    const concurrency = 4
    for (let i = 0; i < jobs.length; i += concurrency) {
      const chunk = jobs.slice(i, i + concurrency)
      progressLabel.value = `Memotong & mengunggah ${Math.min(i + concurrency, total)}/${total}...`

      await Promise.all(
        chunk.map(async (job) => {
          const destW = Math.max(2, Math.round(job.sw * scaleFactor))
          const destH = Math.max(2, Math.round(job.sh * scaleFactor))
          const { blob, bgColor } = await canvasSliceToBlob(imgEl, job.sx, job.sy, job.sw, job.sh, destW, destH)
          const file = new File([blob], `slice-${job.bandIdx + 1}-${job.segIdx + 1}.png`, { type: 'image/png' })
          const res = await subscriberCampaignService.uploadImage(file)
          uploadedGrid[job.bandIdx][job.segIdx] = {
            image: res.relative_url || res.url,
            url: job.url || '',
            alt: job.alt,
            width_pct: job.widthPct,
            bg_color: bgColor
          }
          completed++
          progressLabel.value = `Mengunggah ${completed}/${total}...`
        })
      )
    }

    const blocks: EmailImageBlock[] = uploadedGrid.map((rowCols) => {
      if (rowCols.length === 1) {
        return {
          image: rowCols[0].image,
          url: rowCols[0].url,
          alt: rowCols[0].alt
        }
      }
      return {
        columns: rowCols.map((c) => ({
          image: c.image,
          url: c.url,
          alt: c.alt,
          width_pct: c.width_pct,
          bg_color: c.bg_color
        }))
      }
    })

    emit('applied', blocks)
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message || err?.message || 'Gagal memotong dan mengunggah gambar.'
  } finally {
    isProcessing.value = false
  }
}
</script>
