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
    <h2 class="text-[14px] font-semibold text-[#1d2327] dark:text-white">Add Tag</h2>

    <!-- Name -->
    <div>
      <label for="tag-name" class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Name</label>
      <input
        id="tag-name"
        type="text"
        :value="name"
        @input="emit('update:name', ($event.target as HTMLInputElement).value)"
        class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[4px] px-2.5 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1] outline-none"
      />
      <p class="text-[12px] text-[#646970] dark:text-slate-400 mt-1">The name is how it appears on your site.</p>
    </div>

    <!-- Slug -->
    <div>
      <label for="tag-slug" class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Slug</label>
      <input
        id="tag-slug"
        type="text"
        :value="slug"
        @input="emit('update:slug', ($event.target as HTMLInputElement).value)"
        class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[4px] px-2.5 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1] outline-none"
      />
      <p class="text-[12px] text-[#646970] mt-1 leading-relaxed dark:text-slate-300">
        The “slug” is the URL-friendly version of the name. It is usually all lowercase and contains only letters, numbers, and hyphens.
      </p>
    </div>

    <!-- Description -->
    <div>
      <label for="tag-desc" class="block text-[13px] font-medium text-[#1d2327] dark:text-slate-200 mb-1">Description</label>
      <textarea
        id="tag-desc"
        :value="description"
        @input="emit('update:description', ($event.target as HTMLTextAreaElement).value)"
        rows="5"
        class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[4px] px-2.5 py-1.5 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1] outline-none"
      ></textarea>
      <p class="text-[12px] text-[#646970] mt-1 leading-relaxed dark:text-slate-300">
        The description is not prominent by default; however, some themes may show it.
      </p>
    </div>

    <!-- Submit Button -->
    <div class="pt-1">
      <button
        type="submit"
        class="bg-[#2271b1] hover:bg-[#135e96] text-white text-[13px] font-medium px-3.5 py-1.5 rounded-[3px] border border-[#2271b1] shadow-xs cursor-pointer"
      >
        Add Tag
      </button>
    </div>
  </form>
</template>
