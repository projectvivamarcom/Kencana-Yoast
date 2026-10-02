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
  PhoneCall, Check, Info, Maximize2, RotateCcw,
  Hammer, Flame, Home, Award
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
type SectionKey = 'basic' | 'hero' | 'intro' | 'tech_banner' | 'specs' | 'features' | 'variants' | 'accessories' | 'video' | 'cta_seo'
const openSections = ref<Record<SectionKey, boolean>>({
  basic: true,
  hero: true,
  intro: false,
  tech_banner: false,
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
  } else if (mediaTargetField.value === 'horizontal_image') {
    updateSubField('horizontal_image', url)
  } else if (mediaTargetField.value === 'technical_image') {
    updateSubField('technical_image', url)
  } else if (mediaTargetField.value === 'banner_bg_image') {
    updateSubField('banner_bg_image', url)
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
  'ShieldCheck', 'Layers', 'EyeOff', 'Droplets', 'Truck', 'Wind', 'Coins', 'CheckCircle2', 'Clock', 'Wrench', 'Hammer', 'Flame', 'Home', 'Award'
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

// ─── TEMPLATE PRESET LOADERS (ACCORDING TO FRONTEND CATEGORIES) ───

function applyCurrentTemplatePreset() {
  const t = activeTemplate.value
  if (t === 'roofing-visual') {
    applyRoofingPreset()
  } else if (t === 'structural-spec') {
    applyStructuralPreset()
  } else if (t === 'decorative-door') {
    applyDecorativeDoorPreset()
  } else if (t === 'insulation-tech') {
    applyInsulationPreset()
  } else {
    applyGeneralPreset()
  }
}

// 1. Roofing Visual Preset (e.g. Ecoclip / Spandek / Genteng)
function applyRoofingPreset() {
  const confirmApply = window.confirm('Terapkan template Atap & Penutup Dinding (Roofing Visual) pada produk ini?')
  if (!confirmApply) return

  updateField('name', props.form.name || 'Ecoclip (690 & 1000)')
  updateField('tagline', 'Atap Seam Lock Boltless Tanpa Lubang Sekrup Bebas Bocor Seumur Hidup')
  updateField('description', 'Inovasi atap sistem klem tersembunyi (concealed fixing) tanpa menembus lembaran atap dengan sekrup sehingga bebas risiko kebocoran 100%.')
  updateField('hero_image', '/assets/roofing-walling/atap/prod-ecoclip.png')
  updateField('thumbnail', '/assets/roofing-walling/atap/prod-ecoclip.png')
  updateField('whatsapp_number', '6281131158222')
  updateField('whatsapp_message', 'Halo Kencana, saya ingin konsultasi mengenai produk Atap Ecoclip')

  updateSubField('template_type', 'roofing-visual')
  updateSubField('badge', 'KENCANA ROOFING & WALLING SERIES')
  updateSubField('intro_heading', 'Inovasi Atap Seam Lock Bebas Pelubangan')
  updateSubField('sni_standard', 'SNI BjLAS 4096:2007')
  updateSubField('mockup_image', '/assets/roofing-walling/atap/prod-ecoclip.png')
  updateSubField('banner_text', 'Solusi atap bentang lebar dengan sistem interlocking klem bebas bocor')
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

// 2. Structural & Spesifikasi Preset (e.g. Kanal C / Reng / Hollow / Plafon / Decking)
function applyStructuralPreset() {
  const confirmApply = window.confirm('Terapkan template Rangka Baja Ringan & Struktural (Structural Spec) pada produk ini?')
  if (!confirmApply) return

  updateField('name', props.form.name || 'Kanal C (Truss 75)')
  updateField('tagline', 'Rangka Baja Ringan Berprofil Kaku dengan Ketebalan Pasti #TidakTipuTipu')
  updateField('description', 'Kanal C KENCANA hadir sebagai solusi rangka atap baja ringan dan kuda-kuda bangunan dengan ketebalan pasti, rusuk pengaku paten, serta ketahanan tinggi terhadap karat bersertifikat SNI 8399:2017.')
  updateField('hero_image', '/assets/img/galvaniss.webp')
  updateField('thumbnail', '/assets/struktural/Group-48096767-scaled.png')
  updateField('whatsapp_number', '6281131158222')
  updateField('whatsapp_message', 'Halo Kencana, saya ingin konsultasi mengenai produk Rangka Baja Kanal C')

  updateSubField('template_type', 'structural-spec')
  updateSubField('badge', 'KENCANA STRUCTURAL TRUSS SERIES')
  updateSubField('intro_heading', 'Rangka Baja Ringan Kuat, Presisi, dan Anti Rayap')
  updateSubField('sni_standard', 'SNI 8399:2017 Profil Rangka')
  updateSubField('horizontal_image', '/assets/struktural/Group-48096767-scaled.png')
  updateSubField('mockup_image', '/assets/struktural/Group-48096767-scaled.png')
  updateSubField('banner_text', 'Ketebalan baja pasti berstandar SNI 8399:2017 menjamin integritas struktur kuda-kuda bangunan Anda')

  updateSubField('metrics', [
    { label: 'Tinggi Profil', value: '75 mm (C75)' },
    { label: 'Mutu Baja', value: 'High Tensile G550' },
    { label: 'Lapisan Karat', value: 'Zinium AZ100' },
    { label: 'Panjang Batang', value: '6.00 Meter' }
  ])

  updateSubField('specs', [
    { label: 'Standar Mutu', value: 'SNI 8399:2017' },
    { label: 'Kuat Tarik Leleh', value: '5.500 kg/cm² (G550)' },
    { label: 'Bahan Dasar', value: 'Baja Lapis Zinium (55% Al, 43.5% Zn)' },
    { label: 'Tebal Pilihan (TCT)', value: '0.65 mm, 0.70 mm, 0.75 mm, 1.00 mm' },
    { label: 'Lebar Flange', value: '35 mm' },
    { label: 'Lebar Lip', value: '6 mm - 7 mm' }
  ])

  updateSubField('colors', [
    { name: 'Natural Zinium Silver', hex: '#CBD5E0', code: 'ZN-01' }
  ])

  updateSubField('features', [
    { id: 'f1', icon: 'Hammer', title: 'Ketebalan Pasti #TidakTipuTipu', description: 'Ketebalan profil terukur presisi sesuai cap label tanpa pengurangan toleransi.' },
    { id: 'f2', icon: 'ShieldCheck', title: 'Baja Mutu Tinggi G550', description: 'Memiliki daya tahan beban lentur dan tarik sangat kuat untuk bentang lebar.' },
    { id: 'f3', icon: 'Layers', title: 'Rusuk Pengaku Embos Paten', description: 'Dilengkapi lekukan profil rusuk khusus pada badan profil guna menambah kekakuan.' },
    { id: 'f4', icon: 'Award', title: 'Anti Rayap & Anti Karat', description: 'Lapisan aluminium-zinc Zinium AZ100 melindungi baja dari karat hingga puluhan tahun.' }
  ])

  updateSubField('variants', [
    { name: 'Kanal C C75.100', code: 'C75-100', lebar_efektif: 'Tebal 1.00 mm', tinggi_gelombang: 'H: 75 mm', aplikasi: 'Bentang atap sangat lebar, bangunan gudang, dan struktur komersial.', image: '/assets/struktural/Group-48096767-scaled.png' },
    { name: 'Kanal C C75.75', code: 'C75-75', lebar_efektif: 'Tebal 0.75 mm', tinggi_gelombang: 'H: 75 mm', aplikasi: 'Standar kuda-kuda atap rumah tinggal modern bentang 6 - 12 meter.', image: '/assets/struktural/Group-48096767-scaled.png' },
    { name: 'Kanal C C75.70', code: 'C75-70', lebar_efektif: 'Tebal 0.70 mm', tinggi_gelombang: 'H: 75 mm', aplikasi: 'Rangka atap rumah tinggal ringan dan kanopi garasi.', image: '/assets/struktural/Group-48096767-scaled.png' },
    { name: 'Kanal C C75.65', code: 'C75-65', lebar_efektif: 'Tebal 0.65 mm', tinggi_gelombang: 'H: 75 mm', aplikasi: 'Batang pengisi (web bracing) kuda-kuda dan rangka sekunder.', image: '/assets/struktural/Group-48096767-scaled.png' }
  ])

  updateSubField('accessories', [
    { name: 'Self Drilling Screw SDS Truss', subtitle: 'Sekrup Baja Ruspert Anti Karat', badge: 'Ruspert Coating', description: 'Sekrup pengikat antar profil kanal C dengan kepala heksagonal kuat.', image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png' },
    { name: 'Dynabolt M8 / M10', subtitle: 'Jangkar Pengikat Kolom Ringbalk', badge: 'Heavy Anchor', description: 'Jangkar baja untuk mengunci tumpuan kuda-kuda pada balok beton gedung.', image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png' },
    { name: 'Reng Baja Ringan Kencana', subtitle: 'Dudukan Genteng Presisi', badge: 'Asimetris Zinium', description: 'Profil reng penopang genteng metal maupun genteng keramik.', image: '/assets/struktural/Group-48096767-scaled.png' }
  ])

  updateSubField('installation_steps', [
    'Rakit profil kanal C menjadi kuda-kuda segitiga di area bawah sesuai denah rencana atap.',
    'Kencangkan setiap titik pertemuan joint profil menggunakan minimal 2 - 3 baut SDS Truss.',
    'Angkat dan posisikan kuda-kuda di atas balok ringbalk, lalu kunci tumpuan dengan dynabolt.',
    'Pasang batang pengaku ikatan angin (bracing) dan pasang profil reng di atas punggung kanal C.'
  ])
}

// 3. Decorative & Door Preset (e.g. Pintu Baja Classic / PVC Ceiling)
function applyDecorativeDoorPreset() {
  const confirmApply = window.confirm('Terapkan template Dekoratif & Pintu pada produk ini?')
  if (!confirmApply) return

  updateField('name', props.form.name || 'Pintu Baja Classic Motif Kayu')
  updateField('tagline', 'Pintu Baja Modern Motif Serat Kayu Alami 100% Anti Rayap & Tahan Air')
  updateField('description', 'Pintu baja Kencana memadukan kemewahan tekstur serat kayu alami dengan ketangguhan baja lapis galvanis. Tidak akan melengkung, lapuk, atau dimakan rayap.')
  updateField('hero_image', '/assets/img/ceil.png')
  updateField('thumbnail', '/assets/img/ceiling-standing-trimmed.png')
  updateField('whatsapp_number', '6281131158222')
  updateField('whatsapp_message', 'Halo Kencana, saya ingin konsultasi mengenai produk Pintu Baja')

  updateSubField('template_type', 'decorative-door')
  updateSubField('badge', 'KENCANA DECORATIVE & DOOR ARCHITECTURE SERIES')
  updateSubField('intro_heading', 'Keindahan Serat Kayu dengan Ketangguhan Baja Mutu Tinggi')
  updateSubField('sni_standard', 'Tahan Cuaca Tropis')
  updateSubField('mockup_image', '/assets/img/ceiling-standing-trimmed.png')
  updateSubField('banner_text', 'Estetika kemewahan serat kayu berpadu dengan ketangguhan baja anti rayap seumur hidup')

  updateSubField('metrics', [
    { label: 'Tebal Daun', value: '40 mm' },
    { label: 'Bahan Dasar', value: 'Baja Zinium G300' },
    { label: 'Finishing', value: 'Heat Woodgrain PVC' },
    { label: 'Dimensi Kusen', value: '80x200 & 90x210 cm' }
  ])

  updateSubField('specs', [
    { label: 'Tebal Plat Daun Pintu', value: '0.60 mm Galvalum' },
    { label: 'Tebal Plat Kusen', value: '1.00 mm Baja Rigid' },
    { label: 'Peredam Suara', value: 'Honeycomb Polyurethane Core' },
    { label: 'Sistem Kunci', value: 'Multi-Point Security Lock' },
    { label: 'Ketahanan Air', value: '100% Bebas Lapuk & Jamur' }
  ])

  updateSubField('colors', [
    { name: 'Jati Natural Brown', hex: '#8B4513', code: 'JT-01' },
    { name: 'Walnut Dark Wood', hex: '#3E2723', code: 'WN-02' },
    { name: 'White Minimalist', hex: '#F8FAFC', code: 'WH-03' },
    { name: 'Charcoal Modern', hex: '#334155', code: 'CH-04' }
  ])

  updateSubField('features', [
    { id: 'f1', icon: 'Home', title: '100% Anti Rayap & Lapuk', description: 'Terbuat dari baja galvanis utuh, bebas resiko lapuk karena lembab atau rayap.' },
    { id: 'f2', icon: 'Droplets', title: 'Tahan Air & Cuaca Lembab', description: 'Cocok untuk pintu utama, kamar tidur, hingga pintu kamar mandi.' },
    { id: 'f3', icon: 'Layers', title: 'Tidak Melengkung / Muai', description: 'Struktur rangka baja kaku memastikan pintu selalu presisi buka tutup.' },
    { id: 'f4', icon: 'ShieldCheck', title: 'Peredam Suara Honeycomb', description: 'Mengurangi transmisi kebisingan luar untuk privasi ruangan maksimal.' }
  ])

  updateSubField('variants', [
    { name: 'Pintu Utama Single 90x210', code: 'DOOR-90210', lebar_efektif: '900 x 2100 mm', tinggi_gelombang: 'Tebal: 40 mm', aplikasi: 'Pintu masuk utama hunian rumah, villa, dan kantor.', image: '/assets/img/ceiling-standing-trimmed.png' },
    { name: 'Pintu Kamar Tidur 80x200', code: 'DOOR-80200', lebar_efektif: '800 x 2000 mm', tinggi_gelombang: 'Tebal: 40 mm', aplikasi: 'Pintu kamar tidur dan ruang kerja interior.', image: '/assets/img/ceiling-standing-trimmed.png' }
  ])

  updateSubField('accessories', [
    { name: 'Handle Lockset Stainless Steel', subtitle: 'Gagang Pintu Ergonomis', badge: 'SUS 304', description: 'Set handle dan pelat kunci stainless steel anti karat.', image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png' },
    { name: 'Engsel Baja Heavy Duty', subtitle: 'Engsel Daun Pintu Kuat', badge: 'Heavy Duty', description: 'Engsel baja mampu menahan beban daun pintu hingga 80 kg.', image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png' }
  ])

  updateSubField('installation_steps', [
    'Pastikan bukaan opening dinding bata / partisi telah siku dan rata air.',
    'Posisikan kusen pintu baja pada opening, pasang fischer atau dynabolt ke dinding.',
    'Gantung daun pintu pada engsel kusen dan cek kelancaran ayunan buka tutup.',
    'Pasang silinder kunci multi-point dan handle stainless steel pada daun pintu.'
  ])
}

// 4. Insulation Tech Preset
function applyInsulationPreset() {
  const confirmApply = window.confirm('Terapkan template Insulasi & Produk Pendukung pada produk ini?')
  if (!confirmApply) return

  updateField('name', props.form.name || 'Insulasi Atap Alum Foil Bubble')
  updateField('tagline', 'Peredam Panas & Suara Efisiensi Tinggi Menolak Radiasi Panas 97%')
  updateField('description', 'Insulasi reflektif berbahan aluminium murni ganda dengan bantalan gelembung udara padat untuk memantulkan radiasi panas matahari dan mereduksi suara hujan pada atap gedung.')
  updateField('hero_image', '/assets/img/galvaniss.webp')
  updateField('thumbnail', '/assets/img/galvaniss.webp')
  updateField('whatsapp_number', '6281131158222')
  updateField('whatsapp_message', 'Halo Kencana, saya ingin konsultasi mengenai produk Insulasi Atap')

  updateSubField('template_type', 'insulation-tech')
  updateSubField('badge', 'KENCANA THERMAL & SUPPORT SYSTEMS')
  updateSubField('intro_heading', 'Efisiensi Energi Maksimal dengan Refleksi Panas Murni')
  updateSubField('sni_standard', 'ASTM C1371 Thermal Test Passed')
  updateSubField('banner_text', 'Menolak 97% radiasi panas atap untuk hunian yang lebih sejuk dan hemat energi pendingin ruangan')

  updateSubField('metrics', [
    { label: 'Reflektifitas', value: '97% Panas' },
    { label: 'Emisivitas', value: '0.03' },
    { label: 'Ketebalan', value: '4 mm & 8 mm' },
    { label: 'Lebar Roll', value: '1.20 x 25 M' }
  ])

  updateSubField('specs', [
    { label: 'Struktur Lapisan', value: 'Pure Aluminium + Air Bubble + Pure Foil' },
    { label: 'Daya Redam Suara', value: '6 - 8 dB Noise Reduction' },
    { label: 'Standar Tahan Api', value: 'Class 0 Fire Retardant' },
    { label: 'Berat Jenis', value: '280 g/m²' }
  ])

  updateSubField('colors', [
    { name: 'Double Silver Foil', hex: '#D1D5DB', code: 'SF-01' }
  ])

  updateSubField('features', [
    { id: 'f1', icon: 'Flame', title: 'Menolak 97% Radiasi Panas', description: 'Memantulkan kembali radiasi sinar inframerah matahari sebelum menembus plafon.' },
    { id: 'f2', icon: 'ShieldCheck', title: 'Bebas Serat Beracun & Gatal', description: 'Aman dipasang tanpa perlengkapan APD khusus, ramah lingkungan dan bebas debu.' }
  ])

  updateSubField('variants', [
    { name: 'Single Bubble 4mm', code: 'BUBBLE-4MM', lebar_efektif: '1.2 x 25 Meter', tinggi_gelombang: 'Tebal: 4 mm', aplikasi: 'Atap rumah tinggal, kanopi teras, dan ruko.', image: '/assets/img/galvaniss.webp' },
    { name: 'Double Bubble 8mm', code: 'BUBBLE-8MM', lebar_efektif: '1.2 x 25 Meter', tinggi_gelombang: 'Tebal: 8 mm', aplikasi: 'Gedung pabrik industri, gudang logistik bentang luas.', image: '/assets/img/galvaniss.webp' }
  ])

  updateSubField('accessories', [
    { name: 'Aluminium Foil Tape 50mm', subtitle: 'Pita Sambungan Kedap Udara', badge: 'High Adhesive', description: 'Menutup celah overlapping sambungan lembaran foil secara rapat.', image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png' },
    { name: 'Wiremesh Galvanis M4', subtitle: 'Jaring Penahan Insulasi', badge: 'Galvanized Mesh', description: 'Jaring penahan bentangan insulasi di bawah gording atap.', image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png' }
  ])

  updateSubField('installation_steps', [
    'Bentangkan wiremesh galvanis di atas rangka gording atap.',
    'Hamparkan lembaran insulasi aluminium foil bubble di atas jaring wiremesh secara merata.',
    'Rekatkan sambungan antar lembaran menggunakan Aluminium Foil Tape Kencana.',
    'Pasang lembaran atap spandek di atas insulasi dan kencangkan sekrup penahan.'
  ])
}

// 5. General Page Preset
function applyGeneralPreset() {
  applyRoofingPreset()
  updateSubField('template_type', 'general-page')
  updateSubField('badge', 'KENCANA PRODUCT SERIES')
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
            <h1 class="text-sm font-extrabold text-white truncate max-w-[180px] sm:max-w-xs">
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
        <!-- Preset Button (Adapts to Active Template) -->
        <button
          type="button"
          @click="applyCurrentTemplatePreset"
          class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-300 bg-amber-950/60 border border-amber-800/80 hover:bg-amber-900/60 transition cursor-pointer"
          :title="`Terapkan contoh data lengkap template ${activeTemplate}`"
        >
          <Sparkles class="w-3.5 h-3.5" />
          <span>Preset {{ activeTemplate === 'roofing-visual' ? 'Atap Ecoclip' : activeTemplate === 'structural-spec' ? 'Kanal C (Truss)' : activeTemplate === 'decorative-door' ? 'Pintu Baja' : activeTemplate === 'insulation-tech' ? 'Insulasi' : 'Standar' }}</span>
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
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Template Kategori Frontend</span>
            <span class="text-[10px] text-red-400 font-mono font-bold">{{ activeTemplate }}</span>
          </div>
          <select
            v-model="activeTemplate"
            class="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-slate-100 focus:border-red-500 outline-hidden cursor-pointer"
          >
            <option v-for="opt in TEMPLATE_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <p class="text-[10px] text-slate-400 leading-tight">
            {{ TEMPLATE_OPTIONS.find(o => o.value === activeTemplate)?.description }}
          </p>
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
                <label class="block text-[11px] font-semibold text-slate-400">Series Badge (Pita Highlight Kencana)</label>
                <input
                  :value="getFields().badge || ''"
                  @input="updateSubField('badge', ($event.target as HTMLInputElement).value)"
                  type="text"
                  :placeholder="activeTemplate === 'structural-spec' ? 'KENCANA STRUCTURAL TRUSS SERIES' : activeTemplate === 'decorative-door' ? 'KENCANA DECORATIVE & DOOR ARCHITECTURE SERIES' : 'KENCANA ROOFING & WALLING SERIES'"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Tagline / Subjudul Utama</label>
                <textarea
                  :value="form.tagline"
                  @input="updateField('tagline', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Tuliskan tagline produk..."
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden leading-relaxed"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- SECTION 2: Hero Banner & Background -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('hero')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <ImageIcon class="w-4 h-4 text-blue-400" />
                <span>2. Hero Banner (Persis Frontend)</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.hero }" />
            </button>

            <div v-show="openSections.hero" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Gambar Latar Hero (Background Banner)</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="form.hero_image"
                    @input="updateField('hero_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/img/galvaniss.webp"
                    class="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-[11px] font-mono outline-hidden"
                  />
                  <button
                    type="button"
                    @click="openMedia('hero_image')"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer shrink-0"
                  >
                    Pilih
                  </button>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Standar Mutu SNI / Sertifikasi</label>
                <input
                  :value="getFields().sni_standard || ''"
                  @input="updateSubField('sni_standard', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="SNI 8399:2017 atau SNI BjLAS 4096:2007"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden"
                />
              </div>
            </div>
          </div>

          <!-- SECTION 3: Intro & Visual Mockup -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('intro')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Layers class="w-4 h-4 text-emerald-400" />
                <span>3. Intro &amp; Visual {{ activeTemplate === 'structural-spec' ? 'Profil Horizontal' : 'Mockup' }}</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.intro }" />
            </button>

            <div v-show="openSections.intro" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">
                  {{ activeTemplate === 'structural-spec' ? 'Gambar Profil Horizontal (Kanal C / Hollow / Reng)' : 'Foto Mockup Visual Produk' }}
                </label>
                <div class="flex items-center gap-2">
                  <input
                    :value="getFields().horizontal_image || getFields().mockup_image || form.thumbnail || form.hero_image"
                    @input="updateSubField(activeTemplate === 'structural-spec' ? 'horizontal_image' : 'mockup_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/roofing-walling/atap/prod-ecoclip.png"
                    class="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-[11px] font-mono outline-hidden"
                  />
                  <button
                    type="button"
                    @click="openMedia(activeTemplate === 'structural-spec' ? 'horizontal_image' : 'mockup_image')"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer shrink-0"
                  >
                    Pilih
                  </button>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Judul Heading Pengenalan</label>
                <input
                  :value="getFields().intro_heading || ''"
                  @input="updateSubField('intro_heading', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Contoh: Rangka Baja Ringan Kuat, Presisi, dan Anti Rayap"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden font-medium"
                />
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

          <!-- SECTION 4: Technical Banner Section -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('tech_banner')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Award class="w-4 h-4 text-rose-400" />
                <span>4. Technical Quote Banner</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.tech_banner }" />
            </button>

            <div v-show="openSections.tech_banner" class="p-3.5 border-t border-slate-800/80 space-y-3 bg-slate-900/60">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Teks Quote Teknis / Slogan Banner</label>
                <textarea
                  :value="getFields().banner_text || ''"
                  @input="updateSubField('banner_text', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Contoh: Solusi atap bentang lebar dengan sistem interlocking klem bebas bocor"
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden leading-relaxed"
                ></textarea>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-400">Gambar Teknis Blueprint / Skematik</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="getFields().technical_image || ''"
                    @input="updateSubField('technical_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/img/spekceiling.png"
                    class="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-[11px] font-mono outline-hidden"
                  />
                  <button
                    type="button"
                    @click="openMedia('technical_image')"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 text-[11px] text-slate-200 font-semibold cursor-pointer shrink-0"
                  >
                    Pilih
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 5: Spesifikasi, Metrik & Swatches -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('specs')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Sliders class="w-4 h-4 text-purple-400" />
                <span>5. Spesifikasi &amp; Warna (Radial Box)</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-500 transition-transform" :class="{ 'rotate-180': openSections.specs }" />
            </button>

            <div v-show="openSections.specs" class="p-3.5 border-t border-slate-800/80 space-y-4 bg-slate-900/60">
              <!-- 4-Metrics Bar -->
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-300">4 Kolom Metrik Utama (#B3000B)</span>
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
                      placeholder="Label"
                      class="w-1/2 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px] outline-hidden"
                    />
                    <input
                      :value="m.value"
                      @input="updateMetric(mIdx, 'value', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nilai"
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

              <!-- Color / Texture Swatches -->
              <div class="space-y-2 pt-2 border-t border-slate-800">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-300">
                    {{ activeTemplate === 'decorative-door' ? 'Tekstur Corak Kayu' : 'Pilihan Warna Zinium' }}
                  </span>
                  <button
                    type="button"
                    @click="addColor"
                    class="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah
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

          <!-- SECTION 6: Fitur & Keunggulan -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('features')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <ShieldCheck class="w-4 h-4 text-amber-400" />
                <span>6. Fitur &amp; Keunggulan ({{ features.length }})</span>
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

          <!-- SECTION 7: Varian Profil Produk -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('variants')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Grid class="w-4 h-4 text-cyan-400" />
                <span>7. Pilihan Profil / Tipe ({{ variants.length }})</span>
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
                      placeholder="Nama Varian (cth: Ecoclip 690 atau C75.100)"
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
                      placeholder="Lebar Efektif / Tebal"
                      class="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[10px] outline-hidden"
                    />
                    <input
                      :value="v.tinggi_gelombang"
                      @input="updateVariant(vIdx, 'tinggi_gelombang', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Tinggi Gelombang / Dimensi"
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

          <!-- SECTION 8: Aksesoris Penunjang -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('accessories')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Wrench class="w-4 h-4 text-orange-400" />
                <span>8. Aksesoris Penunjang ({{ accessories.length }})</span>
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
                    placeholder="Subtitle / Keterangan"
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

          <!-- SECTION 9: Video & Cara Pasang -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('video')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <Video class="w-4 h-4 text-rose-400" />
                <span>9. Video &amp; Panduan Pemasangan</span>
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

          <!-- SECTION 10: Kontak, Brosur & SEO -->
          <div class="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            <button
              type="button"
              @click="toggleSection('cta_seo')"
              class="w-full px-3.5 py-3 flex items-center justify-between text-left font-bold text-slate-200 hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div class="flex items-center gap-2">
                <MessageCircle class="w-4 h-4 text-emerald-400" />
                <span>10. WhatsApp, Brosur PDF &amp; SEO</span>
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
                  placeholder="6281131158222"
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
                  placeholder="Deskripsi produk untuk Google Search..."
                  class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-hidden leading-relaxed"
                ></textarea>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- ─── RIGHT: LIVE VISUAL CANVAS (AUTHENTIC FRONTEND TEMPLATE MATCH) ─── -->
      <main class="flex-1 bg-slate-950/90 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center select-text custom-scrollbar">
        <!-- Visual Canvas Wrapper (Adapts to Device Mode) -->
        <div
          class="transition-all duration-300 bg-white text-slate-800 shadow-2xl relative"
          :class="{
            'w-full max-w-5xl rounded-2xl border border-slate-700/80 overflow-hidden': deviceMode === 'desktop',
            'w-[768px] rounded-3xl border-8 border-slate-800 shadow-slate-950/80 overflow-hidden my-auto': deviceMode === 'tablet',
            'w-[375px] rounded-[40px] border-[10px] border-slate-800 shadow-slate-950/80 overflow-hidden my-auto': deviceMode === 'mobile',
          }"
        >
          <!-- Mock Browser / Mobile Header -->
          <div
            v-if="deviceMode === 'desktop'"
            class="h-8 bg-slate-100 border-b border-slate-200 px-4 flex items-center justify-between text-[11px] text-slate-500 shrink-0"
          >
            <div class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            </div>
            <div class="px-3 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-[10px] text-slate-600 flex items-center gap-1.5">
              <span>https://kencana.id/produk/{{ form.slug || 'nama-produk' }}</span>
            </div>
            <span class="text-[10px] font-semibold text-slate-400">Preview: {{ activeTemplate }}</span>
          </div>

          <div
            v-else-if="deviceMode === 'mobile'"
            class="h-6 bg-slate-800 flex items-center justify-center relative shrink-0"
          >
            <div class="w-24 h-3.5 bg-slate-950 rounded-b-xl"></div>
          </div>

          <!-- ═══════════════════════════════════════════════════════════ -->
          <!-- AUTHENTIC KENCANA FRONTEND TEMPLATE RENDER -->
          <!-- ═══════════════════════════════════════════════════════════ -->
          <div class="bg-white min-h-[800px] text-slate-800 font-sans antialiased">
            <!-- 1. HERO BANNER WITH BREADCRUMBS & CENTERED TITLE (Matching ProductHeroBanner.vue) -->
            <header class="relative w-full overflow-hidden flex flex-col justify-between min-h-[340px] sm:min-h-[420px] pt-16 pb-12 bg-slate-900">
              <!-- Background image full cover -->
              <img
                :src="form.hero_image || (activeTemplate === 'structural-spec' ? '/assets/img/galvaniss.webp' : activeTemplate === 'decorative-door' ? '/assets/img/ceil.png' : '/assets/roofing-walling/atap/prod-ecoclip.png')"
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
                    class="inline-flex flex-wrap items-center px-4 py-1.5 sm:px-6 sm:py-2 rounded-full border border-white/80 bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-medium shadow-xs"
                  >
                    <span>Produk</span>
                    <span class="mx-1.5 text-white/60">/</span>
                    <span>{{ selectedCategory?.name || (activeTemplate === 'structural-spec' ? 'Rangka Baja Ringan' : activeTemplate === 'decorative-door' ? 'Dekoratif & Pintu' : 'Roofing & Walling') }}</span>
                    <span class="mx-1.5 text-white/60">/</span>
                    <span class="text-white font-bold truncate">
                      {{ form.name || 'Nama Produk' }}
                    </span>
                  </nav>
                </div>

                <!-- Main Product Title (Centered in the hero, drop-shadow) -->
                <div class="my-auto py-8 sm:py-12 text-center px-2">
                  <h1 class="text-3xl sm:text-5xl font-normal text-white tracking-normal leading-tight drop-shadow-md">
                    {{ form.name || 'Nama Produk Kencana' }}
                  </h1>
                  <p v-if="form.tagline" class="text-xs sm:text-sm text-slate-200 max-w-xl mx-auto mt-3 drop-shadow leading-relaxed">
                    {{ form.tagline }}
                  </p>
                </div>
              </div>
            </header>

            <!-- 2. INTRO SECTION (ADAPTS ACCORDING TO FRONTEND CATEGORY) -->

            <!-- TEMPLATE VARIANT A: STRUCTURAL SPEC (Giant Horizontal Profile Visual - Like Kanal C / Hollow) -->
            <section
              v-if="activeTemplate === 'structural-spec'"
              class="w-full bg-white pt-8 pb-10 text-center overflow-hidden border-b border-slate-100"
            >
              <div class="max-w-4xl mx-auto px-4 space-y-6">
                <!-- Giant Horizontal Render of Profile -->
                <div class="w-full flex justify-center items-center py-2">
                  <img
                    :src="getFields().horizontal_image || form.thumbnail || form.hero_image || '/assets/struktural/Group-48096767-scaled.png'"
                    :alt="form.name"
                    class="w-full max-w-2xl h-auto max-h-56 object-contain drop-shadow-md transition-transform duration-500 hover:scale-[1.02]"
                  />
                </div>

                <!-- Centered Badge, Title & Description -->
                <div class="max-w-2xl mx-auto space-y-2.5 px-2">
                  <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
                    <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                    {{ getFields().badge || 'KENCANA STRUCTURAL TRUSS SERIES' }}
                  </div>

                  <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    {{ getFields().intro_heading || 'Solusi Rangka Baja Ringan Kokoh & Tahan Karat' }}
                  </h2>

                  <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {{ form.description || 'Profil baja berkekuatan tarik tinggi G550 berstandar SNI menjamin keawetan dan keselamatan struktur bangunan Anda.' }}
                  </p>
                </div>
              </div>
            </section>

            <!-- TEMPLATE VARIANT B: ROOFING VISUAL (Standing 3D Mockup + Feature Showcase - Like Ecoclip / Spandek) -->
            <section
              v-else-if="activeTemplate === 'roofing-visual'"
              class="w-full bg-white pt-8 pb-10 overflow-hidden border-b border-slate-100"
            >
              <div class="max-w-4xl mx-auto px-4 sm:px-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <!-- Standing Mockup Visual -->
                  <div class="relative bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 flex items-center justify-center min-h-[220px]">
                    <img
                      :src="getFields().mockup_image || form.thumbnail || form.hero_image || '/assets/roofing-walling/atap/prod-ecoclip.png'"
                      :alt="form.name"
                      class="max-h-56 max-w-full object-contain drop-shadow-xl"
                    />
                    <div v-if="getFields().sni_standard" class="absolute bottom-3 right-3 bg-white/95 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-200 text-[10px] font-bold text-slate-700 shadow-2xs flex items-center gap-1">
                      <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
                      <span>{{ getFields().sni_standard }}</span>
                    </div>
                  </div>

                  <!-- Text Details -->
                  <div class="space-y-3">
                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
                      {{ getFields().badge || 'KENCANA ROOFING & WALLING SERIES' }}
                    </div>
                    <h2 class="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                      {{ getFields().intro_heading || 'Inovasi Atap Seam Lock Bebas Pelubangan' }}
                    </h2>
                    <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {{ form.description || 'Atap sistem klem tersembunyi tanpa pelubangan sekrup luar untuk perlindungan maksimal bebas bocor seumur hidup.' }}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <!-- TEMPLATE VARIANT C: DECORATIVE / DOOR (Door Lifestyle Render) -->
            <section
              v-else-if="activeTemplate === 'decorative-door'"
              class="w-full bg-white pt-8 pb-10 overflow-hidden border-b border-slate-100"
            >
              <div class="max-w-4xl mx-auto px-4 sm:px-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <!-- Standing Door Mockup -->
                  <div class="relative bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 flex items-center justify-center min-h-[240px]">
                    <img
                      :src="getFields().mockup_image || form.thumbnail || form.hero_image || '/assets/img/ceiling-standing-trimmed.png'"
                      :alt="form.name"
                      class="max-h-64 max-w-full object-contain drop-shadow-xl"
                    />
                  </div>

                  <!-- Details -->
                  <div class="space-y-3">
                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
                      {{ getFields().badge || 'KENCANA DECORATIVE & DOOR ARCHITECTURE SERIES' }}
                    </div>
                    <h2 class="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                      {{ getFields().intro_heading || 'Keindahan Serat Kayu dengan Ketangguhan Baja Mutu Tinggi' }}
                    </h2>
                    <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {{ form.description || 'Pintu baja motif kayu presisi dengan sistem keamanan multi-point lock. 100% tahan air, anti rayap, dan tidak melengkung.' }}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <!-- TEMPLATE VARIANT D: GENERAL / INSULATION -->
            <section v-else class="w-full bg-white pt-8 pb-10 overflow-hidden border-b border-slate-100">
              <div class="max-w-4xl mx-auto px-4 sm:px-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div class="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex items-center justify-center min-h-[200px]">
                    <img
                      :src="form.thumbnail || form.hero_image || '/assets/img/galvaniss.webp'"
                      :alt="form.name"
                      class="max-h-48 max-w-full object-contain drop-shadow-md"
                    />
                  </div>
                  <div class="space-y-3">
                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
                      {{ getFields().badge || 'KENCANA PRODUCT SERIES' }}
                    </div>
                    <h2 class="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                      {{ getFields().intro_heading || form.name }}
                    </h2>
                    <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {{ form.description || 'Informasi detail spesifikasi dan keunggulan produk Kencana.' }}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <!-- 3. TECHNICAL BANNER SECTION (Matching ProductTechnicalBanner.vue) -->
            <section
              v-if="getFields().banner_text || !getFields().hide_technical_banner"
              class="relative w-full min-h-[220px] bg-slate-900 bg-cover bg-center flex items-center overflow-hidden"
              style="background-image: url('/assets/roofing-walling/atap/banner-teknis.jpg'); background-color: #1e293b;"
            >
              <!-- Directional gradient from black/75 to transparent -->
              <div class="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>

              <div class="relative z-10 w-full max-w-4xl mx-auto px-6 py-8">
                <div class="max-w-md space-y-3">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-px bg-white/60"></span>
                    <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">Kualitas &amp; Presisi SNI</span>
                  </div>
                  <h3 class="text-base sm:text-lg font-black text-white leading-snug">
                    {{ getFields().banner_text || 'Diproduksi dengan mesin roll-forming berteknologi tinggi untuk memastikan presisi lekukan profil yang sempurna' }}
                  </h3>
                  <div class="pt-1">
                    <button
                      type="button"
                      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 shadow-sm transition"
                    >
                      <span>Lihat Gambar Teknis</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <!-- 4. STICKY RED NAVIGATION PILLS (Matching ProductStickyNav.vue) -->
            <div class="w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 py-2.5 px-4 sticky top-8 z-10 flex justify-center">
              <div class="inline-flex items-center gap-1.5 p-1 rounded-full bg-slate-100 border border-slate-200 text-xs overflow-x-auto max-w-full">
                <span class="px-3 py-1 rounded-full bg-red-600 text-white font-bold shadow-2xs">Spesifikasi</span>
                <span class="px-3 py-1 rounded-full text-slate-600 font-semibold hover:text-slate-900">Fitur &amp; Keunggulan</span>
                <span v-if="variants.length > 0" class="px-3 py-1 rounded-full text-slate-600 font-semibold hover:text-slate-900">Pilihan Profil</span>
                <span v-if="accessories.length > 0" class="px-3 py-1 rounded-full text-slate-600 font-semibold hover:text-slate-900">Aksesori &amp; Penunjang</span>
                <span v-if="youtubeEmbedUrl || steps.length > 0" class="px-3 py-1 rounded-full text-slate-600 font-semibold hover:text-slate-900">Instalasi</span>
              </div>
            </div>

            <!-- 5. SIGNATURE RADIAL-GRADIENT BOX (Matching Frontend ProductSpecifications.vue) -->
            <main class="max-w-4xl mx-auto px-4 py-8 space-y-8">
              <div
                class="w-full rounded-3xl border border-slate-200/70 p-6 sm:p-8 shadow-xs space-y-6"
                style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
              >
                <!-- Key Metrics 4-Column Bar with Red Accent (#B3000B) -->
                <div v-if="metrics.length > 0" class="bg-slate-50/80 rounded-xl border border-slate-200/80 p-3.5 shadow-2xs">
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
                    <div
                      v-for="(m, mIdx) in metrics"
                      :key="mIdx"
                      class="flex flex-col justify-center text-center px-2 py-1"
                    >
                      <span class="text-[10px] sm:text-[11px] font-medium text-slate-500 mb-0.5">{{ m.label }}</span>
                      <span class="text-sm sm:text-base font-bold text-[#B3000B] tracking-tight">{{ m.value }}</span>
                    </div>
                  </div>
                </div>

                <!-- 2-Column: Specs Table & Swatches -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  <!-- Left: Specs Table -->
                  <div class="space-y-1.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
                    <h4 class="text-xs font-bold text-slate-900 mb-2 uppercase tracking-wider">Parameter Teknis</h4>
                    <div
                      v-for="(s, sIdx) in specs"
                      :key="sIdx"
                      class="flex items-center justify-between text-xs py-1"
                      :class="sIdx > 0 ? 'border-t border-slate-200/60 pt-1' : ''"
                    >
                      <span class="text-slate-500 font-medium">{{ s.label }}:</span>
                      <span class="font-bold text-slate-800">{{ s.value }}</span>
                    </div>
                  </div>

                  <!-- Right: Color / Finish Swatches -->
                  <div class="space-y-3">
                    <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      {{ activeTemplate === 'decorative-door' ? 'Pilihan Finishing Motif' : 'Pilihan Warna Zinium' }}
                    </h4>

                    <!-- Capsule holding swatches -->
                    <div class="flex items-center gap-2 flex-wrap">
                      <button
                        v-for="(c, cIdx) in colors"
                        :key="cIdx"
                        type="button"
                        @click="previewSelectedColor = c"
                        class="w-7 h-7 rounded-full border transition-all cursor-pointer relative"
                        :class="previewSelectedColor?.name === c.name ? 'ring-2 ring-red-600 ring-offset-2 scale-110' : 'border-slate-300 hover:scale-105'"
                        :style="{ backgroundColor: c.hex }"
                        :title="`${c.name} (${c.code || c.hex})`"
                      ></button>
                    </div>

                    <div v-if="previewSelectedColor" class="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs text-xs">
                      <span class="text-slate-400 text-[10px] block">Warna Terpilih:</span>
                      <strong class="text-slate-800">{{ previewSelectedColor.name }}</strong>
                      <span class="text-slate-500 font-mono ml-2 text-[10px]">{{ previewSelectedColor.code || previewSelectedColor.hex }}</span>
                    </div>
                  </div>
                </div>

                <!-- Features & Keunggulan List with Lucide Icons -->
                <div v-if="features.length > 0" class="pt-4 border-t border-slate-200/80 space-y-3">
                  <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider text-center">Fitur &amp; Keunggulan Produk</h4>
                  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    <div
                      v-for="(f, fIdx) in features"
                      :key="fIdx"
                      class="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs space-y-1 hover:border-red-200 transition"
                    >
                      <div class="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold">
                        <ShieldCheck class="w-4 h-4" />
                      </div>
                      <h5 class="text-xs font-extrabold text-slate-900">{{ f.title }}</h5>
                      <p class="text-[10px] text-slate-600 leading-relaxed">{{ f.description }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 6. VARIANTS / PROFIL (Matching Frontend Types Grid) -->
              <section v-if="variants.length > 0" class="space-y-4">
                <div class="text-center space-y-1">
                  <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Tipe &amp; Model</span>
                  <h3 class="text-lg font-black text-slate-900">Pilihan Varian Profil</h3>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    v-for="(v, vIdx) in variants"
                    :key="vIdx"
                    class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2.5"
                  >
                    <div class="flex items-center justify-between">
                      <h4 class="text-xs font-extrabold text-slate-900">{{ v.name }}</h4>
                      <span v-if="v.code" class="text-[9px] font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">{{ v.code }}</span>
                    </div>
                    <div class="h-24 bg-slate-50 rounded-xl flex items-center justify-center overflow-hidden border border-slate-100">
                      <img v-if="v.image" :src="v.image" :alt="v.name" class="max-h-20 max-w-full object-contain" />
                      <span v-else class="text-[10px] text-slate-400">Gambar Profil</span>
                    </div>
                    <div class="grid grid-cols-2 gap-2 text-[10px]">
                      <div class="p-1.5 rounded bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 block text-[8px] uppercase font-bold">Lebar / Tebal</span>
                        <span class="font-bold text-slate-800">{{ v.lebar_efektif || '-' }}</span>
                      </div>
                      <div class="p-1.5 rounded bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 block text-[8px] uppercase font-bold">Tinggi Gelombang</span>
                        <span class="font-bold text-slate-800">{{ v.tinggi_gelombang || '-' }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 7. AKSESORIS & PENUNJANG (Matching Frontend Accessories) -->
              <section v-if="accessories.length > 0" class="space-y-4">
                <div class="text-center space-y-1">
                  <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Aksesoris Original Kencana</span>
                  <h3 class="text-lg font-black text-slate-900">Produk Pendukung &amp; Aksesoris</h3>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div
                    v-for="(a, aIdx) in accessories"
                    :key="aIdx"
                    class="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 text-center"
                  >
                    <div class="h-20 bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden border border-slate-100">
                      <img v-if="a.image" :src="a.image" :alt="a.name" class="max-h-16 max-w-full object-contain" />
                      <Wrench v-else class="w-6 h-6 text-slate-300" />
                    </div>
                    <div>
                      <h5 class="text-[11px] font-extrabold text-slate-900 leading-snug">{{ a.name }}</h5>
                      <span v-if="a.subtitle" class="text-[9px] text-slate-500 block leading-tight">{{ a.subtitle }}</span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 8. VIDEO PANDUAN & INSTALASI -->
              <section v-if="youtubeEmbedUrl || steps.length > 0" class="space-y-4">
                <div class="text-center space-y-1">
                  <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Panduan Teknis</span>
                  <h3 class="text-lg font-black text-slate-900">Tata Cara Pemasangan di Lapangan</h3>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div v-if="youtubeEmbedUrl" class="aspect-video bg-black rounded-xl overflow-hidden shadow-md">
                    <iframe
                      :src="youtubeEmbedUrl"
                      class="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowfullscreen
                    ></iframe>
                  </div>
                  <div v-else class="aspect-video bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-xs">
                    Video YouTube tutorial belum diisi
                  </div>

                  <div class="space-y-2">
                    <div
                      v-for="(st, sIdx) in steps"
                      :key="sIdx"
                      class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <span class="w-5 h-5 rounded-full bg-red-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {{ sIdx + 1 }}
                      </span>
                      <p class="text-[11px] text-slate-700 leading-relaxed font-medium">{{ st }}</p>
                    </div>
                  </div>
                </div>
              </section>
            </main>

            <!-- 9. PRE-FOOTER BANNER (Matching Frontend prefoot) -->
            <section class="w-full bg-[#C90000] py-8 px-6 text-center text-white space-y-2 mt-10">
              <div class="text-[10px] sm:text-xs uppercase tracking-widest font-extrabold text-red-200">Kencana Ahlinya Baja Ringan</div>
              <h3 class="text-xl sm:text-3xl font-black text-white tracking-tight">Membangun Negeri Bersama KENCANA</h3>
              <p class="text-xs text-red-100 max-w-xl mx-auto leading-relaxed">
                Solusi atap spandek, rangka baja ringan, dan partisi arsitektural terpercaya untuk pembangunan Indonesia.
              </p>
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
