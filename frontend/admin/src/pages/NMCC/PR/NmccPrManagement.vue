<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  Megaphone,
  Plus,
  Search,
  ExternalLink,
  Users,
  Send,
  CheckCircle,
  Clock,
  X,
  Trash2,
  Edit,
  Eye,
  BookmarkCheck,
  Building,
  ShieldCheck,
  RotateCcw,
  FileText,
  Sparkles,
  Lock,
  Layers
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()

const activeTab = ref<'contacts' | 'pitches'>('contacts')
const loading = ref(true)

// Data
const contacts = ref<any[]>([])
const pitches = ref<any[]>([])
const campaigns = ref<any[]>([])

// Filters
const searchContact = ref('')
const selectedTier = ref('all')
const searchPitch = ref('')
const selectedPitchStatus = ref('all')

// Modals
const showContactModal = ref(false)
const isEditingContact = ref(false)
const savingContact = ref(false)
const contactForm = ref<any>({
  id: null,
  media_name: '',
  media_type: 'online',
  tier: 'Tier 1',
  contact_person: '',
  position: 'Redaktur',
  phone: '',
  email: '',
  domain_authority: null,
  domain_rating: null,
  coverage_region: 'Nasional',
  status: 'active',
  notes: ''
})

const showPitchModal = ref(false)
const isEditingPitch = ref(false)
const savingPitch = ref(false)
const pitchForm = ref<any>({
  id: null,
  campaign_id: '',
  media_contact_id: '',
  pitch_title: '',
  press_release_topic: '',
  pitch_date: new Date().toISOString().slice(0, 10),
  publication_date: '',
  published_url: '',
  has_backlink: false,
  status: 'draft',
  notes: ''
})

const statusLabels: Record<string, { label: string; class: string }> = {
  draft: { label: 'Draft Pitch', class: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300' },
  pitched: { label: 'Terkirim ke Media', class: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  in_review: { label: 'Proses Redaksi', class: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  approved: { label: 'Disetujui Tayang', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60' },
  published: { label: 'Terbit / Live', class: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  rejected: { label: 'Ditolak / Gugur', class: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' }
}

const prStats = computed(() => {
  const totalContacts = contacts.value.length
  const totalPitches = pitches.value.length
  const publishedPitches = pitches.value.filter(p => p.status === 'published').length
  const tier1Contacts = contacts.value.filter(c => c.tier === 'Tier 1').length
  return { totalContacts, totalPitches, publishedPitches, tier1Contacts }
})

onMounted(async () => {
  await Promise.all([loadCampaigns(), fetchContacts(), fetchPitches()])
})

async function loadCampaigns() {
  try {
    const res = await nmccService.getCampaigns()
    campaigns.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Failed to load campaigns', err)
  }
}

async function fetchContacts() {
  loading.value = true
  try {
    const res = await nmccService.getContacts({
      search: searchContact.value || undefined,
      tier: selectedTier.value === 'all' ? undefined : selectedTier.value
    })
    contacts.value = res.data?.data || []
  } catch (err) {
    console.error('Failed to fetch contacts', err)
  } finally {
    loading.value = false
  }
}

async function fetchPitches() {
  try {
    const res = await nmccService.getPitches({
      search: searchPitch.value || undefined,
      status: selectedPitchStatus.value === 'all' ? undefined : selectedPitchStatus.value
    })
    pitches.value = res.data?.data || []
  } catch (err) {
    console.error('Failed to fetch pitches', err)
  }
}

function openCreateContact() {
  isEditingContact.value = false
  contactForm.value = {
    id: null,
    media_name: '',
    media_type: 'online',
    tier: 'Tier 1',
    contact_person: '',
    position: 'Redaktur',
    phone: '',
    email: '',
    domain_authority: null,
    domain_rating: null,
    coverage_region: 'Nasional',
    status: 'active',
    notes: ''
  }
  showContactModal.value = true
}

function openEditContact(item: any) {
  isEditingContact.value = true
  contactForm.value = { ...item }
  showContactModal.value = true
}

async function saveContact() {
  savingContact.value = true
  try {
    if (isEditingContact.value && contactForm.value.id) {
      await nmccService.updateContact(contactForm.value.id, contactForm.value)
    } else {
      await nmccService.createContact(contactForm.value)
    }
    showContactModal.value = false
    await fetchContacts()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan kontak media')
  } finally {
    savingContact.value = false
  }
}

async function deleteContact(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus kontak media ini?')) return
  try {
    await nmccService.deleteContact(id)
    await fetchContacts()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus kontak media')
  }
}

function openCreatePitch() {
  isEditingPitch.value = false
  pitchForm.value = {
    id: null,
    campaign_id: '',
    media_contact_id: '',
    pitch_title: '',
    press_release_topic: '',
    pitch_date: new Date().toISOString().slice(0, 10),
    publication_date: '',
    published_url: '',
    has_backlink: false,
    status: 'draft',
    notes: ''
  }
  showPitchModal.value = true
}

function openEditPitch(item: any) {
  isEditingPitch.value = true
  pitchForm.value = {
    ...item,
    has_backlink: Boolean(item.has_backlink)
  }
  showPitchModal.value = true
}

async function savePitch() {
  savingPitch.value = true
  try {
    if (isEditingPitch.value && pitchForm.value.id) {
      await nmccService.updatePitch(pitchForm.value.id, pitchForm.value)
    } else {
      await nmccService.createPitch(pitchForm.value)
    }
    showPitchModal.value = false
    await fetchPitches()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan pitch PR')
  } finally {
    savingPitch.value = false
  }
}

async function deletePitch(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus data pitch ini?')) return
  try {
    await nmccService.deletePitch(id)
    await fetchPitches()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus pitch')
  }
}
</script>

<template>
  <div class="space-y-6 text-sm font-sans text-slate-800 dark:text-slate-100">
    <!-- Header PageHeader -->
    <PageHeader
      title="Manajemen Public Relations (PR) & Media Relations"
      subtitle="Database kontak jurnalis, pitching press release, serta tracking publikasi & backlink SEO"
      :totalCount="activeTab === 'contacts' ? prStats.totalContacts : prStats.totalPitches"
      :totalLabel="activeTab === 'contacts' ? 'Total Kontak Media' : 'Total Pitching'"
    >
      <template #actions>
        <template v-if="authStore.canNmccWrite">
          <button
            v-if="activeTab === 'contacts'"
            @click="openCreateContact"
            class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Tambah Kontak Media</span>
          </button>
          <button
            v-else
            @click="openCreatePitch"
            class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Buat Pitch Publikasi</span>
          </button>
        </template>
        <span v-else class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-medium">
          <Lock class="w-3.5 h-3.5" /> Mode Read-Only
        </span>
      </template>
      <template #right>
        <button
          @click="() => { fetchContacts(); fetchPitches(); }"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-xs cursor-pointer"
        >
          <RotateCcw class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Banner Fase P1 -->
    <div class="p-3.5 rounded-lg bg-slate-100 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 flex items-start gap-3 text-xs">
      <Layers class="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0 mt-0.5" />
      <div>
        <span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-700 text-white mr-1.5">FASE P1</span>
        <span class="font-semibold">PR Management khusus untuk publikasi non-berbayar / earned media &amp; database kontak jurnalis (UU PDP).</span>
        <span class="text-slate-600 dark:text-slate-400 ml-1">Publikasi portal berbayar/berkontrak dicatat di modul Portal Online (P0).</span>
      </div>
    </div>

    <!-- SIGNATURE KPI METRIC CARDS (48x48) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
          <Users class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Total Kontak Media</p>
          <h3 class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
            {{ prStats.totalContacts }}
          </h3>
          <p class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Jurnalis &amp; Redaktur Aktif</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center shrink-0">
          <Send class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Total Pitching</p>
          <h3 class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
            {{ prStats.totalPitches }}
          </h3>
          <p class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Distribusi Press Release</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Terbit / Live</p>
          <h3 class="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums tracking-tight">
            {{ prStats.publishedPitches }}
          </h3>
          <p class="text-[11px] text-emerald-600 mt-1 font-medium">Artikel Berhasil Live</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center shrink-0">
          <Sparkles class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Media Tier 1</p>
          <h3 class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
            {{ prStats.tier1Contacts }}
          </h3>
          <p class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Portal Nasional Ternama</p>
        </div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex border-b border-slate-200 dark:border-slate-800 gap-4 text-xs font-semibold">
      <button
        @click="activeTab = 'contacts'"
        :class="activeTab === 'contacts' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'"
        class="pb-2.5 px-1 border-b-2 flex items-center gap-2 cursor-pointer transition-colors"
      >
        <Users class="w-4 h-4" />
        <span>Database Kontak Media ({{ contacts.length }})</span>
      </button>
      <button
        @click="activeTab = 'pitches'"
        :class="activeTab === 'pitches' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'"
        class="pb-2.5 px-1 border-b-2 flex items-center gap-2 cursor-pointer transition-colors"
      >
        <Send class="w-4 h-4" />
        <span>Pitching &amp; Tracking Publikasi ({{ pitches.length }})</span>
      </button>
    </div>

    <!-- TAB 1: MEDIA CONTACTS -->
    <div v-if="activeTab === 'contacts'" class="space-y-4">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="relative w-full sm:w-80">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              v-model="searchContact"
              @keyup.enter="fetchContacts"
              type="text"
              placeholder="Cari nama media, jurnalis, email..."
              class="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-red-600 transition dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-300">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Proteksi PDP Aktif
            </span>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">FILTER:</span>
          <select
            v-model="selectedTier"
            @change="fetchContacts"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option value="all">Semua Tier Media</option>
            <option value="Tier 1">Tier 1 (Top National)</option>
            <option value="Tier 2">Tier 2 (Regional Major)</option>
            <option value="Tier 3">Tier 3 (Niche / Lokal)</option>
          </select>
          <button
            @click="fetchContacts"
            class="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-xs cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
          >
            Terapkan
          </button>
        </div>
      </div>

      <!-- Contacts Table -->
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
        <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
              <Users class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Direktori Kontak Media Jurnalis</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400">Database media partner nasional, regional, serta PIC redaksi</p>
            </div>
          </div>
        </div>
        <div v-if="loading" class="p-8 text-center text-slate-400 text-xs">
          Memuat kontak media...
        </div>
        <div v-else-if="contacts.length === 0" class="p-8 text-center text-slate-400 text-xs">
          Belum ada data media partner dalam direktori.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 tracking-wider">
              <tr>
                <th class="px-4 py-3">Nama Media &amp; Tier</th>
                <th class="px-4 py-3">Tipe &amp; Wilayah</th>
                <th class="px-4 py-3">PIC / Jurnalis</th>
                <th class="px-4 py-3">Otoritas Domain</th>
                <th class="px-4 py-3">Status Hubungan</th>
                <th class="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr v-for="item in contacts" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                <td class="px-4 py-3">
                  <div class="font-semibold text-neutral-900 dark:text-white">{{ item.media_name }}</div>
                  <span
                    :class="item.tier === 'Tier 1' ? 'bg-red-100 text-[#C8102E] dark:bg-red-950/40' : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800'"
                    class="px-2 py-0.5 text-[11px] font-semibold rounded-full inline-block mt-0.5"
                  >
                    {{ item.tier }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <div class="text-xs font-medium uppercase text-neutral-800 dark:text-neutral-200">{{ item.media_type }}</div>
                  <div class="text-xs text-neutral-500">{{ item.coverage_region || 'Nasional' }}</div>
                </td>
                <td class="px-4 py-3">
                  <div class="font-medium text-neutral-900 dark:text-white">{{ item.contact_person || item.contact_name }}</div>
                  <div class="text-xs text-neutral-500 flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span>{{ item.position || item.contact_position || 'Redaktur' }}</span>
                    <span>&bull;</span>
                    <span>{{ item.phone || item.contact_phone || item.email || item.contact_email || '-' }}</span>
                    <span
                      v-if="(item.phone || item.contact_phone || item.email || item.contact_email)?.includes('****')"
                      class="inline-flex items-center text-[10px] font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded"
                      title="Nomor telepon/email jurnalis diproteksi sesuai UU No. 27/2022 PDP"
                    >
                      <ShieldCheck class="w-2.5 h-2.5 mr-0.5" /> Proteksi PDP
                    </span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="text-xs">
                    <span class="font-semibold text-emerald-600">DA: {{ item.domain_authority || '-' }}</span> &bull;
                    <span class="font-semibold text-blue-600">DR: {{ item.domain_rating || '-' }}</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                    {{ item.status }}
                  </span>
                </td>
                <td class="px-4 py-3 text-right">
                  <div v-if="authStore.canNmccWrite" class="flex items-center justify-end gap-1.5">
                    <button
                      @click="openEditContact(item)"
                      class="p-1.5 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg cursor-pointer"
                    >
                      <Edit class="w-4 h-4" />
                    </button>
                    <button
                      v-if="authStore.canNmccApprove"
                      @click="deleteContact(item.id)"
                      class="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg cursor-pointer"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                  <span v-else class="text-[11px] text-slate-400">Read-Only</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 2: PR PITCHES -->
    <div v-else class="space-y-4">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="relative w-full sm:w-80">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              v-model="searchPitch"
              @keyup.enter="fetchPitches"
              type="text"
              placeholder="Cari judul press release, topik..."
              class="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-red-600 transition dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-300">
              <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              Tracking Live
            </span>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">FILTER:</span>
          <select
            v-model="selectedPitchStatus"
            @change="fetchPitches"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option value="all">Semua Status Publikasi</option>
            <option value="draft">Draft Pitch</option>
            <option value="pitched">Terkirim ke Media</option>
            <option value="in_review">Proses Redaksi</option>
            <option value="approved">Disetujui Tayang</option>
            <option value="published">Terbit / Live</option>
            <option value="rejected">Ditolak / Gugur</option>
          </select>
          <button
            @click="fetchPitches"
            class="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-xs cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
          >
            Terapkan
          </button>
        </div>
      </div>

      <!-- Pitches Table -->
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
        <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
              <Send class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Riwayat Pitching &amp; Publikasi</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400">Status rilis, approval redaksi, tautan artikel, dan backlink</p>
            </div>
          </div>
        </div>
        <div v-if="pitches.length === 0" class="p-8 text-center text-slate-400 text-xs">
          Belum ada riwayat pitching press release.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 tracking-wider">
              <tr>
                <th class="px-3 py-2.5">Judul Release / Campaign</th>
                <th class="px-3 py-2.5">Target Media Partner</th>
                <th class="px-3 py-2.5">Tanggal Pitch / Rilis</th>
                <th class="px-3 py-2.5">Status Redaksi</th>
                <th class="px-3 py-2.5">Tautan &amp; Backlink</th>
                <th class="px-3 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr v-for="item in pitches" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                <td class="px-4 py-3">
                  <div class="font-semibold text-neutral-900 dark:text-white">{{ item.pitch_title }}</div>
                  <div class="text-xs text-neutral-500">{{ item.press_release_topic }}</div>
                  <div v-if="item.campaign" class="text-[11px] font-semibold text-[#C8102E] mt-0.5">
                    Campaign: {{ item.campaign.name }}
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="font-medium text-neutral-900 dark:text-white">{{ item.media_contact?.media_name || '-' }}</div>
                  <div class="text-xs text-neutral-500">{{ item.media_contact?.contact_person }} ({{ item.media_contact?.tier }})</div>
                </td>
                <td class="px-4 py-3">
                  <div class="text-xs text-neutral-900 dark:text-white">Pitch: {{ item.pitch_date }}</div>
                  <div v-if="item.publication_date" class="text-xs text-emerald-600 font-medium">
                    Terbit: {{ item.publication_date }}
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span
                    :class="statusLabels[item.status]?.class || 'bg-neutral-100 text-neutral-700'"
                    class="px-2.5 py-1 text-xs font-medium rounded-full inline-block"
                  >
                    {{ statusLabels[item.status]?.label || item.status }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <div v-if="item.published_url">
                    <a :href="item.published_url" target="_blank" class="text-xs text-[#C8102E] hover:underline flex items-center gap-1 font-medium">
                      Buka Berita
                      <ExternalLink class="w-3.5 h-3.5" />
                    </a>
                    <span v-if="item.has_backlink" class="text-[11px] text-emerald-600 font-semibold block mt-0.5">
                      &check; Backlink Verified
                    </span>
                  </div>
                  <div v-else class="text-xs text-neutral-400 italic">Belum tayang</div>
                </td>
                <td class="px-4 py-3 text-right">
                  <div v-if="authStore.canNmccWrite" class="flex items-center justify-end gap-1.5">
                    <button
                      @click="openEditPitch(item)"
                      class="p-1.5 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                    >
                      <Edit class="w-4 h-4" />
                    </button>
                    <button
                      v-if="authStore.canNmccApprove"
                      @click="deletePitch(item.id)"
                      class="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                  <span v-else class="text-[11px] text-slate-400">Read-Only</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Form Contact -->
    <div v-if="showContactModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-lg w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-xs font-semibold text-[#C8102E] uppercase tracking-wider">Media Contact Book</span>
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">
              {{ isEditingContact ? 'Edit Kontak Media' : 'Tambah Kontak Media Partner' }}
            </h2>
          </div>
          <button @click="showContactModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveContact" class="space-y-4 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div class="col-span-2">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Media *</label>
              <input v-model="contactForm.media_name" required type="text" placeholder="Contoh: Kompas.com, Detikcom, Bisnis Indonesia" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kategori Media</label>
              <select v-model="contactForm.media_type" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <option value="online">Online / Portal</option>
                <option value="cetak">Koran / Majalah Cetak</option>
                <option value="tv">Televisi</option>
                <option value="radio">Radio</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tier Otoritas</label>
              <select v-model="contactForm.tier" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <option value="Tier 1">Tier 1 (Nasional Top)</option>
                <option value="Tier 2">Tier 2 (Regional)</option>
                <option value="Tier 3">Tier 3 (Lokal / Komunitas)</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Jurnalis / Redaktur *</label>
              <input v-model="contactForm.contact_person" required type="text" placeholder="Nama PIC Media" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Jabatan / Desk</label>
              <input v-model="contactForm.position" type="text" placeholder="Contoh: Redaktur Bisnis" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">No. HP / WhatsApp</label>
              <input v-model="contactForm.phone" type="text" placeholder="08xxxxxxxxxx" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Redaksi</label>
              <input v-model="contactForm.email" type="email" placeholder="redaksi@media.com" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Domain Authority (DA)</label>
              <input v-model.number="contactForm.domain_authority" type="number" placeholder="Contoh: 85" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Domain Rating (DR)</label>
              <input v-model.number="contactForm.domain_rating" type="number" placeholder="Contoh: 90" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showContactModal = false" class="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer dark:hover:bg-slate-700">
              Batal
            </button>
            <button type="submit" :disabled="savingContact" class="px-5 py-2 text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
              {{ savingContact ? 'Menyimpan...' : 'Simpan Kontak' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Form Pitch -->
    <div v-if="showPitchModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-lg w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-xs font-semibold text-[#C8102E] uppercase tracking-wider">Press Release &amp; Pitching</span>
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">
              {{ isEditingPitch ? 'Edit Pitching Press Release' : 'Buat Pitching Baru' }}
            </h2>
          </div>
          <button @click="showPitchModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="savePitch" class="space-y-4 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Judul Press Release / Angle Berita *</label>
            <input v-model="pitchForm.pitch_title" required type="text" placeholder="Contoh: Kencana Luncurkan Inovasi Rangka Baja Ringan Ramah Lingkungan" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Media Partner *</label>
              <select v-model="pitchForm.media_contact_id" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <option value="">Pilih Media</option>
                <option v-for="c in contacts" :key="c.id" :value="c.id">{{ c.media_name }} ({{ c.contact_person }})</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Campaign Terkait</label>
              <select v-model="pitchForm.campaign_id" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <option value="">Tidak Terkait Campaign</option>
                <option v-for="c in campaigns" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Pitching</label>
              <input v-model="pitchForm.pitch_date" type="date" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Publikasi</label>
              <select v-model="pitchForm.status" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <option value="draft">Draft Pitch</option>
                <option value="pitched">Terkirim ke Media</option>
                <option value="in_review">Proses Redaksi</option>
                <option value="approved">Disetujui Tayang</option>
                <option value="published">Terbit / Live</option>
                <option value="rejected">Ditolak / Gugur</option>
              </select>
            </div>
            <div class="col-span-2">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">URL Publikasi (Jika sudah tayang)</label>
              <input v-model="pitchForm.published_url" type="url" placeholder="https://www.media.com/berita-kencana" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div class="col-span-2 flex items-center gap-2">
              <input v-model="pitchForm.has_backlink" type="checkbox" id="backlinkCheck" class="rounded border-slate-300 text-[#C8102E] bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
              <label for="backlinkCheck" class="text-xs font-semibold text-slate-700 dark:text-slate-300">Artikel Memuat Backlink ke Website Resmi Kencana</label>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showPitchModal = false" class="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer dark:hover:bg-slate-700">
              Batal
            </button>
            <button type="submit" :disabled="savingPitch" class="px-5 py-2 text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
              {{ savingPitch ? 'Menyimpan...' : 'Simpan Pitch' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
