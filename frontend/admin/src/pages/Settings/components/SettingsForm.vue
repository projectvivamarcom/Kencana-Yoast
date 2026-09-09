<script setup lang="ts">
import { Save } from 'lucide-vue-next'

defineProps<{
  siteTitle: string
  tagline: string
  adminEmail: string
  apiBaseUrl: string
  defaultRobotsMeta: string
  enableAutoAnalysis: boolean
}>()

const emit = defineEmits<{
  (e: 'update:siteTitle', val: string): void
  (e: 'update:tagline', val: string): void
  (e: 'update:adminEmail', val: string): void
  (e: 'update:apiBaseUrl', val: string): void
  (e: 'update:defaultRobotsMeta', val: string): void
  (e: 'update:enableAutoAnalysis', val: boolean): void
  (e: 'save'): void
}>()
</script>

<template>
  <div class="bg-white border border-wp-border rounded shadow-xs p-6 space-y-5 max-w-3xl text-xs text-gray-700">
    <!-- Site Title -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800">Site Title</label>
      <div class="sm:col-span-2">
        <input 
          type="text" 
          :value="siteTitle"
          @input="emit('update:siteTitle', ($event.target as HTMLInputElement).value)"
          class="wp-input text-xs" 
        />
      </div>
    </div>

    <!-- Tagline -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800">Tagline</label>
      <div class="sm:col-span-2">
        <input 
          type="text" 
          :value="tagline"
          @input="emit('update:tagline', ($event.target as HTMLInputElement).value)"
          class="wp-input text-xs" 
        />
        <p class="text-[11px] text-gray-400 mt-1">In a few words, explain what this site is about.</p>
      </div>
    </div>

    <!-- Administration Email -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800">Administration Email</label>
      <div class="sm:col-span-2">
        <input 
          type="email" 
          :value="adminEmail"
          @input="emit('update:adminEmail', ($event.target as HTMLInputElement).value)"
          class="wp-input text-xs" 
        />
      </div>
    </div>

    <!-- Divider -->
    <div class="border-t border-gray-200 my-4"></div>

    <h3 class="font-bold text-sm text-gray-900">Kencana SEO Engine Integration</h3>

    <!-- API Base URL -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800">FastAPI Base URL</label>
      <div class="sm:col-span-2">
        <input 
          type="text" 
          :value="apiBaseUrl"
          @input="emit('update:apiBaseUrl', ($event.target as HTMLInputElement).value)"
          class="wp-input text-xs font-mono" 
        />
        <p class="text-[11px] text-gray-400 mt-1">Default: <code>http://127.0.0.1:8000</code></p>
      </div>
    </div>

    <!-- Default Robots Meta -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800">Default Robots Meta</label>
      <div class="sm:col-span-2">
        <select 
          :value="defaultRobotsMeta"
          @change="emit('update:defaultRobotsMeta', ($event.target as HTMLSelectElement).value)"
          class="wp-select w-full text-xs"
        >
          <option value="index, follow">index, follow (Recommended)</option>
          <option value="noindex, follow">noindex, follow</option>
          <option value="noindex, nofollow">noindex, nofollow</option>
        </select>
      </div>
    </div>

    <!-- Auto Analysis Checkbox -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800">Auto SEO Analysis</label>
      <div class="sm:col-span-2 flex items-center space-x-2">
        <input 
          type="checkbox" 
          id="auto-analyze" 
          :checked="enableAutoAnalysis"
          @change="emit('update:enableAutoAnalysis', ($event.target as HTMLInputElement).checked)"
          class="rounded border-gray-300 text-wp-blue" 
        />
        <label for="auto-analyze" class="cursor-pointer select-none">
          Run background real-time debounced analysis as authors write in the editor
        </label>
      </div>
    </div>

    <div class="pt-4 border-t border-gray-200 flex justify-start">
      <button 
        type="button" 
        @click="emit('save')" 
        class="wp-btn-primary py-2 px-5 text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
      >
        <Save class="w-3.5 h-3.5" />
        <span>Save Changes</span>
      </button>
    </div>
  </div>
</template>
