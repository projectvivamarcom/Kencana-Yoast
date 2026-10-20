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
  Radio
} from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'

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
</script>

<template>
  <div class="space-y-5 max-w-4xl">
    <!-- Tabs Header -->
    <div class="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-x-auto select-none">
      <button
        type="button"
        @click="activeTab = 'general'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0"
        :class="activeTab === 'general'
          ? 'bg-white dark:bg-slate-900 text-[#E30613] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <Settings class="w-3.5 h-3.5" />
        <span>Umum</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'seo'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0"
        :class="activeTab === 'seo'
          ? 'bg-white dark:bg-slate-900 text-[#E30613] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <Globe class="w-3.5 h-3.5" />
        <span>SEO &amp; Meta</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'tracking'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0"
        :class="activeTab === 'tracking'
          ? 'bg-white dark:bg-slate-900 text-[#E30613] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <BarChart2 class="w-3.5 h-3.5" />
        <span>Pelacakan &amp; GA4</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'schema'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0"
        :class="activeTab === 'schema'
          ? 'bg-white dark:bg-slate-900 text-[#E30613] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <Building2 class="w-3.5 h-3.5" />
        <span>Profil Perusahaan</span>
      </button>

      <button
        type="button"
        @click="activeTab = 'engine'"
        class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0"
        :class="activeTab === 'engine'
          ? 'bg-white dark:bg-slate-900 text-[#E30613] shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <Sparkles class="w-3.5 h-3.5" />
        <span>Mesin SEO FastAPI</span>
      </button>
    </div>

    <!-- Main Card Body -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-6 text-xs text-slate-700 dark:text-slate-300">
      
      <!-- TAB 1: UMUM (GENERAL) -->
      <div v-show="activeTab === 'general'" class="space-y-5">
        <!-- Header Info -->
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-white">Pengaturan Umum Website</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Identitas dasar website resmi Kencana dan personalisasi tampilan antarmuka.</p>
        </div>

        <div class="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
          <!-- Theme Appearance -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center pb-4 border-b border-slate-100 dark:border-slate-800">
            <label class="font-semibold text-slate-800 dark:text-slate-100">Tema Antarmuka</label>
            <div class="sm:col-span-2">
              <div class="flex items-center gap-2.5">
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
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-48 px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
          <h3 class="text-sm font-bold text-slate-900 dark:text-white">Pengaturan SEO Global &amp; Robot Mesin Pencari</h3>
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
                class="w-full max-w-sm px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full max-w-sm px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-48 px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                  class="rounded text-[#E30613] focus:ring-[#E30613]/20 border-slate-300 dark:border-slate-600"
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
          <h3 class="text-sm font-bold text-slate-900 dark:text-white">Pelacakan Analitik &amp; Verifikasi Webmaster</h3>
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
                class="w-full max-w-sm px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full max-w-sm px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full max-w-sm px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
          <h3 class="text-sm font-bold text-slate-900 dark:text-white">Profil Organisasi &amp; Knowledge Graph (Schema.org)</h3>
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
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-48 px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
              />
            </div>
          </div>

          <!-- Schema Logo -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label class="font-semibold text-slate-800 dark:text-slate-100">URL Logo Perusahaan</label>
            <div class="sm:col-span-2">
              <input
                type="text"
                :value="schemaOrgLogo"
                @input="emit('update:schemaOrgLogo', ($event.target as HTMLInputElement).value)"
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
              />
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
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full max-w-sm px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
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
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
                placeholder="Jl. Bubutan No. 127-135 Surabaya"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 5: FASTAPI SEO ENGINE -->
      <div v-show="activeTab === 'engine'" class="space-y-5">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-white">Integrasi Kencana SEO Engine</h3>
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
                  class="flex-1 px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613]"
                  placeholder="http://127.0.0.1:8000"
                />
                <button
                  type="button"
                  @click="testFastApi"
                  :disabled="pingStatus === 'checking'"
                  class="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition cursor-pointer shrink-0 disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Loader2 v-if="pingStatus === 'checking'" class="w-3.5 h-3.5 animate-spin" />
                  <Radio v-else class="w-3.5 h-3.5" />
                  <span>Tes Koneksi</span>
                </button>
              </div>

              <!-- Connection Status Banner -->
              <div v-if="pingStatus !== 'idle'" class="flex items-center gap-2 text-xs px-3 py-2 rounded-xl" :class="{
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
                  class="rounded text-[#E30613] focus:ring-[#E30613]/20 border-slate-300 dark:border-slate-600"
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
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E30613] hover:bg-red-700 text-white font-bold text-xs shadow-sm hover:shadow-md transition cursor-pointer disabled:opacity-60"
        >
          <Loader2 v-if="isSaving" class="w-4 h-4 animate-spin" />
          <Save v-else class="w-4 h-4" />
          <span>{{ isSaving ? 'Menyimpan ke Database...' : 'Simpan Pengaturan' }}</span>
        </button>
      </div>

    </div>
  </div>
</template>
