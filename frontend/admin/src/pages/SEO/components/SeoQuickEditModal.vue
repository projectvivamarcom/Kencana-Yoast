<script setup lang="ts">
import { computed } from 'vue'
import { X, Save, ExternalLink, AlertTriangle, CheckCircle2 } from 'lucide-vue-next'
import type { SeoArticleRow } from '../composables/useSeoAudit'
import ScoreBadge from '../../../components/common/ScoreBadge.vue'

const props = defineProps<{
  open: boolean
  article: SeoArticleRow | null
  isSaving: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save'): void
  (e: 'update:article', v: SeoArticleRow): void
}>()

function update(field: keyof SeoArticleRow, value: string) {
  if (!props.article) return
  emit('update:article', { ...props.article, [field]: value })
}

// Character counter helpers
const seoTitleLen = computed(() => (props.article?.seo_title || '').length)
const metaLen = computed(() => (props.article?.meta_description || '').length)

const titleColor = computed(() => {
  if (seoTitleLen.value >= 40 && seoTitleLen.value <= 65) return 'text-emerald-600'
  if (seoTitleLen.value > 0) return 'text-amber-600'
  return 'text-gray-400'
})
const metaColor = computed(() => {
  if (metaLen.value >= 110 && metaLen.value <= 160) return 'text-emerald-600'
  if (metaLen.value > 0) return 'text-amber-600'
  return 'text-gray-400'
})

function scoreBadge(score: number | null) {
  if (score === null) return { bg: 'bg-gray-100 text-gray-500', label: '—' }
  if (score >= 70) return { bg: 'bg-emerald-100 text-emerald-800', label: String(score) }
  if (score >= 50) return { bg: 'bg-amber-100 text-amber-800', label: String(score) }
  return { bg: 'bg-rose-100 text-rose-800', label: String(score) }
}
</script>

<template>
  <!-- Backdrop -->
  <Transition name="fade">
    <div
      v-if="open"
      class="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
      @click="emit('close')"
    />
  </Transition>

  <!-- Slide-over Panel -->
  <Transition name="slide">
    <div
      v-if="open && article"
      class="fixed right-0 top-0 h-full w-full max-w-xl z-50 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden border-l border-transparent dark:border-slate-800"
    >
      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-4 border-b border-[#e2e8f0] dark:border-slate-800 bg-[#f8fafc] dark:bg-slate-800/60">
        <div>
          <h2 class="text-sm font-semibold text-[#1e293b] dark:text-slate-100">Edit SEO — Quick Edit</h2>
          <p class="text-[11px] text-[#64748b] dark:text-slate-400 mt-0.5 truncate max-w-80">{{ article.title }}</p>
        </div>
        <button type="button" @click="emit('close')" class="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-500 dark:text-slate-400 cursor-pointer transition-colors">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Score Summary -->
      <div class="flex items-center gap-3 px-5 py-3 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div class="flex items-center gap-2 text-xs">
          <span class="text-[#64748b] dark:text-slate-400">SEO Score:</span>
          <ScoreBadge :score="article.seo_score" type="seo" size="sm" />
        </div>
        <div class="flex items-center gap-2 text-xs">
          <span class="text-[#64748b] dark:text-slate-400">Readability:</span>
          <ScoreBadge :score="article.readability_score" type="readability" size="sm" />
        </div>
        <div class="ml-auto">
          <router-link
            :to="`/posts/edit/${article.id}`"
            class="text-[11px] text-[#2271b1] dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer font-medium"
            title="Buka artikel ini di editor lengkap"
          >
            <ExternalLink class="w-3 h-3" />
            Buka Editor Penuh
          </router-link>
        </div>
      </div>

      <!-- Scrollable Form Body -->
      <div class="flex-1 overflow-y-auto px-5 py-5 space-y-5 text-xs">

        <!-- ====== SECTION: SEO Title ====== -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <label class="font-semibold text-[#1e293b] dark:text-slate-200 flex items-center gap-1.5">
              <span class="w-1.5 h-4 bg-[#2271b1] rounded inline-block"></span>
              SEO Title
            </label>
            <span class="font-mono text-[11px]" :class="titleColor">
              {{ seoTitleLen }}/65
              <CheckCircle2 v-if="seoTitleLen >= 40 && seoTitleLen <= 65" class="inline w-3 h-3 ml-0.5 text-emerald-500" />
              <AlertTriangle v-else-if="seoTitleLen > 0" class="inline w-3 h-3 ml-0.5 text-amber-500" />
            </span>
          </div>
          <!-- Progress bar -->
          <div class="h-1 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full transition-all"
              :class="seoTitleLen >= 40 && seoTitleLen <= 65 ? 'bg-emerald-500' : seoTitleLen > 65 ? 'bg-rose-400' : 'bg-amber-400'"
              :style="{ width: Math.min((seoTitleLen / 65) * 100, 100) + '%' }"
            />
          </div>
          <input
            type="text"
            :value="article.seo_title || ''"
            @input="update('seo_title', ($event.target as HTMLInputElement).value)"
            placeholder="Judul halaman untuk Google (40–65 karakter optimal)"
            class="w-full px-3 py-2.5 border border-[#cbd5e1] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]/20"
          />
          <p class="text-[11px] text-[#64748b] dark:text-slate-400">Optimal: 40–65 karakter. Muncul di tab browser & hasil pencarian Google.</p>
        </div>

        <!-- ====== SECTION: Meta Description ====== -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <label class="font-semibold text-[#1e293b] dark:text-slate-200 flex items-center gap-1.5">
              <span class="w-1.5 h-4 bg-violet-500 rounded inline-block"></span>
              Meta Description
            </label>
            <span class="font-mono text-[11px]" :class="metaColor">
              {{ metaLen }}/160
              <CheckCircle2 v-if="metaLen >= 110 && metaLen <= 160" class="inline w-3 h-3 ml-0.5 text-emerald-500" />
              <AlertTriangle v-else-if="metaLen > 0" class="inline w-3 h-3 ml-0.5 text-amber-500" />
            </span>
          </div>
          <div class="h-1 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full transition-all"
              :class="metaLen >= 110 && metaLen <= 160 ? 'bg-emerald-500' : metaLen > 160 ? 'bg-rose-400' : 'bg-amber-400'"
              :style="{ width: Math.min((metaLen / 160) * 100, 100) + '%' }"
            />
          </div>
          <textarea
            :value="article.meta_description || ''"
            @input="update('meta_description', ($event.target as HTMLTextAreaElement).value)"
            rows="3"
            placeholder="Deskripsi yang muncul di hasil pencarian Google (110–160 karakter optimal)"
            class="w-full px-3 py-2.5 border border-[#cbd5e1] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]/20 resize-none"
          />
          <p class="text-[11px] text-[#64748b] dark:text-slate-400">Optimal: 110–160 karakter. Tulis dengan jelas dan mengandung kata kunci.</p>
        </div>

        <!-- ====== SECTION: Focus Keyword ====== -->
        <div class="space-y-2">
          <label class="font-semibold text-[#1e293b] dark:text-slate-200 flex items-center gap-1.5">
            <span class="w-1.5 h-4 bg-amber-500 rounded inline-block"></span>
            Focus Keyphrase
          </label>
          <input
            type="text"
            :value="article.focus_keyword || ''"
            @input="update('focus_keyword', ($event.target as HTMLInputElement).value)"
            placeholder="Kata kunci utama artikel (2–4 kata)"
            class="w-full px-3 py-2.5 border border-[#cbd5e1] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]/20"
          />
          <p class="text-[11px] text-[#64748b] dark:text-slate-400">Kata kunci yang ingin Anda ranking di Google. Gunakan 2–4 kata.</p>
        </div>

        <!-- ====== SECTION: Robots ====== -->
        <div class="space-y-2">
          <label class="font-semibold text-[#1e293b] dark:text-slate-200 flex items-center gap-1.5">
            <span class="w-1.5 h-4 bg-slate-500 rounded inline-block"></span>
            Robots Index
          </label>
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              @click="update('robots_index', 'index')"
              class="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-all"
              :class="article.robots_index === 'index'
                ? 'bg-emerald-50 border-emerald-400 text-emerald-700 ring-1 ring-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-600 dark:text-emerald-300 dark:ring-emerald-800'
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-750'"
            >
              <CheckCircle2 class="w-4 h-4" :class="article.robots_index === 'index' ? 'text-emerald-600' : 'text-gray-300'" />
              <div class="text-left">
                <div class="font-semibold">Index</div>
                <div class="text-[10px] opacity-70">Tampil di Google</div>
              </div>
            </button>
            <button
              type="button"
              @click="update('robots_index', 'noindex')"
              class="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-all"
              :class="article.robots_index === 'noindex'
                ? 'bg-rose-50 border-rose-400 text-rose-700 ring-1 ring-rose-300 dark:bg-rose-950/40 dark:border-rose-600 dark:text-rose-300 dark:ring-rose-800'
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-750'"
            >
              <AlertTriangle class="w-4 h-4" :class="article.robots_index === 'noindex' ? 'text-rose-500' : 'text-gray-300'" />
              <div class="text-left">
                <div class="font-semibold">Noindex</div>
                <div class="text-[10px] opacity-70">Sembunyikan dari Google</div>
              </div>
            </button>
          </div>
        </div>

        <!-- ====== SECTION: Canonical URL ====== -->
        <div class="space-y-2">
          <label class="font-semibold text-[#1e293b] dark:text-slate-200 flex items-center gap-1.5">
            <span class="w-1.5 h-4 bg-teal-500 rounded inline-block"></span>
            Canonical URL
          </label>
          <input
            type="url"
            :value="article.canonical_url || ''"
            @input="update('canonical_url', ($event.target as HTMLInputElement).value)"
            :placeholder="`/articles/${article.slug}`"
            class="w-full px-3 py-2.5 border border-[#cbd5e1] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 font-mono outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]/20"
          />
          <p class="text-[11px] text-[#64748b] dark:text-slate-400">Kosongkan untuk menggunakan URL default artikel.</p>
        </div>

        <!-- ====== SECTION: OG Image ====== -->
        <div class="space-y-2">
          <label class="font-semibold text-[#1e293b] dark:text-slate-200 flex items-center gap-1.5">
            <span class="w-1.5 h-4 bg-orange-500 rounded inline-block"></span>
            OG Image URL
          </label>
          <input
            type="url"
            :value="article.og_image || ''"
            @input="update('og_image', ($event.target as HTMLInputElement).value)"
            placeholder="/assets/img/... atau URL gambar"
            class="w-full px-3 py-2.5 border border-[#cbd5e1] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]/20"
          />
          <div v-if="article.og_image" class="rounded-lg overflow-hidden border border-gray-200 dark:border-slate-700">
            <img :src="article.og_image" alt="OG Image Preview" class="w-full h-28 object-cover" @error="($event.target as HTMLImageElement).style.display='none'" />
          </div>
          <p class="text-[11px] text-[#64748b] dark:text-slate-400">Gambar yang muncul saat artikel dibagikan di Facebook, WhatsApp, Google.</p>
        </div>

        <!-- ====== SECTION: Open Graph ====== -->
        <div class="space-y-3 p-4 bg-[#f8fafc] dark:bg-slate-800/40 rounded-lg border border-[#e2e8f0] dark:border-slate-800">
          <h4 class="font-semibold text-[#1e293b] dark:text-slate-100 text-xs flex items-center gap-1.5">
            <span class="w-1.5 h-4 bg-blue-500 rounded inline-block"></span>
            Open Graph (Facebook / WhatsApp)
          </h4>
          <div class="space-y-2">
            <label class="text-[11px] font-semibold text-[#475569] dark:text-slate-300">OG Title</label>
            <input
              type="text"
              :value="article.og_title || ''"
              @input="update('og_title', ($event.target as HTMLInputElement).value)"
              :placeholder="article.seo_title || article.title"
              class="w-full px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 text-xs"
            />
          </div>
          <div class="space-y-2">
            <label class="text-[11px] font-semibold text-[#475569] dark:text-slate-300">OG Description</label>
            <textarea
              :value="article.og_description || ''"
              @input="update('og_description', ($event.target as HTMLTextAreaElement).value)"
              rows="2"
              :placeholder="article.meta_description || 'Deskripsi untuk social media...'"
              class="w-full px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 text-xs resize-none"
            />
          </div>
        </div>

      </div>

      <!-- Footer: Save Button -->
      <div class="px-5 py-4 border-t border-[#e2e8f0] dark:border-slate-800 bg-[#f8fafc] dark:bg-slate-900 flex items-center justify-between">
        <button
          type="button"
          @click="emit('close')"
          class="px-4 py-2 rounded-lg text-xs font-semibold text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
        >
          Batal
        </button>
        <button
          type="button"
          @click="emit('save')"
          :disabled="isSaving"
          class="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2271b1] text-white hover:bg-[#1a5a96] disabled:opacity-60 flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
        >
          <Save class="w-3.5 h-3.5" />
          {{ isSaving ? 'Menyimpan...' : 'Simpan Perubahan SEO' }}
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-enter-active, .slide-leave-active { transition: transform 0.3s cubic-bezier(0.4,0,0.2,1); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }
</style>

