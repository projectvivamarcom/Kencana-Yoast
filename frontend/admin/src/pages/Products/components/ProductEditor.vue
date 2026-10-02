<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import {
  ArrowLeft, Save, Loader2, ExternalLink,
  Package, Image as ImageIcon, Sliders, Video,
  CheckCircle2, Plus, Trash2, Lock, Unlock,
  Sparkles, Layers, ShieldCheck, Grid,
  MessageCircle, FileDown, Monitor, Tablet,
  Smartphone, ChevronDown, ChevronRight,
  Droplets, Truck, Wind, Coins, Clock, Wrench,
  Hammer, Flame, Home, Award, Edit3, ArrowUp,
  MousePointerClick, Ruler, Play, ShieldAlert, Check,
  ZoomIn, ZoomOut, Download, X, RotateCcw, Maximize2, Box, EyeOff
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
type SectionKey = 'basic' | 'hero' | 'intro' | 'showcase' | 'tech_banner' | 'specs' | 'features' | 'variants' | 'accessories' | 'video' | 'cta_seo'
const openSections = ref<Record<SectionKey, boolean>>({
  basic: true,
  hero: true,
  intro: false,
  showcase: false,
  tech_banner: false,
  specs: false,
  features: false,
  variants: false,
  accessories: false,
  video: false,
  cta_seo: false
})

const activeEditingSection = ref<SectionKey | null>('basic')

function toggleSection(sec: SectionKey) {
  openSections.value[sec] = !openSections.value[sec]
  if (openSections.value[sec]) {
    activeEditingSection.value = sec
  }
}

// Focus & scroll to a section in sidebar when clicked from the Canvas
function focusSection(sec: SectionKey) {
  openSections.value[sec] = true
  activeEditingSection.value = sec
  nextTick(() => {
    const el = document.getElementById(`sidebar-section-${sec}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  })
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
  } else if (mediaTargetField.value === 'side_image') {
    updateSubField('side_image', url)
  } else if (mediaTargetField.value === 'spec_image') {
    updateSubField('spec_image', url)
  } else if (mediaTargetField.value === 'model3d_url') {
    updateSubField('model3d_url', url)
  } else if (mediaTargetField.value === 'technical_image') {
    updateSubField('technical_image', url)
  } else if (mediaTargetField.value === 'banner_bg_image') {
    updateSubField('banner_bg_image', url)
  } else if (mediaTargetField.value === 'showcase' && mediaTargetIndex.value !== null) {
    updateShowcaseItem(mediaTargetIndex.value, 'image', url)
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

// Active template type (defaults to category template or 'roofing-visual')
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

// ─── DYNAMIC DATA ARRAYS (MATCHING FRONTEND ECOCLIP / ROOFING / STRUKTURAL) ───

// 1. 4-Metrics Bar
const defaultMetrics = [
  { label: 'Lebar Efektif', value: '690 mm & 1000 mm' },
  { label: 'Tinggi Gelombang', value: '37 mm' },
  { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
  { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' }
]
const metrics = computed(() => {
  const m = getFields().metrics
  return Array.isArray(m) && m.length > 0 ? m : defaultMetrics
})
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
const defaultSpecs = [
  { label: 'Nama Produk', value: 'Ecoclip (1000 & 690)' },
  { label: 'Lebar Efektif Ecoclip 1000', value: '1000 mm' },
  { label: 'Lebar Efektif Ecoclip 690', value: '690 mm' },
  { label: 'Tinggi Gelombang', value: '37 mm' },
  { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
  { label: 'Tipe', value: 'Boltless' },
  { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' }
]
const specs = computed(() => {
  const s = getFields().specs
  return Array.isArray(s) && s.length > 0 ? s : defaultSpecs
})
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

// 3. Color Swatches (Official Zinium Colors)
const defaultColors = [
  { name: 'Biru Bromo', hex: '#1A365D', code: 'BB-01' },
  { name: 'Merah Carita', hex: '#9B2C2C', code: 'MC-02' },
  { name: 'Hijau Borneo', hex: '#22543D', code: 'HB-03' },
  { name: 'Coklat Toraja', hex: '#744210', code: 'CT-04' },
  { name: 'Abu-abu Kelabu', hex: '#4A5568', code: 'AK-05' },
  { name: 'Natural Zinium', hex: '#CBD5E0', code: 'NZ-06' }
]
const colors = computed(() => {
  const c = getFields().colors || getFields().swatches
  return Array.isArray(c) && c.length > 0 ? c : defaultColors
})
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
    previewSelectedColor.value = newColors[5] || newColors[0]
  }
}, { immediate: true })

// 4. Feature Showcase Items (The 3 Highlight Cards in EcoclipIntroSection)
const defaultShowcaseItems = [
  {
    id: 'boltless-overlapping',
    badge: 'Sistem Overlapping Presisi',
    title: 'Tidak Mengalami Pelubangan Sekrup Luar (Boltless)',
    description: 'Lembaran atap dipasang tanpa pelubangan sekrup terbuka, mengeliminasi risiko kebocoran dan memberikan tampilan permukaan atap yang bersih, mulus, dan mewah.',
    image: '/assets/roofing-walling/atap/ecoclip.png'
  },
  {
    id: 'fixing-strap-wind',
    badge: 'Tahan Beban Angin Kuat',
    title: 'Sistem Penjepitan Fixing Strap Baja High Tensile',
    description: 'Klip pengunci concealed fixing menahan lembaran atap secara menyeluruh dan seragam, teruji kokoh menghadapi gaya hisap angin kencang.',
    image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png'
  },
  {
    id: 'low-slope-efficiency',
    badge: 'Drainase Optimal',
    title: 'Kapasitas Aliran Air Hujan Tinggi',
    description: 'Ketinggian rusuk 37 mm mengalirkan debit air hujan deras secara cepat dan lancar tanpa resiko luapan, ideal untuk bangunan berbentang panjang.',
    image: '/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png'
  }
]
const showcaseItems = computed(() => {
  const items = getFields().showcase_items
  return Array.isArray(items) && items.length > 0 ? items : defaultShowcaseItems
})
function updateShowcaseItem(idx: number, prop: string, val: string) {
  const list = showcaseItems.value.map((item: any, i: number) => i === idx ? { ...item, [prop]: val } : item)
  updateSubField('showcase_items', list)
}

// 5. Features / Keunggulan (7 Cards)
const defaultFeatures = [
  { id: 'f1', icon: 'ShieldCheck', title: 'Tidak Mengalami Pelubangan (Boltless)', description: 'Lembaran atap tidak mengalami pelubangan baut luar sehingga 100% bebas bocor.' },
  { id: 'f2', icon: 'Layers', title: 'Profil Pengunci Interlocking', description: 'Terdapat profil pengunci pada bibir overlapping yang mengait rapat secara presisi.' },
  { id: 'f3', icon: 'EyeOff', title: 'Pengikat Tersembunyi', description: 'Sistem pengikat yang tersembunyi di bawah profil aman dari paparan cuaca.' },
  { id: 'f4', icon: 'Droplets', title: 'Tahan Bocor & Air Menggenang', description: 'Ketahanan tinggi terhadap hujan deras dan tempias angin badai tropis.' },
  { id: 'f5', icon: 'Truck', title: 'Fasilitas Roll On Site (ROS)', description: 'Panjang >14 M dapat diproduksi langsung di area proyek tanpa sambungan memanjang.' },
  { id: 'f6', icon: 'Wind', title: 'Menahan Beban Angin Kuat', description: 'Sistem fixing strap menahan lembaran secara menyeluruh, teruji aman terhadap angin badai.' },
  { id: 'f7', icon: 'Coins', title: 'Mengurangi Biaya Perawatan', description: 'Bebas dari risiko sekrup luar yang berkarat, hemat biaya perbaikan jangka panjang.' }
]
const features = computed(() => {
  const f = getFields().features
  return Array.isArray(f) && f.length > 0 ? f : defaultFeatures
})
const POPULAR_ICONS = [
  'ShieldCheck', 'Layers', 'EyeOff', 'Droplets', 'Truck', 'Wind', 'Coins', 'CheckCircle2', 'Clock', 'Wrench', 'Hammer', 'Flame', 'Home', 'Award'
]
const iconMap: Record<string, any> = {
  ShieldCheck, Layers, EyeOff, Droplets, Truck, Wind, Coins,
  CheckCircle2, Clock, Wrench, Hammer, Flame, Home, Award
}
function getFeatureIcon(name: string) {
  return iconMap[name] || ShieldCheck
}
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

// 6. Variants / Pilihan Profil (Ecoclip 690 & Ecoclip 1000)
const defaultVariants = [
  { name: 'Ecoclip 690', code: 'ECOCLIP-690', lebar_efektif: '690 mm', tinggi_gelombang: '37 mm', aplikasi: 'Atap bentang lebar, bangunan industri, pabrik, dan kanopi komersial dengan kemiringan sangat landai.', image: '/assets/roofing-walling/atap/prod-ecoclip.png' },
  { name: 'Ecoclip 1000', code: 'ECOCLIP-1000', lebar_efektif: '1000 mm (1 Meter)', tinggi_gelombang: '37 mm', aplikasi: 'Gudang logistik dan pabrik manufaktur skala besar dengan kecepatan pemasangan dan produktivitas tinggi.', image: '/assets/roofing-walling/atap/prod-ecoclip.png' }
]
const variants = computed(() => {
  const v = getFields().variants
  return Array.isArray(v) && v.length > 0 ? v : defaultVariants
})
function addVariant() {
  const list = [...variants.value, { name: 'Varian Profil Baru', code: 'ECOCLIP-NEW', lebar_efektif: '1000 mm', tinggi_gelombang: '37 mm', aplikasi: 'Aplikasi bangunan...', image: '' }]
  updateSubField('variants', list)
}
function updateVariant(idx: number, prop: string, val: string) {
  const list = variants.value.map((v: any, i: number) => i === idx ? { ...v, [prop]: val } : v)
  updateSubField('variants', list)
}
function removeVariant(idx: number) {
  updateSubField('variants', variants.value.filter((_: any, i: number) => i !== idx))
}

// 7. Accessories (Fixing Strap, SDS, Waferhead, Nok)
const defaultAccessories = [
  {
    name: 'Fixing Strap',
    subtitle: 'Sistem Penjepitan Baja High Tensile',
    image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png',
    badge: 'Baja High Tensile',
    description: 'Sistem penjepitan dari bahan baja High Tensile memberikan ketahanan tinggi terhadap kebocoran dan beban angin yang kuat.',
    specs: [
      { label: 'Bahan', value: 'Baja High Tensile Zinium' },
      { label: 'Tipe', value: 'Concealed Fixing Bracket' },
      { label: 'Fungsi', value: 'Klip pengunci tanpa melubangi atap' }
    ]
  },
  {
    name: 'Drilling Screw',
    subtitle: 'Self Drilling Screw (SDS) / Sekrup TEK',
    image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
    badge: 'Self Drilling Screw',
    description: 'Self Drilling Screw (SDS) mirip dengan sekrup lembaran logam, tetapi dengan ujung model mata bor yang mengebor sendiri.',
    specs: [
      { label: 'Ukuran', value: '8x13 | 12x20 | 12x45 | 12x50' },
      { label: 'Ujung', value: 'Mata Bor Self-Drilling' },
      { label: 'Lapisan', value: 'Ruspert Anti Karat ber-Ring EPDM' }
    ]
  },
  {
    name: 'Baut Waferhead',
    subtitle: 'Baut Kepala Datar Flange Lebar',
    image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
    badge: 'Kepala Datar Lebar',
    description: 'Baut yang memiliki kepala datar dengan permukaan melebar untuk mengencangkan lembaran logam dan rangka.',
    specs: [
      { label: 'Ukuran', value: '10 x 35 | 10 x 22 | 10 x 16' },
      { label: 'Kepala', value: 'Wafer Head / Flange Lebar' },
      { label: 'Aplikasi', value: 'Pengikatan klip strap ke gording' }
    ]
  },
  {
    name: 'Nok Standar C-Ridge & Flashing',
    subtitle: 'Bubungan & Flashing Tepi Zinium',
    image: '/assets/roofing-walling/atap/Group-48096589.png',
    badge: 'Zinium Steel Ridge',
    description: 'Penutup nok bubungan puncak dan penutup sudut tepi dinding yang presisi serta menjamin kerapatan terhadap tempias hujan.',
    specs: [
      { label: 'Bahan', value: 'Baja Lapis Zinium SNI 4096:2007' },
      { label: 'Profil', value: 'C-Ridge / Flashing Sudut Tepi' },
      { label: 'Panjang', value: 'Custom Sesuai Kebutuhan Proyek' }
    ]
  }
]
const accessories = computed(() => {
  const a = getFields().accessories
  return Array.isArray(a) && a.length > 0 ? a : defaultAccessories
})
function addAccessory() {
  const list = [
    ...accessories.value,
    {
      name: 'Aksesoris Baru',
      subtitle: 'Komponen Pendukung',
      image: '',
      badge: 'Komponen Asli',
      description: 'Deskripsi komponen aksesoris...',
      specs: [
        { label: 'Bahan', value: 'Baja Ringan Zinium' },
        { label: 'Fungsi', value: 'Pengikat Konstruksi' }
      ]
    }
  ]
  updateSubField('accessories', list)
}
function updateAccessory(idx: number, prop: string, val: any) {
  const list = accessories.value.map((a: any, i: number) => i === idx ? { ...a, [prop]: val } : a)
  updateSubField('accessories', list)
}
function removeAccessory(idx: number) {
  updateSubField('accessories', accessories.value.filter((_: any, i: number) => i !== idx))
}
function addAccessorySpec(aIdx: number) {
  const a = accessories.value[aIdx]
  const currentSpecs = Array.isArray(a.specs) ? [...a.specs] : []
  currentSpecs.push({ label: 'Parameter', value: '-' })
  updateAccessory(aIdx, 'specs', currentSpecs)
}
function updateAccessorySpec(aIdx: number, sIdx: number, prop: 'label' | 'value', val: string) {
  const a = accessories.value[aIdx]
  const currentSpecs = Array.isArray(a.specs) ? a.specs.map((s: any, i: number) => i === sIdx ? { ...s, [prop]: val } : s) : []
  updateAccessory(aIdx, 'specs', currentSpecs)
}
function removeAccessorySpec(aIdx: number, sIdx: number) {
  const a = accessories.value[aIdx]
  const currentSpecs = Array.isArray(a.specs) ? a.specs.filter((_: any, i: number) => i !== sIdx) : []
  updateAccessory(aIdx, 'specs', currentSpecs)
}

// 8. Installation Steps
const defaultSteps = [
  'Ukur dan tandai jarak penempatan klip fixing strap pada gording sesuai modul 690 mm atau 1000 mm.',
  'Kencangkan fixing strap ke rangka gording menggunakan Baut Waferhead atau Drilling Screw SDS.',
  'Kaitkan rusuk pertama lembaran Ecoclip pada klip hingga terdengar bunyi klik interlocking rapat dan kencang.',
  'Gunakan alat penekan (crimping tool) pada sambungan overlap untuk memastikan penguncian sempurna di sepanjang bentang atap.'
]
const steps = computed(() => {
  const st = getFields().installation_steps
  return Array.isArray(st) && st.length > 0 ? st : defaultSteps
})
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
  const url = getFields().video_url || 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  if (url.includes('youtube-nocookie.com/embed/') || url.includes('youtube.com/embed/')) return url
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([a-zA-Z0-9_-]{11})/)
  if (match && match[1]) return `https://www.youtube-nocookie.com/embed/${match[1]}`
  return 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
})

// Public preview URL
const publicPreviewUrl = computed(() => {
  if (props.form.slug) return `/produk/${props.form.slug}`
  return '/produk'
})

// Scroll canvas to top helper
function scrollCanvasTop() {
  const container = document.getElementById('canvas-viewport-container')
  if (container) {
    container.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// ─── FITUR ECOLIP ASLI: MODAL GAMBAR TEKNIS, STICKY NAV, 3D MODEL & WHATSAPP ───

// Lightbox Modal Gambar Teknis
const isTechnicalDrawingOpen = ref(false)
const isTechnicalDrawingZoomed = ref(false)
function openTechnicalDrawing() {
  isTechnicalDrawingOpen.value = true
  isTechnicalDrawingZoomed.value = false
}
function closeTechnicalDrawing() {
  isTechnicalDrawingOpen.value = false
  isTechnicalDrawingZoomed.value = false
}
function toggleTechnicalDrawingZoom() {
  isTechnicalDrawingZoomed.value = !isTechnicalDrawingZoomed.value
}
const onTechnicalKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isTechnicalDrawingOpen.value) {
    closeTechnicalDrawing()
  }
}
const technicalDrawingUrl = computed(() => {
  return getFields().technical_image || getFields().technical_drawing_image || getFields().technical_drawing || '/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png'
})

// Sticky Red Navigation Bar
const activeNavSection = ref('canvas-section-spesifikasi')
const navSections = [
  { id: 'canvas-section-spesifikasi', label: 'Spesifikasi' },
  { id: 'canvas-section-fitur', label: 'Fitur & Keunggulan' },
  { id: 'canvas-section-tipe', label: 'Tipe' },
  { id: 'canvas-section-aksesoris', label: 'Aksesori & Penunjang' },
  { id: 'canvas-section-instalasi', label: 'Instalasi' }
]
function scrollToCanvasSection(id: string) {
  activeNavSection.value = id
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// 3D Model Viewer vs 2D Render mode
type VisualViewMode = '3d' | '2d'
const visualViewMode = ref<VisualViewMode>('3d')
const modelViewerRef = ref<any>(null)
function reset3dCamera() {
  const mv = modelViewerRef.value
  if (mv) {
    mv.cameraOrbit = '40deg 60deg auto'
    mv.jumpCameraToGoal?.()
  }
}
function toggle3dFullscreen() {
  const mv = modelViewerRef.value
  if (!mv) return
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {})
  } else if (mv.requestFullscreen) {
    mv.requestFullscreen().catch(() => {})
  }
}
const model3dUrl = computed(() => {
  return getFields().model3d_url || '/assets/roofing-walling/atap/ecoclip-690.glb'
})
const specImageUrl = computed(() => {
  return getFields().spec_image || getFields().side_image || props.form.thumbnail || '/assets/roofing-walling/atap/ecoclip.png'
})

// WhatsApp Consultation URL
const whatsappUrl = computed(() => {
  const num = props.form.whatsapp_number || '6281131158222'
  const cleanNum = num.replace(/[^0-9]/g, '')
  const text = encodeURIComponent(`Halo KENCANA Ahlinya Baja Ringan, saya tertarik untuk konsultasi proyek produk ${props.form.name || 'Ecoclip (690 & 1000)'}.`)
  return `https://wa.me/${cleanNum}?text=${text}`
})

// Dynamic Script Loader for model-viewer & keyboard listener
onMounted(() => {
  window.addEventListener('keydown', onTechnicalKeyDown)
  if (typeof window !== 'undefined' && !customElements.get('model-viewer')) {
    const script = document.createElement('script')
    script.type = 'module'
    script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'
    document.head.appendChild(script)
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', onTechnicalKeyDown)
})
</script>

<template>
  <div class="flex flex-col h-[calc(100vh-5.5rem)] -mx-4 -my-6 sm:-mx-6 bg-slate-100 text-slate-800 select-none overflow-hidden font-sans">
    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 1. TOP CONTROL BAR -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <header class="h-14 px-4 sm:px-6 bg-white border-b border-slate-200/90 flex items-center justify-between gap-4 shrink-0 z-30 shadow-2xs">
      <!-- Left: Back Button & Product Name -->
      <div class="flex items-center gap-3 min-w-0">
        <button
          type="button"
          @click="emit('back')"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition cursor-pointer shrink-0"
          title="Kembali ke tabel katalog produk"
        >
          <ArrowLeft class="w-4 h-4" />
          <span class="hidden sm:inline">Kembali</span>
        </button>

        <div class="h-5 w-px bg-slate-200 hidden sm:block"></div>

        <div class="min-w-0 flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-md bg-red-50 text-red-600 font-extrabold text-[10px] uppercase tracking-wider hidden md:inline">
            Page Builder
          </span>
          <h1 class="text-sm font-black text-slate-900 truncate max-w-[160px] sm:max-w-xs">
            {{ form.name || 'Ecoclip (690 & 1000)' }}
          </h1>
          <span
            class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0"
            :class="form.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'"
          >
            {{ form.status === 'active' ? 'Aktif' : form.status }}
          </span>
        </div>
      </div>

      <!-- Center: Responsive Device Switcher -->
      <div class="flex items-center bg-slate-100/90 border border-slate-200/80 rounded-xl p-1 shadow-inner">
        <button
          type="button"
          @click="deviceMode = 'desktop'"
          class="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
          :class="deviceMode === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
          title="Tampilan Desktop (PC)"
        >
          <Monitor class="w-3.5 h-3.5 text-blue-600" />
          <span class="hidden md:inline">Desktop</span>
        </button>

        <button
          type="button"
          @click="deviceMode = 'tablet'"
          class="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
          :class="deviceMode === 'tablet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
          title="Tampilan Tablet (768px)"
        >
          <Tablet class="w-3.5 h-3.5 text-purple-600" />
          <span class="hidden md:inline">Tablet</span>
        </button>

        <button
          type="button"
          @click="deviceMode = 'mobile'"
          class="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
          :class="deviceMode === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
          title="Tampilan Smartphone (375px)"
        >
          <Smartphone class="w-3.5 h-3.5 text-emerald-600" />
          <span class="hidden md:inline">Mobile</span>
        </button>
      </div>

      <!-- Right: Action Buttons -->
      <div class="flex items-center gap-2 shrink-0">
        <a
          v-if="form.slug"
          :href="publicPreviewUrl"
          target="_blank"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition"
          title="Lihat halaman di frontend website"
        >
          <ExternalLink class="w-3.5 h-3.5 text-slate-500" />
          <span class="hidden xl:inline">Live URL</span>
        </a>

        <button
          type="button"
          @click="emit('save')"
          :disabled="isSaving"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/20 transition disabled:opacity-50 cursor-pointer"
        >
          <Loader2 v-if="isSaving" class="w-4 h-4 animate-spin" />
          <Save v-else class="w-4 h-4" />
          <span>{{ isSaving ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
        </button>
      </div>
    </header>

    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 2. SPLIT-SCREEN WORKSPACE: SIDEBAR CONTROLS + LIVE CANVAS -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <div class="flex-1 flex overflow-hidden">
      <!-- ─── LEFT: SIDEBAR CONTROLS (CLEAN, WHITE, INTUITIVE) ─── -->
      <aside class="w-[380px] sm:w-[420px] bg-white border-r border-slate-200/90 flex flex-col shrink-0 overflow-hidden select-text shadow-xs">
        <!-- Sidebar Header: Template Kategori Selector -->
        <div class="p-4 bg-slate-50/70 border-b border-slate-200/90 space-y-2 shrink-0">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Template Halaman Produk</span>
            <span class="px-2 py-0.5 rounded-full bg-red-50 text-[10px] text-red-700 font-mono font-bold">{{ activeTemplate }}</span>
          </div>
          <select
            v-model="activeTemplate"
            class="w-full px-3 py-2 text-xs font-bold rounded-xl bg-white border border-slate-300 text-slate-900 focus:border-red-500 focus:ring-2 focus:ring-red-500/10 outline-hidden cursor-pointer shadow-2xs"
          >
            <option v-for="opt in TEMPLATE_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <p class="text-[11px] text-slate-500 leading-tight">
            {{ TEMPLATE_OPTIONS.find(o => o.value === activeTemplate)?.description }}
          </p>
        </div>

        <!-- Scrollable Accordion Section List -->
        <div class="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar text-xs">
          <!-- SECTION 1: Identitas & Status -->
          <div
            :id="'sidebar-section-basic'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'basic' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('basic')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold text-xs">1</span>
                <span class="text-xs font-bold text-slate-900">Identitas &amp; Status Produk</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.basic }" />
            </button>

            <div v-show="openSections.basic" class="p-4 border-t border-slate-100 space-y-3.5 bg-slate-50/40">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Nama Produk *</label>
                <input
                  :value="form.name"
                  @input="updateField('name', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Contoh: Ecoclip (690 & 1000)"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 focus:border-red-500 focus:ring-2 focus:ring-red-500/10 outline-hidden font-semibold text-xs shadow-2xs"
                />
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between">
                  <label class="block text-[11px] font-bold text-slate-700">Slug URL *</label>
                  <button
                    type="button"
                    @click="isSlugLocked = !isSlugLocked"
                    class="text-[10px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <component :is="isSlugLocked ? Lock : Unlock" class="w-3 h-3" />
                    <span>{{ isSlugLocked ? 'Terkunci Otomatis' : 'Ketik Manual' }}</span>
                  </button>
                </div>
                <input
                  :value="form.slug"
                  :disabled="isSlugLocked"
                  @input="updateField('slug', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="ecoclip-690-1000"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 font-mono disabled:bg-slate-100 disabled:text-slate-500 outline-hidden text-xs shadow-2xs"
                />
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="space-y-1">
                  <label class="block text-[11px] font-bold text-slate-700">Kategori</label>
                  <select
                    :value="form.product_category_id"
                    @change="updateField('product_category_id', Number(($event.target as HTMLSelectElement).value) || null)"
                    class="w-full px-2.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden text-xs shadow-2xs"
                  >
                    <option :value="null">Pilih Kategori...</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                  </select>
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-bold text-slate-700">Status Tayang</label>
                  <select
                    :value="form.status"
                    @change="updateField('status', ($event.target as HTMLSelectElement).value as any)"
                    class="w-full px-2.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden text-xs shadow-2xs"
                  >
                    <option value="active">Aktif (Live)</option>
                    <option value="coming_soon">Coming Soon</option>
                    <option value="discontinued">Discontinued</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 2: Hero Banner -->
          <div
            :id="'sidebar-section-hero'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'hero' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('hero')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">2</span>
                <span class="text-xs font-bold text-slate-900">Hero Banner &amp; Judul Halaman</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.hero }" />
            </button>

            <div v-show="openSections.hero" class="p-4 border-t border-slate-100 space-y-3.5 bg-slate-50/40">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Gambar Latar Hero (Background Banner)</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="form.hero_image"
                    @input="updateField('hero_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/img/produk/hero-banner.webp"
                    class="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-[11px] font-mono outline-hidden shadow-2xs"
                  />
                  <button
                    type="button"
                    @click="openMedia('hero_image')"
                    class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer shrink-0 shadow-2xs"
                  >
                    Pilih File
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 3: Intro & Visual Produk -->
          <div
            :id="'sidebar-section-intro'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'intro' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('intro')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">3</span>
                <span class="text-xs font-bold text-slate-900">Intro &amp; Visual Utama Produk</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.intro }" />
            </button>

            <div v-show="openSections.intro" class="p-4 border-t border-slate-100 space-y-3.5 bg-slate-50/40">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Gambar Visual Utama (Side / Horizontal Image)</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="getFields().side_image || form.thumbnail || '/assets/roofing-walling/atap/ecoclip.png'"
                    @input="updateSubField('side_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/roofing-walling/atap/ecoclip.png"
                    class="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-[11px] font-mono outline-hidden shadow-2xs"
                  />
                  <button
                    type="button"
                    @click="openMedia('side_image')"
                    class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer shrink-0 shadow-2xs"
                  >
                    Pilih File
                  </button>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Series Badge (Pita Merah)</label>
                <input
                  :value="getFields().intro_badge || 'KENCANA Boltless Roofing Series'"
                  @input="updateSubField('intro_badge', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="KENCANA Boltless Roofing Series"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden text-xs shadow-2xs font-semibold"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Judul Heading Pengenalan</label>
                <input
                  :value="getFields().intro_heading || 'Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar'"
                  @input="updateSubField('intro_heading', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden font-bold text-xs shadow-2xs"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Deskripsi Lengkap Produk</label>
                <textarea
                  :value="form.description || 'Ecoclip hadir sebagai solusi atap baja ringan dan cladding modern dengan tampilan rapi dan estetik tanpa sekrup terbuka (boltless)...'"
                  @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
                  rows="4"
                  placeholder="Jelaskan profil produk..."
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden leading-relaxed text-xs shadow-2xs"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- SECTION 4: Anatomi & Showcase 3 Kartu -->
          <div
            :id="'sidebar-section-showcase'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'showcase' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('showcase')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">4</span>
                <span class="text-xs font-bold text-slate-900">Anatomi &amp; 3 Kartu Keunggulan Desain</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.showcase }" />
            </button>

            <div v-show="openSections.showcase" class="p-4 border-t border-slate-100 space-y-4 bg-slate-50/40">
              <div
                v-for="(item, idx) in showcaseItems"
                :key="item.id || idx"
                class="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2"
              >
                <div class="flex items-center justify-between">
                  <span class="font-bold text-slate-800 text-[11px]">Kartu {{ idx === 0 ? '1 (Besar Kiri)' : idx === 1 ? '2 (Kanan Atas)' : '3 (Kanan Bawah)' }}</span>
                  <input
                    :value="item.badge"
                    @input="updateShowcaseItem(idx, 'badge', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Badge (cth: Sistem Overlapping)"
                    class="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-bold outline-hidden"
                  />
                </div>
                <input
                  :value="item.title"
                  @input="updateShowcaseItem(idx, 'title', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Judul Kartu"
                  class="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-[11px] font-bold outline-hidden"
                />
                <textarea
                  :value="item.description"
                  @input="updateShowcaseItem(idx, 'description', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Penjelasan kartu..."
                  class="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] outline-hidden leading-relaxed"
                ></textarea>
                <div class="flex items-center gap-1.5">
                  <input
                    :value="item.image"
                    @input="updateShowcaseItem(idx, 'image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="URL Gambar"
                    class="flex-1 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-mono outline-hidden"
                  />
                  <button
                    type="button"
                    @click="openMedia('showcase', idx)"
                    class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] text-slate-700 font-bold cursor-pointer shrink-0"
                  >
                    Pilih
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 5: Technical Banner -->
          <div
            :id="'sidebar-section-tech_banner'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'tech_banner' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('tech_banner')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-xs">5</span>
                <span class="text-xs font-bold text-slate-900">Technical Banner &amp; Gambar Teknis</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.tech_banner }" />
            </button>

            <div v-show="openSections.tech_banner" class="p-4 border-t border-slate-100 space-y-3.5 bg-slate-50/40">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Teks Slogan / Quote Teknis</label>
                <textarea
                  :value="getFields().technical_banner_text || 'Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless)'"
                  @input="updateSubField('technical_banner_text', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden leading-relaxed text-xs shadow-2xs"
                ></textarea>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Gambar Teknis Blueprint / Skematik</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="getFields().technical_image || '/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png'"
                    @input="updateSubField('technical_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png"
                    class="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-[11px] font-mono outline-hidden shadow-2xs"
                  />
                  <button
                    type="button"
                    @click="openMedia('technical_image')"
                    class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer shrink-0 shadow-2xs"
                  >
                    Pilih
                  </button>
                </div>
              </div>

              <button
                type="button"
                @click="openTechnicalDrawing"
                class="w-full mt-2 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs transition"
              >
                <Maximize2 class="w-3.5 h-3.5 text-red-500" />
                <span>Buka Modal Gambar Teknis (Lightbox)</span>
              </button>
            </div>
          </div>

          <!-- SECTION 6: Spesifikasi & Warna (Radial Box) -->
          <div
            :id="'sidebar-section-specs'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'specs' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('specs')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-xs">6</span>
                <span class="text-xs font-bold text-slate-900">Spesifikasi, Metrik &amp; Warna Zinium</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.specs }" />
            </button>

            <div v-show="openSections.specs" class="p-4 border-t border-slate-100 space-y-4 bg-slate-50/40">
              <!-- 4-Metrics Bar -->
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-700">4 Kolom Metrik Utama (#B3000B)</span>
                  <button
                    type="button"
                    @click="addMetric"
                    class="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(m, mIdx) in metrics"
                    :key="mIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200 shadow-2xs"
                  >
                    <input
                      :value="m.label"
                      @input="updateMetric(mIdx, 'label', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Label"
                      class="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px] font-medium outline-hidden"
                    />
                    <input
                      :value="m.value"
                      @input="updateMetric(mIdx, 'value', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nilai"
                      class="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-red-700 text-[11px] outline-hidden font-bold"
                    />
                    <button
                      type="button"
                      @click="removeMetric(mIdx)"
                      class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Specs Table Rows -->
              <div class="space-y-2 pt-2 border-t border-slate-200/80">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-700">Tabel Spesifikasi Teknis</span>
                  <button
                    type="button"
                    @click="addSpec"
                    class="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah Baris
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(s, sIdx) in specs"
                    :key="sIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200 shadow-2xs"
                  >
                    <input
                      :value="s.label"
                      @input="updateSpec(sIdx, 'label', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Parameter"
                      class="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px] outline-hidden"
                    />
                    <input
                      :value="s.value"
                      @input="updateSpec(sIdx, 'value', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nilai Spek"
                      class="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-[11px] outline-hidden font-bold"
                    />
                    <button
                      type="button"
                      @click="removeSpec(sIdx)"
                      class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Color / Texture Swatches -->
              <div class="space-y-2 pt-2 border-t border-slate-200/80">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-700">Pilihan Warna Zinium</span>
                  <button
                    type="button"
                    @click="addColor"
                    class="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(c, cIdx) in colors"
                    :key="cIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200 shadow-2xs"
                  >
                    <input
                      :value="c.hex"
                      @input="updateColor(cIdx, 'hex', ($event.target as HTMLInputElement).value)"
                      type="color"
                      class="w-7 h-7 rounded border border-slate-300 bg-transparent cursor-pointer shrink-0"
                    />
                    <input
                      :value="c.name"
                      @input="updateColor(cIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Warna"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px] outline-hidden font-medium"
                    />
                    <input
                      :value="c.code || ''"
                      @input="updateColor(cIdx, 'code', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Kode"
                      class="w-16 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-mono outline-hidden"
                    />
                    <button
                      type="button"
                      @click="removeColor(cIdx)"
                      class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- 3D Model & 2D Render Image Options -->
              <div class="space-y-2.5 pt-2 border-t border-slate-200/80">
                <span class="text-[11px] font-bold text-slate-700">Visual 3D &amp; 2D Produk</span>
                <div class="space-y-1">
                  <label class="block text-[10px] font-semibold text-slate-600">Model 3D (.glb file)</label>
                  <div class="flex items-center gap-1.5">
                    <input
                      :value="getFields().model3d_url || '/assets/roofing-walling/atap/ecoclip-690.glb'"
                      @input="updateSubField('model3d_url', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="/assets/.../ecoclip-690.glb"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[10px] font-mono outline-hidden"
                    />
                    <button
                      type="button"
                      @click="openMedia('model3d_url')"
                      class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] text-slate-700 font-bold cursor-pointer shrink-0"
                    >
                      Pilih
                    </button>
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[10px] font-semibold text-slate-600">Foto Render 2D Produk</label>
                  <div class="flex items-center gap-1.5">
                    <input
                      :value="getFields().spec_image || '/assets/roofing-walling/atap/ecoclip.png'"
                      @input="updateSubField('spec_image', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="/assets/.../ecoclip.png"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[10px] font-mono outline-hidden"
                    />
                    <button
                      type="button"
                      @click="openMedia('spec_image')"
                      class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] text-slate-700 font-bold cursor-pointer shrink-0"
                    >
                      Pilih
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 7: Fitur & Keunggulan -->
          <div
            :id="'sidebar-section-features'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'features' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('features')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs">7</span>
                <span class="text-xs font-bold text-slate-900">7 Fitur &amp; Keunggulan Produk</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.features }" />
            </button>

            <div v-show="openSections.features" class="p-4 border-t border-slate-100 space-y-3 bg-slate-50/40">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addFeature"
                  class="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Keunggulan
                </button>
              </div>

              <div class="space-y-2.5">
                <div
                  v-for="(f, fIdx) in features"
                  :key="fIdx"
                  class="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2"
                >
                  <div class="flex items-center justify-between gap-2">
                    <select
                      :value="f.icon || 'ShieldCheck'"
                      @change="updateFeature(fIdx, 'icon', ($event.target as HTMLSelectElement).value)"
                      class="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-bold outline-hidden"
                    >
                      <option v-for="ic in POPULAR_ICONS" :key="ic" :value="ic">{{ ic }}</option>
                    </select>
                    <button
                      type="button"
                      @click="removeFeature(fIdx)"
                      class="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    :value="f.title"
                    @input="updateFeature(fIdx, 'title', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Judul Keunggulan"
                    class="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-[11px] font-bold outline-hidden"
                  />
                  <textarea
                    :value="f.description"
                    @input="updateFeature(fIdx, 'description', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Penjelasan keunggulan produk..."
                    class="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] outline-hidden leading-relaxed"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 8: Pilihan Tipe / Varian Profil -->
          <div
            :id="'sidebar-section-variants'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'variants' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('variants')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold text-xs">8</span>
                <span class="text-xs font-bold text-slate-900">Pilihan Tipe Ecoclip ({{ variants.length }})</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.variants }" />
            </button>

            <div v-show="openSections.variants" class="p-4 border-t border-slate-100 space-y-3 bg-slate-50/40">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addVariant"
                  class="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Varian Profil
                </button>
              </div>

              <div class="space-y-2.5">
                <div
                  v-for="(v, vIdx) in variants"
                  :key="vIdx"
                  class="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 relative group"
                >
                  <div class="flex items-center justify-between gap-1.5">
                    <input
                      :value="v.name"
                      @input="updateVariant(vIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Varian (cth: Ecoclip 690)"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-[11px] font-bold outline-hidden"
                    />
                    <input
                      :value="v.code"
                      @input="updateVariant(vIdx, 'code', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Kode"
                      class="w-24 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-red-600 text-[10px] font-mono font-bold outline-hidden"
                    />
                    <button
                      type="button"
                      @click="removeVariant(vIdx)"
                      class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      title="Hapus Varian"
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
                      class="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-800 text-[10px] outline-hidden font-medium"
                    />
                    <input
                      :value="v.tinggi_gelombang"
                      @input="updateVariant(vIdx, 'tinggi_gelombang', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Tinggi Gelombang (cth: 37 mm)"
                      class="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-800 text-[10px] outline-hidden font-medium"
                    />
                  </div>
                  <textarea
                    :value="v.aplikasi"
                    @input="updateVariant(vIdx, 'aplikasi', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Rekomendasi aplikasi..."
                    class="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[10px] outline-hidden leading-relaxed"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 9: Aksesoris Penunjang -->
          <div
            :id="'sidebar-section-accessories'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'accessories' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('accessories')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-xs">9</span>
                <span class="text-xs font-bold text-slate-900">Aksesoris &amp; Komponen Kompatibel ({{ accessories.length }})</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.accessories }" />
            </button>

            <div v-show="openSections.accessories" class="p-4 border-t border-slate-100 space-y-3 bg-slate-50/40">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addAccessory"
                  class="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Aksesoris
                </button>
              </div>

              <div class="space-y-3">
                <div
                  v-for="(a, aIdx) in accessories"
                  :key="aIdx"
                  class="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 relative"
                >
                  <div class="flex items-center justify-between gap-1.5">
                    <input
                      :value="a.name"
                      @input="updateAccessory(aIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Aksesoris"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-[11px] font-bold outline-hidden"
                    />
                    <input
                      :value="a.badge || ''"
                      @input="updateAccessory(aIdx, 'badge', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Badge Tag"
                      class="w-28 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-amber-700 text-[10px] font-bold outline-hidden"
                    />
                    <button
                      type="button"
                      @click="removeAccessory(aIdx)"
                      class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      title="Hapus Aksesoris"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <input
                    :value="a.subtitle || ''"
                    @input="updateAccessory(aIdx, 'subtitle', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Subtitle / Keterangan"
                    class="w-full px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-700 text-[10px] outline-hidden font-medium"
                  />

                  <textarea
                    :value="a.description || ''"
                    @input="updateAccessory(aIdx, 'description', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Deskripsi fungsi komponen..."
                    class="w-full px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[10px] outline-hidden leading-relaxed"
                  ></textarea>

                  <div class="flex items-center gap-1.5">
                    <input
                      :value="a.image || ''"
                      @input="updateAccessory(aIdx, 'image', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="URL Gambar Aksesoris"
                      class="flex-1 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-mono outline-hidden"
                    />
                    <button
                      type="button"
                      @click="openMedia('accessories', aIdx)"
                      class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] text-slate-700 font-bold cursor-pointer shrink-0"
                    >
                      Pilih
                    </button>
                  </div>

                  <!-- Specs for this accessory -->
                  <div class="space-y-1.5 pt-2 border-t border-slate-100">
                    <div class="flex items-center justify-between">
                      <span class="text-[10px] font-bold text-slate-600">Spesifikasi Komponen</span>
                      <button
                        type="button"
                        @click="addAccessorySpec(aIdx)"
                        class="text-[9px] text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus class="w-2.5 h-2.5" /> Baris
                      </button>
                    </div>
                    <div
                      v-for="(spec, sIdx) in a.specs"
                      :key="sIdx"
                      class="flex items-center gap-1"
                    >
                      <input
                        :value="spec.label"
                        @input="updateAccessorySpec(aIdx, sIdx, 'label', ($event.target as HTMLInputElement).value)"
                        type="text"
                        placeholder="Label"
                        class="w-24 px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[9px] text-slate-600 outline-hidden font-semibold"
                      />
                      <input
                        :value="spec.value"
                        @input="updateAccessorySpec(aIdx, sIdx, 'value', ($event.target as HTMLInputElement).value)"
                        type="text"
                        placeholder="Nilai"
                        class="flex-1 px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[9px] text-slate-800 outline-hidden"
                      />
                      <button
                        type="button"
                        @click="removeAccessorySpec(aIdx, sIdx)"
                        class="text-slate-300 hover:text-rose-500 p-0.5 cursor-pointer"
                      >
                        <Trash2 class="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 10: Video & Cara Pasang -->
          <div
            :id="'sidebar-section-video'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'video' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('video')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-xs">10</span>
                <span class="text-xs font-bold text-slate-900">Video &amp; Panduan Pemasangan</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.video }" />
            </button>

            <div v-show="openSections.video" class="p-4 border-t border-slate-100 space-y-3.5 bg-slate-50/40">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">URL YouTube Video Tutorial</label>
                <input
                  :value="getFields().video_url || 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'"
                  @input="updateSubField('video_url', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-[11px] font-mono outline-hidden shadow-2xs"
                />
              </div>

              <!-- Installation steps -->
              <div class="space-y-2 pt-2 border-t border-slate-200/80">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-700">Langkah Pemasangan ({{ steps.length }})</span>
                  <button
                    type="button"
                    @click="addStep"
                    class="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(st, stIdx) in steps"
                    :key="stIdx"
                    class="flex items-start gap-2 p-2 bg-white rounded-xl border border-slate-200 shadow-2xs"
                  >
                    <span class="w-5 h-5 rounded-full bg-red-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {{ stIdx + 1 }}
                    </span>
                    <textarea
                      :value="st"
                      @input="updateStep(stIdx, ($event.target as HTMLTextAreaElement).value)"
                      rows="2"
                      placeholder="Instruksi langkah..."
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px] outline-hidden leading-relaxed"
                    ></textarea>
                    <button
                      type="button"
                      @click="removeStep(stIdx)"
                      class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div class="space-y-1 pt-2 border-t border-slate-200/80">
                <label class="block text-[11px] font-bold text-slate-700">Catatan Peringatan Instalasi</label>
                <textarea
                  :value="getFields().installation_warning || 'Pastikan penggunaan sekrup dan fixing strap asli KENCANA untuk menjamin ketahanan terhadap kebocoran dan garansi produk.'"
                  @input="updateSubField('installation_warning', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Peringatan penting..."
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden leading-relaxed text-xs shadow-2xs"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- SECTION 11: Kontak & SEO -->
          <div
            :id="'sidebar-section-cta_seo'"
            class="bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden"
            :class="activeEditingSection === 'cta_seo' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'"
          >
            <button
              type="button"
              @click="toggleSection('cta_seo')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">11</span>
                <span class="text-xs font-bold text-slate-900">WhatsApp, Brosur PDF &amp; SEO</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.cta_seo }" />
            </button>

            <div v-show="openSections.cta_seo" class="p-4 border-t border-slate-100 space-y-3.5 bg-slate-50/40">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Nomor WhatsApp Konsultasi</label>
                <input
                  :value="form.whatsapp_number || '6281131158222'"
                  @input="updateField('whatsapp_number', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="6281131158222"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 font-mono outline-hidden text-xs shadow-2xs"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Tautan Brosur PDF</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="form.brochure_pdf || '/assets/pdf/katalog-ecoclip.pdf'"
                    @input="updateField('brochure_pdf', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/pdf/katalog-ecoclip.pdf"
                    class="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-[11px] font-mono outline-hidden shadow-2xs"
                  />
                  <button
                    type="button"
                    @click="openMedia('brochure_pdf')"
                    class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer shrink-0 shadow-2xs"
                  >
                    File
                  </button>
                </div>
              </div>

              <div class="space-y-1 pt-2 border-t border-slate-200/80">
                <label class="block text-[11px] font-bold text-slate-700">Tagline Pre-Footer</label>
                <input
                  :value="getFields().prefooter_tagline || 'Membangun Negeri'"
                  @input="updateSubField('prefooter_tagline', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Membangun Negeri"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden text-xs shadow-2xs"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">Heading Pre-Footer</label>
                <input
                  :value="getFields().prefooter_heading || 'Bersama KENCANA'"
                  @input="updateSubField('prefooter_heading', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Bersama KENCANA"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden text-xs shadow-2xs"
                />
              </div>

              <div class="space-y-1 pt-2 border-t border-slate-200/80">
                <label class="block text-[11px] font-bold text-slate-700">SEO Meta Title</label>
                <input
                  :value="form.seo_title"
                  @input="updateField('seo_title', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Ecoclip (690 & 1000) - Kencana"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden text-xs shadow-2xs"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">SEO Meta Description</label>
                <textarea
                  :value="form.meta_description"
                  @input="updateField('meta_description', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Deskripsi produk untuk Google Search..."
                  class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 outline-hidden leading-relaxed text-xs shadow-2xs"
                ></textarea>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- ─── RIGHT: LIVE VISUAL CANVAS (100% PERSIS SEPERTI SCREENSHOT FRONTEND) ─── -->
      <main
        id="canvas-viewport-container"
        class="flex-1 bg-slate-200/90 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center select-text custom-scrollbar scroll-smooth relative"
      >
        <!-- Canvas Frame Floating Notice -->
        <div class="mb-3 px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-300/80 shadow-xs text-[11px] font-semibold text-slate-600 flex items-center gap-2 sticky top-0 z-30">
          <MousePointerClick class="w-3.5 h-3.5 text-red-600 animate-pulse" />
          <span>Klik komponen di canvas untuk mengedit langsung di panel kiri</span>
          <span class="text-slate-300">•</span>
          <span class="text-slate-500 font-mono text-[10px]">Scroll ke bawah untuk melihat seluruh halaman</span>
        </div>

        <!-- Visual Canvas Wrapper (Adapts to Device Mode) -->
        <div
          class="transition-all duration-300 bg-white text-slate-800 shadow-2xl relative w-full mb-12"
          :class="{
            'max-w-5xl rounded-2xl border border-slate-300/90 overflow-visible': deviceMode === 'desktop',
            'w-[768px] rounded-3xl border-8 border-slate-800 shadow-slate-900/60 overflow-visible': deviceMode === 'tablet',
            'w-[375px] rounded-[40px] border-[10px] border-slate-800 shadow-slate-900/60 overflow-visible': deviceMode === 'mobile',
          }"
        >
          <!-- Mock Browser / Mobile Header -->
          <div
            v-if="deviceMode === 'desktop'"
            class="h-9 bg-slate-100 border-b border-slate-200/90 px-4 flex items-center justify-between text-[11px] text-slate-500 shrink-0 rounded-t-2xl"
          >
            <div class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            </div>
            <div class="px-4 py-1 rounded-md bg-white border border-slate-200 font-mono text-[10px] text-slate-600 flex items-center gap-1.5 shadow-2xs">
              <span>https://kencana.id/detail-produk-roofingwailing-atap-ecolip</span>
            </div>
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Frontend View</span>
          </div>

          <div
            v-else-if="deviceMode === 'mobile'"
            class="h-6 bg-slate-800 flex items-center justify-center relative shrink-0 rounded-t-[30px]"
          >
            <div class="w-24 h-3.5 bg-slate-950 rounded-b-xl"></div>
          </div>

          <!-- ═══════════════════════════════════════════════════════════ -->
          <!-- 100% PERSIS TAMPILAN FRONTEND ECOLIP DARI SCREENSHOT -->
          <!-- ═══════════════════════════════════════════════════════════ -->
          <div class="bg-white min-h-[800px] text-slate-800 font-sans antialiased overflow-hidden">
            <!-- 0. FRONTEND WEBSITE NAVBAR MOCKUP -->
            <div class="w-full bg-white/95 border-b border-slate-100 py-3.5 px-6 sm:px-10 flex items-center justify-between text-xs font-semibold text-slate-700">
              <div class="flex items-center gap-2">
                <span class="text-base font-black tracking-tighter text-[#E31E24]">KENCANA</span>
                <span class="text-[9px] bg-red-600 text-white font-extrabold px-1 rounded">35</span>
              </div>
              <div class="hidden sm:flex items-center gap-5 text-[11px] text-slate-600">
                <span class="hover:text-red-600 transition">Home</span>
                <span class="hover:text-red-600 transition">Tentang Kami</span>
                <span class="text-[#E31E24] font-bold">Produk</span>
                <span class="hover:text-red-600 transition">Berita &amp; Artikel</span>
                <span class="hover:text-red-600 transition">Hubungi Kami</span>
              </div>
              <span class="text-[11px] font-bold text-slate-500">ID / EN</span>
            </div>

            <!-- 1. HERO BANNER WITH BREADCRUMBS & TITLE (Matching ProductHeroBanner.vue) -->
            <header
              @click="focusSection('hero')"
              class="relative w-full overflow-hidden flex flex-col justify-between min-h-[380px] sm:min-h-[500px] pt-16 pb-16 bg-slate-900 group cursor-pointer transition-all hover:ring-4 hover:ring-red-500/80 hover:ring-inset"
              title="Klik untuk mengedit Hero Banner"
            >
              <!-- Hover Edit Badge -->
              <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-lg">
                  <Edit3 class="w-3.5 h-3.5" />
                  <span>Edit Hero Banner</span>
                </span>
              </div>

              <!-- Background image full cover (From Screenshot: banner with customer & technician) -->
              <img
                :src="form.hero_image || '/assets/img/galvaniss.webp'"
                alt=""
                class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
              />
              <!-- Figma overlay: #00000066 (40% black overlay) -->
              <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

              <div class="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-8 flex flex-col h-full justify-between">
                <!-- Breadcrumb Pill Badge (Authentic Frontend Style) -->
                <div>
                  <nav
                    aria-label="Breadcrumb"
                    class="inline-flex flex-wrap items-center px-4 py-2 sm:px-6 sm:py-2.5 rounded-full border border-white/80 bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-medium shadow-xs"
                  >
                    <span>Produk</span>
                    <span class="mx-1.5 text-white/60">/</span>
                    <span>Roofing &amp; Walling</span>
                    <span class="mx-1.5 text-white/60">/</span>
                    <span>Atap</span>
                    <span class="mx-1.5 text-white/60">/</span>
                    <span class="text-white font-bold truncate">
                      {{ form.name || 'Ecoclip (690 & 1000)' }}
                    </span>
                  </nav>
                </div>

                <!-- Main Product Title (Centered in the hero, drop-shadow) -->
                <div class="my-auto py-10 sm:py-16 text-center px-2">
                  <h1 class="text-3xl sm:text-5xl md:text-6xl font-normal text-white tracking-normal leading-tight drop-shadow-md">
                    {{ form.name || 'Ecoclip (690 & 1000)' }}
                  </h1>
                </div>
              </div>
            </header>

            <!-- 2. INTRO SECTION (Matching EcoclipIntroSection.vue) -->
            <section
              @click="focusSection('intro')"
              class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 text-center overflow-hidden border-b border-slate-100 group cursor-pointer transition-all hover:ring-4 hover:ring-red-500/80 hover:ring-inset relative"
              title="Klik untuk mengedit Intro & Gambar Produk"
            >
              <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-lg">
                  <Edit3 class="w-3.5 h-3.5" />
                  <span>Edit Intro &amp; Gambar</span>
                </span>
              </div>

              <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <!-- Centered Standing Product Visual (Clean, Seamless, No Box) -->
                <div class="flex justify-center items-center mb-6">
                  <img
                    :src="getFields().side_image || form.thumbnail || '/assets/roofing-walling/atap/ecoclip.png'"
                    :alt="form.name || 'Ecoclip KENCANA'"
                    class="w-auto h-[220px] sm:h-[300px] md:h-[360px] object-contain transition-transform duration-500 hover:scale-105"
                  />
                </div>

                <!-- Professional Company Profile Heading & Description -->
                <div class="max-w-3xl mx-auto space-y-3 px-2">
                  <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
                    <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                    {{ getFields().intro_badge || 'KENCANA Boltless Roofing Series' }}
                  </div>

                  <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                    {{ getFields().intro_heading || 'Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar' }}
                  </h2>

                  <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
                    {{ form.description || 'Ecoclip hadir sebagai solusi atap baja ringan dan cladding modern dengan tampilan rapi dan estetik tanpa sekrup terbuka (boltless). Sistem pengikatan tersembunyi (concealed fixing) serta penjepitan (fixing strap) memperkuat pemasangan dan meningkatkan ketahanan terhadap kebocoran serta beban angin tinggi.' }}
                  </p>
                </div>
              </div>
            </section>

            <!-- 3. INTERACTIVE FEATURE SHOWCASE SECTION (THE 3 CARDS FROM SCREENSHOT) -->
            <section
              @click="focusSection('showcase')"
              class="w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-16 border-b border-slate-200/70 group cursor-pointer transition-all hover:ring-4 hover:ring-red-500/80 hover:ring-inset relative"
              title="Klik untuk mengedit 3 Kartu Keunggulan Desain"
            >
              <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-lg">
                  <Edit3 class="w-3.5 h-3.5" />
                  <span>Edit 3 Kartu Anatomi</span>
                </span>
              </div>

              <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
                <!-- Section Header -->
                <div class="text-center max-w-xl mx-auto mb-8 sm:mb-12 space-y-1">
                  <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block">
                    Teknologi &amp; Anatomi Produk
                  </span>
                  <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Keunggulan Struktur &amp; Desain Ecoclip KENCANA
                  </h3>
                </div>

                <!-- 2-Column Grid: Featured Large Card (Left 7 cols) + 2 Stacked Cards (Right 5 cols) -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch max-w-5xl mx-auto">
                  <!-- Featured Card: Overlapping Boltless (Left 7 cols) -->
                  <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col justify-between">
                    <div class="relative w-full aspect-[16/10] flex items-center justify-center overflow-hidden mb-6 bg-transparent rounded-xl p-2">
                      <img
                        :src="showcaseItems[0].image"
                        :alt="showcaseItems[0].title"
                        class="w-full h-full object-contain"
                      />
                    </div>
                    <div class="space-y-2">
                      <span class="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100/80 inline-block">
                        {{ showcaseItems[0].badge }}
                      </span>
                      <h4 class="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                        {{ showcaseItems[0].title }}
                      </h4>
                      <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                        {{ showcaseItems[0].description }}
                      </p>
                    </div>
                  </div>

                  <!-- Stacked Cards: Fixing Strap & Low Slope (Right 5 cols) -->
                  <div class="lg:col-span-5 flex flex-col gap-6 justify-between">
                    <!-- Card 2: Fixing Strap -->
                    <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between flex-1">
                      <div class="relative w-full h-[120px] sm:h-[140px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                        <img
                          :src="showcaseItems[1].image"
                          :alt="showcaseItems[1].title"
                          class="w-full h-full object-contain"
                        />
                      </div>
                      <div class="space-y-1.5">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100 inline-block">
                          {{ showcaseItems[1].badge }}
                        </span>
                        <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                          {{ showcaseItems[1].title }}
                        </h4>
                        <p class="text-xs text-slate-600 leading-relaxed font-normal">
                          {{ showcaseItems[1].description }}
                        </p>
                      </div>
                    </div>

                    <!-- Card 3: Bebas Pelubangan Baut -->
                    <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between flex-1">
                      <div class="relative w-full h-[120px] sm:h-[140px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                        <img
                          :src="showcaseItems[2].image"
                          :alt="showcaseItems[2].title"
                          class="w-full h-full object-contain"
                        />
                      </div>
                      <div class="space-y-1.5">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-100 inline-block">
                          {{ showcaseItems[2].badge }}
                        </span>
                        <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                          {{ showcaseItems[2].title }}
                        </h4>
                        <p class="text-xs text-slate-600 leading-relaxed font-normal">
                          {{ showcaseItems[2].description }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- 4. TECHNICAL BANNER SECTION (Matching EcoclipTechnicalBanner.vue) -->
            <section
              @click="focusSection('tech_banner')"
              class="relative w-full min-h-[300px] sm:min-h-[360px] bg-cover bg-center flex items-center overflow-hidden group cursor-pointer transition-all hover:ring-4 hover:ring-red-500/80 hover:ring-inset"
              style="background-image: url('/assets/img/galvaniss.webp'); background-color: #1e293b;"
              title="Klik untuk mengedit Technical Banner"
            >
              <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-lg">
                  <Edit3 class="w-3.5 h-3.5" />
                  <span>Edit Quote Teknis</span>
                </span>
              </div>

              <!-- Directional gradient: strong left for text contrast, clear on the right -->
              <div class="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent"></div>

              <div class="relative z-10 w-full max-w-[1246px] mx-auto px-6 sm:px-12 py-10">
                <div class="max-w-lg space-y-4">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-px bg-white/60"></span>
                    <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                      Kualitas &amp; Presisi
                    </span>
                  </div>

                  <h3 class="text-lg sm:text-2xl font-bold text-white leading-snug">
                    {{ getFields().technical_banner_text || 'Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless)' }}
                  </h3>

                  <div class="pt-2">
                    <button
                      type="button"
                      @click.stop="openTechnicalDrawing"
                      class="inline-flex items-center gap-2.5 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-[#696969] bg-white hover:bg-slate-50 active:bg-slate-100 shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus:outline-none"
                      title="Klik untuk membuka gambar teknis spesifikasi blueprint"
                    >
                      <span>Gambar Teknis</span>
                      <div class="flex items-center text-[#696969]">
                        <ChevronRight :size="16" class="-mr-1.5 stroke-[2.5]" />
                        <ChevronRight :size="16" class="stroke-[2.5]" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <!-- 5. STICKY RED NAVIGATION BAR (Matching ProductStickyNav.vue) -->
            <div class="w-full bg-[#E31E24] text-white py-2 sm:py-2.5 px-4 sticky top-0 z-20 flex justify-center shadow-md">
              <div class="inline-flex items-center gap-2 sm:gap-6 text-xs sm:text-sm font-bold text-white overflow-x-auto max-w-full">
                <button
                  v-for="sec in navSections"
                  :key="sec.id"
                  type="button"
                  @click.stop="scrollToCanvasSection(sec.id)"
                  class="px-3 py-1.5 rounded-xl transition-all duration-200 cursor-pointer focus:outline-none text-center"
                  :class="activeNavSection === sec.id
                    ? 'bg-white/20 text-white font-extrabold scale-105 border-b-2 border-white'
                    : 'text-white/85 hover:text-white hover:bg-white/10 font-semibold'"
                >
                  {{ sec.label }}
                </button>
              </div>
            </div>

            <!-- 6. UNIFIED SPECIFICATIONS & FEATURES RADIAL BOX (Matching Screenshot) -->
            <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
              <div
                id="canvas-section-spesifikasi"
                @click="focusSection('specs')"
                class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs space-y-8 group cursor-pointer transition-all hover:ring-4 hover:ring-red-500/80 hover:ring-inset relative scroll-mt-20"
                style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
                title="Klik untuk mengedit Spesifikasi, Metrik & Warna"
              >
                <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                  <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-lg">
                    <Edit3 class="w-3.5 h-3.5" />
                    <span>Edit Spesifikasi &amp; Warna</span>
                  </span>
                </div>

                <!-- Key Metrics 4-Column Bar at Top (#B3000B Font) -->
                <div class="bg-slate-50/70 rounded-xl border border-slate-200/80 p-3.5 sm:p-4">
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
                    <div
                      v-for="(metric, idx) in metrics"
                      :key="metric.label"
                      class="flex flex-col justify-center text-center px-3"
                      :class="idx > 0 ? 'pt-2 md:pt-0' : ''"
                    >
                      <span class="text-[11px] sm:text-xs font-medium text-slate-500 mb-0.5">
                        {{ metric.label }}
                      </span>
                      <span class="text-sm sm:text-base lg:text-lg font-bold text-[#B3000B] tracking-tight">
                        {{ metric.value }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- 2-Column: 3D Model / Render Visual (Left) + Specifications Table & Colors (Right) -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                  <!-- Left: Interactive 3D Model / 2D Render Container -->
                  <div class="relative w-full aspect-[4/3] rounded-2xl bg-white border border-slate-100 flex flex-col items-center justify-center p-3 sm:p-4 shadow-xs overflow-hidden">
                    <!-- View Mode Switcher -->
                    <div class="absolute top-3 left-3 z-10 flex items-center bg-slate-100/90 backdrop-blur-xs p-1 rounded-xl border border-slate-200 shadow-2xs">
                      <button
                        type="button"
                        @click.stop="visualViewMode = '3d'"
                        class="px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                        :class="visualViewMode === '3d' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
                      >
                        <Box class="w-3 h-3" />
                        <span>3D Model 360°</span>
                      </button>
                      <button
                        type="button"
                        @click.stop="visualViewMode = '2d'"
                        class="px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                        :class="visualViewMode === '2d' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
                      >
                        <ImageIcon class="w-3 h-3" />
                        <span>Foto Render 2D</span>
                      </button>
                    </div>

                    <!-- 3D Model Viewer -->
                    <div v-if="visualViewMode === '3d'" class="w-full h-full pt-8 flex items-center justify-center relative">
                      <model-viewer
                        ref="modelViewerRef"
                        :src="model3dUrl"
                        loading="eager"
                        alt="3D Model Ecoclip KENCANA"
                        camera-controls
                        auto-rotate
                        auto-rotate-delay="1500"
                        rotation-per-second="18deg"
                        shadow-intensity="1"
                        shadow-softness="0.75"
                        exposure="1.08"
                        camera-orbit="40deg 60deg auto"
                        touch-action="pan-y"
                        class="w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
                        style="--poster-color: transparent;"
                      >
                        <div class="absolute bottom-2 right-2 z-10 flex items-center gap-1.5">
                          <button
                            type="button"
                            @click.stop="reset3dCamera"
                            class="w-7 h-7 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-xs border border-slate-200 flex items-center justify-center transition cursor-pointer"
                            title="Reset Sudut Pandang"
                          >
                            <RotateCcw :size="13" />
                          </button>
                          <button
                            type="button"
                            @click.stop="toggle3dFullscreen"
                            class="w-7 h-7 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-xs border border-slate-200 flex items-center justify-center transition cursor-pointer"
                            title="Layar Penuh"
                          >
                            <Maximize2 :size="14" />
                          </button>
                        </div>
                      </model-viewer>
                    </div>

                    <!-- 2D Product Render -->
                    <div v-else class="w-full h-full pt-8 flex items-center justify-center">
                      <img
                        :src="specImageUrl"
                        :alt="form.name || 'Ecoclip 690 KENCANA'"
                        class="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  </div>

                  <!-- Right: Parameters Table & Interactive Colors -->
                  <div class="space-y-5">
                    <!-- Specifications Parameters -->
                    <div class="space-y-1.5 bg-slate-50/80 p-4 rounded-xl border border-slate-200/70 text-xs sm:text-sm">
                      <div
                        v-for="(item, idx) in specs"
                        :key="item.label"
                        class="flex items-center justify-between py-1"
                        :class="idx > 0 ? 'border-t border-slate-200/60 pt-1.5' : ''"
                      >
                        <span class="text-slate-500 font-medium">{{ item.label }}:</span>
                        <span class="font-bold text-slate-800">{{ item.value }}</span>
                      </div>
                    </div>

                    <!-- Zinium Color Swatches Row -->
                    <div class="pt-2">
                      <div class="flex items-center gap-3 flex-wrap">
                        <span class="text-xs font-bold text-slate-700 shrink-0">Warna</span>
                        <div class="inline-flex items-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-1.5 shadow-inner">
                          <button
                            v-for="(c, cIdx) in colors"
                            :key="cIdx"
                            type="button"
                            @click.stop="previewSelectedColor = c"
                            class="w-5 h-5 sm:w-6 sm:h-6 rounded-full border transition-all cursor-pointer relative"
                            :class="previewSelectedColor?.name === c.name ? 'ring-2 ring-red-600 ring-offset-1 scale-110' : 'border-black/10 hover:scale-105'"
                            :style="{ backgroundColor: c.hex }"
                            :title="`${c.name} (${c.code || c.hex})`"
                          ></button>
                        </div>
                        <span v-if="previewSelectedColor" class="text-xs font-bold text-slate-700">
                          {{ previewSelectedColor.name }} {{ previewSelectedColor.code ? `(${previewSelectedColor.code})` : '' }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 7 Fitur & Keunggulan Cards in Pure HTML Typography with Modern Icons -->
                <div
                  id="canvas-section-fitur"
                  @click.stop="focusSection('features')"
                  class="pt-8 border-t border-slate-200/80 space-y-6 scroll-mt-20"
                >
                  <div class="text-center max-w-xl mx-auto space-y-1">
                    <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
                      Standar Keunggulan Kencana
                    </span>
                    <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      Fitur &amp; Keunggulan Ecoclip
                    </h3>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    <div
                      v-for="(item, idx) in features"
                      :key="item.id || idx"
                      class="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 flex flex-col justify-between hover:shadow-md hover:border-red-300 transition-all duration-300 group"
                      :class="idx === 6 ? 'sm:col-span-2 lg:col-span-1' : ''"
                    >
                      <div class="space-y-2">
                        <div class="w-8 h-8 rounded-lg bg-red-50 text-[#E31E24] flex items-center justify-center mb-1 font-bold">
                          <component :is="getFeatureIcon(item.icon)" class="w-4 h-4" />
                        </div>
                        <h4 class="text-sm font-bold text-slate-900 group-hover:text-[#E31E24] transition-colors leading-snug">
                          {{ item.title }}
                        </h4>
                        <p class="text-xs text-slate-500 leading-relaxed font-normal">
                          {{ item.description }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 7. PILIHAN TIPE ECOCLIP (Matching EcoclipTypes.vue) -->
              <section
                id="canvas-section-tipe"
                @click="focusSection('variants')"
                class="w-full py-6 scroll-mt-20 border-t border-slate-200/80 group cursor-pointer transition-all hover:ring-4 hover:ring-red-500/80 hover:ring-inset rounded-2xl relative p-4"
                title="Klik untuk mengedit Pilihan Tipe Ecoclip"
              >
                <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                  <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-lg">
                    <Edit3 class="w-3.5 h-3.5" />
                    <span>Edit Tipe Ecoclip</span>
                  </span>
                </div>

                <div class="space-y-8">
                  <!-- Section Header -->
                  <div class="text-center max-w-xl mx-auto space-y-1">
                    <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
                      Varian Modular
                    </span>
                    <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      Pilihan Tipe Ecoclip
                    </h2>
                    <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      Tersedia dalam varian ukuran lebar efektif untuk menyesuaikan bentang bangunan, kecepatan waktu perakitan, dan efisiensi anggaran proyek Anda.
                    </p>
                  </div>

                  <!-- Types Cards Grid -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto items-stretch">
                    <div
                      v-for="item in variants"
                      :key="item.name"
                      class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between hover:shadow-md transition-all group"
                    >
                      <div>
                        <div class="flex items-center justify-between gap-3 mb-4">
                          <span class="px-3 py-1 rounded-full bg-[#E31E24] text-white text-[11px] font-extrabold tracking-wider uppercase">
                            {{ item.code || item.name }}
                          </span>
                          <span class="text-xs font-semibold text-slate-500">
                            Standar SNI Zinium
                          </span>
                        </div>

                        <h3 class="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-[#E31E24] transition-colors mb-4">
                          {{ item.name }}
                        </h3>

                        <!-- Dimension Metrics Box -->
                        <div class="space-y-2.5 my-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                          <div class="flex items-center justify-between text-xs sm:text-sm">
                            <span class="text-slate-500 flex items-center gap-1.5 font-medium">
                              <Ruler class="w-4 h-4 text-slate-400" />
                              <span>Lebar Efektif:</span>
                            </span>
                            <span class="font-extrabold text-slate-900">{{ item.lebar_efektif || '690 mm' }}</span>
                          </div>
                          <div class="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-slate-200/60">
                            <span class="text-slate-500 flex items-center gap-1.5 font-medium">
                              <Layers class="w-4 h-4 text-slate-400" />
                              <span>Tinggi Gelombang:</span>
                            </span>
                            <span class="font-extrabold text-slate-900">{{ item.tinggi_gelombang || '37 mm' }}</span>
                          </div>
                        </div>

                        <div class="text-xs text-slate-600 leading-relaxed mt-4">
                          <strong class="text-slate-900 block mb-1">Aplikasi Rekomendasi:</strong>
                          {{ item.aplikasi }}
                        </div>
                      </div>

                      <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div class="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                          <CheckCircle2 class="w-4 h-4" />
                          <span>Presisi Teruji Boltless</span>
                        </div>
                        <a
                          :href="whatsappUrl"
                          target="_blank"
                          @click.stop
                          class="text-xs font-bold text-[#E31E24] hover:underline"
                        >
                          Konsultasi Proyek &raquo;
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 8. PRODUK & AKSESORIS PENUNJANG (Matching EcoclipAccessories.vue) -->
              <section
                id="canvas-section-aksesoris"
                @click="focusSection('accessories')"
                class="w-full py-8 scroll-mt-20 border-t border-slate-200/80 group cursor-pointer transition-all hover:ring-4 hover:ring-red-500/80 hover:ring-inset rounded-2xl relative p-4"
                title="Klik untuk mengedit Aksesoris"
              >
                <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                  <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-lg">
                    <Edit3 class="w-3.5 h-3.5" />
                    <span>Edit Aksesoris</span>
                  </span>
                </div>

                <div class="max-w-[1246px] mx-auto space-y-8">
                  <!-- Section Header -->
                  <div class="text-center max-w-xl mx-auto space-y-1">
                    <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
                      Komponen Kompatibel
                    </span>
                    <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      Produk &amp; Aksesoris Penunjang
                    </h2>
                    <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      Kelengkapan komponen pendukung resmi untuk pemasangan atap Ecoclip yang presisi, kedap air, dan tahan lama.
                    </p>
                  </div>

                  <!-- Cards Grid with Clean Photos & Specs -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto items-stretch">
                    <div
                      v-for="item in accessories"
                      :key="item.name"
                      class="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-md flex flex-col justify-between"
                    >
                      <!-- Product Photo -->
                      <div class="w-full h-40 bg-slate-50/70 flex items-center justify-center border-b border-slate-100 p-4">
                        <img
                          :src="item.image"
                          :alt="item.name"
                          class="max-h-[85%] max-w-[85%] object-contain"
                        />
                      </div>

                      <!-- Content -->
                      <div class="p-5 flex-1 flex flex-col justify-between">
                        <div class="space-y-1">
                          <span
                            v-if="item.badge"
                            class="inline-block px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold uppercase tracking-wider mb-1"
                          >
                            {{ item.badge }}
                          </span>
                          <h3 class="text-sm sm:text-base font-bold text-slate-900 tracking-tight leading-snug">
                            {{ item.name }}
                          </h3>
                          <p v-if="item.subtitle" class="text-[11px] font-medium text-slate-500">{{ item.subtitle }}</p>
                          <p v-if="item.description" class="text-xs text-slate-600 leading-relaxed font-normal pt-1">
                            {{ item.description }}
                          </p>
                        </div>

                        <!-- Specs Table in Pure HTML Code -->
                        <div v-if="item.specs && item.specs.length" class="pt-3 border-t border-slate-100 space-y-1.5 bg-slate-50/50 -mx-5 -mb-5 p-3 rounded-b-2xl mt-4">
                          <div
                            v-for="spec in item.specs"
                            :key="spec.label"
                            class="flex text-[11px] gap-2"
                          >
                            <span class="w-16 shrink-0 font-bold text-slate-500">
                              {{ spec.label }}:
                            </span>
                            <span class="font-semibold text-slate-800">
                              {{ spec.value }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 9. PANDUAN & VIDEO INSTALASI (Matching EcoclipInstallation.vue) -->
              <section
                id="canvas-section-instalasi"
                @click="focusSection('video')"
                class="w-full py-8 scroll-mt-20 border-t border-slate-200/80 group cursor-pointer transition-all hover:ring-4 hover:ring-red-500/80 hover:ring-inset rounded-2xl relative p-4"
                title="Klik untuk mengedit Video & Cara Pasang"
              >
                <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                  <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold shadow-lg">
                    <Edit3 class="w-3.5 h-3.5" />
                    <span>Edit Video &amp; Langkah Pasang</span>
                  </span>
                </div>

                <div class="max-w-[1246px] mx-auto space-y-8">
                  <!-- Section Title -->
                  <div class="text-center max-w-xl mx-auto space-y-1">
                    <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
                      Panduan &amp; Video Instalasi
                    </span>
                    <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      Petunjuk Pemasangan Ecoclip
                    </h2>
                    <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      Ikuti panduan resmi teknisi KENCANA untuk hasil perakitan atap boltless yang presisi, kedap air 100%, dan tahan terhadap badai angin.
                    </p>
                  </div>

                  <!-- Two-column layout: video + steps -->
                  <div class="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
                    <!-- Video (3/5 width on desktop) -->
                    <div class="lg:col-span-3">
                      <div class="relative w-full aspect-video rounded-2xl overflow-hidden shadow-md ring-1 ring-slate-200 bg-slate-900">
                        <iframe
                          :src="youtubeEmbedUrl"
                          title="Petunjuk Pemasangan Ecoclip KENCANA"
                          class="w-full h-full border-0 pointer-events-none"
                        ></iframe>
                      </div>
                    </div>

                    <!-- Steps summary (2/5 width on desktop) -->
                    <div class="lg:col-span-2 space-y-4">
                      <h3 class="text-base font-bold text-slate-900">
                        Tahapan Pemasangan Standar
                      </h3>
                      <ul class="space-y-3">
                        <li
                          v-for="(step, idx) in steps"
                          :key="idx"
                          class="flex items-start gap-3"
                        >
                          <span class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-[#E31E24] text-white text-xs font-bold mt-0.5">
                            {{ idx + 1 }}
                          </span>
                          <span class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                            {{ step }}
                          </span>
                        </li>
                      </ul>

                      <div class="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 space-y-1">
                        <div class="font-bold flex items-center gap-1.5">
                          <ShieldAlert class="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Penting untuk Diperhatikan</span>
                        </div>
                        <p class="text-[11px] leading-relaxed text-amber-700">
                          {{ getFields().installation_warning || 'Pastikan penggunaan sekrup dan fixing strap asli KENCANA untuk menjamin ketahanan terhadap kebocoran dan garansi produk.' }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </main>

            <!-- 10. PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA (Matching Screenshot) -->
            <section
              @click="focusSection('cta_seo')"
              class="w-full bg-[#C90000] overflow-hidden leading-none block mt-12 group cursor-pointer transition-all hover:ring-4 hover:ring-white hover:ring-inset relative"
              title="Klik untuk mengedit Banner Footer & WhatsApp"
            >
              <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-red-600 text-[11px] font-extrabold shadow-lg">
                  <Edit3 class="w-3.5 h-3.5" />
                  <span>Edit Footer CTA</span>
                </span>
              </div>

              <div class="w-full py-12 px-6 text-center text-white space-y-3">
                <span class="text-xs uppercase tracking-widest font-extrabold text-red-200">
                  {{ getFields().prefooter_tagline || 'Membangun Negeri' }}
                </span>
                <h3 class="text-2xl sm:text-4xl font-black text-white tracking-tight">
                  {{ getFields().prefooter_heading || 'Bersama KENCANA' }}
                </h3>
                <p class="text-xs sm:text-sm text-red-100 max-w-lg mx-auto leading-relaxed">
                  Solusi konstruksi atap spandek, genteng metal, dan rangka baja ringan terbaik dan terpercaya di Indonesia.
                </p>
                <div class="pt-2 flex items-center justify-center gap-3">
                  <a
                    :href="whatsappUrl"
                    target="_blank"
                    @click.stop
                    class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-slate-50 text-red-700 text-xs font-bold shadow-md cursor-pointer transition"
                  >
                    <MessageCircle class="w-4 h-4 text-emerald-600" />
                    <span>Konsultasi Proyek Sekarang</span>
                  </a>
                </div>
              </div>
            </section>

            <!-- 11. RED WEBSITE FOOTER MOCKUP (From Screenshot) -->
            <footer class="w-full bg-[#A80000] text-white py-10 px-6 sm:px-12 text-xs border-t border-red-700/50">
              <div class="max-w-[1240px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                <div class="space-y-3">
                  <div class="flex items-center gap-2">
                    <span class="text-lg font-black tracking-tighter text-white">KENCANA</span>
                    <span class="text-[10px] bg-white text-red-700 font-extrabold px-1.5 rounded">35</span>
                  </div>
                  <p class="text-[11px] text-red-100 leading-relaxed">
                    Produsen baja ringan berstandar SNI terkemuka di Indonesia dengan jaminan ketebalan pasti dan mutu teruji.
                  </p>
                </div>
                <div class="space-y-2 text-[11px] text-red-100">
                  <strong class="text-white block text-xs uppercase tracking-wider mb-1">Kantor Pusat</strong>
                  <p>Jl. Raya Surabaya - Mojokerto KM 19</p>
                  <p>Sidoarjo, Jawa Timur, Indonesia</p>
                </div>
                <div class="space-y-2 text-[11px] text-red-100">
                  <strong class="text-white block text-xs uppercase tracking-wider mb-1">Layanan Pelanggan</strong>
                  <p>Hotline: (031) 8981234</p>
                  <p>WhatsApp: 0811-3115-8222</p>
                  <p>Email: cs@kencana.id</p>
                </div>
                <div class="space-y-2 text-[11px] text-red-100">
                  <strong class="text-white block text-xs uppercase tracking-wider mb-1">Sertifikasi &amp; Garansi</strong>
                  <p>SNI BjLAS 4096:2007</p>
                  <p>SNI 8399:2017 Rangka Baja</p>
                  <p>&copy; 2026 PT Kencana Maju Bersama</p>
                </div>
              </div>
            </footer>
          </div>
        </div>

        <!-- Floating Back To Top Button -->
        <button
          type="button"
          @click="scrollCanvasTop"
          class="fixed bottom-6 right-8 z-30 p-2.5 rounded-full bg-slate-900/90 text-white hover:bg-red-600 shadow-xl border border-slate-700 transition cursor-pointer flex items-center justify-center group"
          title="Scroll ke atas canvas"
        >
          <ArrowUp class="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
        </button>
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

    <!-- Lightbox Modal: Gambar Teknis Spek Ecoclip Blueprint (Replicating TechnicalDrawingModal.vue) -->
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
          v-if="isTechnicalDrawingOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
          @click.self="closeTechnicalDrawing"
        >
          <!-- Modal Container -->
          <div class="relative w-full max-w-5xl max-h-[92vh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-700/20 animate-in fade-in zoom-in-95 duration-200">
            <!-- Header Bar -->
            <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div class="flex items-center space-x-2">
                <span class="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                <h3 class="text-sm sm:text-base font-bold tracking-tight">
                  Gambar Teknis Spek {{ form.name || 'Ecoclip (690 & 1000)' }} — KENCANA
                </h3>
              </div>

              <!-- Controls -->
              <div class="flex items-center space-x-2">
                <button
                  type="button"
                  @click="toggleTechnicalDrawingZoom"
                  class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  :title="isTechnicalDrawingZoomed ? 'Perkecil' : 'Perbesar'"
                >
                  <ZoomOut v-if="isTechnicalDrawingZoomed" :size="18" />
                  <ZoomIn v-else :size="18" />
                </button>

                <a
                  :href="technicalDrawingUrl"
                  :download="technicalDrawingUrl.split('/').pop() || 'spesifikasi-teknis.png'"
                  target="_blank"
                  class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Download Gambar"
                >
                  <Download :size="18" />
                </a>

                <button
                  type="button"
                  @click="closeTechnicalDrawing"
                  class="p-2 rounded-lg bg-red-600/90 hover:bg-red-600 text-white transition-colors cursor-pointer"
                  title="Tutup (Esc)"
                >
                  <X :size="18" />
                </button>
              </div>
            </div>

            <!-- Image Viewer Content -->
            <div class="flex-1 overflow-auto p-4 sm:p-6 bg-slate-100 flex items-center justify-center">
              <img
                :src="technicalDrawingUrl"
                :alt="form.name || 'Gambar Teknis Spesifikasi'"
                class="h-auto transition-all duration-300 select-none"
                :class="isTechnicalDrawingZoomed ? 'max-w-none w-[150%] cursor-zoom-out' : 'max-w-full max-h-[75vh] object-contain cursor-zoom-in'"
                @click="toggleTechnicalDrawingZoom"
              />
            </div>

            <!-- Footer Caption -->
            <div class="px-5 py-2.5 bg-slate-900/90 text-slate-300 text-[11px] sm:text-xs flex items-center justify-between">
              <span>PT Kencana Maju Bersama — Dokumen Teknis Resmi</span>
              <span class="text-slate-400">Klik gambar untuk zoom</span>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(226, 232, 240, 0.6);
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.6);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.9);
}
</style>
