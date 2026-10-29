<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

// Default open index is 0 as seen in live site Screenshot 3
const openIndex = ref<number | null>(0)

// Dropdown / Show more state: display max 4 initially
const isExpanded = ref(false)

// Scroll Reveal
const faqTitleRef = ref<HTMLElement | null>(null)
const faqListRef = ref<HTMLElement | null>(null)
let revealObserver: IntersectionObserver | null = null

onMounted(() => {
  if (typeof window === 'undefined') return
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) return

  const observerOptions: IntersectionObserverInit = {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px',
  }

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target as HTMLElement
        const delay = parseInt(el.dataset.revealDelay || '0')
        setTimeout(() => el.classList.add('is-revealed'), delay)
        revealObserver?.unobserve(el)
      }
    })
  }, observerOptions)

  // Section title fade-up
  if (faqTitleRef.value) {
    const el = faqTitleRef.value
    el.dataset.reveal = 'fade-up'
    el.dataset.revealDelay = '0'
    el.classList.add('js-reveal-ready')
    revealObserver.observe(el)
  }

  // FAQ accordion items stagger - 60ms per item (initial items)
  if (faqListRef.value) {
    const items = faqListRef.value.querySelectorAll('.faq-reveal-item') as NodeListOf<HTMLElement>
    items.forEach((item, idx) => {
      item.dataset.reveal = 'fade-up'
      item.dataset.revealDelay = String(idx * 60)
      item.classList.add('js-reveal-ready')
      revealObserver?.observe(item)
    })
  }
})

onUnmounted(() => {
  revealObserver?.disconnect()
})

const toggle = (idx: number) => {
  openIndex.value = openIndex.value === idx ? null : idx
}

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
  if (!isExpanded.value && typeof window !== 'undefined') {
    const el = faqListRef.value
    if (el) {
      const rect = el.getBoundingClientRect()
      if (rect.top < 0) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }
}

const faqs = computed(() => {
  const isEn = locale.value === 'en'
  return [
    {
      q: isEn
        ? 'Can I see physical samples of KENCANA lightweight steel products in person?'
        : 'Apakah saya bisa melihat contoh produk baja ringan KENCANA secara langsung?',
      a: isEn
        ? 'Certainly! You can inspect physical samples of KENCANA lightweight steel products directly at KENCANA Building Jl. Bubutan 127-135 Surabaya or by visiting the nearest KENCANA branch in your city.'
        : 'Tentu! Anda dapat melihat contoh produk baja ringan KENCANA secara langsung di Gedung KENCANA Jl. Bubutan 127-135 Surabaya atau dapat berkunjung ke cabang KENCANA di kota terdekat.'
    },
    {
      q: isEn
        ? 'Can I purchase KENCANA lightweight steel products in retail quantities?'
        : 'Apakah saya dapat membeli produk baja ringan KENCANA secara eceran?',
      a: isEn
        ? 'Yes, you can purchase KENCANA lightweight steel products via Halo KENCANA at 0811-3115-8000 or directly visit your local KENCANA branch.'
        : 'Ya, Anda dapat membeli produk baja ringan KENCANA melalui Halo KENCANA di 0811-3115-8000 atau langsung berkunjung ke cabang KENCANA terdekat di kota Anda.'
    },
    {
      q: isEn
        ? 'Do KENCANA lightweight steel products meet national SNI standards and TKDN compliance?'
        : 'Apakah produk baja ringan KENCANA berstandar nasional dan TKDN?',
      a: isEn
        ? 'Yes, KENCANA lightweight steel products hold official SNI and TKDN certifications.'
        : 'Ya, produk baja ringan KENCANA memiliki SNI dan TKDN.'
    },
    {
      q: isEn
        ? 'How do I find the phone number of the KENCANA branch in my city?'
        : 'Bagaimana saya mendapatkan nomor telepon cabang KENCANA di kota saya berada?',
      a: isEn
        ? 'You can reach Halo KENCANA at 0811-3115-8000 via WhatsApp or phone call and inquire about branch contacts in your area.'
        : 'Anda dapat menghubungi Halo KENCANA di 0811-3115-8000 melalui Whatsapp atau Telepon dan tanyakan nomor telepon cabang/sales di kota anda berada.'
    },
    {
      q: isEn
        ? 'Can KENCANA lightweight steel products be ordered with custom colors and dimensions?'
        : 'Apakah produk baja ringan KENCANA dapat dibeli dengan rikues warna dan ukuran tertentu?',
      a: isEn
        ? 'Yes, custom specifications and lengths can be ordered depending on raw material stock availability.'
        : 'Bisa, tergantung dari ketersedian stok yang ada.'
    },
    {
      q: isEn
        ? 'Where can I purchase genuine KENCANA lightweight steel products?'
        : 'Dimanakah saya dapat membeli produk baja ringan KENCANA?',
      a: isEn
        ? 'You can purchase KENCANA products through our 65+ nationwide branches across Indonesia or authorized building material stores in your city. For more info, reach Halo KENCANA at 0811-3115-8000.'
        : 'Anda dapat membeli produk KENCANA melalui 50 lebih cabang kami di seluruh Indonesia atau toko material bahan bangunan langganan di kota Anda. Informasi lebih lanjut hubungi Halo KENCANA di 0811-3115-8000 melalui Whatsapp.'
    },
    {
      q: isEn
        ? 'Do KENCANA lightweight steel products come with a warranty?'
        : 'Apakah produk baja ringan KENCANA memiliki garansi?',
      a: isEn
        ? 'Yes, our products come with an official warranty up to 10-20 Years* (T&C Apply).'
        : 'Ya, produk kami memiliki garansi hingga 10 Tahun* (S&K Berlaku).'
    },
    {
      q: isEn
        ? 'Do KENCANA lightweight steel products have official laboratory test certifications?'
        : 'Apakah produk baja ringan KENCANA memiliki sertifikasi uji?',
      a: isEn
        ? 'Yes, KENCANA lightweight steel products hold accredited laboratory test certifications*.'
        : 'Ya, produk baja ringan KENCANA memiliki sertifikasi uji*'
    },
    {
      q: isEn
        ? 'What is the minimum Zinc-Aluminium (AZ) protective coating standard for KENCANA products?'
        : 'Berapa standar minimal lapisan AZ yang dimiliki oleh produk baja ringan KENCANA?',
      a: isEn
        ? 'KENCANA lightweight steel products maintain a minimum standard coating of AZ100.'
        : 'Produk baja ringan KENCANA memiliki standar minimal AZ100'
    },
    {
      q: isEn
        ? 'Does KENCANA provide roof truss calculation and engineering analysis services?'
        : 'Apakah KENCANA menyediakan perhitungan rangka atap?',
      a: isEn
        ? 'Yes, KENCANA provides structural truss engineering calculation with dedicated software - MaxiCAD. MaxiCAD is a specialized structural analysis software created for KENCANA profiles to guarantee precise and robust roof construction.'
        : 'Ya, KENCANA menyediakan perhitungan rangka atap dengan software khusus, - Maxicad. Maxicad adalah software analisa struktur kuda-kuda yang diciptakan untuk profil baja ringan KENCANA pada rangka atap. Maxicad, telah direkomendasikan untuk rancang bangun atap yang presisi dan kokoh.'
    },
    {
      q: isEn
        ? 'What is MaxiCAD?'
        : 'Apa itu Maxicad?',
      a: isEn
        ? 'MaxiCAD is a dedicated structural engineering software designed for KENCANA lightweight steel trusses to verify structural safety and optimization.'
        : 'Maxicad adalah program khusus analisa struktur yang dirancang untuk kuda-kuda Baja Ringan KENCANA guna menjamin keamanan dan efisiensi struktur atap bangunan.'
    }
  ]
})

// Top 4 FAQs shown initially
const initialFaqs = computed(() => faqs.value.slice(0, 4))
// Remaining FAQs in dropdown
const remainingFaqs = computed(() => faqs.value.slice(4))
</script>

<template>
  <section class="py-12 sm:py-20 bg-white" id="faqs">
    <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
      <!-- Section Title (Screenshot 3) -->
      <div ref="faqTitleRef" class="space-y-1.5 text-left max-w-4xl mx-auto">
        <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-500 tracking-tight">
          FAQs
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 font-normal">
          {{ locale === 'en' ? 'Frequently asked questions and answers about KENCANA' : 'Kami akan menjawab pertanyaan yang sering diajukan tentang KENCANA' }}
        </p>
      </div>

      <!-- Accordion List: Individual Rounded Boxes (Screenshot 3) -->
      <div ref="faqListRef" class="max-w-4xl mx-auto space-y-3">
        <!-- 4 FAQ Utama (Maksimal 4 Pertanyaan Pertama) -->
        <div 
          v-for="(faq, idx) in initialFaqs" 
          :key="idx"
          class="faq-reveal-item bg-white border border-slate-200/90 rounded-xl px-5 py-4 transition-all"
        >
          <button 
            type="button"
            @click="toggle(idx)"
            class="w-full flex items-center justify-between text-left focus:outline-none group cursor-pointer"
          >
            <span class="text-xs sm:text-[13.5px] font-semibold text-slate-800 group-hover:text-red-600 transition-colors pr-3">
              {{ faq.q }}
            </span>
            <ChevronDown 
              class="w-4 h-4 text-slate-400 group-hover:text-red-600 transition-transform duration-200 shrink-0 ml-auto"
              :class="{ 'rotate-180 text-red-600': openIndex === idx }"
            />
          </button>

          <div 
            v-show="openIndex === idx"
            class="mt-3 pt-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed animate-fadeIn"
          >
            {{ faq.a }}
          </div>
        </div>

        <!-- Sisanya dalam Dropdown / Expandable Section -->
        <Transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 -translate-y-2 max-h-0 overflow-hidden"
          enter-to-class="opacity-100 translate-y-0 max-h-[2000px]"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0 max-h-[2000px]"
          leave-to-class="opacity-0 -translate-y-2 max-h-0 overflow-hidden"
        >
          <div v-if="isExpanded" class="space-y-3">
            <div 
              v-for="(faq, idx) in remainingFaqs" 
              :key="idx + 4"
              class="bg-white border border-slate-200/90 rounded-xl px-5 py-4 transition-all"
            >
              <button 
                type="button"
                @click="toggle(idx + 4)"
                class="w-full flex items-center justify-between text-left focus:outline-none group cursor-pointer"
              >
                <span class="text-xs sm:text-[13.5px] font-semibold text-slate-800 group-hover:text-red-600 transition-colors pr-3">
                  {{ faq.q }}
                </span>
                <ChevronDown 
                  class="w-4 h-4 text-slate-400 group-hover:text-red-600 transition-transform duration-200 shrink-0 ml-auto"
                  :class="{ 'rotate-180 text-red-600': openIndex === (idx + 4) }"
                />
              </button>

              <div 
                v-show="openIndex === (idx + 4)"
                class="mt-3 pt-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed animate-fadeIn"
              >
                {{ faq.a }}
              </div>
            </div>
          </div>
        </Transition>

        <!-- Dropdown / Toggle Button untuk melihat sisanya -->
        <div class="faq-reveal-item pt-2 flex justify-center">
          <button
            type="button"
            @click="toggleExpand"
            class="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-red-200 text-slate-700 hover:text-red-600 font-semibold text-xs sm:text-sm shadow-sm hover:shadow transition-all duration-200 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-red-500/20"
          >
            <span>
              {{ isExpanded 
                ? (locale === 'en' ? 'Show Less' : 'Tampilkan Lebih Sedikit') 
                : (locale === 'en' ? `Lihat Pertanyaan Lainnya (${remainingFaqs.length})` : `Lihat Pertanyaan Lainnya (${remainingFaqs.length})`) 
              }}
            </span>
            <ChevronDown 
              class="w-4 h-4 text-slate-400 group-hover:text-red-600 transition-transform duration-300"
              :class="{ 'rotate-180': isExpanded }"
            />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>