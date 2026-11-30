<script setup lang="ts">
import { ref } from 'vue'
import {
  Save,
  Sun,
  Moon,
  Monitor,
  Settings,
  Globe,
  BarChart2,
  Building2,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  HelpCircle,
  Radio,
  UploadCloud,
  Trash2,
  Link as LinkIcon
} from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'
import { laravelClient } from '@/services/http/laravelClient'

const { theme, setTheme } = useTheme()

const props = defineProps<{
  // 1. General
  siteTitle: string
  tagline: string
  adminEmail: string
  titleSeparator: string

  // 2. SEO & Meta
  defaultRobotsMeta: string
  defaultOgImage: string
  twitterCardDefault: string
  maxImagePreview: string
  enableBreadcrumbs: boolean

  // 3. Tracking & Webmaster
  googleAnalyticsId: string
  googleTagManagerId: string
  googleSiteVerification: string
  facebookAppId: string

  // 4. Schema.org Company Profile
  schemaOrgName: string
  schemaOrgType: string
  schemaOrgUrl: string
  schemaOrgLogo: string
  schemaOrgDescription: string
  schemaOrgPhone: string
  schemaOrgAddress: string

  // 5. FastAPI Engine
  apiBaseUrl: string
  enableAutoAnalysis: boolean

  // Status
  isLoading: boolean
  isSaving: boolean
}>()

const emit = defineEmits<{
  (e: 'update:siteTitle', val: string): void
  (e: 'update:tagline', val: string): void
  (e: 'update:adminEmail', val: string): void
  (e: 'update:titleSeparator', val: string): void

  (e: 'update:defaultRobotsMeta', val: string): void
  (e: 'update:defaultOgImage', val: string): void
  (e: 'update:twitterCardDefault', val: string): void
  (e: 'update:maxImagePreview', val: string): void
  (e: 'update:enableBreadcrumbs', val: boolean): void

  (e: 'update:googleAnalyticsId', val: string): void
  (e: 'update:googleTagManagerId', val: string): void
  (e: 'update:googleSiteVerification', val: string): void
  (e: 'update:facebookAppId', val: string): void

  (e: 'update:schemaOrgName', val: string): void
  (e: 'update:schemaOrgType', val: string): void
  (e: 'update:schemaOrgUrl', val: string): void
  (e: 'update:schemaOrgLogo', val: string): void
  (e: 'update:schemaOrgDescription', val: string): void
  (e: 'update:schemaOrgPhone', val: string): void
  (e: 'update:schemaOrgAddress', val: string): void

  (e: 'update:apiBaseUrl', val: string): void
  (e: 'update:enableAutoAnalysis', val: boolean): void

  (e: 'save'): void
}>()

// Active Tab State
const activeTab = ref<'general' | 'seo' | 'tracking' | 'schema' | 'engine'>('general')

// FastAPI Connection Test State
const pingStatus = ref<'idle' | 'checking' | 'online' | 'offline'>('idle')
const pingMessage = ref('')

const testFastApi = async () => {
  pingStatus.value = 'checking'
  pingMessage.value = 'Menghubungkan ke service...'
  try {
    const url = props.apiBaseUrl.replace(/\/$/, '')
    const res = await fetch(`${url}/`, { method: 'GET', signal: AbortSignal.timeout(3000) })
    if (res.ok) {
      pingStatus.value = 'online'
      pingMessage.value = 'Service FastAPI Aktif dan Terhubung!'
    } else {
      pingStatus.value = 'offline'
      pingMessage.value = `Service merespons kode: ${res.status}`
    }
  } catch (err: any) {
    pingStatus.value = 'offline'
    pingMessage.value = 'Tidak dapat terhubung ke FastAPI (Service belum aktif di port ini).'
  }
}

// Logo File Upload State
const logoFileInputRef = ref<HTMLInputElement | null>(null)
const isUploadingLogo = ref(false)
const logoUploadError = ref<string | null>(null)
const isDraggingLogo = ref(false)
const showManualLogoUrl = ref(false)

const triggerLogoFileInput = () => {
  logoFileInputRef.value?.click()
}

const handleLogoUpload = async (file: File) => {
  const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
  if (!validTypes.includes(file.type)) {
    logoUploadError.value = 'Format file tidak didukung. Harap pilih gambar PNG, WEBP, JPG, atau SVG.'
    return
  }

  if (file.size > 10 * 1024 * 1024) {
    logoUploadError.value = 'Ukuran file melebihi batas 10MB.'
    return
  }

  isUploadingLogo.value = true
  logoUploadError.value = null

  try {
    const formData = new FormData()
    formData.append('file', file)

    const res = await laravelClient.post('/media', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    const items = res.data?.data
    const uploaded = Array.isArray(items) ? items[0] : items
    if (uploaded && uploaded.url) {
      let finalUrl = uploaded.url
      // Standardize to absolute URL for Google Knowledge Graph and Schema.org compliance
      if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
        const domain = (typeof window !== 'undefined' && !window.location.hostname.includes('localhost') && !window.location.hostname.includes('127.0.0.1'))
          ? window.location.origin
          : 'https://kencanaindonesia.co.id'
        finalUrl = `${domain.replace(/\/$/, '')}${finalUrl.startsWith('/') ? '' : '/'}${finalUrl}`
      }
      emit('update:schemaOrgLogo', finalUrl)
    } else {
      logoUploadError.value = 'Server tidak mengembalikan URL file yang valid.'
    }
  } catch (err: any) {
    console.error('Logo upload error:', err)
    logoUploadError.value = err?.response?.data?.message || 'Gagal mengunggah file logo ke server.'
  } finally {
    isUploadingLogo.value = false
    if (logoFileInputRef.value) {
      logoFileInputRef.value.value = ''
    }
  }
}

const onLogoFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    handleLogoUpload(target.files[0])
  }
}

const onLogoDrop = (e: DragEvent) => {
  isDraggingLogo.value = false
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    handleLogoUpload(e.dataTransfer.files[0])
  }
}

const clearLogo = () => {
  emit('update:schemaOrgLogo', '')
}
</script>

<template>
  <div class="space-y-5 max-w-4xl">
    <!-- Tabs Header -->
    <div class="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700/80 overflow-x-auto select-none">
      <button
        type="button"
        @click="activeTab = 'general'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium transition-all cursor-pointer shrink-0"
        :class="activeTab === 'general'
          ? 'bg-white dark:bg-slate-900 text-[#C8102E] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <Settings class="w-3.5 h-3.5" />
        <span>Umum</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'seo'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium transition-all cursor-pointer shrink-0"
        :class="activeTab === 'seo'
          ? 'bg-white dark:bg-slate-900 text-[#C8102E] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <Globe class="w-3.5 h-3.5" />
        <span>SEO &amp; Meta</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'tracking'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium transition-all cursor-pointer shrink-0"
        :class="activeTab === 'tracking'
          ? 'bg-white dark:bg-slate-900 text-[#C8102E] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <BarChart2 class="w-3.5 h-3.5" />
        <span>Pelacakan &amp; GA4</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'schema'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium transition-all cursor-pointer shrink-0"
        :class="activeTab === 'schema'
          ? 'bg-white dark:bg-slate-900 text-[#C8102E] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <Building2 class="w-3.5 h-3.5" />
        <span>Profil Perusahaan</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'engine'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium transition-all cursor-pointer shrink-0"
        :class="activeTab === 'engine'
          ? 'bg-white dark:bg-slate-900 text-[#C8102E] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <Sparkles class="w-3.5 h-3.5" />
        <span>Mesin SEO FastAPI</span>
      </button>
    </div>

    <!-- Main Card Body -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-6 text-xs text-slate-700 dark:text-slate-300">
      
      <!-- TAB 1: UMUM (GENERAL) -->
      <div v-show="activeTab === 'general'" class="space-y-5">
        <!-- Header Info -->
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Pengaturan Umum Website</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Identitas dasar website resmi Kencana dan personalisasi tampilan antarmuka.</p>
        </div>

        <div class="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
          <!-- Theme Appearance -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center pb-4 border-b border-slate-100 dark:border-slate-800">
            <label class="font-medium text-slate-800 dark:text-slate-100">Tema Antarmuka</label>
            <div class="sm:col-span-2">
              <div class="flex items-center gap-2.5">
                <button
                  type="button"
                  @click="setTheme('light')"
                  class="flex items-center gap-2 px-3.5 py-2 rounded-md border text-xs font-medium transition-all cursor-pointer"
                  :class="theme === 'light'
                    ? 'border-[#C8102E] bg-red-50/70 dark:bg-red-950/30 text-[#C8102E] dark:text-red-400 font-medium'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'"
                >
                  <Sun class="w-3.5 h-3.5" />
                  <span>Terang</span>
                </button>

                <button
                  type="button"
                  @click="setTheme('dark')"
                  class="flex items-center gap-2 px-3.5 py-2 rounded-md border text-xs font-medium transition-all cursor-pointer"
                  :class="theme === 'dark'
                    ? 'border-[#C8102E] bg-red-50/70 dark:bg-red-950/30 text-[#C8102E] dark:text-red-400 font-medium'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'"
                >
                  <Moon class="w-3.5 h-3.5" />
                  <span>Gelap</span>
                </button>

                <button
                  type="button"
                  @click="setTheme('system')"
                  class="flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer"
                  :class="theme === 'system'
                    ? 'border-[#C8102E] bg-red-50 dark:bg-red-950/40 text-[#C8102E] dark:text-red-400 font-semibold shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'"
                >
                  <Monitor class="w-3.5 h-3.5 text-slate-400" />
                  <span>Sistem</span>
                </button>
              </div>
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5">Pilih mode tampilan dashboard yang paling nyaman bagi Anda.</p>
            </div>
          </div>

          <!-- Site Title -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Nama Website (Site Title)</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="siteTitle"
                @input="emit('update:siteTitle', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="Contoh: Kencana Ahlinya Baja Ringan"
              />
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Nama utama website yang muncul di tab browser dan hasil pencarian Google.</p>
            </div>
          </div>

          <!-- Tagline -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Slogan / Tagline</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="tagline"
                @input="emit('update:tagline', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="Contoh: Solusi Konstruksi Kokoh &amp; Hunian Mewah Berstandar SNI"
              />
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Deskripsi singkat satu kalimat yang mendefinisikan bisnis Kencana.</p>
            </div>
          </div>

          <!-- Title Separator -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Pemisah Judul (Separator)</label>
            <div class="sm:col-span-2">
              <select
                :value="titleSeparator"
                @change="emit('update:titleSeparator', ($event.target as HTMLSelectElement).value)"
                class="w-48 px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              >
                <option value=" | ">Garis Tegak (|)</option>
                <option value=" - ">Tanda Strip (-)</option>
                <option value=" • ">Titik Bullet (•)</option>
                <option value=" ~ ">Tilde (~)</option>
              </select>
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Pemisah antara judul artikel/produk dan nama situs (Contoh: Judul Berita {{ titleSeparator }} {{ siteTitle }}).</p>
            </div>
          </div>

          <!-- Admin Email -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Email Administrasi</label>
            <div class="sm:col-span-2">
              <input
                type="email"
                :value="adminEmail"
                @input="emit('update:adminEmail', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="admin@kencanaindonesia.co.id"
              />
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Alamat email pusat untuk menerima notifikasi formulir dan pesan sistem.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: SEO & METADATA -->
      <div v-show="activeTab === 'seo'" class="space-y-5">
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Pengaturan SEO Global &amp; Robot Mesin Pencari</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Konfigurasi perayapan Googlebot, thumbnail sosial media Open Graph, dan kartu Twitter.</p>
        </div>

        <div class="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
          <!-- Default Robots Meta -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Default Robots Meta</label>
            <div class="sm:col-span-2">
              <select
                :value="defaultRobotsMeta"
                @change="emit('update:defaultRobotsMeta', ($event.target as HTMLSelectElement).value)"
                class="w-full max-w-sm px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              >
                <option value="index, follow">index, follow (Disarankan - Mengizinkan Google merayapi halaman)</option>
                <option value="noindex, follow">noindex, follow (Hanya telusuri tautan, jangan indeks)</option>
                <option value="noindex, nofollow">noindex, nofollow (Blokir total perayapan mesin pencari)</option>
              </select>
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Aturan bawaan bagi robot pencari untuk seluruh halaman website.</p>
            </div>
          </div>

          <!-- Default OG Image -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Default Open Graph Image</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="defaultOgImage"
                @input="emit('update:defaultOgImage', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="/assets/img/Logo-Kencana.webp atau https://..."
              />
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Gambar thumbnail cadangan saat link website dibagikan ke WhatsApp, Facebook, atau Telegram.</p>
            </div>
          </div>

          <!-- Twitter Card Default -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Twitter / X Card Type</label>
            <div class="sm:col-span-2">
              <select
                :value="twitterCardDefault"
                @change="emit('update:twitterCardDefault', ($event.target as HTMLSelectElement).value)"
                class="w-full max-w-sm px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              >
                <option value="summary_large_image">summary_large_image (Gambar Banner Lebar - Disarankan)</option>
                <option value="summary">summary (Gambar Kotak Kecil di Samping)</option>
              </select>
            </div>
          </div>

          <!-- Max Image Preview -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Max Image Preview (Google)</label>
            <div class="sm:col-span-2">
              <select
                :value="maxImagePreview"
                @change="emit('update:maxImagePreview', ($event.target as HTMLSelectElement).value)"
                class="w-48 px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              >
                <option value="large">large (Besar - Google Discover)</option>
                <option value="standard">standard (Standar)</option>
                <option value="none">none (Jangan Tampilkan)</option>
              </select>
            </div>
          </div>

          <!-- Enable Breadcrumbs Schema -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center pt-2">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Schema Breadcrumb</label>
            <div class="sm:col-span-2">
              <label class="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  :checked="enableBreadcrumbs"
                  @change="emit('update:enableBreadcrumbs', ($event.target as HTMLInputElement).checked)"
                  class="rounded text-[#C8102E] focus:ring-[#C8102E]/20 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                />
                <span class="text-xs text-slate-800 dark:text-slate-200 font-medium">Sertakan struktur navigasi Breadcrumb Schema.org di hasil pencarian Google</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 3: TRACKING & WEBMASTER -->
      <div v-show="activeTab === 'tracking'" class="space-y-5">
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Pelacakan Analitik &amp; Verifikasi Webmaster</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Integrasikan kode pelacakan Google Analytics 4, Tag Manager, dan verifikasi kepemilikan domain.</p>
        </div>

        <div class="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
          <!-- Google Analytics 4 -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Google Analytics 4 (GA4)</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="googleAnalyticsId"
                @input="emit('update:googleAnalyticsId', ($event.target as HTMLInputElement).value)"
                class="w-full max-w-sm px-3.5 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="Contoh: G-XXXXXXXXXX"
              />
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">ID Pengukuran (Measurement ID) dari Google Analytics Property Anda.</p>
            </div>
          </div>

          <!-- Google Tag Manager -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Google Tag Manager (GTM)</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="googleTagManagerId"
                @input="emit('update:googleTagManagerId', ($event.target as HTMLInputElement).value)"
                class="w-full max-w-sm px-3.5 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="Contoh: GTM-XXXXXXX"
              />
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">ID Container Google Tag Manager jika Anda menggunakan tag pihak ketiga.</p>
            </div>
          </div>

          <!-- Google Search Console -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Google Search Console Verification</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="googleSiteVerification"
                @input="emit('update:googleSiteVerification', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="Contoh: abc123def456_google_verification_code"
              />
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Kode verifikasi meta tag HTML Google Search Console.</p>
            </div>
          </div>

          <!-- Facebook App ID -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Facebook App ID</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="facebookAppId"
                @input="emit('update:facebookAppId', ($event.target as HTMLInputElement).value)"
                class="w-full max-w-sm px-3.5 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="Contoh: 123456789012345"
              />
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Opsional: Diperlukan untuk Facebook Domain Verification &amp; Insights.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 4: SCHEMA.ORG PROFILE -->
      <div v-show="activeTab === 'schema'" class="space-y-5">
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Profil Organisasi &amp; Knowledge Graph (Schema.org)</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Informasi terstruktur agar Google mengenali PT Kencana Maju Bersama pada panel bisnis (Google Knowledge Panel).</p>
        </div>

        <div class="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
          <!-- Schema Name -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Nama Resmi Perusahaan</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="schemaOrgName"
                @input="emit('update:schemaOrgName', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              />
            </div>
          </div>

          <!-- Schema Type -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Tipe Organisasi</label>
            <div class="sm:col-span-2">
              <select
                :value="schemaOrgType"
                @change="emit('update:schemaOrgType', ($event.target as HTMLSelectElement).value)"
                class="w-48 px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              >
                <option value="Organization">Organization (Perusahaan Skala Besar / Nasional)</option>
                <option value="LocalBusiness">LocalBusiness (Bisnis Lokal)</option>
                <option value="Corporation">Corporation (Korporasi)</option>
              </select>
            </div>
          </div>

          <!-- Schema URL -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">URL Website Resmi</label>
            <div class="sm:col-span-2">
              <input
                type="url"
                :value="schemaOrgUrl"
                @input="emit('update:schemaOrgUrl', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              />
            </div>
          </div>

          <!-- Schema Logo (File Upload & URL Management) -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-start pt-2">
            <div>
              <label class="font-semibold text-slate-800 dark:text-slate-100">Logo Perusahaan</label>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Unggah file gambar logo untuk profil Schema.org, Google Knowledge Graph, dan identitas resmi.
              </p>
            </div>
            <div class="sm:col-span-2 space-y-3">
              <!-- Hidden Native File Input -->
              <input
                ref="logoFileInputRef"
                type="file"
                class="hidden text-slate-800 dark:text-slate-100"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                @change="onLogoFileChange"
              />

              <!-- Preview & Upload Container when Logo is Available -->
              <div
                v-if="schemaOrgLogo"
                class="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-700/80"
              >
                <!-- Thumbnail preview -->
                <div class="w-24 h-16 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center p-2 shrink-0 shadow-2xs overflow-hidden">
                  <img
                    :src="schemaOrgLogo"
                    alt="Logo Preview"
                    class="max-w-full max-h-full object-contain"
                    @error="($event.target as HTMLElement).classList.add('hidden')"
                  />
                </div>

                <!-- Info & Actions -->
                <div class="flex-1 min-w-0 space-y-1.5 w-full">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
                      <CheckCircle2 class="w-3 h-3" /> Logo Terpasang
                    </span>
                    <a
                      :href="schemaOrgLogo"
                      target="_blank"
                      rel="noopener"
                      class="text-[11px] text-[#C8102E] hover:underline inline-flex items-center gap-1 font-medium truncate max-w-[200px] sm:max-w-[260px]"
                      :title="schemaOrgLogo"
                    >
                      <span>Lihat File</span>
                      <ExternalLink class="w-3 h-3 shrink-0" />
                    </a>
                  </div>

                  <!-- Action Buttons -->
                  <div class="flex items-center gap-2 pt-1 flex-wrap">
                    <button
                      type="button"
                      :disabled="isUploadingLogo"
                      @click="triggerLogoFileInput"
                      class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Loader2 v-if="isUploadingLogo" class="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
                      <UploadCloud v-else class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      <span>{{ isUploadingLogo ? 'Mengunggah...' : 'Ganti File Logo' }}</span>
                    </button>

                    <button
                      type="button"
                      @click="clearLogo"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-800/50 transition-colors cursor-pointer"
                      title="Hapus logo saat ini"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>

                    <button
                      type="button"
                      @click="showManualLogoUrl = !showManualLogoUrl"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors ml-auto cursor-pointer"
                    >
                      <LinkIcon class="w-3 h-3" />
                      <span>{{ showManualLogoUrl ? 'Sembunyikan URL' : 'Edit URL Manual' }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Upload Dropzone (Shown when no logo exists) -->
              <div
                v-else
                @dragover.prevent="isDraggingLogo = true"
                @dragleave.prevent="isDraggingLogo = false"
                @drop.prevent="onLogoDrop"
                @click="triggerLogoFileInput"
                class="border-2 border-dashed rounded-lg p-5 sm:p-6 text-center cursor-pointer transition-all select-none"
                :class="isDraggingLogo
                  ? 'border-[#C8102E] bg-red-50/50 dark:bg-red-950/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-[#C8102E] hover:bg-slate-50/60 dark:hover:bg-slate-800/40'"
              >
                <div class="w-11 h-11 rounded-full bg-red-50 dark:bg-red-950/40 text-[#C8102E] mx-auto flex items-center justify-center mb-2.5 shadow-2xs">
                  <Loader2 v-if="isUploadingLogo" class="w-5 h-5 animate-spin" />
                  <UploadCloud v-else class="w-5 h-5" />
                </div>
                <div class="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-0.5">
                  {{ isUploadingLogo ? 'Sedang Mengunggah Logo...' : 'Unggah File Logo Perusahaan' }}
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 mb-3 max-w-sm mx-auto">
                  Tarik dan lepas file logo ke sini, atau klik tombol di bawah untuk memilih file dari komputer.
                </p>
                <div class="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    :disabled="isUploadingLogo"
                    @click.stop="triggerLogoFileInput"
                    class="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#C8102E] text-white hover:bg-[#b8000c] shadow-xs transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                  >
                    <UploadCloud class="w-3.5 h-3.5" />
                    <span>Pilih Berkas Logo</span>
                  </button>
                  <button
                    type="button"
                    @click.stop="showManualLogoUrl = !showManualLogoUrl"
                    class="px-3 py-1.5 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  >
                    Input URL
                  </button>
                </div>
              </div>

              <!-- Error Alert -->
              <div
                v-if="logoUploadError"
                class="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2"
              >
                <AlertCircle class="w-4 h-4 shrink-0 text-rose-500" />
                <span>{{ logoUploadError }}</span>
              </div>

              <!-- Manual URL Input (Collapsible / Toggleable) -->
              <div v-show="showManualLogoUrl" class="space-y-1.5 pt-1">
                <div class="flex items-center justify-between">
                  <label class="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Direct URL Logo:</label>
                  <span class="text-[10px] text-slate-400">Format URL absolut disarankan Google</span>
                </div>
                <input
                  type="text"
                  :value="schemaOrgLogo"
                  @input="emit('update:schemaOrgLogo', ($event.target as HTMLInputElement).value)"
                  placeholder="https://kencanaindonesia.co.id/uploads/..."
                  class="w-full px-3.5 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                />
              </div>

              <!-- Format & SEO Hint -->
              <p class="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <HelpCircle class="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <span>Format: PNG, WEBP, JPG, SVG. Rekomendasi Google: gambar tajam min. 112×112 px dengan latar belakang transparan atau putih bersih.</span>
              </p>
            </div>
          </div>

          <!-- Schema Description -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-start">
            <label class="font-semibold text-slate-800 dark:text-slate-100 pt-2">Deskripsi Profil</label>
            <div class="sm:col-span-2">
              <textarea
                :value="schemaOrgDescription"
                @input="emit('update:schemaOrgDescription', ($event.target as HTMLTextAreaElement).value)"
                rows="3"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              ></textarea>
            </div>
          </div>

          <!-- Phone & Address -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Nomor Telepon Resmi</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="schemaOrgPhone"
                @input="emit('update:schemaOrgPhone', ($event.target as HTMLInputElement).value)"
                class="w-full max-w-sm px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="031-9921-0000 / 0811-3115-8000"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Alamat Kantor Pusat</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="schemaOrgAddress"
                @input="emit('update:schemaOrgAddress', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                placeholder="Jl. Bubutan No. 127-135 Surabaya"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 5: FASTAPI SEO ENGINE -->
      <div v-show="activeTab === 'engine'" class="space-y-5">
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Integrasi Kencana SEO Engine</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Konfigurasi microservice Python FastAPI yang menangani analisis keterbacaan, Yoast SEO rules, dan keyword density artikel.</p>
        </div>

        <div class="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
          <!-- FastAPI Base URL -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">FastAPI Base URL</label>
            <div class="sm:col-span-2 space-y-2">
              <div class="flex items-center gap-2">
                <input
                  type="text"
                  :value="apiBaseUrl"
                  @input="emit('update:apiBaseUrl', ($event.target as HTMLInputElement).value)"
                  class="flex-1 px-3.5 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                  placeholder="http://127.0.0.1:8000"
                />
                <button
                  type="button"
                  @click="testFastApi"
                  :disabled="pingStatus === 'checking'"
                  class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition cursor-pointer shrink-0 disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Loader2 v-if="pingStatus === 'checking'" class="w-3.5 h-3.5 animate-spin" />
                  <Radio v-else class="w-3.5 h-3.5" />
                  <span>Tes Koneksi</span>
                </button>
              </div>

              <!-- Connection Status Banner -->
              <div v-if="pingStatus !== 'idle'" class="flex items-center gap-2 text-xs px-3 py-2 rounded-lg" :class="{
                'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300': pingStatus === 'checking',
                'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300': pingStatus === 'online',
                'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300': pingStatus === 'offline'
              }">
                <CheckCircle2 v-if="pingStatus === 'online'" class="w-4 h-4 shrink-0" />
                <AlertCircle v-else class="w-4 h-4 shrink-0" />
                <span>{{ pingMessage }}</span>
              </div>

              <p class="text-[11px] text-slate-400 dark:text-slate-500">Service FastAPI dijalankan secara mandiri pada environment backend Python.</p>
            </div>
          </div>

          <!-- Auto Real-time Analysis -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center pt-2">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Real-time SEO Analysis</label>
            <div class="sm:col-span-2">
              <label class="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  :checked="enableAutoAnalysis"
                  @change="emit('update:enableAutoAnalysis', ($event.target as HTMLInputElement).checked)"
                  class="rounded text-[#C8102E] focus:ring-[#C8102E]/20 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                />
                <span class="text-xs text-slate-800 dark:text-slate-200 font-medium">Jalankan background debounced analysis saat penulis mengetik di editor artikel</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Footer -->
      <div class="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <span class="text-[11px] text-slate-400 dark:text-slate-500">
          * Perubahan akan langsung disimpan ke database server MySQL.
        </span>

        <button
          type="button"
          @click="emit('save')"
          :disabled="isSaving || isLoading"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-semibold text-xs shadow-sm hover:shadow-md transition cursor-pointer disabled:opacity-60"
        >
          <Loader2 v-if="isSaving" class="w-4 h-4 animate-spin" />
          <Save v-else class="w-4 h-4" />
          <span>{{ isSaving ? 'Menyimpan ke Database...' : 'Simpan Pengaturan' }}</span>
        </button>
      </div>

    </div>
  </div>
</template>
