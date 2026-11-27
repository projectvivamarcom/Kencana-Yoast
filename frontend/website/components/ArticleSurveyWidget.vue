<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

const props = defineProps<{
  slug: string
  articleTitle?: string
}>()

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

interface BilingualOption {
  value: string
  id: string
  en: string
}

const Q1_OPTIONS: BilingualOption[] = [
  {
    value: 'Menambah wawasan dan pengetahuan',
    id: 'Menambah wawasan dan pengetahuan',
    en: 'Expanding insights and knowledge'
  },
  {
    value: 'Mencari solusi untuk kebutuhan konstruksi',
    id: 'Mencari solusi untuk kebutuhan konstruksi',
    en: 'Finding solutions for construction needs'
  },
  {
    value: 'Membandingkan material bangunan',
    id: 'Membandingkan material bangunan',
    en: 'Comparing building materials'
  },
  {
    value: 'Mencari inspirasi desain dan arsitektur',
    id: 'Mencari inspirasi desain dan arsitektur',
    en: 'Looking for design and architectural inspiration'
  },
  {
    value: 'Mencari informasi produk KENCANA',
    id: 'Mencari informasi produk KENCANA',
    en: 'Looking for KENCANA product information'
  }
]

const Q2_OPTIONS: BilingualOption[] = [
  {
    value: 'Sangat relevan',
    id: 'Sangat relevan',
    en: 'Very relevant'
  },
  {
    value: 'Cukup relevan',
    id: 'Cukup relevan',
    en: 'Quite relevant'
  },
  {
    value: 'Kurang relevan',
    id: 'Kurang relevan',
    en: 'Less relevant'
  },
  {
    value: 'Tidak relevan',
    id: 'Tidak relevan',
    en: 'Not relevant'
  }
]

const Q3_OPTIONS: BilingualOption[] = [
  {
    value: 'Informasi teknis dan spesifikasi material',
    id: 'Informasi teknis dan spesifikasi material',
    en: 'Technical information and material specifications'
  },
  {
    value: 'Tips konstruksi dan renovasi',
    id: 'Tips konstruksi dan renovasi',
    en: 'Construction and renovation tips'
  },
  {
    value: 'Inspirasi arsitektur dan desain bangunan',
    id: 'Inspirasi arsitektur dan desain bangunan',
    en: 'Architecture and building design inspiration'
  },
  {
    value: 'Perbandingan material bangunan',
    id: 'Perbandingan material bangunan',
    en: 'Building material comparisons'
  },
  {
    value: 'Studi kasus dan proyek konstruksi',
    id: 'Studi kasus dan proyek konstruksi',
    en: 'Case studies and construction projects'
  },
  {
    value: 'Informasi produk dan aplikasinya',
    id: 'Informasi produk dan aplikasinya',
    en: 'Product information and applications'
  }
]

const copy = computed(() => {
  if (isEn.value) {
    return {
      title: 'Together Delivering Quality Information',
      subtitle: 'Your feedback inspires us to deliver more useful information.',
      q1: 'What is your main purpose for reading KENCANA articles?',
      q2: 'How relevant is the information in this article to your needs?',
      q3: 'What information would you like to find more of on the KENCANA website?',
      q3Type: 'Single choice',
      q3Placeholder: 'Select an information topic',
      q4: 'What suggestions or topics would you like to see in upcoming KENCANA articles?',
      q4Placeholder: 'Write your thoughts or suggestions here...',
      submit: 'Submit Survey',
      submitting: 'Submitting...',
      thanksTitle: 'Thank you for your participation!',
      thanksDesc: 'Your survey responses have been saved and help us deliver better content.',
      labelPurpose: 'Reading Purpose',
      labelRelevance: 'Article Relevance',
      labelTopic: 'Desired Topic',
      labelSuggestion: 'Your Suggestion',
      errorDefault: 'Failed to submit survey. Please try again in a moment.'
    }
  }

  return {
    title: 'Bersama Menghadirkan Informasi Berkualitas',
    subtitle: 'Masukan Anda menjadi inspirasi untuk menghadirkan informasi yang lebih bermanfaat.',
    q1: 'Apa tujuan utama Anda membaca artikel KENCANA?',
    q2: 'Seberapa relevan informasi dalam artikel ini dengan kebutuhan Anda?',
    q3: 'Informasi apa yang ingin Anda temukan lebih banyak di website KENCANA?',
    q3Type: 'Pilihan tunggal',
    q3Placeholder: 'Pilih topik informasi',
    q4: 'Apa saran atau topik yang ingin Anda lihat dalam artikel KENCANA berikutnya?',
    q4Placeholder: 'Tuliskan pendapat atau saran Anda di sini...',
    submit: 'Kirim Survei',
    submitting: 'Mengirim...',
    thanksTitle: 'Terima kasih atas partisipasi Anda!',
    thanksDesc: 'Jawaban survei Anda telah tersimpan dan membantu kami menyajikan konten yang lebih baik.',
    labelPurpose: 'Tujuan Membaca',
    labelRelevance: 'Relevansi Artikel',
    labelTopic: 'Topik yang Diinginkan',
    labelSuggestion: 'Saran Anda',
    errorDefault: 'Gagal mengirim survei. Silakan coba beberapa saat lagi.'
  }
})

const optionLabel = (options: BilingualOption[], value: string) => {
  const found = options.find((o) => o.value === value)
  if (!found) return value
  return isEn.value ? found.en : found.id
}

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
      errorMessage.value = res?.message || copy.value.errorDefault
    }
  } catch (err: any) {
    errorMessage.value = err?.data?.message || copy.value.errorDefault
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 relative overflow-hidden">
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
    <div class="relative flex items-start gap-3 pb-3 border-b border-gray-100 mb-3.5">
      <div class="text-[#C8000A] shrink-0 mt-0.5">
        <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h.01M13 12h2M9 16h.01M13 16h2" />
        </svg>
      </div>
      <div class="min-w-0">
        <h3 class="text-sm sm:text-base font-bold text-gray-900 leading-snug font-sans">
          {{ copy.title }}
        </h3>
        <p class="text-xs text-gray-500 leading-snug mt-0.5">
          {{ copy.subtitle }}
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
        <p class="text-sm font-bold text-gray-900">{{ copy.thanksTitle }}</p>
        <p class="text-xs text-gray-500 leading-relaxed">
          {{ copy.thanksDesc }}
        </p>
      </div>

      <div class="p-3.5 rounded-xl bg-red-50/70 border border-red-200/70 space-y-2 text-xs">
        <div>
          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#C8000A]">{{ copy.labelPurpose }}</span>
          <span class="font-semibold text-gray-800">{{ optionLabel(Q1_OPTIONS, readingPurpose) }}</span>
        </div>
        <div>
          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#C8000A]">{{ copy.labelRelevance }}</span>
          <span class="font-semibold text-gray-800">{{ optionLabel(Q2_OPTIONS, articleRelevance) }}</span>
        </div>
        <div>
          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#C8000A]">{{ copy.labelTopic }}</span>
          <span class="font-semibold text-gray-800">{{ optionLabel(Q3_OPTIONS, selectedOption) }}</span>
        </div>
        <div v-if="suggestion">
          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#C8000A]">{{ copy.labelSuggestion }}</span>
          <span class="text-gray-700">{{ suggestion }}</span>
        </div>
      </div>
    </div>

    <!-- 4-Question Survey Form -->
    <form v-else @submit.prevent="handleSubmit" class="relative space-y-3">
      <!-- Question 1 -->
      <div role="radiogroup" aria-labelledby="kencana-survey-q1-label">
        <div id="kencana-survey-q1-label" class="flex items-start gap-2 text-xs font-bold text-gray-900 leading-snug mb-1.5">
          <span class="w-5 h-5 rounded-full bg-[#C8000A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
            1
          </span>
          <span class="pt-0.5">{{ copy.q1 }}</span>
        </div>

        <div class="space-y-0.5">
          <label
            v-for="opt in Q1_OPTIONS"
            :key="opt.value"
            class="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer transition-colors select-none"
            :class="readingPurpose === opt.value
              ? 'bg-[#FCECEC] text-gray-900 font-medium'
              : 'text-gray-700 hover:bg-gray-50'"
          >
            <input
              v-model="readingPurpose"
              type="radio"
              name="q1_reading_purpose"
              :value="opt.value"
              class="sr-only"
            />
            <span
              class="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors"
              :class="readingPurpose === opt.value ? 'border-[#C8000A] bg-white' : 'border-gray-300 bg-white'"
            >
              <span v-if="readingPurpose === opt.value" class="w-2 h-2 rounded-full bg-[#C8000A]"></span>
            </span>
            <span class="leading-snug">{{ isEn ? opt.en : opt.id }}</span>
          </label>
        </div>
      </div>

      <!-- Question 2 -->
      <div role="radiogroup" aria-labelledby="kencana-survey-q2-label" class="pt-3 border-t border-gray-100">
        <div id="kencana-survey-q2-label" class="flex items-start gap-2 text-xs font-bold text-gray-900 leading-snug mb-1.5">
          <span class="w-5 h-5 rounded-full bg-[#C8000A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
            2
          </span>
          <span class="pt-0.5">{{ copy.q2 }}</span>
        </div>

        <div class="space-y-0.5">
          <label
            v-for="opt in Q2_OPTIONS"
            :key="opt.value"
            class="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer transition-colors select-none"
            :class="articleRelevance === opt.value
              ? 'bg-[#FCECEC] text-gray-900 font-medium'
              : 'text-gray-700 hover:bg-gray-50'"
          >
            <input
              v-model="articleRelevance"
              type="radio"
              name="q2_article_relevance"
              :value="opt.value"
              class="sr-only"
            />
            <span
              class="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors"
              :class="articleRelevance === opt.value ? 'border-[#C8000A] bg-white' : 'border-gray-300 bg-white'"
            >
              <span v-if="articleRelevance === opt.value" class="w-2 h-2 rounded-full bg-[#C8000A]"></span>
            </span>
            <span class="leading-snug">{{ isEn ? opt.en : opt.id }}</span>
          </label>
        </div>
      </div>

      <!-- Question 3 -->
      <div class="space-y-1.5 pt-3 border-t border-gray-100">
        <label for="kencana-survey-q3" class="flex items-start gap-2 text-xs font-bold text-gray-900 leading-snug">
          <span class="w-5 h-5 rounded-full bg-[#C8000A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
            3
          </span>
          <span class="flex-1 pt-0.5">
            {{ copy.q3 }}
            <span class="block text-[11px] font-normal text-gray-500 mt-0.5">{{ copy.q3Type }}</span>
          </span>
        </label>

        <div class="relative">
          <select
            id="kencana-survey-q3"
            v-model="selectedOption"
            class="w-full appearance-none rounded-xl border border-gray-300 bg-white px-3 py-2 pr-8 text-xs text-gray-700 focus:border-[#C8000A] focus:outline-none focus:ring-2 focus:ring-[#C8000A]/15 cursor-pointer"
            :class="!selectedOption ? 'text-gray-400' : 'text-gray-900 font-medium'"
          >
            <option value="" disabled>{{ copy.q3Placeholder }}</option>
            <option v-for="opt in Q3_OPTIONS" :key="opt.value" :value="opt.value" class="text-gray-800">
              {{ isEn ? opt.en : opt.id }}
            </option>
          </select>
          <svg
            class="w-4 h-4 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
      <div class="space-y-1.5 pt-3 border-t border-gray-100">
        <label for="kencana-survey-q4" class="flex items-start gap-2 text-xs font-bold text-gray-900 leading-snug">
          <span class="w-5 h-5 rounded-full bg-[#C8000A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
            4
          </span>
          <span class="pt-0.5">{{ copy.q4 }}</span>
        </label>

        <div>
          <textarea
            id="kencana-survey-q4"
            v-model="suggestion"
            rows="2"
            maxlength="500"
            :placeholder="copy.q4Placeholder"
            class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-800 placeholder-gray-400 focus:border-[#C8000A] focus:outline-none focus:ring-2 focus:ring-[#C8000A]/15 resize-none"
          ></textarea>
          <div class="text-right text-[11px] text-gray-400 mt-0.5">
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
          <span>{{ isSubmitting ? copy.submitting : copy.submit }}</span>
        </button>
      </div>
    </form>
  </div>
</template>
