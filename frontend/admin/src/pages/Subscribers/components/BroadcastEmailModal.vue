<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X,
  Mail,
  Send,
  Sparkles,
  Calendar,
  Clock,
  Eye,
  Edit3,
  Tag,
  Users,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Eraser,
  Code,
  ImagePlus,
  Loader2
} from 'lucide-vue-next'
import { subscriberCampaignService, type CreateCampaignPayload } from '../../../services/subscriberCampaignService'
import type { SubscriberItem } from '../../../services/subscriberService'

const props = defineProps<{
  isOpen: boolean
  totalActiveSubscribers: number
  selectedSubscribers?: SubscriberItem[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created', campaign: any): void
}>()

// Active tab inside modal
const activeTab = ref<'compose' | 'preview'>('compose')

// Form State
const selectedPreset = ref<'promo' | 'event' | 'product' | 'custom'>('promo')
const category = ref<'promo' | 'event' | 'product' | 'announcement'>('promo')
const title = ref('')
const previewText = ref('')
const body = ref('')
const ctaText = ref('')
const ctaUrl = ref('')
const senderName = ref('PT Kencana Maju Bersama')
const senderEmail = ref('promo@kencanaindonesia.co.id')

// Target Selection
const targetType = ref<'all_active' | 'selected'>('all_active')

// Schedule Selection
const scheduleMode = ref<'immediate' | 'scheduled'>('immediate')
const scheduledDateTime = ref('')

// Test Send State
const testEmail = ref('')
const isSendingTest = ref(false)
const testNotice = ref<{ type: 'success' | 'error'; message: string } | null>(null)

// Submission State
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const showConfirmModal = ref(false)

// Editor View Mode
const isCodeView = ref(false)
const editorRef = ref<HTMLDivElement | null>(null)
const imageInputRef = ref<HTMLInputElement | null>(null)
const isUploadingImage = ref(false)

const toLocalDateTimeInput = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const minScheduleDateTime = computed(() => {
  return toLocalDateTimeInput(new Date())
})

// Templates Presets
const presets = {
  promo: {
    category: 'promo' as const,
    title: 'Diskon Eksklusif Kencana: Hemat Spesial Hingga 20% untuk Baja Ringan SNI!',
    previewText: 'Nikmati potongan harga terbaik produk atap & truss Kencana untuk proyek hunian Anda.',
    ctaText: 'Klaim Diskon Sekarang',
    ctaUrl: 'https://kencanaindonesia.co.id/promo',
    body: `<p>Halo Sahabat Kencana,</p>
<p>Kabar gembira bagi Anda yang sedang merencanakan pembangunan maupun renovasi rumah impian! Sebagai wujud apresiasi kepada pelanggan setia newsletter Kencana, kami mempersembahkan penawaran eksklusif:</p>
<blockquote style="border-left: 4px solid #dc2626; padding: 10px 14px; margin: 16px 0; background-color: #fef2f2; color: #475569;">
  <strong>DISKON HINGGA 20%</strong> untuk pemesanan produk Rangka Baja Ringan Truss, Reng, dan Atap Metal Kencana bergaransi resmi SNI.
</blockquote>
<p><strong>Kenapa Memilih Kencana?</strong></p>
<ul>
  <li>Bahan baku baja lapis aluminium seng berkualitas tinggi tahan karat & cuaca ekstrem</li>
  <li>Ketebalan presisi dan bersertifikasi SNI resmi</li>
  <li>Dukungan kalkulasi kebutuhan material gratis oleh tim ahli teknis Kencana</li>
  <li>Jaringan distributor & depo resmi tersebar di seluruh Indonesia</li>
</ul>
<p>Gunakan kode voucher khusus pelanggan newsletter berikut saat berkonsultasi atau bertransaksi di jaringan resmi Kencana:</p>
<p style="text-align: center; margin: 20px 0;">
  <span style="display: inline-block; background-color: #fff1f2; border: 2px dashed #e11d48; color: #e11d48; font-weight: 800; font-size: 18px; padding: 10px 24px; border-radius: 8px; letter-spacing: 2px;">KENCANAHEMAT20</span>
</p>
<p><em>*Promo berlaku untuk periode terbatas hingga akhir bulan ini. Syarat dan ketentuan berlaku.</em></p>
<p>Salam hangat,<br><strong>Tim Promosi & Marketing</strong><br>PT Kencana Maju Bersama</p>`
  },
  event: {
    category: 'event' as const,
    title: 'Undangan Eksklusif: Kunjungi Booth Kencana di Expo Konstruksi & Bangunan 2026',
    previewText: 'Temui tim ahli konstruksi Kencana, saksikan demo uji kekuatan, dan dapatkan suvenir spesial.',
    ctaText: 'Konfirmasi Kehadiran & Dapatkan Tiket',
    ctaUrl: 'https://kencanaindonesia.co.id/event',
    body: `<p>Yth. Mitra & Sahabat Kencana,</p>
<p>Kami mengundang Anda secara khusus untuk menghadiri pameran konstruksi terbesar tahun ini dan mengunjungi booth resmi <strong>PT Kencana Maju Bersama</strong>.</p>
<p><strong>Detail Kegiatan:</strong></p>
<ul>
  <li><strong>Nama Acara:</strong> Indonesia Building & Construction Expo 2026</li>
  <li><strong>Tanggal:</strong> 15 - 18 November 2026</li>
  <li><strong>Waktu:</strong> 10.00 - 20.00 WIB</li>
  <li><strong>Lokasi:</strong> Grand City Convention & Exhibition Hall, Surabaya (Booth Hall B No. 42-45)</li>
</ul>
<p><strong>Aktivitas Menarik di Booth Kencana:</strong></p>
<ol>
  <li>Live Demo pengujian kekuatan profil baja ringan dan ketahanan beban atap</li>
  <li>Konsultasi gratis desain rangka atap & estimasi biaya bersama arsitek & tim engineering Kencana</li>
  <li>Voucher diskon tambahan khusus pengunjung pameran & exclusive merchandise</li>
</ol>
<p>Pastikan Anda mendaftarkan kedatangan Anda lebih awal untuk mendapatkan <em>Fast-Track Pass</em> masuk arena pameran secara gratis.</p>
<p>Sampai jumpa di lokasi acara!<br><strong>Manajemen PT Kencana Maju Bersama</strong></p>`
  },
  product: {
    category: 'product' as const,
    title: 'Inovasi Terbaru Kencana: Rangkaian Profil Baja Ringan Generasi Mutakhir',
    previewText: 'Telah hadir decking dan reng berpresisi tinggi dengan proteksi anti-karat ganda.',
    ctaText: 'Unduh E-Katalog Produk Baru',
    ctaUrl: 'https://kencanaindonesia.co.id/produk',
    body: `<p>Halo Sahabat Kencana,</p>
<p>Sebagai pelopor inovasi baja ringan di tanah air, PT Kencana Maju Bersama kembali memperkenalkan solusi struktural terbaru yang dirancang untuk menjawab tantangan konstruksi modern di iklim tropis Indonesia.</p>
<p><strong>Keunggulan Inovasi Baru Kencana:</strong></p>
<ul>
  <li><strong>Ecodeck NT Profil Baru:</strong> Efisiensi bentang lebih lebar dengan bobot optimal, menghemat biaya cor hingga 30%</li>
  <li><strong>Coating Proteksi Ganda:</strong> Perlindungan ekstra terhadap kelembapan tinggi dan uap asam daerah pesisir</li>
  <li><strong>Sistem Penguncian Presisi:</strong> Pemasangan lebih cepat, rapat, dan minim risiko deformasi baut</li>
</ul>
<p>Dapatkan spesifikasi teknis lengkap, tabel beban, dan sertifikat uji laboratorium dengan mengunduh E-Katalog terbaru kami di bawah ini.</p>
<p>Salam sukses dan kokoh selalu,<br><strong>Divisi R&amp;D dan Produk</strong><br>PT Kencana Maju Bersama</p>`
  },
  custom: {
    category: 'announcement' as const,
    title: '',
    previewText: '',
    ctaText: 'Kunjungi Website Kencana',
    ctaUrl: 'https://kencanaindonesia.co.id',
    body: `<p>Halo Sahabat Kencana,</p><p>Tuliskan isi pesan pengumuman atau informasi Anda di sini...</p><p>Salam hangat,<br><strong>PT Kencana Maju Bersama</strong></p>`
  }
}

// Apply Preset
const applyPreset = (key: 'promo' | 'event' | 'product' | 'custom') => {
  selectedPreset.value = key
  const p = presets[key]
  category.value = p.category
  title.value = p.title
  previewText.value = p.previewText
  ctaText.value = p.ctaText
  ctaUrl.value = p.ctaUrl
  body.value = p.body
  if (editorRef.value) {
    editorRef.value.innerHTML = p.body
  }
}

// Watch modal open
watch(() => props.isOpen, (open) => {
  if (open) {
    activeTab.value = 'compose'
    errorMessage.value = null
    testNotice.value = null
    showConfirmModal.value = false

    // Target defaults
    if (props.selectedSubscribers && props.selectedSubscribers.length > 0) {
      targetType.value = 'selected'
    } else {
      targetType.value = 'all_active'
    }

    // Schedule default (set min to current local time + 15 mins formatted as YYYY-MM-DDTHH:MM)
    const now = new Date()
    now.setMinutes(now.getMinutes() + 15)
    scheduledDateTime.value = toLocalDateTimeInput(now)

    // Load initial preset if empty
    if (!title.value) {
      applyPreset('promo')
    }
  }
})

// Synchronize editor content
const onEditorInput = () => {
  if (editorRef.value) {
    body.value = editorRef.value.innerHTML
  }
}

// Editor Formatting Commands
const formatDoc = (cmd: string, val: string | null = null) => {
  document.execCommand(cmd, false, val || undefined)
  if (editorRef.value) {
    body.value = editorRef.value.innerHTML
  }
}

const addLink = () => {
  const url = prompt('Masukkan tautan URL (contoh: https://kencanaindonesia.co.id):')
  if (url) {
    formatDoc('createLink', url)
  }
}

const insertVariable = (variable: string) => {
  formatDoc('insertText', variable)
}

const triggerImageUpload = () => {
  imageInputRef.value?.click()
}

const handleImageUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  // Reset input so the same file can be selected again if needed
  target.value = ''

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    errorMessage.value = 'Format gambar harus JPG, PNG, WEBP, atau GIF.'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = 'Ukuran gambar maksimal 5MB.'
    return
  }

  isUploadingImage.value = true
  errorMessage.value = null
  try {
    const res = await subscriberCampaignService.uploadImage(file)
    const imageSrc = res.relative_url || res.url
    const imgHtml = `<p style="text-align: center; margin: 16px 0;"><img src="${imageSrc}" alt="Gambar Newsletter Kencana" style="max-width: 100%; height: auto; border-radius: 8px; display: inline-block;" /></p>`

    if (isCodeView.value) {
      body.value = `${body.value}\n${imgHtml}`
    } else if (editorRef.value) {
      editorRef.value.focus()
      const inserted = document.execCommand('insertHTML', false, imgHtml)
      if (!inserted) {
        editorRef.value.innerHTML += imgHtml
      }
      body.value = editorRef.value.innerHTML
    } else {
      body.value += imgHtml
    }
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal mengunggah gambar.'
  } finally {
    isUploadingImage.value = false
  }
}

// Quick schedule shortcuts
const setScheduleShortcut = (hoursFromNow: number) => {
  const d = new Date()
  d.setHours(d.getHours() + hoursFromNow)
  scheduledDateTime.value = toLocalDateTimeInput(d)
  scheduleMode.value = 'scheduled'
}

const setScheduleTomorrowMorning = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(9, 0, 0, 0)
  scheduledDateTime.value = toLocalDateTimeInput(d)
  scheduleMode.value = 'scheduled'
}

// Target recipient count
const recipientCount = computed(() => {
  if (targetType.value === 'selected') {
    return props.selectedSubscribers?.length || 0
  }
  return props.totalActiveSubscribers
})

// Send test email
const sendTest = async () => {
  if (!testEmail.value || !testEmail.value.includes('@')) {
    testNotice.value = { type: 'error', message: 'Masukkan alamat email uji coba yang valid.' }
    return
  }
  if (!title.value.trim() || !body.value.trim()) {
    testNotice.value = { type: 'error', message: 'Subjek dan isi email tidak boleh kosong.' }
    return
  }

  isSendingTest.value = true
  testNotice.value = null
  try {
    await subscriberCampaignService.sendTestEmail({
      test_email: testEmail.value,
      title: title.value,
      body: body.value,
      category: category.value,
      preview_text: previewText.value,
      cta_text: ctaText.value,
      cta_url: ctaUrl.value,
      sender_name: senderName.value,
      sender_email: senderEmail.value
    })
    testNotice.value = { type: 'success', message: `Email uji coba berhasil dikirim ke ${testEmail.value}. Silakan periksa inbox Anda.` }
  } catch (err: any) {
    testNotice.value = { type: 'error', message: err?.response?.data?.message || 'Gagal mengirim email uji coba.' }
  } finally {
    isSendingTest.value = false
  }
}

// Submit Campaign
const handleOpenConfirm = () => {
  if (!title.value.trim()) {
    errorMessage.value = 'Subjek email wajib diisi.'
    return
  }
  if (!body.value.trim() || body.value === '<p><br></p>') {
    errorMessage.value = 'Isi konten email tidak boleh kosong.'
    return
  }
  if (scheduleMode.value === 'scheduled') {
    if (!scheduledDateTime.value) {
      errorMessage.value = 'Silakan pilih tanggal dan jam pengiriman email yang dijadwalkan.'
      return
    }
    const parsedSchedule = new Date(scheduledDateTime.value)
    if (isNaN(parsedSchedule.getTime())) {
      errorMessage.value = 'Format tanggal dan jam jadwal pengiriman tidak valid.'
      return
    }
    if (parsedSchedule.getTime() < Date.now() - 60000) {
      errorMessage.value = 'Waktu jadwal pengiriman harus lebih besar dari waktu saat ini.'
      return
    }
  }
  if (recipientCount.value === 0) {
    errorMessage.value = 'Tidak ada penerima aktif yang dipilih untuk menerima email ini.'
    return
  }

  errorMessage.value = null
  showConfirmModal.value = true
}

const submitCampaign = async () => {
  isSubmitting.value = true
  errorMessage.value = null

  try {
    const payload: CreateCampaignPayload = {
      title: title.value.trim(),
      category: category.value,
      preview_text: previewText.value?.trim() || undefined,
      body: body.value,
      cta_text: ctaText.value?.trim() || undefined,
      cta_url: ctaUrl.value?.trim() || undefined,
      sender_name: senderName.value?.trim() || undefined,
      sender_email: senderEmail.value?.trim() || undefined,
      target_type: targetType.value,
      target_ids: targetType.value === 'selected' ? props.selectedSubscribers?.map(s => s.id) : undefined,
      send_immediately: scheduleMode.value === 'immediate',
      scheduled_at: scheduleMode.value === 'scheduled' ? new Date(scheduledDateTime.value).toISOString() : undefined
    }

    const res = await subscriberCampaignService.createCampaign(payload)
    showConfirmModal.value = false
    emit('created', res.data)
    emit('close')
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal membuat kampanye email broadcast.'
    showConfirmModal.value = false
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/60 backdrop-blur-xs">
    <div class="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
      
      <!-- Modal Header -->
      <div class="px-6 py-4 bg-gradient-to-r from-red-600 via-[#C8102E] to-red-700 text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/20 dark:bg-slate-900">
            <Send class="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 class="text-base font-semibold flex items-center gap-2">
              Kirim Email Broadcast &amp; Promo
              <span class="text-[11px] font-medium bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-wider dark:bg-slate-900">
                Newsletter Kencana
              </span>
            </h3>
            <p class="text-xs text-red-100 mt-0.5">
              Kirimkan pengumuman penawaran diskon, undangan event, atau promo otomatis ke pelanggan terdaftar
            </p>
          </div>
        </div>

        <button
          @click="emit('close')"
          class="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Navigation Tabs (Tulis Email vs Pratinjau Langsung) -->
      <div class="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between shrink-0">
        <div class="flex items-center space-x-2">
          <button
            @click="activeTab = 'compose'"
            class="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-t-xl transition-colors cursor-pointer border-b-2"
            :class="activeTab === 'compose'
              ? 'border-[#C8102E] text-[#C8102E] bg-white dark:bg-slate-800'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            <Edit3 class="w-3.5 h-3.5" />
            <span>Tulis Konten &amp; Jadwal</span>
          </button>

          <button
            @click="activeTab = 'preview'"
            class="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-t-xl transition-colors cursor-pointer border-b-2"
            :class="activeTab === 'preview'
              ? 'border-[#C8102E] text-[#C8102E] bg-white dark:bg-slate-800'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            <Eye class="w-3.5 h-3.5" />
            <span>Pratinjau Email (Live Preview)</span>
          </button>
        </div>

        <!-- Target Count Badge -->
        <div class="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 pb-2">
          <Users class="w-3.5 h-3.5 text-[#C8102E]" />
          <span>Target: <strong class="text-slate-900 dark:text-white">{{ recipientCount }}</strong> pelanggan</span>
        </div>
      </div>

      <!-- Modal Body (Scrollable) -->
      <div class="p-6 overflow-y-auto space-y-6 flex-1">
        <!-- Error Alert -->
        <div v-if="errorMessage" class="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
          <AlertCircle class="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
          <div class="flex-1">{{ errorMessage }}</div>
        </div>

        <!-- TAB 1: COMPOSE -->
        <div v-show="activeTab === 'compose'" class="space-y-6">
          
          <!-- 1. Preset Template Selector -->
          <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Sparkles class="w-4 h-4 text-amber-500" />
                Gunakan Template Cepat (Presets)
              </span>
              <span class="text-[11px] text-slate-400">Pilih format untuk mengisi subjek &amp; konten otomatis</span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                @click="applyPreset('promo')"
                class="p-2.5 text-left rounded-lg border text-xs transition cursor-pointer flex flex-col justify-between"
                :class="selectedPreset === 'promo'
                  ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20 text-[#C8102E] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'"
              >
                <div class="flex items-center gap-1.5 font-semibold mb-1">
                  <span>🏷️ Promo Diskon</span>
                </div>
                <p class="text-[10px] text-slate-500 dark:text-slate-400 font-normal line-clamp-2">
                  Potongan harga baja ringan, kode voucher &amp; penawaran
                </p>
              </button>

              <button
                type="button"
                @click="applyPreset('event')"
                class="p-2.5 text-left rounded-lg border text-xs transition cursor-pointer flex flex-col justify-between"
                :class="selectedPreset === 'event'
                  ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20 text-[#C8102E] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'"
              >
                <div class="flex items-center gap-1.5 font-semibold mb-1">
                  <span>🎪 Undangan Event</span>
                </div>
                <p class="text-[10px] text-slate-500 dark:text-slate-400 font-normal line-clamp-2">
                  Pameran expo, demonstrasi produk, workshop
                </p>
              </button>

              <button
                type="button"
                @click="applyPreset('product')"
                class="p-2.5 text-left rounded-lg border text-xs transition cursor-pointer flex flex-col justify-between"
                :class="selectedPreset === 'product'
                  ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20 text-[#C8102E] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'"
              >
                <div class="flex items-center gap-1.5 font-semibold mb-1">
                  <span>🚀 Inovasi Produk</span>
                </div>
                <p class="text-[10px] text-slate-500 dark:text-slate-400 font-normal line-clamp-2">
                  Peluncuran atap/reng baru, katalog &amp; keunggulan
                </p>
              </button>

              <button
                type="button"
                @click="applyPreset('custom')"
                class="p-2.5 text-left rounded-lg border text-xs transition cursor-pointer flex flex-col justify-between"
                :class="selectedPreset === 'custom'
                  ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20 text-[#C8102E] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'"
              >
                <div class="flex items-center gap-1.5 font-semibold mb-1">
                  <span>✍️ Format Bebas</span>
                </div>
                <p class="text-[10px] text-slate-500 dark:text-slate-400 font-normal line-clamp-2">
                  Buat pesan kustom dari awal sesuai kebutuhan
                </p>
              </button>
            </div>
          </div>

          <!-- 2. Campaign Category & Target Selection -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Kategori Kampanye
              </label>
              <select
                v-model="category"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              >
                <option value="promo">🏷️ Penawaran Spesial &amp; Promo Diskon</option>
                <option value="event">🎪 Undangan Acara &amp; Kegiatan Kencana</option>
                <option value="product">🚀 Info Produk Baru &amp; Katalog</option>
                <option value="announcement">📢 Pengumuman Resmi Kencana</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Target Penerima
              </label>
              <div class="flex items-center gap-3 pt-1">
                <label class="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="radio"
                    v-model="targetType"
                    value="all_active"
                    class="text-[#C8102E] focus:ring-[#C8102E]/20 text-slate-800 dark:text-slate-100"
                  />
                  <span>Semua Subscriber Aktif ({{ totalActiveSubscribers }})</span>
                </label>

                <label
                  v-if="selectedSubscribers && selectedSubscribers.length > 0"
                  class="inline-flex items-center gap-2 text-xs cursor-pointer"
                >
                  <input
                    type="radio"
                    v-model="targetType"
                    value="selected"
                    class="text-[#C8102E] focus:ring-[#C8102E]/20 text-slate-800 dark:text-slate-100"
                  />
                  <span>Terpilih Saja ({{ selectedSubscribers.length }})</span>
                </label>
              </div>
            </div>
          </div>

          <!-- 3. Sender Identity (Nama & Email Pengirim) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-lg border border-slate-200/70 dark:border-slate-700/70">
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Nama Pengirim (Sender Name)
              </label>
              <input
                v-model="senderName"
                type="text"
                placeholder="PT Kencana Maju Bersama"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Email Balasan (Reply-To)
              </label>
              <input
                v-model="senderEmail"
                type="email"
                placeholder="promo@kencanaindonesia.co.id"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              />
            </div>
          </div>

          <!-- 3. Subject and Preheader -->
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Subjek Email <span class="text-red-500">*</span>
              </label>
              <input
                v-model="title"
                type="text"
                placeholder="Contoh: Diskon Eksklusif Baja Ringan Kencana: Hemat Hingga 20%!"
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Cuplikan Teks Inbox (Preheader Preview Text)
                <span class="text-[11px] font-normal text-slate-400 ml-1">(Opsional, ringkasan pendek di samping subjek email penerima)</span>
              </label>
              <input
                v-model="previewText"
                type="text"
                placeholder="Contoh: Dapatkan penawaran harga terbaik untuk proyek atap dan rangka baja Anda."
                class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              />
            </div>
          </div>

          <!-- 4. Content Editor -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Isi Konten Email (HTML &amp; Teks) <span class="text-red-500">*</span>
              </label>

              <!-- Variable Pills -->
              <div class="flex items-center gap-1.5 text-[11px]">
                <span class="text-slate-400">Variabel:</span>
                <button
                  type="button"
                  @click="insertVariable('{email}')"
                  class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono text-[10px] cursor-pointer"
                  title="Sisipkan email penerima"
                >
                  {email}
                </button>
                <button
                  type="button"
                  @click="isCodeView = !isCodeView"
                  class="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <Code class="w-3 h-3" />
                  <span>{{ isCodeView ? 'Mode Visual' : 'Mode HTML' }}</span>
                </button>
              </div>
            </div>

            <!-- Editor Container -->
            <div class="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
              <!-- Formatting Toolbar (Visible in Visual Mode) -->
              <div v-if="!isCodeView" class="p-1.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-1 text-slate-600 dark:text-slate-300">
                <button
                  type="button"
                  @click="formatDoc('bold')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Tebal (Bold)"
                >
                  <Bold class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="formatDoc('italic')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Miring (Italic)"
                >
                  <Italic class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="formatDoc('underline')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Garis Bawah (Underline)"
                >
                  <Underline class="w-3.5 h-3.5" />
                </button>

                <div class="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

                <button
                  type="button"
                  @click="formatDoc('formatBlock', '<h2>')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-semibold text-xs"
                  title="Heading 2"
                >
                  H2
                </button>
                <button
                  type="button"
                  @click="formatDoc('formatBlock', '<h3>')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-semibold text-xs"
                  title="Heading 3"
                >
                  H3
                </button>
                <button
                  type="button"
                  @click="formatDoc('formatBlock', '<p>')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-semibold text-xs"
                  title="Paragraf Normal"
                >
                  P
                </button>

                <div class="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

                <button
                  type="button"
                  @click="formatDoc('insertUnorderedList')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Daftar Poin (Bullet List)"
                >
                  <List class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="formatDoc('insertOrderedList')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Daftar Nomor (Numbered List)"
                >
                  <ListOrdered class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="formatDoc('formatBlock', '<blockquote>')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Kutipan (Quote / Highlight Box)"
                >
                  <Quote class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="addLink"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Sisipkan Link"
                >
                  <LinkIcon class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="triggerImageUpload"
                  :disabled="isUploadingImage"
                  class="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-50 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                  title="Upload & Sisipkan Gambar (JPG, PNG, WEBP, GIF, maks 5MB)"
                >
                  <Loader2 v-if="isUploadingImage" class="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
                  <ImagePlus v-else class="w-3.5 h-3.5 text-[#C8102E]" />
                  <span>{{ isUploadingImage ? 'Mengunggah...' : 'Gambar' }}</span>
                </button>
                <input
                  ref="imageInputRef"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  class="hidden"
                  @change="handleImageUpload"
                />
                <button
                  type="button"
                  @click="formatDoc('removeFormat')"
                  class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer ml-auto"
                  title="Hapus Format"
                >
                  <Eraser class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- ContentEditable Visual Area -->
              <div
                v-if="!isCodeView"
                ref="editorRef"
                contenteditable="true"
                @input="onEditorInput"
                class="p-4 text-xs min-h-[220px] max-h-[380px] overflow-y-auto outline-none focus:ring-0 leading-relaxed text-slate-800 dark:text-slate-100 prose prose-sm dark:prose-invert max-w-none"
                v-html="body"
              ></div>

              <!-- Code Raw HTML Area -->
              <textarea
                v-else
                v-model="body"
                class="w-full p-4 text-xs font-mono min-h-[220px] max-h-[380px] overflow-y-auto outline-none bg-slate-900 text-slate-100 border-none resize-y leading-relaxed"
              ></textarea>
            </div>
          </div>

          <!-- 5. Call To Action (CTA) Button -->
          <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200/80 dark:border-slate-700/80 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <ExternalLink class="w-4 h-4 text-[#C8102E]" />
                Tombol Aksi (Call To Action / CTA)
              </span>
              <span class="text-[11px] text-slate-400">Tombol merah yang akan tampil mencolok di badan email</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Teks Tombol
                </label>
                <input
                  v-model="ctaText"
                  type="text"
                  placeholder="Contoh: Klaim Diskon Sekarang"
                  class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tautan URL Tombol
                </label>
                <input
                  v-model="ctaUrl"
                  type="url"
                  placeholder="https://kencanaindonesia.co.id/promo"
                  class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                />
              </div>
            </div>
          </div>

          <!-- 6. WAKTU PENGIRIMAN: SCHEDULE vs SEND IMMEDIATELY -->
          <div class="bg-gradient-to-br from-red-50/50 via-slate-50 to-amber-50/40 dark:from-red-950/20 dark:via-slate-800/60 dark:to-amber-950/20 p-4 rounded-lg border-2 border-red-200 dark:border-red-900/40 space-y-3.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Clock class="w-4 h-4 text-[#C8102E]" />
                Opsi Jadwal &amp; Waktu Pengiriman
              </span>
              <span class="text-[11px] font-medium text-red-600 dark:text-red-400">
                Waktu Indonesia Barat (WIB)
              </span>
            </div>

            <!-- Radio Immediate vs Scheduled -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                class="flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer"
                :class="scheduleMode === 'immediate'
                  ? 'border-[#C8102E] bg-white dark:bg-slate-800 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/50'"
              >
                <input
                  type="radio"
                  v-model="scheduleMode"
                  value="immediate"
                  class="mt-0.5 text-[#C8102E] focus:ring-[#C8102E]/20 text-slate-800 dark:text-slate-100"
                />
                <div>
                  <p class="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <span>⚡ Kirim Sekarang Langsung</span>
                  </p>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Email akan segera diproses dan dikirimkan ke {{ recipientCount }} subscriber saat tombol ditekan.
                  </p>
                </div>
              </label>

              <label
                class="flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer"
                :class="scheduleMode === 'scheduled'
                  ? 'border-[#C8102E] bg-white dark:bg-slate-800 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/50'"
              >
                <input
                  type="radio"
                  v-model="scheduleMode"
                  value="scheduled"
                  class="mt-0.5 text-[#C8102E] focus:ring-[#C8102E]/20 text-slate-800 dark:text-slate-100"
                />
                <div>
                  <p class="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <span>🕒 Jadwalkan Pengiriman Otomatis</span>
                  </p>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Tentukan tanggal &amp; jam kirim. Sistem server akan mengirimkan otomatis saat waktu tiba.
                  </p>
                </div>
              </label>
            </div>

            <!-- DateTime Picker when Scheduled -->
            <div v-if="scheduleMode === 'scheduled'" class="pt-2 border-t border-red-100 dark:border-slate-700 space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center gap-3">
                <div class="flex-1">
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Pilih Tanggal &amp; Jam Kirim (WIB)
                  </label>
                  <input
                    v-model="scheduledDateTime"
                    type="datetime-local"
                    :min="minScheduleDateTime"
                    class="w-full px-3 py-2 text-xs rounded-lg border border-red-300 dark:border-red-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E] font-semibold"
                  />
                </div>

                <!-- Quick Presets -->
                <div class="sm:pt-5 flex flex-wrap items-center gap-1.5">
                  <span class="text-[10px] text-slate-400">Pintasan:</span>
                  <button
                    type="button"
                    @click="setScheduleShortcut(1)"
                    class="px-2.5 py-1 text-[10px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    +1 Jam Lagi
                  </button>
                  <button
                    type="button"
                    @click="setScheduleShortcut(3)"
                    class="px-2.5 py-1 text-[10px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    +3 Jam Lagi
                  </button>
                  <button
                    type="button"
                    @click="setScheduleTomorrowMorning"
                    class="px-2.5 py-1 text-[10px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Besok Pagi (09:00 WIB)
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 7. UJI COBA EMAIL KE INBOX ADMIN (TEST EMAIL) -->
          <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Mail class="w-4 h-4 text-slate-500 dark:text-slate-400" />
                Kirim Uji Coba (Test Send) ke Email Anda
              </span>
              <span class="text-[11px] text-slate-400">Pastikan tampilan email sempurna sebelum diblast</span>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-2">
              <input
                v-model="testEmail"
                type="email"
                placeholder="Masukkan email penguji (contoh: admin@kencanaindonesia.co.id)"
                class="w-full sm:flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              />
              <button
                type="button"
                @click="sendTest"
                :disabled="isSendingTest"
                class="w-full sm:w-auto px-4 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white transition disabled:opacity-60 cursor-pointer shrink-0"
              >
                <span>{{ isSendingTest ? 'Mengirim Uji Coba...' : 'Kirim Uji Coba' }}</span>
              </button>
            </div>

            <!-- Test Feedback Notice -->
            <div
              v-if="testNotice"
              class="p-2.5 rounded-lg text-xs flex items-center gap-2"
              :class="testNotice.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'"
            >
              <CheckCircle2 v-if="testNotice.type === 'success'" class="w-4 h-4 shrink-0" />
              <AlertCircle v-else class="w-4 h-4 shrink-0" />
              <span>{{ testNotice.message }}</span>
            </div>
          </div>
        </div>

        <!-- TAB 2: LIVE EMAIL PREVIEW -->
        <div v-show="activeTab === 'preview'" class="space-y-4">
          <div class="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 rounded-lg text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <Eye class="w-4 h-4 shrink-0 text-amber-600" />
            <span>Pratinjau tampilan email asli sesuai yang akan diterima oleh pelanggan di inbox mereka:</span>
          </div>

          <!-- Email Client Container Mockup -->
          <div class="max-w-xl mx-auto bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden text-slate-800 dark:bg-slate-900 dark:border-slate-700/80 dark:text-slate-100">
            <!-- Simulated Client Header -->
            <div class="px-5 py-3 bg-slate-100 border-b border-slate-200 text-xs text-slate-500 space-y-1 dark:bg-slate-800 dark:border-slate-700/80 dark:text-slate-400">
              <div><strong class="text-slate-700 dark:text-slate-300">Dari:</strong> {{ senderName }} &lt;{{ senderEmail }}&gt;</div>
              <div><strong class="text-slate-700 dark:text-slate-300">Kepada:</strong> pelanggan@example.com</div>
              <div><strong class="text-slate-700 dark:text-slate-300">Subjek:</strong> {{ title || '(Subjek belum diisi)' }}</div>
              <div v-if="previewText"><strong class="text-slate-700 dark:text-slate-300">Preheader:</strong> {{ previewText }}</div>
            </div>

            <!-- Email Body Content -->
            <div class="p-6 space-y-4">
              <!-- Banner Header -->
              <div style="background: linear-gradient(135deg, #991b1b 0%, #dc2626 55%, #b91c1c 100%);" class="p-6 rounded-lg text-white">
                <span class="inline-block bg-white/20 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full mb-2 dark:bg-slate-900">
                  {{ category === 'promo' ? '🏷️ PENAWARAN SPESIAL & PROMO DISKON' : (category === 'event' ? '🎪 UNDANGAN EVENT & KEGIATAN KENCANA' : (category === 'product' ? '🚀 INFO PRODUK BARU' : '📢 PENGUMUMAN RESMI')) }}
                </span>
                <h1 class="text-lg font-semibold leading-snug">{{ title || 'Judul Email Broadcast' }}</h1>
                <p class="text-xs text-red-100 mt-1">PT Kencana Maju Bersama • Ahlinya Baja Ringan Indonesia</p>
              </div>

              <!-- Main Rich Text Body -->
              <div class="prose prose-sm max-w-none text-slate-700 text-xs leading-relaxed dark:text-slate-300" v-html="body"></div>

              <!-- CTA Button Preview -->
              <div v-if="ctaText" class="text-center pt-2 pb-2">
                <a
                  :href="ctaUrl || '#'"
                  target="_blank"
                  class="inline-block bg-[#dc2626] text-white font-semibold text-xs px-6 py-2.5 rounded-lg shadow-md hover:bg-red-700 transition"
                >
                  {{ ctaText }} &rarr;
                </a>
              </div>

              <!-- Footer Preview -->
              <div class="pt-6 border-t border-slate-200 text-center text-[10px] text-slate-400 space-y-1 dark:border-slate-700/80">
                <p class="font-semibold text-slate-600 dark:text-slate-300">PT Kencana Maju Bersama &bull; Ahlinya Baja Ringan Indonesia</p>
                <p>
                  <a href="https://www.google.com/maps/place/Gedung+KENCANA/@-7.2459844,112.7341673,17z/data=!4m15!1m8!3m7!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!2sGedung+KENCANA!8m2!3d-7.2459844!4d112.7367422!10e1!16s%2Fg%2F11pb1rsskq!3m5!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!8m2!3d-7.2459844!4d112.7367422!16s%2Fg%2F11pb1rsskq?entry=ttu&amp;g_ep=EgoyMDI2MDkwMi4wIKXMDSoASAFQAw%3D%3D" target="_blank" class="text-slate-400 hover:text-slate-600 underline dark:hover:text-white">
                    Jl. Bubutan No. 127-135 Surabaya
                  </a>
                </p>
                <p class="pt-2 text-slate-400">
                  Anda menerima email ini karena terdaftar di newsletter promo Kencana.<br>
                  <span class="text-red-600 underline">Berhenti Berlangganan (Unsubscribe)</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Footer Action Buttons -->
      <div class="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <button
          type="button"
          @click="emit('close')"
          class="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
        >
          Tutup / Batal
        </button>

        <div class="flex items-center gap-2">
          <!-- Button Switch to Preview / Compose -->
          <button
            type="button"
            @click="activeTab = activeTab === 'compose' ? 'preview' : 'compose'"
            class="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer flex items-center gap-1.5"
          >
            <component :is="activeTab === 'compose' ? Eye : Edit3" class="w-3.5 h-3.5" />
            <span>{{ activeTab === 'compose' ? 'Lihat Pratinjau' : 'Kembali Edit' }}</span>
          </button>

          <!-- Main Submit Button -->
          <button
            type="button"
            @click="handleOpenConfirm"
            :disabled="isSubmitting"
            class="px-5 py-2 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white transition shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <component :is="scheduleMode === 'immediate' ? Send : Calendar" class="w-4 h-4" />
            <span>{{ scheduleMode === 'immediate' ? 'Kirim Sekarang ke ' + recipientCount + ' Pelanggan' : 'Jadwalkan Pengiriman' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Final Confirmation Modal -->
    <div v-if="showConfirmModal" class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/50 text-[#C8102E] flex items-center justify-center mx-auto">
          <Send class="w-6 h-6" />
        </div>

        <div class="text-center space-y-1.5">
          <h4 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ scheduleMode === 'immediate' ? 'Konfirmasi Kirim Broadcast Email' : 'Konfirmasi Jadwalkan Email' }}
          </h4>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            {{ scheduleMode === 'immediate'
              ? `Email akan segera dikirimkan ke ${recipientCount} pelanggan newsletter aktif secara bersamaan.`
              : `Email akan dijadwalkan dan dikirimkan otomatis oleh server pada ${new Date(scheduledDateTime).toLocaleString('id-ID')} WIB ke ${recipientCount} pelanggan.`
            }}
          </p>
        </div>

        <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs space-y-1">
          <div><strong class="text-slate-600 dark:text-slate-300">Subjek:</strong> {{ title }}</div>
          <div><strong class="text-slate-600 dark:text-slate-300">Target:</strong> {{ recipientCount }} Subscriber</div>
          <div><strong class="text-slate-600 dark:text-slate-300">Waktu:</strong> {{ scheduleMode === 'immediate' ? 'Sekarang' : scheduledDateTime + ' WIB' }}</div>
        </div>

        <div class="flex items-center gap-2 pt-2">
          <button
            type="button"
            @click="showConfirmModal = false"
            class="flex-1 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
          >
            Periksa Lagi
          </button>
          <button
            type="button"
            @click="submitCampaign"
            :disabled="isSubmitting"
            class="flex-1 py-2 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white transition shadow-sm cursor-pointer disabled:opacity-60"
          >
            {{ isSubmitting ? 'Memproses...' : (scheduleMode === 'immediate' ? 'Ya, Kirim Sekarang' : 'Ya, Jadwalkan') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

