<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, TrendingUp, Upload, AlertCircle, RefreshCw } from 'lucide-vue-next'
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
  revenue: '',
  notes: '',
})

const invoiceFile = ref<File | null>(null)

watch(
  () => props.event,
  (ev) => {
    if (ev) {
      const s = (ev as any).sales_update
      form.value.revenue = s?.revenue !== null && s?.revenue !== undefined ? String(s.revenue) : ''
      form.value.notes = s?.notes ?? ''
    }
  },
  { immediate: true }
)

function handleInvoiceChange(e: any) {
  invoiceFile.value = e.target.files?.[0] || null
}

async function handleSubmit() {
  if (!props.event) return

  if (form.value.revenue === '') {
    errorMessage.value = 'Omzet Aktual H+90 wajib diisi.'
    return
  }

  submitting.value = true
  errorMessage.value = ''

  try {
    const formData = new FormData()
    formData.append('revenue', String(form.value.revenue))
    formData.append('notes', form.value.notes || '')

    if (invoiceFile.value) {
      formData.append('invoice_file', invoiceFile.value)
    }

    await eventService.submitSalesUpdate(props.event.id, formData)
    emit('saved')
    emit('close')
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan pembaruan omzet H+90.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen && event" class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl p-6">
      <!-- Modal Header -->
      <div class="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Tahap 3: Khusus Sales (H+90)
          </span>
          <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">
            Pembaruan Omzet H+90
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Diisi setelah 90 hari sejak tanggal event. Marketing akan memverifikasi angka final.
          </p>
          <div class="mt-2 inline-flex items-center space-x-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-mono text-slate-700 dark:text-slate-300">
            <span class="font-bold text-[#E30613]">{{ event.code }}</span>
            <span>•</span>
            <span class="truncate max-w-xs">{{ event.name }}</span>
          </div>
        </div>
        <button
          @click="emit('close')"
          class="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Error Alert -->
      <div v-if="errorMessage" class="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium border border-rose-200 flex items-center space-x-2">
        <AlertCircle class="w-4 h-4 shrink-0 text-rose-600" />
        <span>{{ errorMessage }}</span>
      </div>

      <div class="p-3 bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-xl mb-4 text-xs text-purple-900 dark:text-purple-200">
        <p class="font-semibold mb-1">Standar Evaluasi Event Sales:</p>
        <p>Ambang batas layak: Rasio Omzet terhadap Biaya Proposal minimal <strong>10.0x</strong>. Angka akan diverifikasi tim Marketing.</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 text-xs">
        <!-- 1. Omzet Aktual H+90 -->
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Omzet Aktual H+90 <span class="text-rose-500">*</span>
          </label>
          <input
            v-model="form.revenue"
            type="number"
            required
            min="0"
            placeholder="Masukkan nilai invoice yang tercatat sampai H+90 dan tidak dibatalkan. Gunakan angka tanpa Rp dan tanpa pemisah ribuan."
            class="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm focus:ring-1 focus:ring-purple-500"
          />
          <span class="text-[10px] text-slate-400 mt-1 block leading-relaxed">
            Masukkan nilai invoice yang tercatat sampai H+90 dan tidak dibatalkan. Gunakan angka tanpa Rp dan tanpa pemisah ribuan.
          </span>
          <span v-if="event.proposal_cost" class="text-[10px] text-purple-600 dark:text-purple-400 mt-0.5 block font-medium">
            Biaya proposal: {{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(event.proposal_cost) }}
            (Target omzet min 10x: {{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(event.proposal_cost * 10) }})
          </span>
        </div>

        <!-- 2. Catatan Omzet H+90 (Opsional) -->
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Catatan Omzet H+90 (Opsional)
          </label>
          <textarea
            v-model="form.notes"
            rows="3"
            placeholder="Rincian nomor invoice, nota transaksi, atau catatan rekonsiliasi omzet..."
            class="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-purple-500 text-xs"
          ></textarea>
        </div>

        <!-- Upload Laporan SP/Invoice H+90 -->
        <div class="p-3 bg-slate-50/60 dark:bg-slate-800/30 rounded-xl border border-slate-200/60 dark:border-slate-800">
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Upload Laporan SP/Invoice H+90
          </label>
          <p class="text-[10px] text-slate-500 dark:text-slate-400 mb-2 leading-relaxed">
            Wajib upload laporan Excel jika event menghasilkan SP atau Invoice. Jika tidak ada, boleh dikosongkan.
            <a
              href="/assets/Template_Laporan_SP_Invoice_H90.xlsx"
              download
              class="text-purple-600 dark:text-purple-400 underline hover:text-purple-700 font-medium"
            >Unduh template</a>
          </p>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            @change="handleInvoiceChange"
            class="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-200 dark:file:bg-slate-700 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-300"
          />
          <span class="text-[10px] text-slate-400 mt-1 block">
            Upload 1 file yang didukung: spreadsheet. Maks 10 MB.
          </span>
        </div>

        <!-- Buttons -->
        <div class="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            @click="emit('close')"
            class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Batal
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="px-5 py-2.5 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition disabled:opacity-50 flex items-center space-x-1.5"
          >
            <RefreshCw v-if="submitting" class="w-3.5 h-3.5 animate-spin" />
            <span>{{ submitting ? 'Menyimpan...' : 'Simpan Pembaruan Omzet H+90' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
