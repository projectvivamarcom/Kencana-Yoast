<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X, Package, Image as ImageIcon, Sliders, Layers,
  Video, FileText, CheckCircle2, Plus, Trash2
} from 'lucide-vue-next'
import type {
  Product, ProductCategory, ProductForm, TemplateType
} from '../types/product.types'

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
const activeTab = ref<'general' | 'showcase' | 'specs' | 'features' | 'video' | 'seo'>('general')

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

// Auto-generate slug from name
watch(() => props.form.name, (name) => {
  if (!isEdit.value || !props.form.slug) {
    const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
    updateField('slug', slug)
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
const swatches = computed(() => getFields().swatches || [])
function addSwatch() {
  const list = [...swatches.value, { name: '', bgPattern: '', description: '' }]
  updateSubField('swatches', list)
}
function updateSwatch(idx: number, prop: string, val: string) {
  const list = swatches.value.map((s: any, i: number) => i === idx ? { ...s, [prop]: val } : s)
  updateSubField('swatches', list)
}
function removeSwatch(idx: number) {
  updateSubField('swatches', swatches.value.filter((_: any, i: number) => i !== idx))
}

// 4. Showcase Cards (3 items)
const showcaseItems = computed(() => {
  const items = getFields().showcase_items || []
  if (items.length === 0) {
    return [
      { badge: '', title: '', description: '', image: '' },
      { badge: '', title: '', description: '', image: '' },
      { badge: '', title: '', description: '', image: '' }
    ]
  }
  return items
})
function updateShowcase(idx: number, prop: string, val: string) {
  const list = [...showcaseItems.value]
  list[idx] = { ...list[idx], [prop]: val }
  updateSubField('showcase_items', list)
}

// 5. Features Grid
const features = computed(() => getFields().features || [])
function addFeature() {
  const list = [...features.value, { title: '', description: '', icon: '/assets/icons/1.png' }]
  updateSubField('features', list)
}
function updateFeature(idx: number, prop: string, val: string) {
  const list = features.value.map((f: any, i: number) => i === idx ? { ...f, [prop]: val } : f)
  updateSubField('features', list)
}
function removeFeature(idx: number) {
  updateSubField('features', features.value.filter((_: any, i: number) => i !== idx))
}

// 6. Accessories
const accessories = computed(() => getFields().accessories || [])
function addAccessory() {
  const list = [...accessories.value, { name: '', subtitle: '', image: '', description: '' }]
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

const STATUS_OPTIONS = [
  { value: 'active', label: 'Aktif' },
  { value: 'coming_soon', label: 'Coming Soon' },
  { value: 'discontinued', label: 'Discontinued' }
]
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 overflow-y-auto"
      @click.self="emit('close')"
    >
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        <!-- Modal Top Bar -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-blue-100/70 text-blue-700 rounded-xl">
              <Package class="w-5 h-5" />
            </div>
            <div>
              <h2 class="font-bold text-gray-900 text-base sm:text-lg leading-tight">
                {{ isEdit ? `Edit Produk: ${form.name}` : 'Tambah Produk Baru' }}
              </h2>
              <p class="text-xs text-gray-500">
                Kategori: <strong class="text-blue-700">{{ selectedCategory?.name || 'Belum dipilih' }}</strong>
              </p>
            </div>
          </div>
          <button @click="emit('close')" class="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Horizontal Nav Tabs -->
        <div class="flex border-b border-gray-200 px-6 bg-white overflow-x-auto text-xs font-semibold text-gray-600 gap-2 shrink-0">
          <button
            type="button"
            @click="activeTab = 'general'"
            class="py-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            :class="activeTab === 'general' ? 'border-blue-600 text-blue-700 font-bold' : 'border-transparent hover:text-gray-900'"
          >
            <Package class="w-3.5 h-3.5" />
            <span>1. Dasar &amp; Hero</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'showcase'"
            class="py-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            :class="activeTab === 'showcase' ? 'border-blue-600 text-blue-700 font-bold' : 'border-transparent hover:text-gray-900'"
          >
            <ImageIcon class="w-3.5 h-3.5" />
            <span>2. Showcase &amp; Quote</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'specs'"
            class="py-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            :class="activeTab === 'specs' ? 'border-blue-600 text-blue-700 font-bold' : 'border-transparent hover:text-gray-900'"
          >
            <Sliders class="w-3.5 h-3.5" />
            <span>3. Spesifikasi &amp; Warna</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'features'"
            class="py-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            :class="activeTab === 'features' ? 'border-blue-600 text-blue-700 font-bold' : 'border-transparent hover:text-gray-900'"
          >
            <CheckCircle2 class="w-3.5 h-3.5" />
            <span>4. Fitur &amp; Aksesoris</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'video'"
            class="py-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            :class="activeTab === 'video' ? 'border-blue-600 text-blue-700 font-bold' : 'border-transparent hover:text-gray-900'"
          >
            <Video class="w-3.5 h-3.5" />
            <span>5. Video &amp; Pasang</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'seo'"
            class="py-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            :class="activeTab === 'seo' ? 'border-blue-600 text-blue-700 font-bold' : 'border-transparent hover:text-gray-900'"
          >
            <FileText class="w-3.5 h-3.5" />
            <span>6. Kontak &amp; SEO</span>
          </button>
        </div>

        <!-- Scrollable Tab Content Area -->
        <div class="p-6 overflow-y-auto flex-1 space-y-6">

          <!-- ═════════ TAB 1: DASAR & HERO ═════════ -->
          <div v-show="activeTab === 'general'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Kategori Produk <span class="text-red-500">*</span></label>
                <select
                  :value="form.product_category_id"
                  @change="updateField('product_category_id', parseInt(($event.target as HTMLSelectElement).value))"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" disabled>-- Pilih Kategori --</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                    {{ cat.name }}
                  </option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Nama Produk <span class="text-red-500">*</span></label>
                <input
                  type="text"
                  :value="form.name"
                  @input="updateField('name', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  placeholder="Contoh: Ceiling 3D Kencana"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Slug URL</label>
                <input
                  type="text"
                  :value="form.slug"
                  @input="updateField('slug', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-600"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Status Publikasi</label>
                <select
                  :value="form.status"
                  @change="updateField('status', ($event.target as HTMLSelectElement).value as any)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option v-for="opt in STATUS_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Urutan Tampil (Sort Order)</label>
                <input
                  type="number"
                  :value="form.sort_order"
                  @input="updateField('sort_order', parseInt(($event.target as HTMLInputElement).value) || 0)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  min="0"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Tagline / Headline Produk</label>
              <input
                type="text"
                :value="form.tagline"
                @input="updateField('tagline', ($event.target as HTMLInputElement).value)"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Inovasi Plafon Baja Ringan Dekoratif untuk Estetika Arsitektur Modern"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Foto Hero Background (Latar Atas)</label>
                <input
                  type="text"
                  :value="form.hero_image"
                  @input="updateField('hero_image', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono text-xs"
                  placeholder="/assets/img/ceil.png"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Foto Mockup Produk (Standing Visual)</label>
                <input
                  type="text"
                  :value="form.thumbnail"
                  @input="updateField('thumbnail', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono text-xs"
                  placeholder="/assets/img/ceiling-standing-trimmed.png"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Badge Tag Kategori (Merah)</label>
              <input
                type="text"
                :value="getFields().category_tag"
                @input="updateSubField('category_tag', ($event.target as HTMLInputElement).value)"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="DEKORATIF / ARSITEKTURAL"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Deskripsi Narasi Lengkap</label>
              <textarea
                :value="form.description"
                @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
                rows="4"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm leading-relaxed"
                placeholder="Tuliskan deskripsi narasi lengkap produk di sini..."
              />
            </div>
          </div>

          <!-- ═════════ TAB 2: SHOWCASE & QUOTE ═════════ -->
          <div v-show="activeTab === 'showcase'" class="space-y-6">
            <div class="border-b pb-4">
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Judul Bagian Showcase</label>
              <input
                type="text"
                :value="getFields().showcase_heading"
                @input="updateSubField('showcase_heading', ($event.target as HTMLInputElement).value)"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Keunggulan Desain Plafon Ceiling 3D Kencana"
              />
            </div>

            <!-- 3 Showcase Cards -->
            <div class="space-y-4">
              <h4 class="text-xs font-bold text-gray-500 uppercase tracking-wider">3 Kartu Keunggulan Desain &amp; Struktur</h4>
              
              <div
                v-for="(card, i) in showcaseItems.slice(0, 3)"
                :key="i"
                class="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-3"
              >
                <div class="flex items-center justify-between text-xs font-bold text-blue-700">
                  <span>Kartu {{ i + 1 }} {{ i === 0 ? '(Kartu Besar Kiri)' : '(Kartu Kanan)' }}</span>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[11px] font-semibold text-gray-600 mb-1">Badge Tag</label>
                    <input
                      type="text"
                      :value="card.badge"
                      @input="updateShowcase(i, 'badge', ($event.target as HTMLInputElement).value)"
                      class="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white"
                      placeholder="Isolasi Termal"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] font-semibold text-gray-600 mb-1">Judul Kartu</label>
                    <input
                      type="text"
                      :value="card.title"
                      @input="updateShowcase(i, 'title', ($event.target as HTMLInputElement).value)"
                      class="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white"
                      placeholder="Menahan Panas dengan Lapisan PU"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[11px] font-semibold text-gray-600 mb-1">Deskripsi Singkat</label>
                    <textarea
                      :value="card.description"
                      @input="updateShowcase(i, 'description', ($event.target as HTMLTextAreaElement).value)"
                      rows="2"
                      class="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white"
                      placeholder="Penjelasan ringkas keunggulan..."
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] font-semibold text-gray-600 mb-1">URL Gambar / Foto</label>
                    <input
                      type="text"
                      :value="card.image"
                      @input="updateShowcase(i, 'image', ($event.target as HTMLInputElement).value)"
                      class="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white font-mono"
                      placeholder="/assets/img/ceiling-feature-pu-clean.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Mid-Banner Quote -->
            <div class="border-t pt-5 space-y-3">
              <h4 class="text-xs font-bold text-gray-700 uppercase tracking-wider">Blok Mid-Banner Quote Estetika</h4>
              
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Kalimat Quote</label>
                <textarea
                  :value="getFields().banner_text"
                  @input="updateSubField('banner_text', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern."
                />
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium text-gray-600 mb-1">Foto Latar Banner (Background)</label>
                  <input
                    type="text"
                    :value="getFields().banner_bg_image"
                    @input="updateSubField('banner_bg_image', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 text-xs font-mono"
                    placeholder="/assets/img/Group-48096920-1.jpg"
                  />
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-600 mb-1">Teks Tombol CTA</label>
                  <input
                    type="text"
                    :value="getFields().cta_text"
                    @input="updateSubField('cta_text', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 text-xs"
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
                <label class="text-xs font-bold text-gray-700 uppercase">Bar 4 Parameter Metrik Utama</label>
                <button type="button" @click="addMetric" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1">
                  <Plus class="w-3.5 h-3.5" /> Tambah Metrik
                </button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div v-for="(m, i) in metrics" :key="i" class="flex gap-2 items-center bg-gray-50 p-2 rounded-lg border">
                  <input
                    type="text"
                    :value="m.label"
                    @input="updateMetric(i, 'label', ($event.target as HTMLInputElement).value)"
                    placeholder="Label (e.g. Lebar Efektif)"
                    class="w-1/2 border border-gray-300 rounded px-2 py-1 text-xs bg-white"
                  />
                  <input
                    type="text"
                    :value="m.value"
                    @input="updateMetric(i, 'value', ($event.target as HTMLInputElement).value)"
                    placeholder="Nilai (e.g. 200 mm)"
                    class="w-1/2 border border-gray-300 rounded px-2 py-1 text-xs bg-white"
                  />
                  <button type="button" @click="removeMetric(i)" class="text-red-400 hover:text-red-600 p-1">
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Specifications Table -->
            <div class="border-t pt-4">
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-bold text-gray-700 uppercase">Tabel Parameter Detail Spesifikasi</label>
                <button type="button" @click="addSpec" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1">
                  <Plus class="w-3.5 h-3.5" /> Tambah Baris
                </button>
              </div>
              <div class="space-y-2">
                <div v-for="(s, i) in specs" :key="i" class="flex gap-2 items-center">
                  <input
                    type="text"
                    :value="s.label"
                    @input="updateSpec(i, 'label', ($event.target as HTMLInputElement).value)"
                    placeholder="Nama Parameter (e.g. Tinggi Profil)"
                    class="w-1/2 border border-gray-300 rounded px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    :value="s.value"
                    @input="updateSpec(i, 'value', ($event.target as HTMLInputElement).value)"
                    placeholder="Nilai Spesifikasi (e.g. 15 mm)"
                    class="w-1/2 border border-gray-300 rounded px-2.5 py-1.5 text-xs"
                  />
                  <button type="button" @click="removeSpec(i)" class="text-red-400 hover:text-red-600 p-1">
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Color Swatches -->
            <div class="border-t pt-4">
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-bold text-gray-700 uppercase">Pilihan Warna / Motif Kayu (Color Swatches)</label>
                <button type="button" @click="addSwatch" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1">
                  <Plus class="w-3.5 h-3.5" /> Tambah Varian Warna
                </button>
              </div>
              <div class="space-y-2">
                <div v-for="(sw, i) in swatches" :key="i" class="p-3 bg-gray-50 border rounded-lg flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                  <input
                    type="text"
                    :value="sw.name"
                    @input="updateSwatch(i, 'name', ($event.target as HTMLInputElement).value)"
                    placeholder="Nama Motif (e.g. Cherry Wood)"
                    class="w-full sm:w-1/3 border border-gray-300 rounded px-2 py-1 text-xs bg-white"
                  />
                  <input
                    type="text"
                    :value="sw.bgPattern"
                    @input="updateSwatch(i, 'bgPattern', ($event.target as HTMLInputElement).value)"
                    placeholder="URL Gambar Swatch"
                    class="w-full sm:w-1/3 border border-gray-300 rounded px-2 py-1 text-xs bg-white font-mono"
                  />
                  <input
                    type="text"
                    :value="sw.description"
                    @input="updateSwatch(i, 'description', ($event.target as HTMLInputElement).value)"
                    placeholder="Deskripsi Singkat"
                    class="w-full sm:w-1/3 border border-gray-300 rounded px-2 py-1 text-xs bg-white"
                  />
                  <button type="button" @click="removeSwatch(i)" class="text-red-400 hover:text-red-600 p-1 shrink-0">
                    <Trash2 class="w-3.5 h-3.5" />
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
                <label class="text-xs font-bold text-gray-700 uppercase">Poin Fitur &amp; Keunggulan (Grid Icon)</label>
                <button type="button" @click="addFeature" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1">
                  <Plus class="w-3.5 h-3.5" /> Tambah Keunggulan
                </button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div v-for="(feat, i) in features" :key="i" class="p-3 bg-gray-50 border rounded-lg space-y-2">
                  <div class="flex justify-between items-center">
                    <span class="text-xs font-semibold text-gray-500">Poin {{ i + 1 }}</span>
                    <button type="button" @click="removeFeature(i)" class="text-red-400 hover:text-red-600">
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    :value="feat.title"
                    @input="updateFeature(i, 'title', ($event.target as HTMLInputElement).value)"
                    placeholder="Judul (e.g. Tahan Lembap & Anti Rayap)"
                    class="w-full border border-gray-300 rounded px-2 py-1 text-xs bg-white font-medium"
                  />
                  <input
                    type="text"
                    :value="feat.description"
                    @input="updateFeature(i, 'description', ($event.target as HTMLInputElement).value)"
                    placeholder="Keterangan singkat..."
                    class="w-full border border-gray-300 rounded px-2 py-1 text-xs bg-white text-gray-600"
                  />
                </div>
              </div>
            </div>

            <!-- Accessories List -->
            <div class="border-t pt-4">
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-bold text-gray-700 uppercase">Aksesoris &amp; Komponen Penunjang</label>
                <button type="button" @click="addAccessory" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1">
                  <Plus class="w-3.5 h-3.5" /> Tambah Aksesoris
                </button>
              </div>
              <div class="space-y-3">
                <div v-for="(acc, i) in accessories" :key="i" class="p-3 bg-gray-50 border rounded-lg space-y-2">
                  <div class="flex justify-between items-center">
                    <span class="text-xs font-semibold text-gray-500">Aksesoris {{ i + 1 }}</span>
                    <button type="button" @click="removeAccessory(i)" class="text-red-400 hover:text-red-600">
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      :value="acc.name"
                      @input="updateAccessory(i, 'name', ($event.target as HTMLInputElement).value)"
                      placeholder="Nama (e.g. Hollow / Baut Waferhead)"
                      class="border border-gray-300 rounded px-2 py-1 text-xs bg-white"
                    />
                    <input
                      type="text"
                      :value="acc.image"
                      @input="updateAccessory(i, 'image', ($event.target as HTMLInputElement).value)"
                      placeholder="URL Gambar Aksesoris"
                      class="border border-gray-300 rounded px-2 py-1 text-xs bg-white font-mono"
                    />
                  </div>
                  <textarea
                    :value="acc.description"
                    @input="updateAccessory(i, 'description', ($event.target as HTMLTextAreaElement).value)"
                    rows="2"
                    placeholder="Deskripsi singkat aksesoris penunjang..."
                    class="w-full border border-gray-300 rounded px-2 py-1 text-xs bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- ═════════ TAB 5: VIDEO & PASANG ═════════ -->
          <div v-show="activeTab === 'video'" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">URL Video YouTube Tutorial Pasang</label>
              <input
                type="text"
                :value="getFields().video_url"
                @input="updateSubField('video_url', ($event.target as HTMLInputElement).value)"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono"
                placeholder="https://www.youtube.com/watch?v=0h5G2cW3Npk"
              />
              <p class="text-xs text-gray-400 mt-1">Kosongkan jika produk ini tidak memiliki video tutorial.</p>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-bold text-gray-700 uppercase">Langkah-Langkah Pemasangan (Checklist)</label>
                <button type="button" @click="addStep" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1">
                  <Plus class="w-3.5 h-3.5" /> Tambah Langkah
                </button>
              </div>
              <div class="space-y-2">
                <div v-for="(st, i) in steps" :key="i" class="flex gap-2 items-center">
                  <span class="w-6 text-xs text-gray-400 font-bold">{{ i + 1 }}.</span>
                  <input
                    type="text"
                    :value="st"
                    @input="updateStep(i, ($event.target as HTMLInputElement).value)"
                    placeholder="Tuliskan petunjuk langkah pemasangan..."
                    class="flex-1 border border-gray-300 rounded px-2.5 py-1.5 text-xs"
                  />
                  <button type="button" @click="removeStep(i)" class="text-red-400 hover:text-red-600 p-1">
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- ═════════ TAB 6: KONTAK & SEO ═════════ -->
          <div v-show="activeTab === 'seo'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Nomor WhatsApp Konsultasi</label>
                <input
                  type="text"
                  :value="form.whatsapp_number"
                  @input="updateField('whatsapp_number', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="6281234567890"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Teks Pesan WhatsApp Otomatis</label>
                <input
                  type="text"
                  :value="form.whatsapp_message"
                  @input="updateField('whatsapp_message', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="Halo Kencana, saya ingin konsultasi..."
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">URL Dokumen Brosur PDF</label>
                <input
                  type="text"
                  :value="form.brochure_pdf"
                  @input="updateField('brochure_pdf', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                  placeholder="/storage/products/brosur-ceiling-3d.pdf"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">URL Gambar Teknis (Spesifikasi Drawing)</label>
                <input
                  type="text"
                  :value="getFields().technical_image"
                  @input="updateSubField('technical_image', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                  placeholder="/assets/img/spekceiling.png"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">SEO Meta Title</label>
              <input
                type="text"
                :value="form.seo_title"
                @input="updateField('seo_title', ($event.target as HTMLInputElement).value)"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Ceiling 3D Kencana - Plafon Baja Ringan Dekoratif Modern"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">SEO Meta Description</label>
              <textarea
                :value="form.meta_description"
                @input="updateField('meta_description', ($event.target as HTMLTextAreaElement).value)"
                rows="2"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Deskripsi untuk Google Search Engine..."
              />
            </div>
          </div>

        </div>

        <!-- Modal Bottom Actions -->
        <div class="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between shrink-0">
          <button
            type="button"
            @click="emit('close')"
            class="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            @click="emit('save')"
            :disabled="isSaving || !form.name || !form.product_category_id"
            class="px-6 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isSaving ? 'Menyimpan...' : (isEdit ? 'Simpan Perubahan' : 'Terbitkan Produk Baru') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
