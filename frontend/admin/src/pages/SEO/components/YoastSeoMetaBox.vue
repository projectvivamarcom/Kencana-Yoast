<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ChevronDown,
  ChevronUp,
  Smartphone,
  Monitor,
  HelpCircle,
  Eye,
  ExternalLink,
  Share2,
  FileCode2,
  CheckCircle2,
  AlertTriangle,
  XCircle
} from 'lucide-vue-next'
import { analyzeYoastSeo, type YoastAnalysisResult } from '../utils/yoastAnalyzer'

const props = withDefaults(
  defineProps<{
    title: string
    slug: string
    content: string
    focusKeyphrase: string
    seoTitle: string
    metaDescription: string
    canonicalUrl?: string
    isCornerstone?: boolean
    robotsIndex?: 'index' | 'noindex'
    robotsFollow?: 'follow' | 'nofollow'
    schemaPageType?: string
    schemaArticleType?: string
    ogTitle?: string
    ogDescription?: string
    ogImage?: string
    twitterTitle?: string
    twitterDescription?: string
    twitterImage?: string
    featuredImage?: string
    savedSeoScore?: number | null
    savedReadabilityScore?: number | null
  }>(),
  {
    isCornerstone: false,
    robotsIndex: 'index',
    robotsFollow: 'follow',
    schemaPageType: 'WebPage',
    schemaArticleType: 'Article',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    twitterTitle: '',
    twitterDescription: '',
    twitterImage: ''
  }
)

const emit = defineEmits<{
  (e: 'update:focusKeyphrase', val: string): void
  (e: 'update:seoTitle', val: string): void
  (e: 'update:slug', val: string): void
  (e: 'update:metaDescription', val: string): void
  (e: 'update:canonicalUrl', val: string): void
  (e: 'update:isCornerstone', val: boolean): void
  (e: 'update:robotsIndex', val: 'index' | 'noindex'): void
  (e: 'update:robotsFollow', val: 'follow' | 'nofollow'): void
  (e: 'update:schemaPageType', val: string): void
  (e: 'update:schemaArticleType', val: string): void
  (e: 'update:ogTitle', val: string): void
  (e: 'update:ogDescription', val: string): void
  (e: 'update:ogImage', val: string): void
  (e: 'update:twitterTitle', val: string): void
  (e: 'update:twitterDescription', val: string): void
  (e: 'update:twitterImage', val: string): void
  (e: 'scoresChanged', scores: { seoScore: number; readabilityScore: number }): void
}>()

const isBoxOpen = ref(true)
const activeTab = ref<'seo' | 'readability' | 'schema' | 'social'>('seo')
const serpViewMode = ref<'mobile' | 'desktop'>('desktop')

// Accordion states inside SEO tab
const isAnalysisOpen = ref(true)
const isCornerstoneOpen = ref(false)
const isAdvancedOpen = ref(false)
const isReadabilityAnalysisOpen = ref(true)

// Run Yoast analysis
const analysis = computed<YoastAnalysisResult>(() => {
  const res = analyzeYoastSeo({
    title: props.title,
    slug: props.slug,
    content: props.content,
    focusKeyphrase: props.focusKeyphrase,
    seoTitle: props.seoTitle,
    metaDescription: props.metaDescription,
    canonicalUrl: props.canonicalUrl,
    savedSeoScore: props.savedSeoScore,
    savedReadabilityScore: props.savedReadabilityScore
  })

  // Emit score changes for parent sync
  emit('scoresChanged', {
    seoScore: res.seoScore,
    readabilityScore: res.readabilityScore
  })

  return res
})

// Progress bar colors & widths
const seoTitleLength = computed(() => (props.seoTitle || props.title).length)
const seoTitlePercentage = computed(() => Math.min(100, (seoTitleLength.value / 65) * 100))
const seoTitleBarColor = computed(() => {
  if (seoTitleLength.value === 0) return 'bg-[#c3c4c7]'
  if (seoTitleLength.value < 40) return 'bg-[#ee7c1b]' // Orange (Too short)
  if (seoTitleLength.value <= 65) return 'bg-[#7ad03a]' // Green (Optimal)
  return 'bg-[#dc3232]' // Red (Too long)
})

const metaDescLength = computed(() => props.metaDescription.length)
const metaDescPercentage = computed(() => Math.min(100, (metaDescLength.value / 160) * 100))
const metaDescBarColor = computed(() => {
  if (metaDescLength.value === 0) return 'bg-[#c3c4c7]'
  if (metaDescLength.value < 110) return 'bg-[#ee7c1b]' // Orange (Too short)
  if (metaDescLength.value <= 160) return 'bg-[#7ad03a]' // Green (Optimal)
  return 'bg-[#dc3232]' // Red (Too long)
})

// Tab dot colors
const seoDotClass = computed(() => {
  const s = analysis.value.seoScore
  if (s >= 80) return 'bg-[#7ad03a]'
  if (s >= 50) return 'bg-[#ee7c1b]'
  return 'bg-[#dc3232]'
})

const readabilityDotClass = computed(() => {
  const r = analysis.value.readabilityScore
  if (r >= 80) return 'bg-[#7ad03a]'
  if (r >= 50) return 'bg-[#ee7c1b]'
  return 'bg-[#dc3232]'
})

// Variable snippet insertion into SEO title
const insertVariable = (varText: string) => {
  const current = props.seoTitle || ''
  emit('update:seoTitle', current ? `${current} ${varText}` : varText)
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#c3c4c7] dark:border-slate-800 rounded-lg shadow-xs mt-6 overflow-hidden">
    <!-- Meta Box Header -->
    <div
      @click="isBoxOpen = !isBoxOpen"
      class="flex items-center justify-between px-4 py-3 bg-[#f6f7f7] dark:bg-slate-800/80 border-b border-[#c3c4c7] dark:border-slate-800 cursor-pointer select-none"
    >
      <div class="flex items-center gap-2">
        <!-- Yoast Icon Badge -->
        <div class="w-6 h-6 rounded bg-[#a4286a] text-white flex items-center justify-center font-semibold text-xs shadow-2xs">
          Y
        </div>
        <span class="font-semibold text-[14px] text-[#1d2327] dark:text-slate-100">Yoast SEO</span>
      </div>

      <button type="button" class="text-[#50575e] hover:text-[#1d2327] dark:text-slate-300">
        <ChevronUp v-if="isBoxOpen" class="w-4 h-4" />
        <ChevronDown v-else class="w-4 h-4" />
      </button>
    </div>

    <!-- Meta Box Content -->
    <div v-show="isBoxOpen" class="text-[13px] text-[#2c3338] dark:text-slate-200">
      <!-- Top Navigation Tabs (Authentic Yoast Tabs) -->
      <div class="flex border-b border-[#dcdcde] dark:border-slate-800 bg-[#fdfdfd] dark:bg-slate-900 px-4 gap-4 overflow-x-auto">
        <!-- SEO Tab -->
        <button
          type="button"
          @click="activeTab = 'seo'"
          class="flex items-center gap-2 py-3 border-b-2 font-medium transition-colors cursor-pointer whitespace-nowrap"
          :class="activeTab === 'seo' ? 'border-[#a4286a] text-[#a4286a]' : 'border-transparent text-[#50575e] dark:text-slate-400 hover:text-[#1d2327] dark:hover:text-slate-100'"
        >
          <span class="w-3 h-3 rounded-full" :class="seoDotClass"></span>
          <span>SEO</span>
        </button>

        <!-- Readability Tab -->
        <button
          type="button"
          @click="activeTab = 'readability'"
          class="flex items-center gap-2 py-3 border-b-2 font-medium transition-colors cursor-pointer whitespace-nowrap"
          :class="activeTab === 'readability' ? 'border-[#a4286a] text-[#a4286a]' : 'border-transparent text-[#50575e] dark:text-slate-400 hover:text-[#1d2327] dark:hover:text-slate-100'"
        >
          <span class="w-3 h-3 rounded-full" :class="readabilityDotClass"></span>
          <span>Readability</span>
        </button>

        <!-- Schema Tab -->
        <button
          type="button"
          @click="activeTab = 'schema'"
          class="flex items-center gap-1.5 py-3 border-b-2 font-medium transition-colors cursor-pointer whitespace-nowrap"
          :class="activeTab === 'schema' ? 'border-[#a4286a] text-[#a4286a]' : 'border-transparent text-[#50575e] dark:text-slate-400 hover:text-[#1d2327] dark:hover:text-slate-100'"
        >
          <FileCode2 class="w-4 h-4 text-[#8c8f94]" />
          <span>Schema</span>
        </button>

        <!-- Social Tab -->
        <button
          type="button"
          @click="activeTab = 'social'"
          class="flex items-center gap-1.5 py-3 border-b-2 font-medium transition-colors cursor-pointer whitespace-nowrap"
          :class="activeTab === 'social' ? 'border-[#a4286a] text-[#a4286a]' : 'border-transparent text-[#50575e] dark:text-slate-400 hover:text-[#1d2327] dark:hover:text-slate-100'"
        >
          <Share2 class="w-4 h-4 text-[#8c8f94]" />
          <span>Social</span>
        </button>
      </div>

      <!-- ================= 1. SEO TAB CONTENT ================= -->
      <div v-show="activeTab === 'seo'" class="p-6 space-y-6">
        <!-- Focus Keyphrase Input -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="block font-semibold text-[13px] text-[#1d2327] dark:text-slate-200">
              Focus keyphrase
            </label>
            <a
              href="https://yoast.com/focus-keyword/"
              target="_blank"
              class="text-xs text-[#2271b1] hover:underline flex items-center gap-1"
            >
              <HelpCircle class="w-3.5 h-3.5" />
              <span>Help on choosing the perfect focus keyphrase</span>
            </a>
          </div>
          <div class="flex items-center gap-2">
            <input
              type="text"
              :value="focusKeyphrase"
              @input="emit('update:focusKeyphrase', ($event.target as HTMLInputElement).value)"
              placeholder="e.g. Toko Baja Ringan"
              class="flex-1 border border-[#8c8f94] dark:border-slate-700 rounded-[3px] px-3 py-1.5 text-[13px] bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-[#2271b1]"
            />
            <button
              type="button"
              class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] px-3 py-1.5 text-xs rounded-[3px] font-normal cursor-pointer dark:bg-slate-800/60 dark:hover:bg-slate-800"
            >
              Get related keyphrases
            </button>
          </div>
        </div>

        <!-- Google Preview Section -->
        <div class="space-y-3 pt-2">
          <div class="flex items-center justify-between">
            <h4 class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-200">Google preview</h4>
            <!-- View Mode Switcher -->
            <div class="flex items-center gap-3 text-xs text-[#50575e] dark:text-slate-400">
              <span>Preview as:</span>
              <label class="inline-flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  v-model="serpViewMode"
                  value="mobile"
                  class="text-[#2271b1] focus:ring-0 text-slate-800 dark:text-slate-100"
                />
                <Smartphone class="w-3.5 h-3.5 text-[#50575e] dark:text-slate-300" />
                <span>Mobile result</span>
              </label>
              <label class="inline-flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  v-model="serpViewMode"
                  value="desktop"
                  class="text-[#2271b1] focus:ring-0 text-slate-800 dark:text-slate-100"
                />
                <Monitor class="w-3.5 h-3.5 text-[#50575e] dark:text-slate-300" />
                <span>Desktop result</span>
              </label>
            </div>
          </div>

          <!-- SERP Snippet Box -->
          <div
            class="border border-[#dcdcde] dark:border-slate-800 bg-white dark:bg-slate-950/70 p-4 rounded-lg shadow-2xs transition-all"
            :class="serpViewMode === 'mobile' ? 'max-w-[420px]' : 'w-full'"
          >
            <!-- Breadcrumb / URL -->
            <div class="flex items-center gap-2 mb-1">
              <div class="w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[9px] font-semibold">
                K
              </div>
              <div class="text-[12px] text-[#202124] dark:text-slate-300 leading-none">
                <span class="font-medium">kencanaindonesia.co.id</span>
                <span class="text-[#5f6368] dark:text-slate-400"> › {{ slug || 'sample-post' }}</span>
              </div>
            </div>

            <!-- Title in Google Blue -->
            <div class="text-[18px] text-[#1a0dab] dark:text-blue-400 hover:underline cursor-pointer leading-snug font-normal line-clamp-2">
              {{ seoTitle || title || 'Please provide an SEO title by editing the snippet below.' }}
            </div>

            <!-- Meta Description -->
            <div class="text-[13px] text-[#4d5156] dark:text-slate-300 leading-relaxed mt-1 line-clamp-2">
              {{ metaDescription || 'Please provide a meta description by editing the snippet below. If you don’t, Google will try to find a relevant part of your post to show in the search results.' }}
            </div>
          </div>

          <!-- Snippet Editor Inputs -->
          <div class="space-y-4 pt-2">
            <!-- SEO Title Input -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200">SEO title</label>
                <!-- Insert Variables -->
                <div class="flex items-center gap-1">
                  <span class="text-[11px] text-[#50575e] dark:text-slate-300">Insert variable:</span>
                  <button
                    type="button"
                    @click="insertVariable('%title%')"
                    class="text-[11px] bg-[#f0f0f1] hover:bg-[#dcdcde] px-1.5 py-0.5 rounded text-[#2c3338] dark:bg-slate-800 dark:text-slate-100"
                  >
                    Title
                  </button>
                  <button
                    type="button"
                    @click="insertVariable('| Kencana')"
                    class="text-[11px] bg-[#f0f0f1] hover:bg-[#dcdcde] px-1.5 py-0.5 rounded text-[#2c3338] dark:bg-slate-800 dark:text-slate-100"
                  >
                    Site title
                  </button>
                  <button
                    type="button"
                    @click="insertVariable('-')"
                    class="text-[11px] bg-[#f0f0f1] hover:bg-[#dcdcde] px-1.5 py-0.5 rounded text-[#2c3338] dark:bg-slate-800 dark:text-slate-100"
                  >
                    Separator
                  </button>
                </div>
              </div>
              <input
                type="text"
                :value="seoTitle"
                @input="emit('update:seoTitle', ($event.target as HTMLInputElement).value)"
                placeholder="Title | Kencana"
                class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[3px] px-2.5 py-1.5 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 outline-none focus:border-[#2271b1]"
              />
              <!-- Yoast Progress Bar -->
              <div class="h-1 w-full bg-[#e0e0e0] dark:bg-slate-700 rounded-full mt-1.5 overflow-hidden">
                <div
                  class="h-full transition-all duration-200"
                  :class="seoTitleBarColor"
                  :style="{ width: `${seoTitlePercentage}%` }"
                ></div>
              </div>
            </div>

            <!-- Slug Input -->
            <div>
              <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Slug</label>
              <input
                type="text"
                :value="slug"
                @input="emit('update:slug', ($event.target as HTMLInputElement).value)"
                placeholder="post-url-slug"
                class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[3px] px-2.5 py-1.5 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 font-mono outline-none focus:border-[#2271b1]"
              />
            </div>

            <!-- Meta Description Input -->
            <div>
              <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Meta description</label>
              <textarea
                :value="metaDescription"
                @input="emit('update:metaDescription', ($event.target as HTMLTextAreaElement).value)"
                rows="3"
                placeholder="Modify your meta description by editing it right here"
                class="w-full border border-[#8c8f94] dark:border-slate-700 rounded-[3px] px-2.5 py-1.5 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 outline-none focus:border-[#2271b1]"
              ></textarea>
              <!-- Yoast Progress Bar -->
              <div class="h-1 w-full bg-[#e0e0e0] dark:bg-slate-700 rounded-full mt-1.5 overflow-hidden">
                <div
                  class="h-full transition-all duration-200"
                  :class="metaDescBarColor"
                  :style="{ width: `${metaDescPercentage}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- SEO Analysis Accordion -->
        <div class="border border-[#c3c4c7] dark:border-slate-800 rounded-lg overflow-hidden">
          <div
            @click="isAnalysisOpen = !isAnalysisOpen"
            class="flex items-center justify-between px-3.5 py-2.5 bg-[#f6f7f7] dark:bg-slate-800/80 cursor-pointer select-none"
          >
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full" :class="seoDotClass"></span>
              <span class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-200">SEO analysis</span>
            </div>
            <button type="button" class="text-[#50575e] dark:text-slate-300">
              <ChevronUp v-if="isAnalysisOpen" class="w-4 h-4" />
              <ChevronDown v-else class="w-4 h-4" />
            </button>
          </div>

          <div v-show="isAnalysisOpen" class="p-4 space-y-4 bg-white dark:bg-slate-900">
            <!-- Problems -->
            <div v-if="analysis.seoChecks.problems.length > 0" class="space-y-2">
              <h5 class="flex items-center gap-1.5 font-semibold text-xs text-[#dc3232]">
                <span class="w-2.5 h-2.5 rounded-full bg-[#dc3232]"></span>
                <span>Problems ({{ analysis.seoChecks.problems.length }})</span>
              </h5>
              <ul class="space-y-1.5 pl-4">
                <li
                  v-for="item in analysis.seoChecks.problems"
                  :key="item.id"
                  class="text-xs text-[#2c3338] dark:text-slate-300 flex items-start gap-2"
                >
                  <span class="text-[#dc3232]">•</span>
                  <div>
                    <strong>{{ item.name }}:</strong> {{ item.message }}
                  </div>
                </li>
              </ul>
            </div>

            <!-- Improvements -->
            <div v-if="analysis.seoChecks.improvements.length > 0" class="space-y-2">
              <h5 class="flex items-center gap-1.5 font-semibold text-xs text-[#ee7c1b]">
                <span class="w-2.5 h-2.5 rounded-full bg-[#ee7c1b]"></span>
                <span>Improvements ({{ analysis.seoChecks.improvements.length }})</span>
              </h5>
              <ul class="space-y-1.5 pl-4">
                <li
                  v-for="item in analysis.seoChecks.improvements"
                  :key="item.id"
                  class="text-xs text-[#2c3338] dark:text-slate-300 flex items-start gap-2"
                >
                  <span class="text-[#ee7c1b]">•</span>
                  <div>
                    <strong>{{ item.name }}:</strong> {{ item.message }}
                  </div>
                </li>
              </ul>
            </div>

            <!-- Good Results -->
            <div v-if="analysis.seoChecks.good.length > 0" class="space-y-2">
              <h5 class="flex items-center gap-1.5 font-semibold text-xs text-[#7ad03a]">
                <span class="w-2.5 h-2.5 rounded-full bg-[#7ad03a]"></span>
                <span>Good results ({{ analysis.seoChecks.good.length }})</span>
              </h5>
              <ul class="space-y-1.5 pl-4">
                <li
                  v-for="item in analysis.seoChecks.good"
                  :key="item.id"
                  class="text-xs text-[#2c3338] dark:text-slate-300 flex items-start gap-2"
                >
                  <span class="text-[#7ad03a]">•</span>
                  <div>
                    <strong>{{ item.name }}:</strong> {{ item.message }}
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Cornerstone Content Accordion -->
        <div class="border border-[#c3c4c7] dark:border-slate-800 rounded-lg overflow-hidden">
          <div
            @click="isCornerstoneOpen = !isCornerstoneOpen"
            class="flex items-center justify-between px-3.5 py-2.5 bg-[#f6f7f7] dark:bg-slate-800/80 cursor-pointer select-none"
          >
            <span class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-200">Cornerstone content</span>
            <button type="button" class="text-[#50575e] dark:text-slate-300">
              <ChevronUp v-if="isCornerstoneOpen" class="w-4 h-4" />
              <ChevronDown v-else class="w-4 h-4" />
            </button>
          </div>

          <div v-show="isCornerstoneOpen" class="p-4 bg-white space-y-2 dark:bg-slate-900">
            <label class="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#1d2327] dark:text-white">
              <input
                type="checkbox"
                :checked="isCornerstone"
                @change="emit('update:isCornerstone', ($event.target as HTMLInputElement).checked)"
                class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
              <span>Mark as cornerstone content</span>
            </label>
            <p class="text-xs text-[#50575e] leading-relaxed dark:text-slate-300">
              Cornerstone content should be the most important and extensive articles on your site.
            </p>
          </div>
        </div>

        <!-- Advanced Accordion -->
        <div class="border border-[#c3c4c7] dark:border-slate-800 rounded-lg overflow-hidden">
          <div
            @click="isAdvancedOpen = !isAdvancedOpen"
            class="flex items-center justify-between px-3.5 py-2.5 bg-[#f6f7f7] dark:bg-slate-800/80 cursor-pointer select-none"
          >
            <span class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-200">Advanced</span>
            <button type="button" class="text-[#50575e] dark:text-slate-300">
              <ChevronUp v-if="isAdvancedOpen" class="w-4 h-4" />
              <ChevronDown v-else class="w-4 h-4" />
            </button>
          </div>

          <div v-show="isAdvancedOpen" class="p-4 bg-white space-y-4 text-xs text-[#2c3338] dark:bg-slate-900 dark:text-slate-100">
            <!-- Robots Index -->
            <div>
              <label class="block font-medium mb-1 text-[#1d2327] dark:text-white">
                Allow search engines to show this Post in search results?
              </label>
              <select
                :value="robotsIndex"
                @change="emit('update:robotsIndex', ($event.target as HTMLSelectElement).value as any)"
                class="border border-[#8c8f94] rounded-[3px] px-2 py-1 text-xs bg-white w-full max-w-xs outline-none dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              >
                <option value="index">Default for Posts (Yes)</option>
                <option value="noindex">No</option>
              </select>
            </div>

            <!-- Robots Follow -->
            <div>
              <label class="block font-medium mb-1 text-[#1d2327] dark:text-white">
                Should search engines follow links on this Post?
              </label>
              <div class="flex items-center gap-4">
                <label class="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    :checked="robotsFollow === 'follow'"
                    @change="emit('update:robotsFollow', 'follow')"
                    class="text-[#2271b1] text-slate-800 dark:text-slate-100"
                  />
                  <span>Yes</span>
                </label>
                <label class="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    :checked="robotsFollow === 'nofollow'"
                    @change="emit('update:robotsFollow', 'nofollow')"
                    class="text-[#2271b1] text-slate-800 dark:text-slate-100"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>

            <!-- Canonical URL -->
            <div>
              <label class="block font-medium mb-1 text-[#1d2327] dark:text-white">Canonical URL</label>
              <input
                type="text"
                :value="canonicalUrl"
                @input="emit('update:canonicalUrl', ($event.target as HTMLInputElement).value)"
                placeholder="/articles/example"
                class="border border-[#8c8f94] rounded-[3px] px-2.5 py-1 text-xs bg-white w-full outline-none dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ================= 2. READABILITY TAB CONTENT ================= -->
      <div v-show="activeTab === 'readability'" class="p-6 space-y-6">
        <!-- Readability Summary Banner -->
        <div class="flex items-center justify-between p-3.5 bg-[#f6f7f7] border border-[#dcdcde] rounded-[3px] dark:bg-slate-800/60">
          <div class="flex items-center gap-3">
            <span class="w-3.5 h-3.5 rounded-full" :class="readabilityDotClass"></span>
            <div>
              <h4 class="font-semibold text-sm text-[#1d2327] dark:text-white">
                Readability score: {{ analysis.readabilityScore }} / 100
              </h4>
              <p class="text-xs text-[#50575e] dark:text-slate-300">
                Analysis based on standard Indonesian sentence length, paragraph distribution, and transition words.
              </p>
            </div>
          </div>
        </div>

        <!-- Readability Analysis Accordion -->
        <div class="border border-[#c3c4c7] dark:border-slate-800 rounded-lg overflow-hidden">
          <div
            @click="isReadabilityAnalysisOpen = !isReadabilityAnalysisOpen"
            class="flex items-center justify-between px-3.5 py-2.5 bg-[#f6f7f7] dark:bg-slate-800/80 cursor-pointer select-none"
          >
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full" :class="readabilityDotClass"></span>
              <span class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-200">Readability analysis</span>
            </div>
            <button type="button" class="text-[#50575e] dark:text-slate-300">
              <ChevronUp v-if="isReadabilityAnalysisOpen" class="w-4 h-4" />
              <ChevronDown v-else class="w-4 h-4" />
            </button>
          </div>

          <div v-show="isReadabilityAnalysisOpen" class="p-4 space-y-4 bg-white dark:bg-slate-900">
            <!-- Problems -->
            <div v-if="analysis.readabilityChecks.problems.length > 0" class="space-y-2">
              <h5 class="flex items-center gap-1.5 font-semibold text-xs text-[#dc3232]">
                <span class="w-2.5 h-2.5 rounded-full bg-[#dc3232]"></span>
                <span>Problems ({{ analysis.readabilityChecks.problems.length }})</span>
              </h5>
              <ul class="space-y-1.5 pl-4">
                <li
                  v-for="item in analysis.readabilityChecks.problems"
                  :key="item.id"
                  class="text-xs text-[#2c3338] dark:text-slate-300 flex items-start gap-2"
                >
                  <span class="text-[#dc3232]">•</span>
                  <div>
                    <strong>{{ item.name }}:</strong> {{ item.message }}
                  </div>
                </li>
              </ul>
            </div>

            <!-- Improvements -->
            <div v-if="analysis.readabilityChecks.improvements.length > 0" class="space-y-2">
              <h5 class="flex items-center gap-1.5 font-semibold text-xs text-[#ee7c1b]">
                <span class="w-2.5 h-2.5 rounded-full bg-[#ee7c1b]"></span>
                <span>Improvements ({{ analysis.readabilityChecks.improvements.length }})</span>
              </h5>
              <ul class="space-y-1.5 pl-4">
                <li
                  v-for="item in analysis.readabilityChecks.improvements"
                  :key="item.id"
                  class="text-xs text-[#2c3338] dark:text-slate-300 flex items-start gap-2"
                >
                  <span class="text-[#ee7c1b]">•</span>
                  <div>
                    <strong>{{ item.name }}:</strong> {{ item.message }}
                  </div>
                </li>
              </ul>
            </div>

            <!-- Good Results -->
            <div v-if="analysis.readabilityChecks.good.length > 0" class="space-y-2">
              <h5 class="flex items-center gap-1.5 font-semibold text-xs text-[#7ad03a]">
                <span class="w-2.5 h-2.5 rounded-full bg-[#7ad03a]"></span>
                <span>Good results ({{ analysis.readabilityChecks.good.length }})</span>
              </h5>
              <ul class="space-y-1.5 pl-4">
                <li
                  v-for="item in analysis.readabilityChecks.good"
                  :key="item.id"
                  class="text-xs text-[#2c3338] dark:text-slate-300 flex items-start gap-2"
                >
                  <span class="text-[#7ad03a]">•</span>
                  <div>
                    <strong>{{ item.name }}:</strong> {{ item.message }}
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= 3. SCHEMA TAB CONTENT ================= -->
      <div v-show="activeTab === 'schema'" class="p-6 space-y-5">
        <div>
          <h4 class="font-semibold text-[14px] text-[#1d2327] dark:text-slate-100">Schema settings</h4>
          <p class="text-xs text-[#50575e] mt-1 leading-relaxed dark:text-slate-300">
            Yoast SEO automatically describes your pages using Schema.org. This helps search engines understand your website and your content.
          </p>
        </div>

        <div class="space-y-4 max-w-lg">
          <div>
            <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Page type</label>
            <select
              :value="schemaPageType"
              @change="emit('update:schemaPageType', ($event.target as HTMLSelectElement).value)"
              class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1.5 text-xs bg-white text-[#2c3338] outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
            >
              <option value="WebPage">Web Page (Default)</option>
              <option value="ItemPage">Item Page</option>
              <option value="AboutPage">About Page</option>
              <option value="FAQPage">FAQ Page</option>
              <option value="QAPage">Q&A Page</option>
              <option value="ContactPage">Contact Page</option>
              <option value="MedicalWebPage">Medical Web Page</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Article type</label>
            <select
              :value="schemaArticleType"
              @change="emit('update:schemaArticleType', ($event.target as HTMLSelectElement).value)"
              class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1.5 text-xs bg-white text-[#2c3338] outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
            >
              <option value="Article">Article (Default)</option>
              <option value="BlogPosting">Blog Post</option>
              <option value="NewsArticle">News Article</option>
              <option value="TechArticle">Tech Article</option>
              <option value="Report">Report</option>
              <option value="SocialMediaPosting">Social Media Posting</option>
            </select>
          </div>
        </div>
      </div>

      <!-- ================= 4. SOCIAL TAB CONTENT ================= -->
      <div v-show="activeTab === 'social'" class="p-6 space-y-6">
        <!-- Facebook Section -->
        <div class="space-y-3">
          <h4 class="font-semibold text-[14px] text-[#1d2327] flex items-center gap-2 dark:text-white">
            <span class="w-5 h-5 rounded-full bg-[#1877f2] text-white flex items-center justify-center font-semibold text-xs">f</span>
            <span>Facebook preview</span>
          </h4>

          <div class="border border-[#dcdcde] rounded-[4px] p-4 bg-white space-y-3 max-w-lg dark:bg-slate-900">
            <div>
              <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Facebook image</label>
              <input
                type="text"
                :value="ogImage || featuredImage"
                @input="emit('update:ogImage', ($event.target as HTMLInputElement).value)"
                placeholder="Image URL"
                class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1 text-xs bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Facebook title</label>
              <input
                type="text"
                :value="ogTitle || seoTitle || title"
                @input="emit('update:ogTitle', ($event.target as HTMLInputElement).value)"
                placeholder="Custom title for Facebook"
                class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1 text-xs bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Facebook description</label>
              <textarea
                :value="ogDescription || metaDescription"
                @input="emit('update:ogDescription', ($event.target as HTMLTextAreaElement).value)"
                rows="2"
                placeholder="Custom description for Facebook"
                class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1 text-xs bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Twitter Section -->
        <div class="space-y-3 pt-2">
          <h4 class="font-semibold text-[14px] text-[#1d2327] flex items-center gap-2 dark:text-white">
            <span class="w-5 h-5 rounded-full bg-[#1da1f2] text-white flex items-center justify-center font-semibold text-xs">t</span>
            <span>Twitter preview</span>
          </h4>

          <div class="border border-[#dcdcde] rounded-[4px] p-4 bg-white space-y-3 max-w-lg dark:bg-slate-900">
            <div>
              <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Twitter title</label>
              <input
                type="text"
                :value="twitterTitle || seoTitle || title"
                @input="emit('update:twitterTitle', ($event.target as HTMLInputElement).value)"
                placeholder="Custom title for Twitter"
                class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1 text-xs bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1d2327] dark:text-slate-200 mb-1">Twitter description</label>
              <textarea
                :value="twitterDescription || metaDescription"
                @input="emit('update:twitterDescription', ($event.target as HTMLTextAreaElement).value)"
                rows="2"
                placeholder="Custom description for Twitter"
                class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1 text-xs bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              ></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

