<script setup lang="ts">
import { ref, computed } from 'vue'
import { Smartphone, Monitor } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    seoTitle: string
    metaDescription: string
    slug: string
    featuredImage?: string
    domain?: string
  }>(),
  {
    featuredImage: '',
    domain: ''
  }
)

const viewMode = ref<'mobile' | 'desktop'>('desktop')

// Computed lengths and color progress
const titleLength = computed(() => props.seoTitle.length)
const metaLength = computed(() => props.metaDescription.length)

// Ideal title: 40-60 chars (max 70)
const titleStatus = computed(() => {
  if (titleLength.value === 0) return { color: 'bg-gray-300', text: 'Empty' }
  if (titleLength.value < 35) return { color: 'bg-amber-400', text: 'Too short' }
  if (titleLength.value <= 60) return { color: 'bg-emerald-500', text: 'Optimal' }
  return { color: 'bg-rose-500', text: 'Too long (may be truncated)' }
})

// Ideal meta: 120-155 chars (max 160)
const metaStatus = computed(() => {
  if (metaLength.value === 0) return { color: 'bg-gray-300', text: 'Empty' }
  if (metaLength.value < 110) return { color: 'bg-amber-400', text: 'Too short' }
  if (metaLength.value <= 156) return { color: 'bg-emerald-500', text: 'Optimal' }
  return { color: 'bg-rose-500', text: 'Too long (may be truncated)' }
})

const breadcrumb = computed(() => {
  const cleanSlug = props.slug.trim().toLowerCase().replace(/\s+/g, '-') || 'sample-post'
  const host = props.domain ? props.domain.replace(/^https?:\/\//, '').replace(/\/$/, '') : (typeof window !== 'undefined' ? window.location.host : 'kencana')
  return `${host} › articles › ${cleanSlug}`
})
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
    <!-- Header with Toggle Controls -->
    <div class="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800 mb-4">
      <div class="flex items-center space-x-2">
        <span class="text-xs font-semibold text-gray-700 dark:text-slate-200 tracking-wider uppercase">Google Search Preview</span>
        <span class="text-[10px] bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 px-1.5 py-0.5 rounded font-mono">SERP</span>
      </div>

      <!-- Desktop / Mobile Switcher -->
      <div class="flex items-center space-x-1 bg-gray-100 dark:bg-slate-800 p-0.5 rounded border border-gray-200 dark:border-slate-700 text-xs">
        <button 
          @click="viewMode = 'desktop'"
          class="flex items-center space-x-1 px-2 py-1 rounded transition-all cursor-pointer"
          :class="viewMode === 'desktop' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs font-medium' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'"
        >
          <Monitor class="w-3.5 h-3.5" />
          <span>Desktop</span>
        </button>
        <button 
          @click="viewMode = 'mobile'"
          class="flex items-center space-x-1 px-2 py-1 rounded transition-all cursor-pointer"
          :class="viewMode === 'mobile' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs font-medium' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'"
        >
          <Smartphone class="w-3.5 h-3.5" />
          <span>Mobile</span>
        </button>
      </div>
    </div>

    <!-- Live Google Preview Box -->
    <div 
      class="p-4 rounded-lg border transition-all"
      :class="viewMode === 'mobile' ? 'max-w-md mx-auto bg-gray-50/50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700 shadow-inner' : 'w-full bg-white dark:bg-slate-950 border-gray-100 dark:border-slate-800'"
    >
      <!-- Favicon & URL Breadcrumb -->
      <div class="flex items-center space-x-2 text-xs mb-1">
        <div class="w-4 h-4 rounded-full bg-[#2271b1] text-white flex items-center justify-center font-semibold text-[9px]">
          K
        </div>
        <div class="flex flex-col">
          <span class="text-gray-800 dark:text-slate-200 font-medium text-[11px] leading-tight">Kencana Official</span>
          <span class="text-[#202124] dark:text-slate-300 text-[12px] opacity-80 leading-tight font-sans break-all">{{ breadcrumb }}</span>
        </div>
      </div>

      <!-- Google SERP Title -->
      <h3 class="text-base sm:text-lg font-medium text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer leading-snug break-words my-1 font-sans">
        {{ seoTitle || 'Judul Halaman Web Kencana - Solusi Properti & Baja Ringan' }}
      </h3>

      <!-- Snippet Row: Google SERP Meta Description + Thumbnail Image -->
      <div class="flex items-start justify-between gap-3 mt-1">
        <p class="text-xs sm:text-sm text-[#4d5156] dark:text-slate-300 leading-relaxed font-sans line-clamp-3 flex-1">
          {{ metaDescription || 'Tambahkan meta deskripsi untuk halaman ini agar calon pengunjung memahami isi konten sebelum membuka tautan dari hasil pencarian Google.' }}
        </p>
        <div v-if="featuredImage" class="shrink-0">
          <img 
            :src="featuredImage" 
            alt="Preview" 
            class="w-[4.5rem] h-[4.5rem] sm:w-[5.5rem] sm:h-[5.5rem] object-cover rounded-lg border border-[#dadce0] dark:border-slate-700 shadow-2xs"
          />
        </div>
      </div>
    </div>

    <!-- Real-time Length Progress Indicators -->
    <div class="mt-4 pt-3 border-t border-gray-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
      <!-- Title Meter -->
      <div class="space-y-1">
        <div class="flex justify-between text-[11px]">
          <span class="text-gray-600 dark:text-slate-300 font-medium">SEO Title Length:</span>
          <span class="font-mono text-gray-500 dark:text-slate-400">
            <strong>{{ titleLength }}</strong> / 60 chars 
            <span class="text-[10px] ml-1">({{ titleStatus.text }})</span>
          </span>
        </div>
        <div class="w-full bg-gray-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div 
            class="h-full transition-all duration-300 rounded-full"
            :class="titleStatus.color"
            :style="{ width: `${Math.min(100, (titleLength / 60) * 100)}%` }"
          ></div>
        </div>
      </div>

      <!-- Meta Description Meter -->
      <div class="space-y-1">
        <div class="flex justify-between text-[11px]">
          <span class="text-gray-600 dark:text-slate-300 font-medium">Meta Description:</span>
          <span class="font-mono text-gray-500 dark:text-slate-400">
            <strong>{{ metaLength }}</strong> / 155 chars
            <span class="text-[10px] ml-1">({{ metaStatus.text }})</span>
          </span>
        </div>
        <div class="w-full bg-gray-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div 
            class="h-full transition-all duration-300 rounded-full"
            :class="metaStatus.color"
            :style="{ width: `${Math.min(100, (metaLength / 155) * 100)}%` }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>
