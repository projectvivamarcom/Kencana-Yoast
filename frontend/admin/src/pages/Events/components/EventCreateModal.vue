<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { X, Upload, Calendar, DollarSign, Target, Building2, User } from 'lucide-vue-next'
import { eventService } from '../../../services/eventService'

defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created'): void
}>()

const branches = ref<Array<{ id: number; name: string; code: string; city: string }>>([])
const submitting = ref(false)
const errorMessage = ref('')

const form = ref({
  code: '',
  name: '',
  type: 'gathering_internal',
  event_date: '',
  branch_id: '',
  location: '',
  pic_name: '',
  goal: 'sales',
  theme_product: '',
  target_participants: 50,
  target_leads: 15,
  estimated_relevance_pct: 80,
  estimated_relevance_basis: '',
  proposal_cost: '',
  team_budget: '',
})

const proposalFile = ref<File | null>(null)

function handleFileChange(event: any) {
  const file = event.target.files?.[0]
  if (file) {
    proposalFile.value = file
  }
}

async function loadBranches() {
  try {
    branches.value = await eventService.getBranches()
    if (branches.value.length > 0 && !form.value.branch_id) {
      form.value.branch_id = String(branches.value[0].id)
    }
  } catch (err) {
    console.error('Failed to load branches:', err)
  }
}

async function handleSubmit() {
  submitting.value = true
  errorMessage.value = ''

  try {
    const formData = new FormData()
    formData.append('code', form.value.code.toUpperCase().trim())
    formData.append('name', form.value.name)
    formData.append('type', form.value.type)
    formData.append('event_date', form.value.event_date)
    formData.append('branch_id', String(form.value.branch_id))
    formData.append('location', form.value.location)
    formData.append('pic_name', form.value.pic_name)
    formData.append('goal', form.value.goal)
    formData.append('theme_product', form.value.theme_product)
    formData.append('target_participants', String(form.value.target_participants))
    formData.append('target_leads', String(form.value.target_leads))
    formData.append('estimated_relevance_pct', String(form.value.estimated_relevance_pct))
    formData.append('estimated_relevance_basis', form.value.estimated_relevance_basis || '')
    formData.append('proposal_cost', String(form.value.proposal_cost))
    formData.append('team_budget', String(form.value.team_budget))

    if (proposalFile.value) {
      formData.append('proposal_doc', proposalFile.value)
    }

    await eventService.createEvent(formData)
    emit('created')
    emit('close')
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan pengajuan event baru.'
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadBranches()
})
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6">
      <!-- Modal Header -->
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#E30613]">
            Tahap 1: Sebelum Event
          </span>
          <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">
            Form Pengajuan Event Baru
          </h2>
        </div>
        <button
          @click="emit('close')"
          class="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Error Alert -->
      <div v-if="errorMessage" class="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium border border-rose-200">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 text-xs">
        <!-- Row 1: Kode Event & Nama -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Kode Event <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.code"
              type="text"
              required
              placeholder="Misal: SBY-GATH-01"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl uppercase font-mono font-bold"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nama Event <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.name"
              type="text"
              required
              placeholder="Gathering Toko Rekanan Kencana Surabaya"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
        </div>

        <!-- Row 2: Jenis & Tanggal -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Jenis Event <span class="text-rose-500">*</span>
            </label>
            <select
              v-model="form.type"
              required
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              <option value="gathering_internal">Gathering / Internal Event</option>
              <option value="join_external">Join Event / External Event</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tanggal Pelaksanaan <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.event_date"
              type="date"
              required
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
        </div>

        <!-- Row 3: Cabang, Lokasi, PIC -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Cabang Kencana <span class="text-rose-500">*</span>
            </label>
            <select
              v-model="form.branch_id"
              required
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              <option v-for="b in branches" :key="b.id" :value="b.id">
                {{ b.name }}
              </option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Lokasi Acara <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.location"
              type="text"
              required
              placeholder="Hotel Majapahit Surabaya"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nama PIC <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.pic_name"
              type="text"
              required
              placeholder="Budi Santoso"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
        </div>

        <!-- Row 4: Tujuan Utama & Tema Produk -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Satu Tujuan Utama <span class="text-rose-500">*</span>
            </label>
            <select
              v-model="form.goal"
              required
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold"
            >
              <option value="sales">Sales (Penjualan Omzet - Evaluasi H+90)</option>
              <option value="awareness">Awareness (Pengenalan Merek & Recall)</option>
              <option value="relationship">Relationship (Kemitraan & Kepuasan Rekanan)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tema / Produk Fokus <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.theme_product"
              type="text"
              required
              placeholder="Rangka Baja Ringan & Genteng Metal"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
        </div>

        <!-- Row 5: Target Peserta & Leads & Relevansi -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Target Peserta Hadir
            </label>
            <input
              v-model.number="form.target_participants"
              type="number"
              min="0"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Target Lead Valid
            </label>
            <input
              v-model.number="form.target_leads"
              type="number"
              min="0"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Estimasi Relevansi Audiens (%)
            </label>
            <input
              v-model.number="form.estimated_relevance_pct"
              type="number"
              min="0"
              max="100"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
        </div>

        <!-- Row 6: Dasar Relevansi -->
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Dasar Estimasi Relevansi
          </label>
          <input
            v-model="form.estimated_relevance_basis"
            type="text"
            placeholder="Peserta terdiri dari pemilik toko bahan bangunan dan kontraktor aktif"
            class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
          />
        </div>

        <!-- Row 7: Biaya Proposal & Budget Tim (Tanpa Teks Rupiah) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Biaya Proposal (Rp) <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.proposal_cost"
              type="number"
              required
              min="0"
              placeholder="10000000"
              class="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
            />
            <span class="text-[10px] text-slate-400">Angka murni tanpa titik/koma</span>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Budget Tim Cabang (Rp) <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.team_budget"
              type="number"
              required
              min="0"
              placeholder="2000000"
              class="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
            />
            <span class="text-[10px] text-slate-400">Anggaran operasional tim</span>
          </div>
        </div>

        <!-- Row 8: Unggah Dokumen Proposal PDF -->
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Dokumen Proposal (PDF / Gambar)
          </label>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.png,.webp"
            @change="handleFileChange"
            class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200"
          />
        </div>

        <!-- Buttons -->
        <div class="flex items-center justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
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
            class="px-5 py-2 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-sm transition disabled:opacity-50"
          >
            {{ submitting ? 'Mengirim...' : 'Submit Pengajuan Event' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
