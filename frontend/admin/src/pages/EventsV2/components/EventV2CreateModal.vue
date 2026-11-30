<script setup lang="ts">
import { ref, computed } from 'vue'
import { X, Info } from 'lucide-vue-next'
import {
  BRANCHES_V2,
  BUDGET_CATEGORIES,
  EVENT_TYPES_V2,
  TIER_KPI_TARGETS,
  formatRupiahId,
  type BrdEventType,
  type EventFormat,
  type BudgetItemV2,
} from '../../../data/eventsV2Mock'
import { useEventsV2Store } from '../../../composables/useEventsV2Store'

defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created', id: number): void
}>()

const store = useEventsV2Store()

const name = ref('')
const eventType = ref<BrdEventType>('Gathering Customer')
const format = ref<EventFormat>('Hadir Staff')
const branchNo = ref<number>(1)
const location = ref('')
const date = ref('2027-04-10')
const timeRange = ref('09:00 - 15:00 WIB')
const goal = ref('')
const productsInput = ref('Kencana Truss, Spandek Kencana')
const picName = ref('')
const proposalPdfName = ref('Proposal_Event_2027.pdf')

const budgetInputs = ref<Record<string, number>>({
  venue: 10000000,
  konsumsi: 8000000,
  benefit: 3000000,
  perlengkapan: 2000000,
  dekorasi_branding: 2500000,
  transportasi: 1500000,
  dokumentasi: 1500000,
  lainnya: 500000,
})

const selectedBranch = computed(() => BRANCHES_V2.find((b) => b.no === branchNo.value) || BRANCHES_V2[0])
const effectiveTier = computed(() => (format.value === 'Event Kit' ? 'C' : selectedBranch.value.tier))
const targetKpi = computed(() => TIER_KPI_TARGETS[effectiveTier.value])

const totalBudgetProposed = computed(() =>
  Object.values(budgetInputs.value).reduce((s, v) => s + (Number(v) || 0), 0)
)

function submitForm(submitImmediately: boolean) {
  if (!name.value.trim() || !location.value.trim() || !date.value) {
    alert('Nama event, lokasi, dan tanggal wajib diisi.')
    return
  }

  const budgets: BudgetItemV2[] = BUDGET_CATEGORIES.map((c) => ({
    category: c.key,
    label: c.label,
    proposed: Number(budgetInputs.value[c.key]) || 0,
    approved: 0,
    actual: 0,
  }))

  const created = store.addEvent({
    name: name.value.trim(),
    eventType: eventType.value,
    format: format.value,
    branchNo: branchNo.value,
    location: location.value.trim(),
    date: date.value,
    timeRange: timeRange.value,
    goal: goal.value.trim() || 'Brand awareness & akuisisi pelanggan cabang',
    products: productsInput.value.split(',').map((s) => s.trim()).filter(Boolean),
    picName: picName.value.trim() || selectedBranch.value.kacab,
    proposalPdfName: proposalPdfName.value,
    budgets,
    submitImmediately,
  })

  name.value = ''
  location.value = ''
  goal.value = ''
  emit('created', created.id)
  emit('close')
}
</script>

<template>
  <div v-if="isOpen" class="corp-modal-backdrop p-3 sm:p-5">
    <div class="corp-modal-panel w-full max-w-3xl max-h-[92vh] flex flex-col">
      <div class="px-5 py-4 border-b border-[#E0E5EB] dark:border-slate-800 flex items-center justify-between bg-[#F3F5F7] dark:bg-slate-900">
        <div>
          <h2 class="text-base font-semibold text-[#263445] dark:text-white">Ajukan Event Baru (BRD v1.3)</h2>
          <p class="text-xs text-[#64748B]">Area, Staff Event, Tier, dan Target KPI dipetakan otomatis dari cabang &amp; format event.</p>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-md text-[#64748B] hover:bg-white cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div class="sm:col-span-2">
            <label class="block font-semibold mb-1">Nama Event <span class="text-red-600">*</span></label>
            <input v-model="name" type="text" placeholder="Contoh: Gathering Aplikator Baja Ringan Surabaya" class="corp-input text-slate-800 dark:text-slate-100" />
          </div>

          <div>
            <label class="block font-semibold mb-1">Cabang Penyelenggara <span class="text-red-600">*</span></label>
            <select v-model="branchNo" class="corp-select w-full text-slate-800 dark:text-slate-100">
              <option v-for="b in BRANCHES_V2" :key="b.no" :value="b.no">
                {{ b.no }}. {{ b.name }} — Tier {{ b.tier }} ({{ b.staffSlot }})
              </option>
            </select>
          </div>

          <div>
            <label class="block font-semibold mb-1">Format Event <span class="text-red-600">*</span></label>
            <select v-model="format" class="corp-select w-full text-slate-800 dark:text-slate-100">
              <option value="Hadir Staff">Hadir Staff (PIC Lapangan Area)</option>
              <option value="Event Kit">Event Kit (Mandiri Cabang — KPI Tier C)</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold mb-1">Jenis Event <span class="text-red-600">*</span></label>
            <select v-model="eventType" class="corp-select w-full text-slate-800 dark:text-slate-100">
              <option v-for="t in EVENT_TYPES_V2" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold mb-1">Tanggal Pelaksanaan <span class="text-red-600">*</span></label>
            <input v-model="date" type="date" class="corp-input text-slate-800 dark:text-slate-100" />
          </div>

          <div>
            <label class="block font-semibold mb-1">Lokasi Event <span class="text-red-600">*</span></label>
            <input v-model="location" type="text" placeholder="Nama Hotel / Gudang / Venue" class="corp-input text-slate-800 dark:text-slate-100" />
          </div>

          <div>
            <label class="block font-semibold mb-1">PIC Event</label>
            <input v-model="picName" type="text" :placeholder="selectedBranch.kacab" class="corp-input text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div class="p-3.5 rounded-md bg-[#F3F5F7] dark:bg-slate-800/60 border border-[#E0E5EB] dark:border-slate-700 space-y-1">
          <p class="font-semibold text-[#203B5B] dark:text-white">
            Pemetaan Area &amp; Target KPI: {{ selectedBranch.area }} · {{ selectedBranch.staffSlot }} · {{ selectedBranch.cluster }}
          </p>
          <p class="text-[#64748B]">
            Cabang Tier {{ selectedBranch.tier }} ({{ format }}) → menggunakan standar <strong>Tier {{ effectiveTier }}</strong>:
            Peserta <strong>{{ targetKpi.pesertaHadir }}</strong> · Leads <strong>{{ targetKpi.leadsValid }}</strong> · Leads Hot <strong>{{ targetKpi.leadsHot }}</strong> · SP 30h <strong>{{ targetKpi.transaksi30Hari }}</strong> · Rasio Omzet:Biaya <strong>{{ targetKpi.omzetBiayaRatio }}x</strong>.
          </p>
        </div>

        <div class="space-y-2">
          <label class="block font-semibold">Tujuan &amp; Produk Fokus</label>
          <input v-model="goal" type="text" placeholder="Tujuan event (awareness, edukasi produk, akuisisi kontraktor...)" class="corp-input text-slate-800 dark:text-slate-100" />
          <input v-model="productsInput" type="text" placeholder="Produk fokus (pisahkan dengan koma)" class="corp-input text-slate-800 dark:text-slate-100" />
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="font-semibold text-sm">Estimasi Anggaran 8 Kategori</label>
            <span class="font-semibold text-[#203B5B] dark:text-white tabular-nums">Total: {{ formatRupiahId(totalBudgetProposed) }}</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div v-for="cat in BUDGET_CATEGORIES" :key="cat.key" class="flex items-center justify-between gap-2 p-2 rounded-md border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[#263445] dark:text-slate-300">{{ cat.label }}</span>
              <input v-model.number="budgetInputs[cat.key]" type="number" min="0" step="100000" class="corp-input w-32 text-right font-mono py-1 text-slate-800 dark:text-slate-100" />
            </div>
          </div>
        </div>

        <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700 flex items-center justify-between">
          <div class="flex items-center gap-2 text-[#64748B]">
            <Info class="w-4 h-4" />
            <span>Proposal Wajib PDF: <strong class="text-[#263445] dark:text-white">{{ proposalPdfName }}</strong></span>
          </div>
          <span class="text-[#203B5B] dark:text-slate-200 font-semibold">+ Tautan QR Survey Otomatis</span>
        </div>
      </div>

      <div class="px-5 py-3.5 border-t border-[#E0E5EB] dark:border-slate-800 flex justify-end gap-2 bg-[#F3F5F7] dark:bg-slate-900">
        <button @click="emit('close')" class="corp-btn-secondary">Batal</button>
        <button @click="submitForm(false)" class="corp-btn-navy">Simpan Draft</button>
        <button @click="submitForm(true)" class="corp-btn-primary">Kirim Pengajuan</button>
      </div>
    </div>
  </div>
</template>
