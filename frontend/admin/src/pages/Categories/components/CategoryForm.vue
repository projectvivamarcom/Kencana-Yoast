<script setup lang="ts">
import { ref } from 'vue'
import type { Category } from '../types/category.types'

defineProps<{
  name: string
  nameError?: string
  slug: string
  parent: number | null
  description: string
  colorBg: string
  colorText: string
  categories: Category[]
}>()

const emit = defineEmits<{
  (e: 'update:name', val: string): void
  (e: 'update:slug', val: string): void
  (e: 'update:parent', val: number | null): void
  (e: 'update:description', val: string): void
  (e: 'update:colorBg', val: string): void
  (e: 'update:colorText', val: string): void
  (e: 'submit'): void
}>()

const colorBgInput = ref<HTMLInputElement | null>(null)
const colorTextInput = ref<HTMLInputElement | null>(null)
</script>

<template>
  <form @submit.prevent="emit('submit')" class="space-y-4">
    <h2 class="text-[14px] font-semibold text-[#1d2327] dark:text-white">Tambah Kategori</h2>

    <!-- Name -->
    <div>
      <label for="cat-name" class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Nama</label>
      <input
        id="cat-name"
        type="text"
        :value="name"
        @input="emit('update:name', ($event.target as HTMLInputElement).value)"
        class="w-full border rounded-[4px] px-2.5 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1] outline-none"
        :class="nameError ? 'border-red-500 dark:border-red-500' : 'border-[#8c8f94] dark:border-slate-700'"
      />
      <p v-if="nameError" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ nameError }}</p>
    </div>

    <!-- Slug -->
    <div>
      <div class="flex items-center gap-1.5 mb-1">
        <label for="cat-slug" class="text-[13px] font-medium text-[#1d2327] dark:text-slate-200">Slug</label>
        <span
          v-tooltip.top="'Versi ramah-URL dari nama (huruf kecil, angka, dan tanda hubung).'"
          title="Versi ramah-URL dari nama (huruf kecil, angka, dan tanda hubung)."
          class="inline-flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-help"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
        </span>
      </div>
      <input
        id="cat-slug"
        type="text"
        :value="slug"
        @input="emit('update:slug', ($event.target as HTMLInputElement).value)"
        class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[4px] px-2.5 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1] outline-none"
      />
    </div>

    <!-- Parent Category -->
    <div>
      <div class="flex items-center gap-1.5 mb-1">
        <label for="cat-parent" class="text-[13px] font-medium text-[#1d2327] dark:text-slate-200">Kategori Induk</label>
        <span
          v-tooltip.top="'Opsional. Pilih induk untuk membuat hierarki kategori.'"
          title="Opsional. Pilih induk untuk membuat hierarki kategori."
          class="inline-flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-help"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
        </span>
      </div>
      <select
        id="cat-parent"
        :value="parent === null ? '' : parent"
        @change="emit('update:parent', ($event.target as HTMLSelectElement).value ? Number(($event.target as HTMLSelectElement).value) : null)"
        class="w-full border border-[#8c8f94] rounded-[4px] px-2.5 py-1.5 text-[13px] bg-white text-[#2c3338] focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
      >
        <option value="">Tidak ada</option>
        <option v-for="cat in categories" :key="cat.id" :value="cat.id">
          {{ cat.name }}
        </option>
      </select>
    </div>

    <!-- Description -->
    <div>
      <label for="cat-desc" class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Deskripsi</label>
      <textarea
        id="cat-desc"
        :value="description"
        @input="emit('update:description', ($event.target as HTMLTextAreaElement).value)"
        rows="4"
        class="w-full border border-[#8c8f94] rounded-[4px] px-2.5 py-1.5 text-[13px] bg-white text-[#2c3338] focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
      ></textarea>
    </div>

    <!-- Fancy category background -->
    <div>
      <label class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Warna Latar</label>
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="colorBgInput?.click()"
          class="w-6 h-6 border border-[#8c8f94] rounded-xs shadow-xs dark:border-slate-700/80"
          :style="{ backgroundColor: colorBg }"
        ></button>
        <button
          type="button"
          @click="colorBgInput?.click()"
          class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] text-xs px-2.5 py-1 rounded-[3px] font-normal cursor-pointer dark:bg-slate-800/60 dark:hover:bg-slate-800"
        >
          Pilih Warna
        </button>
        <input
          ref="colorBgInput"
          type="color"
          :value="colorBg"
          @input="emit('update:colorBg', ($event.target as HTMLInputElement).value)"
          class="hidden text-slate-800 dark:text-slate-100"
        />
      </div>
    </div>

    <!-- Fancy category text color -->
    <div>
      <label class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Warna Teks</label>
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="colorTextInput?.click()"
          class="w-6 h-6 border border-[#8c8f94] rounded-xs shadow-xs dark:border-slate-700/80"
          :style="{ backgroundColor: colorText }"
        ></button>
        <button
          type="button"
          @click="colorTextInput?.click()"
          class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] text-xs px-2.5 py-1 rounded-[3px] font-normal cursor-pointer dark:bg-slate-800/60 dark:hover:bg-slate-800"
        >
          Pilih Warna
        </button>
        <input
          ref="colorTextInput"
          type="color"
          :value="colorText"
          @input="emit('update:colorText', ($event.target as HTMLInputElement).value)"
          class="hidden text-slate-800 dark:text-slate-100"
        />
      </div>
    </div>

    <!-- Submit Button -->
    <div class="pt-1">
      <button
        type="submit"
        class="bg-[#2271b1] hover:bg-[#135e96] text-white text-[13px] font-medium px-3.5 py-1.5 rounded-[3px] border border-[#2271b1] shadow-xs cursor-pointer"
      >
        Tambah Kategori
      </button>
    </div>
  </form>
</template>
