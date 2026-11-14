<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { CheckCircle2, AlertCircle, Building2, Calendar, MapPin, Sparkles, Send } from 'lucide-vue-next'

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
  name: '',
  organization: 'Pribadi/Umum',
  phone: '',
  unaided_brand_recall: '',
  audience_relevance: true,
  is_customer_or_partner: false,
  relationship_score: 5,
  awareness_before: 3,
  awareness_after: 5,
})

useHead({
  title: 'Survei Evaluasi Peserta Event ‹ PT Kencana Maju Bersama',
  meta: [
    { name: 'description', content: 'Formulir kuesioner evaluasi dan kepuasan peserta event PT Kencana Maju Bersama.' },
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
  submitting.value = true
  errorMessage.value = ''

  try {
    const res = await $fetch<any>(`/api/v1/public/events/survei/${token}`, {
      method: 'POST',
      body: {
        email: form.value.email,
        name: form.value.name,
        organization: form.value.organization,
        phone: form.value.phone,
        unaided_brand_recall: form.value.unaided_brand_recall,
        audience_relevance: Boolean(form.value.audience_relevance),
        is_customer_or_partner: Boolean(form.value.is_customer_or_partner),
        relationship_score: Number(form.value.relationship_score),
        awareness_before: Number(form.value.awareness_before),
        awareness_after: Number(form.value.awareness_after),
      }
    })

    if (res?.status === 'success') {
      submitted.value = true
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  } catch (err: any) {
    errorMessage.value = err?.data?.message || err?.message || 'Gagal mengirim survei. Pastikan email Anda valid dan coba lagi.'
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchEventInfo()
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-800 font-sans py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-xl mx-auto">
      <!-- Brand Header -->
      <div class="text-center mb-6">
        <div class="inline-flex items-center space-x-2 px-3 py-1 bg-red-100 text-[#E30613] rounded-full text-xs font-bold tracking-wide uppercase mb-2">
          PT Kencana Maju Bersama
        </div>
        <h1 class="text-2xl font-black text-slate-900 tracking-tight">
          Kuesioner Evaluasi Event
        </h1>
        <p class="text-xs text-slate-500 mt-1 max-w-md mx-auto">
          Terima kasih telah hadir! Mohon luangkan waktu 1–2 menit untuk mengisi survei singkat di bawah ini.
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-400 shadow-sm">
        <div class="w-8 h-8 border-3 border-[#E30613] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p class="text-xs">Menyiapkan formulir event...</p>
      </div>

      <!-- Not Found State -->
      <div v-else-if="notFound" class="bg-white rounded-2xl p-8 border border-slate-200 text-center shadow-sm space-y-3">
        <div class="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle class="w-6 h-6" />
        </div>
        <h2 class="text-base font-bold text-slate-900">Tautan Survei Tidak Ditemukan</h2>
        <p class="text-xs text-slate-500 max-w-sm mx-auto">
          Tautan survei ini tidak valid atau telah kedaluwarsa. Silakan tanyakan kepada panitia event Marketing Kencana.
        </p>
      </div>

      <!-- Success State -->
      <div v-else-if="submitted" class="bg-white rounded-2xl p-8 border border-slate-200 text-center shadow-sm space-y-4">
        <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 class="w-8 h-8" />
        </div>
        <h2 class="text-xl font-bold text-slate-900">Terima Kasih Banyak!</h2>
        <p class="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
          Tanggapan Anda untuk event <strong class="text-slate-900">{{ eventData?.name }}</strong> telah berhasil kami catat. Masukan Anda sangat berharga bagi peningkatan layanan dan inovasi Kencana ke depan.
        </p>
        <div class="pt-4 border-t border-slate-100 text-[11px] text-slate-400">
          PT Kencana Maju Bersama · Ahlinya Baja Ringan
        </div>
      </div>

      <!-- Form Content -->
      <div v-else class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <!-- Event Summary Badge -->
        <div class="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-5">
          <div class="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-wider text-red-400 mb-1">
            <Sparkles class="w-3.5 h-3.5" />
            <span>{{ eventData?.type_label }}</span>
          </div>
          <h2 class="text-base font-bold text-white">{{ eventData?.name }}</h2>
          <div class="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-2">
            <span class="flex items-center"><Calendar class="w-3.5 h-3.5 mr-1 text-slate-400" /> {{ eventData?.event_date_formatted }}</span>
            <span class="flex items-center"><MapPin class="w-3.5 h-3.5 mr-1 text-slate-400" /> {{ eventData?.location }}</span>
          </div>
        </div>

        <form @submit.prevent="submitSurvey" class="p-6 space-y-6 text-xs">
          <!-- Error Alert -->
          <div v-if="errorMessage" class="p-3 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 text-xs font-medium">
            {{ errorMessage }}
          </div>

          <!-- Section 1: Profil Peserta -->
          <div class="space-y-3">
            <h3 class="font-bold text-slate-900 text-sm pb-1.5 border-b border-slate-100">
              1. Identitas Responden
            </h3>

            <div>
              <label class="block font-semibold text-slate-700 mb-1">
                Alamat Email <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="form.email"
                type="email"
                required
                placeholder="nama@email.com"
                class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none"
              />
              <span class="text-[10px] text-slate-400 mt-0.5 block">
                Digunakan untuk verifikasi validitas kuota survei peserta.
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  v-model="form.name"
                  type="text"
                  placeholder="Nama Anda"
                  class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none"
                />
              </div>

              <div>
                <label class="block font-semibold text-slate-700 mb-1">
                  Nomor HP / WhatsApp
                </label>
                <input
                  v-model="form.phone"
                  type="tel"
                  placeholder="0812xxxxxxx"
                  class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none"
                />
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 mb-1">
                Instansi / Nama Toko / Usaha <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="form.organization"
                type="text"
                required
                placeholder="Contoh: Toko Besi Jaya / PT Cahaya Abadi / Pribadi"
                class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none"
              />
            </div>
          </div>

          <!-- Section 2: Pertanyaan Recall Merek (Unaided / Tanpa Bantuan) -->
          <div class="space-y-3 pt-2">
            <h3 class="font-bold text-slate-900 text-sm pb-1.5 border-b border-slate-100">
              2. Mengingat Merek (Brand Recall)
            </h3>

            <div>
              <label class="block font-semibold text-slate-700 mb-1 leading-snug">
                Saat mendengar tentang produk rangka atap / baja ringan / genteng metal di Indonesia, merek apa yang paling pertama kali terlintas di ingatan Anda?
              </label>
              <input
                v-model="form.unaided_brand_recall"
                type="text"
                placeholder="Tuliskan nama merek yang pertama Anda ingat..."
                class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#E30613]/20 focus:border-[#E30613] outline-none text-xs"
              />
              <span class="text-[10px] text-slate-400 mt-1 block">
                Mohon sebutkan nama merek secara spontan sesuai ingatan Anda.
              </span>
            </div>
          </div>

          <!-- Section 3: Relevansi & Kemitraan -->
          <div class="space-y-4 pt-2">
            <h3 class="font-bold text-slate-900 text-sm pb-1.5 border-b border-slate-100">
              3. Profil Kemitraan & Relevansi
            </h3>

            <div>
              <label class="block font-semibold text-slate-700 mb-2 leading-snug">
                Apakah bidang pekerjaan atau usaha Anda berkaitan dengan konstruksi, toko bangunan, aplikator/tukang baja ringan, arsitek/konsultan, atau proyek bangunan?
              </label>
              <div class="flex items-center space-x-4">
                <label class="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" :value="true" v-model="form.audience_relevance" class="text-[#E30613] focus:ring-[#E30613]" />
                  <span>Ya, berkaitan langsung</span>
                </label>
                <label class="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" :value="false" v-model="form.audience_relevance" class="text-[#E30613] focus:ring-[#E30613]" />
                  <span>Tidak / Umum</span>
                </label>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 mb-2 leading-snug">
                Apakah Anda saat ini sudah menjadi pelanggan, mitra toko, atau pengguna produk Kencana?
              </label>
              <div class="flex items-center space-x-4">
                <label class="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" :value="true" v-model="form.is_customer_or_partner" class="text-[#E30613] focus:ring-[#E30613]" />
                  <span>Ya, sudah menjadi pelanggan / mitra</span>
                </label>
                <label class="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" :value="false" v-model="form.is_customer_or_partner" class="text-[#E30613] focus:ring-[#E30613]" />
                  <span>Belum / Baru mengenal</span>
                </label>
              </div>
            </div>
          </div>

          <!-- Section 4: Evaluasi & Uplift Persepsi -->
          <div class="space-y-4 pt-2">
            <h3 class="font-bold text-slate-900 text-sm pb-1.5 border-b border-slate-100">
              4. Penilaian Kualitas & Kepuasan
            </h3>

            <div>
              <label class="block font-semibold text-slate-700 mb-1 leading-snug">
                Bagaimana penilaian Anda terhadap kualitas kerjasama dan layanan produk Kencana? (Skala 1 s/d 5):
              </label>
              <div class="flex items-center justify-between gap-1 p-2 bg-slate-50 rounded-xl">
                <label v-for="num in [1, 2, 3, 4, 5]" :key="num" class="flex-1 text-center cursor-pointer">
                  <input
                    type="radio"
                    :value="num"
                    v-model.number="form.relationship_score"
                    class="sr-only peer"
                  />
                  <div class="py-2 rounded-lg peer-checked:bg-[#E30613] peer-checked:text-white font-bold text-xs hover:bg-slate-200 transition">
                    ★ {{ num }}
                  </div>
                </label>
              </div>
              <div class="flex justify-between text-[10px] text-slate-400 px-1 mt-1">
                <span>1: Sangat Kurang</span>
                <span>5: Sangat Memuaskan</span>
              </div>
            </div>

            <!-- Uplift Pertanyaan Sebelum vs Sesudah -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div>
                <label class="block font-semibold text-slate-700 mb-1 text-[11px]">
                  Tingkat pemahaman produk Kencana <strong>SEBELUM</strong> acara:
                </label>
                <select
                  v-model.number="form.awareness_before"
                  class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option :value="1">1 - Kurang Tahu</option>
                  <option :value="2">2 - Cukup Tahu</option>
                  <option :value="3">3 - Mengetahui Sedang</option>
                  <option :value="4">4 - Mengerti Baik</option>
                  <option :value="5">5 - Sangat Paham</option>
                </select>
              </div>

              <div>
                <label class="block font-semibold text-slate-700 mb-1 text-[11px]">
                  Tingkat pemahaman produk Kencana <strong>SESUDAH</strong> acara:
                </label>
                <select
                  v-model.number="form.awareness_after"
                  class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-[#E30613]"
                >
                  <option :value="1">1 - Kurang Tahu</option>
                  <option :value="2">2 - Cukup Tahu</option>
                  <option :value="3">3 - Mengetahui Sedang</option>
                  <option :value="4">4 - Mengerti Baik</option>
                  <option :value="5">5 - Sangat Paham</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="pt-4 border-t border-slate-100">
            <button
              type="submit"
              :disabled="submitting"
              class="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-[#E30613] hover:bg-red-700 text-white rounded-xl text-xs font-bold tracking-wide uppercase shadow-md transition disabled:opacity-50"
            >
              <Send class="w-4 h-4" />
              <span>{{ submitting ? 'Mengirim Jawaban...' : 'Kirim Jawaban Survei' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
