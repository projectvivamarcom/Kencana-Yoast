<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Briefcase,
  MapPin,
  Clock,
  Building2,
  CheckCircle2,
  Check,
  ArrowRight,
  ArrowLeft,
  Share2,
  Copy,
  AlertCircle,
  Info,
  User,
  FileText,
  ExternalLink,
  ShieldCheck,
  Award,
  Users,
  ChevronRight,
  Sparkles,
  Send,
  Calendar,
  GraduationCap
} from 'lucide-vue-next'
import { useCareers } from '~/composables/useCareers'
import { useCareerProfile } from '~/composables/useCareerProfile'
import { useMemberAuth } from '~/composables/useMemberAuth'
import { useI18n } from '~/composables/useI18n'
import CareerIncompleteModal from '~/components/career/CareerIncompleteModal.vue'

definePageMeta({ 
  layout: 'default',
  alias: ['/jobs/:slug']
})

const { t, locale } = useI18n()

const route = useRoute()
const router = useRouter()
const slug = computed(() => (route.params.slug as string) || '')

const { jobs, fetchLiveJobs, incrementView, isFetchingJobs, hasFetched } = useCareers()
const { isLoggedIn, user, openAuthModal, initAuth } = useMemberAuth()
const {
  profile,
  fetchProfile,
  submitApplication,
  fetchApplications,
  getPhotoUrl,
  isLoading: isProfileLoading
} = useCareerProfile()

// Safe helper functions defined directly to prevent any HMR cache mismatch
const getJobById = (idOrSlug: string) => {
  if (!idOrSlug) return undefined
  const clean = decodeURIComponent(String(idOrSlug)).trim().toLowerCase()
  return jobs.find(j => 
    String(j.id).toLowerCase() === clean || 
    String((j as any).slug || '').toLowerCase() === clean ||
    String((j as any).raw_id || '').toLowerCase() === clean
  )
}

onMounted(() => {
  fetchLiveJobs()
  if (slug.value) {
    incrementView(slug.value)
  }
})

const getSimilarJobs = (currentId: string, limit = 3) => {
  const current = getJobById(currentId)
  const list = jobs.filter(j => String(j.id).toLowerCase() !== String(currentId).toLowerCase())
  if (!current) return list.slice(0, limit)
  return list.sort((a, b) => {
    if (a.department === current.department && b.department !== current.department) return -1
    if (b.department === current.department && a.department !== current.department) return 1
    return 0
  }).slice(0, limit)
}

// Current Job Data
const job = computed(() => getJobById(slug.value))
const isJobLoading = computed(() => !job.value && (!hasFetched.value || isFetchingJobs.value))
const similarJobs = computed(() => getSimilarJobs(slug.value, 3))


const formattedDeadline = computed(() => {
  if (!job.value?.deadline) return ''
  try {
    const d = new Date(job.value.deadline)
    if (isNaN(d.getTime())) return job.value.deadline
    return d.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return job.value.deadline
  }
})

// Sanitize job description: remove literal \r\n text & strip data-* attributes
const formattedDescription = computed(() => {
  let html = job.value?.description || ''
  if (!html) return ''

  // 1. Remove literal escaped sequences (stored as \\r\\n or \\n in DB)
  html = html.replace(/\\r\\n/g, '')
  html = html.replace(/\\n/g, '')
  html = html.replace(/\\r/g, '')

  // 2. Strip data-start and data-end attributes from all tags
  html = html.replace(/\s+data-start="[^"]*"/g, '')
  html = html.replace(/\s+data-end="[^"]*"/g, '')

  // 3. Remove empty paragraphs left over
  html = html.replace(/<p[^>]*>\s*<\/p>/g, '')

  return html
})

// Expired detection
const isJobExpired = computed(() => {
  if (job.value?.is_expired) return true
  if (job.value?.deadline) {
    const d = new Date(job.value.deadline)
    d.setHours(23, 59, 59, 999)
    if (d < new Date()) return true
  }
  return false
})

// Application State
const isSubmitting = ref(false)
const submitSuccess = ref(false)
const hasApplied = ref(false)
const userNotes = ref('')
const agreedDeclaration = ref(false)
const isIncompleteModalOpen = ref(false)

// Toast State
const toast = ref<{ show: boolean; type: 'success' | 'info' | 'error'; message: string }>({
  show: false,
  type: 'success',
  message: ''
})
let toastTimer: any = null

const showToast = (type: 'success' | 'info' | 'error', message: string) => {
  if (toastTimer) clearTimeout(toastTimer)
  toast.value = { show: true, type, message }
  toastTimer = setTimeout(() => {
    toast.value.show = false
  }, 3500)
}

// Incomplete Items
const incompleteItemsList = computed(() => {
  const raw = profile.value?.incomplete_sections || [
    'Data Diri',
    'Data Diri -> Foto Profil',
    'Data Pendidikan',
    'Data Hubungan Keluarga',
    'Data Pengalaman',
    'Data Kesehatan',
    'Informasi Tambahan & Berkas'
  ]
  if (locale.value === 'en') {
    const mapEn: Record<string, string> = {
      'Data Diri': 'Personal Info',
      'Data Diri -> Foto Profil': 'Personal Info -> Profile Photo',
      'Data Pendidikan': 'Education History',
      'Data Hubungan Keluarga': 'Family Information',
      'Data Pengalaman': 'Work Experience',
      'Data Kesehatan': 'Health Data',
      'Informasi Tambahan & Berkas': 'Additional Info & Documents'
    }
    return raw.map(item => mapEn[item] || item)
  }
  return raw
})

// Check if user already applied to this specific job
const checkAlreadyApplied = async () => {
  if (!isLoggedIn.value) return
  try {
    const res = await fetchApplications()
    if (res?.data && Array.isArray(res.data)) {
      const match = res.data.some(app => {
        const titleMatch = app.job_title?.toLowerCase().trim() === job.value?.title?.toLowerCase().trim()
        const idMatch = app.job_posting_id && String(app.job_posting_id) === String(job.value?.id)
        return (titleMatch || idMatch) && app.status !== 'rejected'
      })
      hasApplied.value = match
    }
  } catch {
    // ignore
  }
}

onMounted(async () => {
  initAuth()
  if (isLoggedIn.value) {
    await fetchProfile()
    await checkAlreadyApplied()
  }
  if (slug.value) {
    incrementView(slug.value)
  }
})

watch(isLoggedIn, async (loggedIn) => {
  if (loggedIn) {
    await fetchProfile()
    await checkAlreadyApplied()
  } else {
    hasApplied.value = false
  }
})

// Handle Application Submission
const onApply = async () => {
  if (!isLoggedIn.value) {
    openAuthModal({
      mode: 'login',
      title: locale.value === 'en' ? 'Log in to Apply' : 'Masuk untuk Mengajukan Lamaran',
      subtitle: locale.value === 'en'
        ? `Please log in or register an account first to apply for "${job.value?.title}".`
        : `Silakan masuk atau daftar akun terlebih dahulu untuk melamar posisi "${job.value?.title}".`,
      onSuccess: async () => {
        await fetchProfile()
        await checkAlreadyApplied()
      }
    })
    return
  }

  // Check profile eligibility
  if (!profile.value?.is_eligible_to_apply) {
    isIncompleteModalOpen.value = true
    return
  }

  if (!agreedDeclaration.value) {
    showToast('error', locale.value === 'en' ? 'Please check the declaration checkbox first.' : 'Silakan centang persetujuan kebenaran data terlebih dahulu.')
    return
  }

  isSubmitting.value = true
  try {
    const rawId = (job.value as any)?.raw_id || (typeof job.value?.id === 'number' ? job.value.id : null)
    const res = await submitApplication(rawId, job.value?.title || 'Posisi Karir Kencana', userNotes.value)
    if (res.success) {
      submitSuccess.value = true
      hasApplied.value = true
      showToast('success', locale.value === 'en' ? 'Your application has been submitted to the HR team!' : 'Lamaran Anda berhasil dikirim ke tim HRD!')
    } else {
      if (res.incomplete_sections && res.incomplete_sections.length > 0) {
        isIncompleteModalOpen.value = true
      } else {
        showToast('error', res.message || (locale.value === 'en' ? 'Failed to submit application.' : 'Gagal mengirimkan lamaran.'))
      }
    }
  } catch (err: any) {
    showToast('error', err?.message || (locale.value === 'en' ? 'An error occurred while submitting application.' : 'Terjadi kesalahan saat mengirim lamaran.'))
  } finally {
    isSubmitting.value = false
  }
}

// Share Functionality
const copyJobLink = () => {
  if (process.client) {
    const url = window.location.href
    navigator.clipboard.writeText(url)
    showToast('success', locale.value === 'en' ? 'Job link copied to clipboard!' : 'Tautan lowongan berhasil disalin ke clipboard!')
  }
}

const shareToWhatsapp = () => {
  if (process.client) {
    const url = encodeURIComponent(window.location.href)
    const text = encodeURIComponent(
      locale.value === 'en'
        ? `Career Opportunity at PT Kencana Maju Bersama: ${job.value?.title}. More information: `
        : `Lowongan Kerja di PT Kencana Maju Bersama: ${job.value?.title}. Informasi selengkapnya: `
    )
    const waShareUrl = `https://api.whatsapp.com/send?text=${text}${url}`
    const w = window as any
    w.dataLayer = w.dataLayer || []
    w.dataLayer.push({
      event: 'whatsapp_share_click',
      wa_url: waShareUrl
    })
    window.open(waShareUrl, '_blank', 'noopener')
  }
}

const shareToLinkedin = () => {
  if (process.client) {
    const url = encodeURIComponent(window.location.href)
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank')
  }
}

// Dynamic Responsibilities tailored to position
const roleResponsibilities = computed(() => {
  if (job.value?.responsibilities && Array.isArray(job.value.responsibilities) && job.value.responsibilities.length > 0) {
    return job.value.responsibilities
  }
  const title = job.value?.title?.toLowerCase() || ''
  const isEn = locale.value === 'en'
  if (title.includes('branch manager')) {
    return isEn ? [
      'Lead all branch operations, administration, and governance according to PT Kencana Maju Bersama SOP standards.',
      'Formulate regional sales strategies and lead the sales team to achieve revenue targets and branch business growth.',
      'Expand distribution network of Kencana lightweight steel products to partner stores, agents, and local contractors.',
      'Oversee warehouse inventory management, stock availability, and accurate order delivery schedules to clients.',
      'Maintain strong relationships with key accounts, contractor associations, and relevant stakeholders.',
      'Prepare periodic monthly branch performance reports (sales, operations, finance) to headquarters management.'
    ] : [
      'Memimpin seluruh operasional, administrasi, dan tata kelola kantor cabang sesuai standar SOP PT Kencana Maju Bersama.',
      'Menyusun strategi penjualan wilayah dan memimpin tim sales untuk mencapai target omzet dan pertumbuhan bisnis cabang.',
      'Mengembangkan jaringan distribusi produk baja ringan Kencana ke toko rekanan, agen, dan kontraktor lokal.',
      'Memantau manajemen inventori gudang cabang, ketersediaan stok, dan ketepatan jadwal pengiriman pesanan ke pelanggan.',
      'Membina hubungan baik dengan pelanggan utama, asosiasi kontraktor, serta stakeholder terkait di area penempatan.',
      'Menyusun laporan kinerja bulanan cabang (sales, operasional, keuangan) secara berkala kepada manajemen pusat.'
    ]
  }
  if (title.includes('sales')) {
    return isEn ? [
      'Design and execute market penetration and sales expansion strategies across assigned territories.',
      'Achieve and exceed sales volume and revenue targets set by the company.',
      'Manage and coach sales executive and account manager teams in the field.',
      'Build strategic partnerships with major distributors, property developers, and public works agencies.',
      'Analyze competitor market trends, lightweight steel product demand, and new project opportunities.',
      'Coordinate fulfillment of large project orders with production and logistics teams.'
    ] : [
      'Merancang dan mengeksekusi strategi penetrasi pasar dan ekspansi penjualan produk di area yang ditugaskan.',
      'Mencapai dan melampaui target volume penjualan serta target omzet yang telah ditetapkan perusahaan.',
      'Mengelola dan membina performa tim sales executive dan account manager di lapangan.',
      'Membangun kerja sama strategis dengan distributor besar, pengembang properti, dan dinas pekerjaan umum.',
      'Melakukan analisis tren pasar kompetitor, permintaan produk baja ringan, dan peluang proyek baru.',
      'Mengkoordinasikan pemenuhan pesanan proyek besar bersama tim produksi dan logistik.'
    ]
  }
  return isEn ? [
    'Perform daily duties and responsibilities in accordance with job descriptions and company standard operating procedures.',
    'Coordinate proactively with internal team members and cross-functional departments to ensure operational excellence.',
    'Maintain high standards of work quality, punctuality, and integrity in every assignment.',
    'Deliver periodic task progress reports and actively propose improvement initiatives.',
    'Uphold company cultural values and comply with all occupational health, safety, and workplace regulations.'
  ] : [
    'Menjalankan fungsi dan tugas harian sesuai dengan deskripsi pekerjaan dan standar operasional prosedur perusahaan.',
    'Berkoordinasi aktif dengan rekan tim internal dan lintas departemen untuk memastikan kelancaran operasional.',
    'Menjaga kualitas kerja, ketepatan waktu, dan integritas tinggi dalam setiap penugasan kerja.',
    'Memberikan laporan progres tugas secara berkala dan proaktif memberikan inisiatif perbaikan.',
    'Menjunjung tinggi nilai budaya perusahaan dan mematuhi seluruh peraturan keselamatan serta tata tertib kerja.'
  ]
})

// SEO
useHead({
  title: computed(() => job.value
    ? (locale.value === 'en' ? `${job.value.title} — PT Kencana Maju Bersama Careers` : `${job.value.title} — Karir PT Kencana Maju Bersama`)
    : (locale.value === 'en' ? 'Career Opportunities — PT Kencana Maju Bersama' : 'Lowongan Karir — PT Kencana Maju Bersama')
  ),
  meta: [
    {
      name: 'description',
      content: computed(() => job.value
        ? (locale.value === 'en'
            ? `Career opportunity for ${job.value.title} at PT Kencana Maju Bersama located in ${job.value.location}. Apply now.`
            : `Informasi lowongan kerja ${job.value.title} di PT Kencana Maju Bersama penempatan ${job.value.location}. Daftarkan diri Anda sekarang.`)
        : (locale.value === 'en' ? 'Careers at PT Kencana Maju Bersama.' : 'Karir di PT Kencana Maju Bersama.')
      )
    }
  ]
})

useSeoMeta({
  title: computed(() => job.value ? `${job.value.title} — PT Kencana Maju Bersama` : (locale.value === 'en' ? 'Careers — PT Kencana Maju Bersama' : 'Karir — PT Kencana Maju Bersama')),
  ogTitle: computed(() => job.value ? (locale.value === 'en' ? `Job Opening: ${job.value.title} at KENCANA` : `Lowongan Kerja: ${job.value.title} di KENCANA`) : (locale.value === 'en' ? 'Careers PT Kencana Maju Bersama' : 'Karir PT Kencana Maju Bersama')),
  ogDescription: computed(() => job.value ? (locale.value === 'en' ? `Career opportunity for ${job.value.title} in ${job.value.location}. Join Indonesia's lightweight steel leader.` : `Peluang karir ${job.value.title} penempatan ${job.value.location}. Bergabunglah bersama pelopor baja ringan berstandar SNI.`) : 'KENCANA official careers.'),
  ogImage: '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp'
})
</script>

<template>
  <div class="min-h-screen bg-slate-50/60 pb-20 pt-6">

    <!-- Toast Floating Alert -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="transform -translate-y-4 opacity-0"
        enter-to-class="transform translate-y-0 opacity-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="transform translate-y-0 opacity-100"
        leave-to-class="transform -translate-y-4 opacity-0"
      >
        <div
          v-if="toast.show"
          class="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold max-w-sm backdrop-blur-md"
          :class="[
            toast.type === 'success' ? 'bg-emerald-900/90 text-white border-emerald-700/80' :
            toast.type === 'error' ? 'bg-red-900/90 text-white border-red-700/80' :
            'bg-slate-900/90 text-white border-slate-700/80'
          ]"
        >
          <CheckCircle2 v-if="toast.type === 'success'" class="w-4 h-4 text-emerald-400 shrink-0" />
          <AlertCircle v-else-if="toast.type === 'error'" class="w-4 h-4 text-red-400 shrink-0" />
          <Info v-else class="w-4 h-4 text-slate-300 shrink-0" />
          <span>{{ toast.message }}</span>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal Kelengkapan Data -->
    <CareerIncompleteModal
      v-model="isIncompleteModalOpen"
      :items="incompleteItemsList"
    />

    <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">

      <!-- ════════ TOP BREADCRUMB & BACK ACTION ════════ -->
      <nav class="flex items-center justify-between mb-6 flex-wrap gap-3">
        <ol class="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <li>
            <NuxtLink to="/" class="hover:text-red-600 transition-colors">{{ t('breadcrumb.home') }}</NuxtLink>
          </li>
          <li class="text-slate-300">/</li>
          <li>
            <NuxtLink to="/karir" class="hover:text-red-600 transition-colors">{{ locale === 'en' ? 'Careers & Openings' : 'Karir & Lowongan' }}</NuxtLink>
          </li>
          <li class="text-slate-300">/</li>
          <li class="text-slate-900 font-semibold truncate max-w-[200px] sm:max-w-xs">
            {{ job?.title || (locale === 'en' ? 'Job Details' : 'Detail Lowongan') }}
          </li>
        </ol>

        <NuxtLink
          to="/karir"
          class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 px-3.5 py-1.5 rounded-xl transition-all shadow-xs"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>{{ locale === 'en' ? 'Back to All Openings' : 'Kembali ke Semua Lowongan' }}</span>
        </NuxtLink>
      </nav>

      <!-- ════════ LOADING SKELETON STATE ════════ -->
      <div v-if="isJobLoading" class="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-xl mx-auto shadow-sm my-12 animate-pulse space-y-4">
        <div class="w-14 h-14 bg-slate-100 rounded-2xl mx-auto flex items-center justify-center text-slate-300">
          <Briefcase class="w-7 h-7" />
        </div>
        <div class="h-5 bg-slate-200 rounded-full w-56 mx-auto"></div>
        <div class="h-3.5 bg-slate-100 rounded-full w-72 mx-auto"></div>
        <p class="text-xs text-slate-400 pt-2 font-medium">{{ locale === 'en' ? 'Loading position details...' : 'Memuat rincian posisi lowongan...' }}</p>
      </div>

      <!-- ════════ 404 STATE: JOB NOT FOUND ════════ -->
      <div v-else-if="!job" class="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-xl mx-auto shadow-sm my-12">
        <div class="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 mx-auto mb-4">
          <Briefcase class="w-8 h-8" />
        </div>
        <h2 class="text-xl font-bold text-slate-900 mb-2">{{ locale === 'en' ? 'Job Opening Not Found' : 'Lowongan Tidak Ditemukan' }}</h2>
        <p class="text-xs text-slate-500 mb-6 leading-relaxed">
          {{ locale === 'en' ? 'The job position you are looking for may have been closed or the link is incorrect.' : 'Posisi lowongan kerja yang Anda cari mungkin sudah ditutup atau tautan yang Anda masukkan tidak sesuai.' }}
        </p>
        <NuxtLink
          to="/karir"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-sm"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>{{ locale === 'en' ? 'View All Open Positions' : 'Lihat Semua Lowongan yang Terbuka' }}</span>
        </NuxtLink>
      </div>

      <!-- ════════ MAIN CONTENT: JOB DETAIL ════════ -->
      <template v-else>

        <!-- ════════ HERO JOB HEADER CARD ════════ -->
        <header class="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 lg:p-10 shadow-sm mb-8 relative overflow-hidden">
          <!-- Top Accent Ribbon -->
          <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-red-600 via-rose-500 to-red-600" />

          <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div class="space-y-3.5 max-w-3xl">
              <!-- Badges Row -->
              <div class="flex items-center flex-wrap gap-2">
                <span class="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 border border-red-200/70 px-3 py-1 rounded-full tracking-wider">
                  <Building2 class="w-3 h-3" />
                  {{ job.department }}
                </span>
                <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                  <Clock class="w-3 h-3 text-slate-500" />
                  {{ job.type }}
                </span>
                <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
                  <MapPin class="w-3 h-3 text-red-500" />
                  {{ job.location }}
                </span>
                <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {{ locale === 'en' ? 'Active Recruitment' : 'Perekrutan Aktif' }}
                </span>
              </div>

              <!-- Main Title -->
              <h1 class="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                {{ job.title }}
              </h1>

              <!-- Company Meta Subtitle -->
              <div class="flex items-center flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500 pt-1">
                <div class="flex items-center gap-1.5 font-medium text-slate-700">
                  <Building2 class="w-4 h-4 text-slate-400" />
                  <span>PT Kencana Maju Bersama</span>
                </div>
                <span class="text-slate-300 hidden sm:inline">•</span>
                <div class="flex items-center gap-1.5">
                  <GraduationCap class="w-4 h-4 text-slate-400" />
                  <span>{{ job.education_level || (locale === 'en' ? 'Minimum Bachelor Degree' : 'Pendidikan Minimal S1') }}</span>
                </div>
                <template v-if="job.salary_range">
                  <span class="text-slate-300 hidden sm:inline">•</span>
                  <div class="flex items-center gap-1.5 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-md">
                    <span>{{ locale === 'en' ? 'Salary:' : 'Gaji:' }} {{ job.salary_range }}</span>
                  </div>
                </template>
                <template v-if="job.deadline">
                  <span class="text-slate-300 hidden sm:inline">•</span>
                  <div class="flex items-center gap-1.5 font-semibold text-rose-600 bg-rose-50 border border-rose-200/60 px-2.5 py-0.5 rounded-md">
                    <Calendar class="w-3.5 h-3.5" />
                    <span>{{ locale === 'en' ? 'Deadline:' : 'Batas Waktu:' }} {{ formattedDeadline }}</span>
                  </div>
                </template>
                <span class="text-slate-300 hidden sm:inline">•</span>
                <div class="flex items-center gap-1.5 text-emerald-600 font-semibold">
                  <ShieldCheck class="w-4 h-4" />
                  <span>{{ locale === 'en' ? '100% Free Recruitment (No Fees)' : 'Bebas Biaya Rekrutmen (Gratis)' }}</span>
                </div>
              </div>
            </div>

            <!-- Quick Share Action (Desktop) -->
            <div class="flex items-center gap-2 self-start shrink-0 pt-1">
              <button
                type="button"
                @click="copyJobLink"
                class="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                :title="locale === 'en' ? 'Copy Job Link' : 'Salin Tautan Lowongan'"
              >
                <Copy class="w-3.5 h-3.5" />
                <span class="hidden sm:inline">{{ locale === 'en' ? 'Copy Link' : 'Salin Link' }}</span>
              </button>
              <button
                type="button"
                @click="shareToWhatsapp"
                class="inline-flex items-center justify-center w-9 h-9 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition-colors cursor-pointer border border-emerald-200"
                :title="locale === 'en' ? 'Share to WhatsApp' : 'Bagikan ke WhatsApp'"
              >
                <Share2 class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="shareToLinkedin"
                class="inline-flex items-center justify-center w-9 h-9 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl transition-colors cursor-pointer border border-sky-200"
                :title="locale === 'en' ? 'Share to LinkedIn' : 'Bagikan ke LinkedIn'"
              >
                <ExternalLink class="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <!-- ════════ TWO-COLUMN CONTENT GRID ════════ -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          <!-- ──────────────── LEFT / MAIN COLUMN (7 or 8 Cols) ──────────────── -->
          <main class="lg:col-span-7 xl:col-span-8 space-y-6">

            <!-- Card 0: Deskripsi Pekerjaan -->
            <section v-if="job.description" class="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div class="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <div class="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <FileText class="w-5 h-5" />
                </div>
                <div>
                  <h2 class="text-base sm:text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Job Description' : 'Deskripsi Pekerjaan' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Overview of the role and objective of this position:' : 'Ringkasan peran dan tujuan posisi ini:' }}</p>
                </div>
              </div>

              <div 
                class="job-rich-description text-xs sm:text-sm text-slate-700 leading-relaxed font-medium bg-slate-50/70 p-4 sm:p-5 rounded-2xl border border-slate-100"
                v-html="formattedDescription"
              ></div>
            </section>

            <!-- Card 1: Kualifikasi & Persyaratan -->
            <section class="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div class="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6">
                <div class="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 class="w-5 h-5" />
                </div>
                <div>
                  <h2 class="text-base sm:text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Job Qualifications' : 'Kualifikasi Tenaga Kerja' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Criteria and requirements for this position:' : 'Kriteria dan persyaratan yang dibutuhkan untuk posisi ini:' }}</p>
                </div>
              </div>

              <div class="space-y-3">
                <div
                  v-for="(req, idx) in job.requirements"
                  :key="idx"
                  class="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-colors group"
                >
                  <span class="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check class="w-3 h-3 stroke-[2.5]" />
                  </span>
                  <p class="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {{ req }}
                  </p>
                </div>
              </div>
            </section>

            <!-- Card 2: Tanggung Jawab Utama -->
            <section class="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div class="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6">
                <div class="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Briefcase class="w-5 h-5" />
                </div>
                <div>
                  <h2 class="text-base sm:text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Key Roles & Responsibilities' : 'Peran & Tanggung Jawab Utama' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'General overview of the scope of work you will manage:' : 'Gambaran umum lingkup pekerjaan yang akan Anda kelola:' }}</p>
                </div>
              </div>

              <div class="space-y-3">
                <div
                  v-for="(resp, idx) in roleResponsibilities"
                  :key="idx"
                  class="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <span class="font-mono text-xs font-bold text-slate-400 bg-white border border-slate-200 w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    {{ idx + 1 }}
                  </span>
                  <p class="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {{ resp }}
                  </p>
                </div>
              </div>
            </section>

            <!-- Card 3: Fasilitas & Keuntungan Berkarir -->
            <section class="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div class="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6">
                <div class="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Award class="w-5 h-5" />
                </div>
                <div>
                  <h2 class="text-base sm:text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Career Benefits at KENCANA' : 'Keuntungan Berkarir di KENCANA' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Benefits and facilities supporting employee welfare:' : 'Benefit dan fasilitas yang mendukung kesejahteraan karyawan:' }}</p>
                </div>
              </div>

              <!-- Specific Position Benefits -->
              <div v-if="job.benefits && job.benefits.length > 0" class="mb-5 space-y-2">
                <h3 class="text-xs font-bold text-slate-700 tracking-wider mb-2">{{ locale === 'en' ? 'Specific Position Benefits:' : 'Benefit Spesifik Posisi:' }}</h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div 
                    v-for="(ben, idx) in job.benefits" 
                    :key="idx"
                    class="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-950 font-medium"
                  >
                    <Sparkles class="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{{ ben }}</span>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-start gap-3">
                  <div class="w-8 h-8 rounded-xl bg-red-100/70 text-red-600 flex items-center justify-center shrink-0 font-bold text-xs">
                    Rp
                  </div>
                  <div>
                    <h3 class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Competitive Compensation' : 'Kompensasi Kompetitif' }}</h3>
                    <p class="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      {{ locale === 'en' ? 'Base salary, positional allowances, and performance incentive bonuses.' : 'Gaji pokok, tunjangan jabatan, serta insentif reward pencapaian target.' }}
                    </p>
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-start gap-3">
                  <div class="w-8 h-8 rounded-xl bg-emerald-100/70 text-emerald-700 flex items-center justify-center shrink-0">
                    <ShieldCheck class="w-4 h-4" />
                  </div>
                  <div>
                    <h3 class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Comprehensive BPJS Coverage' : 'Jaminan BPJS Lengkap' }}</h3>
                    <p class="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      {{ locale === 'en' ? 'BPJS Healthcare and BPJS Employment protection (JKK, JKM, JHT, JP).' : 'Perlindungan BPJS Kesehatan dan BPJS Ketenagakerjaan (JKK, JKM, JHT, JP).' }}
                    </p>
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-start gap-3">
                  <div class="w-8 h-8 rounded-xl bg-sky-100/70 text-sky-700 flex items-center justify-center shrink-0">
                    <Sparkles class="w-4 h-4" />
                  </div>
                  <div>
                    <h3 class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Training & Development' : 'Pelatihan & Pengembangan' }}</h3>
                    <p class="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      {{ locale === 'en' ? 'Continuous competency and leadership development programs.' : 'Program pengembangan kompetensi dan kepemimpinan berkelanjutan.' }}
                    </p>
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-start gap-3">
                  <div class="w-8 h-8 rounded-xl bg-purple-100/70 text-purple-700 flex items-center justify-center shrink-0">
                    <Building2 class="w-4 h-4" />
                  </div>
                  <div>
                    <h3 class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Network of 65+ Branches' : 'Jaringan 65+ Cabang' }}</h3>
                    <p class="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      {{ locale === 'en' ? 'Career opportunities in Indonesia\'s largest lightweight steel pioneer company.' : 'Kesempatan berkarir di perusahaan pelopor baja ringan terbesar nasional.' }}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <!-- Card 4: Alur Proses Rekrutmen -->
            <section class="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div class="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6">
                <div class="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Users class="w-5 h-5" />
                </div>
                <div>
                  <h2 class="text-base sm:text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Recruitment Process Stages' : 'Tahapan Alur Rekrutmen' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Hiring selection stages at Kencana:' : 'Rangkaian seleksi penerimaan karyawan di Kencana:' }}</p>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 relative">
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center space-y-1.5">
                  <span class="inline-flex w-7 h-7 rounded-full bg-red-600 text-white text-xs font-bold items-center justify-center mx-auto shadow-xs">1</span>
                  <div class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Application' : 'Pendaftaran' }}</div>
                  <div class="text-[11px] text-slate-500">{{ locale === 'en' ? 'Submit your career profile via portal' : 'Kirim profil karir Anda melalui sistem' }}</div>
                </div>
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center space-y-1.5">
                  <span class="inline-flex w-7 h-7 rounded-full bg-slate-700 text-white text-xs font-bold items-center justify-center mx-auto shadow-xs">2</span>
                  <div class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Screening' : 'Screening' }}</div>
                  <div class="text-[11px] text-slate-500">{{ locale === 'en' ? 'Document & profile qualification review' : 'Seleksi berkas & kualifikasi profil' }}</div>
                </div>
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center space-y-1.5">
                  <span class="inline-flex w-7 h-7 rounded-full bg-slate-700 text-white text-xs font-bold items-center justify-center mx-auto shadow-xs">3</span>
                  <div class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Interview' : 'Wawancara' }}</div>
                  <div class="text-[11px] text-slate-500">{{ locale === 'en' ? 'HR & Division Head interviews' : 'Interview HR & Pimpinan Divisi' }}</div>
                </div>
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center space-y-1.5">
                  <span class="inline-flex w-7 h-7 rounded-full bg-emerald-600 text-white text-xs font-bold items-center justify-center mx-auto shadow-xs">4</span>
                  <div class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Offering' : 'Offering' }}</div>
                  <div class="text-[11px] text-slate-500">{{ locale === 'en' ? 'Job offer & formal onboarding' : 'Penawaran kerja & Onboarding resmi' }}</div>
                </div>
              </div>
            </section>

            <!-- Card 5: Maklumat Bebas Biaya (Anti-Penipuan) -->
            <section class="bg-amber-50/80 border border-amber-200/90 rounded-3xl p-6 sm:p-7 flex items-start gap-4">
              <div class="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck class="w-5 h-5" />
              </div>
              <div class="space-y-1 text-xs text-amber-900 leading-relaxed">
                <p v-if="locale === 'en'">
                  All recruitment and candidate selection processes at <strong>PT Kencana Maju Bersama</strong> never charge any fees whatsoever (100% free of charge).
                </p>
                <p v-else>
                  Seluruh proses rekrutmen dan seleksi calon karyawan di <strong>PT Kencana Maju Bersama</strong> tidak pernah memungut biaya apapun (bebas biaya 100%).
                </p>
                <p class="text-[11px] text-amber-800 pt-1 font-medium">
                  {{ locale === 'en' ? 'Please beware of any recruitment fraud or scams impersonating Kencana management.' : 'Harap berhati-hati terhadap segala bentuk penipuan yang mengatasnamakan manajemen Kencana.' }}
                </p>
              </div>
            </section>

          </main>

          <!-- ──────────────── RIGHT COLUMN (STICKY APPLICATION CARD) ──────────────── -->
          <aside class="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-5">

            <!-- ════════ CARD LAMAR PEKERJAAN ════════ -->
            <div class="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm">

              <div class="border-b border-slate-100 pb-4 mb-5">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-[11px] font-bold text-red-600 tracking-wider">{{ locale === 'en' ? 'Job Application' : 'Aplikasi Lamaran' }}</span>
                  <span class="text-[11px] font-bold text-slate-400">{{ locale === 'en' ? 'Official Portal' : 'Portal Resmi KMB' }}</span>
                </div>
                <h3 class="text-lg font-extrabold text-slate-900">{{ locale === 'en' ? 'Submission Form' : 'Formulir Pengajuan' }}</h3>
                <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Apply for this position with your career profile' : 'Lamar posisi ini dengan profil karir Anda' }}</p>
              </div>

              <!-- ─── CASE 0: JIKA LOWONGAN TELAH DITUTUP / KEDALUWARSA ─── -->
              <div v-if="isJobExpired" class="space-y-4 text-center py-4">
                <div class="w-14 h-14 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
                  <Clock class="w-7 h-7" />
                </div>
                <div>
                  <h4 class="text-base font-bold text-slate-900">{{ locale === 'en' ? 'Application Period Closed' : 'Pendaftaran Telah Ditutup' }}</h4>
                  <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                    {{ locale === 'en' ? `The opening for ${job?.title} has passed its application deadline and is no longer accepting submissions.` : `Lowongan untuk posisi ${job?.title} telah melewati batas waktu pendaftaran (deadline) dan tidak lagi menerima aplikasi baru.` }}
                  </p>
                </div>
                <div class="pt-2">
                  <NuxtLink
                    to="/karir"
                    class="block w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors text-center shadow-xs"
                  >
                    {{ locale === 'en' ? 'View Other Openings' : 'Lihat Lowongan Lainnya' }}
                  </NuxtLink>
                </div>
              </div>

              <!-- ─── CASE 1: JIKA SUDAH PERNAH MELAMAR ─── -->
              <div v-else-if="hasApplied || submitSuccess" class="space-y-4 text-center py-4">
                <div class="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 class="w-7 h-7" />
                </div>
                <div>
                  <h4 class="text-base font-bold text-slate-900">{{ locale === 'en' ? 'Application Submitted' : 'Lamaran Anda Terkirim' }}</h4>
                  <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                    {{ locale === 'en' ? `You have submitted an application for ${job.title}. Our HR team is reviewing your profile.` : `Anda telah mengirimkan berkas lamaran untuk posisi ${job.title}. Tim HRD kami akan meninjau kualifikasi Anda.` }}
                  </p>
                </div>
                <div class="pt-2">
                  <NuxtLink
                    to="/riwayat-lamaran"
                    class="block w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors text-center shadow-xs"
                  >
                    {{ locale === 'en' ? 'Track in Application History' : 'Pantau di Riwayat Lamaran' }}
                  </NuxtLink>
                </div>
              </div>

              <!-- ─── CASE 2: JIKA BELUM LOGIN ─── -->
              <div v-else-if="!isLoggedIn" class="space-y-5">
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
                  <User class="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <span class="font-bold text-slate-800 block mb-0.5">{{ locale === 'en' ? 'Log in to Apply' : 'Masuk untuk Melamar' }}</span>
                    {{ locale === 'en' ? 'Please log in or register your KENCANA account. Your career profile data will be automatically connected.' : 'Silakan masuk atau daftarkan akun KENCANA Anda. Data profil karir Anda akan langsung terhubung secara otomatis.' }}
                  </div>
                </div>

                <button
                  type="button"
                  @click="onApply"
                  class="w-full py-3.5 px-5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-98 text-white text-xs font-bold transition-all shadow-md shadow-red-600/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <User class="w-4 h-4" />
                  <span>{{ locale === 'en' ? 'Log In / Register Account to Apply' : 'Masuk / Daftar Akun untuk Melamar' }}</span>
                </button>

                <div class="text-[11px] text-center text-slate-400">
                  {{ locale === 'en' ? 'Already have an account? Log in directly without re-entering data.' : 'Sudah punya akun? Masuk langsung tanpa mengisi form ulang.' }}
                </div>
              </div>

              <!-- ─── CASE 3: SUDAH LOGIN, PROFIL BELUM LENGKAP (< 100%) ─── -->
              <div v-else-if="!profile?.is_eligible_to_apply" class="space-y-5">
                <!-- User Profile Snapshot -->
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full overflow-hidden bg-slate-200 shrink-0 border border-white shadow-xs">
                      <img
                        v-if="profile?.photo_path"
                        :src="getPhotoUrl(profile.photo_path)"
                        alt="Foto Profil"
                        class="w-full h-full object-cover"
                      />
                      <div v-else class="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xs">
                        {{ user?.name?.charAt(0) || 'U' }}
                      </div>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="text-xs font-bold text-slate-900 truncate">{{ user?.name }}</div>
                      <div class="text-[11px] text-slate-500 truncate">{{ user?.email }}</div>
                    </div>
                  </div>

                  <!-- Progress Bar -->
                  <div>
                    <div class="flex items-center justify-between text-[11px] mb-1">
                      <span class="font-bold text-slate-700">{{ locale === 'en' ? 'Profile Completeness' : 'Kelengkapan Profil' }}</span>
                      <span class="font-extrabold text-red-600 font-mono">{{ profile?.completion_pct ?? 0 }}%</span>
                    </div>
                    <div class="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        class="h-full bg-gradient-to-r from-red-600 to-rose-500 rounded-full transition-all duration-300"
                        :style="{ width: `${profile?.completion_pct ?? 0}%` }"
                      />
                    </div>
                  </div>
                </div>

                <!-- Alert Notice -->
                <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-800 leading-relaxed flex items-start gap-2.5">
                  <AlertCircle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span class="font-bold block mb-0.5 text-amber-900">{{ locale === 'en' ? 'Career Profile Incomplete' : 'Profil Karir Belum Lengkap' }}</span>
                    {{ locale === 'en' ? 'By requirement, career profile must be complete (including profile photo, history, and CV/diploma files) before applying.' : 'Sesuai ketentuan, data profil karir wajib lengkap (termasuk foto profil, riwayat, dan berkas CV/Ijazah) sebelum mengirimkan lamaran.' }}
                  </div>
                </div>

                <!-- Action CTA -->
                <div class="space-y-2">
                  <NuxtLink
                    to="/profil-karir"
                    class="w-full py-3.5 px-5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-98 text-white text-xs font-bold transition-all shadow-md shadow-red-600/20 flex items-center justify-center gap-2 text-center"
                  >
                    <span>{{ locale === 'en' ? 'Complete Career Profile Now' : 'Lengkapi Profil Karir Sekarang' }}</span>
                    <ArrowRight class="w-4 h-4" />
                  </NuxtLink>

                  <button
                    type="button"
                    @click="isIncompleteModalOpen = true"
                    class="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {{ locale === 'en' ? 'View Missing Sections' : 'Lihat Bagian yang Kurang' }}
                  </button>
                </div>
              </div>

              <!-- ─── CASE 4: SUDAH LOGIN & PROFIL LENGKAP (100% SIAP MELAMAR) ─── -->
              <div v-else class="space-y-5">
                <!-- Candidate Ready Card -->
                <div class="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-3">
                  <div class="flex items-center gap-3">
                    <div class="w-11 h-11 rounded-full overflow-hidden bg-slate-200 shrink-0 border-2 border-white shadow-xs">
                      <img
                        v-if="profile?.photo_path"
                        :src="getPhotoUrl(profile.photo_path)"
                        alt="Foto Profil"
                        class="w-full h-full object-cover"
                      />
                      <div v-else class="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xs">
                        {{ user?.name?.charAt(0) || 'U' }}
                      </div>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="text-xs font-bold text-slate-900 truncate">{{ user?.name }}</div>
                      <div class="text-[11px] text-slate-600 truncate">{{ user?.email }}</div>
                    </div>
                  </div>

                  <div class="flex items-center justify-between pt-1 border-t border-emerald-200/60 text-[11px]">
                    <span class="inline-flex items-center gap-1 font-bold text-emerald-800">
                      <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
                      {{ locale === 'en' ? 'Profile Ready to Apply (100%)' : 'Profil Siap Melamar (100%)' }}
                    </span>
                    <NuxtLink to="/profil-karir" class="font-semibold text-slate-600 hover:text-red-600 underline">
                      {{ locale === 'en' ? 'Edit Profile' : 'Ubah Profil' }}
                    </NuxtLink>
                  </div>
                </div>

                <!-- Attached Documents Info -->
                <div class="space-y-2 text-xs text-slate-600">
                  <div class="text-[11px] font-bold text-slate-400 tracking-wider">{{ locale === 'en' ? 'Attached Documents:' : 'Berkas Terlampir:' }}</div>
                  <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div class="flex items-center gap-2 truncate">
                      <FileText class="w-4 h-4 text-red-500 shrink-0" />
                      <span class="truncate font-medium">{{ profile?.additional_info?.cv_filename || 'Curriculum Vitae (.pdf)' }}</span>
                    </div>
                    <span class="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded shrink-0">{{ locale === 'en' ? 'Available' : 'Tersedia' }}</span>
                  </div>
                </div>

                <!-- Optional Cover Note -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1.5">
                    {{ locale === 'en' ? 'Cover Note / Introduction' : 'Pesan / Pengantar Singkat' }} <span class="text-slate-400 font-normal">({{ locale === 'en' ? 'Optional' : 'Opsional' }})</span>
                  </label>
                  <textarea
                    v-model="userNotes"
                    rows="3"
                    maxlength="300"
                    :placeholder="locale === 'en' ? 'Write a brief motivation or key points for the HR team...' : 'Tuliskan motivasi singkat atau poin penting yang ingin disampaikan kepada tim HRD...'"
                    class="w-full text-xs rounded-xl border border-slate-200 p-3 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/10 placeholder:text-slate-400 resize-none transition-all"
                  />
                  <div class="text-[10px] text-slate-400 text-right mt-1">{{ userNotes.length }} / 300 {{ locale === 'en' ? 'characters' : 'karakter' }}</div>
                </div>

                <!-- Declaration Checkbox -->
                <label class="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 select-none">
                  <input
                    v-model="agreedDeclaration"
                    type="checkbox"
                    class="mt-0.5 w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 shrink-0"
                  />
                  <span class="leading-relaxed">
                    {{ locale === 'en' ? 'I hereby declare that all profile information and documents submitted are true and accurate, and I am ready to follow the recruitment selection process.' : 'Saya menyatakan seluruh data profil dan berkas yang saya lampirkan adalah benar dan siap mengikuti tahapan seleksi rekrutmen.' }}
                  </span>
                </label>

                <!-- Primary Submit Button -->
                <button
                  type="button"
                  :disabled="isSubmitting || !agreedDeclaration"
                  @click="onApply"
                  class="w-full py-3.5 px-5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-98 text-white text-xs font-bold transition-all shadow-md shadow-red-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                >
                  <div v-if="isSubmitting" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <Send v-else class="w-4 h-4" />
                  <span>{{ isSubmitting ? (locale === 'en' ? 'Submitting Application...' : 'Mengirim Lamaran...') : (locale === 'en' ? 'Submit Application Now' : 'Kirim Lamaran Sekarang') }}</span>
                </button>
              </div>

            </div>

            <!-- ════════ SHARE CARD ════════ -->
            <div class="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <div class="text-xs font-bold text-slate-800">{{ locale === 'en' ? 'Share This Opening:' : 'Bagikan Lowongan Ini:' }}</div>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  @click="shareToWhatsapp"
                  class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors cursor-pointer border border-emerald-200/80"
                >
                  <Share2 class="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  @click="shareToLinkedin"
                  class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold transition-colors cursor-pointer border border-sky-200/80"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                  <span>LinkedIn</span>
                </button>
              </div>
              <button
                type="button"
                @click="copyJobLink"
                class="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Copy class="w-3.5 h-3.5" />
                <span>{{ locale === 'en' ? 'Copy Job Link' : 'Salin Tautan Lowongan' }}</span>
              </button>
            </div>

          </aside>

        </div>

        <!-- ════════ SIMILAR JOBS SECTION ════════ -->
        <section v-if="similarJobs.length > 0" class="mt-16 pt-12 border-t border-slate-200">
          <div class="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div>
              <span class="text-[11px] font-bold text-red-600 tracking-wider block">{{ locale === 'en' ? 'Career Exploration' : 'Eksplorasi Karir' }}</span>
              <h2 class="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">{{ locale === 'en' ? 'Other Related Openings' : 'Lowongan Terkait Lainnya' }}</h2>
            </div>
            <NuxtLink
              to="/karir"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 transition-colors"
            >
              <span>{{ locale === 'en' ? 'View All Openings' : 'Lihat Semua Lowongan' }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
            <NuxtLink
              v-for="sim in similarJobs"
              :key="sim.id"
              :to="`/karir/${sim.id}`"
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 p-3 sm:p-6 shadow-sm hover:shadow-xl hover:border-red-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group block text-left"
            >
              <div class="space-y-2.5 sm:space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-1">
                  <span class="text-[9px] sm:text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full line-clamp-1">
                    {{ sim.department }}
                  </span>
                  <span class="text-[9px] sm:text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 sm:px-2 py-0.5 rounded-full shrink-0">
                    {{ sim.type }}
                  </span>
                </div>

                <h3 class="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-2">
                  {{ sim.title }}
                </h3>

                <div class="flex items-center gap-1.5 text-[10px] sm:text-xs text-slate-500">
                  <MapPin class="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span class="truncate">{{ sim.location }}</span>
                </div>
              </div>

              <div class="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-xs font-bold text-red-600">
                <span>{{ locale === 'en' ? 'View Details' : 'Lihat Detail' }}</span>
                <span class="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </NuxtLink>
          </div>
        </section>

      </template>

    </div>
  </div>
</template>

<style scoped>
:deep(.job-rich-description p) {
  margin-bottom: 0.75rem;
}
:deep(.job-rich-description p:last-child) {
  margin-bottom: 0;
}
:deep(.job-rich-description h3) {
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
  margin-top: 1rem;
  margin-bottom: 0.5rem;
}
:deep(.job-rich-description h4) {
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
  margin-top: 0.75rem;
  margin-bottom: 0.375rem;
}
:deep(.job-rich-description ul) {
  list-style-type: disc;
  padding-left: 1.35rem;
  margin-top: 0.5rem;
  margin-bottom: 0.75rem;
}
:deep(.job-rich-description ol) {
  list-style-type: decimal;
  padding-left: 1.35rem;
  margin-top: 0.5rem;
  margin-bottom: 0.75rem;
}
:deep(.job-rich-description li) {
  margin-bottom: 0.25rem;
  line-height: 1.6;
}
:deep(.job-rich-description strong),
:deep(.job-rich-description b) {
  font-weight: 700;
  color: #0f172a;
}
:deep(.job-rich-description em),
:deep(.job-rich-description i) {
  font-style: italic;
}
:deep(.job-rich-description u) {
  text-decoration: underline;
}
:deep(.job-rich-description s),
:deep(.job-rich-description strike),
:deep(.job-rich-description del) {
  text-decoration: line-through;
}
:deep(.job-rich-description a) {
  color: #dc2626;
  text-decoration: underline;
  font-weight: 600;
  word-break: break-all;
}
:deep(.job-rich-description a:hover) {
  color: #b91c1c;
}
:deep(.job-rich-description blockquote) {
  border-left: 3px solid #cbd5e1;
  padding-left: 0.85rem;
  margin: 0.75rem 0;
  font-style: italic;
  color: #475569;
}
</style>
