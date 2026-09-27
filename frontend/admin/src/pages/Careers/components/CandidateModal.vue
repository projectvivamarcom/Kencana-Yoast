<script setup lang="ts">
import { ref, watch } from 'vue'
import { 
  X, 
  Mail, 
  Phone, 
  ExternalLink, 
  FileText, 
  User, 
  GraduationCap, 
  Briefcase, 
  Award, 
  Users, 
  HeartPulse, 
  FileCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Send,
  MessageSquare
} from 'lucide-vue-next'
import type { CareerApplication, CareerProfileDetails, CareerEmailLog } from '../types/career.types'
import { careerService } from '../services/career.service'

const props = defineProps<{
  isOpen: boolean
  candidateId: number | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'status-changed', candidate: CareerApplication): void
  (e: 'open-email', candidate: CareerApplication): void
}>()

const isLoading = ref(true)
const application = ref<CareerApplication | null>(null)
const profile = ref<CareerProfileDetails | null>(null)
const emailLogs = ref<CareerEmailLog[]>([])
const activeProfileTab = ref('personal')
const isUpdatingStatus = ref(false)
const statusMessage = ref<string | null>(null)

watch(() => props.isOpen, async (open) => {
  if (open && props.candidateId) {
    isLoading.value = true
    statusMessage.value = null
    activeProfileTab.value = 'personal'
    try {
      const data = await careerService.getApplication(props.candidateId)
      application.value = data.application
      profile.value = data.career_profile
      emailLogs.value = data.email_logs || []
    } catch (err) {
      console.error('Failed to load candidate details', err)
    } finally {
      isLoading.value = false
    }
  }
})

async function handleStatusChange(newStatus: string) {
  if (!application.value) return
  isUpdatingStatus.value = true
  try {
    const updated = await careerService.updateStatus(application.value.id, { status: newStatus })
    application.value.status = updated.status
    statusMessage.value = `Status berhasil diperbarui menjadi ${newStatus}`
    emit('status-changed', updated)
    setTimeout(() => { statusMessage.value = null }, 2000)
  } catch (err) {
    alert('Gagal memperbarui status')
  } finally {
    isUpdatingStatus.value = false
  }
}

function formatWaUrl(phone: string): string {
  if (!phone) return '#'
  let cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  }
  return `https://wa.me/${cleaned}`
}

function formatStorageUrl(path?: string | null): string {
  if (!path) return '#'
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const clean = path.replace(/^\/?storage\/?/, '')
  return `http://127.0.0.1:8080/storage/${clean}`
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
    <div class="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-4xl w-full max-h-[94vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      
      <!-- Top Loading State -->
      <div v-if="isLoading" class="p-12 text-center space-y-3">
        <div class="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p class="text-xs text-gray-500 font-medium">Memuat data kandidat pelamar...</p>
      </div>

      <!-- Main Content -->
      <template v-else-if="application">
        <!-- Header Profile Card -->
        <div class="p-5 sm:p-6 border-b border-gray-200 bg-gray-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-start space-x-3.5">
            <div class="w-14 h-14 rounded-2xl bg-red-100 text-red-700 font-black text-xl flex items-center justify-center shrink-0 border border-red-200 shadow-xs uppercase">
              {{ application.full_name ? application.full_name.charAt(0) : '?' }}
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <h2 class="text-base sm:text-lg font-bold text-gray-900">
                  {{ application.full_name }}
                </h2>
                <!-- Source Badge -->
                <span 
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                  :class="application.source === 'member' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-blue-50 text-blue-700 border-blue-300'"
                >
                  {{ application.source === 'member' ? 'Member Terverifikasi' : 'Arsip WordPress (Tamu)' }}
                </span>
              </div>
              <p class="text-xs font-semibold text-red-600 mb-2">
                Melamar posisi: {{ application.job_title }}
              </p>
              
              <!-- Quick Contact Links -->
              <div class="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                <a 
                  :href="formatWaUrl(application.phone)"
                  target="_blank"
                  class="inline-flex items-center space-x-1 text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-md font-medium transition-colors"
                >
                  <Phone class="w-3 h-3" />
                  <span>WhatsApp: {{ application.phone }}</span>
                </a>
                <a 
                  :href="'mailto:' + application.email"
                  class="inline-flex items-center space-x-1 text-gray-600 hover:text-gray-900"
                >
                  <Mail class="w-3 h-3 text-gray-400" />
                  <span>{{ application.email }}</span>
                </a>
                <span class="text-gray-400">•</span>
                <span class="text-gray-500">
                  Melamar: {{ new Date(application.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Status Dropdown & Close Button -->
          <div class="flex sm:flex-col items-center sm:items-end justify-between gap-2">
            <button 
              @click="emit('close')"
              class="order-2 sm:order-1 text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
            >
              <X class="w-5 h-5" />
            </button>

            <!-- Status Pipeline Changer -->
            <div class="order-1 sm:order-2 flex items-center space-x-2">
              <span class="text-[11px] font-semibold text-gray-500">Status:</span>
              <select 
                :value="application.status"
                :disabled="isUpdatingStatus"
                @change="handleStatusChange(($event.target as HTMLSelectElement).value)"
                class="text-xs font-bold px-3 py-1.5 rounded-xl border border-gray-300 bg-white shadow-xs focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
              >
                <option value="pending">⏳ Pending (Masuk)</option>
                <option value="reviewed">👁️ Reviewed (Ditinjau)</option>
                <option value="interview">📅 Wawancara</option>
                <option value="offering">🎉 Offering (Penawaran)</option>
                <option value="accepted">✓ Diterima (Hired)</option>
                <option value="rejected">✕ Ditolak</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Alert Notice -->
        <div v-if="statusMessage" class="bg-emerald-50 text-emerald-800 px-6 py-2 text-xs font-medium border-b border-emerald-100 flex items-center space-x-2">
          <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
          <span>{{ statusMessage }}</span>
        </div>

        <!-- Body Details -->
        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
          
          <!-- ─── CASE A: LEGACY WORDPRESS APPLICANT ─── -->
          <div v-if="application.source === 'legacy_wordpress'" class="space-y-4">
            <div class="p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-2">
              <div class="flex items-center space-x-2 font-bold text-blue-900">
                <FileText class="w-4 h-4 text-blue-600" />
                <span>Dokumen Berkas & Surat Lamaran dari WordPress</span>
              </div>
              <p class="text-xs text-blue-800 leading-relaxed">
                Pelamar ini masuk melalui plugin rekrutmen WordPress terdahulu (tanpa akun member).
              </p>
            </div>

            <!-- CV Download Card -->
            <div v-if="application.cv_path" class="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-bold">
                  PDF
                </div>
                <div>
                  <h4 class="font-bold text-gray-900 text-xs">Berkas Curriculum Vitae (CV)</h4>
                  <p class="text-[11px] text-gray-500 font-mono">{{ application.cv_filename || 'Dokumen_CV.pdf' }}</p>
                </div>
              </div>
              <a 
                :href="application.cv_path" 
                target="_blank"
                class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <span>Unduh / Buka CV</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>
            </div>

            <!-- Cover Letter / Bio -->
            <div class="space-y-2">
              <label class="font-bold text-gray-800 block text-xs uppercase tracking-wider">
                Surat Lamaran / Catatan Pelamar:
              </label>
              <div class="p-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 whitespace-pre-line leading-relaxed font-sans">
                {{ application.bio || 'Tidak ada catatan atau surat pengantar yang dilampirkan.' }}
              </div>
            </div>
          </div>

          <!-- ─── CASE B: MEMBER APPLICANT WITH 7 SECTIONS ─── -->
          <div v-else class="space-y-4">
            <!-- Tabs for 7 Sections -->
            <div class="flex flex-wrap gap-1 border-b border-gray-200 pb-2">
              <button 
                type="button"
                @click="activeProfileTab = 'personal'"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                :class="activeProfileTab === 'personal' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                1. Data Diri
              </button>
              <button 
                type="button"
                @click="activeProfileTab = 'education'"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                :class="activeProfileTab === 'education' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                2. Pendidikan ({{ profile?.educations?.length || 0 }})
              </button>
              <button 
                type="button"
                @click="activeProfileTab = 'experience'"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                :class="activeProfileTab === 'experience' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                3. Pengalaman ({{ profile?.experiences?.length || 0 }})
              </button>
              <button 
                type="button"
                @click="activeProfileTab = 'competency'"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                :class="activeProfileTab === 'competency' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                4. Keterampilan & Bahasa
              </button>
              <button 
                type="button"
                @click="activeProfileTab = 'family'"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                :class="activeProfileTab === 'family' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                5. Kontak Darurat & Keluarga
              </button>
              <button 
                type="button"
                @click="activeProfileTab = 'health'"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                :class="activeProfileTab === 'health' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                6. Skrining Kesehatan
              </button>
              <button 
                type="button"
                @click="activeProfileTab = 'additional'"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                :class="activeProfileTab === 'additional' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                7. Info Tambahan & Dokumen
              </button>
            </div>

            <!-- Tab 1: Personal Data -->
            <div v-if="activeProfileTab === 'personal'" class="space-y-3">
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3.5 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div>
                  <span class="text-gray-400 block text-[11px]">Nama Lengkap</span>
                  <span class="font-bold text-gray-900">{{ profile?.personal_data?.full_name || application.full_name }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-[11px]">NIK KTP</span>
                  <span class="font-medium text-gray-900 font-mono">{{ profile?.personal_data?.nik || '-' }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-[11px]">Tempat, Tgl Lahir</span>
                  <span class="font-medium text-gray-900">{{ profile?.personal_data?.birth_place || '-' }}, {{ profile?.personal_data?.birth_date || '-' }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-[11px]">Jenis Kelamin</span>
                  <span class="font-medium text-gray-900">{{ profile?.personal_data?.gender === 'female' ? 'Perempuan' : 'Laki-laki' }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-[11px]">Status Pernikahan</span>
                  <span class="font-medium text-gray-900">{{ profile?.personal_data?.marital_status || '-' }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-[11px]">Agama</span>
                  <span class="font-medium text-gray-900">{{ profile?.personal_data?.religion || '-' }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-[11px]">Golongan Darah</span>
                  <span class="font-medium text-gray-900">{{ profile?.personal_data?.blood_type || '-' }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-[11px]">Tinggi / Berat Badan</span>
                  <span class="font-medium text-gray-900">
                    {{ profile?.personal_data?.height_cm ? `${profile.personal_data.height_cm} cm` : '-' }} / 
                    {{ profile?.personal_data?.weight_kg ? `${profile.personal_data.weight_kg} kg` : '-' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-400 block text-[11px]">Kewarganegaraan</span>
                  <span class="font-medium text-gray-900">{{ profile?.personal_data?.nationality || 'WNI' }}</span>
                </div>
                <div class="col-span-2 sm:col-span-3">
                  <span class="text-gray-400 block text-[11px]">Alamat Lengkap</span>
                  <span class="font-medium text-gray-900 leading-relaxed whitespace-pre-line">
                    {{ profile?.personal_data?.address || '-' }}
                    <span v-if="profile?.personal_data?.city || profile?.personal_data?.province" class="block text-gray-500 font-normal">
                      {{ [profile?.personal_data?.village, profile?.personal_data?.district, profile?.personal_data?.city, profile?.personal_data?.province, profile?.personal_data?.postal_code].filter(Boolean).join(', ') }}
                    </span>
                  </span>
                </div>
              </div>

              <!-- SIM & Vehicles -->
              <div v-if="profile?.personal_data?.vehicles?.length || profile?.personal_data?.sim_types?.length" class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div v-if="profile?.personal_data?.vehicles?.length">
                  <span class="text-gray-400 block text-[11px] mb-1.5 font-medium">Kepemilikan Kendaraan:</span>
                  <div class="flex flex-wrap gap-1.5">
                    <span v-for="v in profile.personal_data.vehicles" :key="v" class="px-2.5 py-1 bg-white border border-gray-200 text-gray-800 rounded-md font-medium text-[11px]">
                      {{ v }}
                    </span>
                  </div>
                </div>
                <div v-if="profile?.personal_data?.sim_types?.length">
                  <span class="text-gray-400 block text-[11px] mb-1.5 font-medium">Kepemilikan SIM:</span>
                  <div class="flex flex-wrap gap-1.5">
                    <span v-for="s in profile.personal_data.sim_types" :key="s" class="px-2.5 py-1 bg-red-50 border border-red-200 text-red-700 rounded-md font-bold text-[11px]">
                      SIM {{ s }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Description / Bio -->
              <div v-if="profile?.personal_data?.description || application.bio" class="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <span class="text-gray-400 block text-[11px] font-medium">Ringkasan Pribadi / Bio:</span>
                <p class="text-gray-800 leading-relaxed whitespace-pre-line font-normal text-xs">
                  {{ profile?.personal_data?.description || application.bio }}
                </p>
              </div>
            </div>

            <!-- Tab 2: Educations -->
            <div v-else-if="activeProfileTab === 'education'" class="space-y-2">
              <div v-for="(edu, idx) in profile?.educations || []" :key="idx" class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div class="flex items-center justify-between font-bold text-gray-900">
                  <span>{{ edu.level }} - {{ edu.institution_name }}</span>
                  <span class="text-red-600">IPK: {{ edu.gpa || '-' }} / {{ edu.gpa_max || '4.00' }}</span>
                </div>
                <p class="text-gray-600">Jurusan: {{ edu.major || '-' }} ({{ edu.start_year }} - {{ edu.is_current ? 'Sekarang' : edu.end_year }})</p>
              </div>
              <div v-if="!profile?.educations?.length" class="text-gray-400 p-4 text-center">Belum ada data riwayat pendidikan.</div>
            </div>

            <!-- Tab 3: Experiences -->
            <div v-else-if="activeProfileTab === 'experience'" class="space-y-2">
              <div v-for="(exp, idx) in profile?.experiences || []" :key="idx" class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div class="flex items-center justify-between font-bold text-gray-900">
                  <span>{{ exp.position }} at {{ exp.company_name }}</span>
                  <span class="text-gray-500 font-normal">{{ exp.start_date }} s/d {{ exp.is_current ? 'Sekarang' : exp.end_date }}</span>
                </div>
                <p class="text-gray-600 leading-relaxed">{{ exp.description || 'Tidak ada deskripsi pekerjaan.' }}</p>
                <div v-if="exp.leave_reason" class="text-[11px] text-gray-400">Alasan berhenti: {{ exp.leave_reason }}</div>
              </div>
              <div v-if="!profile?.experiences?.length" class="text-gray-400 p-4 text-center">Belum ada data riwayat pengalaman kerja (Fresh Graduate).</div>
            </div>

            <!-- Tab 4: Competencies -->
            <div v-else-if="activeProfileTab === 'competency'" class="space-y-2">
              <div class="grid grid-cols-2 gap-3">
                <div v-for="(comp, idx) in profile?.competencies || []" :key="idx" class="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span class="font-bold text-gray-900 block">{{ comp.name }}</span>
                  <span class="text-gray-500 text-[11px] capitalize">{{ comp.type }} - Level: {{ comp.level || comp.speaking_level || 'Mahir' }}</span>
                </div>
              </div>
              <div v-if="!profile?.competencies?.length" class="text-gray-400 p-4 text-center">Belum ada data keahlian & kompetensi.</div>
            </div>

            <!-- Tab 5: Family & Emergency Contact -->
            <div v-else-if="activeProfileTab === 'family'" class="space-y-2">
              <div v-for="(fam, idx) in profile?.families || []" :key="idx" class="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                <div>
                  <span class="font-bold text-gray-900 block">{{ fam.name }} ({{ fam.relation }})</span>
                  <span class="text-gray-500 text-[11px]">Pekerjaan: {{ fam.occupation || '-' }} &bull; Kontak: {{ fam.phone || '-' }}</span>
                </div>
                <span v-if="fam.is_emergency_contact" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">Kontak Darurat</span>
              </div>
              <div v-if="!profile?.families?.length" class="text-gray-400 p-4 text-center">Belum ada data keluarga atau kontak darurat.</div>
            </div>

            <!-- Tab 6: Health Screening -->
            <div v-else-if="activeProfileTab === 'health'" class="space-y-3">
              <div class="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <h5 class="font-bold text-gray-900 text-xs">Kondisi Penglihatan &amp; Fisik:</h5>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div>Mata Kiri: <strong>{{ profile?.health_screening?.vision_left || 'Normal' }}</strong></div>
                  <div>Mata Kanan: <strong>{{ profile?.health_screening?.vision_right || 'Normal' }}</strong></div>
                  <div>Kacamata: <strong>{{ profile?.health_screening?.uses_glasses ? 'Ya' : 'Tidak' }}</strong></div>
                  <div>Buta Warna: <strong>{{ profile?.health_screening?.color_blind ? 'Ya' : 'Tidak' }}</strong></div>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] pt-2 border-t border-gray-200">
                  <div>Pendengaran Kiri: <strong>{{ profile?.health_screening?.hearing_left || 'Normal' }}</strong></div>
                  <div>Pendengaran Kanan: <strong>{{ profile?.health_screening?.hearing_right || 'Normal' }}</strong></div>
                  <div>Disabilitas Fisik: <strong>{{ profile?.health_screening?.physical_disability ? 'Ya' : 'Tidak' }}</strong></div>
                </div>

                <div v-if="profile?.health_screening?.surgery_history" class="pt-2 border-t border-gray-200 text-[11px] text-gray-700">
                  <strong>Riwayat Operasi:</strong> {{ profile?.health_screening?.surgery_detail || 'Pernah operasi' }}
                </div>
                <div v-if="profile?.health_screening?.allergy" class="pt-1 text-[11px] text-gray-700">
                  <strong>Alergi:</strong> {{ profile?.health_screening?.allergy_detail || 'Ada riwayat alergi' }}
                </div>
                <div v-if="profile?.health_screening?.treatment_notes" class="pt-1 text-[11px] text-gray-700">
                  <strong>Catatan Pengobatan:</strong> {{ profile?.health_screening?.treatment_notes }}
                </div>
              </div>
            </div>

            <!-- Tab 7: Additional Info & Documents -->
            <div v-else-if="activeProfileTab === 'additional'" class="space-y-3">
              <div class="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <div class="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span class="text-gray-400 block text-[11px]">Gaji yang Diharapkan</span>
                    <span class="font-bold text-gray-900">
                      {{ profile?.additional_info?.expected_salary ? `Rp ${Number(profile.additional_info.expected_salary).toLocaleString('id-ID')}` : '-' }}
                    </span>
                  </div>
                  <div>
                    <span class="text-gray-400 block text-[11px]">Kesiapan Bergabung</span>
                    <span class="font-bold text-gray-900">{{ profile?.additional_info?.available_in || 'Segera' }}</span>
                  </div>
                  <div>
                    <span class="text-gray-400 block text-[11px]">Bersedia Kerja Shift</span>
                    <span class="font-bold text-gray-900">{{ profile?.additional_info?.willing_shift ? 'Ya' : 'Tidak' }}</span>
                  </div>
                  <div>
                    <span class="text-gray-400 block text-[11px]">Bersedia Relokasi</span>
                    <span class="font-bold text-gray-900">{{ profile?.additional_info?.willing_relocate ? 'Ya' : 'Tidak' }}</span>
                  </div>
                  <div>
                    <span class="text-gray-400 block text-[11px]">Bersedia Lembur</span>
                    <span class="font-bold text-gray-900">{{ profile?.additional_info?.willing_overtime ? 'Ya' : 'Tidak' }}</span>
                  </div>
                  <div>
                    <span class="text-gray-400 block text-[11px]">Sumber Informasi</span>
                    <span class="font-bold text-gray-900 capitalize">{{ profile?.additional_info?.info_source || 'Website' }}</span>
                  </div>
                </div>

                <div v-if="profile?.additional_info?.worked_at_kmb_before" class="pt-2 border-t border-gray-200 text-xs text-amber-800">
                  <strong>Pernah Bekerja di KMB:</strong> {{ profile?.additional_info?.kmb_history_detail || 'Ya' }}
                </div>
              </div>

              <!-- Document Links -->
              <div class="flex flex-wrap gap-2 pt-1">
                <a 
                  v-if="profile?.additional_info?.cv_path || application?.cv_path" 
                  :href="formatStorageUrl(profile?.additional_info?.cv_path || application?.cv_path)" 
                  target="_blank"
                  class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg flex items-center space-x-1.5 shadow-xs cursor-pointer text-xs"
                >
                  <FileText class="w-3.5 h-3.5" />
                  <span>Buka Berkas CV ({{ profile?.additional_info?.cv_filename || application?.cv_filename || 'PDF' }})</span>
                </a>
                <a 
                  v-if="profile?.additional_info?.ijazah_path" 
                  :href="formatStorageUrl(profile.additional_info.ijazah_path)" 
                  target="_blank"
                  class="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg flex items-center space-x-1.5 shadow-xs cursor-pointer text-xs"
                >
                  <GraduationCap class="w-3.5 h-3.5" />
                  <span>Buka Ijazah &amp; Transkrip</span>
                </a>
              </div>
            </div>
          </div>

          <!-- ─── COMMUNICATION HISTORY (EMAIL LOGS) ─── -->
          <div class="pt-4 border-t border-gray-200 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2">
                <Mail class="w-4 h-4 text-red-600" />
                <h4 class="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Riwayat Komunikasi Email HRD ({{ emailLogs.length }})
                </h4>
              </div>
              <button 
                type="button"
                @click="emit('open-email', application)"
                class="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-bold flex items-center space-x-1.5 cursor-pointer transition-colors"
              >
                <Send class="w-3 h-3" />
                <span>Kirim Email Baru</span>
              </button>
            </div>

            <div v-if="emailLogs.length > 0" class="space-y-2">
              <div 
                v-for="log in emailLogs" 
                :key="log.id"
                class="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1"
              >
                <div class="flex items-center justify-between font-semibold text-gray-900">
                  <span class="text-red-700">{{ log.subject }}</span>
                  <span class="text-gray-400 font-normal text-[11px]">{{ new Date(log.sent_at).toLocaleString('id-ID') }}</span>
                </div>
                <p class="text-gray-600 line-clamp-2 font-mono text-[11px]">{{ log.body }}</p>
                <span class="text-[10px] text-gray-400 block">Dikirim oleh: {{ log.sender_name || log.sender_email }}</span>
              </div>
            </div>
            <div v-else class="p-4 bg-gray-50/60 rounded-xl border border-dashed border-gray-200 text-center text-gray-400 text-xs">
              Belum ada riwayat email yang dikirim ke kandidat ini.
            </div>
          </div>

        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div class="text-[11px] text-gray-500">
            ID Lamaran: <span class="font-mono font-bold text-gray-700">#{{ application.id }}</span>
          </div>
          <div class="flex items-center space-x-3">
            <button 
              type="button"
              @click="emit('open-email', application)"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-sm flex items-center space-x-1.5 cursor-pointer transition-colors"
            >
              <Mail class="w-3.5 h-3.5" />
              <span>Tulis Email ke Kandidat</span>
            </button>
            <button 
              type="button"
              @click="emit('close')"
              class="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg cursor-pointer transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </template>

    </div>
  </div>
</template>

