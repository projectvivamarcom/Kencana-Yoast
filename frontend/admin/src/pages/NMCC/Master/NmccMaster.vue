<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  Plus,
  Search,
  Building2,
  Flag,
  CheckCircle,
  X,
  Trash2,
  Edit,
  MapPin,
  RotateCcw,
  Sparkles,
  Store,
  Layers,
  Lock,
  ShieldCheck
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()
const activeTab = ref<'vendors' | 'campaigns' | 'stores' | 'branches' | 'options'>('vendors')
const loading = ref(true)

// Vendors
const vendors = ref<any[]>([])
const searchVendor = ref('')
const selectedCategory = ref('all')
const showVendorModal = ref(false)
const isEditingVendor = ref(false)
const savingVendor = ref(false)
const vendorForm = ref<any>({
  id: null, name: '', category: 'ooh', pic_name: '', pic_phone: '', pic_email: '',
  address: '', city: '', bank_name: '', bank_account: '', npwp: '', rating: 5, is_active: true, notes: ''
})

// Campaigns
const campaigns = ref<any[]>([])
const searchCampaign = ref('')
const showCampaignModal = ref(false)
const isEditingCampaign = ref(false)
const savingCampaign = ref(false)
const campaignForm = ref<any>({
  id: null, name: '', code: '', objective: '', start_date: '', end_date: '', budget: null, status: 'active', notes: ''
})

// Master Toko Tunggal (BRD 4.7)
const stores = ref<any[]>([])
const searchStore = ref('')
const showStoreModal = ref(false)
const isEditingStore = ref(false)
const savingStore = ref(false)
const storeForm = ref<any>({
  id: null,
  store_code: '',
  branch_id: '',
  store_name: '',
  owner_name: '',
  owner_phone: '',
  address: '',
  province: '',
  city: '',
  district: '',
  kemendagri_code: '',
  is_pnt_eligible: true,
  store_status: 'aktif',
  register_as_shop_sign_vendor: false,
  notes: ''
})

// Branches & Reference Options
const branches = ref<any[]>([])
const masterOptions = ref<any>({ media_types: [], status_dictionary: {}, workflow_stages: [], provinces: [] })

const masterStats = computed(() => ({
  totalVendors: vendors.value.length,
  activeVendors: vendors.value.filter(v => v.is_active).length,
  totalCampaigns: campaigns.value.length,
  activeCampaigns: campaigns.value.filter(c => c.status === 'active').length,
  totalStores: stores.value.length,
  totalBranches: branches.value.length,
}))

onMounted(async () => {
  await Promise.all([fetchVendors(), fetchCampaigns(), fetchStores(), fetchBranchesAndOptions()])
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
    campaigns.value = await nmccService.getCampaigns({ search: searchCampaign.value || undefined })
  } catch (err) { console.error(err) }
}

async function fetchStores() {
  try {
    const res = await nmccService.getStores({ search: searchStore.value || undefined })
    stores.value = Array.isArray(res) ? res : (res?.data || [])
  } catch (err) { console.error(err) }
}

async function fetchBranchesAndOptions() {
  try {
    const [bRes, optRes] = await Promise.all([nmccService.getBranches(), nmccService.getMasterOptions()])
    branches.value = Array.isArray(bRes) ? bRes : (bRes?.data || [])
    masterOptions.value = optRes || {}
  } catch (err) { console.error(err) }
}

// Vendor handlers
function openCreateVendor() {
  isEditingVendor.value = false
  vendorForm.value = { id: null, name: '', category: 'ooh', pic_name: '', pic_phone: '', pic_email: '', address: '', city: '', bank_name: '', bank_account: '', npwp: '', rating: 5, is_active: true, notes: '' }
  showVendorModal.value = true
}

function openEditVendor(item: any) {
  isEditingVendor.value = true
  vendorForm.value = { ...item, is_active: Boolean(item.is_active) }
  showVendorModal.value = true
}

async function saveVendor() {
  savingVendor.value = true
  try {
    if (isEditingVendor.value && vendorForm.value.id) await nmccService.updateVendor(vendorForm.value.id, vendorForm.value)
    else await nmccService.createVendor(vendorForm.value)
    showVendorModal.value = false
    await fetchVendors()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan data vendor')
  } finally { savingVendor.value = false }
}

async function deleteVendor(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus data vendor ini?')) return
  try {
    await nmccService.deleteVendor(id)
    await fetchVendors()
  } catch (err: any) { alert(err?.response?.data?.message || 'Gagal menghapus vendor') }
}

// Campaign handlers
function openCreateCampaign() {
  isEditingCampaign.value = false
  campaignForm.value = { id: null, name: '', code: `CMP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`, objective: '', start_date: new Date().toISOString().slice(0, 10), end_date: '', budget: null, status: 'active', notes: '' }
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
    if (isEditingCampaign.value && campaignForm.value.id) await nmccService.updateCampaign(campaignForm.value.id, campaignForm.value)
    else await nmccService.createCampaign(campaignForm.value)
    showCampaignModal.value = false
    await fetchCampaigns()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan campaign')
  } finally { savingCampaign.value = false }
}

async function deleteCampaign(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus campaign ini?')) return
  try {
    await nmccService.deleteCampaign(id)
    await fetchCampaigns()
  } catch (err: any) { alert(err?.response?.data?.message || 'Gagal menghapus campaign') }
}

// Master Toko handlers
function openCreateStore() {
  isEditingStore.value = false
  storeForm.value = {
    id: null,
    store_code: '',
    branch_id: branches.value[0]?.id || '',
    store_name: '',
    owner_name: '',
    owner_phone: '',
    address: '',
    province: '',
    city: '',
    district: '',
    kemendagri_code: '',
    is_pnt_eligible: true,
    store_status: 'aktif',
    register_as_shop_sign_vendor: false,
    notes: ''
  }
  showStoreModal.value = true
}

function openEditStore(item: any) {
  isEditingStore.value = true
  storeForm.value = {
    ...item,
    is_pnt_eligible: Boolean(item.is_pnt_eligible),
    register_as_shop_sign_vendor: false
  }
  showStoreModal.value = true
}

async function saveStore() {
  savingStore.value = true
  try {
    if (isEditingStore.value && storeForm.value.id) await nmccService.updateStore(storeForm.value.id, storeForm.value)
    else await nmccService.createStore(storeForm.value)
    showStoreModal.value = false
    await Promise.all([fetchStores(), fetchVendors()])
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan Master Toko')
  } finally { savingStore.value = false }
}

async function deleteStore(id: number) {
  if (!confirm('Yakin menghapus toko dari Master Toko?')) return
  try {
    await nmccService.deleteStore(id)
    await fetchStores()
  } catch (err: any) { alert(err?.response?.data?.message || 'Gagal menghapus toko') }
}

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}
</script>

<template>
  <div class="space-y-6 text-sm font-sans text-slate-800 dark:text-slate-100">
    <PageHeader
      title="Master Data Media, Toko &amp; Campaign"
      subtitle="Referensi terpusat Vendor, Campaign, Master Toko Tunggal (Single ID untuk PNT &amp; Shop Sign), Cabang, dan Kamus Status (BRD 4.7)"
      :totalCount="masterStats.totalBranches"
      totalLabel="Cabang Aktif"
    >
      <template #actions>
        <template v-if="authStore.canNmccWrite">
          <button v-if="activeTab === 'vendors'" @click="openCreateVendor" class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs cursor-pointer">
            <Plus class="w-3.5 h-3.5" /> <span>Tambah Vendor Baru</span>
          </button>
          <button v-else-if="activeTab === 'campaigns'" @click="openCreateCampaign" class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs cursor-pointer">
            <Plus class="w-3.5 h-3.5" /> <span>Tambah Campaign Baru</span>
          </button>
          <button v-else-if="activeTab === 'stores'" @click="openCreateStore" class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs cursor-pointer">
            <Plus class="w-3.5 h-3.5" /> <span>Tambah Toko (Single ID)</span>
          </button>
        </template>
        <span v-else class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-medium">
          <Lock class="w-3.5 h-3.5" /> Mode Read-Only
        </span>
      </template>
      <template #right>
        <button @click="() => { fetchVendors(); fetchCampaigns(); fetchStores(); fetchBranchesAndOptions(); }" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shadow-xs cursor-pointer dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300">
          <RotateCcw class="w-3.5 h-3.5 text-slate-500" /> <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0"><Building2 class="w-5 h-5" /></div>
        <div><p class="text-[11px] font-semibold uppercase text-slate-500">Vendor Media</p><h3 class="text-xl font-bold">{{ masterStats.totalVendors }} ({{ masterStats.activeVendors }} aktif)</h3></div>
      </div>
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Flag class="w-5 h-5" /></div>
        <div><p class="text-[11px] font-semibold uppercase text-slate-500">Master Campaign</p><h3 class="text-xl font-bold">{{ masterStats.totalCampaigns }} ({{ masterStats.activeCampaigns }} aktif)</h3></div>
      </div>
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><Store class="w-5 h-5" /></div>
        <div><p class="text-[11px] font-semibold uppercase text-slate-500">Master Toko (Single ID)</p><h3 class="text-xl font-bold">{{ masterStats.totalStores }}</h3></div>
      </div>
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><MapPin class="w-5 h-5" /></div>
        <div><p class="text-[11px] font-semibold uppercase text-slate-500">Cabang Terintegrasi</p><h3 class="text-xl font-bold">{{ masterStats.totalBranches }}</h3></div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex flex-wrap border-b border-slate-200 dark:border-slate-800 gap-4 text-xs font-semibold">
      <button @click="activeTab = 'vendors'" :class="activeTab === 'vendors' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500'" class="pb-2.5 px-1 border-b-2 flex items-center gap-1.5 cursor-pointer">
        <Building2 class="w-4 h-4" /> Master Vendor ({{ vendors.length }})
      </button>
      <button @click="activeTab = 'stores'" :class="activeTab === 'stores' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500'" class="pb-2.5 px-1 border-b-2 flex items-center gap-1.5 cursor-pointer">
        <Store class="w-4 h-4" /> Master Toko Single ID ({{ stores.length }})
      </button>
      <button @click="activeTab = 'campaigns'" :class="activeTab === 'campaigns' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500'" class="pb-2.5 px-1 border-b-2 flex items-center gap-1.5 cursor-pointer">
        <Flag class="w-4 h-4" /> Master Campaign ({{ campaigns.length }})
      </button>
      <button @click="activeTab = 'branches'" :class="activeTab === 'branches' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500'" class="pb-2.5 px-1 border-b-2 flex items-center gap-1.5 cursor-pointer">
        <MapPin class="w-4 h-4" /> Cabang &amp; Koordinat ({{ branches.length }})
      </button>
      <button @click="activeTab = 'options'" :class="activeTab === 'options' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500'" class="pb-2.5 px-1 border-b-2 flex items-center gap-1.5 cursor-pointer">
        <Layers class="w-4 h-4" /> Jenis Media, Status &amp; Workflow
      </button>
    </div>

    <!-- TAB 1: VENDORS -->
    <div v-if="activeTab === 'vendors'" class="space-y-4">
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-wrap items-center gap-3">
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input v-model="searchVendor" @keyup.enter="fetchVendors" type="text" placeholder="Cari nama vendor, PIC..." class="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800" />
        </div>
        <select v-model="selectedCategory" @change="fetchVendors" class="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <option value="all">Semua Kategori Media</option>
          <option value="ooh">OOH Billboard</option>
          <option value="shop_sign">Toko Shop Sign</option>
          <option value="tv">TV Broadcast</option>
          <option value="radio">Radio Airing</option>
          <option value="portal">Portal Online</option>
          <option value="pnt">PNT Signage</option>
          <option value="agency">Agency / Hijacking</option>
        </select>
      </div>

      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
        <div v-if="loading" class="p-8 text-center text-slate-400 text-xs">Memuat vendor...</div>
        <div v-else-if="vendors.length === 0" class="p-8 text-center text-slate-400 text-xs">Belum ada data vendor rekanan.</div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th class="px-4 py-3">Nama Vendor &amp; Kategori</th>
                <th class="px-4 py-3">Kontak PIC</th>
                <th class="px-4 py-3">Kota / Alamat</th>
                <th class="px-4 py-3">Rekening &amp; NPWP</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr v-for="item in vendors" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                <td class="px-4 py-3">
                  <div class="font-semibold text-neutral-900 dark:text-white">{{ item.name }}</div>
                  <span class="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-neutral-100 dark:bg-neutral-800 uppercase">{{ item.category || item.type }}</span>
                </td>
                <td class="px-4 py-3">
                  <div class="font-medium">{{ item.pic_name || '-' }}</div>
                  <div class="text-[11px] text-neutral-500">{{ item.pic_phone || '-' }} &bull; {{ item.pic_email || '-' }}</div>
                </td>
                <td class="px-4 py-3"><div>{{ item.city || '-' }}</div><div class="text-[11px] text-neutral-500 truncate max-w-xs">{{ item.address }}</div></td>
                <td class="px-4 py-3"><div class="font-mono text-[11px]">{{ item.bank_name }}: {{ item.bank_account || '-' }}</div><div class="text-[10px] text-neutral-400">NPWP: {{ item.npwp || '-' }}</div></td>
                <td class="px-4 py-3"><span :class="item.is_active ? 'text-emerald-600' : 'text-neutral-400'" class="font-semibold">{{ item.is_active ? 'Aktif' : 'Nonaktif' }}</span></td>
                <td class="px-4 py-3 text-right">
                  <div v-if="authStore.canNmccWrite" class="inline-flex items-center gap-1">
                    <button @click="openEditVendor(item)" class="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg"><Edit class="w-4 h-4" /></button>
                    <button v-if="authStore.canNmccApprove" @click="deleteVendor(item.id)" class="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 class="w-4 h-4" /></button>
                  </div>
                  <span v-else class="text-[11px] text-slate-400">Read-Only</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 2: MASTER TOKO SINGLE ID (BRD 4.7) -->
    <div v-else-if="activeTab === 'stores'" class="space-y-4">
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input v-model="searchStore" @keyup.enter="fetchStores" type="text" placeholder="Cari kode STR-, nama toko, kota..." class="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800" />
        </div>
        <div class="text-[11px] text-slate-500">Satu ID unik toko dipakai bersama oleh modul <strong>PNT</strong> dan <strong>Shop Sign (OOH)</strong> (BRD v1.3 Bagian 4.7).</div>
      </div>

      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
        <div v-if="stores.length === 0" class="p-8 text-center text-slate-400 text-xs">Belum ada data toko terdaftar pada Master Toko.</div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th class="px-4 py-3">Kode Unik &amp; Nama Toko</th>
                <th class="px-4 py-3">Cabang</th>
                <th class="px-4 py-3">Pemilik &amp; Kontak (PDP)</th>
                <th class="px-4 py-3">Keterkaitan Media</th>
                <th class="px-4 py-3">Status Toko &amp; Eligible</th>
                <th class="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr v-for="st in stores" :key="st.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                <td class="px-4 py-3">
                  <div class="font-semibold text-neutral-900 dark:text-white">{{ st.store_name }}</div>
                  <div class="text-[11px] font-mono text-slate-500">{{ st.store_code }} &bull; {{ st.city || '-' }}</div>
                </td>
                <td class="px-4 py-3">{{ st.branch?.name || '-' }}</td>
                <td class="px-4 py-3">
                  <div>{{ st.owner_name || '-' }}</div>
                  <div class="text-[11px] text-slate-500 flex items-center gap-1">
                    <span>{{ st.owner_phone || '-' }}</span>
                    <span v-if="st.owner_phone?.includes('****')" class="inline-flex items-center px-1 py-0.5 rounded bg-blue-50 text-blue-600 text-[10px]"><ShieldCheck class="w-2.5 h-2.5 mr-0.5" />PDP</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span class="px-2 py-0.5 rounded bg-orange-50 text-orange-700 text-[10px] font-semibold mr-1">PNT: {{ st.pnt_items_count ?? 0 }}</span>
                  <span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">Shop Sign: {{ st.ooh_placements_count ?? 0 }}</span>
                </td>
                <td class="px-4 py-3">
                  <div class="capitalize font-semibold">{{ st.store_status }}</div>
                  <div class="text-[10px]" :class="st.is_pnt_eligible ? 'text-emerald-600' : 'text-slate-400'">{{ st.is_pnt_eligible ? 'Eligible PNT' : 'Tidak Eligible' }}</div>
                </td>
                <td class="px-4 py-3 text-right">
                  <div v-if="authStore.canNmccWrite" class="inline-flex items-center gap-1">
                    <button @click="openEditStore(st)" class="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg"><Edit class="w-4 h-4" /></button>
                    <button v-if="authStore.canNmccApprove" @click="deleteStore(st.id)" class="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 class="w-4 h-4" /></button>
                  </div>
                  <span v-else class="text-[11px] text-slate-400">Read-Only</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 3: CAMPAIGNS -->
    <div v-else-if="activeTab === 'campaigns'" class="space-y-4">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
        <div v-if="campaigns.length === 0" class="p-8 text-center text-slate-400 text-xs">Belum ada campaign yang terdaftar.</div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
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
                <td class="px-4 py-3"><div class="font-semibold">{{ item.name }}</div><div class="text-[11px] font-mono text-neutral-500">{{ item.code }}</div></td>
                <td class="px-4 py-3 max-w-xs truncate">{{ item.objective || '-' }}</td>
                <td class="px-4 py-3">{{ item.start_date }} s/d {{ item.end_date || 'Berlanjut' }}</td>
                <td class="px-4 py-3 font-semibold text-[#C8102E]">{{ formatRupiah(item.budget) }}</td>
                <td class="px-4 py-3"><span class="px-2 py-0.5 text-[11px] rounded-full bg-emerald-100 text-emerald-700">{{ item.status }}</span></td>
                <td class="px-4 py-3 text-right">
                  <div v-if="authStore.canNmccWrite" class="inline-flex items-center gap-1">
                    <button @click="openEditCampaign(item)" class="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg"><Edit class="w-4 h-4" /></button>
                    <button v-if="authStore.canNmccApprove" @click="deleteCampaign(item.id)" class="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 class="w-4 h-4" /></button>
                  </div>
                  <span v-else class="text-[11px] text-slate-400">Read-Only</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 4: CABANG & WILAYAH -->
    <div v-else-if="activeTab === 'branches'" class="space-y-3">
      <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between">
        <span>Data cabang tersinkronisasi dari master cabang Kencana (cabang tidak memiliki akun login/input sesuai BRD v1.3).</span>
        <router-link to="/nmcc/mapping" class="font-semibold text-[#C8102E] hover:underline">Kelola Kode Wilayah Kemendagri di National Mapping &rarr;</router-link>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
        <div class="overflow-x-auto max-h-[540px]">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800 sticky top-0">
              <tr>
                <th class="px-4 py-2.5">Kode</th>
                <th class="px-4 py-2.5">Nama Cabang</th>
                <th class="px-4 py-2.5">Provinsi &amp; Kota</th>
                <th class="px-4 py-2.5">Region</th>
                <th class="px-4 py-2.5">Koordinat (Lat, Lng)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr v-for="b in branches" :key="b.id">
                <td class="px-4 py-2.5 font-mono font-semibold">{{ b.code }}</td>
                <td class="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{{ b.name }}</td>
                <td class="px-4 py-2.5">{{ b.city || '-' }}, {{ b.province || '-' }}</td>
                <td class="px-4 py-2.5">{{ b.region || '-' }}</td>
                <td class="px-4 py-2.5 font-mono text-[11px]">{{ b.latitude && b.longitude ? `${b.latitude}, ${b.longitude}` : 'Belum lengkap' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 5: OPTIONS, MEDIA TYPES & KAMUS STATUS -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h3 class="text-sm font-bold">Master Jenis Media (P0 vs P1)</h3>
        <div class="space-y-2">
          <div v-for="mt in masterOptions.media_types || []" :key="mt.code" class="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div><span class="font-semibold">{{ mt.label }}</span> <span class="text-[11px] font-mono text-slate-400">({{ mt.code }})</span></div>
            <span class="px-2 py-0.5 text-[10px] font-bold rounded" :class="mt.phase === 'P0' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'">{{ mt.phase }}</span>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h3 class="text-sm font-bold">Kamus Status &amp; Tahapan Workflow (BRD Bagian 3 &amp; 4.7)</h3>
        <div v-for="(statuses, modKey) in masterOptions.status_dictionary || {}" :key="modKey" class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <div class="font-bold uppercase text-[11px] mb-1">{{ modKey }}</div>
          <div class="flex flex-wrap gap-1">
            <span v-for="s in statuses" :key="s" class="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">{{ s }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Form Vendor -->
    <div v-if="showVendorModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3"><h2 class="text-sm font-semibold uppercase">{{ isEditingVendor ? 'Edit Vendor' : 'Tambah Vendor Baru' }}</h2><button @click="showVendorModal = false"><X class="w-4 h-4" /></button></div>
        <form @submit.prevent="saveVendor" class="space-y-3 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div><label class="block font-semibold mb-1">Nama Vendor *</label><input v-model="vendorForm.name" required type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">Kategori *</label><select v-model="vendorForm.category" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"><option value="ooh">OOH</option><option value="shop_sign">Toko Shop Sign</option><option value="tv">TV</option><option value="radio">Radio</option><option value="portal">Portal</option><option value="pnt">PNT</option><option value="agency">Agency</option></select></div>
            <div><label class="block font-semibold mb-1">PIC</label><input v-model="vendorForm.pic_name" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">Telepon PIC</label><input v-model="vendorForm.pic_phone" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">Email</label><input v-model="vendorForm.pic_email" type="email" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">Kota</label><input v-model="vendorForm.city" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div class="col-span-2"><label class="block font-semibold mb-1">Alamat</label><input v-model="vendorForm.address" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
          </div>
          <label class="inline-flex items-center gap-2"><input v-model="vendorForm.is_active" type="checkbox" class="rounded text-[#C8102E]" /><span>Vendor Aktif</span></label>
          <div class="flex justify-end gap-2 pt-3 border-t"><button type="button" @click="showVendorModal = false" class="px-3.5 py-1.5 rounded-lg border">Batal</button><button type="submit" :disabled="savingVendor" class="px-4 py-1.5 rounded-lg bg-[#C8102E] text-white font-medium">{{ savingVendor ? 'Menyimpan...' : 'Simpan Vendor' }}</button></div>
        </form>
      </div>
    </div>

    <!-- Modal Form Store (Single ID) -->
    <div v-if="showStoreModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3"><h2 class="text-sm font-semibold uppercase">{{ isEditingStore ? 'Edit Master Toko' : 'Tambah Toko Baru (Single ID)' }}</h2><button @click="showStoreModal = false"><X class="w-4 h-4" /></button></div>
        <form @submit.prevent="saveStore" class="space-y-3 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label class="block font-semibold mb-1">Nama Toko *</label><input v-model="storeForm.store_name" required type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">Cabang Terkait *</label><select v-model="storeForm.branch_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"><option v-for="b in branches" :key="b.id" :value="b.id">{{ b.code }} - {{ b.name }}</option></select></div>
            <div><label class="block font-semibold mb-1">Nama Pemilik Toko</label><input v-model="storeForm.owner_name" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">No. HP Pemilik (Diproteksi UU PDP)</label><input v-model="storeForm.owner_phone" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">Kota / Kabupaten</label><input v-model="storeForm.city" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">Status Operasional Toko</label><select v-model="storeForm.store_status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"><option value="aktif">Aktif</option><option value="tutup">Tutup</option><option value="beralih_merek">Beralih Merek</option></select></div>
            <div class="sm:col-span-2"><label class="block font-semibold mb-1">Alamat Lengkap</label><input v-model="storeForm.address" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
          </div>
          <div class="flex flex-wrap gap-4 pt-1">
            <label class="inline-flex items-center gap-2"><input v-model="storeForm.is_pnt_eligible" type="checkbox" class="rounded text-[#C8102E]" /><span>Eligible untuk PNT</span></label>
            <label v-if="!isEditingStore" class="inline-flex items-center gap-2"><input v-model="storeForm.register_as_shop_sign_vendor" type="checkbox" class="rounded text-blue-600" /><span>Daftarkan otomatis sebagai Vendor Shop Sign</span></label>
          </div>
          <div class="flex justify-end gap-2 pt-3 border-t"><button type="button" @click="showStoreModal = false" class="px-3.5 py-1.5 rounded-lg border">Batal</button><button type="submit" :disabled="savingStore" class="px-4 py-1.5 rounded-lg bg-[#C8102E] text-white font-medium">{{ savingStore ? 'Menyimpan...' : 'Simpan Toko' }}</button></div>
        </form>
      </div>
    </div>

    <!-- Modal Form Campaign -->
    <div v-if="showCampaignModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3"><h2 class="text-sm font-semibold uppercase">{{ isEditingCampaign ? 'Edit Campaign' : 'Tambah Campaign Baru' }}</h2><button @click="showCampaignModal = false"><X class="w-4 h-4" /></button></div>
        <form @submit.prevent="saveCampaign" class="space-y-3 text-xs">
          <div><label class="block font-semibold mb-1">Nama Campaign *</label><input v-model="campaignForm.name" required type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
          <div><label class="block font-semibold mb-1">Kode Campaign *</label><input v-model="campaignForm.code" required type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono" /></div>
          <div><label class="block font-semibold mb-1">Tujuan</label><textarea v-model="campaignForm.objective" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea></div>
          <div class="grid grid-cols-2 gap-3">
            <div><label class="block font-semibold mb-1">Mulai *</label><input v-model="campaignForm.start_date" required type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label class="block font-semibold mb-1">Selesai</label><input v-model="campaignForm.end_date" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
          </div>
          <div><label class="block font-semibold mb-1">Pagu Anggaran (Rp)</label><input v-model.number="campaignForm.budget" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
          <div class="flex justify-end gap-2 pt-3 border-t"><button type="button" @click="showCampaignModal = false" class="px-3.5 py-1.5 rounded-lg border">Batal</button><button type="submit" :disabled="savingCampaign" class="px-4 py-1.5 rounded-lg bg-[#C8102E] text-white font-medium">{{ savingCampaign ? 'Menyimpan...' : 'Simpan Campaign' }}</button></div>
        </form>
      </div>
    </div>
  </div>
</template>
