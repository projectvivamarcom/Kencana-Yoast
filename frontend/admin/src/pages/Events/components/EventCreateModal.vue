<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  X,
  Upload,
  Calendar,
  DollarSign,
  Target,
  Building2,
  User,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Globe,
  Link as LinkIcon
} from 'lucide-vue-next'
import { eventService } from '../../../services/eventService'

const props = withDefaults(
  defineProps<{
    isOpen: boolean
    event?: any | null
  }>(),
  {
    event: null,
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created'): void
  (e: 'updated'): void
}>()

const isEditMode = computed(() => !!props.event)
const branches = ref<Array<{ id: number; name: string; code: string; city: string }>>([])
const submitting = ref(false)
const errorMessage = ref('')

const slugManuallyEdited = ref(false)
const slugStatus = ref<'idle' | 'checking' | 'available' | 'unavailable'>('idle')
const slugMessage = ref('')
let checkSlugTimeout: any = null

const form = ref({
  code: '',
  name: '',
  slug: '',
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

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function handleNameInput() {
  if (!slugManuallyEdited.value) {
    form.value.slug = slugify(form.value.name)
    checkSlugDebounced()
  }
}

function handleSlugInput(event: Event) {
  slugManuallyEdited.value = true
  const target = event.target as HTMLInputElement
  const formatted = target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')
  form.value.slug = formatted
  checkSlugDebounced()
}

function checkSlugDebounced() {
  if (checkSlugTimeout) clearTimeout(checkSlugTimeout)
  const currentSlug = form.value.slug?.trim()
  if (!currentSlug) {
    slugStatus.value = 'idle'
    slugMessage.value = ''
    return
  }

  slugStatus.value = 'checking'
  checkSlugTimeout = setTimeout(async () => {
    try {
      const res = await eventService.checkSlug(currentSlug, props.event?.id)
      if (res.available) {
        slugStatus.value = 'available'
        slugMessage.value = 'Slug tersedia'
      } else {
        slugStatus.value = 'unavailable'
        slugMessage.value = res.message || 'Slug sudah digunakan oleh event lain'
      }
    } catch (err: any) {
      slugStatus.value = 'idle'
      slugMessage.value = ''
    }
  }, 350)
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

watch(
  () => props.event,
  (evt) => {
    if (evt) {
      form.value = {
        code: evt.code || '',
        name: evt.name || '',
        slug: evt.slug || '',
        type: evt.type || 'gathering_internal',
        event_date: evt.event_date ? evt.event_date.substring(0, 10) : '',
        branch_id: String(evt.branch?.id || evt.branch_id || ''),
        location: evt.location || '',
        pic_name: evt.pic_name || '',
        goal: evt.goal || 'sales',
        theme_product: evt.theme_product || '',
        target_participants: evt.target_participants ?? 50,
        target_leads: evt.target_leads ?? 15,
        estimated_relevance_pct: evt.estimated_relevance_pct ?? 80,
        estimated_relevance_basis: evt.estimated_relevance_basis || '',
        proposal_cost: evt.proposal_cost !== undefined && evt.proposal_cost !== null ? String(evt.proposal_cost) : '',
        team_budget: evt.team_budget !== undefined && evt.team_budget !== null ? String(evt.team_budget) : '',
      }
      slugManuallyEdited.value = !!evt.slug
      if (evt.slug) {
        checkSlugDebounced()
      } else {
        slugStatus.value = 'idle'
      }
    } else {
      form.value = {
        code: '',
        name: '',
        slug: '',
        type: 'gathering_internal',
        event_date: '',
        branch_id: branches.value.length > 0 ? String(branches.value[0].id) : '',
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
      }
      slugManuallyEdited.value = false
      slugStatus.value = 'idle'
      slugMessage.value = ''
    }
  },
  { immediate: true }
)

async function handleSubmit() {
  if (slugStatus.value === 'unavailable') {
    errorMessage.value = 'Slug URL survei sudah digunakan oleh event lain. Silakan ubah Custom URL / Slug.'
    return
  }

  submitting.value = true
  errorMessage.value = ''

  try {
    const formData = new FormData()
    formData.append('code', form.value.code.toUpperCase().trim())
    formData.append('name', form.value.name)
    if (form.value.slug?.trim()) {
      formData.append('slug', form.value.slug.trim())
    }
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

    if (isEditMode.value) {
      await eventService.updateEvent(props.event.id, formData)
      emit('updated')
    } else {
      await eventService.createEvent(formData)
      emit('created')
    }
    emit('close')
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || (isEditMode.value ? 'Gagal memperbarui event.' : 'Gagal menyimpan pengajuan event baru.')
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
            {{ isEditMode ? 'Manajemen Event' : 'Tahap 1: Sebelum Event' }}
          </span>
          <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">
            {{ isEditMode ? 'Edit Event & Custom URL Survei' : 'Form Pengajuan Event Baru' }}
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
              @input="handleNameInput"
              type="text"
              required
              placeholder="Gathering Toko Rekanan Kencana Surabaya"
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
        </div>

        <!-- Custom URL / Slug Input & Live URL Preview -->
        <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 space-y-2">
          <div class="flex items-center justify-between">
            <label class="block font-semibold text-slate-700 dark:text-slate-300">
              Custom URL / Slug Survei
            </label>
            <span class="text-[10px] text-slate-400">
              Otomatis dari nama event, dapat diubah manual
            </span>
          </div>

          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-mono text-xs">
              /event/survei/
            </div>
            <input
              :value="form.slug"
              @input="handleSlugInput"
              type="text"
              placeholder="bootcamp-kencana-surabaya-2026"
              class="w-full pl-28 pr-10 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs focus:ring-1 focus:ring-[#E30613]"
              :class="{
                'border-rose-400 focus:border-rose-500': slugStatus === 'unavailable',
                'border-emerald-400 focus:border-emerald-500': slugStatus === 'available',
              }"
            />
            <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
              <RefreshCw v-if="slugStatus === 'checking'" class="w-3.5 h-3.5 animate-spin text-slate-400" />
              <CheckCircle2 v-else-if="slugStatus === 'available'" class="w-3.5 h-3.5 text-emerald-600" />
              <AlertCircle v-else-if="slugStatus === 'unavailable'" class="w-3.5 h-3.5 text-rose-500" />
            </div>
          </div>

          <!-- Preview URL Lengkap Secara Langsung -->
          <div class="flex items-center justify-between px-3 py-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/70 dark:border-slate-800 text-[11px]">
            <div class="flex items-center space-x-1.5 min-w-0">
              <span class="text-slate-400 shrink-0 font-medium">Preview URL:</span>
              <span class="font-mono text-slate-700 dark:text-slate-300 truncate">
                https://kencanaindonesia.co.id/event/survei/<strong>{{ form.slug || '[slug-event]' }}</strong>
              </span>
            </div>
            <span
              v-if="slugStatus === 'available'"
              class="text-[10px] font-semibold text-emerald-600 shrink-0 ml-2"
            >
              ✓ Tersedia
            </span>
            <span
              v-else-if="slugStatus === 'unavailable'"
              class="text-[10px] font-semibold text-rose-600 shrink-0 ml-2"
            >
              ✗ Sudah digunakan
            </span>
          </div>

          <!-- Notifikasi jika slug sudah digunakan -->
          <p v-if="slugStatus === 'unavailable'" class="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
            {{ slugMessage }}
          </p>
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
            :disabled="submitting || slugStatus === 'unavailable'"
            class="px-5 py-2 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-sm transition disabled:opacity-50"
          >
            {{ submitting ? 'Menyimpan...' : (isEditMode ? 'Simpan Perubahan' : 'Submit Pengajuan Event') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
