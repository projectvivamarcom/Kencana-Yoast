<script setup lang="ts">
import { ref } from 'vue'
import { AlertTriangle, CheckCircle2, X } from 'lucide-vue-next'
import type { JobPosting } from '../types/career.types'
import { careerService } from '../services/career.service'

const props = defineProps<{
  isOpen: boolean
  job: JobPosting | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'closed', result: { message: string; rejected_count: number }): void
}>()

const rejectRemaining = ref(true)
const rejectionReason = ref('Posisi ini telah berhasil terisi oleh kandidat lain. Terima kasih atas partisipasi dan antusiasme Anda.')
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)

async function handleConfirmClose() {
  if (!props.job) return

  isSubmitting.value = true
  errorMessage.value = null

  try {
    const res = await careerService.closeJob(
      props.job.id,
      rejectRemaining.value,
      rejectionReason.value
    )
    emit('closed', res)
    emit('close')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Gagal menutup lowongan pekerjaan.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen && job" class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      
      <!-- Header -->
      <div class="p-5 border-b border-gray-100 dark:border-slate-800 flex items-start justify-between bg-amber-50/50 dark:bg-amber-950/40">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle class="w-5 h-5" />
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
              Tutup Lowongan & Selesaikan Pelamar
            </h3>
            <p class="text-xs text-gray-500 dark:text-slate-400">
              {{ job.title }}
            </p>
          </div>
        </div>
        <button 
          @click="emit('close')"
          class="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 p-1 rounded-lg transition-colors cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-6 space-y-5 text-xs text-gray-600 dark:text-slate-300">
        <div v-if="errorMessage" class="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg text-red-700 dark:text-red-300 font-medium">
          {{ errorMessage }}
        </div>

        <p class="leading-relaxed">
          Apakah Anda ingin menutup lowongan <strong class="text-gray-900 dark:text-white font-semibold">{{ job.title }}</strong>? Lowongan ini tidak akan lagi menerima pendaftaran baru dari kandidat.
        </p>

        <!-- Smart Auto-Reject Card -->
        <div class="p-4 rounded-lg bg-gray-50 dark:bg-slate-850 border border-gray-200 dark:border-slate-750 space-y-3">
          <label class="flex items-start space-x-2.5 cursor-pointer select-none">
            <input 
              v-model="rejectRemaining"
              type="checkbox"
              class="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500 mt-0.5 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            />
            <div>
              <span class="font-semibold text-gray-900 dark:text-slate-100 block">
                Otomatis tandai seluruh sisa pelamar sebagai "Ditolak / Belum Terpilih"
              </span>
              <span class="text-[11px] text-gray-500 leading-tight block mt-0.5 dark:text-slate-400">
                Sistem akan langsung menyelesaikan seluruh pelamar tersisa yang berstatus pending/screening/interview dalam 1 detik tanpa perlu mengubah satu per satu.
              </span>
            </div>
          </label>

          <div v-if="rejectRemaining" class="pt-2 border-t border-gray-200/80 dark:border-slate-700 space-y-1.5">
            <label class="block font-semibold text-gray-700 dark:text-slate-300 text-[11px]">
              Alasan Penolakan Standar:
            </label>
            <textarea 
              v-model="rejectionReason"
              rows="2"
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-xs outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
            ></textarea>
          </div>
        </div>

        <div class="flex items-center space-x-2 text-[11px] text-gray-500 dark:text-slate-400">
          <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Kandidat yang sudah berstatus <strong>Diterima (Hired)</strong> tidak akan terpengaruh.</span>
        </div>
      </div>

      <!-- Footer Buttons -->
      <div class="px-6 py-4 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-850 flex items-center justify-end space-x-3">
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
          @click="handleConfirmClose"
          class="px-5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 rounded-lg shadow-sm hover:shadow transition-all cursor-pointer"
        >
          <span v-if="isSubmitting">Memproses...</span>
          <span v-else>Ya, Tutup Lowongan Ini</span>
        </button>
      </div>

    </div>
  </div>
</template>

