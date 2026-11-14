<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, Upload, Users, DollarSign, FileCheck } from 'lucide-vue-next'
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
  actual_participants: 0,
  valid_leads: 0,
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
      form.value.actual_participants = rep?.actual_participants ?? 0
      form.value.valid_leads = rep?.valid_leads ?? 0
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
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan laporan pasca-event.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen && event" class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl p-6">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Tahap 2: Sesudah Event
          </span>
          <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">
            Laporan Realisasi Pasca-Event
          </h2>
          <p class="text-xs text-slate-500 font-mono mt-0.5">
            {{ event.code }} — {{ event.name }}
          </p>
        </div>
        <button
          @click="emit('close')"
          class="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <div v-if="errorMessage" class="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 text-xs font-medium border border-rose-200">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Peserta Aktual Hadir <span class="text-rose-500">*</span>
            </label>
            <input
              v-model.number="form.actual_participants"
              type="number"
              required
              min="0"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
            />
            <span class="text-[10px] text-slate-400">Dasar kuota survei minimal</span>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Lead Valid yang Didapat <span class="text-rose-500">*</span>
            </label>
            <input
              v-model.number="form.valid_leads"
              type="number"
              required
              min="0"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
            />
          </div>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Biaya Aktual Tim Cabang (Rp) <span class="text-rose-500">*</span>
          </label>
          <input
            v-model="form.actual_team_cost"
            type="number"
            required
            min="0"
            placeholder="Realisasi pengeluaran tim cabang"
            class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
          />
          <span class="text-[10px] text-slate-400">Total Biaya Aktual = Biaya Proposal (Fixed) + Biaya Aktual Tim</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Bukti Presensi / Daftar Hadir
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.png,.webp,.xlsx,.csv"
              @change="handleAttendanceFile"
              class="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200"
            />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Foto / Dokumentasi Acara
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.png,.webp,.zip"
              @change="handleDocFile"
              class="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200"
            />
          </div>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Catatan Pelaksanaan Acara
          </label>
          <textarea
            v-model="form.notes"
            rows="3"
            placeholder="Ringkasan antusiasme peserta, kendala teknis, atau catatan pengeluaran..."
            class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
          ></textarea>
        </div>

        <div class="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            @click="emit('close')"
            class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            Batal
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition disabled:opacity-50"
          >
            {{ submitting ? 'Menyimpan...' : 'Submit Laporan Pasca-Event' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
