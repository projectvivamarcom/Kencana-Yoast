<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import {
  Printer,
  Download,
  X,
  FileText,
  User,
  Briefcase,
  GraduationCap,
  Award,
  HeartPulse,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  Globe,
  Star,
  CreditCard,
  ShieldCheck,
  Clock,
  DollarSign,
  Check,
  BookmarkCheck
} from 'lucide-vue-next'
import type { CareerApplication, CareerProfileDetails } from '../types/career.types'

const props = defineProps<{
  isOpen: boolean
  application: CareerApplication | null
  profile: CareerProfileDetails | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const candidateName = computed(() => {
  return props.profile?.personal_data?.full_name || props.application?.full_name || 'Kandidat Kencana'
})

const candidatePhone = computed(() => {
  return props.profile?.personal_data?.phone || props.application?.phone || '-'
})

const candidateEmail = computed(() => {
  return props.application?.email || '-'
})

const appliedPosition = computed(() => {
  return props.application?.job_title || 'Posisi Belum Ditentukan'
})

const appliedLocation = computed(() => {
  return props.application?.job_posting?.location || props.profile?.personal_data?.city || 'Indonesia'
})

// Normalize and deduplicate SIM badges cleanly
const cleanSimTypes = computed(() => {
  const raw = props.profile?.personal_data?.sim_types
  if (!raw) return []
  let list: string[] = []
  if (Array.isArray(raw)) {
    list = raw.filter(Boolean)
  } else {
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
      if (Array.isArray(parsed)) list = parsed.filter(Boolean)
    } catch {
      list = []
    }
  }
  
  // Format into consistent "SIM X" and remove duplicates
  const formatted = list.map(item => {
    const clean = String(item).trim()
    const code = clean.replace(/^SIM\s*/i, '').toUpperCase()
    return `SIM ${code}`
  }).filter(s => s !== 'SIM ')

  return Array.from(new Set(formatted))
})

// Competencies helpers
const skillsList = computed(() => {
  return (props.profile?.competencies || []).filter((c: any) => c.type === 'skill' || c.type === 'software')
})

const languagesList = computed(() => {
  return (props.profile?.competencies || []).filter((c: any) => c.type === 'language')
})

const certificationsList = computed(() => {
  return (props.profile?.competencies || []).filter((c: any) => c.type === 'certification')
})

const hasChronicIllness = computed(() => {
  const h = props.profile?.health_screening
  if (!h) return false
  if (h.has_chronic_illness !== undefined && h.has_chronic_illness !== null) {
    return Boolean(h.has_chronic_illness)
  }
  if (h.treatment_notes && h.treatment_notes.trim() !== '') {
    return true
  }
  const legacyKeys = [
    'blood_pressure', 'stroke', 'lung_disease', 'liver_gallbladder',
    'kidney_disease', 'bone_disorder', 'skin_disease', 'hemorrhoid_prostate',
    'mental_disorder', 'substance_abuse', 'blood_disorder', 'vertigo_headache',
    'heart_disease', 'diabetes', 'digestive_disorder', 'epilepsy_nerve',
    'tumor_growth', 'severe_injury', 'reproductive_disorder',
  ]
  return legacyKeys.some(k => Boolean(h[k]))
})

// ─── HELPERS ────────────────────────────────────────────────
function formatDateIndo(dateStr?: string | null): string {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function calculateAge(birthDateStr?: string | null): string {
  if (!birthDateStr) return ''
  try {
    const birth = new Date(birthDateStr)
    if (isNaN(birth.getTime())) return ''
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const m = today.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age > 0 ? `${age} Tahun` : ''
  } catch {
    return ''
  }
}

function calculateBmi(heightCm?: number | null, weightKg?: number | null): string {
  if (!heightCm || !weightKg) return ''
  const m = heightCm / 100
  const bmi = weightKg / (m * m)
  if (isNaN(bmi) || bmi <= 0) return ''
  let label = 'Normal'
  if (bmi < 18.5) label = 'Underweight'
  else if (bmi >= 25 && bmi < 30) label = 'Overweight'
  else if (bmi >= 30) label = 'Obesitas'
  return `(BMI: ${bmi.toFixed(1)} - ${label})`
}

function formatRupiah(amount?: number | string | null): string {
  if (!amount) return '-'
  const num = Number(amount)
  if (isNaN(num) || num === 0) return '-'
  return `Rp ${num.toLocaleString('id-ID')}`
}

const apiBase = import.meta.env.VITE_LARAVEL_API_BASE_URL || ''

function formatExternalUrl(url?: string | null): string {
  if (!url) return '#'
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `https://${url}`
}

function formatStorageUrl(path?: string | null): string {
  if (!path) return ''
  if (path.includes('/storage/')) {
    const clean = path.substring(path.indexOf('/storage/')).replace(/^\/?storage\/?/, '')
    return `${apiBase}/storage/${clean}`
  }
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const clean = path.replace(/^\/?storage\/?/, '')
  return `${apiBase}/storage/${clean}`
}

function getGenderLabel(gender?: string | null): string {
  if (!gender) return '-'
  if (gender === 'male' || gender === 'laki-laki' || gender === 'Laki-Laki') return 'Laki-Laki'
  if (gender === 'female' || gender === 'perempuan' || gender === 'Perempuan') return 'Perempuan'
  return gender
}

function getAvailableInLabel(val?: string | null): string {
  const map: Record<string, string> = {
    immediate: 'Secepatnya (Immediate)',
    '1_month': '1 Bulan (1 Month Notice)',
    '2_weeks': '2 Minggu',
    '2_months': '2 Bulan',
    '3_months': '3 Bulan',
    negotiable: 'Dapat dinegosiasikan'
  }
  return val ? map[val] || val : '-'
}

function getRelationLabel(rel: string): string {
  const map: Record<string, string> = {
    father: 'Ayah',
    mother: 'Ibu',
    spouse: 'Pasangan',
    child_1: 'Anak ke-1',
    child_2: 'Anak ke-2',
    child_3: 'Anak ke-3',
    emergency_contact: 'Darurat'
  }
  return map[rel] || rel
}

// ─── PRINT HANDLER (ISOLATED IFRAME FOR 100% RELIABILITY) ──
const isPrinting = ref(false)
const printSuccess = ref(false)
const showSaveConfirm = ref(false)
let printSuccessTimer: ReturnType<typeof setTimeout> | null = null

function handlePrint() {
  if (isPrinting.value) return
  isPrinting.value = true
  printSuccess.value = false

  const printable = document.getElementById('resume-printable-area')
  if (!printable) {
    isPrinting.value = false
    window.print()
    return
  }

  // Remove existing print frame if present
  const oldFrame = document.getElementById('kencana-resume-print-frame')
  if (oldFrame) {
    oldFrame.remove()
  }

  // Collect all stylesheets and style tags from current document
  const styleNodes = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
  const stylesHtml = styleNodes.map(node => node.outerHTML).join('\n')

  // Create isolated invisible iframe
  const iframe = document.createElement('iframe')
  iframe.id = 'kencana-resume-print-frame'
  iframe.setAttribute(
    'style',
    'position: fixed; top: -9999px; left: -9999px; width: 210mm; height: 297mm; border: none; opacity: 0; pointer-events: none; z-index: -999;'
  )
  document.body.appendChild(iframe)

  const frameDoc = iframe.contentWindow?.document
  if (!frameDoc || !iframe.contentWindow) {
    isPrinting.value = false
    iframe.remove()
    window.print()
    return
  }

  const cleanDocTitle = `Resume_${candidateName.value.replace(/[^a-zA-Z0-9_\-]/g, '_')}`

  frameDoc.open()
  frameDoc.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${cleanDocTitle}</title>
  ${stylesHtml}
  <style>
    @page {
      size: A4 portrait;
      margin: 8mm 10mm 10mm 10mm;
    }
    *, *::before, *::after {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      box-sizing: border-box !important;
    }
    html, body {
      background: #ffffff !important;
      color: #0f172a !important;
      margin: 0 !important;
      padding: 0 !important;
      font-family: 'Figtree', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
      width: 100% !important;
      height: auto !important;
      overflow: visible !important;
      font-size: 11px !important;
      line-height: 1.5 !important;
    }
    #resume-printable-area {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      box-shadow: none !important;
      border: none !important;
      border-radius: 0 !important;
      background: #ffffff !important;
      overflow: visible !important;
    }
    .resume-grid {
      display: grid !important;
      grid-template-columns: 32% 65% !important;
      gap: 3% !important;
      align-items: start !important;
    }
    .resume-sidebar {
      grid-column: span 1 !important;
      border-right: 1px solid #cbd5e1 !important;
      padding-right: 12px !important;
    }
    .resume-main {
      grid-column: span 1 !important;
      min-width: 0 !important;
    }
    .break-inside-avoid, section, article {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
    .no-print {
      display: none !important;
    }
  </style>
</head>
<body>
  ${printable.outerHTML}
</body>
</html>`)
  frameDoc.close()

  const showSuccess = () => {
    isPrinting.value = false
    // afterprint fires on BOTH Save AND Cancel — so ask user to confirm
    showSaveConfirm.value = true
    try {
      if (document.body.contains(iframe)) {
        iframe.remove()
      }
    } catch {
      // ignore
    }
  }

  const cleanup = () => {
    isPrinting.value = false
    try {
      if (document.body.contains(iframe)) {
        iframe.remove()
      }
    } catch {
      // ignore
    }
  }

  const runPrint = () => {
    try {
      iframe.contentWindow?.focus()

      // Listen for afterprint to detect dialog close (Save/Cancel)
      if (iframe.contentWindow) {
        iframe.contentWindow.addEventListener('afterprint', showSuccess)
      }

      iframe.contentWindow?.print()
    } catch (err) {
      console.warn('Iframe print fallback to window.print():', err)
      window.print()
      isPrinting.value = false
    }
    // Fallback cleanup in case afterprint doesn't fire
    setTimeout(cleanup, 120000)
  }

  // Ensure images are fully loaded before showing print dialog
  const images = Array.from(frameDoc.images)
  if (images.length === 0) {
    setTimeout(runPrint, 250)
  } else {
    let pending = images.length
    const onImgDone = () => {
      pending--
      if (pending <= 0) {
        setTimeout(runPrint, 150)
      }
    }
    images.forEach(img => {
      if (img.complete) {
        onImgDone()
      } else {
        img.onload = onImgDone
        img.onerror = onImgDone
      }
    })
    setTimeout(runPrint, 1000)
  }
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
    if (props.isOpen) {
      e.preventDefault()
      handlePrint()
    }
  }
}

// Called when user clicks "Ya, Tersimpan" on the confirm prompt
function confirmSaved() {
  showSaveConfirm.value = false
  printSuccess.value = true
  if (printSuccessTimer) clearTimeout(printSuccessTimer)
  printSuccessTimer = setTimeout(() => {
    printSuccess.value = false
  }, 6000)
}

// Called when user clicks "Tidak / Batal" on the confirm prompt
function dismissConfirm() {
  showSaveConfirm.value = false
  printSuccess.value = false
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (printSuccessTimer) clearTimeout(printSuccessTimer)
})
</script>

<template>
  <div v-if="isOpen && application" class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-xs flex justify-center p-2 sm:p-4 md:p-6 print:p-0 print:bg-white print:static print:overflow-visible">
    
    <!-- Modal Dialog Shell -->
    <div class="relative w-full max-w-5xl bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-lg shadow-2xl flex flex-col overflow-hidden my-auto print:shadow-none print:rounded-none print:w-full print:max-w-none print:bg-white print:m-0">
      
      <!-- ─── TOP ACTION BAR (Hidden on Print) ─── -->
      <div class="no-print px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-xs font-semibold text-xs">
            CV
          </div>
          <div>
            <h3 class="text-sm font-semibold text-white flex items-center gap-2">
              <span>Resume Eksekutif Pelamar</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">Standar A4</span>
            </h3>
            <p class="text-[11px] text-slate-400">Rangkuman seluruh data terverifikasi siap ditinjau dan dicetak/disimpan ke PDF</p>
          </div>
        </div>

        <div class="flex items-center space-x-2">
          <!-- Print / Save as PDF Button — Success State -->
          <button 
            v-if="printSuccess"
            type="button" 
            @click="handlePrint"
            class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer hover:shadow-md"
            title="Resume sudah tersimpan. Klik untuk cetak ulang."
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Tersimpan ✓</span>
          </button>
          <!-- Print / Save as PDF Button — Normal / Loading State -->
          <button 
            v-else
            type="button" 
            @click="handlePrint"
            :disabled="isPrinting"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold rounded-lg text-xs flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer hover:shadow-md"
            title="Cetak atau Simpan Dokumen sebagai PDF"
          >
            <Printer v-if="!isPrinting" class="w-4 h-4" />
            <svg v-else class="animate-spin -ml-0.5 mr-1 h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ isPrinting ? 'Menyiapkan Dokumen...' : 'Cetak / Simpan PDF' }}</span>
          </button>

          <!-- Close Button -->
          <button 
            type="button" 
            @click="emit('close')"
            class="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Tutup Pratinjau"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- ─── DOCUMENT SCROLL WRAPPER (Screen Preview) ─── -->
      <div class="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8 flex justify-center print:overflow-visible print:p-0">
        
        <!-- ═════════════════════════════════════════════════════════════════════════ -->
        <!-- ─── A4 RESUME SHEET (Standard Dimensions: 210mm x 297mm scalable) ───── -->
        <!-- ═════════════════════════════════════════════════════════════════════════ -->
        <article 
          id="resume-printable-area" 
          class="w-full max-w-[210mm] bg-white dark:bg-slate-900 rounded-lg shadow-xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 md:p-9 text-slate-800 dark:text-slate-100 print:border-none print:shadow-none print:rounded-none print:p-0 print:m-0 print:max-w-none text-[11px] leading-relaxed font-sans overflow-hidden print:overflow-visible"
        >
          
          <!-- Decorative Top Accent Bar -->
          <div class="h-2 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-700 rounded-t-lg mb-5 border-t-4 border-red-600"></div>

          <!-- ─── 1. HEADER RESUME RESMI ─── -->
          <header class="border-b border-slate-200 pb-5 mb-5">
            <!-- Brand Letterhead Topbar -->
            <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div class="flex items-center space-x-2.5">
                <div class="w-3.5 h-3.5 rounded bg-red-600"></div>
                <div class="tracking-tight">
                  <span class="font-semibold text-xs text-slate-900 uppercase tracking-wider">PT KENCANA MAJU BERSAMA</span>
                  <span class="text-[10px] text-slate-400 font-medium ml-2 border-l border-slate-200 pl-2">Portal Rekrutmen &amp; SDM</span>
                </div>
              </div>
              <div class="text-[10px] text-slate-500 font-mono">
                ID Pelamar: <strong class="text-slate-900 font-semibold">#{{ application.id }}</strong> &bull; Terdaftar: {{ formatDateIndo(application.created_at) }}
              </div>
            </div>

            <!-- Profile Info Banner -->
            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              
              <!-- Foto Profil Resmi -->
              <div class="shrink-0">
                <div class="w-24 h-28 sm:w-28 sm:h-32 rounded-lg overflow-hidden border-2 border-slate-200 shadow-sm bg-slate-100 flex items-center justify-center relative">
                  <img 
                    v-if="profile?.photo_path" 
                    :src="formatStorageUrl(profile.photo_path)" 
                    :alt="candidateName"
                    class="w-full h-full object-cover"
                  />
                  <div v-else class="flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                    <User class="w-10 h-10 mb-1 opacity-40" />
                    <span class="text-[9px] font-semibold">Foto Profil</span>
                  </div>
                </div>
              </div>

              <!-- Main Identity & Meta -->
              <div class="flex-1 min-w-0 space-y-2">
                <div class="flex flex-wrap items-center gap-2">
                  <h1 class="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight uppercase break-words">
                    {{ candidateName }}
                  </h1>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <ShieldCheck class="w-3 h-3 text-emerald-600" />
                    <span>Member Terverifikasi</span>
                  </span>
                </div>

                <!-- Position Applied -->
                <div class="flex flex-wrap items-center gap-2 text-xs">
                  <span class="text-slate-500 font-medium">Melamar Posisi:</span>
                  <span class="font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-md text-xs uppercase tracking-wide">
                    {{ appliedPosition }}
                  </span>
                  <span class="text-slate-400">&bull;</span>
                  <span class="font-medium text-slate-700 flex items-center gap-1 text-[11px]">
                    <MapPin class="w-3.5 h-3.5 text-red-500 shrink-0" />
                    {{ appliedLocation }}
                  </span>
                </div>

                <!-- Quick Contacts Strip -->
                <div class="pt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                  <span class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center gap-1.5 font-medium text-slate-800">
                    <Phone class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span class="font-mono font-semibold">{{ candidatePhone }}</span>
                  </span>
                  <span class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center gap-1.5 font-medium text-slate-800">
                    <Mail class="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{{ candidateEmail }}</span>
                  </span>
                  <span v-if="profile?.personal_data?.address" class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center gap-1.5 font-medium text-slate-700 max-w-sm truncate">
                    <MapPin class="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span class="truncate">{{ profile.personal_data.city ? `${profile.personal_data.city}, ${profile.personal_data.province || ''}` : profile.personal_data.address }}</span>
                  </span>
                </div>
              </div>

            </div>
          </header>

          <!-- ─── 2. DUA KOLOM RESUME UTAMA ─── -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start print:grid-cols-12 resume-grid">
            
            <!-- ═══════════════════════════════════════════════════════ -->
            <!-- ─── KOLOM KIRI / SIDEBAR (4 Kolom / 33%) ────────────── -->
            <!-- ═══════════════════════════════════════════════════════ -->
            <aside class="md:col-span-4 print:col-span-4 space-y-4 pr-0 md:pr-3 print:pr-3 border-r-0 md:border-r print:border-r border-slate-200 resume-sidebar">
              
              <!-- 1. DATA PRIBADI & KEPENDUDUKAN -->
              <section class="space-y-2">
                <div class="flex items-center gap-2 pb-1 border-b border-slate-200">
                  <div class="w-1.5 h-3.5 bg-red-600 rounded-full border border-red-600"></div>
                  <h3 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                    Data Pribadi
                  </h3>
                </div>

                <div class="space-y-1.5 text-[10.5px]">
                  <div v-if="profile?.personal_data?.nik" class="pb-1 border-b border-slate-100">
                    <div class="text-slate-400 font-medium text-[10px]">Nomor Induk Kependudukan (NIK)</div>
                    <div class="font-mono font-semibold text-slate-900 tracking-wider">{{ profile.personal_data.nik }}</div>
                  </div>

                  <div class="pb-1 border-b border-slate-100">
                    <div class="text-slate-400 font-medium text-[10px]">Tempat, Tanggal Lahir</div>
                    <div class="font-semibold text-slate-800">
                      {{ profile?.personal_data?.birth_place ? `${profile.personal_data.birth_place}, ` : '' }}
                      {{ formatDateIndo(profile?.personal_data?.birth_date) }}
                      <span v-if="calculateAge(profile?.personal_data?.birth_date)" class="text-red-700 font-semibold ml-0.5">
                        ({{ calculateAge(profile?.personal_data?.birth_date) }})
                      </span>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-2 pb-1 border-b border-slate-100">
                    <div>
                      <div class="text-slate-400 font-medium text-[10px]">Jenis Kelamin</div>
                      <div class="font-semibold text-slate-800">{{ getGenderLabel(profile?.personal_data?.gender) }}</div>
                    </div>
                    <div>
                      <div class="text-slate-400 font-medium text-[10px]">Agama</div>
                      <div class="font-semibold text-slate-800">{{ profile?.personal_data?.religion || '-' }}</div>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-2 pb-1 border-b border-slate-100">
                    <div>
                      <div class="text-slate-400 font-medium text-[10px]">Status Nikah</div>
                      <div class="font-semibold text-slate-800">{{ profile?.personal_data?.marital_status || '-' }}</div>
                    </div>
                    <div>
                      <div class="text-slate-400 font-medium text-[10px]">Gol. Darah</div>
                      <div class="font-semibold text-slate-800">{{ profile?.personal_data?.blood_type || '-' }}</div>
                    </div>
                  </div>

                  <div v-if="profile?.personal_data?.height_cm || profile?.personal_data?.weight_kg" class="pb-1 border-b border-slate-100">
                    <div class="text-slate-400 font-medium text-[10px]">Fisik (TB / BB / BMI)</div>
                    <div class="font-semibold text-slate-800">
                      {{ profile.personal_data.height_cm || '-' }} cm / {{ profile.personal_data.weight_kg || '-' }} kg 
                      <span v-if="calculateBmi(profile.personal_data.height_cm, profile.personal_data.weight_kg)" class="text-slate-500 font-normal ml-0.5">
                        {{ calculateBmi(profile.personal_data.height_cm, profile.personal_data.weight_kg) }}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div class="text-slate-400 font-medium text-[10px]">Kewarganegaraan</div>
                    <div class="font-semibold text-slate-800">{{ profile?.personal_data?.nationality || 'WNI' }}</div>
                  </div>

                  <!-- SIM Chips -->
                  <div v-if="cleanSimTypes.length" class="pt-1">
                    <div class="text-slate-400 font-medium text-[10px] mb-1">SIM yang Dimiliki:</div>
                    <div class="flex flex-wrap gap-1">
                      <span 
                        v-for="s in cleanSimTypes" 
                        :key="s" 
                        class="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded font-semibold text-[10px]"
                      >
                        {{ s }}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 2. KEAHLIAN & SOFTWARE (Rating Dots) -->
              <section v-if="skillsList.length" class="space-y-2 pt-1">
                <div class="flex items-center gap-2 pb-1 border-b border-slate-200">
                  <div class="w-1.5 h-3.5 bg-amber-500 rounded-full border border-amber-500"></div>
                  <h3 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                    Keahlian &amp; Software
                  </h3>
                </div>

                <div class="space-y-1.5 text-[10.5px]">
                  <div 
                    v-for="(comp, i) in skillsList" 
                    :key="i"
                    class="flex items-center justify-between py-0.5 border-b border-slate-100 last:border-none"
                  >
                    <span class="font-semibold text-slate-800 truncate pr-2">{{ comp.name }}</span>
                    <div v-if="comp.level" class="flex items-center space-x-1 shrink-0" :title="`Tingkat ${comp.level} dari 5`">
                      <span 
                        v-for="dot in 5" 
                        :key="dot"
                        class="w-2 h-2 rounded-full inline-block"
                        :class="dot <= comp.level ? 'bg-red-600 border border-red-600' : 'bg-slate-100 border border-slate-300'"
                      ></span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 3. PENGUASAAN BAHASA -->
              <section v-if="languagesList.length" class="space-y-2 pt-1">
                <div class="flex items-center gap-2 pb-1 border-b border-slate-200">
                  <div class="w-1.5 h-3.5 bg-blue-600 rounded-full border border-blue-600"></div>
                  <h3 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                    Penguasaan Bahasa
                  </h3>
                </div>

                <div class="space-y-1 text-[10.5px]">
                  <div 
                    v-for="(lang, i) in languagesList" 
                    :key="i"
                    class="flex items-center justify-between py-1 border-b border-slate-100 last:border-none"
                  >
                    <span class="font-semibold text-slate-800">{{ lang.name }}</span>
                    <span class="text-[9.5px] px-1.5 py-0.2 bg-blue-50 text-blue-700 border border-blue-200 rounded font-semibold capitalize">
                      {{ lang.speaking_level || 'Aktif' }}
                    </span>
                  </div>
                </div>
              </section>

              <!-- 4. KONTAK DARURAT & KELUARGA -->
              <section v-if="profile?.families?.length" class="space-y-2 pt-1">
                <div class="flex items-center gap-2 pb-1 border-b border-slate-200">
                  <div class="w-1.5 h-3.5 bg-emerald-600 rounded-full border border-emerald-600"></div>
                  <h3 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                    Kontak Darurat / Keluarga
                  </h3>
                </div>

                <div class="space-y-1.5 text-[10.5px]">
                  <div 
                    v-for="(fam, i) in profile.families" 
                    :key="i"
                    class="p-2 bg-slate-50/80 rounded-lg border border-slate-200/70 space-y-0.5 break-inside-avoid"
                  >
                    <div class="flex items-center justify-between">
                      <span class="font-semibold text-slate-900 truncate pr-1">{{ fam.name }}</span>
                      <span class="text-[9px] px-1.5 py-0.2 rounded bg-slate-200 font-semibold text-slate-700 shrink-0">
                        {{ getRelationLabel(fam.relation) }}
                      </span>
                    </div>
                    <div class="text-[10px] text-slate-500 flex items-center justify-between pt-0.5">
                      <span class="truncate">{{ fam.occupation || '-' }}</span>
                      <span v-if="fam.phone" class="font-mono font-medium text-slate-900 shrink-0">{{ fam.phone }}</span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 5. PREFERENSI KERJA & KESIAPAN -->
              <section v-if="profile?.additional_info" class="space-y-2 pt-1">
                <div class="flex items-center gap-2 pb-1 border-b border-slate-200">
                  <div class="w-1.5 h-3.5 bg-indigo-600 rounded-full border border-indigo-600"></div>
                  <h3 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                    Kesiapan Kerja
                  </h3>
                </div>

                <div class="space-y-1 text-[10px]">
                  <div class="flex items-center justify-between py-0.5 border-b border-slate-100">
                    <span class="text-slate-400">Siap Bergabung:</span>
                    <strong class="font-semibold text-slate-800">{{ getAvailableInLabel(profile.additional_info.available_in) }}</strong>
                  </div>
                  <div v-if="profile.additional_info.expected_salary" class="flex items-center justify-between py-0.5 border-b border-slate-100">
                    <span class="text-slate-400">Gaji Diharapkan:</span>
                    <strong class="font-semibold text-red-700 font-mono">{{ formatRupiah(profile.additional_info.expected_salary) }}</strong>
                  </div>
                  <div class="flex items-center justify-between py-0.5 border-b border-slate-100">
                    <span class="text-slate-400">Sedia Dinas/Relokasi:</span>
                    <span class="font-semibold text-slate-800">{{ profile.additional_info.willing_relocate ? 'Ya, Bersedia' : 'Tidak' }}</span>
                  </div>
                  <div class="flex items-center justify-between py-0.5 border-b border-slate-100">
                    <span class="text-slate-400">Sedia Shift/Lembur:</span>
                    <span class="font-semibold text-slate-800">
                      {{ (profile.additional_info.willing_shift || profile.additional_info.willing_overtime) ? 'Ya, Bersedia' : 'Tidak' }}
                    </span>
                  </div>
                  <div v-if="profile.additional_info.info_source" class="flex items-center justify-between py-0.5">
                    <span class="text-slate-400">Sumber Informasi:</span>
                    <span class="font-medium text-slate-700 capitalize">{{ profile.additional_info.info_source }}</span>
                  </div>
                </div>
              </section>

              <!-- 6. SKRINING KESEHATAN SINGKAT -->
              <section v-if="profile?.health_screening" class="space-y-1.5 pt-1">
                <div class="flex items-center gap-2 pb-1 border-b border-slate-200">
                  <div class="w-1.5 h-3.5 bg-rose-600 rounded-full border border-rose-600"></div>
                  <h3 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                    Kondisi Kesehatan
                  </h3>
                </div>

                <div class="text-[10px] space-y-1 text-slate-600">
                  <div 
                    class="flex items-center gap-1.5 font-semibold p-1.5 rounded border"
                    :class="hasChronicIllness ? 'text-red-700 bg-red-50/70 border-red-200' : 'text-emerald-700 bg-emerald-50/70 border-emerald-100'"
                  >
                    <AlertCircle v-if="hasChronicIllness" class="w-3.5 h-3.5 shrink-0" />
                    <CheckCircle2 v-else class="w-3.5 h-3.5 shrink-0" />
                    <span>{{ hasChronicIllness ? 'Ada Riwayat Penyakit Kronis / Obat' : 'Deklarasi Bebas Penyakit Kronis' }}</span>
                  </div>
                  <div class="flex items-center justify-between text-slate-700 px-1">
                    <span>Penglihatan / Kacamata:</span>
                    <span class="font-medium">{{ profile.health_screening.uses_glasses ? 'Pakai Kacamata' : 'Normal' }}</span>
                  </div>
                  <div class="flex items-center justify-between text-slate-700 px-1">
                    <span>Buta Warna:</span>
                    <span class="font-medium" :class="profile.health_screening.color_blind ? 'text-red-600 font-semibold' : ''">{{ profile.health_screening.color_blind ? 'Ya (Buta Warna)' : 'Tidak' }}</span>
                  </div>
                  <p v-if="profile.health_screening.treatment_notes" class="text-[9.5px] italic text-red-700 pt-0.5 px-1 break-words">
                    Rincian Penyakit / Obat: {{ profile.health_screening.treatment_notes }}
                  </p>
                  <p v-if="profile.health_screening.additional_notes" class="text-[9.5px] text-slate-500 pt-0.5 px-1 break-words">
                    Catatan Tambahan: {{ profile.health_screening.additional_notes }}
                  </p>
                </div>
              </section>

            </aside>

            <!-- ═══════════════════════════════════════════════════════ -->
            <!-- ─── KOLOM KANAN / BODY UTAMA (8 Kolom / 67%) ────────── -->
            <!-- ═══════════════════════════════════════════════════════ -->
            <main class="md:col-span-8 print:col-span-8 space-y-5 min-w-0 resume-main">
              
              <!-- 1. TENTANG SAYA / BIO RINGKAS (RAPUH DARI OVERFLOW) -->
              <section v-if="profile?.personal_data?.description || application.bio" class="space-y-2">
                <div class="flex items-center justify-between pb-1.5 border-b-2 border-red-600">
                  <div class="flex items-center space-x-2">
                    <FileText class="w-4 h-4 text-red-600" />
                    <h2 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                      Ringkasan Profil &amp; Motivasi
                    </h2>
                  </div>
                </div>
                
                <!-- Anti-overflow Container -->
                <div class="p-3.5 rounded-lg bg-slate-50/80 border border-slate-200/80 text-[11px] text-slate-700 leading-relaxed break-words break-all whitespace-pre-line text-justify shadow-2xs">
                  {{ profile?.personal_data?.description || application.bio }}
                </div>
              </section>

              <!-- 2. RIWAYAT PENGALAMAN KERJA & ORGANISASI -->
              <section class="space-y-3">
                <div class="flex items-center justify-between pb-1.5 border-b-2 border-red-600">
                  <div class="flex items-center space-x-2">
                    <Briefcase class="w-4 h-4 text-red-600" />
                    <h2 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                      Pengalaman Kerja &amp; Organisasi
                    </h2>
                  </div>
                  <span v-if="profile?.experiences?.length" class="text-[10px] text-slate-400 font-medium">
                    {{ profile.experiences.length }} Posisi
                  </span>
                </div>

                <div v-if="profile?.experiences?.length" class="space-y-2.5">
                  <div 
                    v-for="(exp, i) in profile.experiences" 
                    :key="i"
                    class="p-3.5 rounded-lg bg-slate-50/80 border border-slate-200/90 space-y-1.5 break-inside-avoid shadow-2xs"
                  >
                    <!-- Header Posisi & Tanggal -->
                    <div class="flex flex-wrap items-baseline justify-between gap-1.5">
                      <h4 class="font-semibold text-slate-900 text-xs">
                        {{ exp.position }}
                      </h4>
                      <span class="text-[10px] font-mono font-semibold text-red-700 bg-red-50 border border-red-200/80 px-2 py-0.5 rounded-full shrink-0">
                        {{ formatDateIndo(exp.start_date) }} &mdash; {{ exp.is_current ? 'Sekarang' : formatDateIndo(exp.end_date) }}
                      </span>
                    </div>

                    <!-- Perusahaan & Tipe Kerja -->
                    <div class="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-600 font-medium">
                      <span class="text-slate-900 font-semibold flex items-center gap-1">
                        <Building2 class="w-3 h-3 text-red-600" />
                        {{ exp.company_name }}
                      </span>
                      <span v-if="exp.employment_type" class="px-1.5 py-0.2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[9.5px] capitalize">{{ exp.employment_type }}</span>
                      <span v-if="exp.last_salary" class="text-slate-500 font-mono">&bull; Gaji: {{ formatRupiah(exp.last_salary) }}</span>
                    </div>

                    <!-- Jobdesk Description (Anti-overflow) -->
                    <p v-if="exp.description" class="text-[10.5px] text-slate-700 whitespace-pre-line leading-relaxed break-words break-all text-justify pt-0.5">
                      {{ exp.description }}
                    </p>

                    <!-- Alasan Berhenti -->
                    <div v-if="exp.leave_reason" class="text-[10px] text-slate-500 dark:text-slate-400 italic bg-white/70 dark:bg-slate-800/60 px-2.5 py-1 rounded border border-slate-100 dark:border-slate-700 break-words">
                      Alasan berhenti: {{ exp.leave_reason }}
                    </div>

                    <!-- Kontak Referensi -->
                    <div v-if="exp.reference?.name" class="text-[10px] text-slate-700 bg-emerald-50/70 border border-emerald-200/80 p-2 rounded-lg flex items-center gap-1.5 break-words">
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0"></span>
                      <span><strong>Referensi:</strong> {{ exp.reference.name }} ({{ exp.reference.position || 'Atasan' }} &bull; <strong class="font-mono text-slate-900">{{ exp.reference.phone || '-' }}</strong>)</span>
                    </div>
                  </div>
                </div>

                <div v-else class="p-3.5 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-slate-500 italic text-[11px] text-center">
                  Fresh Graduate / Belum memiliki riwayat pengalaman kerja formal.
                </div>
              </section>

              <!-- 3. RIWAYAT PENDIDIKAN FORMAL -->
              <section class="space-y-3">
                <div class="flex items-center justify-between pb-1.5 border-b-2 border-red-600">
                  <div class="flex items-center space-x-2">
                    <GraduationCap class="w-4 h-4 text-red-600" />
                    <h2 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                      Riwayat Pendidikan Formal
                    </h2>
                  </div>
                </div>

                <div v-if="profile?.educations?.length" class="space-y-2">
                  <div 
                    v-for="(edu, i) in profile.educations" 
                    :key="i"
                    class="p-3 rounded-lg bg-slate-50/80 border border-slate-200/90 space-y-1 break-inside-avoid shadow-2xs"
                  >
                    <div class="flex flex-wrap items-baseline justify-between gap-1.5">
                      <h4 class="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                        <span class="px-1.5 py-0.5 rounded bg-red-600 text-white font-semibold text-[9px] uppercase tracking-wider">{{ edu.level }}</span>
                        <span class="break-words">{{ edu.institution_name }}</span>
                      </h4>
                      <span class="text-[10px] font-mono text-slate-500 font-medium shrink-0">
                        {{ edu.start_year }} &mdash; {{ edu.is_current ? 'Sekarang' : (edu.end_year || 'Selesai') }}
                      </span>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 text-[10.5px]">
                      <span v-if="edu.major" class="font-medium text-slate-800">Jurusan: <strong>{{ edu.major }}</strong></span>
                      <span v-if="edu.gpa" class="font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-mono text-[10px]">
                        IPK: {{ edu.gpa }} {{ edu.gpa_max ? `/ ${edu.gpa_max}` : '' }}
                      </span>
                    </div>

                    <p v-if="edu.achievement" class="text-[10px] text-slate-600 italic pt-0.5 break-words">
                      Prestasi / Tugas Akhir: {{ edu.achievement }}
                    </p>
                  </div>
                </div>

                <div v-else class="p-3 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-slate-500 italic text-[11px] text-center">
                  Data riwayat pendidikan belum ditambahkan.
                </div>
              </section>

              <!-- 4. SERTIFIKASI & PELATIHAN RESMI -->
              <section v-if="certificationsList.length" class="space-y-2">
                <div class="flex items-center justify-between pb-1.5 border-b-2 border-red-600">
                  <div class="flex items-center space-x-2">
                    <Award class="w-4 h-4 text-red-600" />
                    <h2 class="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                      Sertifikasi &amp; Lisensi Keahlian
                    </h2>
                  </div>
                </div>

                <div class="space-y-1.5">
                  <div 
                    v-for="(cert, i) in certificationsList" 
                    :key="i"
                    class="p-2.5 bg-slate-50/80 rounded-lg border border-slate-200/90 flex items-start justify-between gap-2 break-inside-avoid shadow-2xs"
                  >
                    <div>
                      <h4 class="font-semibold text-slate-900 text-xs">{{ cert.name }}</h4>
                      <p class="text-[10px] text-slate-600">
                        Penerbit: <strong class="text-slate-800">{{ cert.issuer || '-' }}</strong>
                        <span v-if="cert.certificate_no" class="ml-2 font-mono text-slate-500">No: {{ cert.certificate_no }}</span>
                      </p>
                    </div>
                    <span v-if="cert.issued_date" class="text-[10px] font-mono text-slate-500 shrink-0 font-medium">
                      {{ formatDateIndo(cert.issued_date) }}
                    </span>
                  </div>
                </div>
              </section>

              <!-- 5. DOKUMEN ASLI KANDIDAT -->
              <section v-if="application.cv_path || profile?.additional_info?.ijazah_path || profile?.additional_info?.portfolio_url" class="space-y-1.5 pt-1">
                <div class="flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <FileText class="w-3.5 h-3.5 text-slate-400" />
                  <h3 class="font-semibold text-[10.5px] text-slate-700 uppercase tracking-wider">
                    Berkas Lampiran Resmi Pelamar
                  </h3>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                  <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-1.5">
                    <Check class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span class="truncate">CV Asli: <strong class="text-slate-800">{{ application.cv_filename || 'Dokumen CV' }}</strong></span>
                  </div>
                  <div v-if="profile?.additional_info?.ijazah_path" class="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-1.5">
                    <Check class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span class="truncate">Ijazah: <strong class="text-slate-800">{{ profile.additional_info.ijazah_filename || 'Ijazah & Transkrip' }}</strong></span>
                  </div>
                  <div v-if="profile?.additional_info?.portfolio_url" class="p-2 rounded-lg bg-indigo-50/50 border border-indigo-100 flex items-center gap-1.5 sm:col-span-2">
                    <Globe class="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span class="truncate">Portofolio: <a :href="formatExternalUrl(profile.additional_info.portfolio_url)" target="_blank" rel="noopener noreferrer" class="text-indigo-600 font-semibold hover:underline">{{ profile.additional_info.portfolio_url }}</a></span>
                  </div>
                </div>
              </section>

            </main>

          </div>

          <!-- ─── 3. FOOTER VERIFIKASI RESMI KENCANA ─── -->
          <footer class="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[9.5px] text-slate-400 gap-2">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-red-600"></span>
              <span>Dokumen Resmi Rekrutmen PT Kencana Maju Bersama &bull; <span class="text-red-700 font-semibold">Portal Karir Resmi</span></span>
            </div>
            <div class="font-mono">
              Dokumen Rahasia &bull; Digenerate pada: {{ new Date().toLocaleString('id-ID') }}
            </div>
          </footer>

        </article>

      </div>

      <!-- ─── BOTTOM ACTION BAR (Hidden on Print) ─── -->
      <div class="no-print px-6 py-3 bg-white dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <!-- Tips / Success Indicator Row -->
        <div class="text-xs text-slate-500 hidden sm:flex items-center gap-2 flex-1 min-w-0 mr-4">
          <!-- Success State -->
          <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-1"
          >
            <div v-if="printSuccess" class="flex items-center gap-2 bg-emerald-50 border border-emerald-300 rounded-lg px-3 py-1.5 text-emerald-800 font-medium">
              <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span class="font-semibold text-emerald-700">Resume PDF berhasil disimpan!</span>
              <span class="text-emerald-600 text-[11px]">Resume sudah berhasil disimpan di komputer Anda.</span>
            </div>
          </transition>
          <!-- Normal Tips State (hidden when success shown) -->
          <div v-if="!printSuccess" class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-semibold text-[10px] shrink-0">Tips Cetak</span>
            <span class="truncate">Pilih tujuan <strong>"Simpan sebagai PDF"</strong> dan centang <strong>"Grafik latar belakang"</strong> agar warna tampil sempurna.</span>
          </div>
        </div>

        <div class="flex items-center space-x-2.5 w-full sm:w-auto justify-end shrink-0">
          <!-- Success: Download button turns green -->
          <button 
            v-if="printSuccess"
            type="button" 
            @click="handlePrint"
            class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors hover:shadow-md"
            title="Cetak lagi"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Tersimpan &mdash; Cetak Lagi?</span>
          </button>
          <!-- Normal: Download button -->
          <button 
            v-else
            type="button" 
            @click="handlePrint"
            :disabled="isPrinting"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors hover:shadow-md"
          >
            <Download v-if="!isPrinting" class="w-3.5 h-3.5" />
            <svg v-else class="animate-spin -ml-0.5 mr-1 h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ isPrinting ? 'Menyiapkan Dokumen...' : 'Unduh / Simpan sebagai PDF' }}</span>
          </button>
          <button 
            type="button" 
            @click="emit('close')"
            class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg text-xs cursor-pointer transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>

    </div>

  </div>
</template>

<style scoped>
@media print {
  :global(html),
  :global(body) {
    background: #ffffff !important;
    color: #0f172a !important;
    margin: 0 !important;
    padding: 0 !important;
    height: auto !important;
    min-height: 100% !important;
    overflow: visible !important;
  }

  .no-print {
    display: none !important;
  }

  @page {
    size: A4 portrait;
    margin: 8mm 10mm 10mm 10mm;
  }

  *, *::before, *::after {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}

/* Progress bar shrink animation for success toast auto-dismiss */
@keyframes shrink-x {
  from { width: 100%; }
  to   { width: 0%; }
}
</style>
