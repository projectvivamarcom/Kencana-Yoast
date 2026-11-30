<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  Settings,
  Plus,
  Search,
  Building2,
  Flag,
  CheckCircle,
  X,
  Trash2,
  Edit,
  DollarSign,
  Phone,
  Mail,
  MapPin,
  RotateCcw,
  Sparkles
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'

const activeTab = ref<'vendors' | 'campaigns'>('vendors')
const loading = ref(true)

// Vendors
const vendors = ref<any[]>([])
const searchVendor = ref('')
const selectedCategory = ref('all')
const showVendorModal = ref(false)
const isEditingVendor = ref(false)
const savingVendor = ref(false)
const vendorForm = ref<any>({
  id: null,
  name: '',
  category: 'ooh',
  pic_name: '',
  pic_phone: '',
  pic_email: '',
  address: '',
  city: '',
  bank_name: '',
  bank_account: '',
  npwp: '',
  rating: 5,
  is_active: true,
  notes: ''
})

// Campaigns
const campaigns = ref<any[]>([])
const searchCampaign = ref('')
const showCampaignModal = ref(false)
const isEditingCampaign = ref(false)
const savingCampaign = ref(false)
const campaignForm = ref<any>({
  id: null,
  name: '',
  code: '',
  objective: '',
  start_date: '',
  end_date: '',
  budget: null,
  status: 'active',
  notes: ''
})

const masterStats = computed(() => {
  const totalVendors = vendors.value.length
  const activeVendors = vendors.value.filter(v => v.is_active).length
  const totalCampaigns = campaigns.value.length
  const activeCampaigns = campaigns.value.filter(c => c.status === 'active').length
  return { totalVendors, activeVendors, totalCampaigns, activeCampaigns }
})

onMounted(async () => {
  await Promise.all([fetchVendors(), fetchCampaigns()])
})

async function fetchVendors() {
  loading.value = true
  try {
    vendors.value = await nmccService.getVendors({
      search: searchVendor.value || undefined,
      category: selectedCategory.value === 'all' ? undefined : selectedCategory.value
    })
  } catch (err) {
    console.error('Failed to fetch vendors', err)
  } finally {
    loading.value = false
  }
}

async function fetchCampaigns() {
  try {
    campaigns.value = await nmccService.getCampaigns({
      search: searchCampaign.value || undefined
    })
  } catch (err) {
    console.error('Failed to fetch campaigns', err)
  }
}

function openCreateVendor() {
  isEditingVendor.value = false
  vendorForm.value = {
    id: null,
    name: '',
    category: 'ooh',
    pic_name: '',
    pic_phone: '',
    pic_email: '',
    address: '',
    city: '',
    bank_name: '',
    bank_account: '',
    npwp: '',
    rating: 5,
    is_active: true,
    notes: ''
  }
  showVendorModal.value = true
}

function openEditVendor(item: any) {
  isEditingVendor.value = true
  vendorForm.value = {
    ...item,
    is_active: Boolean(item.is_active)
  }
  showVendorModal.value = true
}

async function saveVendor() {
  savingVendor.value = true
  try {
    if (isEditingVendor.value && vendorForm.value.id) {
      await nmccService.updateVendor(vendorForm.value.id, vendorForm.value)
    } else {
      await nmccService.createVendor(vendorForm.value)
    }
    showVendorModal.value = false
    await fetchVendors()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan data vendor')
  } finally {
    savingVendor.value = false
  }
}

async function deleteVendor(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus data vendor ini?')) return
  try {
    await nmccService.deleteVendor(id)
    await fetchVendors()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus vendor')
  }
}

function openCreateCampaign() {
  isEditingCampaign.value = false
  campaignForm.value = {
    id: null,
    name: '',
    code: `CMP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
    objective: '',
    start_date: new Date().toISOString().slice(0, 10),
    end_date: '',
    budget: null,
    status: 'active',
    notes: ''
  }
  showCampaignModal.value = true
}

function openEditCampaign(item: any) {
  isEditingCampaign.value = true
  campaignForm.value = { ...item }
  showCampaignModal.value = true
}

async function saveCampaign() {
  savingCampaign.value = true
  try {
    if (isEditingCampaign.value && campaignForm.value.id) {
      await nmccService.updateCampaign(campaignForm.value.id, campaignForm.value)
    } else {
      await nmccService.createCampaign(campaignForm.value)
    }
    showCampaignModal.value = false
    await fetchCampaigns()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan campaign')
  } finally {
    savingCampaign.value = false
  }
}

async function deleteCampaign(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus campaign ini?')) return
  try {
    await nmccService.deleteCampaign(id)
    await fetchCampaigns()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus campaign')
  }
}

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}
</script>

<template>
  <div class="space-y-6 text-sm font-sans text-slate-800 dark:text-slate-100">
    <!-- Header PageHeader -->
    <PageHeader
      title="Master Data Media & Campaign"
      subtitle="Master vendor rekanan media nasional, perizinan, kontak PIC, dan program campaign Kencana"
      :totalCount="activeTab === 'vendors' ? masterStats.totalVendors : masterStats.totalCampaigns"
      :totalLabel="activeTab === 'vendors' ? 'Total Vendor' : 'Total Campaign'"
    >
      <template #actions>
        <button
          v-if="activeTab === 'vendors'"
          @click="openCreateVendor"
          class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Vendor Baru</span>
        </button>
        <button
          v-else
          @click="openCreateCampaign"
          class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Campaign Baru</span>
        </button>
      </template>
      <template #right>
        <button
          @click="() => { fetchVendors(); fetchCampaigns(); }"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-xs cursor-pointer"
        >
          <RotateCcw class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- SIGNATURE KPI METRIC CARDS (48x48) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
          <Building2 class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Total Vendor Media</p>
          <h3 class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
            {{ masterStats.totalVendors }}
          </h3>
          <p class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Rekanan Terdaftar</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Vendor Aktif</p>
          <h3 class="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums tracking-tight">
            {{ masterStats.activeVendors }}
          </h3>
          <p class="text-[11px] text-emerald-600 mt-1 font-medium">Bekerjasama Aktif</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center shrink-0">
          <Flag class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Total Campaign</p>
          <h3 class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
            {{ masterStats.totalCampaigns }}
          </h3>
          <p class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Program Marketing Kencana</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center shrink-0">
          <Sparkles class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Campaign Berjalan</p>
          <h3 class="text-2xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums tracking-tight">
            {{ masterStats.activeCampaigns }}
          </h3>
          <p class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Status Sedang Berlangsung</p>
        </div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex border-b border-slate-200 dark:border-slate-800 gap-4 text-xs font-semibold">
      <button
        @click="activeTab = 'vendors'"
        :class="activeTab === 'vendors' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'"
        class="pb-2.5 px-1 border-b-2 flex items-center gap-2 cursor-pointer transition-colors"
      >
        <Building2 class="w-4 h-4" />
        <span>Master Vendor Media ({{ vendors.length }})</span>
      </button>
      <button
        @click="activeTab = 'campaigns'"
        :class="activeTab === 'campaigns' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'"
        class="pb-2.5 px-1 border-b-2 flex items-center gap-2 cursor-pointer transition-colors"
      >
        <Flag class="w-4 h-4" />
        <span>Master Campaign ({{ campaigns.length }})</span>
      </button>
    </div>

    <!-- TAB 1: VENDORS -->
    <div v-if="activeTab === 'vendors'" class="space-y-4">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="relative w-full sm:w-80">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              v-model="searchVendor"
              @keyup.enter="fetchVendors"
              type="text"
              placeholder="Cari nama vendor, PIC, telepon..."
              class="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-red-600 transition dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-300">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              SLA Terverifikasi
            </span>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">FILTER:</span>
          <select
            v-model="selectedCategory"
            @change="fetchVendors"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option value="all">Semua Kategori Media</option>
            <option value="ooh">OOH Billboard</option>
            <option value="tv">TV Broadcast</option>
            <option value="radio">Radio Airing</option>
            <option value="portal">Portal Online</option>
            <option value="pnt">PNT Signage</option>
            <option value="agency">Agency / Hijacking</option>
          </select>
          <button
            @click="fetchVendors"
            class="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-xs cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
          >
            Terapkan
          </button>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
        <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
              <Building2 class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Daftar Vendor Rekanan Media</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400">Master vendor OOH, TV, Radio, Portal, PNT, dan agensi</p>
            </div>
          </div>
        </div>
        <div v-if="loading" class="p-8 text-center text-slate-400 text-xs">
          Memuat vendor...
        </div>
        <div v-else-if="vendors.length === 0" class="p-8 text-center text-slate-400 text-xs">
          Belum ada data vendor rekanan.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 tracking-wider">
              <tr>
                <th class="px-4 py-3">Nama Vendor &amp; Kategori</th>
                <th class="px-4 py-3">Kontak PIC</th>
                <th class="px-4 py-3">Kota / Alamat</th>
                <th class="px-4 py-3">Rekening &amp; NPWP</th>
                <th class="px-4 py-3">Rating &amp; Status</th>
                <th class="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr v-for="item in vendors" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                <td class="px-4 py-3">
                  <div class="font-semibold text-neutral-900 dark:text-white">{{ item.name }}</div>
                  <span class="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-neutral-100 dark:bg-neutral-800 uppercase inline-block mt-0.5">
                    {{ item.category }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <div class="font-medium text-neutral-900 dark:text-white">{{ item.pic_name || '-' }}</div>
                  <div class="text-xs text-neutral-500">{{ item.pic_phone }} &bull; {{ item.pic_email }}</div>
                </td>
                <td class="px-4 py-3">
                  <div class="text-xs text-neutral-900 dark:text-white">{{ item.city || '-' }}</div>
                  <div class="text-[11px] text-neutral-500 truncate max-w-xs">{{ item.address }}</div>
                </td>
                <td class="px-4 py-3">
                  <div class="text-xs font-mono">{{ item.bank_name }}: {{ item.bank_account || '-' }}</div>
                  <div class="text-[11px] text-neutral-400">NPWP: {{ item.npwp || '-' }}</div>
                </td>
                <td class="px-4 py-3">
                  <div class="text-xs font-semibold text-amber-500">★ {{ item.rating || 5 }}/5</div>
                  <span
                    :class="item.is_active ? 'text-emerald-600' : 'text-neutral-400'"
                    class="text-[11px] font-medium"
                  >
                    {{ item.is_active ? '● Aktif' : '○ Nonaktif' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      @click="openEditVendor(item)"
                      class="p-1.5 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                    >
                      <Edit class="w-4 h-4" />
                    </button>
                    <button
                      @click="deleteVendor(item.id)"
                      class="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 2: CAMPAIGNS -->
    <div v-else class="space-y-4">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
        <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
              <Flag class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Daftar Campaign Marketing Kencana</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400">Program kampanye, sasaran komunikasi, dan alokasi pagu</p>
            </div>
          </div>
        </div>
        <div v-if="campaigns.length === 0" class="p-8 text-center text-slate-400 text-xs">
          Belum ada campaign yang terdaftar.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 tracking-wider">
              <tr>
                <th class="px-4 py-3">Nama Campaign &amp; Kode</th>
                <th class="px-4 py-3">Tujuan / Sasaran</th>
                <th class="px-4 py-3">Periode Waktu</th>
                <th class="px-4 py-3">Pagu Anggaran</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr v-for="item in campaigns" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                <td class="px-4 py-3">
                  <div class="font-semibold text-neutral-900 dark:text-white">{{ item.name }}</div>
                  <div class="text-xs font-mono text-neutral-500">{{ item.code }}</div>
                </td>
                <td class="px-4 py-3 text-xs text-neutral-600 dark:text-neutral-300 max-w-xs truncate">
                  {{ item.objective || '-' }}
                </td>
                <td class="px-4 py-3 text-xs">
                  {{ item.start_date }} s/d {{ item.end_date || 'Berlanjut' }}
                </td>
                <td class="px-4 py-3 font-semibold text-[#C8102E]">
                  {{ formatRupiah(item.budget) }}
                </td>
                <td class="px-4 py-3">
                  <span
                    :class="item.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-neutral-100 text-neutral-600'"
                    class="px-2.5 py-1 text-xs font-medium rounded-full"
                  >
                    {{ item.status }}
                  </span>
                </td>
                <td class="px-4 py-3 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      @click="openEditCampaign(item)"
                      class="p-1.5 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                    >
                      <Edit class="w-4 h-4" />
                    </button>
                    <button
                      @click="deleteCampaign(item.id)"
                      class="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Form Vendor -->
    <div v-if="showVendorModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
            {{ isEditingVendor ? 'Edit Vendor Media' : 'Tambah Vendor Rekanan Baru' }}
          </h2>
          <button @click="showVendorModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="saveVendor" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Perusahaan / Vendor *</label>
              <input v-model="vendorForm.name" required type="text" placeholder="PT. Media Kreasi Nusantara" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kategori Layanan *</label>
              <select v-model="vendorForm.category" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="ooh">OOH Billboard</option>
                <option value="tv">TV Broadcast</option>
                <option value="radio">Radio Airing</option>
                <option value="portal">Portal Online</option>
                <option value="pnt">PNT Signage</option>
                <option value="agency">Agency / Hijacking</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama PIC Vendor</label>
              <input v-model="vendorForm.pic_name" type="text" placeholder="Nama Narahubung" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Telp / HP PIC</label>
              <input v-model="vendorForm.pic_phone" type="text" placeholder="08xxxxxxxxxx" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Resmi</label>
              <input v-model="vendorForm.pic_email" type="email" placeholder="kontak@vendor.co.id" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kota Domisili</label>
              <input v-model="vendorForm.city" type="text" placeholder="Jakarta / Surabaya" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div class="col-span-2">
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Alamat Kantor</label>
              <input v-model="vendorForm.address" type="text" placeholder="Alamat lengkap vendor" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Bank & No. Rekening</label>
              <input v-model="vendorForm.bank_name" type="text" placeholder="BCA / Mandiri - 1234567890" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">NPWP Vendor</label>
              <input v-model="vendorForm.npwp" type="text" placeholder="00.000.000.0-000.000" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="flex items-center gap-2 pt-1">
            <input v-model="vendorForm.is_active" type="checkbox" id="vendorActive" class="rounded border-slate-300 text-[#C8102E] bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
            <label for="vendorActive" class="text-xs font-medium text-slate-700 dark:text-slate-300">Status Vendor Aktif & Dapat Digunakan</label>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showVendorModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-medium dark:hover:bg-slate-800">
              Batal
            </button>
            <button type="submit" :disabled="savingVendor" class="px-4 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-medium text-xs disabled:opacity-50 shadow-2xs">
              {{ savingVendor ? 'Menyimpan...' : 'Simpan Vendor' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Form Campaign -->
    <div v-if="showCampaignModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
            {{ isEditingCampaign ? 'Edit Master Campaign' : 'Tambah Campaign Baru' }}
          </h2>
          <button @click="showCampaignModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="saveCampaign" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Campaign *</label>
            <input v-model="campaignForm.name" required type="text" placeholder="Contoh: Kencana Mega Brand Awareness 2026" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kode Campaign *</label>
            <input v-model="campaignForm.code" required type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tujuan / Sasaran Utama</label>
            <textarea v-model="campaignForm.objective" rows="2" placeholder="Objektif kampanye pemasaran..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Mulai *</label>
              <input v-model="campaignForm.start_date" required type="date" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Selesai</label>
              <input v-model="campaignForm.end_date" type="date" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pagu Anggaran Campaign (Rp)</label>
            <input v-model.number="campaignForm.budget" type="number" placeholder="Contoh: 1000000000" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums font-semibold" />
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showCampaignModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
              Batal
            </button>
            <button type="submit" :disabled="savingCampaign" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#C8102E] hover:bg-red-700 text-white disabled:opacity-50 shadow-2xs">
              {{ savingCampaign ? 'Menyimpan...' : 'Simpan Campaign' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
