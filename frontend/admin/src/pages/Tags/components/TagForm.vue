<script setup lang="ts">
defineProps<{
  name: string
  slug: string
  description: string
}>()

const emit = defineEmits<{
  (e: 'update:name', val: string): void
  (e: 'update:slug', val: string): void
  (e: 'update:description', val: string): void
  (e: 'submit'): void
}>()
</script>

<template>
  <form @submit.prevent="emit('submit')" class="space-y-4">
    <h2 class="text-[14px] font-semibold text-[#1d2327] dark:text-white">Tambah Tag</h2>

    <!-- Name -->
    <div>
      <label for="tag-name" class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Nama</label>
      <input
        id="tag-name"
        type="text"
        :value="name"
        @input="emit('update:name', ($event.target as HTMLInputElement).value)"
        class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[4px] px-2.5 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1] outline-none"
      />
    </div>

    <!-- Slug -->
    <div>
      <div class="flex items-center gap-1.5 mb-1">
        <label for="tag-slug" class="text-[13px] font-medium text-[#1d2327] dark:text-slate-200">Slug</label>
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
        id="tag-slug"
        type="text"
        :value="slug"
        @input="emit('update:slug', ($event.target as HTMLInputElement).value)"
        class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[4px] px-2.5 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1] outline-none"
      />
    </div>

    <!-- Description -->
    <div>
      <label for="tag-desc" class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Deskripsi</label>
      <textarea
        id="tag-desc"
        :value="description"
        @input="emit('update:description', ($event.target as HTMLTextAreaElement).value)"
        rows="4"
        class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[4px] px-2.5 py-1.5 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1] outline-none"
      ></textarea>
    </div>

    <!-- Submit Button -->
    <div class="pt-1">
      <button
        type="submit"
        class="bg-[#2271b1] hover:bg-[#135e96] text-white text-[13px] font-medium px-3.5 py-1.5 rounded-[3px] border border-[#2271b1] shadow-xs cursor-pointer"
      >
        Tambah Tag
      </button>
    </div>
  </form>
</template>
