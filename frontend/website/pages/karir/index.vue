<script setup lang="ts">
import { ref, computed, reactive, watch, onMounted } from 'vue'
import type { JobOpening } from '~/types'
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Search, 
  FileText, 
  Mail, 
  CalendarCheck, 
  Users, 
  BookOpen, 
  UserCheck, 
  Coins, 
  Handshake, 
  ArrowRight, 
  X, 
  Building2, 
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles
} from 'lucide-vue-next'
import { useCareers } from '~/composables/useCareers'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
const { jobs, fetchLiveJobs } = useCareers()

// Filter and Search State
const searchQuery = ref('')
const selectedLocation = ref('All')
const selectedDepartment = ref('All')

// Location options extracted from jobs (sorted alphabetically)
const locations = computed(() => {
  const locs = new Set<string>()
  jobs.forEach(j => {
    if (j.location) {
      locs.add(j.location.trim())
    }
  })
  return Array.from(locs).sort()
})

// Department options extracted from jobs (sorted alphabetically)
const departments = computed(() => {
  const depts = new Set<string>()
  jobs.forEach(j => {
    if (j.department) {
      depts.add(j.department.trim())
    }
  })
  return Array.from(depts).sort()
})

// Filtered jobs computation with safe null/undefined guards
const filteredJobs = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  const locFilter = selectedLocation.value.toLowerCase()
  const deptFilter = selectedDepartment.value.toLowerCase()

  return jobs.filter(j => {
    const matchSearch = !q || 
      (j.title && j.title.toLowerCase().includes(q)) ||
      (j.department && j.department.toLowerCase().includes(q)) ||
      (j.location && j.location.toLowerCase().includes(q)) ||
      (Array.isArray(j.requirements) && j.requirements.some(r => r && r.toLowerCase().includes(q)))
    
    const matchLoc = selectedLocation.value === 'All' || (j.location && j.location.toLowerCase() === locFilter)
    const matchDept = selectedDepartment.value === 'All' || (j.department && j.department.toLowerCase() === deptFilter)
    return Boolean(matchSearch && matchLoc && matchDept)
  })
})

// Pagination State (Max 6 jobs per page)
const currentPage = ref(1)
const perPage = 6

const totalPages = computed(() => Math.max(1, Math.ceil(filteredJobs.value.length / perPage)))

const paginatedJobs = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredJobs.value.slice(start, start + perPage)
})

const startItem = computed(() => {
  if (filteredJobs.value.length === 0) return 0
  return (currentPage.value - 1) * perPage + 1
})

const endItem = computed(() => {
  return Math.min(currentPage.value * perPage, filteredJobs.value.length)
})

// Calculate sliding window of visible page numbers
const visiblePageNumbers = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  let start = Math.max(1, current - 2)
  let end = Math.min(total, start + 4)
  if (end - start < 4) {
    start = Math.max(1, end - 4)
  }
  const pages: number[] = []
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  // Scroll ke awal daftar kartu (bukan ke judul section), supaya di HP
  // pengguna tidak tertahan di filter yang tinggi
  const el = document.getElementById('daftar-lowongan')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// Watch filters to automatically reset page to 1
watch([searchQuery, selectedLocation, selectedDepartment], () => {
  currentPage.value = 1
})

// Counting Animation for Quick Corporate Stats
const statsSectionRef = ref<HTMLElement | null>(null)
const countYears = ref(0)
const countBranches = ref(0)
const countSni = ref(0)
const countEmployees = ref(0)
const hasAnimated = ref(false)

const runCounterAnimation = () => {
  if (hasAnimated.value) return
  hasAnimated.value = true

  const duration = 1800 // 1.8 seconds animation
  const start = performance.now()

  const step = (now: number) => {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    // ease-out expo curve for smooth, premium counting feel
    const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)

    countYears.value = Math.round(ease * 30)
    countBranches.value = Math.round(ease * 65)
    countSni.value = Math.round(ease * 100)
    countEmployees.value = Math.round(ease * 1000)

    if (progress < 1) {
      requestAnimationFrame(step)
    } else {
      countYears.value = 30
      countBranches.value = 65
      countSni.value = 100
      countEmployees.value = 1000
    }
  }

  requestAnimationFrame(step)
}

// Alternating Central Timeline Data (Faithful to Kencana career pipeline with professional enhancements)
const recruitmentTimeline = computed(() => [
  {
    step: 1,
    stepNum: '01',
    side: 'left',
    phase: isEn.value ? 'Phase 01: Application & Documents' : 'Fase 01: Pendaftaran & Berkas',
    title: isEn.value ? 'Find the role that suits you' : 'Temukan peran yang cocok untuk Anda',
    desc: isEn.value 
      ? 'Explore open positions and find what matches your passion on KENCANA careers list or social media.'
      : 'Temukan posisi terbuka dan temukan yang Anda inginkan di situs web KENCANA daftar pekerjaan, atau media sosial.',
    duration: isEn.value ? 'Self-paced (10 - 15 Mins)' : 'Mandiri (10 - 15 Menit)',
    tip: isEn.value
      ? 'Choose the position and branch location that best matches your domicile and expertise.'
      : 'Pilih posisi dan cabang penempatan yang paling sesuai dengan domisili serta keahlian Anda.',
    icon: Search
  },
  {
    step: 2,
    stepNum: '02',
    side: 'right',
    phase: isEn.value ? 'Phase 01: Application & Documents' : 'Fase 01: Pendaftaran & Berkas',
    title: isEn.value ? 'Submit your application' : 'Kirim lamaran anda',
    desc: isEn.value
      ? 'Answer simple screening questions and provide your updated contact information.'
      : 'Beberapa pertanyaan sederhana harus dijawab dan informasi kontak Anda diperlukan.',
    duration: isEn.value ? '1 - 2 Days Verification' : '1 - 2 Hari Verifikasi',
    tip: isEn.value
      ? 'Ensure WhatsApp and email contacts are active to receive document follow-up calls.'
      : 'Pastikan kontak WhatsApp dan email aktif untuk menerima panggilan berkas.',
    icon: FileText
  },
  {
    step: 3,
    stepNum: '03',
    side: 'left',
    phase: isEn.value ? 'Phase 01: Application & Documents' : 'Fase 01: Pendaftaran & Berkas',
    title: isEn.value ? 'Receive interview invitation' : 'Terima undangan wawancara Anda',
    desc: isEn.value
      ? 'We review all applications within 3 business days and send invitations to qualified candidates.'
      : 'Kami meninjau semua lamaran dalam 3 hari kerja dan mengirimkan undangan kepada kandidat.',
    duration: isEn.value ? 'Max. 3 Business Days' : 'Maks. 3 Hari Kerja',
    tip: isEn.value
      ? 'Regularly check your Inbox and Spam folders for official invitation notices.'
      : 'Periksa folder Inbox dan Spam email secara berkala untuk info undangan resmi.',
    icon: Mail
  },
  {
    step: 4,
    stepNum: '04',
    side: 'right',
    phase: isEn.value ? 'Phase 02: Evaluation & Interview' : 'Fase 02: Evaluasi & Wawancara',
    title: isEn.value ? 'Select interview schedule' : 'Pilih waktu wawancara',
    desc: isEn.value
      ? 'You will meet with HR and your Supervisor to discuss work culture, experience, and aspirations.'
      : 'Anda akan berdiskusi dengan HR dan Supervisor Anda untuk membicarakan pekerjaan, kehidupan, dan lain-lain.',
    duration: isEn.value ? '1 Day Confirmation' : '1 Hari Konfirmasi',
    tip: isEn.value
      ? 'Confirm your schedule as soon as possible, at most 24 hours after receiving notification.'
      : 'Konfirmasi jadwal sesegera mungkin paling lambat 1x24 jam setelah notifikasi diterima.',
    icon: CalendarCheck
  },
  {
    step: 5,
    stepNum: '05',
    side: 'left',
    phase: isEn.value ? 'Phase 02: Evaluation & Interview' : 'Fase 02: Evaluasi & Wawancara',
    title: isEn.value ? 'HR Interview' : 'Wawancara HRD',
    desc: isEn.value
      ? 'We evaluate cultural fit, teamwork skills, and professional career goals.'
      : 'Terkadang, kami meminta kandidat untuk berpartisipasi dalam beberapa tantangan teknis yang dirancang untuk menunjukkan kemahiran kandidat.',
    duration: isEn.value ? '45 - 60 Minutes' : '45 - 60 Menit',
    tip: isEn.value
      ? 'Share concrete achievements and how you solved challenges in previous roles.'
      : 'Ceritakan pencapaian nyata dan bagaimana Anda mengatasi tantangan kerja terdahulu.',
    icon: Users
  },
  {
    step: 6,
    stepNum: '06',
    side: 'right',
    phase: isEn.value ? 'Phase 02: Evaluation & Interview' : 'Fase 02: Evaluasi & Wawancara',
    title: isEn.value ? 'Psychological Assessment' : 'Psikotes',
    desc: isEn.value
      ? 'Crucial assessment to measure psychological aspects, personality traits, and cognitive abilities.'
      : 'Psikotes kerja merupakan salah satu tahapan krusial dalam proses rekrutmen untuk mengukur aspek psikologis, kepribadian, dan kemampuan kognitif calon karyawan.',
    duration: isEn.value ? '60 - 90 Minutes' : '60 - 90 Menit',
    tip: isEn.value
      ? 'Get sufficient rest and ensure stable internet connectivity for online testing.'
      : 'Istirahat cukup dan pastikan koneksi internet stabil jika tes online.',
    icon: BookOpen
  },
  {
    step: 7,
    stepNum: '07',
    side: 'left',
    phase: isEn.value ? 'Phase 02: Evaluation & Interview' : 'Fase 02: Evaluasi & Wawancara',
    title: isEn.value ? 'User / Division Head Interview' : 'Wawancara dengan user',
    desc: isEn.value
      ? 'Decisive stage where you meet directly with your future manager or department head.'
      : 'Tahap penentu dalam rekrutmen di mana Anda akan berhadapan langsung dengan calon atasan atau kepala divisi.',
    duration: isEn.value ? '60 Minutes' : '60 Menit',
    tip: isEn.value
      ? 'Learn about KENCANA SNI lightweight steel strengths and present concrete operational solutions.'
      : 'Pelajari keunggulan baja ringan SNI Kencana dan bawakan solusi konkret untuk cabang.',
    icon: UserCheck
  },
  {
    step: 8,
    stepNum: '08',
    side: 'right',
    phase: isEn.value ? 'Phase 03: Offering & Onboarding' : 'Fase 03: Penawaran & Bergabung',
    title: isEn.value ? 'Salary Negotiation & Offering' : 'Negosiasi gaji',
    desc: isEn.value
      ? 'Balanced discussion aligning your professional value, market standards, and company benefits.'
      : 'Negosiasi gaji adalah momen kritis yang memerlukan keseimbangan antara rasa percaya diri terhadap nilai profesional Anda dan riset pasar yang objektif.',
    duration: isEn.value ? '2 - 3 Business Days' : '2 - 3 Hari Kerja',
    tip: isEn.value
      ? 'Review offering letter terms, base salary structure, BPJS healthcare, and KPI incentives.'
      : 'Tinjau butir offering letter, struktur gaji pokok, tunjangan BPJS, dan insentif KPI.',
    icon: Coins
  },
  {
    step: 9,
    stepNum: '09',
    side: 'left',
    phase: isEn.value ? 'Phase 03: Offering & Onboarding' : 'Fase 03: Penawaran & Bergabung',
    title: isEn.value ? 'Start your journey' : 'Mulailah perjalanan',
    desc: isEn.value
      ? 'Welcome to our growing team and congratulations on your bright future with KENCANA!'
      : 'Selamat bergabung dan menyambut masa depan karir cemerlang Anda bersama keluarga besar KENCANA!',
    duration: isEn.value ? 'First Day of Work' : 'Hari Pertama Kerja',
    tip: isEn.value
      ? 'Bring original administrative documents and attend Kencana Academy orientation.'
      : 'Bawa berkas administrasi asli dan ikuti program orientasi Kencana Academy.',
    icon: Handshake
  }
])

// Expandable Tips State
const expandedTips = ref<number[]>([])

const toggleTip = (stepNum: number) => {
  if (expandedTips.value.includes(stepNum)) {
    expandedTips.value = expandedTips.value.filter(s => s !== stepNum)
  } else {
    expandedTips.value.push(stepNum)
  }
}

onMounted(() => {
  fetchLiveJobs()
  if (process.client) {
    if ('IntersectionObserver' in window && statsSectionRef.value) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounterAnimation()
            observer.disconnect()
          }
        })
      }, { threshold: 0.15 })
      observer.observe(statsSectionRef.value)
    } else {
      runCounterAnimation()
    }
  }
})

// SEO Configurations (Internal Routes)
useHead({
  title: computed(() => `${t('careers.title', {}, 'Karir')} & Budaya Kerja PT Kencana Maju Bersama - Ahlinya Baja Ringan`),
  meta: [
    {
      name: 'description',
      content: computed(() => t('careers.subtitle', {}, 'Temukan peluang karir eksekutif, manajerial, dan operasional di PT Kencana Maju Bersama. Bergabunglah bersama 65+ cabang kami di seluruh Indonesia.'))
    }
  ],
})

useSeoMeta({
  title: computed(() => `${t('careers.title', {}, 'Karir')} & Budaya Kerja PT Kencana Maju Bersama - Ahlinya Baja Ringan`),
  ogTitle: computed(() => `${t('careers.title', {}, 'Karir')} & Peluang Kerja PT Kencana Maju Bersama`),
  ogDescription: computed(() => t('careers.subtitle', {}, 'Bergabung dengan pelopor industri baja ringan berstandar SNI di Indonesia. Temukan posisi karir yang sesuai dengan aspirasi profesional Anda.')),
  ogUrl: '/karir',
  ogImage: '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp'
})
</script>

<template>
  <div class="min-h-dvh overflow-x-clip bg-slate-50 font-sans text-slate-800 antialiased selection:bg-red-500 selection:text-white">
    <!-- 1. HERO BANNER SECTION (Corporate Profile Polish) -->
    <!-- Mobile: tinggi mengikuti isi (aspect-auto). Rasio 1.53 hanya dipakai mulai sm ke atas. -->
    <section class="relative w-full aspect-auto min-h-[560px] sm:aspect-[1.53] sm:min-h-[580px] md:min-h-[680px] lg:min-h-[800px] xl:min-h-[920px] 2xl:min-h-[1100px] max-h-[1259px] bg-neutral-900 overflow-hidden group/hero animate-hero-down flex flex-col justify-center">
      <!-- High-res Corporate Graphic Background -->
      <img 
        src="/assets/img/karir-hero-bg.png" 
        alt="Kencana Karir Hero" 
        class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-700 ease-out"
      />
      <!-- Figma Standard Overlay #00000066 -->
      <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

      <!-- Hero Content Container -->
      <div class="relative z-10 max-w-[1280px] w-full mx-auto px-5 sm:px-10 lg:px-16 pt-24 pb-20 sm:pt-24 sm:pb-16 animate-hero-content-down">
        <div class="max-w-3xl space-y-5 sm:space-y-6">
          <!-- Corporate Badge -->
          <div class="inline-flex items-center space-x-2.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] sm:text-xs font-semibold tracking-wider text-red-300 uppercase shadow-inner">
            <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0"></span>
            <span class="sm:hidden">{{ isEn ? 'KENCANA Career Portal' : 'Portal Karir KENCANA' }}</span>
            <span class="hidden sm:inline">{{ isEn ? 'Career & Talent Portal — PT Kencana Maju Bersama' : 'Portal Karir & Talenta — PT Kencana Maju Bersama' }}</span>
          </div>

          <!-- Main Corporate Headline -->
          <div class="space-y-3 sm:space-y-2">
            <h1 class="text-[28px] sm:text-5xl lg:text-6xl font-normal text-white tracking-normal leading-[1.25]">
              {{ isEn ? 'Building a Bright Future Together with' : 'Membangun Masa Depan Gemilang Bersama' }} <span class="font-normal text-white">KENCANA</span>
            </h1>
            <p class="text-base sm:text-xl lg:text-2xl font-light text-slate-200 leading-relaxed">
              {{ isEn ? 'Grow and excel with the pioneer of national standard lightweight steel industry in Indonesia.' : 'Tumbuh dan berkarya bersama pelopor industri baja ringan berstandar nasional di Indonesia.' }}
            </p>
          </div>

          <!-- Narrative Paragraph -->
          <p class="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            {{ isEn ? 'Join thousands of people of integrity across more than 65 branches throughout the archipelago. We provide a challenging, dynamic professional work ecosystem that supports your career growth.' : 'Bergabunglah dengan ribuan insan berintegritas di lebih dari 65 kantor cabang di seluruh nusantara. Kami menyediakan ekosistem kerja profesional yang menantang, dinamis, dan mendukung pertumbuhan karir Anda.' }}
          </p>

          <!-- Call to Action Buttons -->
          <div class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 pt-2">
            <a 
              href="#posisi-terbuka"
              class="inline-flex w-full sm:w-auto items-center justify-center space-x-2.5 px-7 py-3.5 rounded-xl font-bold text-sm text-white shadow-xl hover:shadow-red-600/30 transition-all duration-300 hover:scale-[1.02]"
              style="background: linear-gradient(135deg, #FF2E2E 0%, #C60505 100%);"
            >
              <span>{{ isEn ? 'View Open Positions' : 'Lihat Lowongan Terbuka' }}</span>
              <ArrowRight class="w-4 h-4" />
            </a>

            <a 
              href="#alur-rekrutmen"
              class="inline-flex w-full sm:w-auto items-center justify-center space-x-2 px-6 py-3.5 rounded-xl font-semibold text-sm text-white/90 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 transition-all duration-300 hover:text-white"
            >
              <span>{{ isEn ? 'Recruitment Process' : 'Lihat Alur Rekrutmen' }}</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. QUICK CORPORATE STATS STRIP (With Animated Counters) -->
    <section ref="statsSectionRef" class="relative z-20 -mt-10 sm:-mt-14 max-w-[1246px] mx-auto px-4 sm:px-8 lg:px-10">
      <div class="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-5 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6 sm:gap-8">
        <!-- Stat 1: Tahun Pengalaman -->
        <div class="flex flex-col items-center text-center px-1 sm:px-3">
          <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-baseline">
            <span>{{ countYears }}</span><span class="text-red-600">+</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1">{{ isEn ? 'Years of Experience' : 'Tahun Pengalaman' }}</p>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">{{ isEn ? 'Dedicated to Nation Building' : 'Dedikasi Membangun Negeri' }}</p>
        </div>

        <!-- Stat 2: Titik Cabang Distribusi -->
        <div class="flex flex-col items-center text-center px-1 sm:px-3 md:border-l md:border-slate-100">
          <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-baseline">
            <span>{{ countBranches }}</span><span class="text-red-600">+</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1">{{ isEn ? 'Distribution Branches' : 'Titik Cabang Distribusi' }}</p>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">{{ isEn ? 'Spread Across Indonesia' : 'Tersebar di Seluruh Indonesia' }}</p>
        </div>

        <!-- Stat 3: Standar SNI & AZ100 -->
        <div class="flex flex-col items-center text-center px-1 sm:px-3 pt-5 border-t border-slate-100 md:pt-0 md:border-t-0 md:border-l">
          <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-baseline">
            <span>{{ countSni }}</span><span class="text-red-600">%</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1">{{ isEn ? 'SNI & AZ100 Standard' : 'Standar SNI & AZ100' }}</p>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">{{ isEn ? 'Tested & Certified Steel Quality' : 'Kualitas Baja Teruji & Bersertifikasi' }}</p>
        </div>

        <!-- Stat 4: Insan Kencana (1000++) -->
        <div class="flex flex-col items-center text-center px-1 sm:px-3 pt-5 border-t border-slate-100 md:pt-0 md:border-t-0 md:border-l">
          <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-baseline">
            <span>{{ countEmployees }}</span><span class="text-red-600">++</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1">{{ isEn ? 'Kencana People' : 'Insan Kencana' }}</p>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">{{ isEn ? 'Solid, Innovative, & High-Achieving' : 'Solid, Inovatif, & Berprestasi' }}</p>
        </div>
      </div>
    </section>

    <!-- MAIN CONTENT WRAPPER -->
    <div class="max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-16 py-12 sm:py-24 space-y-14 sm:space-y-28">

      <!-- 3. SECTION: ALUR REKRUTMEN (Alternating Central Timeline) -->
      <section id="alur-rekrutmen" class="space-y-10 sm:space-y-12 scroll-mt-24">
        <!-- Section Header -->
        <div class="text-center max-w-3xl mx-auto space-y-3">
          <div class="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-red-600 bg-red-50 px-4 py-1.5 rounded-full border border-red-200 shadow-xs">
            <span class="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
            <span>{{ isEn ? 'Kencana Recruitment Process' : 'Alur Rekrutmen Kencana' }}</span>
          </div>
          <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {{ isEn ? 'How to Become Part of Our Team' : 'Bagaimana cara menjadi bagian dari kami' }}
          </h2>
          <p class="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {{ isEn ? 'Join KENCANA and discover a place to thrive! Explore our application process below. If you have the talent we need, we will gladly welcome you aboard!' : 'Bergabung dengan KENCANA dan temukan tempat untuk bertumbuh! Lihat proses aplikasi kami di bawah. Jika anda memiliki bakat yang kami butuhkan, kami akan segera menerima Anda!' }}
          </p>
        </div>

        <!-- TIMELINE CONTAINER -->
        <!-- Tanpa padding horizontal: garis & node memakai acuan kiri yang sama (left-5 di mobile) -->
        <div class="relative max-w-4xl mx-auto">
          <!-- Central Vertical Line (Desktop: exact center; Mobile: left-aligned at 20px) -->
          <div class="absolute left-5 md:left-1/2 top-6 bottom-10 w-0.5 -translate-x-1/2 bg-slate-200 -z-0">
            <!-- Animated Flowing Gradient Light Bar on the Track -->
            <div class="sticky top-1/2 -translate-y-1/2 w-1.5 h-28 -ml-0.5 bg-gradient-to-b from-transparent via-red-500 to-transparent rounded-full blur-[1px] animate-pulse"></div>
          </div>

          <!-- 9 Alternating Timeline Items -->
          <div class="space-y-6 md:space-y-14 relative z-10">
            <div 
              v-for="item in recruitmentTimeline" 
              :key="item.step"
              class="relative flex flex-col md:flex-row items-start md:items-center group"
              :class="item.side === 'left' ? 'md:flex-row-reverse' : ''"
            >
              <!-- 1. EMPTY OPPOSITE HALF (Desktop only for alternating balance) -->
              <div class="hidden md:block md:w-1/2"></div>

              <!-- 2. CENTER ICON NODE ON THE VERTICAL LINE -->
              <div class="absolute left-5 md:left-1/2 top-4 md:top-auto -translate-x-1/2 z-20 flex items-center justify-center">
                <div class="relative flex items-center justify-center">
                  <!-- Subtle Ambient Ping Ring on Hover -->
                  <span class="absolute w-12 h-12 rounded-full bg-red-500/0 group-hover:bg-red-500/15 group-hover:animate-ping transition-all duration-300 pointer-events-none"></span>
                  
                  <!-- Circle Icon Node -->
                  <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white border-2 border-red-500 text-red-600 shadow-md flex items-center justify-center group-hover:scale-115 group-hover:bg-red-600 group-hover:text-white group-hover:border-red-600 group-hover:shadow-lg group-hover:shadow-red-500/25 transition-all duration-300">
                    <component :is="item.icon" class="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:rotate-6" />
                  </div>
                </div>
              </div>

              <!-- 3. TIMELINE CARD CONTAINER (Alternating Left / Right) -->
              <div 
                class="w-full pl-14 md:pl-0 md:w-1/2"
                :class="item.side === 'left' ? 'md:pr-10' : 'md:pl-10'"
              >
                <!-- Card Component -->
                <div 
                  class="relative bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 sm:p-6 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl group-hover:border-red-400 overflow-hidden"
                  :class="item.step === 9 ? 'border-red-300 bg-gradient-to-br from-white via-red-50/20 to-white' : ''"
                >
                  <!-- Top Hover Accent Line -->
                  <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  <div class="space-y-3">
                    <!-- Top Info Pill -->
                    <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                      <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-red-50 text-red-600 border border-red-200">
                          {{ isEn ? 'Stage' : 'Tahap' }} {{ item.stepNum }}
                        </span>
                        <span class="text-[11px] font-medium text-slate-400">
                          {{ item.phase }}
                        </span>
                      </div>
                      <span v-if="item.step === 9" class="text-xs font-bold text-red-600 flex items-center space-x-1">
                        <Sparkles class="w-3.5 h-3.5 text-amber-500 animate-spin" style="animation-duration: 4s;" />
                        <span>{{ isEn ? 'Officially Hired! 🎉' : 'Resmi Diterima! 🎉' }}</span>
                      </span>
                    </div>

                    <!-- Step Title -->
                    <h3 class="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-red-600 transition-colors leading-snug">
                      {{ item.title }}
                    </h3>

                    <!-- Step Description -->
                    <p class="text-[13px] sm:text-sm text-slate-600 leading-relaxed">
                      {{ item.desc }}
                    </p>

                    <!-- Meta Strip: Duration & Expandable HR Tip -->
                    <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex items-center space-x-1.5 text-slate-500">
                        <Clock class="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span class="font-medium text-[11px]">{{ item.duration }}</span>
                      </div>

                      <button
                        type="button"
                        @click="toggleTip(item.step)"
                        class="py-1.5 -my-1.5 text-[11px] font-bold text-red-600 hover:text-red-700 flex items-center space-x-1 transition-colors cursor-pointer"
                      >
                        <span>{{ expandedTips.includes(item.step) ? (isEn ? 'Close Guide' : 'Tutup Panduan') : (isEn ? 'HR Success Tips' : 'Tips Sukses HR') }}</span>
                        <ChevronDown 
                          class="w-3.5 h-3.5 transition-transform duration-200"
                          :class="expandedTips.includes(item.step) ? 'rotate-180' : ''"
                        />
                      </button>
                    </div>

                    <!-- Expandable Tip Accordion -->
                    <div 
                      v-if="expandedTips.includes(item.step)"
                      class="mt-2 p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 space-y-1 animate-in fade-in duration-200"
                    >
                      <p class="font-bold flex items-center space-x-1 text-amber-800">
                        <Sparkles class="w-3 h-3 text-amber-600" />
                        <span>{{ isEn ? 'Guidance from HR Team:' : 'Panduan dari Tim HRD:' }}</span>
                      </p>
                      <p class="text-amber-800 leading-relaxed">
                        {{ item.tip }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <!-- Section Bottom CTA -->
        <div class="text-center pt-2 sm:pt-6">
          <a 
            href="#posisi-terbuka"
            class="inline-flex w-full sm:w-auto items-center justify-center space-x-2 px-6 sm:px-7 py-3.5 rounded-xl font-bold text-sm text-white shadow-lg hover:shadow-red-600/30 transition-all duration-300 hover:scale-[1.02]"
            style="background: linear-gradient(135deg, #FF2E2E 0%, #C60505 100%);"
          >
            <span>{{ isEn ? 'Start Your Career Journey Now' : 'Mulai Perjalanan Karir Anda Sekarang' }}</span>
            <ArrowRight class="w-4 h-4 shrink-0" />
          </a>
        </div>
      </section>

      <!-- 4. SECTION: LOWONGAN PEKERJAAN TERBUKA (#posisi-terbuka) -->
      <section id="posisi-terbuka" class="space-y-8 sm:space-y-10 scroll-mt-28">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 border-b border-slate-200 pb-5 sm:pb-6">
          <div class="space-y-2">
            <div class="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
              <span>{{ isEn ? 'Active Career Opportunities' : 'Kesempatan Karir Aktif' }}</span>
            </div>
            <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {{ isEn ? 'We Have Open Positions Right Now!' : 'Kami Memiliki Posisi Terbuka Sekarang!' }}
            </h2>
            <p class="text-sm text-slate-600">
              {{ isEn ? 'Featuring official openings for leadership and operational positions across Kencana branches in Indonesia.' : 'Menampilkan lowongan resmi untuk posisi kepemimpinan dan operasional di berbagai cabang Kencana di Indonesia.' }}
            </p>
          </div>

          <!-- Total Count Badge -->
          <div class="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm self-start md:self-auto">
            <span>{{ filteredJobs.length }} {{ isEn ? 'Positions Available' : 'Posisi Tersedia' }}</span>
          </div>
        </div>

        <!-- Search & Filter Controls Bar -->
        <!-- Font input/select 16px di mobile agar iOS Safari tidak auto-zoom saat fokus -->
        <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
            <!-- Location Filter -->
            <div class="lg:col-span-4">
              <label for="location-filter" class="block text-xs font-bold text-slate-700 mb-1.5">
                {{ t('careers.location', {}, 'Pilih Lokasi Cabang') }}
              </label>
              <div class="relative">
                <select 
                  id="location-filter"
                  v-model="selectedLocation"
                  class="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-3 sm:py-2.5 text-base sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-red-500 focus:bg-white transition-all shadow-inner"
                >
                  <option value="All">{{ t('careers.all_locations', {}, 'Semua Lokasi Cabang') }}</option>
                  <option v-for="loc in locations" :key="loc" :value="loc">
                    {{ isEn ? 'Branch ' + loc : 'Area ' + loc }}
                  </option>
                </select>
                <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <!-- Department Filter -->
            <div class="lg:col-span-4">
              <label for="dept-filter" class="block text-xs font-bold text-slate-700 mb-1.5">
                {{ t('careers.department', {}, 'Departemen / Divisi') }}
              </label>
              <div class="relative">
                <select 
                  id="dept-filter"
                  v-model="selectedDepartment"
                  class="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-3 sm:py-2.5 text-base sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-red-500 focus:bg-white transition-all shadow-inner"
                >
                  <option value="All">{{ t('careers.all_departments', {}, 'Semua Departemen') }}</option>
                  <option v-for="dept in departments" :key="dept" :value="dept">
                    {{ dept }}
                  </option>
                </select>
                <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <!-- Keyword Search -->
            <div class="sm:col-span-2 lg:col-span-4">
              <label for="job-search" class="block text-xs font-bold text-slate-700 mb-1.5">
                {{ t('common.search', {}, 'Cari Kata Kunci') }}
              </label>
              <div class="relative">
                <input 
                  id="job-search"
                  v-model="searchQuery"
                  type="text"
                  :placeholder="t('careers.search_placeholder', {}, 'Cari posisi, kualifikasi...')"
                  class="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-all shadow-inner placeholder:text-slate-400"
                />
                <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        <!-- 3-COLUMN JOB CARDS GRID (MAX 6 PER HALAMAN) -->
        <div v-if="filteredJobs.length > 0" id="daftar-lowongan" class="space-y-8 scroll-mt-24">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <NuxtLink 
              v-for="job in paginatedJobs" 
              :key="job.id"
              :to="`/karir/${job.slug || job.id}`"
              class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-sm hover:shadow-2xl hover:border-red-300 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
            >
              <!-- Glowing Top Accent Line on Hover -->
              <div class="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-600 via-rose-500 to-red-600 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              <div class="space-y-4">
                <!-- Department Tag & Contract Type -->
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-[11px] font-bold text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
                    {{ job.department }}
                  </span>
                  <span class="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                    {{ job.type }}
                  </span>
                </div>

                <!-- Title -->
                <div>
                  <h3 class="text-base sm:text-[18px] font-extrabold text-slate-900 group-hover:text-red-600 transition-colors uppercase tracking-tight leading-snug break-words">
                    {{ job.title }}
                  </h3>
                </div>

                <!-- Location & Info Specs -->
                <div class="space-y-2 text-xs text-slate-600 pt-1">
                  <div class="flex items-start space-x-2">
                    <MapPin class="w-4 h-4 text-red-500 shrink-0 mt-px" />
                    <span class="font-medium text-slate-700">{{ isEn ? 'Location' : 'Penempatan' }}: {{ job.location }}</span>
                  </div>
                  <div class="flex items-center space-x-2">
                    <Building2 class="w-4 h-4 text-slate-400 shrink-0" />
                    <span>PT Kencana Maju Bersama</span>
                  </div>
                </div>

                <!-- Brief Qualification Highlights (Safe rendering) -->
                <div class="pt-2 border-t border-slate-100">
                  <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{{ isEn ? 'Key Qualifications:' : 'Kualifikasi Utama:' }}</p>
                  <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {{ Array.isArray(job.requirements) ? job.requirements.slice(0, 2).join(' • ') : '' }}
                  </p>
                </div>
              </div>

              <!-- Card Bottom Action -->
              <div class="mt-5 sm:mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span class="inline-flex items-center space-x-1.5 text-xs font-bold text-red-600 group-hover:text-red-700 transition-colors">
                  <span>{{ t('careers.apply_now', {}, 'Lihat Detail & Lamar') }}</span>
                  <span class="group-hover:translate-x-1.5 transition-transform duration-300">→</span>
                </span>
                <span class="text-[11px] text-slate-400 font-medium hidden min-[400px]:inline">{{ t('common.view_detail', {}, 'Buka Halaman') }}</span>
              </div>
            </NuxtLink>
          </div>

          <!-- ========== PAGINATION CONTROLS (MAX 6 ITEMS PER PAGE) ========== -->
          <div 
            v-if="totalPages > 1" 
            class="pt-6 pb-2 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <!-- Counter text -->
            <p class="text-xs text-slate-500 font-medium order-2 sm:order-1 text-center sm:text-left">
              {{ isEn ? `Showing ${startItem} - ${endItem} of ${filteredJobs.length} job openings` : `Menampilkan ${startItem} - ${endItem} dari ${filteredJobs.length} posisi lowongan` }}
            </p>

            <!-- Buttons Group (tombol halaman pertama/terakhir disembunyikan di HP agar muat) -->
            <div class="inline-flex items-center gap-1 sm:gap-1.5 order-1 sm:order-2">
              <!-- First Page -->
              <button
                v-if="currentPage > 3 && totalPages > 5"
                type="button"
                @click="goToPage(1)"
                class="hidden sm:flex w-9 h-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                :title="isEn ? 'First Page' : 'Halaman Pertama'"
                :aria-label="isEn ? 'First page' : 'Halaman pertama'"
              >
                <ChevronsLeft class="w-4 h-4" />
              </button>

              <!-- Previous Page -->
              <button
                type="button"
                @click="goToPage(currentPage - 1)"
                :disabled="currentPage === 1"
                class="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                :title="isEn ? 'Previous Page' : 'Halaman Sebelumnya'"
                :aria-label="isEn ? 'Previous page' : 'Halaman sebelumnya'"
              >
                <ChevronLeft class="w-4 h-4" />
              </button>

              <!-- Numbered Page Buttons -->
              <button
                v-for="page in visiblePageNumbers"
                :key="page"
                type="button"
                @click="goToPage(page)"
                class="w-9 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                :class="
                  currentPage === page
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                "
              >
                {{ page }}
              </button>

              <!-- Next Page -->
              <button
                type="button"
                @click="goToPage(currentPage + 1)"
                :disabled="currentPage === totalPages"
                class="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                :title="isEn ? 'Next Page' : 'Halaman Berikutnya'"
                :aria-label="isEn ? 'Next page' : 'Halaman berikutnya'"
              >
                <ChevronRight class="w-4 h-4" />
              </button>

              <!-- Last Page -->
              <button
                v-if="currentPage < totalPages - 2 && totalPages > 5"
                type="button"
                @click="goToPage(totalPages)"
                class="hidden sm:flex w-9 h-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                :title="isEn ? 'Last Page' : 'Halaman Terakhir'"
                :aria-label="isEn ? 'Last page' : 'Halaman terakhir'"
              >
                <ChevronsRight class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Empty Results Message -->
        <div v-else class="text-center py-12 sm:py-16 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-3">
          <Briefcase class="w-12 h-12 text-slate-300 mx-auto" />
          <h3 class="text-base font-bold text-slate-800">{{ t('careers.empty', {}, 'Tidak ada lowongan yang cocok dengan kriteria pencarian') }}</h3>
          <p class="text-xs text-slate-500 max-w-sm mx-auto">
            {{ t('careers.empty_desc', {}, 'Coba setel kembali filter lokasi atau kata kunci pencarian untuk melihat seluruh posisi yang tersedia.') }}
          </p>
          <button 
            type="button"
            @click="selectedLocation = 'All'; selectedDepartment = 'All'; searchQuery = ''"
            class="px-5 py-2.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
          >
            {{ t('careers.reset_filter', {}, 'Reset Semua Filter') }}
          </button>
        </div>
      </section>



    </div>
  </div>
</template>