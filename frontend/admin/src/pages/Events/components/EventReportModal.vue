<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, Upload, Users, DollarSign, FileCheck, AlertCircle, RefreshCw } from 'lucide-vue-next'
import { eventService, type EventListItem, type EventDetail } from '../../../services/eventService'

const props = defineProps<{
  isOpen: boolean
  event: EventListItem | EventDetail | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const submitting = ref(false)
const errorMessage = ref('')

const form = ref({
  actual_participants: '',
  valid_leads: '',
  actual_team_cost: '',
  notes: '',
})

const attendanceFile = ref<File | null>(null)
const docFile = ref<File | null>(null)

watch(
  () => props.event,
  (ev) => {
    if (ev) {
      const rep = (ev as any).report
      form.value.actual_participants = rep?.actual_participants !== null && rep?.actual_participants !== undefined ? String(rep.actual_participants) : ''
      form.value.valid_leads = rep?.valid_leads !== null && rep?.valid_leads !== undefined ? String(rep.valid_leads) : ''
      form.value.actual_team_cost = rep?.actual_team_cost !== null && rep?.actual_team_cost !== undefined ? String(rep.actual_team_cost) : ''
      form.value.notes = rep?.notes ?? ''
    }
  },
  { immediate: true }
)

function handleAttendanceFile(e: any) {
  attendanceFile.value = e.target.files?.[0] || null
}

function handleDocFile(e: any) {
  docFile.value = e.target.files?.[0] || null
}

async function handleSubmit() {
  if (!props.event) return

  if (form.value.actual_participants === '') {
    errorMessage.value = 'Realisasi Peserta wajib diisi.'
    return
  }
  if (form.value.valid_leads === '') {
    errorMessage.value = 'Realisasi Lead Valid wajib diisi.'
    return
  }
  if (form.value.actual_team_cost === '') {
    errorMessage.value = 'Biaya Aktual Tim wajib diisi.'
    return
  }

  submitting.value = true
  errorMessage.value = ''

  try {
    const formData = new FormData()
    formData.append('actual_participants', String(form.value.actual_participants))
    formData.append('valid_leads', String(form.value.valid_leads))
    formData.append('actual_team_cost', String(form.value.actual_team_cost))
    formData.append('notes', form.value.notes || '')

    if (attendanceFile.value) {
      formData.append('attendance_doc', attendanceFile.value)
    }
    if (docFile.value) {
      formData.append('documentation_doc', docFile.value)
    }

    await eventService.submitReport(props.event.id, formData)
    emit('saved')
    emit('close')
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan laporan setelah event.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen && event" class="corp-modal-backdrop">
    <div class="corp-modal-panel w-full max-w-xl max-h-[92vh] overflow-y-auto p-5">
      <!-- Modal Header -->
      <div class="flex items-start justify-between pb-3.5 border-b border-[#E0E5EB] dark:border-slate-800 mb-4">
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#203B5B] dark:text-slate-300">
            Tahap 2: Sesudah Event
          </span>
          <h2 class="text-base font-semibold text-[#263445] dark:text-white mt-0.5">
            Laporan Setelah Event
          </h2>
          <p class="text-xs text-[#64748B] mt-0.5">
            Diisi setelah event selesai. Data berstatus Belum Diperiksa sampai diverifikasi Marketing.
          </p>
          <div class="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700 rounded text-xs font-mono">
            <span class="font-semibold text-[#203B5B] dark:text-slate-200">{{ event.code }}</span>
            <span class="text-[#64748B]">&bull;</span>
            <span class="truncate max-w-xs text-[#263445] dark:text-slate-300">{{ event.name }}</span>
          </div>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-md text-[#64748B] hover:bg-[#F3F5F7] cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Error Alert -->
      <div v-if="errorMessage" class="mb-4 p-3 rounded-md bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-medium border border-red-200 flex items-center gap-2 dark:border-red-900/60">
        <AlertCircle class="w-4 h-4 shrink-0 text-red-600" />
        <span>{{ errorMessage }}</span>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">
              Realisasi Peserta <span class="text-red-600">*</span>
            </label>
            <input v-model.number="form.actual_participants" type="number" required min="0" placeholder="Jumlah peserta hadir" class="corp-input font-semibold text-slate-800 dark:text-slate-100" />
            <span class="text-[11px] text-[#64748B] mt-1 block">Jumlah peserta yang hadir di lokasi.</span>
          </div>

          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">
              Realisasi Lead Valid <span class="text-red-600">*</span>
            </label>
            <input v-model.number="form.valid_leads" type="number" required min="0" placeholder="Jumlah lead valid" class="corp-input font-semibold text-slate-800 dark:text-slate-100" />
            <span class="text-[11px] text-[#64748B] mt-1 block">Jumlah lead valid yang diperoleh.</span>
          </div>
        </div>

        <div class="p-3.5 bg-[#F3F5F7] dark:bg-slate-800/60 rounded-md border border-[#E0E5EB] dark:border-slate-700">
          <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">
            Biaya Aktual Tim <span class="text-red-600">*</span>
          </label>
          <input v-model="form.actual_team_cost" type="number" required min="0" placeholder="Angka rupiah tanpa Rp dan pemisah ribuan" class="corp-input font-semibold text-slate-800 dark:text-slate-100" />
          <span class="text-[11px] text-[#64748B] mt-1 block">Masukkan angka rupiah tanpa Rp dan tanpa pemisah ribuan.</span>
        </div>

        <div>
          <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Catatan Utama</label>
          <textarea v-model="form.notes" rows="3" placeholder="Ringkasan antusiasme peserta, kendala teknis, atau catatan pengeluaran..." class="corp-input text-slate-800 dark:text-slate-100"></textarea>
        </div>

        <details class="p-3 bg-[#F3F5F7] dark:bg-slate-800/40 rounded-md border border-[#E0E5EB] dark:border-slate-700 group">
          <summary class="font-semibold text-[#263445] dark:text-slate-300 cursor-pointer list-none flex items-center justify-between text-xs">
            <span>Lampiran Dokumen Bukti Acara (Presensi &amp; Foto)</span>
            <span class="text-[#64748B] text-xs transition group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-3 pt-3 border-t border-[#E0E5EB] dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Bukti Presensi / Daftar Hadir</label>
              <input type="file" accept=".pdf,.jpg,.png,.webp,.xlsx,.csv" @change="handleAttendanceFile" class="w-full text-xs text-[#64748B] file:mr-2 file:py-1 file:px-2.5 file:rounded file:border file:border-[#E0E5EB] file:text-xs file:font-semibold file:bg-white file:text-[#263445] text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Foto / Dokumentasi Acara</label>
              <input type="file" accept=".pdf,.jpg,.png,.webp,.zip" @change="handleDocFile" class="w-full text-xs text-[#64748B] file:mr-2 file:py-1 file:px-2.5 file:rounded file:border file:border-[#E0E5EB] file:text-xs file:font-semibold file:bg-white file:text-[#263445] text-slate-800 dark:text-slate-100" />
            </div>
          </div>
        </details>

        <div class="flex items-center justify-end gap-2 pt-3 border-t border-[#E0E5EB] dark:border-slate-800">
          <button type="button" @click="emit('close')" class="corp-btn-secondary">Batal</button>
          <button type="submit" :disabled="submitting" class="corp-btn-primary">
            <RefreshCw v-if="submitting" class="w-3.5 h-3.5 animate-spin" />
            <span>{{ submitting ? 'Menyimpan...' : 'Submit Laporan Setelah Event' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
