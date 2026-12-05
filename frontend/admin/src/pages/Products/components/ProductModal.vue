<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X, Package, Image as ImageIcon, Plus, Trash2,
  Lock, Unlock, ChevronLeft, ChevronRight, Check, Info
} from 'lucide-vue-next'
import type {
  Product, ProductCategory, ProductForm, ProductStatus
} from '../types/product.types'

type TabId = 'general' | 'showcase' | 'specs' | 'features' | 'video' | 'seo'

interface MetricItem {
  label: string
  value: string
}

interface SwatchItem {
  name: string
  bgPattern: string
  description: string
}

interface ShowcaseItem {
  badge: string
  title: string
  description: string
  image: string
}

interface FeatureItem {
  title: string
  description: string
  icon: string
}

interface AccessoryItem {
  name: string
  subtitle: string
  image: string
  description: string
}

const props = defineProps<{
  isOpen: boolean
  editingProduct: Product | null
  form: ProductForm
  categories: ProductCategory[]
  isSaving: boolean
}>()

const emit = defineEmits<{
  (e: 'update:form', val: ProductForm): void
  (e: 'save'): void
  (e: 'close'): void
}>()

const isEdit = computed(() => !!props.editingProduct)
const activeTab = ref<TabId>('general')
const isSlugLocked = ref(true)
const failedImages = ref<Record<string, boolean>>({})

function markImageError(key: string) {
  failedImages.value = { ...failedImages.value, [key]: true }
}

function clearImageError(key: string) {
  if (failedImages.value[key]) {
    const next = { ...failedImages.value }
    delete next[key]
    failedImages.value = next
  }
}

function updateField<K extends keyof ProductForm>(key: K, val: ProductForm[K]) {
  emit('update:form', { ...props.form, [key]: val })
}

function handleCategoryChange(event: Event) {
  const raw = (event.target as HTMLSelectElement).value
  const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN
  updateField('product_category_id', Number.isNaN(parsed) ? null : parsed)
}

// Helpers for nested JSON fields
function getFields(): Record<string, any> {
  return props.form.fields || {}
}

function updateSubField(key: string, val: any) {
  const fields = { ...getFields(), [key]: val }
  updateField('fields', fields)
}

// Selected category & template
const selectedCategory = computed(() =>
  props.categories.find(c => c.id === props.form.product_category_id) ?? null
)

// Auto-generate slug from name if locked
watch(() => props.form.name, (name) => {
  if (isSlugLocked.value && (!isEdit.value || !props.form.slug)) {
    const slug = (name || '').toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
    updateField('slug', slug)
  }
})

// Reset image error state when modal opens/closes or target URL changes
watch(() => props.isOpen, (open) => {
  if (open) {
    failedImages.value = {}
  }
})
watch(() => props.form.hero_image, () => clearImageError('hero'))
watch(() => props.form.thumbnail, () => clearImageError('thumbnail'))

// ─── TABS & GUIDED WORKFLOW ───
const TABS: readonly { id: TabId; num: string; title: string; desc: string }[] = [
  { id: 'general', num: '1', title: 'Dasar & Hero', desc: 'Identitas, judul & hero' },
  { id: 'showcase', num: '2', title: 'Showcase & Quote', desc: 'Kartu fitur & quote' },
  { id: 'specs', num: '3', title: 'Spesifikasi & Warna', desc: 'Metrik, tabel & swatches' },
  { id: 'features', num: '4', title: 'Fitur & Aksesoris', desc: 'Icon keunggulan & penunjang' },
  { id: 'video', num: '5', title: 'Video & Pasang', desc: 'YouTube & langkah instalasi' },
  { id: 'seo', num: '6', title: 'Kontak & Dokumen', desc: 'WhatsApp, brosur & SEO' }
]

const currentTabIndex = computed(() => TABS.findIndex(t => t.id === activeTab.value))
const prevTab = computed(() => currentTabIndex.value > 0 ? TABS[currentTabIndex.value - 1] : null)
const nextTab = computed(() => currentTabIndex.value < TABS.length - 1 ? TABS[currentTabIndex.value + 1] : null)

function goToNext() {
  if (nextTab.value) activeTab.value = nextTab.value.id
}

function goToPrev() {
  if (prevTab.value) activeTab.value = prevTab.value.id
}

// ─── DYNAMIC ARRAYS MANAGEMENT ───

// 1. 4-Metrics Bar
const metrics = computed<MetricItem[]>(() => Array.isArray(getFields().metrics) ? getFields().metrics : [])
function addMetric() {
  const list = [...metrics.value, { label: '', value: '' }]
  updateSubField('metrics', list)
}
function updateMetric(idx: number, prop: 'label' | 'value', val: string) {
  const list = metrics.value.map((m, i) => i === idx ? { ...m, [prop]: val } : m)
  updateSubField('metrics', list)
}
function removeMetric(idx: number) {
  updateSubField('metrics', metrics.value.filter((_, i) => i !== idx))
}

// 2. Specifications Table
const specs = computed<MetricItem[]>(() => Array.isArray(getFields().specs) ? getFields().specs : [])
function addSpec() {
  const list = [...specs.value, { label: '', value: '' }]
  updateSubField('specs', list)
}
function updateSpec(idx: number, prop: 'label' | 'value', val: string) {
  const list = specs.value.map((s, i) => i === idx ? { ...s, [prop]: val } : s)
  updateSubField('specs', list)
}
function removeSpec(idx: number) {
  updateSubField('specs', specs.value.filter((_, i) => i !== idx))
}

// 3. Color Swatches
const swatches = computed<SwatchItem[]>(() => Array.isArray(getFields().swatches) ? getFields().swatches : [])
function addSwatch() {
  const list = [...swatches.value, { name: '', bgPattern: '', description: '' }]
  updateSubField('swatches', list)
}
function updateSwatch(idx: number, prop: keyof SwatchItem, val: string) {
  if (prop === 'bgPattern') clearImageError(`swatch-${idx}`)
  const list = swatches.value.map((s, i) => i === idx ? { ...s, [prop]: val } : s)
  updateSubField('swatches', list)
}
function removeSwatch(idx: number) {
  clearImageError(`swatch-${idx}`)
  updateSubField('swatches', swatches.value.filter((_, i) => i !== idx))
}

// 4. Showcase Cards (3 items)
const emptyShowcaseItem = (): ShowcaseItem => ({ badge: '', title: '', description: '', image: '' })
const showcaseItems = computed<ShowcaseItem[]>(() => {
  const raw = Array.isArray(getFields().showcase_items) ? getFields().showcase_items : []
  const list: ShowcaseItem[] = raw.slice(0, 3).map((item: Partial<ShowcaseItem> | null | undefined) => ({
    badge: item?.badge ?? '',
    title: item?.title ?? '',
    description: item?.description ?? '',
    image: item?.image ?? ''
  }))
  while (list.length < 3) {
    list.push(emptyShowcaseItem())
  }
  return list
})
function updateShowcase(idx: number, prop: keyof ShowcaseItem, val: string) {
  if (prop === 'image') clearImageError(`showcase-${idx}`)
  const list = [...showcaseItems.value]
  list[idx] = { ...list[idx], [prop]: val }
  updateSubField('showcase_items', list)
}

// 5. Features Grid
const features = computed<FeatureItem[]>(() => Array.isArray(getFields().features) ? getFields().features : [])
function addFeature() {
  const list = [...features.value, { title: '', description: '', icon: '/assets/icons/1.png' }]
  updateSubField('features', list)
}
function updateFeature(idx: number, prop: keyof FeatureItem, val: string) {
  const list = features.value.map((f, i) => i === idx ? { ...f, [prop]: val } : f)
  updateSubField('features', list)
}
function removeFeature(idx: number) {
  updateSubField('features', features.value.filter((_, i) => i !== idx))
}

// 6. Accessories
const accessories = computed<AccessoryItem[]>(() => Array.isArray(getFields().accessories) ? getFields().accessories : [])
function addAccessory() {
  const list = [...accessories.value, { name: '', subtitle: '', image: '', description: '' }]
  updateSubField('accessories', list)
}
function updateAccessory(idx: number, prop: keyof AccessoryItem, val: string) {
  const list = accessories.value.map((a, i) => i === idx ? { ...a, [prop]: val } : a)
  updateSubField('accessories', list)
}
function removeAccessory(idx: number) {
  updateSubField('accessories', accessories.value.filter((_, i) => i !== idx))
}

// 7. Installation Steps
const steps = computed<string[]>(() => Array.isArray(getFields().installation_steps) ? getFields().installation_steps : [])
function addStep() {
  const list = [...steps.value, '']
  updateSubField('installation_steps', list)
}
function updateStep(idx: number, val: string) {
  const list = steps.value.map((s, i) => i === idx ? val : s)
  updateSubField('installation_steps', list)
}
function removeStep(idx: number) {
  updateSubField('installation_steps', steps.value.filter((_, i) => i !== idx))
}

// YouTube embed preview helper
const youtubeEmbedUrl = computed(() => {
  const url = getFields().video_url || ''
  if (!url) return ''
  const match = url.match(/(?:embed\/|v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]+)/)
  return match ? `https://www.youtube.com/embed/${match[1]}` : ''
})

const STATUS_ITEMS: readonly { value: ProductStatus; label: string; desc: string; cls: string }[] = [
  { value: 'active', label: 'Aktif', desc: 'Tampil di publik', cls: 'border-emerald-500 bg-emerald-50 text-emerald-800' },
  { value: 'coming_soon', label: 'Segera Hadir', desc: 'Badge coming soon', cls: 'border-amber-500 bg-amber-50 text-amber-800' },
  { value: 'discontinued', label: 'Tidak Aktif', desc: 'Diarsipkan', cls: 'border-slate-400 bg-slate-50 text-slate-700' }
]
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
      @click.self="emit('close')"
    >
      <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        
        <!-- ═══ MODAL HEADER ═══ -->
        <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 flex items-center justify-between shrink-0">
          <div class="flex items-center space-x-3.5">
            <div class="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/25 shrink-0">
              <Package class="w-5 h-5" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="font-semibold text-slate-900 dark:text-white text-base sm:text-lg tracking-tight">
                  {{ isEdit ? 'Edit Produk' : 'Tambah Produk' }}
                </h2>
                <span
                  v-if="selectedCategory"
                  class="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                >
                  {{ selectedCategory.name }}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup modal"
            @click="emit('close')"
            class="w-9 h-9 rounded-lg text-slate-400 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- ═══ STEP WIZARD NAV TABS ═══ -->
        <div class="bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 px-6 overflow-x-auto shrink-0 select-none">
          <div class="flex space-x-1 py-2.5 min-w-max">
            <button
              v-for="t in TABS"
              :key="t.id"
              type="button"
              @click="activeTab = t.id"
              class="flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
              :class="activeTab === t.id
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'"
            >
              <span
                class="w-5 h-5 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0"
                :class="activeTab === t.id ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'"
              >
                {{ t.num }}
              </span>
              <span>{{ t.title }}</span>
            </button>
          </div>
        </div>

        <!-- ═══ SCROLLABLE CONTENT BODY ═══ -->
        <div class="p-6 overflow-y-auto flex-1 space-y-6">

          <!-- ═════════ TAB 1: DASAR & HERO ═════════ -->
          <div v-show="activeTab === 'general'" class="space-y-5">
            <!-- Category & Name -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  <span>Kategori Produk <span class="text-rose-500">*</span></span>
                  <span
                    class="inline-flex cursor-help"
                    v-tooltip.top="'Template layout mengikuti format kategori'"
                  >
                    <Info class="w-3.5 h-3.5 text-slate-400" />
                  </span>
                </label>
                <select
                  :value="form.product_category_id ?? ''"
                  @change="handleCategoryChange"
                  class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950/40 outline-none transition-all"
                >
                  <option value="" disabled>Pilih Kategori...</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                    {{ cat.name }} ({{ cat.template_type }})
                  </option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Nama Produk <span class="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  :value="form.name"
                  @input="updateField('name', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950/40 outline-none transition-all"
                  placeholder="Contoh: Ceiling 3D Kencana"
                />
              </div>
            </div>

            <!-- Slug URL & Lock -->
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Slug URL
                </label>
                <button
                  type="button"
                  @click="isSlugLocked = !isSlugLocked"
                  class="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <component :is="isSlugLocked ? Lock : Unlock" class="w-3 h-3" />
                  <span>{{ isSlugLocked ? 'Otomatis' : 'Manual' }}</span>
                </button>
              </div>
              <div class="relative">
                <span class="absolute left-3.5 top-2.5 text-xs text-slate-400 font-mono">/produk/</span>
                <input
                  type="text"
                  :value="form.slug"
                  :readonly="isSlugLocked"
                  @input="updateField('slug', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-slate-200 dark:border-slate-700 rounded-lg pl-[4.5rem] pr-3.5 py-2.5 text-xs font-mono transition-all outline-none"
                  :class="isSlugLocked ? 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950/40'"
                />
              </div>
            </div>

            <!-- Tagline / Headline -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Tagline
              </label>
              <input
                type="text"
                :value="form.tagline"
                @input="updateField('tagline', ($event.target as HTMLInputElement).value)"
                class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950/40 outline-none transition-all"
                placeholder="Contoh: Inovasi Plafon Baja Ringan Dekoratif untuk Estetika Arsitektur Modern"
              />
            </div>

            <!-- Visual Images with Live Thumbnail Preview -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Hero Background Image -->
              <div class="p-3.5 border border-slate-200/90 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Foto Hero Banner
                </label>
                <div class="flex items-center space-x-3">
                  <div class="w-14 h-14 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      v-if="form.hero_image && !failedImages['hero']"
                      :src="form.hero_image"
                      alt="Preview hero banner"
                      class="w-full h-full object-cover"
                      @load="clearImageError('hero')"
                      @error="markImageError('hero')"
                    />
                    <ImageIcon v-else class="w-6 h-6 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    :value="form.hero_image"
                    @input="updateField('hero_image', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-blue-500 outline-none"
                    placeholder="/assets/img/homepage/heroceiling.jpeg"
                  />
                </div>
              </div>

              <!-- Product Standing Mockup -->
              <div class="p-3.5 border border-slate-200/90 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Foto Mockup Produk
                </label>
                <div class="flex items-center space-x-3">
                  <div class="w-14 h-14 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      v-if="form.thumbnail && !failedImages['thumbnail']"
                      :src="form.thumbnail"
                      alt="Preview mockup produk"
                      class="w-full h-full object-contain p-1"
                      @load="clearImageError('thumbnail')"
                      @error="markImageError('thumbnail')"
                    />
                    <ImageIcon v-else class="w-6 h-6 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    :value="form.thumbnail"
                    @input="updateField('thumbnail', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-blue-500 outline-none"
                    placeholder="/assets/img/ceiling-standing-trimmed.png"
                  />
                </div>
              </div>
            </div>

            <!-- Category Tag Badge -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Badge Kategori
              </label>
              <input
                type="text"
                :value="getFields().category_tag"
                @input="updateSubField('category_tag', ($event.target as HTMLInputElement).value)"
                class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 focus:border-blue-500 outline-none"
                placeholder="DEKORATIF / ARSITEKTURAL"
              />
            </div>

            <!-- Full Narrative Description -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Deskripsi Produk
              </label>
              <textarea
                :value="form.description"
                @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
                rows="4"
                class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 leading-relaxed focus:border-blue-500 outline-none"
                placeholder="Jelaskan keunggulan dan keistimewaan produk ini secara mendalam..."
              />
            </div>

            <!-- Status Selector Pill Buttons -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Status
              </label>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  v-for="st in STATUS_ITEMS"
                  :key="st.value"
                  type="button"
                  @click="updateField('status', st.value)"
                  class="p-3 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between"
                  :class="form.status === st.value
                    ? `${st.cls} shadow-xs font-semibold ring-2 ring-blue-500/20`
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold">{{ st.label }}</span>
                    <Check v-if="form.status === st.value" class="w-4 h-4 text-emerald-600" />
                  </div>
                  <span class="text-xs text-slate-400 mt-1">{{ st.desc }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- ═════════ TAB 2: SHOWCASE & QUOTE ═════════ -->
          <div v-show="activeTab === 'showcase'" class="space-y-6">
            <!-- Showcase Heading -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Judul Bagian Showcase
              </label>
              <input
                type="text"
                :value="getFields().showcase_heading"
                @input="updateSubField('showcase_heading', ($event.target as HTMLInputElement).value)"
                class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 focus:border-blue-500 outline-none"
                placeholder="Keunggulan Struktur Plafon Ceiling KENCANA"
              />
            </div>

            <!-- 3 Showcase Cards -->
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  3 Kartu Showcase
                </h4>
              </div>

              <div
                v-for="(card, i) in showcaseItems"
                :key="i"
                class="p-4 bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-800 rounded-lg space-y-3"
              >
                <div class="flex items-center justify-between text-xs font-semibold text-blue-700 border-b border-slate-200/70 pb-2 dark:border-slate-700/80 dark:text-blue-300">
                  <span class="flex items-center gap-1.5">
                    <span class="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">{{ i + 1 }}</span>
                    <span>Kartu {{ i + 1 }} {{ i === 0 ? '(Utama)' : '' }}</span>
                  </span>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-semibold text-slate-600 mb-1 dark:text-slate-300">Badge Tag</label>
                    <input
                      type="text"
                      :value="card.badge"
                      @input="updateShowcase(i, 'badge', ($event.target as HTMLInputElement).value)"
                      class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-blue-500 outline-none"
                      placeholder="Isolasi Termal & Efisiensi Energi"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-600 mb-1 dark:text-slate-300">Judul Kartu</label>
                    <input
                      type="text"
                      :value="card.title"
                      @input="updateShowcase(i, 'title', ($event.target as HTMLInputElement).value)"
                      class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-blue-500 outline-none"
                      placeholder="Menahan Panas dengan Lapisan Polyurethane (PU)"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-semibold text-slate-600 mb-1 dark:text-slate-300">Deskripsi</label>
                    <textarea
                      :value="card.description"
                      @input="updateShowcase(i, 'description', ($event.target as HTMLTextAreaElement).value)"
                      rows="2"
                      class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-blue-500 outline-none"
                      placeholder="Penjelasan keunggulan fitur..."
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-600 mb-1 dark:text-slate-300">URL Gambar</label>
                    <div class="flex items-center space-x-2">
                      <div class="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          v-if="card.image && !failedImages[`showcase-${i}`]"
                          :src="card.image"
                          :alt="`Preview showcase ${i + 1}`"
                          class="w-full h-full object-contain p-0.5"
                          @load="clearImageError(`showcase-${i}`)"
                          @error="markImageError(`showcase-${i}`)"
                        />
                        <ImageIcon v-else class="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        :value="card.image"
                        @input="updateShowcase(i, 'image', ($event.target as HTMLInputElement).value)"
                        class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-blue-500 outline-none"
                        placeholder="/assets/img/ceiling-feature-pu-clean.png"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Mid-Banner Quote -->
            <div class="border-t border-slate-200/80 dark:border-slate-800 pt-5 space-y-3">
              <h4 class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Mid-Banner Quote
              </h4>

              <div>
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Teks Quote</label>
                <textarea
                  :value="getFields().banner_text"
                  @input="updateSubField('banner_text', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 leading-relaxed focus:border-blue-500 outline-none"
                  placeholder="Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern."
                />
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Foto Latar</label>
                  <input
                    type="text"
                    :value="getFields().banner_bg_image"
                    @input="updateSubField('banner_bg_image', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-blue-500 outline-none"
                    placeholder="/assets/img/Group-48096920-1.jpg"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Teks Tombol CTA</label>
                  <input
                    type="text"
                    :value="getFields().cta_text"
                    @input="updateSubField('cta_text', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-blue-500 outline-none"
                    placeholder="Konsultasi Sekarang"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- ═════════ TAB 3: SPESIFIKASI & WARNA ═════════ -->
          <div v-show="activeTab === 'specs'" class="space-y-6">
            <!-- 4 Metrics Dimension Bar -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                  Metrik Utama
                </label>
                <button
                  type="button"
                  @click="addMetric"
                  class="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg"
                >
                  <Plus class="w-3.5 h-3.5" /> Tambah Metrik
                </button>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  v-for="(m, i) in metrics"
                  :key="i"
                  class="flex gap-2 items-center bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800"
                >
                  <input
                    type="text"
                    :value="m.label"
                    @input="updateMetric(i, 'label', ($event.target as HTMLInputElement).value)"
                    placeholder="Label (e.g. Lebar Efektif)"
                    class="w-1/2 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium"
                  />
                  <input
                    type="text"
                    :value="m.value"
                    @input="updateMetric(i, 'value', ($event.target as HTMLInputElement).value)"
                    placeholder="Nilai (e.g. 210 mm)"
                    class="w-1/2 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 font-semibold text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    aria-label="Hapus metrik"
                    @click="removeMetric(i)"
                    class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Specifications Table -->
            <div class="border-t border-slate-200/80 dark:border-slate-800 pt-5">
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                  Tabel Spesifikasi
                </label>
                <button
                  type="button"
                  @click="addSpec"
                  class="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg"
                >
                  <Plus class="w-3.5 h-3.5" /> Tambah Baris
                </button>
              </div>

              <div class="space-y-2">
                <div v-for="(s, i) in specs" :key="i" class="flex gap-2 items-center">
                  <input
                    type="text"
                    :value="s.label"
                    @input="updateSpec(i, 'label', ($event.target as HTMLInputElement).value)"
                    placeholder="Nama Parameter (e.g. Material Dasar)"
                    class="w-1/2 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  />
                  <input
                    type="text"
                    :value="s.value"
                    @input="updateSpec(i, 'value', ($event.target as HTMLInputElement).value)"
                    placeholder="Nilai Spesifikasi (e.g. Baja Galvalume Zinium G550)"
                    class="w-1/2 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 font-semibold text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    aria-label="Hapus baris spesifikasi"
                    @click="removeSpec(i)"
                    class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Color Swatches -->
            <div class="border-t border-slate-200/80 dark:border-slate-800 pt-5">
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                  Pilihan Warna &amp; Motif
                </label>
                <button
                  type="button"
                  @click="addSwatch"
                  class="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg"
                >
                  <Plus class="w-3.5 h-3.5" /> Tambah Varian Warna
                </button>
              </div>

              <div class="space-y-2.5">
                <div
                  v-for="(sw, i) in swatches"
                  :key="i"
                  class="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-lg flex flex-col sm:flex-row gap-2.5 items-start sm:items-center"
                >
                  <div class="w-8 h-8 rounded-full border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center bg-white dark:bg-slate-900 dark:border-slate-700/80">
                    <img
                      v-if="sw.bgPattern && !failedImages[`swatch-${i}`]"
                      :src="sw.bgPattern"
                      :alt="sw.name || `Swatch ${i + 1}`"
                      class="w-full h-full object-cover"
                      @load="clearImageError(`swatch-${i}`)"
                      @error="markImageError(`swatch-${i}`)"
                    />
                    <span v-else class="text-xs text-slate-400">#{{ i + 1 }}</span>
                  </div>
                  <input
                    type="text"
                    :value="sw.name"
                    @input="updateSwatch(i, 'name', ($event.target as HTMLInputElement).value)"
                    placeholder="Nama Varian (e.g. Cherry Wood)"
                    class="w-full sm:w-1/3 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
                  />
                  <input
                    type="text"
                    :value="sw.bgPattern"
                    @input="updateSwatch(i, 'bgPattern', ($event.target as HTMLInputElement).value)"
                    placeholder="URL Gambar Pola / Tekstur"
                    class="w-full sm:w-1/3 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono"
                  />
                  <input
                    type="text"
                    :value="sw.description"
                    @input="updateSwatch(i, 'description', ($event.target as HTMLInputElement).value)"
                    placeholder="Keterangan singkat..."
                    class="w-full sm:w-1/3 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    aria-label="Hapus varian warna"
                    @click="removeSwatch(i)"
                    class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer shrink-0"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- ═════════ TAB 4: FITUR & AKSESORIS ═════════ -->
          <div v-show="activeTab === 'features'" class="space-y-6">
            <!-- 8 Feature Icons Grid -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                  Fitur &amp; Keunggulan
                </label>
                <button
                  type="button"
                  @click="addFeature"
                  class="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg"
                >
                  <Plus class="w-3.5 h-3.5" /> Tambah Keunggulan
                </button>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  v-for="(feat, i) in features"
                  :key="i"
                  class="p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2"
                >
                  <div class="flex justify-between items-center">
                    <span class="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Keunggulan {{ i + 1 }}</span>
                    <button
                      type="button"
                      aria-label="Hapus keunggulan"
                      @click="removeFeature(i)"
                      class="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    :value="feat.title"
                    @input="updateFeature(i, 'title', ($event.target as HTMLInputElement).value)"
                    placeholder="Judul (e.g. Tahan Lembap & Anti Rayap)"
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
                  />
                  <input
                    type="text"
                    :value="feat.description"
                    @input="updateFeature(i, 'description', ($event.target as HTMLInputElement).value)"
                    placeholder="Keterangan singkat..."
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  />
                </div>
              </div>
            </div>

            <!-- Accessories List -->
            <div class="border-t border-slate-200/80 dark:border-slate-800 pt-5">
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                  Aksesoris Kompatibel
                </label>
                <button
                  type="button"
                  @click="addAccessory"
                  class="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg"
                >
                  <Plus class="w-3.5 h-3.5" /> Tambah Aksesori
                </button>
              </div>

              <div class="space-y-3">
                <div
                  v-for="(acc, i) in accessories"
                  :key="i"
                  class="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2.5"
                >
                  <div class="flex justify-between items-center">
                    <span class="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Aksesori {{ i + 1 }}</span>
                    <button
                      type="button"
                      aria-label="Hapus aksesori"
                      @click="removeAccessory(i)"
                      class="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      :value="acc.name"
                      @input="updateAccessory(i, 'name', ($event.target as HTMLInputElement).value)"
                      placeholder="Nama Komponen (e.g. Hollow Plafon Kencana)"
                      class="border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
                    />
                    <input
                      type="text"
                      :value="acc.image"
                      @input="updateAccessory(i, 'image', ($event.target as HTMLInputElement).value)"
                      placeholder="URL Gambar Komponen"
                      class="border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>
                  <textarea
                    :value="acc.description"
                    @input="updateAccessory(i, 'description', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Deskripsi spesifikasi aksesoris penunjang..."
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- ═════════ TAB 5: VIDEO & PASANG ═════════ -->
          <div v-show="activeTab === 'video'" class="space-y-5">
            <!-- YouTube Video URL & Live Player Preview -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                URL Video Tutorial YouTube
              </label>
              <input
                type="text"
                :value="getFields().video_url"
                @input="updateSubField('video_url', ($event.target as HTMLInputElement).value)"
                class="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs font-mono text-slate-800 focus:border-blue-500 outline-none bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
                placeholder="https://www.youtube.com/watch?v=0h5G2cW3Npk"
              />

              <!-- Live Video Player Preview -->
              <div v-if="youtubeEmbedUrl" class="mt-3 rounded-lg overflow-hidden border border-slate-200 aspect-video max-w-lg shadow-sm dark:border-slate-700/80">
                <iframe
                  :src="youtubeEmbedUrl"
                  title="Preview Video Tutorial YouTube"
                  class="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                ></iframe>
              </div>
            </div>

            <!-- Installation Steps -->
            <div class="border-t border-slate-200/80 dark:border-slate-800 pt-5">
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                  Langkah Pemasangan
                </label>
                <button
                  type="button"
                  @click="addStep"
                  class="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg"
                >
                  <Plus class="w-3.5 h-3.5" /> Tambah Langkah
                </button>
              </div>

              <div class="space-y-2">
                <div v-for="(st, i) in steps" :key="i" class="flex gap-2 items-center">
                  <span class="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center shrink-0">
                    {{ i + 1 }}
                  </span>
                  <input
                    type="text"
                    :value="st"
                    @input="updateStep(i, ($event.target as HTMLInputElement).value)"
                    placeholder="Tuliskan petunjuk langkah pemasangan..."
                    class="flex-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    aria-label="Hapus langkah pemasangan"
                    @click="removeStep(i)"
                    class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- ═════════ TAB 6: KONTAK & SEO ═════════ -->
          <div v-show="activeTab === 'seo'" class="space-y-5">
            <!-- WhatsApp CTA -->
            <div class="p-4 bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 rounded-lg space-y-3">
              <h4 class="text-xs font-semibold text-emerald-900 dark:text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>WhatsApp Konsultasi</span>
              </h4>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1 dark:text-slate-300">Nomor WhatsApp</label>
                  <input
                    type="text"
                    :value="form.whatsapp_number"
                    @input="updateField('whatsapp_number', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-emerald-500 outline-none"
                    placeholder="6281234567890"
                  />
                </div>

                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1 dark:text-slate-300">Pesan WhatsApp</label>
                  <input
                    type="text"
                    :value="form.whatsapp_message"
                    @input="updateField('whatsapp_message', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-emerald-500 outline-none"
                    placeholder="Halo Kencana, saya ingin konsultasi..."
                  />
                </div>
              </div>
            </div>

            <!-- Download PDF Documents -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  URL Brosur Produk (PDF)
                </label>
                <input
                  type="text"
                  :value="form.brochure_pdf"
                  @input="updateField('brochure_pdf', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none"
                  placeholder="/storage/products/brosur-ceiling-3d.pdf"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  URL Gambar Teknis Spesifikasi
                </label>
                <input
                  type="text"
                  :value="getFields().technical_image"
                  @input="updateSubField('technical_image', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none"
                  placeholder="/assets/img/spekceiling.png"
                />
              </div>
            </div>

            <!-- SEO Meta Title & Description -->
            <div class="space-y-3 border-t border-slate-200/80 dark:border-slate-800 pt-4">
              <h4 class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Google SEO
              </h4>

              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">SEO Title Tag</label>
                <input
                  type="text"
                  :value="form.seo_title"
                  @input="updateField('seo_title', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-blue-500 outline-none"
                  placeholder="Ceiling 3D Kencana - Plafon Baja Ringan Dekoratif Modern"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">SEO Meta Description</label>
                <textarea
                  :value="form.meta_description"
                  @input="updateField('meta_description', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  class="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 leading-relaxed focus:border-blue-500 outline-none"
                  placeholder="Deskripsi yang muncul di hasil pencarian Google..."
                />
              </div>
            </div>
          </div>

        </div>

        <!-- ═══ MODAL FOOTER GUIDED WORKFLOW BUTTONS ═══ -->
        <div class="px-6 py-4 border-t border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 flex items-center justify-between shrink-0">
          <!-- Cancel Button -->
          <button
            type="button"
            @click="emit('close')"
            class="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors cursor-pointer"
          >
            Batal
          </button>

          <!-- Step Progression & Save Button -->
          <div class="flex items-center space-x-2">
            <!-- Previous Step -->
            <button
              v-if="prevTab"
              type="button"
              @click="goToPrev"
              class="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 rounded-lg transition-all cursor-pointer flex items-center gap-1"
            >
              <ChevronLeft class="w-3.5 h-3.5" />
              <span>{{ prevTab.title }}</span>
            </button>

            <!-- Next Step -->
            <button
              v-if="nextTab"
              type="button"
              @click="goToNext"
              class="px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg transition-all cursor-pointer flex items-center gap-1"
            >
              <span>Lanjut: {{ nextTab.title }}</span>
              <ChevronRight class="w-3.5 h-3.5" />
            </button>

            <!-- Submit / Save Button -->
            <button
              type="button"
              @click="emit('save')"
              :disabled="isSaving || !form.name?.trim() || !form.product_category_id"
              class="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md shadow-blue-500/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <Check class="w-4 h-4" />
              <span>{{ isSaving ? 'Menyimpan...' : (isEdit ? 'Simpan' : 'Terbitkan') }}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  </Teleport>
</template>
