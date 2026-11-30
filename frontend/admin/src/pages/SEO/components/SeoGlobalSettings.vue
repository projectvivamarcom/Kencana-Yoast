<script setup lang="ts">
import { computed } from 'vue'
import { Save, Globe, Share2, Code2, Settings2, RotateCw, CheckCircle2, Info, AlertTriangle, Activity } from 'lucide-vue-next'
import type { SeoSettingItem } from '../composables/useSeoAudit'

const props = defineProps<{
  settingsByGroup: Record<string, SeoSettingItem[]>
  isLoading: boolean
  isSaving: boolean
  isDirty: boolean
}>()

const emit = defineEmits<{
  (e: 'update', key: string, value: string): void
  (e: 'save'): void
  (e: 'refresh'): void
}>()

const groupMeta: Record<string, { label: string; icon: any; desc: string; color: string }> = {
  general: {
    label: 'Pengaturan Umum',
    icon: Globe,
    desc: 'Nama website, separator judul, default gambar, dan direktif robots global.',
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400',
  },
  google: {
    label: 'Integrasi Google (Search Console & Analytics)',
    icon: Activity,
    desc: 'Koneksi verifikasi Google Search Console, Google Analytics 4 (GA4), dan Google Tag Manager (GTM).',
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400',
  },
  social: {
    label: 'Media Sosial & Open Graph',
    icon: Share2,
    desc: 'Pengaturan card Twitter/X, locale Open Graph, dan Facebook App ID.',
    color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/50 dark:text-violet-400',
  },
  schema: {
    label: 'Schema Organization',
    icon: Code2,
    desc: 'Data terstruktur Schema.org untuk perusahaan — meningkatkan rich snippets di Google.',
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  advanced: {
    label: 'Pengaturan Lanjutan',
    icon: Settings2,
    desc: 'Direktif robots lanjutan dan fitur teknis pengindeksan.',
    color: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300',
  },
}

const groupOrder = ['general', 'google', 'social', 'schema', 'advanced']
const orderedGroups = computed(() =>
  groupOrder.filter(g => props.settingsByGroup[g]?.length > 0)
)

function getValue(key: string): string {
  for (const group of Object.values(props.settingsByGroup)) {
    const item = group.find(s => s.key === key)
    if (item) return item.value || ''
  }
  return ''
}

// Schema preview
const schemaPreview = computed(() => {
  const name = getValue('schema_org_name')
  const url = getValue('schema_org_url')
  const logo = getValue('schema_org_logo')
  const desc = getValue('schema_org_description')
  const type = getValue('schema_org_type') || 'Organization'
  if (!name) return ''
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': type,
    name, url, logo: { '@type': 'ImageObject', url: logo },
    description: desc
  }, null, 2)
})
</script>

<template>
  <div class="space-y-5">
    <!-- Header Action Bar -->
    <div class="flex items-center justify-between">
      <div>
        <h3 class="text-sm font-semibold text-[#1e293b] dark:text-slate-100">Pengaturan Global SEO</h3>
        <p class="text-[11px] text-[#64748b] dark:text-slate-400 mt-0.5">Pengaturan ini berlaku untuk seluruh website dan tersimpan di database.</p>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="emit('refresh')"
          class="px-3 py-2 text-xs border border-gray-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-750 flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RotateCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
          Refresh
        </button>
        <button
          type="button"
          @click="emit('save')"
          :disabled="isSaving || !isDirty"
          class="px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
          :class="isDirty
            ? 'bg-[#2271b1] text-white hover:bg-[#1a5a96]'
            : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 cursor-not-allowed'"
        >
          <Save class="w-3.5 h-3.5" />
          {{ isSaving ? 'Menyimpan...' : isDirty ? 'Simpan Semua Perubahan' : 'Tersimpan' }}
          <CheckCircle2 v-if="!isDirty && !isSaving" class="w-3.5 h-3.5 text-emerald-500" />
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="space-y-4">
      <div v-for="i in 3" :key="i" class="h-48 bg-gray-100 dark:bg-slate-800 animate-pulse rounded-lg" />
    </div>

    <template v-else>
      <!-- Setting Groups -->
      <div
        v-for="groupKey in orderedGroups"
        :key="groupKey"
        class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-lg shadow-xs overflow-hidden"
      >
        <!-- Group Header -->
        <div class="flex items-center gap-3 px-5 py-4 border-b border-gray-100 dark:border-slate-800">
          <div class="p-2 rounded-lg shrink-0" :class="groupMeta[groupKey]?.color">
            <component :is="groupMeta[groupKey]?.icon" class="w-4 h-4" />
          </div>
          <div>
            <h4 class="text-sm font-semibold text-[#1e293b] dark:text-slate-100">{{ groupMeta[groupKey]?.label }}</h4>
            <p class="text-[11px] text-[#64748b] dark:text-slate-400 mt-0.5">{{ groupMeta[groupKey]?.desc }}</p>
          </div>
        </div>

        <!-- Settings Fields -->
        <div class="divide-y divide-[#f8fafc] dark:divide-slate-800/60 px-5">
          <div
            v-for="setting in settingsByGroup[groupKey]"
            :key="setting.key"
            class="py-4 grid grid-cols-1 md:grid-cols-5 gap-3 items-start"
          >
            <!-- Label & Description -->
            <div class="md:col-span-2">
              <label class="text-xs font-semibold text-[#1e293b] dark:text-slate-200 block">{{ setting.label }}</label>
              <p class="text-[11px] text-[#64748b] dark:text-slate-400 mt-0.5 leading-relaxed">{{ setting.description }}</p>
              <code class="text-[10px] text-[#94a3b8] dark:text-slate-500 font-mono mt-1 block">{{ setting.key }}</code>
            </div>

            <!-- Input -->
            <div class="md:col-span-3">
              <!-- Boolean Toggle -->
              <template v-if="setting.type === 'boolean'">
                <label class="relative inline-flex items-center cursor-pointer gap-3">
                  <div class="relative">
                    <input
                      type="checkbox"
                      :checked="setting.value === '1' || setting.value === 'true'"
                      @change="emit('update', setting.key, ($event.target as HTMLInputElement).checked ? '1' : '0')"
                      class="sr-only peer text-slate-800 dark:text-slate-100"
                    />
                    <div class="w-10 h-5 bg-gray-200 dark:bg-slate-700 rounded-full peer peer-checked:bg-[#2271b1] peer-focus:ring-2 peer-focus:ring-[#2271b1]/20 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                  </div>
                  <span class="text-xs text-[#64748b] dark:text-slate-400">{{ setting.value === '1' ? 'Aktif' : 'Nonaktif' }}</span>
                </label>
              </template>

              <!-- Select: title_separator -->
              <template v-else-if="setting.key === 'title_separator'">
                <select
                  :value="setting.value"
                  @change="emit('update', setting.key, ($event.target as HTMLSelectElement).value)"
                  class="w-full px-3 py-2 text-xs border border-[#e2e8f0] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]/20"
                >
                  <option value=" | "> | (Pipe)</option>
                  <option value=" — "> — (Em dash)</option>
                  <option value=" · "> · (Middle dot)</option>
                  <option value=" - "> - (Hyphen)</option>
                  <option value=" » "> » (Chevron)</option>
                </select>
                <p class="text-[11px] text-[#94a3b8] mt-1">
                  Preview: <strong class="text-[#1e293b] dark:text-slate-200">Judul Artikel{{ setting.value }}Kencana</strong>
                </p>
              </template>

              <!-- Select: twitter_card -->
              <template v-else-if="setting.key === 'twitter_card_default'">
                <select
                  :value="setting.value"
                  @change="emit('update', setting.key, ($event.target as HTMLSelectElement).value)"
                  class="w-full px-3 py-2 text-xs border border-[#e2e8f0] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                >
                  <option value="summary_large_image">summary_large_image (Gambar besar — Rekomendasi)</option>
                  <option value="summary">summary (Gambar kecil)</option>
                  <option value="app">app</option>
                  <option value="player">player</option>
                </select>
              </template>

              <!-- Select: schema_org_type -->
              <template v-else-if="setting.key === 'schema_org_type'">
                <select
                  :value="setting.value"
                  @change="emit('update', setting.key, ($event.target as HTMLSelectElement).value)"
                  class="w-full px-3 py-2 text-xs border border-[#e2e8f0] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                >
                  <option value="Organization">Organization (Perusahaan Umum)</option>
                  <option value="LocalBusiness">LocalBusiness (Bisnis Lokal)</option>
                  <option value="Corporation">Corporation (Korporasi)</option>
                  <option value="Store">Store (Toko)</option>
                </select>
              </template>

              <!-- Select: max_image_preview -->
              <template v-else-if="setting.key === 'max_image_preview'">
                <select
                  :value="setting.value"
                  @change="emit('update', setting.key, ($event.target as HTMLSelectElement).value)"
                  class="w-full px-3 py-2 text-xs border border-[#e2e8f0] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                >
                  <option value="large">large (Rekomendasi — Thumbnail di Google)</option>
                  <option value="standard">standard</option>
                  <option value="none">none (Tidak ada gambar di Google)</option>
                </select>
              </template>

              <!-- Textarea for description -->
              <template v-else-if="setting.key === 'schema_org_description' || setting.key === 'schema_org_address'">
                <textarea
                  :value="setting.value"
                  @input="emit('update', setting.key, ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  class="w-full px-3 py-2 text-xs border border-[#e2e8f0] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]/20 resize-none"
                />
              </template>

              <!-- Default: Text Input -->
              <template v-else>
                <input
                  type="text"
                  :value="setting.value"
                  @input="emit('update', setting.key, ($event.target as HTMLInputElement).value)"
                  class="w-full px-3 py-2 text-xs border border-[#e2e8f0] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]/20"
                  :class="{ 'font-mono': setting.key.includes('url') || setting.key.includes('logo') || setting.key.includes('verification') }"
                />
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- Schema.org JSON-LD Preview -->
      <div v-if="schemaPreview" class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-lg shadow-xs overflow-hidden">
        <div class="flex items-center gap-2 px-5 py-3.5 border-b border-gray-100 dark:border-slate-800">
          <Info class="w-4 h-4 text-[#2271b1]" />
          <h4 class="text-xs font-semibold text-[#1e293b] dark:text-slate-100">Preview Schema.org JSON-LD (Auto-generated)</h4>
        </div>
        <div class="p-5">
          <pre class="text-[11px] bg-[#0f172a] text-[#e2e8f0] p-4 rounded-lg overflow-x-auto leading-relaxed font-mono">{{ schemaPreview }}</pre>
          <p class="text-[11px] text-[#64748b] dark:text-slate-400 mt-2">Schema ini otomatis di-inject ke setiap halaman artikel website Anda.</p>
        </div>
      </div>

      <!-- Save Bottom Bar (sticky) -->
      <div v-if="isDirty" class="sticky bottom-4 flex justify-end">
        <div class="bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800/60 rounded-lg px-5 py-3 flex items-center gap-4 shadow-lg">
          <div class="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle class="w-4 h-4 text-amber-600" />
            Ada perubahan yang belum disimpan
          </div>
          <button
            type="button"
            @click="emit('save')"
            :disabled="isSaving"
            class="px-4 py-2 text-xs font-semibold rounded-lg bg-[#2271b1] text-white hover:bg-[#1a5a96] flex items-center gap-2 cursor-pointer"
          >
            <Save class="w-3.5 h-3.5" />
            {{ isSaving ? 'Menyimpan...' : 'Simpan Sekarang' }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

