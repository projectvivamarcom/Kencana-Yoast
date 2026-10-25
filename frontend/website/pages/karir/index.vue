<script setup lang="ts">
import { ref, computed, reactive, watch, onMounted, onUnmounted } from 'vue'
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
  UploadCloud, 
  Check, 
  Building2, 
  Sparkles, 
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertCircle
} from 'lucide-vue-next'
import { useMemberAuth } from '~/composables/useMemberAuth'
import { useCareerProfile } from '~/composables/useCareerProfile'

const { jobs, fetchLiveJobs } = useCareers()
const { isLoggedIn, user: memberUser, openAuthModal, submitCareerApplication } = useMemberAuth()
const { profile, fetchProfile } = useCareerProfile()

const isIncompleteModalOpen = ref(false)
const incompleteItemsList = ref<string[]>([])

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
  const el = document.getElementById('posisi-terbuka')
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
const recruitmentTimeline = [
  {
    step: 1,
    stepNum: '01',
    side: 'left',
    phase: 'Fase 01: Pendaftaran & Berkas',
    title: 'Temukan peran yang cocok untuk Anda',
    desc: 'Temukan posisi terbuka dan temukan yang Anda inginkan di situs web KENCANA daftar pekerjaan, atau media sosial.',
    duration: 'Mandiri (10 - 15 Menit)',
    tip: 'Pilih posisi dan cabang penempatan yang paling sesuai dengan domisili serta keahlian Anda.',
    icon: Search
  },
  {
    step: 2,
    stepNum: '02',
    side: 'right',
    phase: 'Fase 01: Pendaftaran & Berkas',
    title: 'Kirim lamaran anda',
    desc: 'Beberapa pertanyaan sederhana harus dijawab dan informasi kontak Anda diperlukan.',
    duration: '1 - 2 Hari Verifikasi',
    tip: 'Pastikan kontak WhatsApp dan email aktif untuk menerima panggilan berkas.',
    icon: FileText
  },
  {
    step: 3,
    stepNum: '03',
    side: 'left',
    phase: 'Fase 01: Pendaftaran & Berkas',
    title: 'Terima undangan wawancara Anda',
    desc: 'Kami meninjau semua lamaran dalam 3 hari kerja dan mengirimkan undangan kepada kandidat.',
    duration: 'Maks. 3 Hari Kerja',
    tip: 'Periksa folder Inbox dan Spam email secara berkala untuk info undangan resmi.',
    icon: Mail
  },
  {
    step: 4,
    stepNum: '04',
    side: 'right',
    phase: 'Fase 02: Evaluasi & Wawancara',
    title: 'Pilih waktu wawancara',
    desc: 'Anda akan berdiskusi dengan HR dan Supervisor Anda untuk membicarakan pekerjaan, kehidupan, dan lain-lain.',
    duration: '1 Hari Konfirmasi',
    tip: 'Konfirmasi jadwal sesegera mungkin paling lambat 1x24 jam setelah notifikasi diterima.',
    icon: CalendarCheck
  },
  {
    step: 5,
    stepNum: '05',
    side: 'left',
    phase: 'Fase 02: Evaluasi & Wawancara',
    title: 'Wawancara HRD',
    desc: 'Terkadang, kami meminta kandidat untuk berpartisipasi dalam beberapa tantangan teknis yang dirancang untuk menunjukkan kemahiran kandidat.',
    duration: '45 - 60 Menit',
    tip: 'Ceritakan pencapaian nyata dan bagaimana Anda mengatasi tantangan kerja terdahulu.',
    icon: Users
  },
  {
    step: 6,
    stepNum: '06',
    side: 'right',
    phase: 'Fase 02: Evaluasi & Wawancara',
    title: 'Psikotes',
    desc: 'Psikotes kerja merupakan salah satu tahapan krusial dalam proses rekrutmen untuk mengukur aspek psikologis, kepribadian, dan kemampuan kognitif calon karyawan.',
    duration: '60 - 90 Menit',
    tip: 'Istirahat cukup dan pastikan koneksi internet stabil jika tes online.',
    icon: BookOpen
  },
  {
    step: 7,
    stepNum: '07',
    side: 'left',
    phase: 'Fase 02: Evaluasi & Wawancara',
    title: 'Wawancara dengan user',
    desc: 'Tahap penentu dalam rekrutmen di mana Anda akan berhadapan langsung dengan calon atasan atau kepala divisi.',
    duration: '60 Menit',
    tip: 'Pelajari keunggulan baja ringan SNI Kencana dan bawakan solusi konkret untuk cabang.',
    icon: UserCheck
  },
  {
    step: 8,
    stepNum: '08',
    side: 'right',
    phase: 'Fase 03: Penawaran & Bergabung',
    title: 'Negosiasi gaji',
    desc: 'Negosiasi gaji adalah momen kritis yang memerlukan keseimbangan antara rasa percaya diri terhadap nilai profesional Anda dan riset pasar yang objektif.',
    duration: '2 - 3 Hari Kerja',
    tip: 'Tinjau butir offering letter, struktur gaji pokok, tunjangan BPJS, dan insentif KPI.',
    icon: Coins
  },
  {
    step: 9,
    stepNum: '09',
    side: 'left',
    phase: 'Fase 03: Penawaran & Bergabung',
    title: 'Mulailah perjalanan',
    desc: 'Selamat bergabung dan menyambut masa depan karir cemerlang Anda bersama keluarga besar KENCANA!',
    duration: 'Hari Pertama Kerja',
    tip: 'Bawa berkas administrasi asli dan ikuti program orientasi Kencana Academy.',
    icon: Handshake
  }
]

// Expandable Tips State
const expandedTips = ref<number[]>([])

const toggleTip = (stepNum: number) => {
  if (expandedTips.value.includes(stepNum)) {
    expandedTips.value = expandedTips.value.filter(s => s !== stepNum)
  } else {
    expandedTips.value.push(stepNum)
  }
}

// Modal & Application Form State
const activeJob = ref<JobOpening | null>(null)
const isModalOpen = ref(false)
const isSubmitting = ref(false)
const submitSuccess = ref(false)
const cvFileRaw = ref<File | null>(null)

const formState = reactive({
  fullName: '',
  email: '',
  phone: '',
  bio: '',
  cvFileName: '',
  agreed: false
})

const openJobModal = (job: JobOpening) => {
  activeJob.value = job
  isModalOpen.value = true
  submitSuccess.value = false

  if (isLoggedIn.value) {
    if (!profile.value) {
      fetchProfile()
    }
    formState.fullName = memberUser.value?.name || profile.value?.personal_data?.full_name || ''
    formState.email = memberUser.value?.email || ''
    formState.phone = memberUser.value?.phone || profile.value?.personal_data?.phone || ''
    formState.bio = profile.value?.personal_data?.description || ''
    formState.cvFileName = profile.value?.additional_info?.cv_filename || ''
  } else {
    formState.fullName = ''
    formState.email = ''
    formState.phone = ''
    formState.bio = ''
    formState.cvFileName = ''
  }
  cvFileRaw.value = null
  formState.agreed = false
}

const closeModal = () => {
  isModalOpen.value = false
  setTimeout(() => {
    activeJob.value = null
    submitSuccess.value = false
  }, 200)
}

// Lock body scroll when modal is open and handle Escape key
const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isModalOpen.value) {
    closeModal()
  }
}

watch(isModalOpen, (open) => {
  if (process.client) {
    document.body.style.overflow = open ? 'hidden' : ''
  }
})

onMounted(() => {
  fetchLiveJobs()
  if (process.client) {
    window.addEventListener('keydown', handleKeydown)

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

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('keydown', handleKeydown)
    document.body.style.overflow = ''
  }
})

const handleFileUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran berkas CV maksimal 2MB.')
      target.value = ''
      cvFileRaw.value = null
      formState.cvFileName = ''
      return
    }
    cvFileRaw.value = file
    const safeName = formState.fullName ? formState.fullName.trim() : (profile.value?.personal_data?.full_name || 'Pelamar')
    formState.cvFileName = `CV - ${safeName}.pdf`
  } else {
    cvFileRaw.value = null
    formState.cvFileName = ''
  }
}

const submitApplication = async () => {
  if (!isLoggedIn.value) {
    openAuthModal({
      mode: 'login',
      title: 'Masuk untuk Mengajukan Lamaran',
      subtitle: `Silakan masuk atau daftar akun KENCANA terlebih dahulu untuk melamar posisi "${activeJob.value?.title}". Data profil Anda akan otomatis terisi.`,
      onSuccess: async () => {
        if (!profile.value) await fetchProfile()
        formState.fullName = memberUser.value?.name || profile.value?.personal_data?.full_name || formState.fullName
        formState.email = memberUser.value?.email || formState.email
        formState.phone = memberUser.value?.phone || profile.value?.personal_data?.phone || formState.phone
      }
    })
    return
  }

  if (!profile.value) {
    await fetchProfile()
  }

  // Check if profile is incomplete
  if (profile.value && (!profile.value.is_eligible_to_apply || (profile.value.incomplete_sections && profile.value.incomplete_sections.length > 0))) {
    incompleteItemsList.value = profile.value.incomplete_sections || [
      'Data Diri',
      'Data Diri -> Foto Profil',
      'Data Pendidikan',
      'Data Hubungan Keluarga',
      'Data Pengalaman',
      'Data Kesehatan',
      'Informasi Tambahan (Waktu Bergabung, Riwayat Bekerja, Riwayat Proses, Referensi, CV, Ijazah & Transkrip)'
    ]
    isModalOpen.value = false
    isIncompleteModalOpen.value = true
    return
  }

  if (!formState.fullName || !formState.email || !formState.phone || !formState.agreed) return
  isSubmitting.value = true

  const fd = new FormData()
  if (activeJob.value?.id) fd.append('job_id', String(activeJob.value.id))
  fd.append('job_title', activeJob.value?.title || 'Posisi Karir Kencana')
  fd.append('full_name', formState.fullName)
  fd.append('email', formState.email)
  fd.append('phone', formState.phone)
  if (formState.bio) fd.append('bio', formState.bio)
  if (cvFileRaw.value) fd.append('cv_file', cvFileRaw.value)

  const res = await submitCareerApplication(fd)
  isSubmitting.value = false

  if (res.success) {
    submitSuccess.value = true
  } else {
    if (res.incomplete_sections && res.incomplete_sections.length > 0) {
      isModalOpen.value = false
      incompleteItemsList.value = res.incomplete_sections
      isIncompleteModalOpen.value = true
    } else {
      alert(res.message || 'Gagal mengirimkan lamaran. Silakan periksa kembali berkas Anda.')
    }
  }
}

// SEO Configurations - strictly without links to kencanaindonesia.co.id
useHead({
  title: 'Karir & Budaya Kerja PT Kencana Maju Bersama - Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content: 'Temukan peluang karir eksekutif, manajerial, dan operasional di PT Kencana Maju Bersama. Bergabunglah bersama 65+ cabang kami di seluruh Indonesia.'
    }
  ],
})

useSeoMeta({
  title: 'Karir & Budaya Kerja PT Kencana Maju Bersama - Ahlinya Baja Ringan',
  ogTitle: 'Karir & Peluang Kerja PT Kencana Maju Bersama',
  ogDescription: 'Bergabung dengan pelopor industri baja ringan berstandar SNI di Indonesia. Temukan posisi karir yang sesuai dengan aspirasi profesional Anda.',
  ogUrl: '/karir',
  ogImage: '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp'
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased selection:bg-red-500 selection:text-white">
    <!-- 1. HERO BANNER SECTION (Corporate Profile Polish) -->
    <section class="relative w-full min-h-[620px] lg:min-h-[760px] bg-slate-950 overflow-hidden flex items-center animate-hero-down">
      <!-- High-res Corporate Graphic Background -->
      <img 
        src="/assets/img/karir-hero-bg.png" 
        alt="Kencana Karir Hero" 
        class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none opacity-85"
      />
      
      <!-- Multi-layered Elegant Gradient Overlay -->
      <div class="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent"></div>
      <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/40"></div>

      <!-- Hero Content Container -->
      <div class="relative z-10 max-w-[1280px] w-full mx-auto px-6 sm:px-10 lg:px-16 py-24 sm:py-28 animate-hero-content-down">
        <div class="max-w-3xl space-y-6">
          <!-- Corporate Badge -->
          <div class="inline-flex items-center space-x-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold tracking-wider text-red-300 uppercase shadow-inner">
            <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span>Portal Karir & Talenta — PT Kencana Maju Bersama</span>
          </div>

          <!-- Main Corporate Headline -->
          <div class="space-y-2">
            <h1 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-normal leading-[1.25]">
              Membangun Masa Depan Gemilang Bersama <strong class="font-extrabold text-white">KENCANA</strong>
            </h1>
            <p class="text-base sm:text-xl lg:text-2xl font-light text-slate-200 leading-relaxed">
              Tumbuh dan berkarya bersama pelopor industri baja ringan berstandar nasional di Indonesia.
            </p>
          </div>

          <!-- Narrative Paragraph -->
          <p class="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Bergabunglah dengan ribuan insan berintegritas di lebih dari 65 kantor cabang di seluruh nusantara. Kami menyediakan ekosistem kerja profesional yang menantang, dinamis, dan mendukung pertumbuhan karir Anda.
          </p>

          <!-- Call to Action Buttons -->
          <div class="flex flex-wrap items-center gap-4 pt-2">
            <a 
              href="#posisi-terbuka"
              class="inline-flex items-center space-x-2.5 px-7 py-3.5 rounded-xl font-bold text-sm text-white shadow-xl hover:shadow-red-600/30 transition-all duration-300 hover:scale-[1.02]"
              style="background: linear-gradient(135deg, #FF2E2E 0%, #C60505 100%);"
            >
              <span>Lihat Lowongan Terbuka</span>
              <ArrowRight class="w-4 h-4" />
            </a>

            <a 
              href="#alur-rekrutmen"
              class="inline-flex items-center space-x-2 px-6 py-3.5 rounded-xl font-semibold text-sm text-white/90 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 transition-all duration-300 hover:text-white"
            >
              <span>Lihat Alur Rekrutmen</span>
            </a>
          </div>
        </div>
      </div>

      <!-- Fan-opening curved divider (bagaikan kipas yang kebuka) -->
      <HeroFanDivider fill-color="#F8FAFC" />
    </section>

    <!-- 2. QUICK CORPORATE STATS STRIP (With Animated Counters) -->
    <section ref="statsSectionRef" class="relative z-20 -mt-10 sm:-mt-14 max-w-[1246px] mx-auto px-5 sm:px-8 lg:px-10">
      <div class="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        <!-- Stat 1: Tahun Pengalaman -->
        <div class="flex flex-col items-center text-center px-3 pt-4 md:pt-0">
          <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-baseline">
            <span>{{ countYears }}</span><span class="text-red-600">+</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1">Tahun Pengalaman</p>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">Dedikasi Membangun Negeri</p>
        </div>

        <!-- Stat 2: Titik Cabang Distribusi -->
        <div class="flex flex-col items-center text-center px-3 pt-4 md:pt-0">
          <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-baseline">
            <span>{{ countBranches }}</span><span class="text-red-600">+</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1">Titik Cabang Distribusi</p>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">Tersebar di Seluruh Indonesia</p>
        </div>

        <!-- Stat 3: Standar SNI & AZ100 -->
        <div class="flex flex-col items-center text-center px-3 pt-4 md:pt-0">
          <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-baseline">
            <span>{{ countSni }}</span><span class="text-red-600">%</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1">Standar SNI & AZ100</p>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">Kualitas Baja Teruji & Bersertifikasi</p>
        </div>

        <!-- Stat 4: Insan Kencana (1000++) -->
        <div class="flex flex-col items-center text-center px-3 pt-4 md:pt-0">
          <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-baseline">
            <span>{{ countEmployees }}</span><span class="text-red-600">++</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1">Insan Kencana</p>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">Solid, Inovatif, & Berprestasi</p>
        </div>
      </div>
    </section>

    <!-- MAIN CONTENT WRAPPER -->
    <div class="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-16 py-16 sm:py-24 space-y-20 sm:space-y-28">

      <!-- 3. SECTION: ALUR REKRUTMEN (Alternating Central Timeline) -->
      <section id="alur-rekrutmen" class="space-y-12 scroll-mt-24">
        <!-- Section Header -->
        <div class="text-center max-w-3xl mx-auto space-y-3">
          <div class="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-red-600 bg-red-50 px-4 py-1.5 rounded-full border border-red-200 shadow-xs">
            <span class="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
            <span>Alur Rekrutmen Kencana</span>
          </div>
          <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Bagaimana cara menjadi bagian dari kami
          </h2>
          <p class="text-xs sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Bergabung dengan <span class="font-bold text-red-600">KENCANA</span> dan temukan tempat untuk bertumbuh! Lihat proses aplikasi kami di bawah. Jika anda memiliki bakat yang kami butuhkan, kami akan segera menerima Anda!
          </p>
        </div>

        <!-- TIMELINE CONTAINER -->
        <div class="relative max-w-4xl mx-auto px-4 sm:px-6">
          <!-- Central Vertical Line (Desktop: exact center; Mobile: left-aligned at 32px) -->
          <div class="absolute left-8 md:left-1/2 top-6 bottom-10 w-0.5 -translate-x-1/2 bg-slate-200 -z-0">
            <!-- Animated Flowing Gradient Light Bar on the Track -->
            <div class="sticky top-1/2 -translate-y-1/2 w-1.5 h-28 -ml-0.5 bg-gradient-to-b from-transparent via-red-500 to-transparent rounded-full blur-[1px] animate-pulse"></div>
          </div>

          <!-- 9 Alternating Timeline Items -->
          <div class="space-y-10 md:space-y-14 relative z-10">
            <div 
              v-for="item in recruitmentTimeline" 
              :key="item.step"
              class="relative flex flex-col md:flex-row items-start md:items-center group"
              :class="item.side === 'left' ? 'md:flex-row-reverse' : ''"
            >
              <!-- 1. EMPTY OPPOSITE HALF (Desktop only for alternating balance) -->
              <div class="hidden md:block md:w-1/2"></div>

              <!-- 2. CENTER ICON NODE ON THE VERTICAL LINE -->
              <div class="absolute left-8 md:left-1/2 -translate-x-1/2 z-20 flex items-center justify-center">
                <div class="relative flex items-center justify-center">
                  <!-- Subtle Ambient Ping Ring on Hover -->
                  <span class="absolute w-12 h-12 rounded-full bg-red-500/0 group-hover:bg-red-500/15 group-hover:animate-ping transition-all duration-300 pointer-events-none"></span>
                  
                  <!-- Circle Icon Node -->
                  <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border-2 border-red-500 text-red-600 shadow-md flex items-center justify-center group-hover:scale-115 group-hover:bg-red-600 group-hover:text-white group-hover:border-red-600 group-hover:shadow-lg group-hover:shadow-red-500/25 transition-all duration-300">
                    <component :is="item.icon" class="w-5 h-5 transition-transform duration-300 group-hover:rotate-6" />
                  </div>
                </div>
              </div>

              <!-- 3. TIMELINE CARD CONTAINER (Alternating Left / Right) -->
              <div 
                class="w-full pl-16 md:pl-0 md:w-1/2"
                :class="item.side === 'left' ? 'md:pr-10' : 'md:pl-10'"
              >
                <!-- Card Component -->
                <div 
                  class="relative bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-6 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl group-hover:border-red-400 overflow-hidden"
                  :class="item.step === 9 ? 'border-red-300 bg-gradient-to-br from-white via-red-50/20 to-white' : ''"
                >
                  <!-- Top Hover Accent Line -->
                  <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  <div class="space-y-3">
                    <!-- Top Info Pill -->
                    <div class="flex items-center justify-between">
                      <div class="flex items-center space-x-2">
                        <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-red-50 text-red-600 border border-red-200">
                          Tahap {{ item.stepNum }}
                        </span>
                        <span class="text-[11px] font-medium text-slate-400">
                          {{ item.phase }}
                        </span>
                      </div>
                      <span v-if="item.step === 9" class="text-xs font-bold text-red-600 flex items-center space-x-1">
                        <Sparkles class="w-3.5 h-3.5 text-amber-500 animate-spin" style="animation-duration: 4s;" />
                        <span>Resmi Diterima! 🎉</span>
                      </span>
                    </div>

                    <!-- Step Title -->
                    <h3 class="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-red-600 transition-colors leading-snug">
                      {{ item.title }}
                    </h3>

                    <!-- Step Description -->
                    <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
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
                        class="text-[11px] font-bold text-red-600 hover:text-red-700 flex items-center space-x-1 transition-colors cursor-pointer"
                      >
                        <span>{{ expandedTips.includes(item.step) ? 'Tutup Panduan' : 'Tips Sukses HR' }}</span>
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
                        <span>Panduan dari Tim HRD:</span>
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
        <div class="text-center pt-6">
          <a 
            href="#posisi-terbuka"
            class="inline-flex items-center space-x-2 px-7 py-3.5 rounded-xl font-bold text-sm text-white shadow-lg hover:shadow-red-600/30 transition-all duration-300 hover:scale-[1.02]"
            style="background: linear-gradient(135deg, #FF2E2E 0%, #C60505 100%);"
          >
            <span>Mulai Perjalanan Karir Anda Sekarang</span>
            <ArrowRight class="w-4 h-4" />
          </a>
        </div>
      </section>

      <!-- 4. SECTION: LOWONGAN PEKERJAAN TERBUKA (#posisi-terbuka) -->
      <section id="posisi-terbuka" class="space-y-10 scroll-mt-28">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-6">
          <div class="space-y-2">
            <div class="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
              <span>Kesempatan Karir Aktif</span>
            </div>
            <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Kami Memiliki Posisi Terbuka Sekarang!
            </h2>
            <p class="text-xs sm:text-sm text-slate-600">
              Menampilkan lowongan resmi untuk posisi kepemimpinan dan operasional di berbagai cabang Kencana di Indonesia.
            </p>
          </div>

          <!-- Total Count Badge -->
          <div class="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm self-start md:self-auto">
            <span>{{ filteredJobs.length }} Posisi Tersedia</span>
          </div>
        </div>

        <!-- Search & Filter Controls Bar -->
        <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
            <!-- Location Filter -->
            <div class="lg:col-span-4">
              <label for="location-filter" class="block text-xs font-bold text-slate-700 mb-1.5">
                Pilih Lokasi Cabang
              </label>
              <div class="relative">
                <select 
                  id="location-filter"
                  v-model="selectedLocation"
                  class="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-red-500 focus:bg-white transition-all shadow-inner"
                >
                  <option value="All">Semua Lokasi Cabang</option>
                  <option v-for="loc in locations" :key="loc" :value="loc">
                    Area {{ loc }}
                  </option>
                </select>
                <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <!-- Department Filter -->
            <div class="lg:col-span-4">
              <label for="dept-filter" class="block text-xs font-bold text-slate-700 mb-1.5">
                Departemen / Divisi
              </label>
              <div class="relative">
                <select 
                  id="dept-filter"
                  v-model="selectedDepartment"
                  class="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-red-500 focus:bg-white transition-all shadow-inner"
                >
                  <option value="All">Semua Departemen</option>
                  <option v-for="dept in departments" :key="dept" :value="dept">
                    {{ dept }}
                  </option>
                </select>
                <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <!-- Keyword Search -->
            <div class="lg:col-span-4">
              <label for="job-search" class="block text-xs font-bold text-slate-700 mb-1.5">
                Cari Kata Kunci
              </label>
              <div class="relative">
                <input 
                  id="job-search"
                  v-model="searchQuery"
                  type="text"
                  placeholder="Cari posisi, kualifikasi..."
                  class="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-all shadow-inner placeholder:text-slate-400"
                />
                <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        <!-- 3-COLUMN JOB CARDS GRID (MAX 6 PER HALAMAN) -->
        <div v-if="filteredJobs.length > 0" class="space-y-8">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div 
              v-for="job in paginatedJobs" 
              :key="job.id"
              class="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-sm hover:shadow-2xl hover:border-red-300 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
              @click="openJobModal(job)"
            >
              <!-- Glowing Top Accent Line on Hover -->
              <div class="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-600 via-rose-500 to-red-600 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              <div class="space-y-4">
                <!-- Department Tag & Contract Type -->
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
                    {{ job.department }}
                  </span>
                  <span class="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                    {{ job.type }}
                  </span>
                </div>

                <!-- Title -->
                <div>
                  <h3 class="text-base sm:text-[18px] font-extrabold text-slate-900 group-hover:text-red-600 transition-colors uppercase tracking-tight leading-snug">
                    {{ job.title }}
                  </h3>
                </div>

                <!-- Location & Info Specs -->
                <div class="space-y-2 text-xs text-slate-600 pt-1">
                  <div class="flex items-center space-x-2">
                    <MapPin class="w-4 h-4 text-red-500 shrink-0" />
                    <span class="font-medium text-slate-700">Penempatan: {{ job.location }}</span>
                  </div>
                  <div class="flex items-center space-x-2">
                    <Building2 class="w-4 h-4 text-slate-400 shrink-0" />
                    <span>PT Kencana Maju Bersama</span>
                  </div>
                </div>

                <!-- Brief Qualification Highlights (Safe rendering) -->
                <div class="pt-2 border-t border-slate-100">
                  <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Kualifikasi Utama:</p>
                  <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {{ Array.isArray(job.requirements) ? job.requirements.slice(0, 2).join(' • ') : '' }}
                  </p>
                </div>
              </div>

              <!-- Card Bottom Action -->
              <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <button 
                  type="button"
                  class="inline-flex items-center space-x-1.5 text-xs font-bold text-red-600 group-hover:text-red-700 transition-colors"
                >
                  <span>Lihat Detail & Lamar</span>
                  <span class="group-hover:translate-x-1.5 transition-transform duration-300">→</span>
                </button>
                <span class="text-[11px] text-slate-400 font-medium">Buka Portal</span>
              </div>
            </div>
          </div>

          <!-- ========== PAGINATION CONTROLS (MAX 6 ITEMS PER PAGE) ========== -->
          <div 
            v-if="totalPages > 1" 
            class="pt-6 pb-2 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <!-- Counter text -->
            <p class="text-xs text-slate-500 font-medium order-2 sm:order-1">
              Menampilkan <span class="font-bold text-slate-900">{{ startItem }} - {{ endItem }}</span> dari <span class="font-bold text-slate-900">{{ filteredJobs.length }}</span> posisi lowongan
            </p>

            <!-- Buttons Group -->
            <div class="inline-flex items-center gap-1.5 order-1 sm:order-2">
              <!-- First Page -->
              <button
                v-if="currentPage > 3 && totalPages > 5"
                type="button"
                @click="goToPage(1)"
                class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                title="Halaman Pertama"
              >
                <ChevronsLeft class="w-4 h-4" />
              </button>

              <!-- Previous Page -->
              <button
                type="button"
                @click="goToPage(currentPage - 1)"
                :disabled="currentPage === 1"
                class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                title="Halaman Sebelumnya"
              >
                <ChevronLeft class="w-4 h-4" />
              </button>

              <!-- Numbered Page Buttons -->
              <button
                v-for="page in visiblePageNumbers"
                :key="page"
                type="button"
                @click="goToPage(page)"
                class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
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
                class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                title="Halaman Berikutnya"
              >
                <ChevronRight class="w-4 h-4" />
              </button>

              <!-- Last Page -->
              <button
                v-if="currentPage < totalPages - 2 && totalPages > 5"
                type="button"
                @click="goToPage(totalPages)"
                class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
                title="Halaman Terakhir"
              >
                <ChevronsRight class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Empty Results Message -->
        <div v-else class="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <Briefcase class="w-12 h-12 text-slate-300 mx-auto" />
          <h3 class="text-base font-bold text-slate-800">Tidak ada lowongan yang cocok dengan kriteria pencarian</h3>
          <p class="text-xs text-slate-500 max-w-sm mx-auto">
            Coba setel kembali filter lokasi atau kata kunci pencarian untuk melihat seluruh posisi yang tersedia.
          </p>
          <button 
            type="button"
            @click="selectedLocation = 'All'; selectedDepartment = 'All'; searchQuery = ''"
            class="px-5 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
          >
            Reset Semua Filter
          </button>
        </div>
      </section>



    </div>

    <!-- 6. INTERACTIVE JOB APPLICATION & DETAIL MODAL -->
    <Transition name="modal-fade">
      <div 
        v-if="isModalOpen && activeJob" 
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto"
        @click.self="closeModal"
      >
        <div 
          class="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200"
        >
          <!-- Modal Header -->
          <div class="p-6 sm:p-7 border-b border-slate-200 flex items-start justify-between bg-slate-50/80">
            <div class="space-y-2 pr-6">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
                  {{ activeJob.type }}
                </span>
                <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 flex items-center gap-1">
                  <MapPin class="w-3 h-3 text-red-600" />
                  {{ activeJob.location }}
                </span>
                <span class="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {{ activeJob.department }}
                </span>
              </div>
              <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 uppercase tracking-tight">
                {{ activeJob.title }}
              </h2>
            </div>
            <button 
              type="button" 
              @click="closeModal"
              class="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-transform duration-200 hover:rotate-90 cursor-pointer"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 sm:p-8 overflow-y-auto space-y-8">
            <!-- Submission Success State -->
            <div v-if="submitSuccess" class="py-12 text-center space-y-4">
              <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-lg animate-bounce">
                <Check class="w-8 h-8" />
              </div>
              <div class="space-y-1">
                <h3 class="text-2xl font-extrabold text-slate-900">Lamaran Anda Telah Berhasil Terkirim!</h3>
                <p class="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Terima kasih telah mengajukan lamaran untuk posisi <strong>{{ activeJob.title }}</strong>. Tim Rekrutmen Kencana akan meninjau kualifikasi Anda dan menghubungi Anda bila memenuhi kriteria.
                </p>
              </div>
              <button 
                type="button" 
                @click="closeModal"
                class="mt-4 px-7 py-3 rounded-full text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-md transition-colors cursor-pointer"
              >
                Tutup Jendela
              </button>
            </div>

            <!-- Split Content: Requirements & Application Form -->
            <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <!-- Left Column: Requirements & Job Details -->
              <div class="lg:col-span-6 space-y-5">
                <!-- Meta Info Badges (Salary, Education, Deadline) -->
                <div v-if="activeJob.salary_range || activeJob.education_level || activeJob.deadline" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3.5 bg-white rounded-2xl border border-slate-200 text-xs shadow-xs">
                  <div v-if="activeJob.salary_range">
                    <span class="text-[10px] text-slate-400 block font-medium">Kisaran Gaji:</span>
                    <span class="font-bold text-emerald-700">{{ activeJob.salary_range }}</span>
                  </div>
                  <div v-if="activeJob.education_level">
                    <span class="text-[10px] text-slate-400 block font-medium">Pendidikan:</span>
                    <span class="font-bold text-slate-800">{{ activeJob.education_level }}</span>
                  </div>
                  <div v-if="activeJob.deadline">
                    <span class="text-[10px] text-slate-400 block font-medium">Batas Waktu:</span>
                    <span class="font-bold text-red-600">{{ activeJob.deadline }}</span>
                  </div>
                </div>

                <!-- Description / Gambaran Umum -->
                <div v-if="activeJob.description" class="space-y-1.5">
                  <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Deskripsi Pekerjaan:
                  </h4>
                  <p class="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-white p-3.5 rounded-2xl border border-slate-100">
                    {{ activeJob.description }}
                  </p>
                </div>

                <!-- Responsibilities / Tanggung Jawab -->
                <div v-if="activeJob.responsibilities && activeJob.responsibilities.length > 0" class="space-y-1.5">
                  <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Tanggung Jawab Utama:
                  </h4>
                  <ul class="space-y-2 bg-white p-3.5 rounded-2xl border border-slate-100">
                    <li 
                      v-for="(resp, idx) in activeJob.responsibilities" 
                      :key="idx" 
                      class="flex items-start space-x-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0 mt-2"></span>
                      <span>{{ resp }}</span>
                    </li>
                  </ul>
                </div>

                <!-- Requirements / Kualifikasi -->
                <div>
                  <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    {{ activeJob.intro || 'Kualifikasi tenaga kerja yang kami butuhkan:' }}
                  </h4>
                  <ul class="space-y-2.5 bg-white p-3.5 rounded-2xl border border-slate-100">
                    <li 
                      v-for="(req, idx) in activeJob.requirements" 
                      :key="idx" 
                      class="flex items-start space-x-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{{ req }}</span>
                    </li>
                  </ul>
                </div>

                <!-- Benefits & Fasilitas -->
                <div v-if="activeJob.benefits && activeJob.benefits.length > 0" class="space-y-1.5">
                  <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Benefit &amp; Fasilitas:
                  </h4>
                  <ul class="space-y-2 bg-white p-3.5 rounded-2xl border border-slate-100">
                    <li 
                      v-for="(ben, idx) in activeJob.benefits" 
                      :key="idx" 
                      class="flex items-start space-x-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <Sparkles class="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{{ ben }}</span>
                    </li>
                  </ul>
                </div>

                <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                  <p class="font-bold">Maklumat Bebas Biaya:</p>
                  <p>Seluruh proses seleksi penerimaan karyawan di PT Kencana Maju Bersama tidak memungut biaya apapun.</p>
                </div>
              </div>

              <!-- Right Column: Application Form -->
              <div class="lg:col-span-6 bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200 space-y-4">
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900">
                  Formulir Lamaran Kerja
                </h4>

                <form @submit.prevent="submitApplication" class="space-y-4">
                  <!-- Full Name -->
                  <div>
                    <label for="applicant-name" class="block text-xs font-bold text-slate-700 mb-1">
                      Nama Lengkap <span class="text-red-500">*</span>
                    </label>
                    <input 
                      id="applicant-name"
                      v-model="formState.fullName"
                      type="text" 
                      required
                      placeholder="Contoh: Budi Santoso"
                      class="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500 shadow-inner"
                    />
                  </div>

                  <!-- Email -->
                  <div>
                    <label for="applicant-email" class="block text-xs font-bold text-slate-700 mb-1">
                      Alamat Email <span class="text-red-500">*</span>
                    </label>
                    <input 
                      id="applicant-email"
                      v-model="formState.email"
                      type="email" 
                      required
                      placeholder="nama@email.com"
                      class="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500 shadow-inner"
                    />
                  </div>

                  <!-- Phone / WhatsApp -->
                  <div>
                    <label for="applicant-phone" class="block text-xs font-bold text-slate-700 mb-1">
                      Nomor Telepon / WhatsApp <span class="text-red-500">*</span>
                    </label>
                    <input 
                      id="applicant-phone"
                      v-model="formState.phone"
                      type="tel" 
                      required
                      placeholder="081234567890"
                      class="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500 shadow-inner"
                    />
                  </div>

                  <!-- Bio / Message -->
                  <div>
                    <label for="applicant-bio" class="block text-xs font-bold text-slate-700 mb-1">
                      Deskripsi Singkat / Pengantar
                    </label>
                    <textarea 
                      id="applicant-bio"
                      v-model="formState.bio"
                      rows="3"
                      placeholder="Tuliskan ringkasan pengalaman dan motivasi Anda..."
                      class="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500 shadow-inner"
                    ></textarea>
                  </div>

                  <!-- File Upload -->
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">
                      Unggah CV / Resume (.pdf / .doc) <span class="text-red-500">*</span>
                    </label>
                    <div class="relative border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-red-500 transition-colors bg-white cursor-pointer group">
                      <input 
                        type="file" 
                        accept=".pdf,.doc,.docx" 
                        :required="!formState.cvFileName"
                        class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        @change="handleFileUpload"
                      />
                      <UploadCloud class="w-5 h-5 text-slate-400 group-hover:text-red-500 group-hover:scale-110 transition-all mx-auto mb-1" />
                      <p class="text-xs text-slate-600 font-medium">
                        {{ formState.cvFileName || 'Klik untuk memilih berkas CV (Maksimal 2MB)' }}
                      </p>
                    </div>
                  </div>

                  <!-- Consent Checkbox -->
                  <div class="flex items-start space-x-2 pt-1">
                    <input 
                      id="consent" 
                      v-model="formState.agreed"
                      type="checkbox" 
                      required
                      class="mt-0.5 rounded border-slate-300 text-red-600 focus:ring-red-500 cursor-pointer"
                    />
                    <label for="consent" class="text-[11px] text-slate-600 leading-tight cursor-pointer">
                      Saya menyatakan seluruh data yang saya masukkan adalah benar dan siap mengikuti rangkaian seleksi rekrutmen.
                    </label>
                  </div>

                  <!-- Submit Button -->
                  <div class="pt-2">
                    <button 
                      type="submit"
                      :disabled="isSubmitting || !formState.agreed"
                      class="w-full bg-[#060606] hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs py-3.5 px-6 rounded-full transition-all flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-95 cursor-pointer"
                    >
                      <span v-if="isSubmitting">Mengirimkan Lamaran...</span>
                      <span v-else>Kirim Lamaran</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Modal Peringatan Data Belum Lengkap -->
    <CareerIncompleteModal v-model="isIncompleteModalOpen" :items="incompleteItemsList" />
  </div>
</template>

<style scoped>
/* Modal bounce and blur transition */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
.modal-fade-enter-from .animate-in,
.modal-fade-leave-to .animate-in {
  transform: scale(0.96);
  opacity: 0;
}
</style>