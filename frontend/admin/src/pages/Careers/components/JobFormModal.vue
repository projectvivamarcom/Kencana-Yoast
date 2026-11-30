<script setup lang="ts">
import { ref, watch, reactive } from 'vue'
import { X, Plus, Trash2, Briefcase, Calendar, MapPin, Building, GraduationCap, DollarSign, Award, CheckCircle } from 'lucide-vue-next'
import type { JobPosting } from '../types/career.types'
import { careerService } from '../services/career.service'

const props = defineProps<{
  isOpen: boolean
  jobToEdit: JobPosting | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved', job: JobPosting): void
}>()

const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)

const form = reactive({
  title: '',
  department: 'Branch Management & Sales',
  location: '',
  type: 'Full Time' as string,
  education_level: 'S1 Semua Jurusan',
  experience_level: 'Minimal 5 Tahun',
  salary_range: 'Kompetitif',
  deadline: '',
  status: 'open' as 'open' | 'draft' | 'closed',
  description: '',
  requirements: [] as string[],
  responsibilities: [] as string[],
  benefits: [] as string[],
})

const newReq = ref('')
const newResp = ref('')
const newBenefit = ref('')

import CreatableCombobox from './CreatableCombobox.vue'
import JobDescriptionEditor from './JobDescriptionEditor.vue'

const departmentsList = ref<string[]>([
  'Accounting',
  'Admin Gudang',
  'Administration',
  'Branch Management & Sales',
  'Engineering & R&D',
  'Finance & Accounting',
  'General Administration',
  'HRGA',
  'Human Resources (HRD)',
  'IT Support',
  'Information Technology',
  'Manufacturing & Produksi',
  'Marketing Communication',
  'Marketing & Creative',
  'Operations & Warehouse',
  'Receptionist',
  'Sales Project',
  'Sales Retail',
  'Supply Chain',
  'Telemarketing'
])

const locationsList = ref<string[]>([
  'Badung', 'Balikpapan', 'Bandung', 'Banjarmasin', 'Banyuwangi', 'Bekasi', 'Bima', 'Bogor',
  'Cilacap', 'Cirebon', 'Denpasar', 'Garut', 'Gorontalo', 'Gresik', 'Jakarta', 'Jambi',
  'Jember', 'Jombang', 'Karanganyar', 'Kebumen', 'Kediri', 'Kendari', 'Kolaka', 'Bombana',
  'Konawe Utara', 'Kudus', 'Kupang', 'Lampung', 'Lombok', 'Lumajang', 'Madiun', 'Magelang',
  'Magetan', 'Makassar', 'Malang', 'Manado', 'Mojokerto', 'Morowali', 'Nganjuk', 'Ngawi',
  'Padang', 'Palangkaraya', 'Palembang', 'Palu', 'Pekalongan', 'Pekanbaru', 'Ponorogo',
  'Pontianak', 'Probolinggo', 'Purwakarta', 'Purwodadi', 'Purwokerto', 'Samarinda', 'Semarang',
  'Sidoarjo', 'Singaraja', 'Situbondo', 'Solo', 'Sukabumi', 'Sulawesi Tenggara', 'Surabaya',
  'Surabaya (Head Office)', 'Tangerang', 'Tasikmalaya', 'Tegal', 'Temanggung', 'Tuban',
  'Tulungagung', 'Yogyakarta'
])

const typesList = ref<string[]>([
  'Full Time',
  'Kontrak',
  'Magang / Internship',
  'Part Time',
  'Freelance'
])

function matchTypeLabel(t: string | undefined | null): string {
  if (!t) return 'Full Time'
  switch (t.toLowerCase()) {
    case 'full_time': return 'Full Time'
    case 'contract': return 'Kontrak'
    case 'internship': return 'Magang / Internship'
    case 'part_time': return 'Part Time'
    case 'freelance': return 'Freelance'
    default: return t
  }
}

async function loadSpecifications() {
  try {
    const specs = await careerService.getSpecifications()
    if (specs?.departments?.length) {
      departmentsList.value = specs.departments
    }
    if (specs?.locations?.length) {
      locationsList.value = specs.locations
    }
    if (specs?.types?.length) {
      typesList.value = specs.types
    }
  } catch (e) {
    // fallback
  }
}

function onAddNewDepartment(newDept: string) {
  if (!departmentsList.value.some(d => d.toLowerCase() === newDept.toLowerCase())) {
    departmentsList.value.unshift(newDept)
  }
}

function onAddNewLocation(newLoc: string) {
  if (!locationsList.value.some(l => l.toLowerCase() === newLoc.toLowerCase())) {
    locationsList.value.unshift(newLoc)
  }
}

function onAddNewType(newType: string) {
  if (!typesList.value.some(t => t.toLowerCase() === newType.toLowerCase())) {
    typesList.value.unshift(newType)
  }
}

watch(() => props.isOpen, (open) => {
  if (open) {
    errorMessage.value = null
    loadSpecifications()
    if (props.jobToEdit) {
      form.title = props.jobToEdit.title || ''
      form.department = props.jobToEdit.department || 'Branch Management & Sales'
      form.location = props.jobToEdit.location || ''
      form.type = matchTypeLabel(props.jobToEdit.type)
      form.education_level = props.jobToEdit.education_level || ''
      form.experience_level = props.jobToEdit.experience_level || ''
      form.salary_range = props.jobToEdit.salary_range || 'Kompetitif'
      form.deadline = props.jobToEdit.deadline ? props.jobToEdit.deadline.split('T')[0] : ''
      form.status = props.jobToEdit.status || 'open'
      form.description = props.jobToEdit.description || ''

      // Parse arrays safely
      form.requirements = parseList(props.jobToEdit.requirements)
      form.responsibilities = parseList(props.jobToEdit.responsibilities)
      form.benefits = parseList(props.jobToEdit.benefits)
    } else {
      // Default new job
      form.title = ''
      form.department = 'Branch Management & Sales'
      form.location = 'Surabaya (Head Office)'
      form.type = 'Full Time'
      form.education_level = 'S1 Semua Jurusan'
      form.experience_level = 'Minimal 3-5 Tahun'
      form.salary_range = 'Kompetitif'
      // default deadline: 30 days from now
      const d = new Date()
      d.setDate(d.getDate() + 30)
      form.deadline = d.toISOString().split('T')[0]
      form.status = 'open'
      form.description = ''
      form.requirements = [
        'Kandidat harus memiliki integritas, etos kerja tinggi, dan komitmen profesional.',
        'Mampu berkomunikasi dan beradaptasi dengan baik di lingkungan kerja dinamis.'
      ]
      form.responsibilities = [
        'Melaksanakan tugas operasional sesuai KPI dan arahan manajemen perusahaan.'
      ]
      form.benefits = [
        'Gaji Pokok & Insentif Kinerja',
        'BPJS Kesehatan & Ketenagakerjaan',
        'Jenjang Karir Terbuka di Jaringan 65+ Cabang Nasional'
      ]
    }
  }
})

function parseList(val: any): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val
  try {
    const parsed = JSON.parse(val)
    if (Array.isArray(parsed)) return parsed
  } catch (e) {}
  return String(val).split('\n').filter(s => s.trim().length > 0)
}

function addRequirement() {
  if (newReq.value.trim()) {
    form.requirements.push(newReq.value.trim())
    newReq.value = ''
  }
}
function removeRequirement(index: number) {
  form.requirements.splice(index, 1)
}

function addResponsibility() {
  if (newResp.value.trim()) {
    form.responsibilities.push(newResp.value.trim())
    newResp.value = ''
  }
}
function removeResponsibility(index: number) {
  form.responsibilities.splice(index, 1)
}

function addBenefit() {
  if (newBenefit.value.trim()) {
    form.benefits.push(newBenefit.value.trim())
    newBenefit.value = ''
  }
}
function removeBenefit(index: number) {
  form.benefits.splice(index, 1)
}

async function handleSubmit() {
  if (!form.title.trim()) {
    errorMessage.value = 'Judul lowongan wajib diisi.'
    return
  }

  isSubmitting.value = true
  errorMessage.value = null

  try {
    const payload = {
      ...form,
      requirements: form.requirements,
      responsibilities: form.responsibilities,
      benefits: form.benefits
    }

    let savedJob: JobPosting
    if (props.jobToEdit) {
      savedJob = await careerService.updateJob(props.jobToEdit.id, payload)
    } else {
      savedJob = await careerService.createJob(payload)
    }

    emit('saved', savedJob)
    emit('close')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Gagal menyimpan lowongan kerja.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      
      <!-- Header -->
      <div class="px-6 py-4 border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-850 flex items-center justify-between">
        <div class="flex items-center space-x-2.5">
          <div class="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center font-semibold">
            <Briefcase class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-white text-base">
              {{ jobToEdit ? 'Edit Lowongan Kerja' : 'Posting Lowongan Kerja Baru' }}
            </h3>
            <p class="text-xs text-gray-500 dark:text-slate-400">
              Isi data posisi lowongan kerja standar PT Kencana Maju Bersama
            </p>
          </div>
        </div>
        <button 
          @click="emit('close')"
          class="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-gray-200/60 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-colors cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Body / Form -->
      <form @submit.prevent="handleSubmit" class="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
        <div v-if="errorMessage" class="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg text-red-700 dark:text-red-300 text-xs font-medium">
          {{ errorMessage }}
        </div>

        <!-- Section 1: Informasi Dasar -->
        <div class="space-y-4">
          <div class="flex items-center space-x-2 pb-2 border-b border-gray-100 dark:border-slate-800">
            <span class="w-2 h-2 rounded-full bg-red-600"></span>
            <span class="font-semibold text-gray-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">1. Informasi Posisi & Penempatan</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Title -->
            <div class="md:col-span-2">
              <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Judul Posisi Lowongan <span class="text-red-600">*</span></label>
              <input 
                v-model="form.title"
                type="text"
                placeholder="Contoh: BRANCH MANAGER AREA GORONTALO"
                required
                class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-xs font-semibold"
              />
            </div>

            <!-- Department -->
            <div>
              <CreatableCombobox
                label="Departemen / Divisi"
                v-model="form.department"
                :options="departmentsList"
                placeholder="Pilih divisi atau ketik baru (Enter)..."
                @add-new="onAddNewDepartment"
              />
            </div>

            <!-- Location -->
            <div>
              <CreatableCombobox
                label="Lokasi Penempatan / Cabang"
                v-model="form.location"
                :options="locationsList"
                placeholder="Pilih cabang atau ketik baru (Enter)..."
                @add-new="onAddNewLocation"
              />
            </div>

            <!-- Type -->
            <div>
              <CreatableCombobox
                label="Tipe Pekerjaan"
                v-model="form.type"
                :options="typesList"
                placeholder="Pilih tipe atau ketik baru (Enter)..."
                @add-new="onAddNewType"
              />
            </div>

            <!-- Salary Range -->
            <div>
              <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Kisaran Gaji (Opsional)</label>
              <input 
                v-model="form.salary_range"
                type="text"
                placeholder="Contoh: Kompetitif / 6 - 9 Juta"
                class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-red-500 outline-none text-xs"
              />
            </div>

            <!-- Education -->
            <div>
              <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Pendidikan Minimal</label>
              <input 
                v-model="form.education_level"
                type="text"
                placeholder="Contoh: S1 Semua Jurusan / D3 / SMK"
                class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-red-500 outline-none text-xs"
              />
            </div>

            <!-- Experience -->
            <div>
              <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Pengalaman Minimal</label>
              <input 
                v-model="form.experience_level"
                type="text"
                placeholder="Contoh: Minimal 3-5 Tahun / Fresh Graduate"
                class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-red-500 outline-none text-xs"
              />
            </div>

            <!-- Deadline -->
            <div>
              <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Batas Akhir Lamaran (Expired Date)</label>
              <input 
                v-model="form.deadline"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:ring-2 focus:ring-red-500 outline-none text-xs"
              />
              <span class="text-[10px] text-gray-400 dark:text-slate-500">Setelah tanggal ini, lowongan otomatis ditutup.</span>
            </div>

            <!-- Status -->
            <div>
              <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">Status Publikasi</label>
              <select 
                v-model="form.status"
                class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-red-500 outline-none text-xs bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 font-medium"
              >
                <option value="open">🟢 Open / Published (Tayang)</option>
                <option value="draft">🟡 Draft (Belum Tayang)</option>
                <option value="closed">🔴 Closed (Ditutup)</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Section 2: Ringkasan & Deskripsi -->
        <div class="space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800">
            <div class="flex items-center space-x-2">
              <span class="w-2 h-2 rounded-full bg-red-600"></span>
              <span class="font-semibold text-gray-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">2. Ringkasan & Gambaran Pekerjaan</span>
            </div>
            <span class="text-[11px] text-gray-400 dark:text-slate-500">Mendukung format tebal, miring, garis bawah, list, dan heading.</span>
          </div>

          <div>
            <JobDescriptionEditor
              v-model="form.description"
              placeholder="Jelaskan secara ringkas mengenai posisi pekerjaan ini..."
            />
          </div>
        </div>

        <!-- Section 3: Kualifikasi & Persyaratan (Requirements) -->
        <div class="space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800">
            <div class="flex items-center space-x-2">
              <span class="w-2 h-2 rounded-full bg-red-600"></span>
              <span class="font-semibold text-gray-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">3. Kualifikasi & Persyaratan</span>
            </div>
            <span class="text-[11px] text-gray-400 dark:text-slate-500">{{ form.requirements.length }} butir</span>
          </div>

          <div class="flex space-x-2">
            <input 
              v-model="newReq"
              @keydown.enter.prevent="addRequirement"
              type="text"
              placeholder="Ketik kualifikasi lalu tekan Enter atau tombol Tambah..."
              class="flex-1 px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-red-500 outline-none text-xs"
            />
            <button 
              type="button"
              @click="addRequirement"
              class="px-3 py-2 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 font-semibold rounded-lg border border-transparent dark:border-slate-700 flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>Tambah</span>
            </button>
          </div>

          <ul class="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            <li 
              v-for="(req, idx) in form.requirements" 
              :key="idx"
              class="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 text-xs"
            >
              <span class="text-gray-700 dark:text-slate-200 flex-1 pr-2">• {{ req }}</span>
              <button 
                type="button" 
                @click="removeRequirement(idx)"
                class="text-gray-400 hover:text-red-600 dark:hover:text-red-400 p-1 rounded transition-colors cursor-pointer"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </li>
          </ul>
        </div>

        <!-- Section 4: Tanggung Jawab Utama (Responsibilities) -->
        <div class="space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800">
            <div class="flex items-center space-x-2">
              <span class="w-2 h-2 rounded-full bg-red-600"></span>
              <span class="font-semibold text-gray-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">4. Tanggung Jawab Utama</span>
            </div>
            <span class="text-[11px] text-gray-400 dark:text-slate-500">{{ form.responsibilities.length }} butir</span>
          </div>

          <div class="flex space-x-2">
            <input 
              v-model="newResp"
              @keydown.enter.prevent="addResponsibility"
              type="text"
              placeholder="Ketik tanggung jawab lalu tekan Enter atau tombol Tambah..."
              class="flex-1 px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-red-500 outline-none text-xs"
            />
            <button 
              type="button"
              @click="addResponsibility"
              class="px-3 py-2 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 font-semibold rounded-lg border border-transparent dark:border-slate-700 flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>Tambah</span>
            </button>
          </div>

          <ul class="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            <li 
              v-for="(resp, idx) in form.responsibilities" 
              :key="idx"
              class="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 text-xs"
            >
              <span class="text-gray-700 dark:text-slate-200 flex-1 pr-2">• {{ resp }}</span>
              <button 
                type="button" 
                @click="removeResponsibility(idx)"
                class="text-gray-400 hover:text-red-600 dark:hover:text-red-400 p-1 rounded transition-colors cursor-pointer"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </li>
          </ul>
        </div>

        <!-- Section 5: Fasilitas & Benefit -->
        <div class="space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800">
            <div class="flex items-center space-x-2">
              <span class="w-2 h-2 rounded-full bg-red-600"></span>
              <span class="font-semibold text-gray-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">5. Fasilitas & Tunjangan (Benefits)</span>
            </div>
            <span class="text-[11px] text-gray-400 dark:text-slate-500">{{ form.benefits.length }} butir</span>
          </div>

          <div class="flex space-x-2">
            <input 
              v-model="newBenefit"
              @keydown.enter.prevent="addBenefit"
              type="text"
              placeholder="Contoh: BPJS Kesehatan & Ketenagakerjaan..."
              class="flex-1 px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-red-500 outline-none text-xs"
            />
            <button 
              type="button"
              @click="addBenefit"
              class="px-3 py-2 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 font-semibold rounded-lg border border-transparent dark:border-slate-700 flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>Tambah</span>
            </button>
          </div>

          <ul class="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            <li 
              v-for="(ben, idx) in form.benefits" 
              :key="idx"
              class="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 text-xs"
            >
              <span class="text-gray-700 dark:text-slate-200 flex-1 pr-2">✓ {{ ben }}</span>
              <button 
                type="button" 
                @click="removeBenefit(idx)"
                class="text-gray-400 hover:text-red-600 dark:hover:text-red-400 p-1 rounded transition-colors cursor-pointer"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </li>
          </ul>
        </div>

      </form>

      <!-- Footer Buttons -->
      <div class="px-6 py-4 border-t border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-850 flex items-center justify-end space-x-3">
        <button 
          type="button"
          @click="emit('close')"
          class="px-4 py-2 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          Batal
        </button>
        <button 
          type="button"
          :disabled="isSubmitting"
          @click="handleSubmit"
          class="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg shadow-sm hover:shadow transition-all flex items-center space-x-2 cursor-pointer"
        >
          <span v-if="isSubmitting">Menyimpan...</span>
          <span v-else>{{ jobToEdit ? 'Simpan Perubahan' : 'Terbitkan Lowongan' }}</span>
        </button>
      </div>

    </div>
  </div>
</template>
