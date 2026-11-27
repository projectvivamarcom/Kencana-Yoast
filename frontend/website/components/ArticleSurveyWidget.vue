<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'

const props = defineProps<{
  slug: string
  articleTitle?: string
}>()

const Q1_QUESTION = 'Apa tujuan utama Anda membaca artikel KENCANA?'
const Q1_OPTIONS = [
  'Menambah wawasan dan pengetahuan',
  'Mencari solusi untuk kebutuhan konstruksi',
  'Membandingkan material bangunan',
  'Mencari inspirasi desain dan arsitektur',
  'Mencari informasi produk KENCANA'
] as const

const Q2_QUESTION = 'Seberapa relevan informasi dalam artikel ini dengan kebutuhan Anda?'
const Q2_OPTIONS = [
  'Sangat relevan',
  'Cukup relevan',
  'Kurang relevan',
  'Tidak relevan'
] as const

const Q3_QUESTION = 'Informasi apa yang ingin Anda temukan lebih banyak di website KENCANA?'
const Q3_OPTIONS = [
  'Informasi teknis dan spesifikasi material',
  'Tips konstruksi dan renovasi',
  'Inspirasi arsitektur dan desain bangunan',
  'Perbandingan material bangunan',
  'Studi kasus dan proyek konstruksi',
  'Informasi produk dan aplikasinya'
] as const

const Q4_QUESTION = 'Apa saran atau topik yang ingin Anda lihat dalam artikel KENCANA berikutnya?'

const readingPurpose = ref<string>('')
const articleRelevance = ref<string>('')
const selectedOption = ref<string>('')
const suggestion = ref<string>('')

const isSubmitting = ref(false)
const isSubmitted = ref(false)
const errorMessage = ref<string>('')

const canSubmit = computed(() =>
  Boolean(readingPurpose.value && articleRelevance.value && selectedOption.value && !isSubmitting.value)
)

const config = useRuntimeConfig()
const apiBase = config.public?.apiBase || ''

function getDeviceId(): string {
  if (typeof window === 'undefined') return ''
  try {
    let deviceId = localStorage.getItem('kencana_did') || ''
    if (!deviceId || deviceId.length < 16) {
      deviceId = 'kcn_' + Math.random().toString(36).substring(2, 12) + '_' + Date.now().toString(36)
      localStorage.setItem('kencana_did', deviceId)
    }
    return deviceId
  } catch {
    return 'kcn_anon_' + Date.now().toString(36)
  }
}

function loadSavedState(slug: string) {
  readingPurpose.value = ''
  articleRelevance.value = ''
  selectedOption.value = ''
  suggestion.value = ''
  errorMessage.value = ''
  isSubmitted.value = false

  if (typeof window === 'undefined' || !slug) return
  try {
    const raw = localStorage.getItem(`kcn_survey_v2_${slug}`)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        parsed?.reading_purpose &&
        parsed?.article_relevance &&
        parsed?.selected_option
      ) {
        readingPurpose.value = parsed.reading_purpose
        articleRelevance.value = parsed.article_relevance
        selectedOption.value = parsed.selected_option
        suggestion.value = parsed.suggestion || ''
        isSubmitted.value = true
      }
    }
  } catch {
    // Ignore storage read errors
  }
}

onMounted(() => {
  loadSavedState(props.slug)
})

watch(() => props.slug, (newSlug) => {
  loadSavedState(newSlug)
})

async function handleSubmit() {
  if (!canSubmit.value || !props.slug) return

  isSubmitting.value = true
  errorMessage.value = ''

  try {
    const res = await $fetch<{ status: string; message?: string }>(
      `${apiBase}/api/v1/public/articles/${encodeURIComponent(props.slug)}/survey`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: {
          reading_purpose: readingPurpose.value,
          article_relevance: articleRelevance.value,
          selected_option: selectedOption.value,
          suggestion: suggestion.value.trim(),
          device_id: getDeviceId(),
          article_title: props.articleTitle || ''
        }
      }
    )

    if (res?.status === 'success') {
      isSubmitted.value = true
      try {
        localStorage.setItem(
          `kcn_survey_v2_${props.slug}`,
          JSON.stringify({
            reading_purpose: readingPurpose.value,
            article_relevance: articleRelevance.value,
            selected_option: selectedOption.value,
            suggestion: suggestion.value.trim()
          })
        )
      } catch {
        // Ignore storage write errors
      }
    } else {
      errorMessage.value = res?.message || 'Gagal mengirim survei. Silakan coba lagi.'
    }
  } catch (err: any) {
    errorMessage.value = err?.data?.message || 'Gagal mengirim survei. Silakan coba beberapa saat lagi.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 relative overflow-hidden">
    <!-- Subtle decorative geometric corner accents matching KENCANA survey card -->
    <div
      class="absolute top-0 right-0 w-24 h-24 bg-[#E3000F]/[0.03] -translate-y-8 translate-x-8 rotate-45 pointer-events-none"
      aria-hidden="true"
    ></div>
    <div
      class="absolute bottom-0 left-0 w-28 h-28 bg-[#E3000F]/[0.04] translate-y-12 -translate-x-10 rotate-45 pointer-events-none"
      aria-hidden="true"
    ></div>

    <!-- Header -->
    <div class="relative flex items-start gap-3 pb-4 border-b border-gray-100 mb-5">
      <div class="text-[#C8000A] shrink-0 mt-0.5">
        <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h.01M13 12h2M9 16h.01M13 16h2" />
        </svg>
      </div>
      <div class="min-w-0">
        <h3 class="text-base font-bold text-gray-900 leading-snug font-sans">
          Bantu Kami Menghadirkan Konten yang Lebih Relevan
        </h3>
        <p class="text-xs text-gray-500 leading-relaxed mt-1">
          Pendapat Anda membantu KENCANA menyajikan informasi seputar properti, konstruksi, arsitektur, dan material bangunan yang lebih bermanfaat.
        </p>
      </div>
    </div>

    <!-- Submitted Confirmation State -->
    <div v-if="isSubmitted" class="relative py-3 space-y-4">
      <div class="text-center space-y-2">
        <div class="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p class="text-sm font-bold text-gray-900">Terima kasih atas partisipasi Anda!</p>
        <p class="text-xs text-gray-500 leading-relaxed">
          Jawaban survei Anda telah tersimpan dan membantu kami menyajikan konten yang lebih baik.
        </p>
      </div>

      <div class="p-3.5 rounded-xl bg-red-50/70 border border-red-200/70 space-y-2 text-xs">
        <div>
          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#C8000A]">Tujuan Membaca</span>
          <span class="font-semibold text-gray-800">{{ readingPurpose }}</span>
        </div>
        <div>
          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#C8000A]">Relevansi Artikel</span>
          <span class="font-semibold text-gray-800">{{ articleRelevance }}</span>
        </div>
        <div>
          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#C8000A]">Topik yang Diinginkan</span>
          <span class="font-semibold text-gray-800">{{ selectedOption }}</span>
        </div>
        <div v-if="suggestion">
          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#C8000A]">Saran Anda</span>
          <span class="text-gray-700">{{ suggestion }}</span>
        </div>
      </div>
    </div>

    <!-- 4-Question Survey Form -->
    <form v-else @submit.prevent="handleSubmit" class="relative space-y-5">
      <!-- Question 1 -->
      <fieldset class="space-y-2">
        <legend class="flex items-start gap-2.5 text-xs font-bold text-gray-900 leading-snug mb-2">
          <span class="w-5 h-5 rounded-full bg-[#C8000A] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            1
          </span>
          <span>{{ Q1_QUESTION }}</span>
        </legend>

        <div class="space-y-1">
          <label
            v-for="opt in Q1_OPTIONS"
            :key="opt"
            class="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors select-none"
            :class="readingPurpose === opt
              ? 'bg-[#FCECEC] text-gray-900 font-medium'
              : 'text-gray-700 hover:bg-gray-50'"
          >
            <input
              v-model="readingPurpose"
              type="radio"
              name="q1_reading_purpose"
              :value="opt"
              class="sr-only"
            />
            <span
              class="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors"
              :class="readingPurpose === opt ? 'border-[#C8000A] bg-white' : 'border-gray-300 bg-white'"
            >
              <span v-if="readingPurpose === opt" class="w-2 h-2 rounded-full bg-[#C8000A]"></span>
            </span>
            <span class="leading-snug">{{ opt }}</span>
          </label>
        </div>
      </fieldset>

      <!-- Question 2 -->
      <fieldset class="space-y-2 pt-4 border-t border-gray-100">
        <legend class="flex items-start gap-2.5 text-xs font-bold text-gray-900 leading-snug mb-2">
          <span class="w-5 h-5 rounded-full bg-[#C8000A] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            2
          </span>
          <span>{{ Q2_QUESTION }}</span>
        </legend>

        <div class="space-y-1">
          <label
            v-for="opt in Q2_OPTIONS"
            :key="opt"
            class="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors select-none"
            :class="articleRelevance === opt
              ? 'bg-[#FCECEC] text-gray-900 font-medium'
              : 'text-gray-700 hover:bg-gray-50'"
          >
            <input
              v-model="articleRelevance"
              type="radio"
              name="q2_article_relevance"
              :value="opt"
              class="sr-only"
            />
            <span
              class="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors"
              :class="articleRelevance === opt ? 'border-[#C8000A] bg-white' : 'border-gray-300 bg-white'"
            >
              <span v-if="articleRelevance === opt" class="w-2 h-2 rounded-full bg-[#C8000A]"></span>
            </span>
            <span class="leading-snug">{{ opt }}</span>
          </label>
        </div>
      </fieldset>

      <!-- Question 3 (Exact wording + Pilihan tunggal) -->
      <div class="space-y-2 pt-4 border-t border-gray-100">
        <label for="kencana-survey-q3" class="flex items-start gap-2.5 text-xs font-bold text-gray-900 leading-snug">
          <span class="w-5 h-5 rounded-full bg-[#C8000A] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            3
          </span>
          <span class="flex-1">
            {{ Q3_QUESTION }}
            <span class="block text-[11px] font-normal text-gray-500 mt-0.5">Pilihan tunggal</span>
          </span>
        </label>

        <div class="relative">
          <select
            id="kencana-survey-q3"
            v-model="selectedOption"
            class="w-full appearance-none rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 pr-9 text-xs text-gray-700 focus:border-[#C8000A] focus:outline-none focus:ring-2 focus:ring-[#C8000A]/15 cursor-pointer"
            :class="!selectedOption ? 'text-gray-400' : 'text-gray-900 font-medium'"
          >
            <option value="" disabled>Pilih topik informasi</option>
            <option v-for="opt in Q3_OPTIONS" :key="opt" :value="opt" class="text-gray-800">
              {{ opt }}
            </option>
          </select>
          <svg
            class="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      <!-- Question 4 -->
      <div class="space-y-2 pt-4 border-t border-gray-100">
        <label for="kencana-survey-q4" class="flex items-start gap-2.5 text-xs font-bold text-gray-900 leading-snug">
          <span class="w-5 h-5 rounded-full bg-[#C8000A] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            4
          </span>
          <span>{{ Q4_QUESTION }}</span>
        </label>

        <div>
          <textarea
            id="kencana-survey-q4"
            v-model="suggestion"
            rows="3"
            maxlength="500"
            placeholder="Tuliskan pendapat atau saran Anda di sini..."
            class="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:border-[#C8000A] focus:outline-none focus:ring-2 focus:ring-[#C8000A]/15 resize-none"
          ></textarea>
          <div class="text-right text-[11px] text-gray-400 mt-1">
            {{ suggestion.length }}/500
          </div>
        </div>
      </div>

      <p v-if="errorMessage" class="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
        {{ errorMessage }}
      </p>

      <!-- Submit Button -->
      <div class="pt-1 flex justify-center">
        <button
          type="submit"
          :disabled="!canSubmit"
          class="w-full sm:w-auto min-w-[190px] py-2.5 px-7 rounded-full bg-[#C8000A] hover:bg-[#a80008] text-white font-bold text-xs tracking-wide shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg v-if="!isSubmitting" class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
          <span>{{ isSubmitting ? 'Mengirim...' : 'Kirim Survei' }}</span>
        </button>
      </div>
    </form>
  </div>
</template>
