<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  ArrowLeft, Save, Loader2, ExternalLink,
  Package, Image as ImageIcon, Sliders, Video,
  CheckCircle2, Plus, Trash2, Lock, Unlock,
  Sparkles, Layers, ShieldCheck, Grid,
  MessageCircle, FileDown, Monitor, Tablet,
  Smartphone, ChevronDown, ChevronRight,
  Droplets, Truck, Wind, Coins, Clock, Wrench, EyeOff,
  PhoneCall, Check, Info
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

// Device viewport switcher: 'desktop' | 'tablet' | 'mobile'
type DeviceMode = 'desktop' | 'tablet' | 'mobile'
const deviceMode = ref<DeviceMode>('desktop')

// Accordion sections in Sidebar
type SectionKey = 'basic' | 'hero' | 'intro' | 'specs' | 'features' | 'variants' | 'accessories' | 'video' | 'cta_seo'
const openSections = ref<Record<SectionKey, boolean>>({
  basic: true,
  hero: true,
  intro: false,
  specs: false,
  features: false,
  variants: false,
  accessories: false,
  video: false,
  cta_seo: false
})

function toggleSection(sec: SectionKey) {
  openSections.value[sec] = !openSections.value[sec]
}

function expandSection(sec: SectionKey) {
  openSections.value[sec] = true
}

// Media Modal Management
const showMediaModal = ref(false)
const mediaTargetField = ref<string>('')
const mediaTargetIndex = ref<number | null>(null)

function openMedia(targetField: string, index: number | null = null) {
  mediaTargetField.value = targetField
  mediaTargetIndex.value = index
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
  } else if (mediaTargetField.value === 'mockup_image') {
    updateSubField('mockup_image', url)
  } else if (mediaTargetField.value === 'showcase_image1') {
    updateSubField('showcase_image1', url)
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

// Active template type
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
  const list = [...metrics.value, { label: 'Spesifikasi', value: '-' }]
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
  const list = [...specs.value, { label: 'Parameter', value: '-' }]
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
  const list = [...colors.value, { name: 'Warna Baru', hex: '#E31E24', code: 'KMB-01' }]
  updateSubField('colors', list)
}
function updateColor(idx: number, prop: string, val: string) {
  const list = colors.value.map((c: any, i: number) => i === idx ? { ...c, [prop]: val } : c)
  updateSubField('colors', list)
}
function removeColor(idx: number) {
  updateSubField('colors', colors.value.filter((_: any, i: number) => i !== idx))
}

// Active selected swatch color in preview
const previewSelectedColor = ref<any>(null)
watch(colors, (newColors) => {
  if (!previewSelectedColor.value && newColors.length > 0) {
    previewSelectedColor.value = newColors[0]
  }
}, { immediate: true })

// 4. Features / Keunggulan
const features = computed(() => getFields().features || [])
const POPULAR_ICONS = [
  'ShieldCheck', 'Layers', 'EyeOff', 'Droplets', 'Truck', 'Wind', 'Coins', 'CheckCircle2', 'Clock', 'Wrench'
]
function addFeature() {
  const list = [...features.value, { id: `f-${Date.now()}`, icon: 'ShieldCheck', title: 'Keunggulan Produk', description: 'Deskripsi keunggulan produk...' }]
  updateSubField('features', list)
}
function updateFeature(idx: number, prop: string, val: string) {
  const list = features.value.map((f: any, i: number) => i === idx ? { ...f, [prop]: val } : f)
  updateSubField('features', list)
}
function removeFeature(idx: number) {
  updateSubField('features', features.value.filter((_: any, i: number) => i !== idx))
}

// 5. Variants / Profil
const variants = computed(() => getFields().variants || [])
function addVariant() {
  const list = [...variants.value, { name: 'Varian Profil Baru', code: '', lebar_efektif: '1000 mm', tinggi_gelombang: '37 mm', aplikasi: 'Aplikasi bangunan...', image: '' }]
  updateSubField('variants', list)
}
function updateVariant(idx: number, prop: string, val: string) {
  const list = variants.value.map((v: any, i: number) => i === idx ? { ...v, [prop]: val } : v)
  updateSubField('variants', list)
}
function removeVariant(idx: number) {
  updateSubField('variants', variants.value.filter((_: any, i: number) => i !== idx))
}

// 6. Accessories
const accessories = computed(() => getFields().accessories || [])
function addAccessory() {
  const list = [...accessories.value, { name: 'Aksesoris Baru', subtitle: 'Penunjang', badge: 'Original Kencana', description: 'Deskripsi aksesoris...', image: '' }]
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
  const list = [...steps.value, 'Instruksi langkah pemasangan...']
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

  updateField('name', props.form.name || 'Ecoclip (690 & 1000)')
  updateField('tagline', 'Atap Seam Lock Boltless Tanpa Lubang Sekrup Bebas Bocor Seumur Hidup')
  updateField('description', 'Inovasi atap sistem klem tersembunyi (concealed fixing) tanpa menembus lembaran atap dengan sekrup sehingga bebas risiko kebocoran 100%.')
  updateField('hero_image', '/assets/roofing-walling/atap/prod-ecoclip.png')
  updateField('thumbnail', '/assets/roofing-walling/atap/prod-ecoclip.png')
  updateField('whatsapp_number', '6281131158222')
  updateField('whatsapp_message', 'Halo Kencana, saya ingin konsultasi mengenai produk Atap Ecoclip')

  updateSubField('template_type', 'roofing-visual')
  updateSubField('badge', 'ATAP SEAMLESS TANPA SAMBUNGAN')
  updateSubField('sni_standard', 'SNI BjLAS 4096:2007')
  updateSubField('mockup_image', '/assets/roofing-walling/atap/prod-ecoclip.png')
  updateSubField('video_url', 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok')

  updateSubField('metrics', [
    { label: 'Lebar Efektif', value: '690 mm & 1000 mm' },
    { label: 'Tinggi Gelombang', value: '37 mm' },
    { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan (ROS > 14m)' }
  ])

  updateSubField('specs', [
    { label: 'Nama Produk', value: 'Ecoclip (690 & 1000)' },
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
  <div class="flex flex-col h-[calc(100vh-5rem)] -mx-4 -my-6 sm:-mx-6 bg-slate-900 text-slate-100 select-none overflow-hidden">
    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 1. ELEMENTOR-STYLE TOP NAVIGATION BAR -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <header class="h-14 px-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0 z-30">
      <!-- Left: Back Button & Product Name -->
      <div class="flex items-center gap-3 min-w-0">
        <button
          type="button"
          @click="emit('back')"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer shrink-0"
          title="Kembali ke tabel katalog produk"
        >
          <ArrowLeft class="w-4 h-4" />
          <span class="hidden sm:inline">Kembali</span>
        </button>

        <div class="h-5 w-px bg-slate-800 hidden sm:block"></div>

        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-red-500 uppercase tracking-wider hidden md:inline">Page Builder</span>
            <span class="text-slate-600 hidden md:inline">•</span>
            <h1 class="text-sm font-extrabold text-white truncate max-w-[200px] sm:max-w-xs">
              {{ form.name || 'Produk Baru Tanpa Nama' }}
            </h1>
            <span
              class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0"
              :class="form.status === 'active' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'"
            >
              {{ form.status === 'active' ? 'Aktif' : form.status }}
            </span>
          </div>
        </div>
      </div>

      <!-- Center: Responsive Device Viewport Switcher -->
      <div class="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-0.5">
        <button
          type="button"
          @click="deviceMode = 'desktop'"
          class="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
          :class="deviceMode === 'desktop' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'"
          title="Tampilan Desktop (PC)"
        >
          <Monitor class="w-3.5 h-3.5" />
          <span class="hidden md:inline">Desktop</span>
        </button>

        <button
          type="button"
          @click="deviceMode = 'tablet'"
          class="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
          :class="deviceMode === 'tablet' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'"
          title="Tampilan Tablet (768px)"
        >
          <Tablet class="w-3.5 h-3.5" />
          <span class="hidden md:inline">Tablet</span>
        </button>

        <button
          type="button"
          @click="deviceMode = 'mobile'"
          class="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
          :class="deviceMode === 'mobile' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'"
          title="Tampilan Mobile Smartphone (375px)"
        >
          <Smartphone class="w-3.5 h-3.5" />
          <span class="hidden md:inline">Mobile</span>
        </button>
      </div>

      <!-- Right: Action Buttons -->
      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          @click="applyEcoclipPreset"
          class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-300 bg-amber-950/60 border border-amber-800/80 hover:bg-amber-900/60 transition cursor-pointer"
          title="Muat data referensi lengkap Atap Ecoclip"
        >
          <Sparkles class="w-3.5 h-3.5" />
          <span>Preset Ecoclip</span>
        </button>

        <a
          v-if="form.slug"
          :href="publicPreviewUrl"
          target="_blank"
          class="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
          title="Lihat halaman di frontend website"
        >
          <ExternalLink class="w-3.5 h-3.5" />
          <span class="hidden xl:inline">Live URL</span>
        </a>

        <button
          type="button"
          @click="emit('save')"
          :disabled="isSaving"
          class="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-500 shadow-md shadow-red-600/30 transition disabled:opacity-50 cursor-pointer"
        >
          <Loader2 v-if="isSaving" class="w-3.5 h-3.5 animate-spin" />
          <Save v-else class="w-3.5 h-3.5" />
          <span>{{ isSaving ? 'Menyimpan...' : 'Simpan' }}</span>
        </button>
      </div>
    </header>

    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 2. SPLIT-SCREEN WORKSPACE: SIDEBAR CONTROLS + LIVE CANVAS -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <div class="flex-1 flex overflow-hidden">
      <!-- ─── LEFT: SIDEBAR CONTROLS (ELEMENTOR STYLE) ─── -->
      <aside class="w-[380px] sm:w-[420px] bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 overflow-hidden select-text">
        <!-- Sidebar Header: Template Kategori Selector -->
        <div class="p-3.5 bg-slate-950/80 border-b border-slate-800 space-y-2 shrink-0">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Template Kategori</span>
            <span class="text-[10px] text-slate-500">Live Customizer</span>
          </div>
          <select
            v-model="activeTemplate"
            class="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-slate-100 focus:border-red-500 outline-hidden cursor-pointer"
          >
            <option v-for="opt in TEMPLATE_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>

        <!-- Scrollable Accordion Section List -->
        <div class="flex-1 overflow-y-auto p-3.5 space-y-2.5 custom-scrollbar text-xs">
          <!-- SECTION 1: Identitas & Status -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('basic')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Package class="w-4 h-4 text-red-500" />
                <span>1. Identitas &amp; Status Produk</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.basic }" />
            </button>

            <div v-show="openSections.basic" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Nama Produk *</label>
                <input
                  :value="form.name"
                  @input="updateField('name', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Contoh: Ecoclip (690 & 1000)"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 focus:border-red-500 outline-hidden font-medium"
                />
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between">
                  <label class="block text-[11px] font-semibold text-slate-400">Slug URL *</label>
                  <button
                    type="button"
                    @click="isSlugLocked = !isSlugLocked"
                    class="text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                  >
                    <component :is="isSlugLocked ? Lock : Unlock" class="w-3 h-3" />
                    <span>{{ isSlugLocked ? 'Terkunci' : 'Ketik Manual' }}</span>
                  </button>
                </div>
                <input
                  :value="form.slug"
                  :disabled="isSlugLocked"
                  @input="updateField('slug', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="ecoclip-690-1000"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 font-mono disabled:opacity-50 outline-hidden"
                />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-400">Kategori</label>
                  <select
                    :value="form.product_category_id"
                    @change="updateField('product_category_id', Number(($event.target as HTMLSelectElement).value) || null)"
                    class="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden"
                  >
                    <option :value="null">Pilih Kategori...</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                  </select>
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-400">Status Tayang</label>
                  <select
                    :value="form.status"
                    @change="updateField('status', ($event.target as HTMLSelectElement).value as any)"
                    class="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden"
                  >
                    <option value="active">Aktif (Live)</option>
                    <option value="coming_soon">Coming Soon</option>
                    <option value="discontinued">Discontinued</option>
                  </select>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Badge Atas (Pita Highlight)</label>
                <input
                  :value="getFields().badge || ''"
                  @input="updateSubField('badge', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Contoh: ATAP SEAMLESS TANPA SAMBUNGAN"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Tagline / Subjudul Utama</label>
                <textarea
                  :value="form.tagline"
                  @input="updateField('tagline', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Contoh: Atap Seam Lock Boltless Tanpa Lubang Sekrup Bebas Bocor Seumur Hidup"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden leading-relaxed"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- SECTION 2: Hero & Banner Visual -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('hero')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <ImageIcon class="w-4 h-4 text-blue-400" />
                <span>2. Hero Banner &amp; Background</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.hero }" />
            </button>

            <div v-show="openSections.hero" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Hero Image / Banner Produk</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="form.hero_image"
                    @input="updateField('hero_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/roofing-walling/atap/prod-ecoclip.png"
                    class="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-[11px] font-mono outline-hidden"
                  />
                  <button
                    type="button"
                    @click="openMedia('hero_image')"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer shrink-0"
                  >
                    Pilih File
                  </button>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Standar SNI / Sertifikasi</label>
                <input
                  :value="getFields().sni_standard || ''"
                  @input="updateSubField('sni_standard', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="SNI BjLAS 4096:2007"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden"
                />
              </div>
            </div>
          </div>

          <!-- SECTION 3: Mockup & Perkenalan -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('intro')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Layers class="w-4 h-4 text-emerald-400" />
                <span>3. Mockup &amp; Penjelasan Visual</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.intro }" />
            </button>

            <div v-show="openSections.intro" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Foto Mockup Visual Produk</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="getFields().mockup_image || form.hero_image"
                    @input="updateSubField('mockup_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/roofing-walling/atap/prod-ecoclip.png"
                    class="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-[11px] font-mono outline-hidden"
                  />
                  <button
                    type="button"
                    @click="openMedia('mockup_image')"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer shrink-0"
                  >
                    Pilih File
                  </button>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Deskripsi Lengkap Produk</label>
                <textarea
                  :value="form.description"
                  @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
                  rows="4"
                  placeholder="Jelaskan profil produk, kelebihan, dan fungsi utamanya..."
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden leading-relaxed"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- SECTION 4: Spesifikasi & Pilihan Warna -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('specs')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Sliders class="w-4 h-4 text-purple-400" />
                <span>4. Spesifikasi &amp; Pilihan Warna</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.specs }" />
            </button>

            <div v-show="openSections.specs" class="p-3.5 border-t border-slate-800/80 space-y-4 bg-slate-900/60">
              <!-- 4-Metrics Bar -->
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-300">4 Kartu Metrik Utama</span>
                  <button
                    type="button"
                    @click="addMetric"
                    class="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(m, mIdx) in metrics"
                    :key="mIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-slate-950 rounded-lg border border-slate-800"
                  >
                    <input
                      :value="m.label"
                      @input="updateMetric(mIdx, 'label', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Label (cth: Tebal)"
                      class="w-1/2 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] outline-hidden"
                    />
                    <input
                      :value="m.value"
                      @input="updateMetric(mIdx, 'value', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nilai (cth: 0.40 mm)"
                      class="w-1/2 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] outline-hidden font-bold"
                    />
                    <button
                      type="button"
                      @click="removeMetric(mIdx)"
                      class="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Specs Table Rows -->
              <div class="space-y-2 pt-2 border-t border-slate-800">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-300">Tabel Spesifikasi Teknis</span>
                  <button
                    type="button"
                    @click="addSpec"
                    class="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah Baris
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(s, sIdx) in specs"
                    :key="sIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-slate-950 rounded-lg border border-slate-800"
                  >
                    <input
                      :value="s.label"
                      @input="updateSpec(sIdx, 'label', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Parameter"
                      class="w-1/2 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] outline-hidden"
                    />
                    <input
                      :value="s.value"
                      @input="updateSpec(sIdx, 'value', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nilai Spek"
                      class="w-1/2 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] outline-hidden font-medium"
                    />
                    <button
                      type="button"
                      @click="removeSpec(sIdx)"
                      class="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Color Swatches -->
              <div class="space-y-2 pt-2 border-t border-slate-800">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-300">Pilihan Warna Zinium</span>
                  <button
                    type="button"
                    @click="addColor"
                    class="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah Warna
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(c, cIdx) in colors"
                    :key="cIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-slate-950 rounded-lg border border-slate-800"
                  >
                    <input
                      :value="c.hex"
                      @input="updateColor(cIdx, 'hex', ($event.target as HTMLInputElement).value)"
                      type="color"
                      class="w-7 h-7 rounded border border-slate-700 bg-transparent cursor-pointer shrink-0"
                    />
                    <input
                      :value="c.name"
                      @input="updateColor(cIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Warna"
                      class="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] outline-hidden"
                    />
                    <input
                      :value="c.code || ''"
                      @input="updateColor(cIdx, 'code', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Kode"
                      class="w-16 px-1.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-mono outline-hidden"
                    />
                    <button
                      type="button"
                      @click="removeColor(cIdx)"
                      class="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 5: Fitur & Keunggulan -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('features')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <ShieldCheck class="w-4 h-4 text-amber-400" />
                <span>5. Fitur &amp; Keunggulan ({{ features.length }})</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.features }" />
            </button>

            <div v-show="openSections.features" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addFeature"
                  class="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Keunggulan
                </button>
              </div>

              <div class="space-y-2.5">
                <div
                  v-for="(f, fIdx) in features"
                  :key="fIdx"
                  class="p-2.5 bg-slate-950 rounded-lg border border-slate-800 space-y-2"
                >
                  <div class="flex items-center justify-between gap-2">
                    <select
                      :value="f.icon || 'ShieldCheck'"
                      @change="updateFeature(fIdx, 'icon', ($event.target as HTMLSelectElement).value)"
                      class="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[10px] outline-hidden"
                    >
                      <option v-for="ic in POPULAR_ICONS" :key="ic" :value="ic">{{ ic }}</option>
                    </select>
                    <button
                      type="button"
                      @click="removeFeature(fIdx)"
                      class="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    :value="f.title"
                    @input="updateFeature(fIdx, 'title', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Judul Keunggulan"
                    class="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-bold outline-hidden"
                  />
                  <textarea
                    :value="f.description"
                    @input="updateFeature(fIdx, 'description', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Penjelasan keunggulan produk..."
                    class="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[11px] outline-hidden leading-relaxed"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 6: Varian Profil Produk -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('variants')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Grid class="w-4 h-4 text-cyan-400" />
                <span>6. Varian Profil ({{ variants.length }})</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.variants }" />
            </button>

            <div v-show="openSections.variants" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addVariant"
                  class="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Profil
                </button>
              </div>

              <div class="space-y-2.5">
                <div
                  v-for="(v, vIdx) in variants"
                  :key="vIdx"
                  class="p-2.5 bg-slate-950 rounded-lg border border-slate-800 space-y-2"
                >
                  <div class="flex items-center justify-between">
                    <input
                      :value="v.name"
                      @input="updateVariant(vIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Varian (cth: Ecoclip 690)"
                      class="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-bold outline-hidden"
                    />
                    <button
                      type="button"
                      @click="removeVariant(vIdx)"
                      class="text-slate-500 hover:text-rose-400 ml-2 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div class="grid grid-cols-2 gap-1.5">
                    <input
                      :value="v.lebar_efektif"
                      @input="updateVariant(vIdx, 'lebar_efektif', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Lebar Efektif (cth: 690 mm)"
                      class="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[10px] outline-hidden"
                    />
                    <input
                      :value="v.tinggi_gelombang"
                      @input="updateVariant(vIdx, 'tinggi_gelombang', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Tinggi (cth: 37 mm)"
                      class="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[10px] outline-hidden"
                    />
                  </div>
                  <div class="flex items-center gap-1.5">
                    <input
                      :value="v.image || ''"
                      @input="updateVariant(vIdx, 'image', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="URL Gambar Profil"
                      class="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-mono outline-hidden"
                    />
                    <button
                      type="button"
                      @click="openMedia('variants', vIdx)"
                      class="px-2 py-1 rounded bg-slate-800 text-[10px] text-slate-300 font-semibold cursor-pointer shrink-0"
                    >
                      Gambar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 7: Aksesoris Penunjang -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('accessories')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Wrench class="w-4 h-4 text-orange-400" />
                <span>7. Aksesoris Penunjang ({{ accessories.length }})</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.accessories }" />
            </button>

            <div v-show="openSections.accessories" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addAccessory"
                  class="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Aksesoris
                </button>
              </div>

              <div class="space-y-2.5">
                <div
                  v-for="(a, aIdx) in accessories"
                  :key="aIdx"
                  class="p-2.5 bg-slate-950 rounded-lg border border-slate-800 space-y-2"
                >
                  <div class="flex items-center justify-between">
                    <input
                      :value="a.name"
                      @input="updateAccessory(aIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Aksesoris"
                      class="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-bold outline-hidden"
                    />
                    <button
                      type="button"
                      @click="removeAccessory(aIdx)"
                      class="text-slate-500 hover:text-rose-400 ml-2 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    :value="a.subtitle || ''"
                    @input="updateAccessory(aIdx, 'subtitle', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Subtitle / Keterangan (cth: High Tensile)"
                    class="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[10px] outline-hidden"
                  />
                  <div class="flex items-center gap-1.5">
                    <input
                      :value="a.image || ''"
                      @input="updateAccessory(aIdx, 'image', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="URL Gambar Aksesoris"
                      class="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-mono outline-hidden"
                    />
                    <button
                      type="button"
                      @click="openMedia('accessories', aIdx)"
                      class="px-2 py-1 rounded bg-slate-800 text-[10px] text-slate-300 font-semibold cursor-pointer shrink-0"
                    >
                      Pilih
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 8: Video & Cara Pasang -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('video')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Video class="w-4 h-4 text-rose-400" />
                <span>8. Video &amp; Cara Pasang</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.video }" />
            </button>

            <div v-show="openSections.video" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">URL YouTube Video Tutorial</label>
                <input
                  :value="getFields().video_url || ''"
                  @input="updateSubField('video_url', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-[11px] font-mono outline-hidden"
                />
              </div>

              <!-- Installation steps -->
              <div class="space-y-2 pt-2 border-t border-slate-800">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-300">Langkah Pemasangan ({{ steps.length }})</span>
                  <button
                    type="button"
                    @click="addStep"
                    class="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah Langkah
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(st, stIdx) in steps"
                    :key="stIdx"
                    class="flex items-start gap-1.5 p-1.5 bg-slate-950 rounded-lg border border-slate-800"
                  >
                    <span class="w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center shrink-0 mt-1">
                      {{ stIdx + 1 }}
                    </span>
                    <textarea
                      :value="st"
                      @input="updateStep(stIdx, ($event.target as HTMLTextAreaElement).value)"
                      rows="2"
                      placeholder="Instruksi langkah..."
                      class="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] outline-hidden leading-relaxed"
                    ></textarea>
                    <button
                      type="button"
                      @click="removeStep(stIdx)"
                      class="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 9: Kontak & SEO -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('cta_seo')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <MessageCircle class="w-4 h-4 text-emerald-400" />
                <span>9. WhatsApp, Brosur &amp; SEO</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.cta_seo }" />
            </button>

            <div v-show="openSections.cta_seo" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Nomor WhatsApp Konsultasi</label>
                <input
                  :value="form.whatsapp_number"
                  @input="updateField('whatsapp_number', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="6281234567890"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 font-mono outline-hidden"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Tautan Brosur PDF</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="form.brochure_pdf"
                    @input="updateField('brochure_pdf', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/pdf/katalog-ecoclip.pdf"
                    class="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-[11px] font-mono outline-hidden"
                  />
                  <button
                    type="button"
                    @click="openMedia('brochure_pdf')"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 text-[11px] text-slate-200 font-semibold cursor-pointer shrink-0"
                  >
                    File
                  </button>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">SEO Meta Title</label>
                <input
                  :value="form.seo_title"
                  @input="updateField('seo_title', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Ecoclip (690 & 1000) - Kencana"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">SEO Meta Description</label>
                <textarea
                  :value="form.meta_description"
                  @input="updateField('meta_description', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Deskripsi produk untuk hasil pencarian Google..."
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden leading-relaxed"
                ></textarea>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- ─── RIGHT: LIVE VISUAL CANVAS (ELEMENTOR STYLE) ─── -->
      <main class="flex-1 bg-slate-950/90 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center select-text custom-scrollbar">
        <!-- Visual Canvas Wrapper (Adapts to Device Mode) -->
        <div
          class="transition-all duration-300 bg-white text-slate-900 shadow-2xl relative"
          :class="{
            'w-full max-w-5xl rounded-2xl border border-slate-700/80 overflow-hidden': deviceMode === 'desktop',
            'w-[768px] rounded-3xl border-8 border-slate-800 shadow-slate-950/80 overflow-hidden my-auto': deviceMode === 'tablet',
            'w-[375px] rounded-[40px] border-[10px] border-slate-800 shadow-slate-950/80 overflow-hidden my-auto': deviceMode === 'mobile',
          }"
        >
          <!-- Mock Browser / Mobile Notch Header (For Realistic Context) -->
          <div
            v-if="deviceMode === 'desktop'"
            class="h-8 bg-slate-100 border-b border-slate-200 px-4 flex items-center justify-between text-[11px] text-slate-500"
          >
            <div class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            </div>
            <div class="px-3 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-[10px] text-slate-600 flex items-center gap-1.5">
              <span>https://kencana.id/produk/{{ form.slug || 'nama-produk' }}</span>
            </div>
            <span class="text-[10px] font-semibold text-slate-400">Desktop Preview</span>
          </div>

          <div
            v-else-if="deviceMode === 'mobile'"
            class="h-6 bg-slate-800 flex items-center justify-center relative"
          >
            <div class="w-24 h-3.5 bg-slate-950 rounded-b-xl"></div>
          </div>

          <!-- ═══════════════════════════════════════════════════════════ -->
          <!-- REALISTIC KENCANA PRODUCT PAGE LIVE RENDER -->
          <!-- ═══════════════════════════════════════════════════════════ -->
          <div class="bg-white">
            <!-- 1. HERO PRODUCT SECTION -->
            <section class="relative bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 text-white py-12 px-6 sm:px-10 overflow-hidden">
              <!-- Background subtle pattern -->
              <div class="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>

              <div class="relative z-10 max-w-4xl mx-auto space-y-4">
                <!-- Breadcrumbs -->
                <div class="flex items-center gap-2 text-xs text-slate-400 font-medium">
                  <span>Beranda</span>
                  <span>/</span>
                  <span>Produk</span>
                  <span>/</span>
                  <span class="text-red-400 font-semibold">{{ selectedCategory?.name || 'Katalog Kencana' }}</span>
                </div>

                <!-- Top Badge (if any) -->
                <div v-if="getFields().badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/30 border border-red-500/50 text-red-300 text-[11px] font-bold uppercase tracking-wider">
                  <Sparkles class="w-3.5 h-3.5 text-red-400" />
                  <span>{{ getFields().badge }}</span>
                </div>

                <!-- Product Title -->
                <h1 class="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                  {{ form.name || 'Nama Produk Kencana' }}
                </h1>

                <!-- Tagline -->
                <p class="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                  {{ form.tagline || 'Tagline atau subjudul keunggulan spesifik produk akan tampil di sini secara dinamis.' }}
                </p>

                <!-- Action CTA in Hero -->
                <div class="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    :href="form.whatsapp_number ? `https://wa.me/${form.whatsapp_number}` : '#'"
                    target="_blank"
                    class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs shadow-lg shadow-red-600/30 hover:bg-red-500 transition"
                  >
                    <MessageCircle class="w-4 h-4" />
                    <span>Konsultasi Proyek</span>
                  </a>
                  <a
                    v-if="form.brochure_pdf"
                    :href="form.brochure_pdf"
                    target="_blank"
                    class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition"
                  >
                    <FileDown class="w-4 h-4" />
                    <span>Download Brosur</span>
                  </a>
                </div>
              </div>
            </section>

            <!-- 2. PRODUCT INTRODUCTION & VISUAL MOCKUP -->
            <section class="py-10 px-6 sm:px-10 border-b border-slate-100">
              <div class="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <!-- Mockup Visual -->
                <div class="relative bg-slate-50 rounded-2xl p-6 border border-slate-200/80 flex items-center justify-center min-h-[220px]">
                  <img
                    v-if="getFields().mockup_image || form.hero_image"
                    :src="getFields().mockup_image || form.hero_image"
                    :alt="form.name"
                    class="max-h-56 max-w-full object-contain drop-shadow-xl"
                  />
                  <div v-else class="text-center text-slate-400 space-y-2">
                    <ImageIcon class="w-12 h-12 mx-auto stroke-1" />
                    <p class="text-xs">Visual foto / mockup produk akan tampil di sini</p>
                  </div>

                  <!-- SNI Floating Badge -->
                  <div v-if="getFields().sni_standard" class="absolute bottom-3 right-3 bg-white/90 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-200 text-[10px] font-bold text-slate-700 shadow-xs flex items-center gap-1">
                    <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
                    <span>{{ getFields().sni_standard }}</span>
                  </div>
                </div>

                <!-- Text Description -->
                <div class="space-y-4">
                  <div class="space-y-1">
                    <span class="text-xs font-bold text-red-600 uppercase tracking-wider">Inovasi Kencana</span>
                    <h2 class="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                      Solusi Terbaik untuk Struktur &amp; Arsitektur Modern
                    </h2>
                  </div>
                  <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {{ form.description || 'Deskripsi pengenalan produk Kencana. Anda dapat mengedit teks ini secara real-time pada panel samping.' }}
                  </p>
                </div>
              </div>
            </section>

            <!-- 3. KEY METRICS BAR -->
            <section v-if="metrics.length > 0" class="py-6 px-6 sm:px-10 bg-slate-50/80 border-b border-slate-200/80">
              <div class="max-w-4xl mx-auto">
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div
                    v-for="(m, mIdx) in metrics"
                    :key="mIdx"
                    class="bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-2xs text-center space-y-1"
                  >
                    <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">{{ m.label || 'Spesifikasi' }}</span>
                    <span class="text-sm sm:text-base font-extrabold text-slate-900 block">{{ m.value || '-' }}</span>
                  </div>
                </div>
              </div>
            </section>

            <!-- 4. TECHNICAL SPECIFICATIONS & COLOR SWATCHES -->
            <section class="py-10 px-6 sm:px-10 border-b border-slate-100">
              <div class="max-w-4xl mx-auto space-y-8">
                <div class="text-center space-y-1 max-w-xl mx-auto">
                  <span class="text-xs font-bold text-red-600 uppercase tracking-wider">Standar Mutu Teknis</span>
                  <h3 class="text-xl sm:text-2xl font-black text-slate-900">Spesifikasi Detail Produk</h3>
                  <p class="text-xs text-slate-500">Diproduksi secara presisi dengan teknologi roll-forming modern berstandar SNI.</p>
                </div>

                <!-- Specs Table -->
                <div v-if="specs.length > 0" class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                  <table class="w-full text-xs text-left border-collapse">
                    <tbody>
                      <tr
                        v-for="(s, sIdx) in specs"
                        :key="sIdx"
                        class="border-b border-slate-100 hover:bg-slate-50/70 transition"
                        :class="sIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'"
                      >
                        <td class="py-2.5 px-4 font-bold text-slate-700 w-1/2">{{ s.label }}</td>
                        <td class="py-2.5 px-4 text-slate-900 font-semibold w-1/2">{{ s.value }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Zinium Color Swatches Grid -->
                <div v-if="colors.length > 0" class="p-6 bg-slate-50 rounded-2xl border border-slate-200/90 space-y-4">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 class="text-sm font-extrabold text-slate-900">Pilihan Warna Zinium Bersertifikasi</h4>
                      <p class="text-xs text-slate-500">Lapisan cat tahan pudar, cuaca ekstrem, dan korosi jangka panjang.</p>
                    </div>
                    <span v-if="previewSelectedColor" class="text-xs font-bold text-slate-800 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
                      Pilihan: {{ previewSelectedColor.name }} ({{ previewSelectedColor.code || previewSelectedColor.hex }})
                    </span>
                  </div>

                  <div class="flex flex-wrap gap-2.5">
                    <button
                      v-for="(c, cIdx) in colors"
                      :key="cIdx"
                      type="button"
                      @click="previewSelectedColor = c"
                      class="flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all cursor-pointer shadow-2xs text-left"
                      :class="previewSelectedColor === c ? 'bg-white border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'bg-white border-slate-200 hover:border-slate-300'"
                    >
                      <span class="w-5 h-5 rounded-full border border-slate-300/80 shrink-0" :style="{ backgroundColor: c.hex }"></span>
                      <div class="text-[11px] leading-tight">
                        <span class="font-bold text-slate-800 block">{{ c.name }}</span>
                        <span class="text-[9px] text-slate-400 font-mono block">{{ c.code || c.hex }}</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <!-- 5. FEATURES / KEUNGGULAN GRID -->
            <section v-if="features.length > 0" class="py-10 px-6 sm:px-10 bg-slate-50/50 border-b border-slate-100">
              <div class="max-w-4xl mx-auto space-y-6">
                <div class="text-center space-y-1 max-w-xl mx-auto">
                  <span class="text-xs font-bold text-red-600 uppercase tracking-wider">Nilai Tambah</span>
                  <h3 class="text-xl sm:text-2xl font-black text-slate-900">Keunggulan Utama Produk</h3>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div
                    v-for="(f, fIdx) in features"
                    :key="fIdx"
                    class="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 hover:border-red-200 transition"
                  >
                    <div class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold">
                      <ShieldCheck class="w-4 h-4" />
                    </div>
                    <h4 class="text-xs font-extrabold text-slate-900 leading-snug">{{ f.title }}</h4>
                    <p class="text-[11px] text-slate-600 leading-relaxed">{{ f.description }}</p>
                  </div>
                </div>
              </div>
            </section>

            <!-- 6. VARIANTS / PILIHAN PROFIL -->
            <section v-if="variants.length > 0" class="py-10 px-6 sm:px-10 border-b border-slate-100">
              <div class="max-w-4xl mx-auto space-y-6">
                <div class="text-center space-y-1 max-w-xl mx-auto">
                  <span class="text-xs font-bold text-red-600 uppercase tracking-wider">Tipe &amp; Model</span>
                  <h3 class="text-xl sm:text-2xl font-black text-slate-900">Pilihan Varian Profil</h3>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    v-for="(v, vIdx) in variants"
                    :key="vIdx"
                    class="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between space-y-3"
                  >
                    <div class="space-y-2">
                      <div class="flex items-center justify-between">
                        <h4 class="text-sm font-extrabold text-slate-900">{{ v.name }}</h4>
                        <span v-if="v.code" class="text-[10px] font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">{{ v.code }}</span>
                      </div>
                      <div class="h-28 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center overflow-hidden">
                        <img v-if="v.image" :src="v.image" :alt="v.name" class="max-h-24 max-w-full object-contain" />
                        <span v-else class="text-[11px] text-slate-400">Gambar Varian Profil</span>
                      </div>
                      <div class="grid grid-cols-2 gap-2 text-[11px] pt-1">
                        <div class="p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <span class="text-slate-400 block text-[9px] uppercase font-bold">Lebar Efektif</span>
                          <span class="font-bold text-slate-800">{{ v.lebar_efektif || '-' }}</span>
                        </div>
                        <div class="p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <span class="text-slate-400 block text-[9px] uppercase font-bold">Tinggi Gelombang</span>
                          <span class="font-bold text-slate-800">{{ v.tinggi_gelombang || '-' }}</span>
                        </div>
                      </div>
                      <p v-if="v.aplikasi" class="text-[11px] text-slate-500 leading-relaxed">{{ v.aplikasi }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- 7. ACCESSORIES / AKSESORIS PENUNJANG -->
            <section v-if="accessories.length > 0" class="py-10 px-6 sm:px-10 bg-slate-50/50 border-b border-slate-100">
              <div class="max-w-4xl mx-auto space-y-6">
                <div class="text-center space-y-1 max-w-xl mx-auto">
                  <span class="text-xs font-bold text-red-600 uppercase tracking-wider">Aksesoris Asli Kencana</span>
                  <h3 class="text-xl sm:text-2xl font-black text-slate-900">Produk Pendukung &amp; Aksesoris</h3>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div
                    v-for="(a, aIdx) in accessories"
                    :key="aIdx"
                    class="bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 text-center"
                  >
                    <div class="h-20 bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden border border-slate-100">
                      <img v-if="a.image" :src="a.image" :alt="a.name" class="max-h-16 max-w-full object-contain" />
                      <Wrench v-else class="w-6 h-6 text-slate-300" />
                    </div>
                    <div>
                      <h5 class="text-[11px] font-extrabold text-slate-900 leading-snug">{{ a.name }}</h5>
                      <span v-if="a.subtitle" class="text-[10px] text-slate-500 block leading-tight">{{ a.subtitle }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- 8. VIDEO TUTORIAL & INSTALLATION STEPS -->
            <section v-if="youtubeEmbedUrl || steps.length > 0" class="py-10 px-6 sm:px-10 border-b border-slate-100">
              <div class="max-w-4xl mx-auto space-y-6">
                <div class="text-center space-y-1 max-w-xl mx-auto">
                  <span class="text-xs font-bold text-red-600 uppercase tracking-wider">Panduan Teknis</span>
                  <h3 class="text-xl sm:text-2xl font-black text-slate-900">Tata Cara Pemasangan di Lapangan</h3>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <!-- Video Embed -->
                  <div v-if="youtubeEmbedUrl" class="aspect-video bg-black rounded-2xl overflow-hidden shadow-md">
                    <iframe
                      :src="youtubeEmbedUrl"
                      class="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowfullscreen
                    ></iframe>
                  </div>
                  <div v-else class="aspect-video bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 text-xs">
                    Input link video YouTube di panel samping untuk preview video
                  </div>

                  <!-- Steps List -->
                  <div class="space-y-3">
                    <div
                      v-for="(st, sIdx) in steps"
                      :key="sIdx"
                      class="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <span class="w-5 h-5 rounded-full bg-red-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {{ sIdx + 1 }}
                      </span>
                      <p class="text-[11px] text-slate-700 leading-relaxed font-medium">{{ st }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- 9. FINAL CTA BANNER -->
            <section class="py-12 px-6 sm:px-10 bg-slate-900 text-white text-center">
              <div class="max-w-2xl mx-auto space-y-4">
                <span class="text-xs font-bold text-red-400 uppercase tracking-wider">Kencana Ahlinya Baja Ringan</span>
                <h3 class="text-xl sm:text-3xl font-black text-white">Membangun Negeri Bersama KENCANA</h3>
                <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Konsultasikan kebutuhan konstruksi atap, rangka baja ringan, dan partisi gedung bersama tim teknis profesional kami.
                </p>
                <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    :href="form.whatsapp_number ? `https://wa.me/${form.whatsapp_number}?text=${encodeURIComponent(form.whatsapp_message || 'Halo Kencana, saya ingin konsultasi produk ini.')}` : '#'"
                    target="_blank"
                    class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg transition"
                  >
                    <MessageCircle class="w-4 h-4" />
                    <span>Konsultasi WhatsApp Sekarang</span>
                  </a>
                  <a
                    v-if="form.brochure_pdf"
                    :href="form.brochure_pdf"
                    target="_blank"
                    class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs transition"
                  >
                    <FileDown class="w-4 h-4" />
                    <span>Unduh Brosur Lengkap</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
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

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.6);
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(71, 85, 105, 0.6);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.9);
}
</style>
