<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { CheckCircle2, AlertCircle, Calendar, MapPin, Sparkles, Send, ShieldCheck } from 'lucide-vue-next'

const route = useRoute()
const token = String(route.params.token || '')

const loading = ref(true)
const eventData = ref<any | null>(null)
const notFound = ref(false)

const submitting = ref(false)
const submitted = ref(false)
const errorMessage = ref('')

const form = ref({
  email: '',
  unaided_brand_recall: '',
  relationship_status: '',
  occupation_category: '',
  awareness_before: null as number | null,
  awareness_after: null as number | null,
  most_interesting_product: '',
  relationship_score: null as number | null,
  feedback: '',
  name: '',
  organization: '',
  phone: '',
})

useHead({
  title: 'Survei Peserta Event ‹ PT Kencana Maju Bersama',
  meta: [
    { name: 'description', content: 'Formulir survei peserta evaluasi event PT Kencana Maju Bersama.' },
    { name: 'robots', content: 'noindex, nofollow' }
  ]
})

async function fetchEventInfo() {
  loading.value = true
  notFound.value = false

  try {
    const res = await $fetch<any>(`/api/v1/public/events/survei/${token}`)
    if (res?.status === 'success') {
      eventData.value = res.data
    } else {
      notFound.value = true
    }
  } catch (err) {
    notFound.value = true
  } finally {
    loading.value = false
  }
}

async function submitSurvey() {
  if (!form.value.relationship_status) {
    errorMessage.value = 'Mohon pilih jawaban pada pertanyaan: "Apa hubungan Anda dengan Kencana?".'
    return
  }
  if (!form.value.occupation_category) {
    errorMessage.value = 'Mohon pilih jawaban pada pertanyaan: "Kategori pekerjaan atau instansi Anda?".'
    return
  }
  if (form.value.awareness_before === null) {
    errorMessage.value = 'Mohon pilih skala pada pertanyaan: "Sebelum event ini, seberapa mengenal Anda terhadap Kencana?".'
    return
  }
  if (form.value.awareness_after === null) {
    errorMessage.value = 'Mohon pilih skala pada pertanyaan: "Setelah event ini, seberapa mengenal Anda terhadap Kencana dan produknya?".'
    return
  }

  submitting.value = true
  errorMessage.value = ''

  try {
    const res = await $fetch<any>(`/api/v1/public/events/survei/${token}`, {
      method: 'POST',
      body: {
        email: form.value.email,
        unaided_brand_recall: form.value.unaided_brand_recall,
        relationship_status: form.value.relationship_status,
        occupation_category: form.value.occupation_category,
        awareness_before: Number(form.value.awareness_before),
        awareness_after: Number(form.value.awareness_after),
        most_interesting_product: form.value.most_interesting_product,
        relationship_score: form.value.relationship_score !== null ? Number(form.value.relationship_score) : null,
        feedback: form.value.feedback,
        name: form.value.name,
        organization: form.value.organization || 'Pribadi/Umum',
        phone: form.value.phone,
      }
    })

    if (res?.status === 'success') {
      submitted.value = true
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  } catch (err: any) {
    errorMessage.value = err?.data?.message || err?.message || 'Gagal mengirim survei. Pastikan semua isian wajib telah lengkap.'
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchEventInfo()
})
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-800 font-sans py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-2xl mx-auto space-y-4">

      <!-- Loading State -->
      <div v-if="loading" class="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500 shadow-sm">
        <div class="w-8 h-8 border-3 border-[#E30613] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p class="text-xs">Menyiapkan formulir survei event...</p>
      </div>

      <!-- Not Found State -->
      <div v-else-if="notFound" class="bg-white rounded-2xl p-8 border border-slate-200 text-center shadow-sm space-y-3">
        <div class="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle class="w-6 h-6" />
        </div>
        <h2 class="text-base font-bold text-slate-900">Tautan Survei Tidak Ditemukan</h2>
        <p class="text-xs text-slate-500 max-w-sm mx-auto">
          Tautan survei ini tidak valid atau event tidak ditemukan. Silakan hubungi panitia registrasi event Marketing Kencana.
        </p>
      </div>

      <!-- Success State -->
      <div v-else-if="submitted" class="bg-white rounded-2xl p-8 sm:p-10 border border-slate-200 text-center shadow-sm space-y-4">
        <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 class="w-8 h-8" />
        </div>
        <h2 class="text-xl font-bold text-slate-900">Terima Kasih Banyak!</h2>
        <p class="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
          Tanggapan Anda untuk event <strong class="text-slate-900">{{ eventData?.name }}</strong> (Kode: {{ eventData?.code }}) telah berhasil kami catat. Masukan Anda sangat berharga bagi evaluasi dan peningkatan layanan Kencana.
        </p>
        <div class="pt-6 border-t border-slate-100 text-[11px] text-slate-400">
          PT Kencana Maju Bersama · Ahlinya Rangka Atap &amp; Baja Ringan
        </div>
      </div>

      <!-- Survey Form -->
      <form v-else @submit.prevent="submitSurvey" class="space-y-4">

        <!-- Header Card -->
        <div class="bg-white rounded-2xl border-t-8 border-t-[#E30613] border border-slate-200 shadow-sm p-6 sm:p-7 space-y-3">
          <div class="flex items-center justify-between">
            <span class="inline-flex items-center px-2.5 py-1 bg-red-50 text-[#E30613] rounded-full text-[11px] font-bold tracking-wide uppercase">
              PT Kencana Maju Bersama
            </span>
            <span class="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              {{ eventData?.code }}
            </span>
          </div>

          <h1 class="text-2xl font-black text-slate-900 tracking-tight">
            Survei Peserta Event
          </h1>

          <p class="text-xs text-slate-600 leading-relaxed">
            Gunakan Kode Event yang diberikan panitia. Email akun direkam untuk mencegah respons ganda. Nama, instansi, dan kontak disimpan pada workbook respons; dashboard menerima analitik tanpa identitas.
          </p>

          <!-- Event metadata pill -->
          <div class="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span class="font-semibold text-slate-800">{{ eventData?.name }}</span>
            <span class="flex items-center"><Calendar class="w-3.5 h-3.5 mr-1 text-slate-400" /> {{ eventData?.event_date_formatted }}</span>
            <span class="flex items-center"><MapPin class="w-3.5 h-3.5 mr-1 text-slate-400" /> {{ eventData?.location }}</span>
          </div>

          <div class="text-[11px] text-rose-600 font-medium pt-1">
            * Menunjukkan pertanyaan yang wajib diisi
          </div>
        </div>

        <!-- Error Alert -->
        <div v-if="errorMessage" class="p-4 bg-rose-50 text-rose-700 rounded-2xl border border-rose-200 text-xs font-medium flex items-start space-x-2">
          <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Q1: Email -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <label class="block font-bold text-slate-900 text-xs">
            Email <span class="text-rose-500">*</span>
          </label>
          <p class="text-[11px] text-slate-500">
            Email dicatat untuk verifikasi respons yang valid dan mencegah pengisian ganda.
          </p>
          <input
            v-model="form.email"
            type="email"
            required
            placeholder="nama@email.com"
            class="w-full sm:max-w-md px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none text-xs"
          />
        </div>

        <!-- Q2: Unaided Brand Recall -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Tuliskan satu nama merek yang paling Anda ingat dari event ini. <span class="text-rose-500">*</span>
          </label>
          <p class="text-[11px] text-slate-500">
            Tulis tanpa melihat materi event. Jika tidak ingat, tulis <em>Tidak ingat</em>.
          </p>
          <input
            v-model="form.unaided_brand_recall"
            type="text"
            required
            placeholder="Jawaban Anda"
            class="w-full sm:max-w-md px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none text-xs"
          />
        </div>

        <!-- Q3: Kode Event -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Kode Event <span class="text-rose-500">*</span>
          </label>
          <p class="text-[11px] text-slate-500">
            Terisi otomatis dari QR. Mohon jangan diubah.
          </p>
          <div class="inline-flex items-center px-4 py-2 bg-slate-100 border border-slate-200 rounded-xl font-mono font-bold text-slate-800 text-xs">
            <ShieldCheck class="w-4 h-4 mr-1.5 text-emerald-600" />
            <span>{{ eventData?.code }}</span>
          </div>
        </div>

        <!-- Q4: Hubungan dengan Kencana -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Apa hubungan Anda dengan Kencana? <span class="text-rose-500">*</span>
          </label>
          <div class="space-y-2.5 pt-1">
            <label
              v-for="opt in [
                'Customer/partner saat ini',
                'Calon customer',
                'Belum memiliki hubungan'
              ]"
              :key="opt"
              class="flex items-center space-x-3 p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 cursor-pointer transition text-xs"
              :class="form.relationship_status === opt ? 'bg-red-50/60 border-red-200 text-slate-900 font-semibold' : 'text-slate-700'"
            >
              <input
                type="radio"
                name="relationship_status"
                :value="opt"
                v-model="form.relationship_status"
                required
                class="w-4 h-4 text-[#E30613] focus:ring-[#E30613]"
              />
              <span>{{ opt }}</span>
            </label>
          </div>
        </div>

        <!-- Q5: Kategori Pekerjaan / Instansi -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Kategori pekerjaan atau instansi Anda? <span class="text-rose-500">*</span>
          </label>
          <div class="space-y-2.5 pt-1">
            <label
              v-for="cat in [
                'Distributor/toko',
                'Kontraktor/aplikator',
                'Konsultan/arsitek',
                'Developer/pemilik proyek',
                'Asosiasi/partner strategis',
                'Umum/lainnya'
              ]"
              :key="cat"
              class="flex items-center space-x-3 p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 cursor-pointer transition text-xs"
              :class="form.occupation_category === cat ? 'bg-red-50/60 border-red-200 text-slate-900 font-semibold' : 'text-slate-700'"
            >
              <input
                type="radio"
                name="occupation_category"
                :value="cat"
                v-model="form.occupation_category"
                required
                class="w-4 h-4 text-[#E30613] focus:ring-[#E30613]"
              />
              <span>{{ cat }}</span>
            </label>
          </div>
        </div>

        <!-- Q6: Pemahaman SEBELUM Event -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Sebelum event ini, seberapa mengenal Anda terhadap Kencana? <span class="text-rose-500">*</span>
          </label>

          <div class="flex items-center justify-between gap-1 sm:gap-2 pt-2">
            <span class="text-[11px] text-slate-500 w-24 text-left">Belum mengenal</span>
            <div class="flex items-center justify-center gap-2 sm:gap-4 flex-1">
              <label v-for="num in [1, 2, 3, 4, 5]" :key="'before-' + num" class="text-center cursor-pointer">
                <div class="text-[11px] font-bold text-slate-500 mb-1">{{ num }}</div>
                <input
                  type="radio"
                  name="awareness_before"
                  :value="num"
                  v-model.number="form.awareness_before"
                  required
                  class="w-4 h-4 text-[#E30613] focus:ring-[#E30613]"
                />
              </label>
            </div>
            <span class="text-[11px] text-slate-500 w-24 text-right">Sangat mengenal</span>
          </div>
        </div>

        <!-- Q7: Pemahaman SESUDAH Event -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Setelah event ini, seberapa mengenal Anda terhadap Kencana dan produknya? <span class="text-rose-500">*</span>
          </label>

          <div class="flex items-center justify-between gap-1 sm:gap-2 pt-2">
            <span class="text-[11px] text-slate-500 w-24 text-left">Belum mengenal</span>
            <div class="flex items-center justify-center gap-2 sm:gap-4 flex-1">
              <label v-for="num in [1, 2, 3, 4, 5]" :key="'after-' + num" class="text-center cursor-pointer">
                <div class="text-[11px] font-bold text-slate-500 mb-1">{{ num }}</div>
                <input
                  type="radio"
                  name="awareness_after"
                  :value="num"
                  v-model.number="form.awareness_after"
                  required
                  class="w-4 h-4 text-[#E30613] focus:ring-[#E30613]"
                />
              </label>
            </div>
            <span class="text-[11px] text-slate-500 w-24 text-right">Sangat mengenal</span>
          </div>
        </div>

        <!-- Q8: Produk Paling Menarik -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Tuliskan satu produk yang paling menarik dari event ini menurut anda?
          </label>
          <input
            v-model="form.most_interesting_product"
            type="text"
            placeholder="Jawaban Anda"
            class="w-full sm:max-w-md px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none text-xs"
          />
        </div>

        <!-- Q9: Hubungan Kemitraan Kencana -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Event ini membantu menjaga atau meningkatkan hubungan saya dengan Kencana.
          </label>

          <div class="flex items-center justify-between gap-1 sm:gap-2 pt-2">
            <span class="text-[11px] text-slate-500 w-24 text-left">Sangat tidak setuju</span>
            <div class="flex items-center justify-center gap-2 sm:gap-4 flex-1">
              <label v-for="num in [1, 2, 3, 4, 5]" :key="'rel-' + num" class="text-center cursor-pointer">
                <div class="text-[11px] font-bold text-slate-500 mb-1">{{ num }}</div>
                <input
                  type="radio"
                  name="relationship_score"
                  :value="num"
                  v-model.number="form.relationship_score"
                  class="w-4 h-4 text-[#E30613] focus:ring-[#E30613]"
                />
              </label>
            </div>
            <span class="text-[11px] text-slate-500 w-24 text-right">Sangat setuju</span>
          </div>
        </div>

        <!-- Q10: Hal Baik / Perlu Diperbaiki -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Apa satu hal yang sudah baik atau perlu kami perbaiki? <span class="text-rose-500">*</span>
          </label>
          <textarea
            v-model="form.feedback"
            required
            rows="3"
            placeholder="Jawaban Anda..."
            class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none text-xs"
          ></textarea>
        </div>

        <!-- Q11: Nama -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <label class="block font-bold text-slate-900 text-xs">
            Nama <span class="text-rose-500">*</span>
          </label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="Jawaban Anda"
            class="w-full sm:max-w-md px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none text-xs"
          />
        </div>

        <!-- Q12: Instansi / Perusahaan / Komunitas -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <label class="block font-bold text-slate-900 text-xs leading-snug">
            Nama Instansi/Perusahaan/Komunitas <span class="text-rose-500">*</span>
          </label>
          <p class="text-[11px] text-slate-500">
            Jika tidak mewakili organisasi, isi <em>Pribadi/Umum</em>.
          </p>
          <input
            v-model="form.organization"
            type="text"
            required
            placeholder="Pribadi/Umum"
            class="w-full sm:max-w-md px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none text-xs"
          />
        </div>

        <!-- Q13: Nomor WhatsApp -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <label class="block font-bold text-slate-900 text-xs">
            Nomor Telepon/WhatsApp <span class="text-rose-500">*</span>
          </label>
          <input
            v-model="form.phone"
            type="tel"
            required
            placeholder="0812xxxxxxx"
            class="w-full sm:max-w-md px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none text-xs"
          />
        </div>

        <!-- Submit Button -->
        <div class="pt-2">
          <button
            type="submit"
            :disabled="submitting"
            class="w-full sm:w-auto inline-flex items-center justify-center space-x-2 py-3 px-8 bg-[#E30613] hover:bg-red-700 text-white rounded-xl text-xs font-bold tracking-wide uppercase shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            <Send class="w-4 h-4" />
            <span>{{ submitting ? 'Mengirim Jawaban...' : 'Kirim' }}</span>
          </button>
        </div>

      </form>
    </div>
  </div>
</template>
