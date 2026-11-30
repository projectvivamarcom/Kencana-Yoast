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
  <div v-if="isOpen && event" class="corp-modal-backdrop">
    <div class="corp-modal-panel w-full max-w-lg max-h-[92vh] overflow-y-auto p-5">
      <div class="flex items-start justify-between pb-3.5 border-b border-[#E0E5EB] dark:border-slate-800 mb-4">
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#203B5B] dark:text-slate-300">
            Tahap 3: Khusus Sales (H+90)
          </span>
          <h2 class="text-base font-semibold text-[#263445] dark:text-white mt-0.5">
            Pembaruan Omzet H+90
          </h2>
          <p class="text-xs text-[#64748B] mt-0.5">
            Diisi setelah 90 hari sejak tanggal event. Marketing akan memverifikasi angka final.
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

      <div v-if="errorMessage" class="mb-4 p-3 rounded-md bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-medium border border-red-200 flex items-center gap-2 dark:border-red-900/60">
        <AlertCircle class="w-4 h-4 shrink-0 text-red-600" />
        <span>{{ errorMessage }}</span>
      </div>

      <div class="p-3 bg-[#F3F5F7] dark:bg-slate-800/60 border border-[#E0E5EB] dark:border-slate-700 rounded-md mb-4 text-xs text-[#263445] dark:text-slate-200">
        <p class="font-semibold mb-0.5">Standar Evaluasi Event Sales:</p>
        <p class="text-[#64748B]">Ambang batas layak: Rasio Omzet terhadap Biaya Proposal minimal <strong class="text-[#203B5B] dark:text-white">10.0x</strong>.</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 text-xs">
        <div>
          <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">
            Omzet Aktual H+90 <span class="text-red-600">*</span>
          </label>
          <input v-model="form.revenue" type="number" required min="0" placeholder="Nilai invoice sampai H+90 tanpa Rp" class="corp-input font-semibold text-slate-800 dark:text-slate-100" />
          <span class="text-[11px] text-[#64748B] mt-1 block">
            Masukkan nilai invoice tercatat sampai H+90 (tanpa Rp dan tanpa pemisah ribuan).
          </span>
          <span v-if="event.proposal_cost" class="text-[11px] text-[#203B5B] dark:text-slate-300 mt-0.5 block font-medium tabular-nums">
            Biaya proposal: {{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(event.proposal_cost) }}
            (Target min 10x: {{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(event.proposal_cost * 10) }})
          </span>
        </div>

        <div>
          <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Catatan Omzet H+90 (Opsional)</label>
          <textarea v-model="form.notes" rows="3" placeholder="Rincian nomor invoice, nota transaksi, atau catatan rekonsiliasi..." class="corp-input text-slate-800 dark:text-slate-100"></textarea>
        </div>

        <div class="p-3 bg-[#F3F5F7] dark:bg-slate-800/40 rounded-md border border-[#E0E5EB] dark:border-slate-700">
          <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Upload Laporan SP/Invoice H+90</label>
          <p class="text-[11px] text-[#64748B] mb-2">
            Upload laporan Excel jika event menghasilkan SP/Invoice.
            <a href="/assets/Template_Laporan_SP_Invoice_H90.xlsx" download class="text-[#203B5B] dark:text-slate-200 underline font-semibold">Unduh template</a>
          </p>
          <input type="file" accept=".xlsx,.xls,.csv" @change="handleInvoiceChange" class="w-full text-xs text-[#64748B] file:mr-2 file:py-1 file:px-2.5 file:rounded file:border file:border-[#E0E5EB] file:text-xs file:font-semibold file:bg-white file:text-[#263445] text-slate-800 dark:text-slate-100" />
          <span class="text-[11px] text-[#64748B] mt-1 block">Maksimal 10 MB (.xlsx, .xls, .csv).</span>
        </div>

        <div class="flex items-center justify-end gap-2 pt-3 border-t border-[#E0E5EB] dark:border-slate-800">
          <button type="button" @click="emit('close')" class="corp-btn-secondary">Batal</button>
          <button type="submit" :disabled="submitting" class="corp-btn-primary">
            <RefreshCw v-if="submitting" class="w-3.5 h-3.5 animate-spin" />
            <span>{{ submitting ? 'Menyimpan...' : 'Simpan Pembaruan Omzet H+90' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
