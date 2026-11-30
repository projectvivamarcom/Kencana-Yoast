<script setup lang="ts">
import { ref, watch, computed, nextTick } from 'vue'
import { Mail, Send, Eye, Edit3, X, AlertCircle, CheckCircle, ShieldCheck, CheckCircle2, MailCheck, Check } from 'lucide-vue-next'
import type { CareerApplication } from '../types/career.types'
import { careerService } from '../services/career.service'
import JobDescriptionEditor from './JobDescriptionEditor.vue'

const props = defineProps<{
  isOpen: boolean
  candidate: CareerApplication | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'sent', result: any): void
}>()

const activeTab = ref<'edit' | 'preview'>('edit')
const selectedTemplate = ref('interview')
const senderEmail = ref('hr@kencanaindonesia.co.id')
const senderName = ref('HRD PT Kencana Maju Bersama')
const emailSubject = ref('')
const emailBody = ref('')

const isSubmitting = ref(false)
const isSentSuccess = ref(false)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const showConfirmDialog = ref(false)

const templates: Record<string, { label: string; subject: string; body: string }> = {
  interview: {
    label: '📅 Undangan Wawancara Kerja (Interview)',
    subject: 'Undangan Wawancara Kerja: {posisi_lowongan} - PT Kencana Maju Bersama',
    body: `<p>Yth. Sdr/i. <strong>{nama_pelamar}</strong>,</p>
<p>Terima kasih atas minat dan lamaran yang Anda ajukan untuk posisi <strong>{posisi_lowongan}</strong> di PT Kencana Maju Bersama.</p>
<p>Setelah melalui seleksi berkas awal, kami mengundang Anda untuk mengikuti tahapan <strong>Wawancara Kerja</strong> yang akan diselenggarakan pada:</p>
<p>
<strong>Hari, Tanggal :</strong> [Hari, Tanggal Wawancara]<br>
<strong>Waktu :</strong> [Jam Pelaksanaan, contoh: 09.00 WIB]<br>
<strong>Metode :</strong> [Tatap Muka / Online via Google Meet/Zoom]<br>
<strong>Lokasi / Link :</strong> [Alamat Kantor Cabang / Tautan Meeting]<br>
<strong>Bertemu dengan :</strong> Tim HR &amp; User PT Kencana Maju Bersama
</p>
<p><strong>Hal-hal yang perlu dipersiapkan:</strong></p>
<ul>
<li>Mengenakan pakaian formal dan rapi</li>
<li>Membawa berkas CV, KTP, dan Ijazah asli (untuk verifikasi)</li>
<li>Hadir 15 menit sebelum jadwal wawancara dimulai</li>
</ul>
<p>Mohon konfirmasi kehadiran Anda dengan membalas email ini selambat-lambatnya 1x24 jam sebelum jadwal wawancara.</p>
<p>Hormat kami,<br>
<strong>Tim Rekrutmen &amp; SDM</strong><br>
PT Kencana Maju Bersama</p>`
  },
  assessment: {
    label: '📝 Panggilan Psikotes / Tes Teknis',
    subject: 'Undangan Tes Teknis / Psikotes: {posisi_lowongan} - PT Kencana Maju Bersama',
    body: `<p>Yth. Sdr/i. <strong>{nama_pelamar}</strong>,</p>
<p>Melanjutkan proses rekrutmen untuk posisi <strong>{posisi_lowongan}</strong>, kami mengundang Anda untuk mengikuti tahapan <strong>Tes Kemampuan &amp; Psikotes</strong> pada:</p>
<p>
<strong>Hari, Tanggal :</strong> [Hari, Tanggal]<br>
<strong>Waktu :</strong> [Waktu Pelaksanaan]<br>
<strong>Platform :</strong> [Online / Offline di Kantor Kencana]<br>
<strong>Instruksi :</strong> [Tautan atau Petunjuk Khusus]
</p>
<p>Mohon mempersiapkan perangkat laptop/komputer dengan koneksi internet yang stabil selama pengerjaan tes berlangsung.</p>
<p>Hormat kami,<br>
<strong>Tim Rekrutmen &amp; SDM</strong><br>
PT Kencana Maju Bersama</p>`
  },
  offering: {
    label: '🎉 Penawaran Kerja (Offering Letter)',
    subject: 'Pemberitahuan Penawaran Kerja (Job Offering): {posisi_lowongan} - PT Kencana Maju Bersama',
    body: `<p>Yth. Sdr/i. <strong>{nama_pelamar}</strong>,</p>
<p>Selamat! Berdasarkan hasil evaluasi seluruh tahapan seleksi, kami dengan senang hati menyampaikan penawaran resmi untuk bergabung bersama keluarga besar PT Kencana Maju Bersama pada posisi:</p>
<p>
<strong>Posisi :</strong> {posisi_lowongan}<br>
<strong>Penempatan :</strong> [Lokasi Cabang / Kantor Pusat]<br>
<strong>Tanggal Mulai :</strong> [Tanggal Masuk Kerja]
</p>
<p>Rincian paket kompensasi, tunjangan fasilitas, serta draft perjanjian kerja kami lampirkan dalam dokumen resmi penawaran ini.</p>
<p>Mohon konfirmasi kesediaan dan tanda tangan Anda selambat-lambatnya 3 (tiga) hari kerja sejak email ini diterima.</p>
<p>Kami sangat menantikan kontribusi dan kolaborasi Anda bersama pelopor baja ringan terpercaya di Indonesia.</p>
<p>Hormat kami,<br>
<strong>Manajemen &amp; HRD</strong><br>
PT Kencana Maju Bersama</p>`
  },
  rejection: {
    label: '🙏 Penolakan Sopan & Apresiatif',
    subject: 'Pembaruan Status Lamaran: {posisi_lowongan} - PT Kencana Maju Bersama',
    body: `<p>Yth. Sdr/i. <strong>{nama_pelamar}</strong>,</p>
<p>Terima kasih atas waktu, usaha, dan antusiasme Anda dalam mengikuti proses seleksi untuk posisi <strong>{posisi_lowongan}</strong> di PT Kencana Maju Bersama.</p>
<p>Setelah mempertimbangkan secara seksama seluruh kualifikasi dan kebutuhan formasi saat ini, dengan berat hati kami sampaikan bahwa kami belum dapat melanjutkan lamaran Anda ke tahapan berikutnya.</p>
<p>Keputusan ini bukanlah cerminan dari kemampuan Anda, melainkan kesesuaian profil dengan kebutuhan spesifik posisi yang tersedia saat ini. Profil Anda akan tetap tersimpan dalam Talent Pool kami untuk peluang karir di masa depan.</p>
<p>Kami mendoakan yang terbaik bagi kesuksesan karir profesional Anda di masa yang akan datang.</p>
<p>Hormat kami,<br>
<strong>Tim Rekrutmen &amp; SDM</strong><br>
PT Kencana Maju Bersama</p>`
  },
  custom: {
    label: '💬 Pesan Kustom / Permintaan Berkas Tambahan',
    subject: 'Informasi Lamaran: {posisi_lowongan} - PT Kencana Maju Bersama',
    body: `<p>Yth. Sdr/i. <strong>{nama_pelamar}</strong>,</p>
<p>Terkait dengan lamaran kerja Anda untuk posisi <strong>{posisi_lowongan}</strong> di PT Kencana Maju Bersama, terdapat beberapa hal yang perlu kami konfirmasikan:</p>
<p>[Tuliskan pesan atau permintaan berkas tambahan di sini]</p>
<p>Mohon tanggapan Anda dengan membalas email ini sesegera mungkin.</p>
<p>Hormat kami,<br>
<strong>Tim Rekrutmen &amp; SDM</strong><br>
PT Kencana Maju Bersama</p>`
  }
}

watch(() => props.isOpen, (open) => {
  if (open && props.candidate) {
    isSentSuccess.value = false
    errorMessage.value = null
    successMessage.value = null
    showConfirmDialog.value = false
    activeTab.value = 'edit'
    senderEmail.value = 'hr@kencanaindonesia.co.id'
    senderName.value = 'HRD PT Kencana Maju Bersama'
    applyTemplate('interview')
  }
})

function applyTemplate(type: string) {
  selectedTemplate.value = type
  const tpl = templates[type]
  if (!tpl || !props.candidate) return

  const candidateName = props.candidate.full_name || 'Kandidat'
  const jobTitle = props.candidate.job_title || 'Lowongan Karir Kencana'

  emailSubject.value = tpl.subject
    .replace(/{nama_pelamar}/g, candidateName)
    .replace(/{posisi_lowongan}/g, jobTitle)

  emailBody.value = tpl.body
    .replace(/{nama_pelamar}/g, candidateName)
    .replace(/{posisi_lowongan}/g, jobTitle)
}

function promptSendConfirm() {
  const cleanBody = emailBody.value.replace(/<[^>]*>/g, '').trim()
  if (!emailSubject.value.trim() || !cleanBody) {
    errorMessage.value = 'Subjek dan isi pesan wajib diisi.'
    return
  }
  errorMessage.value = null
  showConfirmDialog.value = true
}

async function handleSendEmail() {
  if (!props.candidate) return

  isSubmitting.value = true
  errorMessage.value = null

  try {
    const payload = {
      sender_email: senderEmail.value,
      sender_name: senderName.value,
      subject: emailSubject.value,
      body: emailBody.value,
      template_type: selectedTemplate.value,
    }

    const log = await careerService.sendEmail(props.candidate.id, payload)
    isSentSuccess.value = true
    successMessage.value = `Email berhasil dikirimkan ke ${props.candidate.email}`
    showConfirmDialog.value = false

    emit('sent', { log, candidate: props.candidate, subject: emailSubject.value })
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || err.message || 'Gagal mengirim email.'
    showConfirmDialog.value = false
    nextTick(() => {
      const scrollEl = document.getElementById('send-email-body')
      if (scrollEl) scrollEl.scrollTop = 0
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen && candidate" class="fixed inset-0 z-[60] overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
    <!-- ── 1. POPUP SUKSES TERKIRIM (TAMPILAN KHUSUS, RAPI, & PROPORSIONAL) ── -->
    <div 
      v-if="isSentSuccess"
      class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 p-6 sm:p-7 relative text-center"
    >
      <button 
        type="button"
        @click="emit('close')"
        class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-colors cursor-pointer"
        title="Tutup"
      >
        <X class="w-4 h-4" />
      </button>

      <!-- Icon Centang Hijau Elegan -->
      <div class="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center ring-8 ring-emerald-50/70 dark:ring-emerald-950/30 shadow-2xs mx-auto mb-3.5">
        <CheckCircle2 class="w-9 h-9 stroke-[2.5]" />
      </div>
      
      <!-- Judul & Keterangan -->
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white tracking-tight">
        Email Berhasil Dikirimkan!
      </h3>
      <p class="text-xs text-gray-500 dark:text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">
        Pesan undangan resmi telah berhasil diproses dan dikirimkan ke email kandidat:
      </p>

      <!-- Rincian Pengiriman -->
      <div class="w-full bg-gray-50/90 dark:bg-slate-800/80 rounded-lg border border-gray-200/90 dark:border-slate-700/80 p-4 my-4 text-left text-xs space-y-2.5 shadow-2xs">
        <div class="flex items-center justify-between pb-2 border-b border-gray-200/70 dark:border-slate-700/60">
          <span class="text-gray-500 font-medium dark:text-slate-400">Penerima:</span>
          <span class="font-semibold text-gray-900 dark:text-white">{{ candidate.full_name }}</span>
        </div>
        <div class="flex items-center justify-between pb-2 border-b border-gray-200/70 dark:border-slate-700/60">
          <span class="text-gray-500 font-medium dark:text-slate-400">Email Tujuan:</span>
          <span class="font-mono text-emerald-700 font-semibold bg-emerald-50/80 px-2 py-0.5 rounded border border-emerald-200/60 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">{{ candidate.email }}</span>
        </div>
        <div class="flex items-start justify-between pb-2 border-b border-gray-200/70 dark:border-slate-700/60 gap-2">
          <span class="text-gray-500 font-medium shrink-0 dark:text-slate-400">Subjek:</span>
          <span class="font-medium text-gray-800 dark:text-slate-200 text-right line-clamp-2" :title="emailSubject">{{ emailSubject }}</span>
        </div>
        <div class="flex items-center justify-between pb-2 border-b border-gray-200/70 dark:border-slate-700/60">
          <span class="text-gray-500 font-medium dark:text-slate-400">Balas Ke (Reply-To):</span>
          <span class="font-medium text-gray-700 dark:text-slate-300 font-mono text-[11px]">{{ senderEmail }}</span>
        </div>
        <div class="flex items-center justify-between pt-0.5">
          <span class="text-gray-500 font-medium dark:text-slate-400">Status:</span>
          <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-100/80 border border-emerald-200 px-2.5 py-0.5 rounded-full dark:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300">
            <MailCheck class="w-3.5 h-3.5 text-emerald-600" />
            Terkirim &amp; Tercatat di Riwayat
          </span>
        </div>
      </div>

      <!-- Tombol Selesai & Tutup -->
      <button 
        type="button"
        @click="emit('close')"
        class="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold rounded-lg text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
      >
        <Check class="w-4 h-4 stroke-[2.5]" />
        <span>Selesai &amp; Tutup</span>
      </button>
    </div>

    <!-- ── 2. MODAL FORM PENGIRIMAN (EDITOR & PREVIEW) ── -->
    <div 
      v-else
      class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 max-w-3xl w-full flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[92vh]"
    >
      <!-- Header -->
      <div class="px-6 py-4 border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-850 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-9 h-9 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-semibold dark:bg-red-950/60">
            <Mail class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
              Kirim Email ke Kandidat
            </h3>
            <p class="text-xs text-gray-500 dark:text-slate-400">
              Penerima: <span class="font-semibold text-gray-800 dark:text-slate-200">{{ candidate.full_name }}</span> ({{ candidate.email }})
            </p>
          </div>
        </div>
        <button 
          @click="emit('close')"
          class="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-gray-200/60 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-colors cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Notice Bar -->
      <div class="bg-blue-50/70 dark:bg-blue-950/40 border-b border-blue-100 dark:border-blue-900/60 px-6 py-2.5 flex items-center space-x-2 text-xs text-blue-800 dark:text-blue-300">
        <ShieldCheck class="w-4 h-4 text-blue-600 shrink-0" />
        <span>Mode Manual Terkendali: Email hanya akan terkirim setelah Anda meninjau dan menekan konfirmasi kirim.</span>
      </div>

      <!-- Tab Switcher -->
      <div class="flex border-b border-gray-200 dark:border-slate-800 px-6 pt-2 bg-white dark:bg-slate-900">
        <button 
          type="button"
          @click="activeTab = 'edit'"
          class="pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center space-x-1.5 cursor-pointer transition-colors"
          :class="activeTab === 'edit' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'"
        >
          <Edit3 class="w-3.5 h-3.5" />
          <span>Editor & Template</span>
        </button>
        <button 
          type="button"
          @click="activeTab = 'preview'"
          class="pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center space-x-1.5 cursor-pointer transition-colors"
          :class="activeTab === 'preview' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'"
        >
          <Eye class="w-3.5 h-3.5" />
          <span>Live Preview Email</span>
        </button>
      </div>

      <!-- Body Container -->
      <div id="send-email-body" class="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
        <div v-if="errorMessage" class="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 font-medium flex items-center space-x-2 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
          <CheckCircle class="w-4 h-4" />
          <span>{{ successMessage }}</span>
        </div>

        <!-- ── TAB 1: EDIT FORM ── -->
        <div v-if="activeTab === 'edit'" class="space-y-4">
          <!-- Template Selector -->
          <div>
            <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
              Pilih Format Template Industri:
            </label>
            <select 
              :value="selectedTemplate"
              @change="applyTemplate(($event.target as HTMLSelectElement).value)"
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 font-medium outline-none focus:ring-2 focus:ring-red-500"
            >
              <option v-for="(t, k) in templates" :key="k" :value="k">
                {{ t.label }}
              </option>
            </select>
          </div>

          <!-- Sender Details -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-gray-50 dark:bg-slate-850 border border-gray-200 dark:border-slate-800">
            <div>
              <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Email Balasan HRD (Reply-To)</label>
              <input 
                v-model="senderEmail"
                type="email"
                placeholder="hr@kencanaindonesia.co.id"
                class="w-full px-3 py-1.5 border border-gray-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-red-500"
              />
              <span class="text-[10px] text-gray-400 mt-0.5 block">Balasan dari kandidat akan langsung masuk ke email ini.</span>
            </div>
            <div>
              <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Nama Pengirim</label>
              <input 
                v-model="senderName"
                type="text"
                placeholder="HRD PT Kencana Maju Bersama"
                class="w-full px-3 py-1.5 border border-gray-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-red-500"
              />
              <span class="text-[10px] text-gray-400 mt-0.5 block">Identitas pengirim yang dilihat oleh kandidat.</span>
            </div>
          </div>

          <!-- Subject -->
          <div>
            <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Subjek Email</label>
            <input 
              v-model="emailSubject"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
            />
          </div>

          <!-- Message Body Editor -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="font-semibold text-gray-700 dark:text-slate-300">Isi Pesan (Bisa Diedit Bebas):</label>
              <span class="text-[10px] text-gray-400 dark:text-slate-500">Gunakan toolbar untuk format teks tebal, miring, daftar poin, dan tautan.</span>
            </div>
            <JobDescriptionEditor 
              v-model="emailBody"
              placeholder="Tuliskan isi pesan atau undangan rekrutmen di sini..."
              min-height="min-h-[180px]"
              max-height="max-h-[340px]"
            />
          </div>
        </div>

        <!-- ── TAB 2: LIVE PREVIEW ── -->
        <div v-else class="space-y-4">
          <div class="border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden shadow-xs">
            <!-- Email Mock Header -->
            <div class="bg-gradient-to-r from-red-800 via-red-600 to-red-800 text-white p-5">
              <span class="inline-block bg-white/20 text-white text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1.5 dark:bg-slate-900">KENCANA CAREER</span>
              <h4 class="font-semibold text-sm uppercase tracking-tight leading-tight">PT Kencana Maju Bersama</h4>
              <p class="text-[10px] text-red-100 font-medium">Divisi Rekrutmen &amp; SDM &bull; Portal Karir Resmi</p>
            </div>
            <!-- Email Mock Body -->
            <div class="p-5 bg-white dark:bg-slate-850 space-y-3">
              <div class="text-[11px] text-gray-400 border-b pb-2 space-y-0.5">
                <div><strong>Kepada:</strong> {{ candidate.full_name }} &lt;{{ candidate.email }}&gt;</div>
                <div><strong>Pengirim Resmi:</strong> {{ senderName }} &lt;admin@kencanaindonesia.co.id&gt;</div>
                <div><strong>Balas Ke (Reply-To):</strong> {{ senderEmail || 'hr@kencanaindonesia.co.id' }}</div>
                <div><strong>Subjek:</strong> {{ emailSubject }}</div>
              </div>
              <div 
                v-if="emailBody"
                class="pt-2 text-xs text-gray-800 dark:text-slate-100 leading-relaxed font-sans email-preview-content"
                v-html="emailBody"
              ></div>
              <div v-else class="pt-2 text-xs text-gray-400 italic">
                (Isi pesan masih kosong)
              </div>
            </div>
            <!-- Email Mock Footer -->
            <div class="bg-gray-50 dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 p-4 text-center text-[10px] text-gray-500 dark:text-slate-400 space-y-1">
              <p class="font-semibold text-gray-700 dark:text-slate-300">PT Kencana Maju Bersama &bull; Ahlinya Baja Ringan Indonesia</p>
              <p class="text-[9px] text-gray-400 dark:text-slate-500">
                <a href="https://www.google.com/maps/place/Gedung+KENCANA/@-7.2459844,112.7341673,17z/data=!4m15!1m8!3m7!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!2sGedung+KENCANA!8m2!3d-7.2459844!4d112.7367422!10e1!16s%2Fg%2F11pb1rsskq!3m5!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!8m2!3d-7.2459844!4d112.7367422!16s%2Fg%2F11pb1rsskq?entry=ttu&amp;g_ep=EgoyMDI2MDkwMi4wIKXMDSoASAFQAw%3D%3D" target="_blank" class="underline hover:text-gray-600 dark:hover:text-slate-300">
                  Jl. Bubutan No. 127-135 Surabaya
                </a>
                &bull; kencanaindonesia.co.id
              </p>
              <div class="inline-block bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 px-2.5 py-0.5 rounded text-[9px] font-medium mt-1">
                Seluruh tahapan rekrutmen resmi tidak dipungut biaya apapun.
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- Confirmation Overlay -->
      <div v-if="showConfirmDialog" class="p-4 bg-amber-50 dark:bg-amber-950/70 border-t border-amber-200 dark:border-amber-800/60 flex items-center justify-between animate-in fade-in duration-150">
        <div class="flex items-center space-x-2 text-xs text-amber-900 dark:text-amber-200 font-medium">
          <AlertCircle class="w-4 h-4 text-amber-600 shrink-0" />
          <span>Kirim email resmi ini sekarang ke <strong>{{ candidate.email }}</strong>?</span>
        </div>
        <div class="flex items-center space-x-2">
          <button 
            type="button"
            @click="showConfirmDialog = false"
            class="px-3 py-1.5 text-xs text-gray-600 hover:bg-amber-100 rounded-lg cursor-pointer dark:hover:bg-amber-950/60 dark:text-slate-300"
          >
            Periksa Lagi
          </button>
          <button 
            type="button"
            :disabled="isSubmitting"
            @click="handleSendEmail"
            class="px-4 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg shadow-xs cursor-pointer"
          >
            <span v-if="isSubmitting">Mengirim...</span>
            <span v-else>Ya, Kirim Sekarang</span>
          </button>
        </div>
      </div>

      <!-- Footer Buttons -->
      <div v-else class="px-6 py-4 border-t border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-850 flex items-center justify-between">
        <span class="text-[11px] text-gray-400">
          Email akan langsung tersimpan di riwayat komunikasi kandidat.
        </span>
        <div class="flex items-center space-x-3">
          <button 
            type="button"
            @click="emit('close')"
            class="px-4 py-2 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button 
            type="button"
            :disabled="isSubmitting"
            @click="promptSendConfirm"
            class="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg shadow-sm hover:shadow transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <Send class="w-3.5 h-3.5" />
            <span>Kirim Email</span>
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.email-preview-content :deep(p) {
  margin-bottom: 0.75rem;
}
.email-preview-content :deep(ul) {
  list-style-type: disc;
  padding-left: 1.25rem;
  margin-top: 0.25rem;
  margin-bottom: 0.75rem;
}
.email-preview-content :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.25rem;
  margin-top: 0.25rem;
  margin-bottom: 0.75rem;
}
.email-preview-content :deep(li) {
  margin-bottom: 0.25rem;
}
.email-preview-content :deep(h3) {
  font-size: 1.1rem;
  font-weight: 700;
  color: #111827;
  margin-top: 0.75rem;
  margin-bottom: 0.35rem;
}
.email-preview-content :deep(h4) {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1f2937;
  margin-top: 0.5rem;
  margin-bottom: 0.25rem;
}
.email-preview-content :deep(blockquote) {
  border-left: 3px solid #dc2626;
  padding-left: 0.75rem;
  margin: 0.5rem 0;
  font-style: italic;
  color: #4b5563;
}
.email-preview-content :deep(a) {
  color: #dc2626;
  text-decoration: underline;
}
.email-preview-content :deep(strong),
.email-preview-content :deep(b) {
  font-weight: 700;
}
</style>

