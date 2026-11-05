<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Sparkles, Bot, CheckCircle2, Globe, Cpu, RefreshCw, MessageSquare } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

const aiInfo = ref<{
  status: string
  provider: string
  url?: string
  activeModel: string
  isOnline: boolean
  message?: string
} | null>(null)

const isChecking = ref(false)

const checkStatus = async () => {
  isChecking.value = true
  try {
    const res = await fetch('/api/ai-status')
    if (res.ok) {
      aiInfo.value = await res.json()
    }
  } catch (e) {
    console.error(e)
  } finally {
    isChecking.value = false
  }
}

onMounted(() => {
  checkStatus()
})

useHead({
  title: computed(() => locale.value === 'en' ? 'MiCan — KENCANA Official AI Assistant' : 'MiCan — Asisten AI Resmi KENCANA'),
  meta: [
    {
      name: 'description',
      content: computed(() => locale.value === 'en'
        ? 'Interactive chatbot assistant powered by AI for KENCANA lightweight steel information and technical consulting.'
        : 'Asisten chatbot interaktif berbasis AI untuk informasi dan konsultasi teknis produk baja ringan KENCANA.'
      )
    }
  ]
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
    <div class="max-w-4xl mx-auto space-y-8">
      <!-- Breadcrumb / Header -->
      <div class="text-center space-y-3">
        <div class="inline-flex items-center gap-2 bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold border border-red-100">
          <Sparkles class="w-3.5 h-3.5" />
          <span>{{ t('mican.badge') }}</span>
        </div>
        <h1 class="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          {{ t('mican.title') }}
        </h1>
        <p class="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
          {{ t('mican.desc') }}
        </p>
      </div>

      <!-- Live AI Status Card -->
      <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <Bot class="w-6 h-6" />
            </div>
            <div>
              <h2 class="font-bold text-slate-900 text-base">{{ t('mican.status_title') }}</h2>
              <p class="text-xs text-slate-500">{{ locale === 'en' ? 'Ollama Online Configuration & Multi-Provider Gateway' : 'Konfigurasi Ollama Online & Multi-Provider Gateway' }}</p>
            </div>
          </div>
          <button
            @click="checkStatus"
            :disabled="isChecking"
            class="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium transition"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isChecking }" />
            <span>{{ isChecking ? t('mican.checking') : t('mican.refresh_status') }}</span>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div class="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span class="text-xs text-slate-500 block mb-1">{{ locale === 'en' ? 'System Status' : 'Status Sistem' }}</span>
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span class="font-bold text-sm text-slate-800">{{ t('mican.status_online') }}</span>
            </div>
          </div>

          <div class="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span class="text-xs text-slate-500 block mb-1">{{ locale === 'en' ? 'AI Provider' : 'Provider AI' }}</span>
            <div class="flex items-center gap-2">
              <Globe class="w-4 h-4 text-red-600" />
              <span class="font-bold text-sm text-slate-800 capitalize">{{ aiInfo?.provider || 'Ollama' }}</span>
            </div>
          </div>

          <div class="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span class="text-xs text-slate-500 block mb-1">{{ t('mican.model_name') }}</span>
            <div class="flex items-center gap-2">
              <Cpu class="w-4 h-4 text-red-600" />
              <span class="font-bold text-sm text-slate-800">{{ aiInfo?.activeModel || 'llama3.2' }}</span>
            </div>
          </div>
        </div>

        <div class="bg-amber-50/70 border border-amber-200/70 p-3 rounded-xl text-xs text-amber-800 flex items-start gap-2">
          <CheckCircle2 class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>{{ locale === 'en' ? 'Smart Knowledge Engine Standby:' : 'Smart Knowledge Engine Siaga:' }}</strong> 
            {{ locale === 'en'
              ? 'The chatbot maintains an internal Kencana knowledge base so if the external AI server is cold-starting or offline, users consistently receive accurate information on lightweight steel advantages, Truss C75 profiles, SNI roofing, and roof calculations.'
              : 'Chatbot selalu memiliki basis pengetahuan Kencana internal sehingga bila server AI eksternal sedang cold-start atau offline, pengguna tetap mendapatkan jawaban akurat seputar keunggulan baja ringan, profil Truss C75, atap SNI, dan kalkulator atap.'
            }}
          </div>
        </div>
      </div>

      <!-- Quick Tips Box -->
      <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 class="font-bold text-slate-900 text-sm">{{ locale === 'en' ? 'How to Test MiCan Chatbot:' : 'Cara Menguji Chatbot MiCan:' }}</h3>
        <ul class="text-xs text-slate-600 space-y-2 list-disc list-inside">
          <li v-if="locale === 'en'">
            Click the floating <strong>"Ask MiCan"</strong> button at the bottom-right corner of the page.
          </li>
          <li v-else>
            Klik tombol mengapung <strong>"Tanya MiCan"</strong> di pojok kanan bawah halaman.
          </li>
          <li v-if="locale === 'en'">
            In the Welcome screen, click any of the <strong>4 Quick Cards</strong> or <strong>Popular Questions</strong>.
          </li>
          <li v-else>
            Di menu awal (Welcome), Anda dapat mengklik salah satu dari <strong>4 Kartu Cepat</strong> atau <strong>Pertanyaan Populer</strong>.
          </li>
          <li v-if="locale === 'en'">
            In Conversation mode, bot replies feature red-bullet advantage lists formatted precisely to specification.
          </li>
          <li v-else>
            Di menu percakapan (Conversation), pesan bot akan menampilkan daftar keunggulan bernomor bulat merah persis sesuai mockup.
          </li>
          <li v-if="locale === 'en'">
            Try the <strong>Like / Dislike / Copy</strong> buttons to interact with and copy bot responses.
          </li>
          <li v-else>
            Coba klik tombol <strong>Like / Dislike / Copy</strong> untuk menyalin respon bot.
          </li>
          <li v-if="locale === 'en'">
            Use the <strong>Maximize / Minimize</strong> toggle in the header to test responsive modal sizes.
          </li>
          <li v-else>
            Gunakan tombol <strong>Maximize / Minimize</strong> di header untuk melihat ukuran window yang fleksibel.
          </li>
          <li v-if="locale === 'en'">
            Visitors enjoy <strong>3 free messages</strong> to try out the AI assistant. <strong>Sign In</strong> or <strong>Register</strong> a free KENCANA account for unlimited consulting and auto-saved chat history.
          </li>
          <li v-else>
            Pengunjung tamu mendapatkan <strong>3 chat gratis</strong> untuk mencoba asisten AI. Silakan <strong>Masuk</strong> atau <strong>Daftar Akun KENCANA</strong> untuk konsultasi sepuasnya tanpa batas dan riwayat chat tersimpan.
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

