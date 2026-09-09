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
  <div class="space-y-3 bg-white p-4 border border-wp-border rounded shadow-xs text-xs">
    <h2 class="text-sm font-semibold text-gray-800 pb-2 border-b border-gray-100">Add New Category</h2>
    <div class="space-y-1">
      <label class="font-semibold text-gray-700">Name</label>
      <input 
        type="text" 
        :value="name"
        @input="emit('update:name', ($event.target as HTMLInputElement).value)"
        placeholder="e.g. Perumahan Mewah" 
        class="wp-input text-xs" 
      />
      <p class="text-[11px] text-gray-400">The name is how it appears on your site.</p>
    </div>

    <div class="space-y-1">
      <label class="font-semibold text-gray-700">Slug</label>
      <input 
        type="text" 
        :value="slug"
        @input="emit('update:slug', ($event.target as HTMLInputElement).value)"
        placeholder="perumahan-mewah" 
        class="wp-input text-xs font-mono" 
      />
      <p class="text-[11px] text-gray-400">The "slug" is the URL-friendly version of the name.</p>
    </div>

    <div class="space-y-1">
      <label class="font-semibold text-gray-700">Description</label>
      <textarea 
        :value="description"
        @input="emit('update:description', ($event.target as HTMLTextAreaElement).value)"
        rows="3" 
        class="wp-input text-xs"
      ></textarea>
    </div>

    <button 
      type="button" 
      @click="emit('submit')" 
      class="wp-btn-primary py-1.5 px-4 text-xs font-semibold cursor-pointer"
    >
      Add New Category
    </button>
  </div>
</template>
