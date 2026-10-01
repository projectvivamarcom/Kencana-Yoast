<script setup lang="ts">
import { computed, watch } from 'vue'
import { X, Package } from 'lucide-vue-next'
import type {
  Product, ProductCategory, ProductForm, TemplateType,
  StructuralFields, RoofingFields, InsulationFields, DecorativeDoorFields, GeneralFields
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

function updateField<K extends keyof ProductForm>(key: K, val: ProductForm[K]) {
  emit('update:form', { ...props.form, [key]: val })
}

// Selected category → template type
const selectedCategory = computed(() =>
  props.categories.find(c => c.id === props.form.product_category_id) ?? null
)
const templateType = computed<TemplateType>(() =>
  selectedCategory.value?.template_type ?? 'general-page'
)

// Auto-generate slug from name
watch(() => props.form.name, (name) => {
  if (!isEdit.value || !props.form.slug) {
    const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
    updateField('slug', slug)
  }
})

// Reset fields JSON when category changes
watch(() => props.form.product_category_id, () => {
  updateField('fields', defaultFields(templateType.value))
})

function defaultFields(type: TemplateType): Record<string, any> {
  switch (type) {
    case 'structural-spec':
      return { specs: [], advantages: [], dimensions: [], sni_standard: '' } as StructuralFields
    case 'roofing-visual':
      return { profiles: [], colors: [], material_thickness: '', coating: '' } as RoofingFields
    case 'insulation-tech':
      return { layers: [], performance: [], certifications: [] } as InsulationFields
    case 'decorative-door':
      return { variants: [], finishes: [], swing_types: [], material: '' } as DecorativeDoorFields
    default:
      return { sections: [] } as GeneralFields
  }
}

// ─── Dynamic field helpers ────────────────────
function getFields(): Record<string, any> {
  return props.form.fields ?? {}
}

function setFields(val: Record<string, any>) {
  updateField('fields', val)
}

// Spec rows (structural-spec)
function addSpecRow(key: 'specs' | 'dimensions') {
  const f = { ...getFields() }
  f[key] = [...(f[key] ?? []), { label: '', value: '' }]
  setFields(f)
}
function updateSpecRow(key: 'specs' | 'dimensions', idx: number, field: 'label' | 'value', val: string) {
  const f = { ...getFields() }
  f[key] = f[key].map((r: any, i: number) => i === idx ? { ...r, [field]: val } : r)
  setFields(f)
}
function removeSpecRow(key: 'specs' | 'dimensions', idx: number) {
  const f = { ...getFields() }
  f[key] = f[key].filter((_: any, i: number) => i !== idx)
  setFields(f)
}

// Advantages (structural-spec)
function addAdvantage() {
  const f = { ...getFields() }
  f.advantages = [...(f.advantages ?? []), '']
  setFields(f)
}
function updateAdvantage(idx: number, val: string) {
  const f = { ...getFields() }
  f.advantages = f.advantages.map((a: string, i: number) => i === idx ? val : a)
  setFields(f)
}
function removeAdvantage(idx: number) {
  const f = { ...getFields() }
  f.advantages = f.advantages.filter((_: any, i: number) => i !== idx)
  setFields(f)
}

// General sections
function addSection() {
  const f = { ...getFields() }
  f.sections = [...(f.sections ?? []), { title: '', body: '', image: '' }]
  setFields(f)
}
function updateSection(idx: number, field: string, val: string) {
  const f = { ...getFields() }
  f.sections = f.sections.map((s: any, i: number) => i === idx ? { ...s, [field]: val } : s)
  setFields(f)
}
function removeSection(idx: number) {
  const f = { ...getFields() }
  f.sections = f.sections.filter((_: any, i: number) => i !== idx)
  setFields(f)
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'Aktif', color: 'text-green-700 bg-green-50' },
  { value: 'coming_soon', label: 'Coming Soon', color: 'text-yellow-700 bg-yellow-50' },
  { value: 'discontinued', label: 'Discontinued', color: 'text-red-700 bg-red-50' }
]
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-start justify-center bg-black/50 overflow-y-auto py-6"
      @click.self="emit('close')"
    >
      <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
        <!-- Header -->
        <div class="flex items-center justify-between px-5 py-4 border-b sticky top-0 bg-white z-10 rounded-t-lg">
          <div class="flex items-center gap-2">
            <Package class="w-5 h-5 text-blue-600" />
            <h2 class="font-semibold text-gray-800">
              {{ isEdit ? 'Edit Produk' : 'Tambah Produk Baru' }}
            </h2>
          </div>
          <button @click="emit('close')" class="text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="p-5 space-y-5">
          <!-- ── SECTION: Identitas Produk ── -->
          <section>
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Identitas Produk</h3>
            <div class="space-y-3">
              <!-- Category -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Kategori <span class="text-red-500">*</span></label>
                <select
                  :value="form.product_category_id"
                  @change="updateField('product_category_id', parseInt(($event.target as HTMLSelectElement).value))"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" disabled>-- Pilih Kategori --</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                    {{ cat.name }} — {{ cat.template_type }}
                  </option>
                </select>
                <p v-if="selectedCategory" class="text-xs text-blue-600 mt-0.5">
                  Template: <strong>{{ selectedCategory.template_type }}</strong>
                </p>
              </div>

              <!-- Name -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nama Produk <span class="text-red-500">*</span></label>
                <input
                  type="text"
                  :value="form.name"
                  @input="updateField('name', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="contoh: Kencana Truss C75"
                />
              </div>

              <!-- Slug -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Slug URL</label>
                <input
                  type="text"
                  :value="form.slug"
                  @input="updateField('slug', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p class="text-xs text-gray-400 mt-0.5">URL: /produk/{{ form.slug || '...' }}</p>
              </div>

              <!-- Tagline -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
                <input
                  type="text"
                  :value="form.tagline"
                  @input="updateField('tagline', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Kalimat singkat yang menggambarkan produk"
                />
              </div>

              <!-- Description -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  :value="form.description"
                  @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
                  rows="3"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <!-- Status & Sort Order -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    :value="form.status"
                    @change="updateField('status', ($event.target as HTMLSelectElement).value as any)"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option v-for="opt in STATUS_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Urutan Tampil</label>
                  <input
                    type="number"
                    :value="form.sort_order"
                    @input="updateField('sort_order', parseInt(($event.target as HTMLInputElement).value) || 0)"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                  />
                </div>
              </div>
            </div>
          </section>

          <!-- ── SECTION: Media & Aset ── -->
          <section class="border-t pt-4">
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Media & Aset</h3>
            <div class="grid grid-cols-1 gap-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Hero Image URL</label>
                <input type="text" :value="form.hero_image"
                  @input="updateField('hero_image', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="/storage/products/hero.jpg" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Thumbnail URL</label>
                <input type="text" :value="form.thumbnail"
                  @input="updateField('thumbnail', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="/storage/products/thumb.jpg" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Brosur PDF URL</label>
                  <input type="text" :value="form.brochure_pdf"
                    @input="updateField('brochure_pdf', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="/storage/products/brosur.pdf" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Spesifikasi PDF URL</label>
                  <input type="text" :value="form.spec_sheet_pdf"
                    @input="updateField('spec_sheet_pdf', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="/storage/products/spec.pdf" />
                </div>
              </div>
            </div>
          </section>

          <!-- ── SECTION: Konten Dinamis (sesuai template) ── -->
          <section v-if="form.product_category_id" class="border-t pt-4">
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Konten Produk
              <span class="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs normal-case font-normal">
                Template: {{ templateType }}
              </span>
            </h3>

            <!-- structural-spec -->
            <div v-if="templateType === 'structural-spec'" class="space-y-4">
              <!-- SNI Standard -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Standar SNI</label>
                <input type="text"
                  :value="getFields().sni_standard"
                  @input="setFields({ ...getFields(), sni_standard: ($event.target as HTMLInputElement).value })"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="SNI 4096:2007" />
              </div>
              <!-- Specs -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-sm font-medium text-gray-700">Tabel Spesifikasi</label>
                  <button @click="addSpecRow('specs')" class="text-xs text-blue-600 hover:underline">+ Tambah baris</button>
                </div>
                <div v-for="(row, i) in (getFields().specs ?? [])" :key="i" class="flex gap-2 mb-2">
                  <input type="text" :value="row.label" @input="updateSpecRow('specs', i, 'label', ($event.target as HTMLInputElement).value)"
                    class="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm" placeholder="Label (e.g. TCT)" />
                  <input type="text" :value="row.value" @input="updateSpecRow('specs', i, 'value', ($event.target as HTMLInputElement).value)"
                    class="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm" placeholder="Nilai (e.g. 0.75mm)" />
                  <button @click="removeSpecRow('specs', i)" class="text-red-400 hover:text-red-600 text-xs px-1">✕</button>
                </div>
              </div>
              <!-- Advantages -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-sm font-medium text-gray-700">Keunggulan Produk</label>
                  <button @click="addAdvantage" class="text-xs text-blue-600 hover:underline">+ Tambah</button>
                </div>
                <div v-for="(adv, i) in (getFields().advantages ?? [])" :key="i" class="flex gap-2 mb-2">
                  <input type="text" :value="adv" @input="updateAdvantage(i, ($event.target as HTMLInputElement).value)"
                    class="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm" placeholder="Keunggulan..." />
                  <button @click="removeAdvantage(i)" class="text-red-400 hover:text-red-600 text-xs px-1">✕</button>
                </div>
              </div>
            </div>

            <!-- general-page -->
            <div v-else-if="templateType === 'general-page'" class="space-y-4">
              <div class="flex items-center justify-between mb-2">
                <label class="text-sm font-medium text-gray-700">Bagian Halaman</label>
                <button @click="addSection" class="text-xs text-blue-600 hover:underline">+ Tambah bagian</button>
              </div>
              <div v-for="(section, i) in (getFields().sections ?? [])" :key="i"
                class="border border-gray-200 rounded-md p-3 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-medium text-gray-500">Bagian {{ i + 1 }}</span>
                  <button @click="removeSection(i)" class="text-red-400 hover:text-red-600 text-xs">✕ Hapus</button>
                </div>
                <input type="text" :value="section.title" @input="updateSection(i, 'title', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded px-2 py-1.5 text-sm" placeholder="Judul bagian" />
                <textarea :value="section.body" @input="updateSection(i, 'body', ($event.target as HTMLTextAreaElement).value)"
                  rows="3" class="w-full border border-gray-300 rounded px-2 py-1.5 text-sm" placeholder="Isi konten..." />
                <input type="text" :value="section.image" @input="updateSection(i, 'image', ($event.target as HTMLInputElement).value)"
                  class="w-full border border-gray-300 rounded px-2 py-1.5 text-sm" placeholder="URL gambar (opsional)" />
              </div>
              <p v-if="!(getFields().sections?.length)" class="text-sm text-gray-400 italic">Belum ada bagian. Klik + Tambah bagian.</p>
            </div>

            <!-- Other templates placeholder -->
            <div v-else class="bg-blue-50 border border-blue-200 rounded-md p-4 text-sm text-blue-700">
              <p class="font-medium mb-1">Template: {{ templateType }}</p>
              <p>Form dinamis untuk template ini akan segera tersedia. Data fields akan disimpan sebagai JSON.</p>
            </div>
          </section>

          <!-- ── SECTION: CTA & SEO ── -->
          <section class="border-t pt-4">
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">CTA & SEO</h3>
            <div class="space-y-3">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nomor WhatsApp</label>
                  <input type="text" :value="form.whatsapp_number"
                    @input="updateField('whatsapp_number', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="6281234567890" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">SEO Title</label>
                  <input type="text" :value="form.seo_title"
                    @input="updateField('seo_title', ($event.target as HTMLInputElement).value)"
                    class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="SEO Title" />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
                <textarea :value="form.meta_description"
                  @input="updateField('meta_description', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Deskripsi singkat untuk mesin pencari..." />
              </div>
            </div>
          </section>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-end gap-2 px-5 py-4 border-t bg-gray-50 sticky bottom-0 rounded-b-lg">
          <button @click="emit('close')"
            class="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-100">
            Batal
          </button>
          <button
            @click="emit('save')"
            :disabled="isSaving || !form.name || !form.product_category_id"
            class="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isSaving ? 'Menyimpan...' : (isEdit ? 'Simpan Perubahan' : 'Tambah Produk') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
