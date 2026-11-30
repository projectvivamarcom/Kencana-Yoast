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
  ZoomIn, ZoomOut, Download, X, RotateCcw, Maximize2, Box, Eye, EyeOff
} from 'lucide-vue-next'
import type { Product, ProductCategory, ProductForm, TemplateType } from '../types/product.types'
import { TEMPLATE_OPTIONS } from '../types/product.types'
import { TEMPLATE_PRESETS, getTemplatePreset } from '../utils/templatePresets'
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
const recentlyFocusedSection = ref<SectionKey | null>(null)
let focusTimeout: any = null

function toggleSection(sec: SectionKey) {
  openSections.value[sec] = !openSections.value[sec]
  if (openSections.value[sec]) {
    activeEditingSection.value = sec
    // Notify iframe to scroll to and highlight section
    if (previewIframeRef.value?.contentWindow) {
      previewIframeRef.value.contentWindow.postMessage({
        type: 'scroll-canvas-section',
        sectionId: sec
      }, '*')
    }
  }
}

// Focus & scroll to a section in sidebar when clicked from the Canvas
function focusSection(sec: SectionKey, targetField?: string) {
  openSections.value[sec] = true
  activeEditingSection.value = sec
  recentlyFocusedSection.value = sec
  if (focusTimeout) clearTimeout(focusTimeout)
  focusTimeout = setTimeout(() => {
    recentlyFocusedSection.value = null
  }, 2200)

  nextTick(() => {
    const el = document.getElementById(`sidebar-section-${sec}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    if (targetField) {
      setTimeout(() => {
        const inputEl = document.querySelector(`[data-field="${targetField}"]`) || document.getElementById(`input-${targetField}`)
        if (inputEl) {
          (inputEl as HTMLElement).focus()
        }
      }, 250)
    }
  })

  // Sync active section to iframe
  if (previewIframeRef.value?.contentWindow) {
    previewIframeRef.value.contentWindow.postMessage({
      type: 'set-active-section',
      sectionId: sec
    }, '*')
  }
}

// Atomically change category and template_type together
function onCategoryChange(catId: number | null) {
  const cat = props.categories.find(c => c.id === catId)
  const templateType = (cat && cat.template_type) ? cat.template_type : activeTemplate.value

  if (!isEdit.value) {
    // When creating a new product: prefill with complete template preset for this category
    const preset = getTemplatePreset(templateType, catId, cat?.name)
    emit('update:form', preset)
  } else {
    const newFields = { ...getFields() }
    if (templateType) {
      newFields.template_type = templateType
    }
    emit('update:form', {
      ...props.form,
      product_category_id: catId,
      fields: newFields
    })
  }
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
  } else if (mediaTargetField.value === 'og_image') {
    updateField('og_image', url)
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

// Current template preset based on active template
const activePreset = computed(() => {
  return TEMPLATE_PRESETS[activeTemplate.value] || TEMPLATE_PRESETS['roofing-visual']
})

function applyTemplatePreset(targetTemplate?: TemplateType | Event) {
  const tpl = (typeof targetTemplate === 'string' ? targetTemplate : undefined) || activeTemplate.value
  const preset = getTemplatePreset(tpl, props.form.product_category_id, selectedCategory.value?.name)
  emit('update:form', {
    ...preset,
    name: props.form.name || preset.name,
    slug: props.form.slug || preset.slug,
    status: props.form.status || 'active'
  })
  nextTick(() => {
    syncPreview()
  })
}

function onTemplateSelectChange(newTemplate: TemplateType) {
  activeTemplate.value = newTemplate
  applyTemplatePreset(newTemplate)
}

// Template-specific section visibility map (All modular sections available with smart presets)
const TEMPLATE_SECTION_MAP: Record<TemplateType, SectionKey[]> = {
  'roofing-visual': ['basic', 'hero', 'intro', 'showcase', 'tech_banner', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo'],
  'structural-spec': ['basic', 'hero', 'intro', 'showcase', 'tech_banner', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo'],
  'insulation-tech': ['basic', 'hero', 'intro', 'showcase', 'tech_banner', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo'],
  'decorative-door': ['basic', 'hero', 'intro', 'showcase', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo'],
  'general-page': ['basic', 'hero', 'intro', 'showcase', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo']
}

function isSectionVisible(sec: SectionKey): boolean {
  const allowed = TEMPLATE_SECTION_MAP[activeTemplate.value]
  if (!allowed) return true
  return allowed.includes(sec)
}

// Section visibility / hiding toggles (admin can hide/disable any section)
const hiddenSections = computed<string[]>({
  get: () => {
    const hs = getFields().hidden_sections
    return Array.isArray(hs) ? hs : []
  },
  set: (val: string[]) => {
    updateSubField('hidden_sections', val)
  }
})

function isSectionHidden(sec: string): boolean {
  return hiddenSections.value.includes(sec)
}

function toggleSectionHidden(sec: string) {
  const current = [...hiddenSections.value]
  const idx = current.indexOf(sec)
  if (idx >= 0) {
    current.splice(idx, 1)
  } else {
    current.push(sec)
  }
  hiddenSections.value = current
  nextTick(() => {
    syncPreview()
  })
}

// Auto-generate slug from name if locked
watch(() => props.form.name, (name) => {
  if (isSlugLocked.value && (!isEdit.value || !props.form.slug)) {
    const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
    updateField('slug', slug)
  }
})

// When category changes, auto-set template to category's template_type
watch(() => props.form.product_category_id, (catId) => {
  const cat = props.categories.find(c => c.id === catId)
  if (cat && cat.template_type) {
    updateSubField('template_type', cat.template_type)
  }
})

// ─── DYNAMIC DATA ARRAYS (MATCHING FRONTEND ECOCLIP / ROOFING / STRUKTURAL) ───

// Detect if current product is Ecoclip
const isEcoclip = computed(() => {
  const name = (props.form.name || '').toLowerCase()
  const slug = (props.form.slug || '').toLowerCase()
  return name.includes('ecoclip') || slug.includes('ecoclip')
})

// 1. 4-Metrics Bar
const metrics = computed(() => {
  const m = getFields().metrics
  if (Array.isArray(m) && m.length > 0) return m
  return activePreset.value.fields.metrics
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
const specs = computed(() => {
  const s = getFields().specs || getFields().spec_details
  if (Array.isArray(s) && s.length > 0) return s
  return activePreset.value.fields.specs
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
const colors = computed(() => {
  const c = getFields().colors || getFields().swatches
  if (Array.isArray(c) && c.length > 0) return c
  return activePreset.value.fields.colors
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
const showcaseItems = computed(() => {
  const items = getFields().showcase_items
  if (Array.isArray(items) && items.length > 0) return items
  return activePreset.value.fields.showcase_items
})
function updateShowcaseItem(idx: number, prop: string, val: string) {
  const list = showcaseItems.value.map((item: any, i: number) => i === idx ? { ...item, [prop]: val } : item)
  updateSubField('showcase_items', list)
}

// 5. Features / Keunggulan
const features = computed(() => {
  const f = getFields().features
  if (Array.isArray(f) && f.length > 0) return f
  const adv = getFields().advantages
  if (Array.isArray(adv) && adv.length > 0) {
    return adv.map((a: string, i: number) => ({
      id: `adv-${i}`,
      icon: 'ShieldCheck',
      title: a,
      description: ''
    }))
  }
  return activePreset.value.fields.features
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

// 6. Variants / Pilihan Profil
const variants = computed(() => {
  const v = getFields().variants
  if (Array.isArray(v) && v.length > 0) return v
  return activePreset.value.fields.variants
})
function addVariant() {
  const list = [...variants.value, { name: 'Varian Profil Baru', code: 'VARIAN-NEW', lebar_efektif: '1000 mm', tinggi_gelombang: '37 mm', aplikasi: 'Aplikasi bangunan...', image: '' }]
  updateSubField('variants', list)
}
function updateVariant(idx: number, prop: string, val: string) {
  const list = variants.value.map((v: any, i: number) => i === idx ? { ...v, [prop]: val } : v)
  updateSubField('variants', list)
}
function removeVariant(idx: number) {
  updateSubField('variants', variants.value.filter((_: any, i: number) => i !== idx))
}

// 7. Accessories
const accessories = computed(() => {
  const a = getFields().accessories
  if (Array.isArray(a) && a.length > 0) return a
  return activePreset.value.fields.accessories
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
const steps = computed(() => {
  const st = getFields().installation_steps
  if (Array.isArray(st) && st.length > 0) return st
  return activePreset.value.fields.installation_steps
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

// ─── IFRAME LIVE PREVIEW (RENDERS ACTUAL FRONTEND COMPONENTS) ───

const previewIframeRef = ref<HTMLIFrameElement | null>(null)
const isPreviewReady = ref(false)
const previewBaseUrl = computed(() => {
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return `${window.location.protocol}//${window.location.hostname}:3000/produk/preview`
    }
    return `${window.location.origin}/produk/preview`
  }
  return 'https://kencanaindonesia.co.id/produk/preview'
})

// Build the product data object to send to the iframe preview
function buildPreviewProduct() {
  const cat = selectedCategory.value
  return {
    id: props.product?.id || null,
    name: props.form.name || activePreset.value.name,
    slug: props.form.slug || activePreset.value.slug,
    tagline: props.form.tagline || activePreset.value.tagline,
    description: props.form.description || activePreset.value.description,
    hero_image: props.form.hero_image || activePreset.value.hero_image,
    thumbnail: props.form.thumbnail || activePreset.value.thumbnail,
    fields: {
      ...props.form.fields,
      hidden_sections: hiddenSections.value,
      metrics: metrics.value,
      specs: specs.value,
      swatches: colors.value,
      colors: colors.value,
      features: features.value,
      showcase_items: showcaseItems.value,
      variants: variants.value,
      accessories: accessories.value,
      installation_steps: steps.value,
      template_type: activeTemplate.value
    },
    brochure_pdf: props.form.brochure_pdf || activePreset.value.brochure_pdf,
    spec_sheet_pdf: props.form.spec_sheet_pdf || activePreset.value.spec_sheet_pdf,
    whatsapp_number: props.form.whatsapp_number || activePreset.value.whatsapp_number,
    whatsapp_message: props.form.whatsapp_message || activePreset.value.whatsapp_message,
    seo_title: props.form.seo_title || activePreset.value.seo_title,
    meta_description: props.form.meta_description || activePreset.value.meta_description,
    og_image: props.form.og_image || activePreset.value.hero_image,
    status: props.form.status || 'active',
    category: cat ? { id: cat.id, name: cat.name, slug: cat.slug, template_type: cat.template_type } : null
  }
}

// Ensure all populated fields are saved cleanly
function handleSave() {
  const currentFields = { ...getFields() }
  currentFields.template_type = activeTemplate.value
  currentFields.hidden_sections = hiddenSections.value

  if (!currentFields.metrics || currentFields.metrics.length === 0) currentFields.metrics = metrics.value
  if (!currentFields.specs || currentFields.specs.length === 0) currentFields.specs = specs.value
  if (!currentFields.colors || currentFields.colors.length === 0) currentFields.colors = colors.value
  if (!currentFields.showcase_items || currentFields.showcase_items.length === 0) currentFields.showcase_items = showcaseItems.value
  if (!currentFields.features || currentFields.features.length === 0) currentFields.features = features.value
  if (!currentFields.variants || currentFields.variants.length === 0) currentFields.variants = variants.value
  if (!currentFields.accessories || currentFields.accessories.length === 0) currentFields.accessories = accessories.value
  if (!currentFields.installation_steps || currentFields.installation_steps.length === 0) currentFields.installation_steps = steps.value

  if (!currentFields.intro_badge) currentFields.intro_badge = activePreset.value.fields.intro_badge
  if (!currentFields.intro_heading) currentFields.intro_heading = activePreset.value.fields.intro_heading
  if (!currentFields.technical_banner_text) currentFields.technical_banner_text = activePreset.value.fields.technical_banner_text
  if (!currentFields.technical_image) currentFields.technical_image = activePreset.value.fields.technical_image
  if (!currentFields.video_url) currentFields.video_url = activePreset.value.fields.video_url
  if (!currentFields.installation_warning) currentFields.installation_warning = activePreset.value.fields.installation_warning
  if (!currentFields.prefooter_tagline) currentFields.prefooter_tagline = activePreset.value.fields.prefooter_tagline
  if (!currentFields.prefooter_heading) currentFields.prefooter_heading = activePreset.value.fields.prefooter_heading

  emit('update:form', {
    ...props.form,
    name: props.form.name || activePreset.value.name,
    tagline: props.form.tagline || activePreset.value.tagline,
    description: props.form.description || activePreset.value.description,
    hero_image: props.form.hero_image || activePreset.value.hero_image,
    thumbnail: props.form.thumbnail || activePreset.value.thumbnail,
    fields: currentFields
  })

  nextTick(() => {
    emit('save')
  })
}

// Send product data to iframe preview
function syncPreview() {
  if (!previewIframeRef.value?.contentWindow) return
  try {
    const raw = JSON.parse(JSON.stringify(buildPreviewProduct()))
    previewIframeRef.value.contentWindow.postMessage({
      type: 'product-preview-update',
      product: raw
    }, '*')
  } catch (err) {
    console.error('[ProductEditor] Error syncing preview:', err)
  }
}

// Triggered when iframe finishes loading
function onIframeLoad() {
  setTimeout(() => {
    syncPreview()
  }, 250)
}

// Listen for messages from iframe preview
function onPreviewMessage(event: MessageEvent) {
  let data = event.data
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return }
  }
  if (data?.type === 'preview-ready') {
    isPreviewReady.value = true
    nextTick(() => syncPreview())
  }
  if (data?.type === 'canvas-select-section' && data.sectionId) {
    focusSection(data.sectionId, data.targetField)
  }
}

// Watch form changes and sync to iframe
watch(
  () => props.form,
  () => { syncPreview() },
  { deep: true }
)

// WhatsApp Consultation URL (used in sidebar)
const whatsappUrl = computed(() => {
  const num = props.form.whatsapp_number || '6281131158222'
  const cleanNum = num.replace(/[^0-9]/g, '')
  const text = encodeURIComponent(`Halo KENCANA Ahlinya Baja Ringan, saya tertarik untuk konsultasi proyek produk ${props.form.name || 'Produk Kencana'}.`)
  return `https://wa.me/${cleanNum}?text=${text}`
})

onMounted(() => {
  window.addEventListener('message', onPreviewMessage)
})

onUnmounted(() => {
  window.removeEventListener('message', onPreviewMessage)
})
</script>

<template>
  <div class="flex flex-col h-[calc(100vh-5.5rem)] -mx-4 -my-6 sm:-mx-6 bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 select-none overflow-hidden font-sans">
    <!-- ───────────────────────────────────────────────────────────── -->
    <!-- 1. TOP CONTROL BAR -->
    <!-- ───────────────────────────────────────────────────────────── -->
    <header class="h-14 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0 z-30 shadow-2xs">
      <!-- Left: Back Button & Product Name -->
      <div class="flex items-center gap-3 min-w-0">
        <button
          type="button"
          @click="emit('back')"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer shrink-0"
          title="Kembali ke tabel katalog produk"
        >
          <ArrowLeft class="w-4 h-4" />
          <span class="hidden sm:inline">Kembali</span>
        </button>

        <div class="h-5 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

        <div class="min-w-0 flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-md bg-red-50 text-red-600 font-semibold text-[10px] uppercase tracking-wider hidden md:inline dark:bg-red-950/40">
            Page Builder
          </span>
          <h1 class="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[160px] sm:max-w-xs">
            {{ form.name || 'Ecoclip (690 & 1000)' }}
          </h1>
          <span
            class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase shrink-0"
            :class="form.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'"
          >
            {{ form.status === 'active' ? 'Aktif' : form.status }}
          </span>
        </div>
      </div>

      <!-- Center: Responsive Device Switcher -->
      <div class="flex items-center bg-slate-100/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-lg p-1 shadow-inner">
        <button
          type="button"
          @click="deviceMode = 'desktop'"
          class="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
          :class="deviceMode === 'desktop' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
          title="Tampilan Desktop (Full Responsive)"
        >
          <Monitor class="w-3.5 h-3.5 text-blue-600" />
          <span class="hidden md:inline">Desktop</span>
        </button>

        <button
          type="button"
          @click="deviceMode = 'tablet'"
          class="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
          :class="deviceMode === 'tablet' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
          title="Tampilan Tablet (768px iPad)"
        >
          <Tablet class="w-3.5 h-3.5 text-purple-600" />
          <span class="hidden md:inline">Tablet (768px)</span>
        </button>

        <button
          type="button"
          @click="deviceMode = 'mobile'"
          class="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
          :class="deviceMode === 'mobile' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
          title="Tampilan Smartphone (390px iPhone/Android)"
        >
          <Smartphone class="w-3.5 h-3.5 text-emerald-600" />
          <span class="hidden md:inline">Mobile (390px)</span>
        </button>
      </div>

      <!-- Right: Action Buttons -->
      <div class="flex items-center gap-2 shrink-0">
        <a
          v-if="form.slug"
          :href="publicPreviewUrl"
          target="_blank"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:hover:text-white"
          title="Lihat halaman di frontend website"
        >
          <ExternalLink class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span class="hidden xl:inline">Live URL</span>
        </a>

        <button
          type="button"
          @click="handleSave"
          :disabled="isSaving"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/20 transition disabled:opacity-50 cursor-pointer"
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
      <aside class="w-[380px] sm:w-[420px] bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-slate-800 flex flex-col shrink-0 overflow-hidden select-text shadow-xs">
        <!-- Sidebar Header: Template Kategori Selector -->
        <div class="p-4 bg-slate-50/70 dark:bg-slate-850 border-b border-slate-200/90 dark:border-slate-800 space-y-2 shrink-0">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Template Halaman Produk</span>
            <span class="px-2 py-0.5 rounded-full bg-blue-50 text-[10px] text-blue-700 font-mono font-semibold dark:bg-blue-950/40 dark:text-blue-300">{{ activeTemplate }}</span>
          </div>
          <select
            :value="activeTemplate"
            @change="onTemplateSelectChange(($event.target as HTMLSelectElement).value as TemplateType)"
            class="w-full px-3 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-red-500 focus:ring-2 focus:ring-red-500/10 outline-hidden cursor-pointer shadow-2xs"
          >
            <option v-for="opt in TEMPLATE_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <div v-if="selectedCategory" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200/70 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
            <Check class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Sinkron kategori: <strong>{{ selectedCategory.name }}</strong></span>
          </div>
          <p v-else class="text-[11px] text-slate-500 leading-tight dark:text-slate-400">
            {{ TEMPLATE_OPTIONS.find(o => o.value === activeTemplate)?.description }}
          </p>

          <button
            type="button"
            @click="applyTemplatePreset()"
            class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-[11px] border border-blue-200/80 transition cursor-pointer shadow-2xs mt-1 dark:bg-blue-950/40 dark:hover:bg-blue-950/60 dark:border-blue-900/60 dark:text-blue-300"
            title="Muat isi materi standar untuk template ini"
          >
            <Sparkles class="w-3.5 h-3.5 text-blue-600" />
            <span>Isi Otomatis Materi Template Ini</span>
          </button>
        </div>

        <!-- Scrollable Accordion Section List -->
        <div class="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar text-xs">
          <!-- SECTION 1: Identitas & Status -->
          <div
            :id="'sidebar-section-basic'"
            class="bg-white dark:bg-slate-900 rounded-lg border dark:border-slate-800 transition-all shadow-2xs overflow-hidden"
            :class="recentlyFocusedSection === 'basic' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'basic' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90')"
          >
            <button
              type="button"
              @click="toggleSection('basic')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-semibold text-xs dark:bg-red-950/40">1</span>
                <span class="text-xs font-semibold text-slate-900 dark:text-slate-100">Identitas &amp; Status Produk</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.basic }" />
            </button>

            <div v-show="openSections.basic" class="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5 bg-slate-50/40 dark:bg-slate-850/50">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Nama Produk *</label>
                <input
                  :value="form.name"
                  @input="updateField('name', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Contoh: Ecoclip (690 & 1000)"
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/10 outline-hidden font-semibold text-xs shadow-2xs"
                />
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Slug URL *</label>
                  <button
                    type="button"
                    @click="isSlugLocked = !isSlugLocked"
                    class="text-[10px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer dark:text-slate-400 dark:hover:text-white"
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
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 font-mono disabled:bg-slate-100 dark:disabled:bg-slate-800/50 disabled:text-slate-500 dark:disabled:text-slate-400 outline-hidden text-xs shadow-2xs"
                />
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Kategori</label>
                  <select
                    :value="form.product_category_id"
                    @change="onCategoryChange(Number(($event.target as HTMLSelectElement).value) || null)"
                    class="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden text-xs shadow-2xs font-semibold focus:border-red-500 focus:ring-2 focus:ring-red-500/10 cursor-pointer"
                  >
                    <option :value="null">Pilih Kategori...</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                  </select>
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Status Tayang</label>
                  <select
                    :value="form.status"
                    @change="updateField('status', ($event.target as HTMLSelectElement).value as any)"
                    class="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden text-xs shadow-2xs"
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
            class="bg-white dark:bg-slate-900 rounded-lg border dark:border-slate-800 transition-all shadow-2xs overflow-hidden"
            :class="[
              recentlyFocusedSection === 'hero' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'hero' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('hero') }
            ]"
          >
            <div
              @click="toggleSection('hero')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-semibold text-xs dark:bg-blue-950/40">2</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('hero') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Hero Banner &amp; Judul Halaman</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('hero')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('hero') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('hero') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('hero')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('hero')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.hero }" />
              </div>
            </div>

            <div v-show="openSections.hero" class="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5 bg-slate-50/40 dark:bg-slate-850/50">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Gambar Latar Hero (Background Banner)</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="form.hero_image || activePreset.hero_image"
                    @input="updateField('hero_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/img/produk/hero-banner.webp"
                    class="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-mono outline-hidden shadow-2xs"
                  />
                  <button
                    type="button"
                    @click="openMedia('hero_image')"
                    class="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer shrink-0 shadow-2xs dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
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
            class="bg-white dark:bg-slate-900 rounded-lg border dark:border-slate-800 transition-all shadow-2xs overflow-hidden"
            :class="[
              recentlyFocusedSection === 'intro' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'intro' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('intro') }
            ]"
          >
            <div
              @click="toggleSection('intro')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-semibold text-xs dark:bg-emerald-950/40">3</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('intro') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Intro &amp; Visual Utama Produk</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('intro')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('intro') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('intro') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('intro')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('intro')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.intro }" />
              </div>
            </div>

            <div v-show="openSections.intro" class="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5 bg-slate-50/40 dark:bg-slate-850/50">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Gambar Visual Utama (Side / Horizontal Image)</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="getFields().side_image || form.thumbnail || activePreset.thumbnail"
                    @input="updateSubField('side_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/roofing-walling/atap/ecoclip.png"
                    class="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-mono outline-hidden shadow-2xs"
                  />
                  <button
                    type="button"
                    @click="openMedia('side_image')"
                    class="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer shrink-0 shadow-2xs dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                  >
                    Pilih File
                  </button>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Series Badge (Pita Merah)</label>
                <input
                  :value="getFields().intro_badge || activePreset.fields.intro_badge"
                  @input="updateSubField('intro_badge', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="KENCANA Boltless Roofing Series"
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden text-xs shadow-2xs font-semibold"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Judul Heading Pengenalan</label>
                <input
                  :value="getFields().intro_heading || activePreset.fields.intro_heading"
                  @input="updateSubField('intro_heading', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar"
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden font-semibold text-xs shadow-2xs"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Deskripsi Lengkap Produk</label>
                <textarea
                  :value="form.description || activePreset.description"
                  @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
                  rows="4"
                  placeholder="Jelaskan profil produk..."
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden leading-relaxed text-xs shadow-2xs"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- SECTION 4: Anatomi & Showcase 3 Kartu -->
          <div
            v-if="isSectionVisible('showcase')"
            :id="'sidebar-section-showcase'"
            class="bg-white dark:bg-slate-900 rounded-lg border dark:border-slate-800 transition-all shadow-2xs overflow-hidden"
            :class="[
              recentlyFocusedSection === 'showcase' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'showcase' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('showcase') }
            ]"
          >
            <div
              @click="toggleSection('showcase')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold text-xs dark:bg-indigo-950/40">4</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('showcase') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Anatomi &amp; 3 Kartu Keunggulan Desain</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('showcase')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('showcase') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('showcase') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('showcase')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('showcase')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.showcase }" />
              </div>
            </div>

            <div v-show="openSections.showcase" class="p-4 border-t border-slate-100 space-y-4 bg-slate-50/40 dark:bg-slate-800/60 dark:border-slate-800">
              <!-- Section Heading Input -->
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Judul Heading Section Anatomi / Showcase</label>
                <input
                  :value="getFields().showcase_heading || activePreset.fields.showcase_heading"
                  @input="updateSubField('showcase_heading', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Keunggulan Struktur & Profil Kanal C KENCANA"
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden font-semibold text-xs shadow-2xs"
                />
              </div>

              <!-- 3 Showcase Cards -->
              <div
                v-for="(item, idx) in showcaseItems"
                :key="item.id || idx"
                class="p-3.5 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs space-y-3"
              >
                <!-- Card Header with Badge -->
                <div class="flex items-center justify-between">
                  <span class="font-semibold text-slate-900 text-xs dark:text-white">
                    Kartu {{ idx === 0 ? '1 (Utama Kiri - Lebar)' : idx === 1 ? '2 (Kanan Atas)' : '3 (Kanan Bawah)' }}
                  </span>
                  <input
                    :value="item.badge"
                    @input="updateShowcaseItem(idx, 'badge', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Badge (cth: High Tensile)"
                    class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-semibold outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
                  />
                </div>

                <!-- Card Image Upload & Thumbnail Preview -->
                <div class="space-y-1.5">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Gambar Kartu (Ilustrasi / Foto Proyek)</label>
                  <div class="flex items-center gap-2">
                    <div class="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center dark:bg-slate-800 dark:border-slate-700/80">
                      <img
                        v-if="item.image"
                        :src="item.image"
                        alt="Thumbnail"
                        class="w-full h-full object-contain"
                        @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
                      />
                      <ImageIcon v-else class="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      :value="item.image"
                      @input="updateShowcaseItem(idx, 'image', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="/assets/struktural/prod-sub-kanal-c.webp"
                      class="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-mono outline-hidden shadow-2xs"
                    />
                    <button
                      type="button"
                      @click="openMedia('showcase', idx)"
                      class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer shrink-0 shadow-2xs transition dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                    >
                      Pilih File
                    </button>
                  </div>
                </div>

                <!-- Card Title -->
                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Judul Kartu</label>
                  <input
                    :value="item.title"
                    @input="updateShowcaseItem(idx, 'title', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Judul Kartu"
                    class="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-xs font-semibold outline-hidden shadow-2xs"
                  />
                </div>

                <!-- Card Description -->
                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Deskripsi Penjelasan</label>
                  <textarea
                    :value="item.description"
                    @input="updateShowcaseItem(idx, 'description', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Jelaskan keunggulan atau spesifikasi pada kartu ini..."
                    class="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs outline-hidden leading-relaxed shadow-2xs dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 5: Technical Banner -->
          <div
            v-if="isSectionVisible('tech_banner')"
            :id="'sidebar-section-tech_banner'"
            class="bg-white dark:bg-slate-900 rounded-lg border dark:border-slate-800 transition-all shadow-2xs overflow-hidden"
            :class="[
              recentlyFocusedSection === 'tech_banner' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'tech_banner' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('tech_banner') }
            ]"
          >
            <div
              @click="toggleSection('tech_banner')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-semibold text-xs dark:bg-red-950/40">5</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('tech_banner') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Technical Banner &amp; Gambar Teknis</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('tech_banner')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('tech_banner') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('tech_banner') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('tech_banner')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('tech_banner')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.tech_banner }" />
              </div>
            </div>

            <div v-show="openSections.tech_banner" class="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5 bg-slate-50/40 dark:bg-slate-850/50">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Teks Slogan / Quote Teknis</label>
                <textarea
                  :value="getFields().technical_banner_text || activePreset.fields.technical_banner_text"
                  @input="updateSubField('technical_banner_text', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden leading-relaxed text-xs shadow-2xs"
                ></textarea>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Gambar Teknis Blueprint / Skematik</label>
                <div class="flex items-center gap-2">
                  <input
                    :value="getFields().technical_image || activePreset.fields.technical_image"
                    @input="updateSubField('technical_image', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png"
                    class="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-mono outline-hidden shadow-2xs"
                  />
                  <button
                    type="button"
                    @click="openMedia('technical_image')"
                    class="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer shrink-0 shadow-2xs dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                  >
                    Pilih
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 6: Spesifikasi & Warna (Radial Box) -->
          <div
            v-if="isSectionVisible('specs')"
            :id="'sidebar-section-specs'"
            class="bg-white dark:bg-slate-900 rounded-lg border dark:border-slate-800 transition-all shadow-2xs overflow-hidden"
            :class="[
              recentlyFocusedSection === 'specs' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'specs' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('specs') }
            ]"
          >
            <div
              @click="toggleSection('specs')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-semibold text-xs dark:bg-purple-950/40">6</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('specs') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Spesifikasi, Metrik &amp; Warna Zinium</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('specs')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('specs') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('specs') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('specs')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('specs')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.specs }" />
              </div>
            </div>

            <div v-show="openSections.specs" class="p-4 border-t border-slate-100 space-y-4 bg-slate-50/40 dark:bg-slate-800/60 dark:border-slate-800">
              <!-- 4-Metrics Bar -->
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">4 Kolom Metrik Utama (#B3000B)</span>
                  <button
                    type="button"
                    @click="addMetric"
                    class="text-[10px] text-red-600 hover:text-red-700 font-semibold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(m, mIdx) in metrics"
                    :key="mIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs"
                  >
                    <input
                      :value="m.label"
                      @input="updateMetric(mIdx, 'label', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Label"
                      class="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px] font-medium outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
                    />
                    <input
                      :value="m.value"
                      @input="updateMetric(mIdx, 'value', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nilai"
                      class="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-red-700 text-[11px] outline-hidden font-semibold dark:bg-slate-800/60 dark:border-slate-700 dark:text-red-300 text-slate-800 dark:text-slate-100"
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
              <div class="space-y-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Tabel Spesifikasi Teknis</span>
                  <button
                    type="button"
                    @click="addSpec"
                    class="text-[10px] text-red-600 hover:text-red-700 font-semibold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah Baris
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(s, sIdx) in specs"
                    :key="sIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs"
                  >
                    <input
                      :value="s.label"
                      @input="updateSpec(sIdx, 'label', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Parameter"
                      class="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px] outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
                    />
                    <input
                      :value="s.value"
                      @input="updateSpec(sIdx, 'value', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nilai Spek"
                      class="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] outline-hidden font-semibold"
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
              <div class="space-y-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Pilihan Warna Zinium</span>
                  <button
                    type="button"
                    @click="addColor"
                    class="text-[10px] text-red-600 hover:text-red-700 font-semibold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(c, cIdx) in colors"
                    :key="cIdx"
                    class="flex items-center gap-1.5 p-1.5 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs"
                  >
                    <input
                      :value="c.hex"
                      @input="updateColor(cIdx, 'hex', ($event.target as HTMLInputElement).value)"
                      type="color"
                      class="w-7 h-7 rounded border border-slate-300 bg-transparent cursor-pointer shrink-0 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                    />
                    <input
                      :value="c.name"
                      @input="updateColor(cIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Warna"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px] outline-hidden font-medium dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
                    />
                    <input
                      :value="c.code || ''"
                      @input="updateColor(cIdx, 'code', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Kode"
                      class="w-16 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-mono outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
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
              <div class="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Visual 3D &amp; 2D Produk</span>
                <div class="space-y-1">
                  <label class="block text-[10px] font-semibold text-slate-600 dark:text-slate-300">Model 3D (.glb file)</label>
                  <div class="flex items-center gap-1.5">
                    <input
                      :value="getFields().model3d_url || '/assets/roofing-walling/atap/ecoclip-690.glb'"
                      @input="updateSubField('model3d_url', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="/assets/.../ecoclip-690.glb"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[10px] font-mono outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      @click="openMedia('model3d_url')"
                      class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] text-slate-700 font-semibold cursor-pointer shrink-0 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                    >
                      Pilih
                    </button>
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[10px] font-semibold text-slate-600 dark:text-slate-300">Foto Render 2D Produk</label>
                  <div class="flex items-center gap-1.5">
                    <input
                      :value="getFields().spec_image || '/assets/roofing-walling/atap/ecoclip.png'"
                      @input="updateSubField('spec_image', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="/assets/.../ecoclip.png"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[10px] font-mono outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      @click="openMedia('spec_image')"
                      class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] text-slate-700 font-semibold cursor-pointer shrink-0 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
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
            v-if="isSectionVisible('features')"
            :id="'sidebar-section-features'"
            class="bg-white rounded-lg border transition-all duration-300 shadow-2xs overflow-hidden scroll-mt-4 dark:bg-slate-900"
            :class="[
              recentlyFocusedSection === 'features' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'features' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('features') }
            ]"
          >
            <div
              @click="toggleSection('features')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-semibold text-xs dark:bg-amber-950/40">7</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('features') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Fitur &amp; Keunggulan Produk</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('features')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('features') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('features') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('features')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('features')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.features }" />
              </div>
            </div>

            <div v-show="openSections.features" class="p-4 border-t border-slate-100 space-y-3 bg-slate-50/40 dark:bg-slate-800/60 dark:border-slate-800">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addFeature"
                  class="text-[10px] text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Keunggulan
                </button>
              </div>

              <div class="space-y-2.5">
                <div
                  v-for="(f, fIdx) in features"
                  :key="fIdx"
                  class="p-3 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2"
                >
                  <div class="flex items-center justify-between gap-2">
                    <select
                      :value="f.icon || 'ShieldCheck'"
                      @change="updateFeature(fIdx, 'icon', ($event.target as HTMLSelectElement).value)"
                      class="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-semibold outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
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
                    class="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-semibold outline-hidden"
                  />
                  <textarea
                    :value="f.description"
                    @input="updateFeature(fIdx, 'description', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Penjelasan keunggulan produk..."
                    class="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] outline-hidden leading-relaxed dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 8: Pilihan Tipe / Varian Profil -->
          <div
            v-if="isSectionVisible('variants')"
            :id="'sidebar-section-variants'"
            class="bg-white rounded-lg border transition-all duration-300 shadow-2xs overflow-hidden scroll-mt-4 dark:bg-slate-900"
            :class="[
              recentlyFocusedSection === 'variants' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'variants' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('variants') }
            ]"
          >
            <div
              @click="toggleSection('variants')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center font-semibold text-xs">8</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('variants') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Pilihan Tipe / Varian Profil ({{ variants.length }})</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('variants')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('variants') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('variants') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('variants')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('variants')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.variants }" />
              </div>
            </div>

            <div v-show="openSections.variants" class="p-4 border-t border-slate-100 space-y-3 bg-slate-50/40 dark:bg-slate-800/60 dark:border-slate-800">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addVariant"
                  class="text-[10px] text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Varian Profil
                </button>
              </div>

              <div class="space-y-2.5">
                <div
                  v-for="(v, vIdx) in variants"
                  :key="vIdx"
                  class="p-3 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2 relative group"
                >
                  <div class="flex items-center justify-between gap-1.5">
                    <input
                      :value="v.name"
                      @input="updateVariant(vIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Varian (cth: Ecoclip 690)"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-semibold outline-hidden"
                    />
                    <input
                      :value="v.code"
                      @input="updateVariant(vIdx, 'code', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Kode"
                      class="w-24 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-red-600 text-[10px] font-mono font-semibold outline-hidden dark:bg-slate-800/60 dark:border-slate-700 text-slate-800 dark:text-slate-100"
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
                      class="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-800 text-[10px] outline-hidden font-medium dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
                    />
                    <input
                      :value="v.tinggi_gelombang"
                      @input="updateVariant(vIdx, 'tinggi_gelombang', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Tinggi Gelombang (cth: 37 mm)"
                      class="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-800 text-[10px] outline-hidden font-medium dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                  <textarea
                    :value="v.aplikasi"
                    @input="updateVariant(vIdx, 'aplikasi', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Rekomendasi aplikasi..."
                    class="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[10px] outline-hidden leading-relaxed dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 9: Aksesoris Penunjang -->
          <div
            v-if="isSectionVisible('accessories')"
            :id="'sidebar-section-accessories'"
            class="bg-white rounded-lg border transition-all duration-300 shadow-2xs overflow-hidden scroll-mt-4 dark:bg-slate-900"
            :class="[
              recentlyFocusedSection === 'accessories' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'accessories' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('accessories') }
            ]"
          >
            <div
              @click="toggleSection('accessories')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center font-semibold text-xs">9</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('accessories') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Aksesoris &amp; Komponen Kompatibel ({{ accessories.length }})</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('accessories')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('accessories') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('accessories') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('accessories')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('accessories')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.accessories }" />
              </div>
            </div>

            <div v-show="openSections.accessories" class="p-4 border-t border-slate-100 space-y-3 bg-slate-50/40 dark:bg-slate-800/60 dark:border-slate-800">
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addAccessory"
                  class="text-[10px] text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3 h-3" /> Tambah Aksesoris
                </button>
              </div>

              <div class="space-y-3">
                <div
                  v-for="(a, aIdx) in accessories"
                  :key="aIdx"
                  class="p-3 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2 relative"
                >
                  <div class="flex items-center justify-between gap-1.5">
                    <input
                      :value="a.name"
                      @input="updateAccessory(aIdx, 'name', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Nama Aksesoris"
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-semibold outline-hidden"
                    />
                    <input
                      :value="a.badge || ''"
                      @input="updateAccessory(aIdx, 'badge', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="Badge Tag"
                      class="w-28 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-amber-700 text-[10px] font-semibold outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-amber-300 text-slate-800 dark:text-slate-100"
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
                    class="w-full px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-700 text-[10px] outline-hidden font-medium dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
                  />

                  <textarea
                    :value="a.description || ''"
                    @input="updateAccessory(aIdx, 'description', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Deskripsi fungsi komponen..."
                    class="w-full px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[10px] outline-hidden leading-relaxed dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
                  ></textarea>

                  <div class="flex items-center gap-1.5">
                    <input
                      :value="a.image || ''"
                      @input="updateAccessory(aIdx, 'image', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="URL Gambar Aksesoris"
                      class="flex-1 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-mono outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
                    />
                    <button
                      type="button"
                      @click="openMedia('accessories', aIdx)"
                      class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] text-slate-700 font-semibold cursor-pointer shrink-0 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                    >
                      Pilih
                    </button>
                  </div>

                  <!-- Specs for this accessory -->
                  <div class="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div class="flex items-center justify-between">
                      <span class="text-[10px] font-semibold text-slate-600 dark:text-slate-300">Spesifikasi Komponen</span>
                      <button
                        type="button"
                        @click="addAccessorySpec(aIdx)"
                        class="text-[9px] text-red-600 hover:text-red-700 font-semibold flex items-center gap-0.5 cursor-pointer"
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
                        class="w-24 px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[9px] text-slate-600 outline-hidden font-semibold dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300"
                      />
                      <input
                        :value="spec.value"
                        @input="updateAccessorySpec(aIdx, sIdx, 'value', ($event.target as HTMLInputElement).value)"
                        type="text"
                        placeholder="Nilai"
                        class="flex-1 px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[9px] text-slate-800 outline-hidden dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        @click="removeAccessorySpec(aIdx, sIdx)"
                        class="text-slate-300 hover:text-rose-500 p-0.5 cursor-pointer"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 10: Video & Cara Pasang -->
          <div
            v-if="isSectionVisible('video')"
            :id="'sidebar-section-video'"
            class="bg-white rounded-lg border transition-all duration-300 shadow-2xs overflow-hidden scroll-mt-4 dark:bg-slate-900"
            :class="[
              recentlyFocusedSection === 'video' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'video' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90'),
              { 'opacity-70 bg-slate-50/60 dark:bg-slate-800/40': isSectionHidden('video') }
            ]"
          >
            <div
              @click="toggleSection('video')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer select-none dark:hover:bg-slate-800 dark:text-slate-100"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center font-semibold text-xs">10</span>
                <span class="text-xs font-semibold" :class="isSectionHidden('video') ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'">Video &amp; Panduan Pemasangan</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click.stop="toggleSectionHidden('video')"
                  class="p-1 rounded-lg transition cursor-pointer"
                  :class="isSectionHidden('video') ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                  :title="isSectionHidden('video') ? 'Tampilkan section di halaman' : 'Sembunyikan section dari halaman'"
                >
                  <EyeOff v-if="isSectionHidden('video')" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <Eye v-else class="w-4 h-4 text-slate-400" />
                </button>
                <span v-if="isSectionHidden('video')" class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Hidden
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.video }" />
              </div>
            </div>

            <div v-show="openSections.video" class="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5 bg-slate-50/40 dark:bg-slate-850/50">
              <div class="space-y-1">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">URL YouTube Video Tutorial</label>
                <input
                  :value="getFields().video_url || activePreset.fields.video_url"
                  @input="updateSubField('video_url', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-mono outline-hidden shadow-2xs"
                />
              </div>

              <!-- Installation steps -->
              <div class="space-y-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Langkah Pemasangan ({{ steps.length }})</span>
                  <button
                    type="button"
                    @click="addStep"
                    class="text-[10px] text-red-600 hover:text-red-700 font-semibold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="(st, stIdx) in steps"
                    :key="stIdx"
                    class="flex items-start gap-2 p-2 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs"
                  >
                    <span class="w-5 h-5 rounded-full bg-red-600 text-white font-semibold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {{ stIdx + 1 }}
                    </span>
                    <textarea
                      :value="st"
                      @input="updateStep(stIdx, ($event.target as HTMLTextAreaElement).value)"
                      rows="2"
                      placeholder="Instruksi langkah..."
                      class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px] outline-hidden leading-relaxed dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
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

              <div class="space-y-1 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Catatan Peringatan Instalasi</label>
                <textarea
                  :value="getFields().installation_warning || activePreset.fields.installation_warning"
                  @input="updateSubField('installation_warning', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Peringatan penting..."
                  class="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden leading-relaxed text-xs shadow-2xs"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- SECTION 11: Pengaturan SEO & Kontak -->
          <div
            :id="'sidebar-section-cta_seo'"
            class="bg-white rounded-lg border transition-all duration-300 shadow-2xs overflow-hidden scroll-mt-4 dark:bg-slate-900"
            :class="recentlyFocusedSection === 'cta_seo' ? 'border-blue-600 ring-4 ring-blue-500/30 shadow-md scale-[1.01]' : (activeEditingSection === 'cta_seo' ? 'border-red-500 ring-2 ring-red-500/20 shadow-xs' : 'border-slate-200/90')"
          >
            <button
              type="button"
              @click="toggleSection('cta_seo')"
              class="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer"
            >
              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-semibold text-xs dark:bg-emerald-950/40">11</span>
                <span class="text-xs font-semibold text-slate-900 dark:text-slate-100">Pengaturan SEO, Brosur &amp; WhatsApp</span>
              </div>
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform" :class="{ 'rotate-180': openSections.cta_seo }" />
            </button>

            <div v-show="openSections.cta_seo" class="p-4 border-t border-slate-100 space-y-4 bg-slate-50/40 dark:bg-slate-800/60 dark:border-slate-800">
              <!-- SEO Settings -->
              <div class="space-y-3 p-3 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-semibold text-blue-700 flex items-center gap-1.5 dark:text-blue-300">
                    <Sparkles class="w-3.5 h-3.5" />
                    <span>Search Engine Optimization (SEO)</span>
                  </span>
                  <span class="text-[10px] text-slate-400 font-mono">Google &amp; Sosmed</span>
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">SEO Meta Title</label>
                  <input
                    :value="form.seo_title"
                    @input="updateField('seo_title', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Ecoclip (690 & 1000) - Kencana Ahlinya Baja Ringan"
                    class="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden text-xs shadow-2xs focus:bg-white"
                  />
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">SEO Meta Description</label>
                  <textarea
                    :value="form.meta_description"
                    @input="updateField('meta_description', ($event.target as HTMLTextAreaElement).value)"
                    rows="3"
                    placeholder="Deskripsi produk untuk hasil pencarian Google..."
                    class="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden leading-relaxed text-xs shadow-2xs focus:bg-white"
                  ></textarea>
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">OG / Social Share Image</label>
                  <div class="flex items-center gap-2">
                    <input
                      :value="form.og_image || form.hero_image || activePreset.hero_image"
                      @input="updateField('og_image', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="/assets/img/produk/share-image.webp"
                      class="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-mono outline-hidden shadow-2xs focus:bg-white"
                    />
                    <button
                      type="button"
                      @click="openMedia('og_image')"
                      class="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer shrink-0 shadow-2xs text-[11px] dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                    >
                      Pilih File
                    </button>
                  </div>
                </div>
              </div>

              <!-- WhatsApp & CTA -->
              <div class="space-y-3 p-3 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs">
                <span class="text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5 dark:text-emerald-300">
                  <MessageCircle class="w-3.5 h-3.5" />
                  <span>Kontak WhatsApp &amp; Brosur</span>
                </span>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Nomor WhatsApp Konsultasi</label>
                  <input
                    :value="form.whatsapp_number || activePreset.whatsapp_number"
                    @input="updateField('whatsapp_number', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="6281131158222"
                    class="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 font-mono outline-hidden text-xs shadow-2xs focus:bg-white"
                  />
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Pesan Default WhatsApp</label>
                  <input
                    :value="form.whatsapp_message || activePreset.whatsapp_message"
                    @input="updateField('whatsapp_message', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Halo Kencana, saya ingin konsultasi mengenai produk ini"
                    class="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden text-xs shadow-2xs focus:bg-white"
                  />
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Tautan Brosur PDF</label>
                  <div class="flex items-center gap-2">
                    <input
                      :value="form.brochure_pdf || activePreset.brochure_pdf"
                      @input="updateField('brochure_pdf', ($event.target as HTMLInputElement).value)"
                      type="text"
                      placeholder="/assets/pdf/katalog-ecoclip.pdf"
                      class="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 text-[11px] font-mono outline-hidden shadow-2xs focus:bg-white"
                    />
                    <button
                      type="button"
                      @click="openMedia('brochure_pdf')"
                      class="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer shrink-0 shadow-2xs text-[11px] dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                    >
                      Pilih File
                    </button>
                  </div>
                </div>
              </div>

              <!-- Pre-Footer Banner Settings -->
              <div class="space-y-3 p-3 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs">
                <span class="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5 dark:text-slate-300">
                  <Layers class="w-3.5 h-3.5 text-red-600" />
                  <span>Banner Pre-Footer</span>
                </span>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Tagline Pre-Footer</label>
                  <input
                    :value="getFields().prefooter_tagline || activePreset.fields.prefooter_tagline"
                    @input="updateSubField('prefooter_tagline', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Membangun Negeri"
                    class="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden text-xs shadow-2xs focus:bg-white"
                  />
                </div>

                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Heading Pre-Footer</label>
                  <input
                    :value="getFields().prefooter_heading || activePreset.fields.prefooter_heading"
                    @input="updateSubField('prefooter_heading', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="Bersama KENCANA"
                    class="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 dark:placeholder-slate-500 outline-hidden text-xs shadow-2xs focus:bg-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- ─── RIGHT: LIVE FRONTEND PREVIEW (ACTUAL NUXT COMPONENTS VIA IFRAME) ─── -->
      <main class="flex-1 bg-slate-100 overflow-hidden flex flex-col items-center relative dark:bg-slate-800">
        <!-- Preview Status Bar -->
        <div class="w-full px-4 py-2 bg-white border-b border-slate-200/90 flex items-center justify-between shrink-0 z-10 shadow-2xs dark:bg-slate-900 dark:border-slate-700/80">
          <div class="flex items-center gap-2 text-[11px]">
            <span
              class="w-2 h-2 rounded-full"
              :class="isPreviewReady ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'"
            ></span>
            <span class="font-semibold text-slate-700 dark:text-slate-300">
              {{ isPreviewReady ? 'Live Preview — Komponen Frontend Asli' : 'Menghubungkan ke preview...' }}
            </span>
            <span class="text-slate-300">|</span>
            <span class="text-slate-500 font-mono text-[10px] dark:text-slate-400">
              {{ deviceMode === 'desktop' ? 'Desktop (100%)' : deviceMode === 'tablet' ? 'Tablet (768px)' : 'Mobile (390px)' }}
            </span>
            <span class="text-slate-300">|</span>
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[10px] border border-blue-200/80 dark:bg-blue-950/40 dark:border-blue-900/60 dark:text-blue-300">
              <span class="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
              Elementor Canvas: Klik section untuk edit
            </span>
          </div>
          <div class="flex items-center gap-2">
            <a
              v-if="form.slug"
              :href="publicPreviewUrl"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 transition dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700/80 dark:text-slate-300 dark:hover:text-white"
              title="Buka halaman frontend di tab baru"
            >
              <ExternalLink class="w-3 h-3" />
              <span>Buka di Tab Baru</span>
            </a>
          </div>
        </div>

        <!-- Iframe Canvas Viewport -->
        <div
          class="flex-1 w-full flex items-center justify-center transition-all duration-300"
          :class="deviceMode === 'desktop' ? 'p-2 sm:p-3 overflow-hidden' : 'p-4 sm:p-6 overflow-y-auto custom-scrollbar'"
        >
          <!-- Device Frame Wrapper -->
          <div
            class="transition-all duration-300 bg-white shadow-2xl relative flex flex-col dark:bg-slate-900"
            :class="{
              'w-full h-full rounded-lg border border-slate-300/90 overflow-hidden': deviceMode === 'desktop',
              'w-[768px] h-[calc(100vh-130px)] max-h-[1024px] rounded-lg border-8 border-slate-800 shadow-2xl overflow-hidden shrink-0 my-auto': deviceMode === 'tablet',
              'w-[390px] h-[calc(100vh-130px)] max-h-[844px] rounded-[44px] border-[10px] border-slate-900 shadow-2xl overflow-hidden shrink-0 my-auto': deviceMode === 'mobile',
            }"
          >
            <!-- Mock Browser Chrome (Desktop only) -->
            <div
              v-if="deviceMode === 'desktop'"
              class="h-8 bg-slate-100 border-b border-slate-200/90 px-3 flex items-center justify-between text-[11px] text-slate-500 shrink-0 select-none dark:bg-slate-800 dark:border-slate-700/80 dark:text-slate-400"
            >
              <div class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              </div>
              <div class="px-4 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-[10px] text-slate-600 flex items-center gap-1.5 shadow-2xs max-w-md truncate dark:bg-slate-900 dark:border-slate-700/80 dark:text-slate-300">
                <span class="text-slate-400">https://</span>
                <span class="text-slate-800 font-medium dark:text-slate-100">kencana.id/produk/{{ form.slug || 'detail-produk-ecoclip' }}</span>
              </div>
              <span class="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Frontend Nuxt 3</span>
            </div>

            <!-- Tablet Bezel Top Notch (Tablet only) -->
            <div
              v-if="deviceMode === 'tablet'"
              class="h-4 bg-slate-800 flex items-center justify-center shrink-0"
            >
              <span class="w-2 h-2 rounded-full bg-slate-700"></span>
            </div>

            <!-- Mobile Dynamic Island / Notch (Mobile only) -->
            <div
              v-if="deviceMode === 'mobile'"
              class="h-7 bg-slate-900 flex items-center justify-center shrink-0 pt-1"
            >
              <div class="w-24 h-4 rounded-full bg-black border border-slate-800 flex items-center justify-end px-2">
                <span class="w-2 h-2 rounded-full bg-slate-900"></span>
              </div>
            </div>

            <!-- ACTUAL FRONTEND IFRAME -->
            <iframe
              ref="previewIframeRef"
              :src="previewBaseUrl"
              @load="onIframeLoad"
              class="w-full flex-1 border-0 bg-white dark:bg-slate-900"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              title="Preview Halaman Produk Frontend"
            ></iframe>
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
