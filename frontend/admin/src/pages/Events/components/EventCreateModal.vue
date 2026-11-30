<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  X,
  Calendar,
  DollarSign,
  Target,
  Building2,
  User,
  MapPin,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Upload,
  Sparkles,
  Link as LinkIcon,
  Check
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
  target_participants: 50,
  target_leads: 15,
  theme_industry_fit: 'ya',
  can_introduce_product: 'ya',
  theme_product: '',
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
        target_participants: evt.target_participants ?? 50,
        target_leads: evt.target_leads ?? 15,
        theme_industry_fit: evt.theme_industry_fit || 'ya',
        can_introduce_product: evt.can_introduce_product || 'ya',
        theme_product: evt.theme_product || '',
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
        target_participants: 50,
        target_leads: 15,
        theme_industry_fit: 'ya',
        can_introduce_product: 'ya',
        theme_product: '',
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
    errorMessage.value = 'Slug URL survei sudah digunakan oleh event lain. Silakan sesuaikan slug URL.'
    return
  }

  if (!form.value.name.trim()) {
    errorMessage.value = 'Nama Event wajib diisi.'
    return
  }
  if (!form.value.event_date) {
    errorMessage.value = 'Tanggal Event wajib diisi.'
    return
  }
  if (!form.value.branch_id) {
    errorMessage.value = 'Cabang wajib dipilih.'
    return
  }
  if (!form.value.location.trim()) {
    errorMessage.value = 'Lokasi wajib diisi.'
    return
  }
  if (!form.value.pic_name.trim()) {
    errorMessage.value = 'PIC wajib diisi.'
    return
  }
  if (!form.value.estimated_relevance_basis.trim()) {
    errorMessage.value = 'Dasar Estimasi wajib diisi.'
    return
  }
  if (!form.value.proposal_cost) {
    errorMessage.value = 'Biaya Proposal wajib diisi.'
    return
  }
  if (!form.value.team_budget) {
    errorMessage.value = 'Budget Tim Event wajib diisi.'
    return
  }

  submitting.value = true
  errorMessage.value = ''

  try {
    const formData = new FormData()
    if (form.value.code?.trim()) {
      formData.append('code', form.value.code.toUpperCase().trim())
    }
    formData.append('name', form.value.name.trim())
    if (form.value.slug?.trim()) {
      formData.append('slug', form.value.slug.trim())
    }
    formData.append('type', form.value.type)
    formData.append('event_date', form.value.event_date)
    formData.append('branch_id', String(form.value.branch_id))
    formData.append('location', form.value.location.trim())
    formData.append('pic_name', form.value.pic_name.trim())
    formData.append('goal', form.value.goal)
    formData.append('target_participants', String(form.value.target_participants))
    formData.append('target_leads', String(form.value.target_leads))
    formData.append('theme_industry_fit', form.value.theme_industry_fit)
    formData.append('can_introduce_product', form.value.can_introduce_product)
    if (form.value.theme_product?.trim()) {
      formData.append('theme_product', form.value.theme_product.trim())
    }
    formData.append('estimated_relevance_pct', String(form.value.estimated_relevance_pct))
    formData.append('estimated_relevance_basis', form.value.estimated_relevance_basis.trim())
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
  <div v-if="isOpen" class="corp-modal-backdrop">
    <div class="corp-modal-panel w-full max-w-2xl max-h-[92vh] overflow-y-auto p-5">
      <!-- Modal Header -->
      <div class="flex items-start justify-between pb-3.5 border-b border-[#E0E5EB] dark:border-slate-800 mb-4">
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#203B5B] dark:text-slate-300">
            {{ isEditMode ? 'Manajemen Event' : 'Tahap 1: Sebelum Event' }}
          </span>
          <h2 class="text-base font-semibold text-[#263445] dark:text-white mt-0.5">
            {{ isEditMode ? 'Edit Pengajuan Event' : 'Pengajuan Event Baru' }}
          </h2>
          <p class="text-xs text-[#64748B] mt-0.5">Diisi sebelum event dilaksanakan.</p>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-md text-[#64748B] hover:bg-[#F3F5F7] cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Error Alert -->
      <div v-if="errorMessage" class="mb-4 p-3 rounded-md bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-medium border border-red-200 flex items-center gap-2 dark:border-red-900/60">
        <AlertCircle class="w-4 h-4 shrink-0 text-red-600" />
        <span>{{ errorMessage }}</span>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 text-xs">
        <div>
          <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">
            Nama Event <span class="text-red-600">*</span>
          </label>
          <input v-model="form.name" @input="handleNameInput" type="text" required placeholder="Gathering Toko Rekanan Kencana Surabaya" class="corp-input font-medium text-slate-800 dark:text-slate-100" />
        </div>

        <div class="p-3 bg-[#F3F5F7] dark:bg-slate-800/60 rounded-md border border-[#E0E5EB] dark:border-slate-700 space-y-2">
          <div class="flex items-center justify-between">
            <label class="block font-semibold text-[#263445] dark:text-slate-300 text-[11px]">Custom URL / Slug Survei</label>
            <span class="text-[11px] text-[#64748B]">Otomatis dari nama event, dapat diubah</span>
          </div>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#64748B] font-mono text-xs">/event/survei/</div>
            <input
              :value="form.slug"
              @input="handleSlugInput"
              type="text"
              placeholder="gathering-kencana-surabaya-2026"
              class="corp-input pl-28 pr-9 font-mono text-slate-800 dark:text-slate-100"
              :class="{ 'border-red-400': slugStatus === 'unavailable', 'border-emerald-500': slugStatus === 'available' }"
            />
            <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
              <RefreshCw v-if="slugStatus === 'checking'" class="w-3.5 h-3.5 animate-spin text-[#64748B]" />
              <CheckCircle2 v-else-if="slugStatus === 'available'" class="w-3.5 h-3.5 text-emerald-600" />
              <AlertCircle v-else-if="slugStatus === 'unavailable'" class="w-3.5 h-3.5 text-red-600" />
            </div>
          </div>
          <div class="flex items-center justify-between px-3 py-1.5 bg-white dark:bg-slate-900 rounded border border-[#E0E5EB] dark:border-slate-800 text-[11px]">
            <span class="font-mono text-[#64748B] truncate">https://kencanaindonesia.co.id/event/survei/<strong class="text-[#263445] dark:text-white">{{ form.slug || '[slug-event]' }}</strong></span>
            <span v-if="slugStatus === 'available'" class="text-emerald-600 font-semibold shrink-0 ml-2">✓ Tersedia</span>
            <span v-else-if="slugStatus === 'unavailable'" class="text-red-600 font-semibold shrink-0 ml-2">✗ Sudah digunakan</span>
          </div>
          <p v-if="slugStatus === 'unavailable'" class="text-[11px] text-red-600 font-medium">{{ slugMessage }}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Jenis Event <span class="text-red-600">*</span></label>
            <select v-model="form.type" required class="corp-select w-full text-slate-800 dark:text-slate-100">
              <option value="gathering_internal">Gathering / Internal Event</option>
              <option value="join_external">Join Event / External Event</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Tanggal Event <span class="text-red-600">*</span></label>
            <input v-model="form.event_date" type="date" required class="corp-input text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Cabang <span class="text-red-600">*</span></label>
            <select v-model="form.branch_id" required class="corp-select w-full text-slate-800 dark:text-slate-100">
              <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Lokasi <span class="text-red-600">*</span></label>
            <input v-model="form.location" type="text" required placeholder="Hotel Majapahit Surabaya" class="corp-input text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">PIC <span class="text-red-600">*</span></label>
            <input v-model="form.pic_name" type="text" required placeholder="Budi Santoso" class="corp-input text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div>
          <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1.5">Tujuan Utama <span class="text-red-600">*</span></label>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label
              v-for="g in [
                { val: 'sales', title: 'Sales', desc: 'Fokus omzet penjualan (H+90)' },
                { val: 'awareness', title: 'Awareness', desc: 'Pengenalan & recall merek via survei' },
                { val: 'relationship', title: 'Relationship', desc: 'Kemitraan toko & kepuasan rekanan' },
              ]"
              :key="g.val"
              class="cursor-pointer p-3 rounded-md border transition-colors"
              :class="form.goal === g.val ? 'bg-[#F3F5F7] dark:bg-slate-800 border-[#203B5B] text-[#263445] dark:text-white' : 'bg-white dark:bg-slate-900 border-[#E0E5EB] dark:border-slate-700 hover:bg-[#F3F5F7]/60'"
            >
              <input type="radio" v-model="form.goal" :value="g.val" class="sr-only text-slate-800 dark:text-slate-100" />
              <div class="flex items-center justify-between mb-1">
                <span class="font-semibold text-xs">{{ g.title }}</span>
                <span class="w-4 h-4 rounded-full border flex items-center justify-center" :class="form.goal === g.val ? 'bg-[#203B5B] text-white border-[#203B5B]' : 'border-[#E0E5EB]'">
                  <Check v-if="form.goal === g.val" class="w-2.5 h-2.5" />
                </span>
              </div>
              <span class="text-[11px] text-[#64748B] leading-snug block">{{ g.desc }}</span>
            </label>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Target Peserta <span class="text-red-600">*</span></label>
            <input v-model.number="form.target_participants" type="number" required min="0" class="corp-input text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Target Lead Valid <span class="text-red-600">*</span></label>
            <input v-model.number="form.target_leads" type="number" required min="0" class="corp-input text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-[#F3F5F7] dark:bg-slate-800/40 rounded-md border border-[#E0E5EB] dark:border-slate-700">
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-200 mb-1.5">Tema Sesuai Industri? <span class="text-red-600">*</span></label>
            <div class="space-y-1.5">
              <label
                v-for="opt in [{ val: 'ya', label: 'Ya' }, { val: 'tidak', label: 'Tidak' }, { val: 'belum_diketahui', label: 'Belum Diketahui' }]"
                :key="opt.val"
                class="flex items-center px-3 py-1.5 rounded border cursor-pointer text-xs"
                :class="form.theme_industry_fit === opt.val ? 'bg-white dark:bg-slate-800 border-[#203B5B] font-semibold' : 'bg-white/60 dark:bg-slate-900 border-[#E0E5EB] dark:border-slate-700'"
              >
                <input type="radio" v-model="form.theme_industry_fit" :value="opt.val" class="sr-only text-slate-800 dark:text-slate-100" />
                <span class="w-3 h-3 rounded-full border mr-2 flex items-center justify-center" :class="form.theme_industry_fit === opt.val ? 'bg-[#203B5B] border-[#203B5B]' : 'border-[#64748B]'">
                  <span v-if="form.theme_industry_fit === opt.val" class="w-1.5 h-1.5 rounded-full bg-white dark:bg-slate-900"></span>
                </span>
                <span>{{ opt.label }}</span>
              </label>
            </div>
          </div>

          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-200 mb-1.5">Produk Dapat Diperkenalkan? <span class="text-red-600">*</span></label>
            <div class="space-y-1.5">
              <label
                v-for="opt in [{ val: 'ya', label: 'Ya' }, { val: 'tidak', label: 'Tidak' }, { val: 'belum_diketahui', label: 'Belum Diketahui' }]"
                :key="opt.val"
                class="flex items-center px-3 py-1.5 rounded border cursor-pointer text-xs"
                :class="form.can_introduce_product === opt.val ? 'bg-white dark:bg-slate-800 border-[#203B5B] font-semibold' : 'bg-white/60 dark:bg-slate-900 border-[#E0E5EB] dark:border-slate-700'"
              >
                <input type="radio" v-model="form.can_introduce_product" :value="opt.val" class="sr-only text-slate-800 dark:text-slate-100" />
                <span class="w-3 h-3 rounded-full border mr-2 flex items-center justify-center" :class="form.can_introduce_product === opt.val ? 'bg-[#203B5B] border-[#203B5B]' : 'border-[#64748B]'">
                  <span v-if="form.can_introduce_product === opt.val" class="w-1.5 h-1.5 rounded-full bg-white dark:bg-slate-900"></span>
                </span>
                <span>{{ opt.label }}</span>
              </label>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Estimasi Audiens Relevan (%) <span class="text-red-600">*</span></label>
            <input v-model.number="form.estimated_relevance_pct" type="number" required min="0" max="100" class="corp-input text-slate-800 dark:text-slate-100" />
            <span class="text-[11px] text-[#64748B] mt-1 block">Angka 0–100 tanpa %.</span>
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Dasar Estimasi <span class="text-red-600">*</span></label>
            <textarea v-model="form.estimated_relevance_basis" required rows="2" placeholder="Contoh: Peserta terdiri dari pemilik toko bahan bangunan dan aplikator baja ringan." class="corp-input text-slate-800 dark:text-slate-100"></textarea>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-[#F3F5F7] dark:bg-slate-800/60 rounded-md border border-[#E0E5EB] dark:border-slate-700">
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Biaya Proposal <span class="text-red-600">*</span></label>
            <input v-model="form.proposal_cost" type="number" required min="0" placeholder="10000000" class="corp-input font-semibold text-slate-800 dark:text-slate-100" />
            <span class="text-[11px] text-[#64748B] mt-1 block">Angka rupiah tanpa Rp dan pemisah ribuan.</span>
          </div>
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Budget Tim Event <span class="text-red-600">*</span></label>
            <input v-model="form.team_budget" type="number" required min="0" placeholder="2000000" class="corp-input font-semibold text-slate-800 dark:text-slate-100" />
            <span class="text-[11px] text-[#64748B] mt-1 block">Angka rupiah tanpa Rp dan pemisah ribuan.</span>
          </div>
        </div>

        <details class="p-3 bg-[#F3F5F7] dark:bg-slate-800/40 rounded-md border border-[#E0E5EB] dark:border-slate-700 group">
          <summary class="font-semibold text-[#263445] dark:text-slate-300 cursor-pointer list-none flex items-center justify-between text-xs">
            <span>Opsi Tambahan (Kode Khusus &amp; Dokumen Proposal)</span>
            <span class="text-[#64748B] transition group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-3 pt-3 border-t border-[#E0E5EB] dark:border-slate-700 space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Kode Event (Opsional)</label>
                <input v-model="form.code" type="text" placeholder="Otomatis jika dikosongkan" class="corp-input uppercase font-mono text-slate-800 dark:text-slate-100" />
              </div>
              <div>
                <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Tema / Produk Fokus (Opsional)</label>
                <input v-model="form.theme_product" type="text" placeholder="Misal: Kencana Truss & Spandek" class="corp-input text-slate-800 dark:text-slate-100" />
              </div>
            </div>
            <div>
              <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1">Dokumen Proposal (PDF / Gambar)</label>
              <input type="file" accept=".pdf,.doc,.docx,.jpg,.png,.webp" @change="handleFileChange" class="w-full text-xs text-[#64748B] file:mr-2 file:py-1 file:px-2.5 file:rounded file:border file:border-[#E0E5EB] file:text-xs file:font-semibold file:bg-white file:text-[#263445] text-slate-800 dark:text-slate-100" />
            </div>
          </div>
        </details>

        <div class="flex items-center justify-end gap-2 pt-3 border-t border-[#E0E5EB] dark:border-slate-800">
          <button type="button" @click="emit('close')" class="corp-btn-secondary">Batal</button>
          <button type="submit" :disabled="submitting || slugStatus === 'unavailable'" class="corp-btn-primary">
            <RefreshCw v-if="submitting" class="w-3.5 h-3.5 animate-spin" />
            <span>{{ submitting ? 'Menyimpan...' : (isEditMode ? 'Simpan Perubahan' : 'Submit Pengajuan Event') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
