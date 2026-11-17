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
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl p-6">
      <!-- Modal Header -->
      <div class="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#E30613]">
            {{ isEditMode ? 'Manajemen Event' : 'Tahap 1: Sebelum Event' }}
          </span>
          <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">
            {{ isEditMode ? 'Edit Pengajuan Event' : 'Pengajuan Event Baru' }}
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Diisi sebelum event dilaksanakan.
          </p>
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

      <form @submit.prevent="handleSubmit" class="space-y-4 text-xs">
        <!-- 1. Nama Event -->
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Nama Event <span class="text-rose-500">*</span>
          </label>
          <input
            v-model="form.name"
            @input="handleNameInput"
            type="text"
            required
            placeholder="Gathering Toko Rekanan Kencana Surabaya"
            class="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613] text-xs font-medium"
          />
        </div>

        <!-- Custom URL / Slug Input & Live URL Preview -->
        <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 space-y-2">
          <div class="flex items-center justify-between">
            <label class="block font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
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
              placeholder="gathering-kencana-surabaya-2026"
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

          <p v-if="slugStatus === 'unavailable'" class="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
            {{ slugMessage }}
          </p>
        </div>

        <!-- 2. Jenis Event & 3. Tanggal Event -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Jenis Event <span class="text-rose-500">*</span>
            </label>
            <select
              v-model="form.type"
              required
              class="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
            >
              <option value="gathering_internal">Gathering / Internal Event</option>
              <option value="join_external">Join Event / External Event</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tanggal Event <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.event_date"
              type="date"
              required
              class="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
            />
          </div>
        </div>

        <!-- 4. Cabang, 5. Lokasi, 6. PIC -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Cabang <span class="text-rose-500">*</span>
            </label>
            <select
              v-model="form.branch_id"
              required
              class="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
            >
              <option v-for="b in branches" :key="b.id" :value="b.id">
                {{ b.name }}
              </option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Lokasi <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.location"
              type="text"
              required
              placeholder="Hotel Majapahit Surabaya"
              class="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
            />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              PIC <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="form.pic_name"
              type="text"
              required
              placeholder="Budi Santoso"
              class="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
            />
          </div>
        </div>

        <!-- 7. Tujuan Utama -->
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Tujuan Utama <span class="text-rose-500">*</span>
          </label>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <!-- Sales -->
            <label
              class="cursor-pointer p-3 rounded-xl border transition flex flex-col items-start relative"
              :class="form.goal === 'sales'
                ? 'bg-blue-50/80 dark:bg-blue-950/30 border-blue-500 text-blue-900 dark:text-blue-100 ring-1 ring-blue-500'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:bg-slate-100/60'"
            >
              <input type="radio" v-model="form.goal" value="sales" class="sr-only" />
              <div class="flex items-center justify-between w-full mb-1">
                <span class="font-bold text-xs">Sales</span>
                <span
                  class="w-4 h-4 rounded-full border flex items-center justify-center text-[10px]"
                  :class="form.goal === 'sales' ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300'"
                >
                  <Check v-if="form.goal === 'sales'" class="w-3 h-3" />
                </span>
              </div>
              <span class="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                Fokus omzet penjualan (Evaluasi target H+90)
              </span>
            </label>

            <!-- Awareness -->
            <label
              class="cursor-pointer p-3 rounded-xl border transition flex flex-col items-start relative"
              :class="form.goal === 'awareness'
                ? 'bg-purple-50/80 dark:bg-purple-950/30 border-purple-500 text-purple-900 dark:text-purple-100 ring-1 ring-purple-500'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:bg-slate-100/60'"
            >
              <input type="radio" v-model="form.goal" value="awareness" class="sr-only" />
              <div class="flex items-center justify-between w-full mb-1">
                <span class="font-bold text-xs">Awareness</span>
                <span
                  class="w-4 h-4 rounded-full border flex items-center justify-center text-[10px]"
                  :class="form.goal === 'awareness' ? 'bg-purple-600 text-white border-purple-600' : 'border-slate-300'"
                >
                  <Check v-if="form.goal === 'awareness'" class="w-3 h-3" />
                </span>
              </div>
              <span class="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                Pengenalan merek & recall merek via survei
              </span>
            </label>

            <!-- Relationship -->
            <label
              class="cursor-pointer p-3 rounded-xl border transition flex flex-col items-start relative"
              :class="form.goal === 'relationship'
                ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500 text-emerald-900 dark:text-emerald-100 ring-1 ring-emerald-500'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:bg-slate-100/60'"
            >
              <input type="radio" v-model="form.goal" value="relationship" class="sr-only" />
              <div class="flex items-center justify-between w-full mb-1">
                <span class="font-bold text-xs">Relationship</span>
                <span
                  class="w-4 h-4 rounded-full border flex items-center justify-center text-[10px]"
                  :class="form.goal === 'relationship' ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-300'"
                >
                  <Check v-if="form.goal === 'relationship'" class="w-3 h-3" />
                </span>
              </div>
              <span class="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                Kemitraan toko & kepuasan rekanan via survei
              </span>
            </label>
          </div>
        </div>

        <!-- 8. Target Peserta & 9. Target Lead Valid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Target Peserta <span class="text-rose-500">*</span>
            </label>
            <input
              v-model.number="form.target_participants"
              type="number"
              required
              min="0"
              placeholder="Masukkan jumlah peserta yang ditargetkan."
              class="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
            />
            <span class="text-[10px] text-slate-400 mt-1 block">
              Masukkan jumlah peserta yang ditargetkan.
            </span>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Target Lead Valid <span class="text-rose-500">*</span>
            </label>
            <input
              v-model.number="form.target_leads"
              type="number"
              required
              min="0"
              placeholder="Masukkan jumlah lead valid yang ditargetkan."
              class="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
            />
            <span class="text-[10px] text-slate-400 mt-1 block">
              Masukkan jumlah lead valid yang ditargetkan.
            </span>
          </div>
        </div>

        <!-- 10. Tema Sesuai Industri? & 11. Produk Dapat Diperkenalkan? -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50/80 dark:bg-slate-800/40 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <!-- 10. Tema Sesuai Industri? -->
          <div>
            <label class="block font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Tema Sesuai Industri? <span class="text-rose-500">*</span>
            </label>
            <div class="flex flex-col space-y-1.5">
              <label
                v-for="opt in [
                  { val: 'ya', label: 'Ya' },
                  { val: 'tidak', label: 'Tidak' },
                  { val: 'belum_diketahui', label: 'Belum Diketahui' }
                ]"
                :key="opt.val"
                class="flex items-center px-3 py-1.5 rounded-lg border cursor-pointer text-xs transition"
                :class="form.theme_industry_fit === opt.val
                  ? 'bg-red-50 dark:bg-red-950/40 border-red-500 text-red-900 dark:text-red-100 font-semibold'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'"
              >
                <input
                  type="radio"
                  v-model="form.theme_industry_fit"
                  :value="opt.val"
                  class="sr-only"
                />
                <span
                  class="w-3.5 h-3.5 rounded-full border mr-2 flex items-center justify-center text-[9px]"
                  :class="form.theme_industry_fit === opt.val ? 'bg-[#E30613] text-white border-[#E30613]' : 'border-slate-300'"
                >
                  <span v-if="form.theme_industry_fit === opt.val" class="w-1.5 h-1.5 rounded-full bg-white"></span>
                </span>
                <span>{{ opt.label }}</span>
              </label>
            </div>
          </div>

          <!-- 11. Produk Dapat Diperkenalkan? -->
          <div>
            <label class="block font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Produk Dapat Diperkenalkan? <span class="text-rose-500">*</span>
            </label>
            <div class="flex flex-col space-y-1.5">
              <label
                v-for="opt in [
                  { val: 'ya', label: 'Ya' },
                  { val: 'tidak', label: 'Tidak' },
                  { val: 'belum_diketahui', label: 'Belum Diketahui' }
                ]"
                :key="opt.val"
                class="flex items-center px-3 py-1.5 rounded-lg border cursor-pointer text-xs transition"
                :class="form.can_introduce_product === opt.val
                  ? 'bg-red-50 dark:bg-red-950/40 border-red-500 text-red-900 dark:text-red-100 font-semibold'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'"
              >
                <input
                  type="radio"
                  v-model="form.can_introduce_product"
                  :value="opt.val"
                  class="sr-only"
                />
                <span
                  class="w-3.5 h-3.5 rounded-full border mr-2 flex items-center justify-center text-[9px]"
                  :class="form.can_introduce_product === opt.val ? 'bg-[#E30613] text-white border-[#E30613]' : 'border-slate-300'"
                >
                  <span v-if="form.can_introduce_product === opt.val" class="w-1.5 h-1.5 rounded-full bg-white"></span>
                </span>
                <span>{{ opt.label }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 12. Estimasi Audiens Relevan (%) & 13. Dasar Estimasi -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Estimasi Audiens Relevan (%) <span class="text-rose-500">*</span>
            </label>
            <input
              v-model.number="form.estimated_relevance_pct"
              type="number"
              required
              min="0"
              max="100"
              placeholder="Masukkan angka 0–100 tanpa tanda persen."
              class="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
            />
            <span class="text-[10px] text-slate-400 mt-1 block">
              Masukkan angka 0–100 tanpa tanda persen.
            </span>
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Dasar Estimasi <span class="text-rose-500">*</span>
            </label>
            <textarea
              v-model="form.estimated_relevance_basis"
              required
              rows="2"
              placeholder="Contoh: Peserta terdiri dari pemilik toko bahan bangunan, pemborong, dan aplikator aktif baja ringan rekanan Kencana."
              class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613] text-xs"
            ></textarea>
          </div>
        </div>

        <!-- 14. Biaya Proposal & 15. Budget Tim Event -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Biaya Proposal <span class="text-rose-500">*</span>
            </label>
            <div class="relative">
              <input
                v-model="form.proposal_cost"
                type="number"
                required
                min="0"
                placeholder="10000000"
                class="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold focus:ring-1 focus:ring-[#E30613]"
              />
            </div>
            <span class="text-[10px] text-slate-400 mt-1 block">
              Masukkan angka rupiah tanpa Rp dan tanpa pemisah ribuan.
            </span>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Budget Tim Event <span class="text-rose-500">*</span>
            </label>
            <div class="relative">
              <input
                v-model="form.team_budget"
                type="number"
                required
                min="0"
                placeholder="2000000"
                class="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold focus:ring-1 focus:ring-[#E30613]"
              />
            </div>
            <span class="text-[10px] text-slate-400 mt-1 block">
              Masukkan angka rupiah tanpa Rp dan tanpa pemisah ribuan.
            </span>
          </div>
        </div>

        <!-- Pengaturan Tambahan: Kode Event & Dokumen Proposal -->
        <details class="p-3 bg-slate-50/60 dark:bg-slate-800/30 rounded-xl border border-slate-200/60 dark:border-slate-800 group">
          <summary class="font-semibold text-slate-600 dark:text-slate-400 cursor-pointer list-none flex items-center justify-between text-[11px]">
            <span>Opsi Tambahan (Kode Khusus & Lampiran Dokumen Proposal)</span>
            <span class="text-slate-400 text-xs transition group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-800 space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Kode Event (Opsional)
                </label>
                <input
                  v-model="form.code"
                  type="text"
                  placeholder="Otomatis jika dikosongkan (misal: SBY-GATH-01)"
                  class="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl uppercase font-mono text-xs"
                />
                <span class="text-[10px] text-slate-400">Dikosongkan akan dibuat otomatis oleh sistem</span>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tema / Produk Fokus (Opsional)
                </label>
                <input
                  v-model="form.theme_product"
                  type="text"
                  placeholder="Misal: Kencana Truss & Spandek"
                  class="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dokumen Proposal (PDF / Gambar)
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.png,.webp"
                @change="handleFileChange"
                class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-200 dark:file:bg-slate-700 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-300"
              />
            </div>
          </div>
        </details>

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
            class="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-sm transition disabled:opacity-50 flex items-center space-x-1.5"
          >
            <RefreshCw v-if="submitting" class="w-3.5 h-3.5 animate-spin" />
            <span>{{ submitting ? 'Menyimpan...' : (isEditMode ? 'Simpan Perubahan' : 'Submit Pengajuan Event') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
