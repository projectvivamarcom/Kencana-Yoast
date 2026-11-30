<script setup lang="ts">
import { ref, watch } from 'vue'
import { Calendar, X } from 'lucide-vue-next'
import type { JobPosting } from '../types/career.types'
import { careerService } from '../services/career.service'

const props = defineProps<{
  isOpen: boolean
  job: JobPosting | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'extended', job: JobPosting): void
}>()

const newDeadline = ref('')
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)

watch(() => props.isOpen, (open) => {
  if (open && props.job) {
    errorMessage.value = null
    const d = new Date()
    d.setDate(d.getDate() + 30)
    newDeadline.value = d.toISOString().split('T')[0]
  }
})

async function handleConfirmExtend() {
  if (!props.job || !newDeadline.value) return

  isSubmitting.value = true
  errorMessage.value = null

  try {
    const updated = await careerService.extendDeadline(props.job.id, newDeadline.value)
    emit('extended', updated)
    emit('close')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Gagal memperpanjang batas waktu.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen && job" class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      
      <!-- Header -->
      <div class="p-5 border-b border-gray-100 dark:border-slate-800 flex items-start justify-between bg-blue-50/50 dark:bg-blue-950/40">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Calendar class="w-5 h-5" />
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-white text-sm">
              Perpanjang Batas Waktu Lowongan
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
      <div class="p-6 space-y-4 text-xs">
        <div v-if="errorMessage" class="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg text-red-700 dark:text-red-300 font-medium">
          {{ errorMessage }}
        </div>

        <div>
          <label class="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
            Pilih Tanggal Batas Akhir Baru:
          </label>
          <input 
            v-model="newDeadline"
            type="date"
            class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
          />
          <span class="text-[11px] text-gray-500 mt-1 block dark:text-slate-400">
            Lowongan akan otomatis dibuka kembali (*Status: Open*) dan dapat menerima pelamar hingga tanggal ini.
          </span>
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
          :disabled="isSubmitting || !newDeadline"
          @click="handleConfirmExtend"
          class="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm hover:shadow transition-all cursor-pointer"
        >
          <span v-if="isSubmitting">Menyimpan...</span>
          <span v-else>Perpanjang Batas Waktu</span>
        </button>
      </div>

    </div>
  </div>
</template>

