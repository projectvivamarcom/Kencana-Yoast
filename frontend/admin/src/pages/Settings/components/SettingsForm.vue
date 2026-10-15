<script setup lang="ts">
import { Save, Sun, Moon, Monitor } from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'

const { theme, setTheme } = useTheme()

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
  <div class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded shadow-xs p-6 space-y-5 max-w-3xl text-xs text-gray-700 dark:text-slate-300">
    <!-- Theme Appearance -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center pb-5 border-b border-gray-100 dark:border-slate-800">
      <label class="font-semibold text-gray-800 dark:text-slate-100">Tema Antarmuka</label>
      <div class="sm:col-span-2">
        <div class="flex items-center gap-3">
          <button
            type="button"
            @click="setTheme('light')"
            class="flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer"
            :class="theme === 'light'
              ? 'border-[#E30613] bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold shadow-xs'
              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'"
          >
            <Sun class="w-3.5 h-3.5 text-amber-500" />
            <span>Terang</span>
          </button>

          <button
            type="button"
            @click="setTheme('dark')"
            class="flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer"
            :class="theme === 'dark'
              ? 'border-[#E30613] bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold shadow-xs'
              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'"
          >
            <Moon class="w-3.5 h-3.5 text-indigo-400" />
            <span>Gelap</span>
          </button>

          <button
            type="button"
            @click="setTheme('system')"
            class="flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer"
            :class="theme === 'system'
              ? 'border-[#E30613] bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold shadow-xs'
              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'"
          >
            <Monitor class="w-3.5 h-3.5 text-slate-400" />
            <span>Sistem</span>
          </button>
        </div>
        <p class="text-[11px] text-gray-400 dark:text-slate-500 mt-2">Pilih mode tampilan dashboard yang paling nyaman bagi Anda.</p>
      </div>
    </div>

    <!-- Site Title -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800 dark:text-slate-100">Site Title</label>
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
      <label class="font-semibold text-gray-800 dark:text-slate-100">Tagline</label>
      <div class="sm:col-span-2">
        <input 
          type="text" 
          :value="tagline"
          @input="emit('update:tagline', ($event.target as HTMLInputElement).value)"
          class="wp-input text-xs" 
        />
        <p class="text-[11px] text-gray-400 dark:text-slate-500 mt-1">In a few words, explain what this site is about.</p>
      </div>
    </div>

    <!-- Administration Email -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800 dark:text-slate-100">Administration Email</label>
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
    <div class="border-t border-gray-200 dark:border-slate-800 my-4"></div>

    <h3 class="font-bold text-sm text-gray-900 dark:text-slate-100">Kencana SEO Engine Integration</h3>

    <!-- API Base URL -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800 dark:text-slate-100">FastAPI Base URL</label>
      <div class="sm:col-span-2">
        <input 
          type="text" 
          :value="apiBaseUrl"
          @input="emit('update:apiBaseUrl', ($event.target as HTMLInputElement).value)"
          class="wp-input text-xs font-mono" 
        />
        <p class="text-[11px] text-gray-400 dark:text-slate-500 mt-1">Default: <code>http://127.0.0.1:8000</code></p>
      </div>
    </div>

    <!-- Default Robots Meta -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <label class="font-semibold text-gray-800 dark:text-slate-100">Default Robots Meta</label>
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
      <label class="font-semibold text-gray-800 dark:text-slate-100">Auto SEO Analysis</label>
      <div class="sm:col-span-2 flex items-center space-x-2">
        <input 
          type="checkbox" 
          id="auto-analyze" 
          :checked="enableAutoAnalysis"
          @change="emit('update:enableAutoAnalysis', ($event.target as HTMLInputElement).checked)"
          class="rounded border-gray-300 text-wp-blue" 
        />
        <label for="auto-analyze" class="cursor-pointer select-none text-gray-700 dark:text-slate-300">
          Run background real-time debounced analysis as authors write in the editor
        </label>
      </div>
    </div>

    <div class="pt-4 border-t border-gray-200 dark:border-slate-800 flex justify-start">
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
