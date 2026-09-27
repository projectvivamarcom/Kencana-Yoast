<script setup lang="ts">
import { computed } from 'vue'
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
  Check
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

const cleanSimTypes = computed(() => {
  const raw = props.profile?.personal_data?.sim_types
  if (!raw) return []
  if (Array.isArray(raw)) return raw.filter(Boolean)
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return []
  }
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
  if (!heightCm || !weightKg) return '-'
  const m = heightCm / 100
  const bmi = weightKg / (m * m)
  if (isNaN(bmi) || bmi <= 0) return '-'
  let label = 'Normal'
  if (bmi < 18.5) label = 'Underweight'
  else if (bmi >= 25 && bmi < 30) label = 'Overweight'
  else if (bmi >= 30) label = 'Obesitas'
  return `${bmi.toFixed(1)} (${label})`
}

function formatRupiah(amount?: number | string | null): string {
  if (!amount) return '-'
  const num = Number(amount)
  if (isNaN(num) || num === 0) return '-'
  return `Rp ${num.toLocaleString('id-ID')}`
}

const apiBase = import.meta.env.VITE_LARAVEL_API_BASE_URL || 'http://127.0.0.1:8080'

function formatStorageUrl(path?: string | null): string {
  if (!path) return ''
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
    father: 'Ayah Kandung',
    mother: 'Ibu Kandung',
    spouse: 'Suami / Istri',
    child_1: 'Anak ke-1',
    child_2: 'Anak ke-2',
    child_3: 'Anak ke-3',
    emergency_contact: 'Kontak Darurat'
  }
  return map[rel] || rel
}

// ─── PRINT HANDLER ──────────────────────────────────────────
function handlePrint() {
  window.print()
}
</script>

<template>
  <div v-if="isOpen && application" class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-xs flex justify-center p-2 sm:p-4 md:p-6 print:p-0 print:bg-white print:static print:overflow-visible">
    
    <!-- Modal Container -->
    <div class="relative w-full max-w-5xl bg-slate-100 rounded-3xl shadow-2xl flex flex-col overflow-hidden my-auto print:shadow-none print:rounded-none print:w-full print:max-w-none print:bg-white print:m-0">
      
      <!-- ─── TOP ACTION BAR (Hidden on Print) ─── -->
      <div class="no-print px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-xs font-bold text-sm">
            CV
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Ringkasan Resume Eksekutif Pelamar</h3>
            <p class="text-[11px] text-slate-400">Format standar A4 siap review dan unduh / cetak PDF</p>
          </div>
        </div>

        <div class="flex items-center space-x-2">
          <!-- Print / Save as PDF Button -->
          <button 
            type="button" 
            @click="handlePrint"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer hover:shadow-md"
            title="Cetak atau Simpan Dokumen sebagai PDF"
          >
            <Printer class="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </button>

          <!-- Close Button -->
          <button 
            type="button" 
            @click="emit('close')"
            class="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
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
          class="w-full max-w-[210mm] bg-white rounded-2xl shadow-xl border border-slate-200/80 p-6 sm:p-8 md:p-10 text-slate-800 print:border-none print:shadow-none print:rounded-none print:p-0 print:m-0 print:max-w-none text-[11px] leading-relaxed font-sans"
        >
          
          <!-- ─── HEADER RESUME RESMI KENCANA ─── -->
          <header class="border-b-2 border-slate-900 pb-5 mb-5">
            <!-- Brand Topbar -->
            <div class="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div class="flex items-center space-x-2.5">
                <div class="w-3.5 h-3.5 rounded bg-red-600"></div>
                <div class="tracking-tight">
                  <span class="font-black text-xs text-slate-900 uppercase tracking-wider">PT KENCANA MAJU BERSAMA</span>
                  <span class="text-[10px] text-slate-500 font-medium ml-2 border-l border-slate-300 pl-2">Portal Rekrutmen &amp; SDM</span>
                </div>
              </div>
              <div class="text-[10px] text-slate-500 font-mono">
                ID Pelamar: <strong class="text-slate-900">#{{ application.id }}</strong> &bull; {{ formatDateIndo(application.created_at) }}
              </div>
            </div>

            <!-- Profile Info Banner -->
            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              
              <!-- Foto Profil Resmi -->
              <div class="shrink-0">
                <div class="w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden border-2 border-slate-200 shadow-sm bg-slate-100 flex items-center justify-center relative">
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
              <div class="flex-1 min-w-0 space-y-1.5">
                <div class="flex flex-wrap items-center gap-2">
                  <h1 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight uppercase">
                    {{ candidateName }}
                  </h1>
                  <span 
                    class="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300"
                  >
                    Profil Terverifikasi
                  </span>
                </div>

                <!-- Position Applied -->
                <div class="flex flex-wrap items-center gap-2 text-xs">
                  <span class="text-slate-500 font-medium">Melamar Posisi:</span>
                  <span class="font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded text-xs uppercase">
                    {{ appliedPosition }}
                  </span>
                  <span class="text-slate-400">&bull;</span>
                  <span class="font-medium text-slate-700 flex items-center gap-1">
                    <MapPin class="w-3 h-3 text-red-600 shrink-0" />
                    {{ appliedLocation }}
                  </span>
                </div>

                <!-- Quick Contacts Strip -->
                <div class="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600 font-medium">
                  <span class="flex items-center gap-1.5">
                    <Phone class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <strong class="font-mono text-slate-900">{{ candidatePhone }}</strong>
                  </span>
                  <span class="flex items-center gap-1.5">
                    <Mail class="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{{ candidateEmail }}</span>
                  </span>
                  <span v-if="profile?.personal_data?.address" class="flex items-center gap-1.5 truncate max-w-sm">
                    <MapPin class="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span class="truncate">{{ profile.personal_data.city ? `${profile.personal_data.city}, ${profile.personal_data.province || ''}` : profile.personal_data.address }}</span>
                  </span>
                </div>
              </div>

            </div>
          </header>

          <!-- ─── DUA KOLOM RESUME UTAMA ─── -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            
            <!-- ═══════════════════════════════════════════════════════ -->
            <!-- ─── KOLOM KIRI / SIDEBAR (4 Kolom / 35%) ────────────── -->
            <!-- ═══════════════════════════════════════════════════════ -->
            <aside class="md:col-span-4 space-y-4 pr-0 md:pr-2 border-r-0 md:border-r border-slate-200">
              
              <!-- 1. DATA PRIBADI & KEPENDUDUKAN -->
              <section class="space-y-2">
                <h3 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <User class="w-3.5 h-3.5 text-red-600" />
                  <span>Data Pribadi</span>
                </h3>

                <dl class="space-y-1.5 text-[10.5px]">
                  <div v-if="profile?.personal_data?.nik">
                    <dt class="text-slate-400 font-medium">NIK</dt>
                    <dd class="font-mono font-bold text-slate-900 tracking-wider">{{ profile.personal_data.nik }}</dd>
                  </div>
                  <div>
                    <dt class="text-slate-400 font-medium">Tempat, Tanggal Lahir</dt>
                    <dd class="font-semibold text-slate-800">
                      {{ profile?.personal_data?.birth_place ? `${profile.personal_data.birth_place}, ` : '' }}
                      {{ formatDateIndo(profile?.personal_data?.birth_date) }}
                      <span v-if="calculateAge(profile?.personal_data?.birth_date)" class="text-red-700 font-bold ml-1">
                        ({{ calculateAge(profile?.personal_data?.birth_date) }})
                      </span>
                    </dd>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <dt class="text-slate-400 font-medium">Jenis Kelamin</dt>
                      <dd class="font-semibold text-slate-800">{{ getGenderLabel(profile?.personal_data?.gender) }}</dd>
                    </div>
                    <div>
                      <dt class="text-slate-400 font-medium">Agama</dt>
                      <dd class="font-semibold text-slate-800">{{ profile?.personal_data?.religion || '-' }}</dd>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <dt class="text-slate-400 font-medium">Status Nikah</dt>
                      <dd class="font-semibold text-slate-800">{{ profile?.personal_data?.marital_status || '-' }}</dd>
                    </div>
                    <div>
                      <dt class="text-slate-400 font-medium">Gol. Darah</dt>
                      <dd class="font-semibold text-slate-800">{{ profile?.personal_data?.blood_type || '-' }}</dd>
                    </div>
                  </div>
                  <div v-if="profile?.personal_data?.height_cm || profile?.personal_data?.weight_kg">
                    <dt class="text-slate-400 font-medium">Fisik (TB / BB / BMI)</dt>
                    <dd class="font-semibold text-slate-800">
                      {{ profile.personal_data.height_cm || '-' }} cm / {{ profile.personal_data.weight_kg || '-' }} kg 
                      <span class="text-slate-500 font-normal">({{ calculateBmi(profile.personal_data.height_cm, profile.personal_data.weight_kg) }})</span>
                    </dd>
                  </div>
                  <div>
                    <dt class="text-slate-400 font-medium">Kewarganegaraan</dt>
                    <dd class="font-semibold text-slate-800">{{ profile?.personal_data?.nationality || 'WNI' }}</dd>
                  </div>
                  <div v-if="cleanSimTypes.length">
                    <dt class="text-slate-400 font-medium">SIM yang Dimiliki</dt>
                    <dd class="flex flex-wrap gap-1 mt-0.5">
                      <span 
                        v-for="s in cleanSimTypes" 
                        :key="s" 
                        class="px-1.5 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded font-bold text-[10px]"
                      >
                        {{ s }}
                      </span>
                    </dd>
                  </div>
                </dl>
              </section>

              <!-- 2. KEAHLIAN & KOMPETENSI TEKNIS -->
              <section v-if="profile?.competencies?.length" class="space-y-2 pt-1">
                <h3 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <Star class="w-3.5 h-3.5 text-amber-500" />
                  <span>Keahlian &amp; Software</span>
                </h3>

                <div class="space-y-1.5">
                  <div 
                    v-for="(comp, i) in profile.competencies.filter((c: any) => c.type === 'skill' || c.type === 'software')" 
                    :key="i"
                    class="space-y-0.5"
                  >
                    <div class="flex items-center justify-between text-[10.5px]">
                      <span class="font-semibold text-slate-800">{{ comp.name }}</span>
                      <span v-if="comp.level" class="text-amber-500 text-[10px] font-mono">
                        {{ '★'.repeat(comp.level) }}{{ '☆'.repeat(Math.max(0, 5 - comp.level)) }}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 3. KEMAMPUAN BAHASA -->
              <section v-if="profile?.competencies?.some((c: any) => c.type === 'language')" class="space-y-2 pt-1">
                <h3 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <Globe class="w-3.5 h-3.5 text-blue-600" />
                  <span>Penguasaan Bahasa</span>
                </h3>

                <div class="space-y-1 text-[10.5px]">
                  <div 
                    v-for="(lang, i) in profile.competencies.filter((c: any) => c.type === 'language')" 
                    :key="i"
                    class="flex items-center justify-between py-0.5 border-b border-slate-100 last:border-none"
                  >
                    <span class="font-semibold text-slate-800">{{ lang.name }}</span>
                    <span class="text-[10px] text-slate-600 capitalize">
                      {{ lang.speaking_level || 'Aktif' }}
                    </span>
                  </div>
                </div>
              </section>

              <!-- 4. KONTAK DARURAT & KELUARGA -->
              <section v-if="profile?.families?.length" class="space-y-2 pt-1">
                <h3 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <Users class="w-3.5 h-3.5 text-emerald-600" />
                  <span>Kontak Darurat / Keluarga</span>
                </h3>

                <div class="space-y-1.5 text-[10.5px]">
                  <div 
                    v-for="(fam, i) in profile.families" 
                    :key="i"
                    class="p-1.5 bg-slate-50 rounded border border-slate-100 space-y-0.5"
                  >
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-slate-900">{{ fam.name }}</span>
                      <span class="text-[9.5px] px-1 py-0.2 rounded bg-slate-200 font-semibold text-slate-700">
                        {{ getRelationLabel(fam.relation) }}
                      </span>
                    </div>
                    <div class="text-[10px] text-slate-500 flex items-center justify-between">
                      <span>{{ fam.occupation || '-' }}</span>
                      <span v-if="fam.phone" class="font-mono font-medium text-slate-800">{{ fam.phone }}</span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 5. PREFERENSI KERJA & KESIAPAN -->
              <section v-if="profile?.additional_info" class="space-y-2 pt-1">
                <h3 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <Clock class="w-3.5 h-3.5 text-indigo-600" />
                  <span>Kesiapan Kerja</span>
                </h3>

                <dl class="space-y-1 text-[10px]">
                  <div class="flex items-center justify-between">
                    <dt class="text-slate-400">Siap Bergabung:</dt>
                    <dd class="font-bold text-slate-800">{{ getAvailableInLabel(profile.additional_info.available_in) }}</dd>
                  </div>
                  <div v-if="profile.additional_info.expected_salary" class="flex items-center justify-between">
                    <dt class="text-slate-400">Gaji Diharapkan:</dt>
                    <dd class="font-bold text-red-700">{{ formatRupiah(profile.additional_info.expected_salary) }}</dd>
                  </div>
                  <div class="flex items-center justify-between">
                    <dt class="text-slate-400">Sedia Dinas / Relokasi:</dt>
                    <dd class="font-semibold text-slate-800">{{ profile.additional_info.willing_relocate ? 'Ya, Bersedia' : 'Tidak' }}</dd>
                  </div>
                  <div class="flex items-center justify-between">
                    <dt class="text-slate-400">Sedia Kerja Shift / Lembur:</dt>
                    <dd class="font-semibold text-slate-800">
                      {{ (profile.additional_info.willing_shift || profile.additional_info.willing_overtime) ? 'Ya, Bersedia' : 'Tidak' }}
                    </dd>
                  </div>
                  <div v-if="profile.additional_info.info_source" class="flex items-center justify-between">
                    <dt class="text-slate-400">Sumber Info:</dt>
                    <dd class="font-medium text-slate-700 capitalize">{{ profile.additional_info.info_source }}</dd>
                  </div>
                </dl>
              </section>

              <!-- 6. SKRINING KESEHATAN SINGKAT -->
              <section v-if="profile?.health_screening" class="space-y-1.5 pt-1">
                <h3 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <HeartPulse class="w-3.5 h-3.5 text-rose-600" />
                  <span>Kondisi Kesehatan</span>
                </h3>

                <div class="text-[10px] space-y-1 text-slate-600">
                  <div class="flex items-center gap-1.5 text-emerald-700 font-semibold">
                    <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
                    <span>Deklarasi Bebas Penyakit Kronis Utama</span>
                  </div>
                  <div class="flex items-center justify-between text-slate-700">
                    <span>Penglihatan / Kacamata:</span>
                    <span class="font-medium">{{ profile.health_screening.uses_glasses ? 'Pakai Kacamata' : 'Normal' }}</span>
                  </div>
                  <div class="flex items-center justify-between text-slate-700">
                    <span>Buta Warna:</span>
                    <span class="font-medium">{{ profile.health_screening.color_blind ? 'Ya' : 'Tidak' }}</span>
                  </div>
                  <p v-if="profile.health_screening.treatment_notes" class="text-[9.5px] italic text-slate-500 pt-0.5">
                    Catatan: {{ profile.health_screening.treatment_notes }}
                  </p>
                </div>
              </section>

            </aside>

            <!-- ═══════════════════════════════════════════════════════ -->
            <!-- ─── KOLOM KANAN / BODY UTAMA (8 Kolom / 65%) ────────── -->
            <!-- ═══════════════════════════════════════════════════════ -->
            <main class="md:col-span-8 space-y-5">
              
              <!-- 1. TENTANG SAYA / BIO RINGKAS -->
              <section v-if="profile?.personal_data?.description || application.bio" class="space-y-1.5">
                <h2 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b-2 border-red-600">
                  <FileText class="w-4 h-4 text-red-600" />
                  <span>Ringkasan Profil &amp; Motivasi</span>
                </h2>
                <p class="text-[11px] text-slate-700 leading-relaxed whitespace-pre-line text-justify">
                  {{ profile?.personal_data?.description || application.bio }}
                </p>
              </section>

              <!-- 2. RIWAYAT PENGALAMAN KERJA & ORGANISASI -->
              <section class="space-y-3">
                <h2 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b-2 border-red-600">
                  <Briefcase class="w-4 h-4 text-red-600" />
                  <span>Pengalaman Kerja &amp; Organisasi</span>
                </h2>

                <div v-if="profile?.experiences?.length" class="space-y-3 relative border-l-2 border-slate-200 ml-2 pl-4">
                  <div 
                    v-for="(exp, i) in profile.experiences" 
                    :key="i"
                    class="space-y-1 relative group break-inside-avoid"
                  >
                    <!-- Dot Marker -->
                    <span class="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-red-600 ring-4 ring-white"></span>
                    
                    <div class="flex flex-wrap items-baseline justify-between gap-1">
                      <h4 class="font-bold text-slate-900 text-xs">
                        {{ exp.position }}
                      </h4>
                      <span class="text-[10px] font-mono font-semibold text-red-700 bg-red-50 px-2 py-0.2 rounded border border-red-100">
                        {{ formatDateIndo(exp.start_date) }} &mdash; {{ exp.is_current ? 'Sekarang' : formatDateIndo(exp.end_date) }}
                      </span>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 font-medium">
                      <span class="text-slate-900 font-semibold">{{ exp.company_name }}</span>
                      <span v-if="exp.employment_type" class="text-[10px] text-slate-500 capitalize">&bull; {{ exp.employment_type }}</span>
                      <span v-if="exp.last_salary" class="text-[10px] text-slate-500">&bull; Gaji: {{ formatRupiah(exp.last_salary) }}</span>
                    </div>

                    <p v-if="exp.description" class="text-[10.5px] text-slate-600 whitespace-pre-line leading-relaxed text-justify pt-0.5">
                      {{ exp.description }}
                    </p>

                    <div v-if="exp.leave_reason" class="text-[10px] text-slate-500 italic">
                      Alasan berhenti: {{ exp.leave_reason }}
                    </div>

                    <div v-if="exp.reference?.name" class="text-[10px] text-slate-600 bg-slate-50 p-1.5 rounded border border-slate-100 mt-1">
                      <strong>Referensi:</strong> {{ exp.reference.name }} ({{ exp.reference.position || 'Atasan' }} - {{ exp.reference.phone || '-' }})
                    </div>
                  </div>
                </div>

                <div v-else class="p-3 bg-slate-50 rounded-lg text-slate-500 italic text-[11px]">
                  Fresh Graduate / Belum memiliki riwayat pengalaman kerja formal.
                </div>
              </section>

              <!-- 3. RIWAYAT PENDIDIKAN FORMAL -->
              <section class="space-y-3">
                <h2 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b-2 border-red-600">
                  <GraduationCap class="w-4 h-4 text-red-600" />
                  <span>Riwayat Pendidikan Formal</span>
                </h2>

                <div v-if="profile?.educations?.length" class="space-y-2.5 relative border-l-2 border-slate-200 ml-2 pl-4">
                  <div 
                    v-for="(edu, i) in profile.educations" 
                    :key="i"
                    class="space-y-0.5 relative break-inside-avoid"
                  >
                    <!-- Dot Marker -->
                    <span class="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-slate-800 ring-4 ring-white"></span>

                    <div class="flex flex-wrap items-baseline justify-between gap-1">
                      <h4 class="font-bold text-slate-900 text-xs">
                        <span class="text-red-700 font-extrabold mr-1">{{ edu.level }}</span>
                        <span>{{ edu.institution_name }}</span>
                      </h4>
                      <span class="text-[10px] font-mono text-slate-500">
                        {{ edu.start_year }} &mdash; {{ edu.is_current ? 'Sekarang' : (edu.end_year || 'Selesai') }}
                      </span>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-600">
                      <span v-if="edu.major" class="font-medium text-slate-800">Jurusan: {{ edu.major }}</span>
                      <span v-if="edu.gpa" class="font-bold text-slate-900 bg-slate-100 px-1.5 py-0.2 rounded text-[10px]">
                        IPK: {{ edu.gpa }} {{ edu.gpa_max ? `/ ${edu.gpa_max}` : '' }}
                      </span>
                    </div>

                    <p v-if="edu.achievement" class="text-[10px] text-slate-500 italic">
                      Prestasi / Skripsi: {{ edu.achievement }}
                    </p>
                  </div>
                </div>

                <div v-else class="p-3 bg-slate-50 rounded-lg text-slate-500 italic text-[11px]">
                  Data riwayat pendidikan belum ditambahkan.
                </div>
              </section>

              <!-- 4. SERTIFIKASI & PELATIHAN RESMI -->
              <section v-if="profile?.competencies?.some((c: any) => c.type === 'certification')" class="space-y-2.5">
                <h2 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b-2 border-red-600">
                  <Award class="w-4 h-4 text-red-600" />
                  <span>Sertifikasi &amp; Lisensi Keahlian</span>
                </h2>

                <div class="space-y-1.5">
                  <div 
                    v-for="(cert, i) in profile.competencies.filter((c: any) => c.type === 'certification')" 
                    :key="i"
                    class="p-2 bg-slate-50 rounded-lg border border-slate-200/80 flex items-start justify-between gap-2 break-inside-avoid"
                  >
                    <div>
                      <h4 class="font-bold text-slate-900 text-xs">{{ cert.name }}</h4>
                      <p class="text-[10px] text-slate-600">
                        Penerbit: <span class="font-medium">{{ cert.issuer || '-' }}</span>
                        <span v-if="cert.certificate_no" class="ml-2 font-mono">No: {{ cert.certificate_no }}</span>
                      </p>
                    </div>
                    <span v-if="cert.issued_date" class="text-[10px] font-mono text-slate-500 shrink-0">
                      {{ formatDateIndo(cert.issued_date) }}
                    </span>
                  </div>
                </div>
              </section>

              <!-- 5. DOKUMEN ASLI KANDIDAT -->
              <section v-if="application.cv_path || profile?.additional_info?.ijazah_path" class="space-y-1.5 pt-1">
                <h2 class="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <FileText class="w-3.5 h-3.5 text-slate-500" />
                  <span>Berkas Dokumen Lampiran</span>
                </h2>

                <div class="grid grid-cols-2 gap-2 text-[10px]">
                  <div class="p-2 rounded bg-slate-50 border border-slate-200 flex items-center gap-1.5">
                    <Check class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span class="truncate">CV Asli Terlampir: <strong>{{ application.cv_filename || 'Dokumen CV' }}</strong></span>
                  </div>
                  <div v-if="profile?.additional_info?.ijazah_path" class="p-2 rounded bg-slate-50 border border-slate-200 flex items-center gap-1.5">
                    <Check class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span class="truncate">Ijazah Terlampir: <strong>{{ profile.additional_info.ijazah_filename || 'Ijazah & Transkrip' }}</strong></span>
                  </div>
                </div>
              </section>

            </main>

          </div>

          <!-- ─── FOOTER VERIFIKASI RESMI KENCANA ─── -->
          <footer class="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[9.5px] text-slate-400 gap-2">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-red-600"></span>
              <span>Dokumen Resmi Rekrutmen PT Kencana Maju Bersama &bull; <a href="https://kencanaindonesia.co.id/" class="text-red-700 underline font-semibold">https://kencanaindonesia.co.id/</a></span>
            </div>
            <div class="font-mono">
              Dokumen Rahasia &bull; Digenerate pada: {{ new Date().toLocaleString('id-ID') }}
            </div>
          </footer>

        </article>

      </div>

      <!-- ─── BOTTOM ACTION BAR (Hidden on Print) ─── -->
      <div class="no-print px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
        <span class="text-xs text-slate-500 hidden sm:inline">
          Tips: Pada kotak dialog Cetak, pilih tujuan <strong>"Simpan sebagai PDF (Save as PDF)"</strong> untuk mengunduh berkas.
        </span>

        <div class="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
          <button 
            type="button" 
            @click="handlePrint"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download class="w-3.5 h-3.5" />
            <span>Unduh / Simpan sebagai PDF</span>
          </button>
          <button 
            type="button" 
            @click="emit('close')"
            class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs cursor-pointer transition-colors"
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
  /* Hide all elements on the page except the resume sheet */
  :global(body *) {
    visibility: hidden;
  }
  #resume-printable-area,
  #resume-printable-area * {
    visibility: visible !important;
  }
  #resume-printable-area {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background: white !important;
  }

  @page {
    size: A4 portrait;
    margin: 8mm 10mm 10mm 10mm;
  }

  .no-print {
    display: none !important;
  }

  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
</style>
