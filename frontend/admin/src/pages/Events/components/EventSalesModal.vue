<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, TrendingUp, Upload } from 'lucide-vue-next'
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
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl p-6">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Tahap 3: Khusus Sales (H+90)
          </span>
          <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">
            Pembaruan Realisasi Omzet H+90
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

      <div class="p-3 bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-xl mb-4 text-xs text-purple-900 dark:text-purple-200">
        <p class="font-semibold mb-1">Standar Evaluasi Event Sales:</p>
        <p>Ambang batas layak: Rasio Omzet terhadap Biaya Proposal minimal <strong>10.0x</strong>. Wajib dilampiri bukti invoice resmi yang sah.</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Realisasi Omzet Penjualan H+90 (Rp) <span class="text-rose-500">*</span>
          </label>
          <input
            v-model="form.revenue"
            type="number"
            required
            min="0"
            placeholder="Misal: 150000000"
            class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm"
          />
          <span class="text-[10px] text-slate-400">
            Biaya proposal: {{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(event.proposal_cost) }}
            (Target omzet min: {{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(event.proposal_cost * 10) }})
          </span>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Unggah Bukti Faktur / Invoice Penjualan <span class="text-rose-500">*</span>
          </label>
          <input
            type="file"
            accept=".pdf,.jpg,.png,.webp,.xlsx,.zip"
            @change="handleInvoiceChange"
            class="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200"
          />
        </div>

        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Catatan Rekonsiliasi & Transaksi
          </label>
          <textarea
            v-model="form.notes"
            rows="3"
            placeholder="Rincian transaksi closing rekanan toko atau invoice terkait..."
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
            class="px-5 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition disabled:opacity-50"
          >
            {{ submitting ? 'Menyimpan...' : 'Submit Omzet H+90' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
