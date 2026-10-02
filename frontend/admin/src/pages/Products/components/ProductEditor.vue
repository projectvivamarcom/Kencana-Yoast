<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  ArrowLeft, Save, Loader2, Check, ExternalLink,
  Package, Image as ImageIcon, Sliders, Video,
  FileText, CheckCircle2, Plus, Trash2, Lock, Unlock,
  Sparkles, Layers, ShieldCheck, Grid, FolderOpen,
  Eye, HelpCircle, MessageCircle, FileDown, Ruler
} from 'lucide-vue-next'
import type { Product, ProductCategory, ProductForm, TemplateType } from '../types/product.types'
import { TEMPLATE_OPTIONS } from '../types/product.types'
import MediaModal from '@/pages/Posts/components/MediaModal.vue'
import type { MediaItem } from '@/pages/Media/types/media.types'

const props = defineProps<{
  product: Product | null
  form: ProductForm
  categories: ProductCategory[]
  isSaving: boolean
}>()

const emit = defineEmits<{
  (e: 'update:form', val: ProductForm): void
  (e: 'save'): void
  (e: 'back'): void
}>()

const isEdit = computed(() => !!props.product)
const isSlugLocked = ref(true)

// Active Tab in Editor
type EditorTab = 'basic' | 'hero' | 'specs' | 'features' | 'variants' | 'accessories' | 'installation' | 'contact_seo'
const activeTab = ref<EditorTab>('basic')

// Media Modal Management
const showMediaModal = ref(false)
const mediaTargetField = ref<string>('')
const mediaTargetIndex = ref<number | null>(null)
const mediaTargetProperty = ref<string>('')

function openMedia(targetField: string, index: number | null = null, prop: string = '') {
  mediaTargetField.value = targetField
  mediaTargetIndex.value = index
  mediaTargetProperty.value = prop
  showMediaModal.value = true
}

function handleMediaInsert(data: { item: MediaItem }) {
  const url = data.item.url
  if (mediaTargetField.value === 'hero_image') {
    updateField('hero_image', url)
  } else if (mediaTargetField.value === 'thumbnail') {
    updateField('thumbnail', url)
  } else if (mediaTargetField.value === 'brochure_pdf') {
    updateField('brochure_pdf', url)
  } else if (mediaTargetField.value === 'showcase_image1') {
    updateSubField('showcase_image1', url)
  } else if (mediaTargetField.value === 'showcase_image2') {
    updateSubField('showcase_image2', url)
  } else if (mediaTargetField.value === 'banner_bg') {
    updateSubField('banner_bg', url)
  } else if (mediaTargetField.value === 'technical_image') {
    updateSubField('technical_image', url)
  } else if (mediaTargetField.value === 'accessories' && mediaTargetIndex.value !== null) {
    updateAccessory(mediaTargetIndex.value, 'image', url)
  } else if (mediaTargetField.value === 'variants' && mediaTargetIndex.value !== null) {
    updateVariant(mediaTargetIndex.value, 'image', url)
  }
  showMediaModal.value = false
}

function updateField<K extends keyof ProductForm>(key: K, val: ProductForm[K]) {
  emit('update:form', { ...props.form, [key]: val })
}

// Helpers for nested JSON fields
function getFields(): Record<string, any> {
  return props.form.fields || {}
}

function updateSubField(key: string, val: any) {
  const fields = { ...getFields(), [key]: val }
  updateField('fields', fields)
}

// Selected category
const selectedCategory = computed(() =>
  props.categories.find(c => c.id === props.form.product_category_id) ?? null
)

// Active template type (from category or custom override)
const activeTemplate = computed<TemplateType>({
  get: () => {
    return getFields().template_type || selectedCategory.value?.template_type || 'roofing-visual'
  },
  set: (val: TemplateType) => {
    updateSubField('template_type', val)
  }
})

// Auto-generate slug from name if locked
watch(() => props.form.name, (name) => {
  if (isSlugLocked.value && (!isEdit.value || !props.form.slug)) {
    const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
    updateField('slug', slug)
  }
})

// When category changes, auto-set template if not set
watch(() => props.form.product_category_id, (catId) => {
  const cat = props.categories.find(c => c.id === catId)
  if (cat && !getFields().template_type) {
    updateSubField('template_type', cat.template_type)
  }
})

// ─── DYNAMIC ARRAYS MANAGEMENT ───

// 1. 4-Metrics Bar
const metrics = computed(() => getFields().metrics || [])
function addMetric() {
  const list = [...metrics.value, { label: '', value: '' }]
  updateSubField('metrics', list)
}
function updateMetric(idx: number, prop: 'label' | 'value', val: string) {
  const list = metrics.value.map((m: any, i: number) => i === idx ? { ...m, [prop]: val } : m)
  updateSubField('metrics', list)
}
function removeMetric(idx: number) {
  updateSubField('metrics', metrics.value.filter((_: any, i: number) => i !== idx))
}

// 2. Specifications Table
const specs = computed(() => getFields().specs || [])
function addSpec() {
  const list = [...specs.value, { label: '', value: '' }]
  updateSubField('specs', list)
}
function updateSpec(idx: number, prop: 'label' | 'value', val: string) {
  const list = specs.value.map((s: any, i: number) => i === idx ? { ...s, [prop]: val } : s)
  updateSubField('specs', list)
}
function removeSpec(idx: number) {
  updateSubField('specs', specs.value.filter((_: any, i: number) => i !== idx))
}

// 3. Color Swatches
const colors = computed(() => getFields().colors || getFields().swatches || [])
function addColor() {
  const list = [...colors.value, { name: 'Warna Baru', hex: '#E31E24', code: 'WB-01' }]
  updateSubField('colors', list)
}
function updateColor(idx: number, prop: string, val: string) {
  const list = colors.value.map((c: any, i: number) => i === idx ? { ...c, [prop]: val } : c)
  updateSubField('colors', list)
}
function removeColor(idx: number) {
  updateSubField('colors', colors.value.filter((_: any, i: number) => i !== idx))
}

// 4. Features / Keunggulan
const features = computed(() => getFields().features || [])
const POPULAR_ICONS = [
  'ShieldCheck', 'Layers', 'EyeOff', 'Droplets', 'Truck', 'Wind', 'Coins', 'Award', 'CheckCircle2', 'Sparkles', 'Clock', 'Wrench'
]
function addFeature() {
  const list = [...features.value, { id: `f-${Date.now()}`, icon: 'ShieldCheck', title: '', description: '' }]
  updateSubField('features', list)
}
function updateFeature(idx: number, prop: string, val: string) {
  const list = features.value.map((f: any, i: number) => i === idx ? { ...f, [prop]: val } : f)
  updateSubField('features', list)
}
function removeFeature(idx: number) {
  updateSubField('features', features.value.filter((_: any, i: number) => i !== idx))
}

// 5. Variants / Pilihan Profil (e.g. Ecoclip 690 & Ecoclip 1000)
const variants = computed(() => getFields().variants || [])
function addVariant() {
  const list = [...variants.value, { name: '', code: '', lebar_efektif: '', tinggi_gelombang: '', aplikasi: '', image: '' }]
  updateSubField('variants', list)
}
function updateVariant(idx: number, prop: string, val: string) {
  const list = variants.value.map((v: any, i: number) => i === idx ? { ...v, [prop]: val } : v)
  updateSubField('variants', list)
}
function removeVariant(idx: number) {
  updateSubField('variants', variants.value.filter((_: any, i: number) => i !== idx))
}

// 6. Accessories / Produk Pendukung
const accessories = computed(() => getFields().accessories || [])
function addAccessory() {
  const list = [...accessories.value, { name: '', subtitle: '', badge: '', description: '', image: '' }]
  updateSubField('accessories', list)
}
function updateAccessory(idx: number, prop: string, val: string) {
  const list = accessories.value.map((a: any, i: number) => i === idx ? { ...a, [prop]: val } : a)
  updateSubField('accessories', list)
}
function removeAccessory(idx: number) {
  updateSubField('accessories', accessories.value.filter((_: any, i: number) => i !== idx))
}

// 7. Installation Steps
const steps = computed(() => getFields().installation_steps || [])
function addStep() {
  const list = [...steps.value, '']
  updateSubField('installation_steps', list)
}
function updateStep(idx: number, val: string) {
  const list = steps.value.map((s: string, i: number) => i === idx ? val : s)
  updateSubField('installation_steps', list)
}
function removeStep(idx: number) {
  updateSubField('installation_steps', steps.value.filter((_: any, i: number) => i !== idx))
}

// YouTube embed helper
const youtubeEmbedUrl = computed(() => {
  const url = getFields().video_url || ''
  if (!url) return ''
  if (url.includes('youtube-nocookie.com/embed/') || url.includes('youtube.com/embed/')) return url
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([a-zA-Z0-9_-]{11})/)
  if (match && match[1]) return `https://www.youtube-nocookie.com/embed/${match[1]}`
  return ''
})

// Public preview URL
const publicPreviewUrl = computed(() => {
  if (props.form.slug) return `/produk/${props.form.slug}`
  return '/produk'
})

// Pre-fill Ecoclip Template Defaults helper
function applyEcoclipPreset() {
  const confirmApply = window.confirm('Terapkan template standar Atap Ecoclip pada produk ini?')
  if (!confirmApply) return

  updateField('tagline', 'Atap Seam Lock Boltless Tanpa Lubang Sekrup Bebas Bocor Seumur Hidup')
  updateField('description', 'Inovasi atap sistem klem tersembunyi (concealed fixing) tanpa menembus lembaran atap dengan sekrup sehingga bebas risiko kebocoran 100%.')
  updateField('hero_image', '/assets/roofing-walling/atap/prod-ecoclip.png')
  updateField('thumbnail', '/assets/roofing-walling/atap/prod-ecoclip.png')

  updateSubField('template_type', 'roofing-visual')
  updateSubField('badge', 'ATAP SEAMLESS TANPA SAMBUNGAN')
  updateSubField('heading', 'Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar')
  updateSubField('sni_standard', 'SNI BjLAS 4096:2007')
  updateSubField('video_url', 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok')

  updateSubField('metrics', [
    { label: 'Lebar Efektif', value: '690 mm & 1000 mm' },
    { label: 'Tinggi Gelombang', value: '37 mm' },
    { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan (ROS > 14m)' }
  ])

  updateSubField('specs', [
    { label: 'Nama Produk', value: props.form.name || 'Ecoclip (690 & 1000)' },
    { label: 'Lebar Efektif Ecoclip 1000', value: '1000 mm' },
    { label: 'Lebar Efektif Ecoclip 690', value: '690 mm' },
    { label: 'Tinggi Gelombang', value: '37 mm' },
    { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
    { label: 'Tipe Kunci', value: 'Boltless / Concealed Fixing' },
    { label: 'Standar Mutu', value: 'Baja Lapis Zinium SNI 4096:2007' }
  ])

  updateSubField('colors', [
    { name: 'Biru Bromo', hex: '#1A365D', code: 'BB-01' },
    { name: 'Merah Carita', hex: '#9B2C2C', code: 'MC-02' },
    { name: 'Hijau Borneo', hex: '#22543D', code: 'HB-03' },
    { name: 'Coklat Toraja', hex: '#744210', code: 'CT-04' },
    { name: 'Abu-abu Kelabu', hex: '#4A5568', code: 'AK-05' },
    { name: 'Natural Zinium', hex: '#CBD5E0', code: 'NZ-06' }
  ])

  updateSubField('features', [
    { id: 'f1', icon: 'ShieldCheck', title: 'Tidak Mengalami Pelubangan (Boltless)', description: 'Lembaran atap tidak mengalami pelubangan baut luar sehingga 100% bebas bocor.' },
    { id: 'f2', icon: 'Layers', title: 'Profil Pengunci Interlocking', description: 'Terdapat profil pengunci pada bibir overlapping yang mengait rapat secara presisi.' },
    { id: 'f3', icon: 'EyeOff', title: 'Pengikat Tersembunyi', description: 'Sistem pengikat yang tersembunyi di bawah profil aman dari paparan cuaca.' },
    { id: 'f4', icon: 'Droplets', title: 'Tahan Bocor & Air Menggenang', description: 'Ketahanan tinggi terhadap hujan deras dan tempias angin badai tropis.' },
    { id: 'f5', icon: 'Truck', title: 'Fasilitas Roll On Site (ROS)', description: 'Panjang >14 M dapat diproduksi langsung di area proyek tanpa sambungan memanjang.' },
    { id: 'f6', icon: 'Wind', title: 'Menahan Beban Angin Kuat', description: 'Sistem fixing strap menahan lembaran secara menyeluruh, teruji aman terhadap angin badai.' },
    { id: 'f7', icon: 'Coins', title: 'Mengurangi Biaya Perawatan', description: 'Bebas dari risiko sekrup luar yang berkarat, hemat biaya perbaikan jangka panjang.' }
  ])

  updateSubField('variants', [
    { name: 'Ecoclip 690', code: 'ECOCLIP-690', lebar_efektif: '690 mm', tinggi_gelombang: '37 mm', aplikasi: 'Atap bentang lebar, bangunan industri, pabrik, dan kanopi komersial.', image: '/assets/roofing-walling/atap/prod-ecoclip.png' },
    { name: 'Ecoclip 1000', code: 'ECOCLIP-1000', lebar_efektif: '1000 mm (1 Meter)', tinggi_gelombang: '37 mm', aplikasi: 'Gudang logistik dan pabrik manufaktur skala besar dengan efisiensi pasang tinggi.', image: '/assets/roofing-walling/atap/prod-ecoclip.png' }
  ])

  updateSubField('accessories', [
    { name: 'Fixing Strap Ecoclip', subtitle: 'Sistem Penjepitan Baja High Tensile', badge: 'Baja High Tensile', description: 'Sistem penjepitan dari bahan baja High Tensile untuk instalasi boltless tanpa sekrup luar.', image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png' },
    { name: 'Self Drilling Screw (SDS)', subtitle: 'Sekrup TEK Anti Karat Ruspert', badge: 'SDS Ruspert', description: 'Sekrup TEK anti karat lapisan Ruspert dengan cincin karet EPDM kedap air.', image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png' },
    { name: 'Baut Waferhead', subtitle: 'Baut Kepala Datar Flange Lebar', badge: 'Kepala Datar Lebar', description: 'Baut kepala datar lebar untuk pengikatan fixing strap langsung ke gording.', image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png' },
    { name: 'Nok C-Ridge & Flashing', subtitle: 'Bubungan & Flashing Tepi Zinium', badge: 'Zinium Steel Ridge', description: 'Penutup nok bubungan puncak dan penutup sudut tepi dinding yang presisi.', image: '/assets/roofing-walling/atap/Group-48096589.png' }
  ])

  updateSubField('installation_steps', [
    'Ukur dan tandai jarak penempatan klip fixing strap pada gording sesuai modul lembaran.',
    'Kencangkan fixing strap ke rangka gording menggunakan Baut Waferhead atau Drilling Screw SDS.',
    'Kaitkan rusuk pertama lembaran pada klip hingga terdengar bunyi klik interlocking rapat.',
    'Gunakan alat penekan (crimping tool) pada sambungan overlap untuk memastikan penguncian sempurna di sepanjang bentang atap.'
  ])
}
</script>

<template>
  <div class="space-y-6 pb-20">
    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 1. STICKY TOP APP HEADER BAR -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <div class="sticky top-8 z-20 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-sm p-4 flex flex-wrap items-center justify-between gap-4">
      <!-- Left: Back Button & Title -->
      <div class="flex items-center gap-3 min-w-0">
        <button
          type="button"
          @click="emit('back')"
          class="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Kembali ke Daftar Produk</span>
        </button>

        <div class="h-6 w-px bg-slate-200 hidden sm:block"></div>

        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h1 class="text-base sm:text-lg font-black text-slate-900 truncate">
              {{ isEdit ? `Edit: ${form.name || 'Produk'}` : 'Tambah Produk Baru' }}
            </h1>
            <span
              class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0"
              :class="form.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'"
            >
              {{ form.status === 'active' ? 'Published' : form.status }}
            </span>
          </div>
          <span v-if="form.slug" class="text-xs text-slate-400 font-mono truncate block">
            URL: /produk/{{ form.slug }}
          </span>
        </div>
      </div>

      <!-- Right: Action Buttons -->
      <div class="flex items-center gap-2 shrink-0">
        <!-- Preset Button (Ecoclip Template) -->
        <button
          type="button"
          @click="applyEcoclipPreset"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
          title="Isi otomatis dengan struktur template atap Ecoclip"
        >
          <Sparkles class="w-3.5 h-3.5" />
          <span>Preset Ecoclip</span>
        </button>

        <!-- Preview on Frontend -->
        <a
          v-if="isEdit && form.slug"
          :href="publicPreviewUrl"
          target="_blank"
          class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-colors"
        >
          <ExternalLink class="w-3.5 h-3.5" />
          <span class="hidden md:inline">Preview di Website</span>
        </a>

        <!-- Save Button -->
        <button
          type="button"
          @click="emit('save')"
          :disabled="isSaving"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-md hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer"
        >
          <Loader2 v-if="isSaving" class="w-4 h-4 animate-spin" />
          <Save v-else class="w-4 h-4" />
          <span>{{ isEdit ? 'Simpan Perubahan' : 'Tambah Produk' }}</span>
        </button>
      </div>
    </div>

    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 2. TEMPLATE SELECTION BAR (PENDEKATAN A) -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h2 class="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Layers class="w-4 h-4 text-red-600" />
            <span>Pilihan Template Halaman Sesuai Kategori</span>
          </h2>
          <p class="text-xs text-slate-500 mt-0.5">
            Pilih template tampilan agar formulir isian di bawah otomatis menyesuaikan jenis produk yang sedang Anda kelola.
          </p>
        </div>
        <span class="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-lg border border-red-100 hidden sm:inline-block">
          Template Aktif: {{ activeTemplate }}
        </span>
      </div>

      <!-- Segmented Template Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
        <!-- 1. Roofing & Atap (Ecoclip) -->
        <button
          type="button"
          @click="activeTemplate = 'roofing-visual'"
          :class="[
            'p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between',
            activeTemplate === 'roofing-visual'
              ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
          ]"
        >
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-base">🛡️</span>
            <CheckCircle2 v-if="activeTemplate === 'roofing-visual'" class="w-4 h-4 text-red-600" />
          </div>
          <h3 class="text-xs font-bold text-slate-900">Atap & Spandek</h3>
          <p class="text-[10px] text-slate-500 leading-tight mt-0.5">Format Boltless, Spek, Varian 690/1000 & Aksesoris</p>
        </button>

        <!-- 2. Rangka Baja (Struktural) -->
        <button
          type="button"
          @click="activeTemplate = 'structural-spec'"
          :class="[
            'p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between',
            activeTemplate === 'structural-spec'
              ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
          ]"
        >
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-base">🏗️</span>
            <CheckCircle2 v-if="activeTemplate === 'structural-spec'" class="w-4 h-4 text-red-600" />
          </div>
          <h3 class="text-xs font-bold text-slate-900">Rangka Baja Ringan</h3>
          <p class="text-[10px] text-slate-500 leading-tight mt-0.5">Format Profil C, Reng, SNI 8399 & G550</p>
        </button>

        <!-- 3. Plafon & Partisi -->
        <button
          type="button"
          @click="activeTemplate = 'insulation-tech'"
          :class="[
            'p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between',
            activeTemplate === 'insulation-tech'
              ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
          ]"
        >
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-base">📐</span>
            <CheckCircle2 v-if="activeTemplate === 'insulation-tech'" class="w-4 h-4 text-red-600" />
          </div>
          <h3 class="text-xs font-bold text-slate-900">Plafon & Partisi</h3>
          <p class="text-[10px] text-slate-500 leading-tight mt-0.5">Format Stud, Runner, Hollow & Furing</p>
        </button>

        <!-- 4. Pintu & Dekoratif -->
        <button
          type="button"
          @click="activeTemplate = 'decorative-door'"
          :class="[
            'p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between',
            activeTemplate === 'decorative-door'
              ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
          ]"
        >
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-base">🚪</span>
            <CheckCircle2 v-if="activeTemplate === 'decorative-door'" class="w-4 h-4 text-red-600" />
          </div>
          <h3 class="text-xs font-bold text-slate-900">Pintu & Dekoratif</h3>
          <p class="text-[10px] text-slate-500 leading-tight mt-0.5">Format Motif, Finishing & Arah Swing</p>
        </button>

        <!-- 5. Format Umum -->
        <button
          type="button"
          @click="activeTemplate = 'general-page'"
          :class="[
            'p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between',
            activeTemplate === 'general-page'
              ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
          ]"
        >
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-base">📄</span>
            <CheckCircle2 v-if="activeTemplate === 'general-page'" class="w-4 h-4 text-red-600" />
          </div>
          <h3 class="text-xs font-bold text-slate-900">Format Umum</h3>
          <p class="text-[10px] text-slate-500 leading-tight mt-0.5">Format standar dengan bagian bebas</p>
        </button>
      </div>
    </div>

    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 3. NAVIGATION SECTION TABS -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <div class="flex items-center overflow-x-auto gap-2 border-b border-slate-200 pb-2 scrollbar-none">
      <button
        type="button"
        @click="activeTab = 'basic'"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5',
          activeTab === 'basic' ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        <Package class="w-3.5 h-3.5" />
        <span>1. Identitas & Status</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'hero'"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5',
          activeTab === 'hero' ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        <ImageIcon class="w-3.5 h-3.5" />
        <span>2. Hero Banner & Mockup</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'specs'"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5',
          activeTab === 'specs' ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        <Sliders class="w-3.5 h-3.5" />
        <span>3. Spesifikasi Teknis & Warna</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'features'"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5',
          activeTab === 'features' ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        <ShieldCheck class="w-3.5 h-3.5" />
        <span>4. Fitur & Keunggulan</span>
      </button>

      <!-- Only show variants if template is roofing or door -->
      <button
        v-if="activeTemplate === 'roofing-visual' || activeTemplate === 'decorative-door'"
        type="button"
        @click="activeTab = 'variants'"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5',
          activeTab === 'variants' ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        <Grid class="w-3.5 h-3.5" />
        <span>5. Varian Profil / Tipe</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'accessories'"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5',
          activeTab === 'accessories' ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        <Layers class="w-3.5 h-3.5" />
        <span>6. Produk Pendukung & Aksesoris</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'installation'"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5',
          activeTab === 'installation' ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        <Video class="w-3.5 h-3.5" />
        <span>7. Video & Cara Pasang</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'contact_seo'"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5',
          activeTab === 'contact_seo' ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        <FileText class="w-3.5 h-3.5" />
        <span>8. Kontak, Brosur & SEO</span>
      </button>
    </div>

    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 4. TAB CONTENTS -->
    <!-- ───────────────────────────────────────────────────────────── -->

    <!-- TAB 1: IDENTITAS & STATUS -->
    <div v-show="activeTab === 'basic'" class="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
      <div class="border-b border-slate-100 pb-3">
        <h3 class="text-sm font-extrabold text-slate-900">Identitas Utama & Kategori Produk</h3>
        <p class="text-xs text-slate-500">Tentukan nama, URL slug, pengelompokan kategori, dan status publikasi.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- Nama Produk -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-800">
            Nama Produk <span class="text-rose-500">*</span>
          </label>
          <input
            :value="form.name"
            @input="updateField('name', ($event.target as HTMLInputElement).value)"
            type="text"
            placeholder="Contoh: Ecoclip (690 & 1000)"
            class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-medium"
          />
        </div>

        <!-- Slug URL with Lock Toggle -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="block text-xs font-bold text-slate-800">
              Slug URL Halaman <span class="text-rose-500">*</span>
            </label>
            <button
              type="button"
              @click="isSlugLocked = !isSlugLocked"
              class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <Lock v-if="isSlugLocked" class="w-3 h-3 text-emerald-600" />
              <Unlock v-else class="w-3 h-3 text-amber-600" />
              <span>{{ isSlugLocked ? 'Terkunci Otomatis' : 'Edit Manual' }}</span>
            </button>
          </div>
          <div class="flex items-center rounded-xl border border-slate-300 overflow-hidden bg-slate-50">
            <span class="px-3 text-xs text-slate-400 font-mono select-none">/produk/</span>
            <input
              :value="form.slug"
              :readonly="isSlugLocked"
              @input="updateField('slug', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="ecoclip"
              class="flex-1 px-3 py-2.5 text-xs bg-white border-l border-slate-300 outline-hidden font-mono text-slate-800 disabled:bg-slate-50"
            />
          </div>
        </div>

        <!-- Kategori Produk -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-800">
            Kategori Industri <span class="text-rose-500">*</span>
          </label>
          <select
            :value="form.product_category_id"
            @change="updateField('product_category_id', Number(($event.target as HTMLSelectElement).value))"
            class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden bg-white"
          >
            <option :value="null" disabled>Pilih Kategori Produk...</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }} (Template: {{ cat.template_type }})
            </option>
          </select>
        </div>

        <!-- Status Produk -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-800">Status Publikasi</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              type="button"
              @click="updateField('status', 'active')"
              :class="[
                'py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-center',
                form.status === 'active'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              ]"
            >
              Published
            </button>
            <button
              type="button"
              @click="updateField('status', 'coming_soon')"
              :class="[
                'py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-center',
                form.status === 'coming_soon'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              ]"
            >
              Coming Soon
            </button>
            <button
              type="button"
              @click="updateField('status', 'discontinued')"
              :class="[
                'py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-center',
                form.status === 'discontinued'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              ]"
            >
              Nonaktif
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: HERO BANNER & MOCKUP VISUAL -->
    <div v-show="activeTab === 'hero'" class="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
      <div class="border-b border-slate-100 pb-3">
        <h3 class="text-sm font-extrabold text-slate-900">Hero Banner & Visual Pengantar</h3>
        <p class="text-xs text-slate-500">Tampilan bagian atas halaman produk seperti pada referensi Ecoclip.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Hero Background Banner -->
        <div class="space-y-2">
          <label class="block text-xs font-bold text-slate-800">Foto Background Banner Hero</label>
          <div class="flex items-start gap-3">
            <div
              @click="openMedia('hero_image')"
              class="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 hover:border-red-500 bg-slate-50 flex items-center justify-center overflow-hidden cursor-pointer group shrink-0"
            >
              <img v-if="form.hero_image" :src="form.hero_image" alt="Hero" class="w-full h-full object-cover" />
              <div v-else class="text-center p-1 text-slate-400">
                <ImageIcon class="w-6 h-6 mx-auto mb-1" />
                <span class="text-[9px]">Pilih Foto</span>
              </div>
            </div>
            <div class="flex-1 space-y-1.5">
              <input
                :value="form.hero_image"
                @input="updateField('hero_image', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="/assets/img/produk/hero-banner.webp"
                class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 outline-hidden font-mono"
              />
              <button
                type="button"
                @click="openMedia('hero_image')"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                <FolderOpen class="w-3.5 h-3.5 text-slate-500" />
                <span>Pilih dari Pustaka Media</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Standing Sample Mockup -->
        <div class="space-y-2">
          <label class="block text-xs font-bold text-slate-800">Foto Sampel Produk Potongan (Mockup Berdiri)</label>
          <div class="flex items-start gap-3">
            <div
              @click="openMedia('thumbnail')"
              class="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 hover:border-red-500 bg-slate-50 flex items-center justify-center overflow-hidden cursor-pointer group shrink-0"
            >
              <img v-if="form.thumbnail" :src="form.thumbnail" alt="Mockup" class="w-full h-full object-contain p-1" />
              <div v-else class="text-center p-1 text-slate-400">
                <ImageIcon class="w-6 h-6 mx-auto mb-1" />
                <span class="text-[9px]">Pilih Foto</span>
              </div>
            </div>
            <div class="flex-1 space-y-1.5">
              <input
                :value="form.thumbnail"
                @input="updateField('thumbnail', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="/assets/roofing-walling/atap/prod-ecoclip.png"
                class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 outline-hidden font-mono"
              />
              <button
                type="button"
                @click="openMedia('thumbnail')"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                <FolderOpen class="w-3.5 h-3.5 text-slate-500" />
                <span>Pilih dari Pustaka Media</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-100">
        <!-- Badge Highlight -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-800">Badge Merah Highlight</label>
          <input
            :value="getFields().badge || ''"
            @input="updateSubField('badge', ($event.target as HTMLInputElement).value)"
            type="text"
            placeholder="Contoh: ATAP SEAMLESS TANPA SAMBUNGAN"
            class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:border-red-500 outline-hidden"
          />
        </div>

        <!-- Tagline -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-800">Tagline / Sub-judul Produk</label>
          <input
            :value="form.tagline"
            @input="updateField('tagline', ($event.target as HTMLInputElement).value)"
            type="text"
            placeholder="Atap Seam Lock Boltless Bebas Bocor Seumur Hidup"
            class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:border-red-500 outline-hidden"
          />
        </div>
      </div>

      <!-- Deskripsi Produk -->
      <div class="space-y-1.5">
        <label class="block text-xs font-bold text-slate-800">Paragraf Deskripsi Pengantar</label>
        <textarea
          :value="form.description"
          @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
          rows="4"
          placeholder="Tuliskan pengantar mengenai produk Kencana ini..."
          class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:border-red-500 outline-hidden leading-relaxed"
        ></textarea>
      </div>
    </div>

    <!-- TAB 3: SPESIFIKASI TEKNIS & WARNA -->
    <div v-show="activeTab === 'specs'" class="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
      <div class="border-b border-slate-100 pb-3 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">Spesifikasi Teknis & Pilihan Warna</h3>
          <p class="text-xs text-slate-500">4 metrik dimensi ringkas, tabel parameter teknis dinamis, dan palet warna Zinium.</p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="addMetric"
            class="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Tambah Metrik</span>
          </button>
          <button
            type="button"
            @click="addSpec"
            class="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Tambah Spek</span>
          </button>
        </div>
      </div>

      <!-- 4 Metrics Highlight Grid -->
      <div class="space-y-2">
        <label class="block text-xs font-bold text-slate-800">4 Metrik Dimensi Ringkas (Highlight Bar)</label>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div
            v-for="(m, mIdx) in metrics"
            :key="mIdx"
            class="p-3 bg-slate-50 rounded-xl border border-slate-200 relative group space-y-2"
          >
            <button
              type="button"
              @click="removeMetric(mIdx)"
              class="absolute top-2 right-2 text-slate-400 hover:text-rose-600 cursor-pointer"
              title="Hapus metrik"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
            <input
              :value="m.label"
              @input="updateMetric(mIdx, 'label', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Label (Lebar Efektif)"
              class="w-full px-2 py-1 text-xs rounded border border-slate-300 bg-white outline-hidden font-medium"
            />
            <input
              :value="m.value"
              @input="updateMetric(mIdx, 'value', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Nilai (690 mm & 1000 mm)"
              class="w-full px-2 py-1 text-xs rounded border border-slate-300 bg-white outline-hidden font-bold text-slate-900"
            />
          </div>
        </div>
      </div>

      <!-- Specifications Dynamic Table -->
      <div class="space-y-2 pt-3 border-t border-slate-100">
        <div class="flex items-center justify-between">
          <label class="block text-xs font-bold text-slate-800">Tabel Spesifikasi Teknis Dinamis ({{ specs.length }} Baris)</label>
        </div>
        <div class="space-y-2 max-h-96 overflow-y-auto pr-1">
          <div
            v-for="(s, sIdx) in specs"
            :key="sIdx"
            class="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-200"
          >
            <span class="w-6 text-center text-xs font-mono font-bold text-slate-400">#{{ sIdx + 1 }}</span>
            <input
              :value="s.label"
              @input="updateSpec(sIdx, 'label', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Nama Parameter (e.g. Tinggi Gelombang)"
              class="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden"
            />
            <input
              :value="s.value"
              @input="updateSpec(sIdx, 'value', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Nilai Spek (e.g. 37 mm)"
              class="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden font-semibold"
            />
            <button
              type="button"
              @click="removeSpec(sIdx)"
              class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <!-- Color Swatches -->
      <div class="space-y-2 pt-3 border-t border-slate-100">
        <div class="flex items-center justify-between">
          <label class="block text-xs font-bold text-slate-800">Pilihan Variasi Warna Zinium ({{ colors.length }} Warna)</label>
          <button
            type="button"
            @click="addColor"
            class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <Plus class="w-3 h-3" />
            <span>Tambah Warna</span>
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <div
            v-for="(c, cIdx) in colors"
            :key="cIdx"
            class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2"
          >
            <input
              :value="c.hex"
              @input="updateColor(cIdx, 'hex', ($event.target as HTMLInputElement).value)"
              type="color"
              class="w-7 h-7 rounded border border-slate-300 p-0 cursor-pointer shrink-0"
            />
            <div class="flex-1 min-w-0">
              <input
                :value="c.name"
                @input="updateColor(cIdx, 'name', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="Nama Warna"
                class="w-full px-1.5 py-0.5 text-xs rounded border border-slate-300 bg-white outline-hidden font-medium"
              />
              <input
                :value="c.hex"
                @input="updateColor(cIdx, 'hex', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="#1A365D"
                class="w-full px-1.5 py-0.5 text-[10px] rounded border border-slate-300 bg-white outline-hidden font-mono mt-0.5"
              />
            </div>
            <button
              type="button"
              @click="removeColor(cIdx)"
              class="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 4: FITUR & KEUNGGULAN -->
    <div v-show="activeTab === 'features'" class="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
      <div class="border-b border-slate-100 pb-3 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">Fitur & Keunggulan Produk</h3>
          <p class="text-xs text-slate-500">Daftar kartu keunggulan kompetitif dengan ikon Lucide dinamis.</p>
        </div>
        <button
          type="button"
          @click="addFeature"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Fitur</span>
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="(f, fIdx) in features"
          :key="fIdx"
          class="p-4 bg-slate-50 rounded-2xl border border-slate-200 relative group space-y-3"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-black text-slate-800 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-[11px]">
                {{ fIdx + 1 }}
              </span>
              <span>Fitur Keunggulan</span>
            </span>
            <button
              type="button"
              @click="removeFeature(fIdx)"
              class="text-slate-400 hover:text-rose-600 cursor-pointer"
              title="Hapus fitur ini"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <div class="grid grid-cols-3 gap-2">
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Ikon</label>
              <select
                :value="f.icon || 'ShieldCheck'"
                @change="updateFeature(fIdx, 'icon', ($event.target as HTMLSelectElement).value)"
                class="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden"
              >
                <option v-for="ic in POPULAR_ICONS" :key="ic" :value="ic">{{ ic }}</option>
              </select>
            </div>
            <div class="col-span-2">
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Judul Keunggulan</label>
              <input
                :value="f.title"
                @input="updateFeature(fIdx, 'title', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="Tidak Mengalami Pelubangan"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden font-bold"
              />
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-700 mb-1">Keterangan / Deskripsi</label>
            <textarea
              :value="f.description"
              @input="updateFeature(fIdx, 'description', ($event.target as HTMLTextAreaElement).value)"
              rows="2"
              placeholder="Jelaskan manfaat keunggulan ini..."
              class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden leading-relaxed"
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 5: VARIAN PROFIL / TIPE -->
    <div v-show="activeTab === 'variants'" class="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
      <div class="border-b border-slate-100 pb-3 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">Pilihan Varian Profil / Tipe</h3>
          <p class="text-xs text-slate-500">Contoh: Ecoclip 690 & Ecoclip 1000 dengan spesifikasi lebar & rekomendasi aplikasi.</p>
        </div>
        <button
          type="button"
          @click="addVariant"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Varian</span>
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="(v, vIdx) in variants"
          :key="vIdx"
          class="p-4 bg-slate-50 rounded-2xl border border-slate-200 relative group space-y-3"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-black text-slate-800">Varian #{{ vIdx + 1 }}</span>
            <button
              type="button"
              @click="removeVariant(vIdx)"
              class="text-slate-400 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Nama Varian</label>
              <input
                :value="v.name"
                @input="updateVariant(vIdx, 'name', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="Ecoclip 690"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden font-bold"
              />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Kode Profil</label>
              <input
                :value="v.code"
                @input="updateVariant(vIdx, 'code', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="ECOCLIP-690"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden font-mono"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Lebar Efektif</label>
              <input
                :value="v.lebar_efektif"
                @input="updateVariant(vIdx, 'lebar_efektif', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="690 mm"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden"
              />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Tinggi Gelombang</label>
              <input
                :value="v.tinggi_gelombang"
                @input="updateVariant(vIdx, 'tinggi_gelombang', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="37 mm"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden"
              />
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-700 mb-1">Aplikasi Rekomendasi</label>
            <textarea
              :value="v.aplikasi"
              @input="updateVariant(vIdx, 'aplikasi', ($event.target as HTMLTextAreaElement).value)"
              rows="2"
              placeholder="Atap bentang lebar, bangunan industri, pabrik..."
              class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden leading-relaxed"
            ></textarea>
          </div>

          <div class="flex items-center gap-2">
            <input
              :value="v.image"
              @input="updateVariant(vIdx, 'image', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Foto varian profile (opsional)"
              class="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden font-mono"
            />
            <button
              type="button"
              @click="openMedia('variants', vIdx, 'image')"
              class="px-2.5 py-1.5 text-xs font-bold text-slate-700 bg-slate-200 rounded-lg cursor-pointer"
            >
              Foto
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 6: PRODUK PENDUKUNG & AKSESORIS -->
    <div v-show="activeTab === 'accessories'" class="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
      <div class="border-b border-slate-100 pb-3 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">Produk & Aksesoris Pendukung</h3>
          <p class="text-xs text-slate-500">Komponen resmi Kencana (Fixing strap, Sekrup SDS, Baut waferhead, Nok ridge).</p>
        </div>
        <button
          type="button"
          @click="addAccessory"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Aksesoris</span>
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="(a, aIdx) in accessories"
          :key="aIdx"
          class="p-4 bg-slate-50 rounded-2xl border border-slate-200 relative group space-y-3"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-black text-slate-800">Aksesoris #{{ aIdx + 1 }}</span>
            <button
              type="button"
              @click="removeAccessory(aIdx)"
              class="text-slate-400 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Nama Aksesoris</label>
              <input
                :value="a.name"
                @input="updateAccessory(aIdx, 'name', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="Fixing Strap Ecoclip"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden font-bold"
              />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Badge Kategori</label>
              <input
                :value="a.badge"
                @input="updateAccessory(aIdx, 'badge', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="Baja High Tensile"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden"
              />
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-700 mb-1">Sub-judul / Fungsi Singkat</label>
            <input
              :value="a.subtitle"
              @input="updateAccessory(aIdx, 'subtitle', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Sistem Penjepitan Baja High Tensile"
              class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden"
            />
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-700 mb-1">Deskripsi Singkat</label>
            <textarea
              :value="a.description"
              @input="updateAccessory(aIdx, 'description', ($event.target as HTMLTextAreaElement).value)"
              rows="2"
              placeholder="Deskripsi fungsi aksesoris..."
              class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden leading-relaxed"
            ></textarea>
          </div>

          <div class="flex items-center gap-2">
            <input
              :value="a.image"
              @input="updateAccessory(aIdx, 'image', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Foto aksesoris"
              class="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden font-mono"
            />
            <button
              type="button"
              @click="openMedia('accessories', aIdx, 'image')"
              class="px-2.5 py-1.5 text-xs font-bold text-slate-700 bg-slate-200 rounded-lg cursor-pointer"
            >
              Foto
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 7: VIDEO & CARA PASANG -->
    <div v-show="activeTab === 'installation'" class="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
      <div class="border-b border-slate-100 pb-3 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">Video Tutorial & Panduan Pemasangan</h3>
          <p class="text-xs text-slate-500">Tautan video YouTube dengan pemutar langsung serta langkah instalasi bertahap.</p>
        </div>
        <button
          type="button"
          @click="addStep"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Langkah</span>
        </button>
      </div>

      <!-- YouTube URL & Live Player -->
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
        <label class="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Video class="w-4 h-4 text-red-600" />
          <span>Tautan Video Tutorial Pemasangan YouTube</span>
        </label>
        <input
          :value="getFields().video_url || ''"
          @input="updateSubField('video_url', ($event.target as HTMLInputElement).value)"
          type="text"
          placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
          class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white outline-hidden font-mono"
        />

        <!-- Live Player Embed Preview -->
        <div v-if="youtubeEmbedUrl" class="rounded-xl overflow-hidden border border-slate-300 aspect-video max-w-xl bg-black">
          <iframe
            :src="youtubeEmbedUrl"
            title="Pratinjau Video Pemasangan"
            class="w-full h-full"
            frameborder="0"
            allowfullscreen
          ></iframe>
        </div>
      </div>

      <!-- Steps List -->
      <div class="space-y-3">
        <label class="block text-xs font-bold text-slate-800">Langkah-Langkah Pemasangan Lapangan ({{ steps.length }})</label>
        <div class="space-y-2.5">
          <div
            v-for="(st, sIdx) in steps"
            :key="sIdx"
            class="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200"
          >
            <span class="w-6 h-6 rounded-full bg-red-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              {{ sIdx + 1 }}
            </span>
            <textarea
              :value="st"
              @input="updateStep(sIdx, ($event.target as HTMLTextAreaElement).value)"
              rows="2"
              placeholder="Tuliskan instruksi langkah pemasangan..."
              class="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white outline-hidden leading-relaxed"
            ></textarea>
            <button
              type="button"
              @click="removeStep(sIdx)"
              class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer mt-1"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 8: KONTAK, BROSUR & SEO -->
    <div v-show="activeTab === 'contact_seo'" class="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
      <div class="border-b border-slate-100 pb-3">
        <h3 class="text-sm font-extrabold text-slate-900">Kontak WhatsApp, Brosur PDF & Yoast SEO</h3>
        <p class="text-xs text-slate-500">Nomor konsultasi proyek, link file PDF brosur resmi, dan optimasi mesin pencari.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- WhatsApp -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <MessageCircle class="w-4 h-4 text-emerald-600" />
            <span>Nomor WhatsApp Konsultasi (62...)</span>
          </label>
          <input
            :value="form.whatsapp_number"
            @input="updateField('whatsapp_number', ($event.target as HTMLInputElement).value)"
            type="text"
            placeholder="6281234567890"
            class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:border-red-500 outline-hidden font-mono"
          />
        </div>

        <!-- WhatsApp Default Message -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-800">Pesan Default Chat WhatsApp</label>
          <input
            :value="form.whatsapp_message"
            @input="updateField('whatsapp_message', ($event.target as HTMLInputElement).value)"
            type="text"
            placeholder="Halo Kencana, saya ingin konsultasi mengenai produk ini"
            class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:border-red-500 outline-hidden"
          />
        </div>

        <!-- Brosur PDF -->
        <div class="space-y-1.5 md:col-span-2">
          <label class="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <FileDown class="w-4 h-4 text-red-600" />
            <span>Tautan File Brosur Teknis (PDF)</span>
          </label>
          <div class="flex items-center gap-2">
            <input
              :value="form.brochure_pdf"
              @input="updateField('brochure_pdf', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="/assets/pdf/katalog-ecoclip.pdf atau URL file"
              class="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 outline-hidden font-mono"
            />
            <button
              type="button"
              @click="openMedia('brochure_pdf')"
              class="px-3.5 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              Upload PDF
            </button>
          </div>
        </div>
      </div>

      <!-- SEO Panel -->
      <div class="pt-4 border-t border-slate-100 space-y-4">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-700">Pengaturan Yoast SEO Google</h4>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1.5">
            <label class="block text-xs font-bold text-slate-800">SEO Meta Title</label>
            <input
              :value="form.seo_title"
              @input="updateField('seo_title', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Ecoclip (690 & 1000) - Kencana Ahlinya Baja Ringan"
              class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:border-red-500 outline-hidden"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-xs font-bold text-slate-800">Focus Keyword</label>
            <input
              :value="getFields().focus_keyword || ''"
              @input="updateSubField('focus_keyword', ($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="atap spandek boltless"
              class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:border-red-500 outline-hidden"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-800">SEO Meta Description</label>
          <textarea
            :value="form.meta_description"
            @input="updateField('meta_description', ($event.target as HTMLTextAreaElement).value)"
            rows="3"
            placeholder="Atap baja ringan boltless dengan sistem pengikatan tersembunyi bebas pelubangan sekrup dari Kencana..."
            class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:border-red-500 outline-hidden leading-relaxed"
          ></textarea>
        </div>
      </div>
    </div>

    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 5. STICKY BOTTOM SAVE ACTION BAR -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <div class="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200/90 py-3 px-6 flex items-center justify-between shadow-lg md:ml-48">
      <button
        type="button"
        @click="emit('back')"
        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Batal &amp; Kembali</span>
      </button>

      <div class="flex items-center gap-3">
        <span class="text-xs text-slate-500 hidden sm:inline">
          Template Aktif: <strong class="text-slate-800">{{ activeTemplate }}</strong>
        </span>
        <button
          type="button"
          @click="emit('save')"
          :disabled="isSaving"
          class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-md hover:shadow-xl transition-all disabled:opacity-50 cursor-pointer"
        >
          <Loader2 v-if="isSaving" class="w-4 h-4 animate-spin" />
          <Save v-else class="w-4 h-4" />
          <span>{{ isEdit ? 'Simpan Perubahan' : 'Tambah Produk' }}</span>
        </button>
      </div>
    </div>

    <!-- Media Library Modal Integration -->
    <MediaModal
      :show="showMediaModal"
      title="Pilih File dari Media Library"
      button-text="Gunakan File Ini"
      initial-action="featured"
      @close="showMediaModal = false"
      @insert="handleMediaInsert"
    />
  </div>
</template>
