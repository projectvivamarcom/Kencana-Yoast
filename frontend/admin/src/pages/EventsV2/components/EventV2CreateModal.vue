<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { X, Info, Upload, AlertCircle } from 'lucide-vue-next'
import { BRANCHES_V2, TIER_KPI_TARGETS, formatRupiahId } from '../../../data/eventsV2Mock'
import { eventsV2Api } from '../../../services/eventsV2Api'

defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created', id: number): void
}>()

const EVENT_TYPE_OPTIONS = [
  'Gathering Customer',
  'Exhibition',
  'Sponsorship',
  'CSR',
  'Event Media',
  'Lainnya',
] as const

const name = ref('')
const eventCategory = ref<string>('Gathering Customer')
const customEventType = ref('')
const branchNo = ref<number>(1)
const apiBranches = ref<Array<{ id: number; name: string }>>([])
const location = ref('')
const startDate = ref(new Date().toISOString().slice(0, 10))
const endDate = ref(new Date().toISOString().slice(0, 10))
const goal = ref<'sales' | 'awareness' | 'relationship'>('sales')
const targetParticipants = ref<number>(100)
const targetLeads = ref<number>(30)
const productsInput = ref('Kencana Truss, Spandek Kencana')
const picName = ref('')
const proposalCost = ref<number>(0)
const benefit = ref('')
const proposalFile = ref<File | null>(null)
const supportingFile = ref<File | null>(null)

const submitting = ref(false)
const errorMsg = ref('')

const selectedBranch = computed(() => BRANCHES_V2.find((b) => b.no === branchNo.value) || BRANCHES_V2[0])
const targetKpi = computed(() => TIER_KPI_TARGETS[selectedBranch.value.tier])

const resolvedBranchId = computed(() => {
  const match = apiBranches.value.find(
    (b) => b.name.toUpperCase() === selectedBranch.value.name.toUpperCase()
  )
  return match?.id ?? apiBranches.value[0]?.id ?? 1
})

onMounted(async () => {
  try {
    const res = await eventsV2Api.getBranches()
    apiBranches.value = res?.data ?? res ?? []
  } catch {
    // Will fallback to branchNo if branches endpoint is unavailable
  }
})

function onProposalChange(e: Event) {
  const input = e.target as HTMLInputElement
  proposalFile.value = input.files?.[0] ?? null
}

function onSupportingChange(e: Event) {
  const input = e.target as HTMLInputElement
  supportingFile.value = input.files?.[0] ?? null
}

async function submitForm() {
  errorMsg.value = ''

  if (!name.value.trim() || !location.value.trim() || !picName.value.trim()) {
    errorMsg.value = 'Nama event, lokasi, dan PIC wajib diisi.'
    return
  }
  if (eventCategory.value === 'Lainnya' && !customEventType.value.trim()) {
    errorMsg.value = 'Silakan ketik jenis event manual karena Anda memilih Lainnya.'
    return
  }
  if (!startDate.value || !endDate.value) {
    errorMsg.value = 'Tanggal mulai dan tanggal berakhir wajib diisi.'
    return
  }
  if (endDate.value < startDate.value) {
    errorMsg.value = 'Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.'
    return
  }
  if (!proposalCost.value || Number(proposalCost.value) <= 0) {
    errorMsg.value = 'Biaya proposal wajib diisi dan harus lebih dari 0.'
    return
  }
  if (!benefit.value.trim()) {
    errorMsg.value = 'Field Benefit yang Didapatkan wajib diisi.'
    return
  }

  submitting.value = true
  try {
    const fd = new FormData()
    fd.append('name', name.value.trim())
    fd.append('event_category', eventCategory.value)
    if (eventCategory.value === 'Lainnya') {
      fd.append('custom_event_type', customEventType.value.trim())
    }
    fd.append('type', ['Gathering Customer', 'CSR'].includes(eventCategory.value) ? 'gathering_internal' : 'join_external')
    fd.append('start_date', startDate.value)
    fd.append('end_date', endDate.value)
    fd.append('event_date', startDate.value)
    fd.append('branch_id', String(resolvedBranchId.value))
    fd.append('area', selectedBranch.value.area)
    fd.append('pic_staff_code', selectedBranch.value.area === 'Indonesia Barat' ? 'staff_event_1' : 'staff_event_2')
    fd.append('location', location.value.trim())
    fd.append('pic_name', picName.value.trim())
    fd.append('goal', goal.value)
    fd.append('theme_product', productsInput.value.trim())
    fd.append('target_participants', String(targetParticipants.value || 0))
    fd.append('target_leads', String(targetLeads.value || 0))
    fd.append('proposal_cost', String(proposalCost.value))
    fd.append('benefit', benefit.value.trim())
    if (proposalFile.value) {
      fd.append('proposal_doc', proposalFile.value)
    }
    if (supportingFile.value) {
      fd.append('supporting_doc', supportingFile.value)
    }

    const res = await eventsV2Api.createEvent(fd)
    const createdId = res?.data?.id ?? res?.id ?? 0
    emit('created', createdId)
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message || 'Gagal mengirim pengajuan event. Periksa koneksi API.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
    <div class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
      <!-- Header -->
      <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h3 class="text-lg font-bold text-gray-900 dark:text-white">Pengajuan Event Baru</h3>
          <p class="text-xs text-gray-500 mt-0.5">Lengkapi informasi event, rentang tanggal, biaya proposal, dan benefit perusahaan.</p>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-6 overflow-y-auto space-y-5">
        <div v-if="errorMsg" class="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{{ errorMsg }}</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="block text-xs font-semibold text-gray-700 mb-1">1. Nama Event *</label>
            <input v-model="name" type="text" placeholder="Contoh: Gathering Customer Kontraktor Jabodetabek" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">2. Jenis Event *</label>
            <select v-model="eventCategory" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option v-for="t in EVENT_TYPE_OPTIONS" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>

          <div v-if="eventCategory === 'Lainnya'">
            <label class="block text-xs font-semibold text-gray-700 mb-1">Ketik Jenis Event Manual *</label>
            <input v-model="customEventType" type="text" placeholder="Contoh: Workshop Aplikator" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">3. Cabang & Area *</label>
            <select v-model="branchNo" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option v-for="b in BRANCHES_V2" :key="b.no" :value="b.no">
                {{ b.name }} — {{ b.area }} ({{ b.area === 'Indonesia Barat' ? 'Staff Event 1' : 'Staff Event 2' }})
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">Lokasi Venue *</label>
            <input v-model="location" type="text" placeholder="Contoh: Hotel Mulia Senayan, Jakarta" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">4a. Tanggal Mulai *</label>
            <input v-model="startDate" type="date" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">4b. Tanggal Berakhir *</label>
            <input v-model="endDate" type="date" :min="startDate" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">5. Tujuan Event *</label>
            <select v-model="goal" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="sales">Sales</option>
              <option value="awareness">Awareness</option>
              <option value="relationship">Relationship / Kemitraan</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">8. PIC Event *</label>
            <input v-model="picName" type="text" placeholder="Nama PIC Lapangan" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">6a. Target Peserta / Customer</label>
            <input v-model.number="targetParticipants" type="number" min="0" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">6b. Target Leads</label>
            <input v-model.number="targetLeads" type="number" min="0" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>

          <div class="md:col-span-2">
            <label class="block text-xs font-semibold text-gray-700 mb-1">7. Produk yang Ditampilkan</label>
            <input v-model="productsInput" type="text" placeholder="Kencana Truss, Spandek Kencana" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>

          <div class="md:col-span-2">
            <label class="block text-xs font-semibold text-gray-700 mb-1">9. Biaya Proposal (Rp) *</label>
            <input v-model.number="proposalCost" type="number" min="0" placeholder="0" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold" />
            <p class="text-[11px] text-gray-500 mt-1">Estimasi biaya proposal: {{ formatRupiahId(proposalCost || 0) }}</p>
          </div>

          <div class="md:col-span-2">
            <label class="block text-xs font-semibold text-gray-700 mb-1">10. Benefit yang Didapatkan *</label>
            <textarea v-model="benefit" rows="3" placeholder="Jelaskan keuntungan atau manfaat yang diperoleh perusahaan dari penyelenggaraan event ini..." class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"></textarea>
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">11. Upload Proposal (PDF)</label>
            <label class="flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-xs text-gray-600 cursor-pointer hover:bg-gray-50">
              <Upload class="w-4 h-4 text-gray-400" />
              <span class="truncate">{{ proposalFile ? proposalFile.name : 'Pilih file PDF proposal...' }}</span>
              <input type="file" accept=".pdf,.doc,.docx" class="hidden" @change="onProposalChange" />
            </label>
          </div>

          <div>
            <label class="block text-xs font-semibold text-gray-700 mb-1">12. Dokumen Pendukung (Opsional)</label>
            <label class="flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-xs text-gray-600 cursor-pointer hover:bg-gray-50">
              <Upload class="w-4 h-4 text-gray-400" />
              <span class="truncate">{{ supportingFile ? supportingFile.name : 'Pilih dokumen pendukung...' }}</span>
              <input type="file" accept=".pdf,.doc,.docx,.jpg,.png" class="hidden" @change="onSupportingChange" />
            </label>
          </div>
        </div>

        <div class="rounded-xl bg-blue-50 border border-blue-200 p-3 flex items-start gap-2.5 text-xs text-blue-800">
          <Info class="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
          <div>
            <span class="font-semibold">Cabang {{ selectedBranch.name }} (Tier {{ selectedBranch.tier }}):</span>
            Area {{ selectedBranch.area }} • {{ selectedBranch.area === 'Indonesia Barat' ? 'Staff Event 1' : 'Staff Event 2' }}.
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
        <button @click="emit('close')" :disabled="submitting" class="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800">
          Batal
        </button>
        <button
          @click="submitForm"
          :disabled="submitting"
          class="px-5 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
        >
          {{ submitting ? 'Mengirim...' : 'Kirim Pengajuan Event' }}
        </button>
      </div>
    </div>
  </div>
</template>
