<script setup lang="ts">
import { computed, watch } from 'vue'
import { X, Layers, Info } from 'lucide-vue-next'
import { TEMPLATE_OPTIONS } from '../types/product.types'
import type { ProductCategory, ProductCategoryForm, TemplateType } from '../types/product.types'

const props = defineProps<{
  isOpen: boolean
  editingCategory: ProductCategory | null
  form: ProductCategoryForm
  isSaving: boolean
}>()

const emit = defineEmits<{
  (e: 'update:form', val: ProductCategoryForm): void
  (e: 'save'): void
  (e: 'close'): void
}>()

const isEdit = computed(() => !!props.editingCategory)

function updateField<K extends keyof ProductCategoryForm>(key: K, val: ProductCategoryForm[K]) {
  emit('update:form', { ...props.form, [key]: val })
}

// Auto-generate slug from name
watch(() => props.form.name, (name) => {
  if (!isEdit.value || !props.form.slug) {
    const slug = name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
    updateField('slug', slug)
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      @click.self="emit('close')"
    >
      <div class="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-lg shadow-xl w-full max-w-lg mx-4 max-h-[90vh] flex flex-col">
        <!-- Header -->
        <div class="flex items-center justify-between px-5 py-4 border-b dark:border-slate-800">
          <div class="flex items-center gap-2">
            <Layers class="w-5 h-5 text-blue-600" />
            <h2 class="font-semibold text-gray-800 dark:text-slate-100">
              {{ isEdit ? 'Edit Kategori' : 'Tambah Kategori' }}
            </h2>
          </div>
          <button @click="emit('close')" class="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Body -->
        <div class="p-5 overflow-y-auto space-y-4">
          <!-- Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Nama Kategori <span class="text-red-500">*</span></label>
            <input
              type="text"
              :value="form.name"
              @input="updateField('name', ($event.target as HTMLInputElement).value)"
              class="w-full border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Baja Ringan"
            />
          </div>

          <!-- Slug -->
          <div>
            <label class="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              <span>Slug URL</span>
              <Info class="w-3.5 h-3.5 text-gray-400" v-tooltip.top="'Otomatis dibuat dari nama'" />
            </label>
            <input
              type="text"
              :value="form.slug"
              @input="updateField('slug', ($event.target as HTMLInputElement).value)"
              class="w-full border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 text-sm bg-gray-50 dark:bg-slate-850 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="baja-ringan"
            />
          </div>

          <!-- Template Type -->
          <div>
            <label class="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              <span>Template Layout <span class="text-red-500">*</span></span>
              <Info
                v-if="TEMPLATE_OPTIONS.find(o => o.value === form.template_type)?.description"
                class="w-3.5 h-3.5 text-gray-400"
                v-tooltip.top="TEMPLATE_OPTIONS.find(o => o.value === form.template_type)?.description"
              />
            </label>
            <select
              :value="form.template_type"
              @change="updateField('template_type', ($event.target as HTMLSelectElement).value as TemplateType)"
              class="w-full border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option v-for="opt in TEMPLATE_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>

          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Deskripsi</label>
            <textarea
              :value="form.description"
              @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
              rows="3"
              class="w-full border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Deskripsi kategori..."
            />
          </div>

          <!-- Icon & Sort Order -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Ikon (Emoji)</label>
              <input
                type="text"
                :value="form.icon"
                @input="updateField('icon', ($event.target as HTMLInputElement).value)"
                class="w-full border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="🏗️"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Urutan</label>
              <input
                type="number"
                :value="form.sort_order"
                @input="updateField('sort_order', parseInt(($event.target as HTMLInputElement).value) || 0)"
                class="w-full border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
              />
            </div>
          </div>

          <!-- Active status -->
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none"
              :class="form.is_active ? 'bg-blue-600' : 'bg-gray-200'"
              @click="updateField('is_active', !form.is_active)"
            >
              <span
                class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-slate-900"
                :class="form.is_active ? 'translate-x-4' : 'translate-x-0'"
              />
            </button>
            <span class="text-sm text-gray-700 dark:text-slate-300">{{ form.is_active ? 'Aktif' : 'Nonaktif' }}</span>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-end gap-2 px-5 py-4 border-t dark:border-slate-800 bg-gray-50 dark:bg-slate-850">
          <button
            @click="emit('close')"
            class="px-4 py-2 text-sm text-gray-700 dark:text-slate-300 border border-gray-300 dark:border-slate-700 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Batal
          </button>
          <button
            @click="emit('save')"
            :disabled="isSaving || !form.name"
            class="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
