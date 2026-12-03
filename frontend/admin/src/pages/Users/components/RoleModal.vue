<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import { 
  X, 
  ShieldCheck, 
  Tag, 
  FileText, 
  CheckSquare, 
  Square, 
  Loader2, 
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Layers
} from 'lucide-vue-next'
import userService, { type RoleItem, type RolePermission } from '../../../services/user.service'

const props = defineProps<{
  isOpen: boolean
  roleToEdit: RoleItem | null
  availablePermissions: RolePermission[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const isEdit = computed(() => !!props.roleToEdit)
const isSubmitting = ref(false)
const isLoadingPermissions = ref(false)
const errorMessage = ref<string | null>(null)

// Fallback permissions in case network is pending or API was slow
const fallbackPermissions: RolePermission[] = [
  { id: 1, name: 'dashboard.view', group: 'dashboard', description: 'Melihat halaman dashboard utama' },
  { id: 42, name: 'estimations.view', group: 'estimations', description: 'Melihat daftar leads kalkulasi estimasi & penawaran' },
  { id: 43, name: 'estimations.manage', group: 'estimations', description: 'Mengelola status dan rincian data leads estimasi' },
  { id: 44, name: 'estimations.delete', group: 'estimations', description: 'Menghapus data riwayat estimasi' },
  { id: 6, name: 'products.view', group: 'products', description: 'Melihat katalog produk SNI' },
  { id: 7, name: 'products.create', group: 'products', description: 'Menambahkan produk baru' },
  { id: 8, name: 'products.update', group: 'products', description: 'Mengubah data produk' },
  { id: 9, name: 'products.delete', group: 'products', description: 'Menghapus produk' },
  { id: 10, name: 'articles.view', group: 'articles', description: 'Melihat artikel edukasi' },
  { id: 11, name: 'articles.create', group: 'articles', description: 'Membuat artikel edukasi baru' },
  { id: 12, name: 'articles.update', group: 'articles', description: 'Mengedit artikel edukasi' },
  { id: 13, name: 'articles.delete', group: 'articles', description: 'Menghapus artikel edukasi' },
  { id: 14, name: 'careers.view', group: 'careers', description: 'Melihat lowongan karir & rekrutmen' },
  { id: 15, name: 'careers.create', group: 'careers', description: 'Membuat lowongan karir baru' },
  { id: 16, name: 'careers.update', group: 'careers', description: 'Mengedit lowongan karir' },
  { id: 17, name: 'careers.delete', group: 'careers', description: 'Menghapus lowongan karir' },
  { id: 18, name: 'branches.view', group: 'branches', description: 'Melihat daftar jaringan cabang' },
  { id: 19, name: 'branches.create', group: 'branches', description: 'Menambahkan cabang baru' },
  { id: 20, name: 'branches.update', group: 'branches', description: 'Mengedit data cabang' },
  { id: 21, name: 'branches.delete', group: 'branches', description: 'Menghapus data cabang' },
  { id: 38, name: 'subscribers.view', group: 'subscribers', description: 'Melihat daftar pelanggan newsletter' },
  { id: 39, name: 'subscribers.export', group: 'subscribers', description: 'Mengekspor daftar pelanggan newsletter ke CSV' },
  { id: 40, name: 'subscribers.update', group: 'subscribers', description: 'Mengubah status langganan newsletter' },
  { id: 41, name: 'subscribers.delete', group: 'subscribers', description: 'Menghapus data pelanggan newsletter' },
  { id: 30, name: 'media.view', group: 'media', description: 'Melihat pustaka media' },
  { id: 31, name: 'media.create', group: 'media', description: 'Mengunggah file media baru' },
  { id: 32, name: 'media.update', group: 'media', description: 'Mengedit informasi media' },
  { id: 33, name: 'media.delete', group: 'media', description: 'Menghapus file media' },
  { id: 37, name: 'seo.analyze', group: 'seo', description: 'Menggunakan Kencana SEO Analyzer' },
  { id: 45, name: 'users.view', group: 'users', description: 'Melihat daftar pengguna dan hak akses peran' },
  { id: 46, name: 'users.manage', group: 'users', description: 'Membuat, mengedit, dan menghapus pengguna serta peran' },
  { id: 34, name: 'settings.view', group: 'settings', description: 'Melihat pengaturan sistem website' },
  { id: 35, name: 'settings.update', group: 'settings', description: 'Mengubah pengaturan website' },
  { id: 2, name: 'homepage.view', group: 'homepage', description: 'Melihat manajemen homepage website' },
  { id: 3, name: 'homepage.manage', group: 'homepage', description: 'Mengelola slider banner & homepage' },
  { id: 4, name: 'about.view', group: 'about', description: 'Melihat profil perusahaan' },
  { id: 5, name: 'about.manage', group: 'about', description: 'Mengelola profil visi misi & sertifikasi' },
  { id: 26, name: 'catalog.view', group: 'catalog', description: 'Melihat e-katalog brosur PDF' },
  { id: 27, name: 'catalog.create', group: 'catalog', description: 'Mengunggah e-katalog brosur baru' },
  { id: 28, name: 'catalog.update', group: 'catalog', description: 'Mengubah file brosur katalog' },
  { id: 29, name: 'catalog.delete', group: 'catalog', description: 'Menghapus e-katalog brosur' },
  { id: 22, name: 'faq.view', group: 'faq', description: 'Melihat tanya jawab (FAQ)' },
  { id: 23, name: 'faq.create', group: 'faq', description: 'Menambahkan tanya jawab baru' },
  { id: 24, name: 'faq.update', group: 'faq', description: 'Mengedit data FAQ' },
  { id: 25, name: 'faq.delete', group: 'faq', description: 'Menghapus data FAQ' },

  // Sosial Media
  { id: 54, name: 'socmed.view', group: 'socmed', description: 'Melihat daftar rencana konten dan request produksi' },
  { id: 55, name: 'socmed.manage', group: 'socmed', description: 'Membuat, mengedit content plan, menandai posting, dan master data' },
  { id: 56, name: 'socmed.production', group: 'socmed', description: 'Mengerjakan request, mengubah status produksi, revisi, dan upload hasil' },
  { id: 57, name: 'socmed.analytics', group: 'socmed', description: 'Melihat insight performa konten 7 hari dan analitik akun' },
  { id: 58, name: 'socmed.endorsement', group: 'socmed', description: 'Mengelola modul Paid/Endorsement KOL, screening, SOW/MOU, dan pembayaran' },
  { id: 59, name: 'socmed.calendar', group: 'socmed', description: 'Mengelola kalender konten, bank ide, dan catatan bulanan' },

  // Budget Marketing
  { id: 60, name: 'budget.view', group: 'budget', description: 'Melihat dashboard monitoring dan laporan budget marketing' },
  { id: 61, name: 'budget.master', group: 'budget', description: 'Mengelola master divisi, sub divisi, program, dan rumus pajak' },
  { id: 62, name: 'budget.plan', group: 'budget', description: 'Mengelola dan mendistribusikan budget tahunan per program' },
  { id: 63, name: 'budget.request', group: 'budget', description: 'Membuat pengajuan kegiatan marketing' },
  { id: 64, name: 'budget.approve', group: 'budget', description: 'Menyetujui atau menolak pengajuan kegiatan marketing' },
  { id: 65, name: 'budget.invoice', group: 'budget', description: 'Menginput invoice vendor dan mengunggah dokumen tagihan' },
  { id: 66, name: 'budget.payment', group: 'budget', description: 'Mencatat pembayaran termin/lunas dan bukti potong pajak' },
  { id: 67, name: 'budget.export', group: 'budget', description: 'Mengekspor laporan rekapitulasi budget ke Excel' },

  // Events Marketing
  { id: 47, name: 'events.view', group: 'events', description: 'Melihat data dan dashboard evaluasi event' },
  { id: 48, name: 'events.create', group: 'events', description: 'Mengajukan proposal event baru' },
  { id: 49, name: 'events.report', group: 'events', description: 'Mengisi laporan realisasi pasca-event' },
  { id: 50, name: 'events.sales_update', group: 'events', description: 'Mengisi pembaruan omzet H+90' },
  { id: 51, name: 'events.verify', group: 'events', description: 'Memverifikasi kelayakan data event (Marketing)' },
  { id: 52, name: 'events.decision', group: 'events', description: 'Mengambil dan mencatat keputusan akhir Direksi' },
  { id: 53, name: 'events.manage', group: 'events', description: 'Mengelola seluruh siklus event, export & QR survei' },
  // NMCC BRD v1.3
  { id: 54, name: 'nmcc.dashboard.view', group: 'nmcc', description: 'Melihat Executive Dashboard & Area Mapping NMCC' },
  { id: 55, name: 'nmcc.media.manage', group: 'nmcc', description: 'Input & kelola OOH, PNT, TV, Radio, Portal Online (Marketing)' },
  { id: 56, name: 'nmcc.sales.import', group: 'nmcc', description: 'Import Excel Sales Result bulanan per cabang (Marketing)' },
  { id: 57, name: 'nmcc.document.verify', group: 'nmcc', description: 'Verifikasi bukti wajib dokumen & QC (Supervisor/Manager)' },
  { id: 58, name: 'nmcc.budget.approve', group: 'nmcc', description: 'Approval internal, terminasi kontrak, & penguncian periode (Manager)' },
  // Marketing & Analytics Hub
  { id: 59, name: 'marketing_analytics.view', group: 'marketing_analytics', description: 'Melihat Marketing & Analytics Hub (Cookie Consent, GA4, GSC, Meta Pixel)' },
]

const permissionsList = ref<RolePermission[]>([])

// Form fields
const name = ref('')
const label = ref('')
const description = ref('')
const selectedPermissionIds = ref<number[]>([])

// Is core protected role
const isCoreRole = computed(() => {
  if (!props.roleToEdit) return false
  return ['super_admin', 'admin', 'member'].includes(props.roleToEdit.name)
})

// Human readable group labels & icons
const groupMetadata: Record<string, { label: string; icon: string; desc: string }> = {
  dashboard: { label: 'Dashboard Utama', icon: '📊', desc: 'Ringkasan performa dan metrik website' },
  nmcc: { label: 'NMCC (National Media Control Center)', icon: '📡', desc: 'Kontrol media nasional, Sales Result, Document Management, Master Toko & Approval BRD v1.3' },
  marketing_analytics: { label: 'Marketing & Analytics', icon: '📊', desc: 'Akses Marketing & Analytics Hub (Cookie Consent, GA4, Google Search Console, Meta Pixel)' },
  socmed: { label: 'Sosial Media & KOL', icon: '📱', desc: 'Perencanaan konten, pelacakan insight 7 hari, analitik akun, dan endorsement KOL' },
  budget: { label: 'Budget Marketing', icon: '💰', desc: 'Monitoring alokasi budget, pengajuan kegiatan, invoice vendor, dan pembayaran' },
  events: { label: 'Event Marketing', icon: '🎪', desc: 'Manajemen siklus proposal event, realisasi, verifikasi omzet, dan evaluasi' },
  estimations: { label: 'Estimasi & Leads (Kalkulator)', icon: '📐', desc: 'Daftar penawaran, data leads kalkulator, dan follow up pembeli' },
  products: { label: 'Katalog Produk SNI', icon: '📦', desc: 'Daftar produk baja ringan, genteng metal, hollow, dan kategori' },
  articles: { label: 'Artikel Edukasi', icon: '✍️', desc: 'Artikel blog edukasi, berita, kategori, dan tag' },
  careers: { label: 'Karir & Rekrutmen', icon: '💼', desc: 'Lowongan pekerjaan dan data pelamar masuk' },
  branches: { label: 'Jaringan Cabang', icon: '📍', desc: 'Lokasi cabang pabrik dan distributor Kencana' },
  subscribers: { label: 'Pelanggan Newsletter', icon: '📬', desc: 'Data email pelanggan newsletter dan ekspor CSV' },
  media: { label: 'Pustaka Media', icon: '🖼️', desc: 'Upload dan kelola foto, banner, dan file media' },
  seo: { label: 'Kencana SEO Analyzer', icon: '🔍', desc: 'Audit dan analisis SEO kata kunci' },
  users: { label: 'Pengguna & Role', icon: '👥', desc: 'Manajemen akun staf, member, dan hak akses peran' },
  settings: { label: 'Pengaturan Sistem', icon: '⚙️', desc: 'Konfigurasi profil kontak, alamat, dan meta website' },
  homepage: { label: 'Homepage Website', icon: '🏠', desc: 'Slider banner promo dan section beranda' },
  about: { label: 'Profil Perusahaan', icon: '🏢', desc: 'Visi misi, sejarah, sertifikasi ISO Kencana' },
  catalog: { label: 'E-Katalog Brosur', icon: '📑', desc: 'File PDF e-katalog brosur produk' },
  faq: { label: 'Tanya Jawab (FAQ)', icon: '❓', desc: 'Pertanyaan yang sering diajukan pelanggan' },
}

// Logical display order for groups in modal
const groupDisplayOrder = [
  'dashboard',
  'nmcc',
  'socmed',
  'budget',
  'events',
  'estimations',
  'products',
  'articles',
  'careers',
  'branches',
  'subscribers',
  'media',
  'seo',
  'users',
  'settings',
  'homepage',
  'about',
  'catalog',
  'faq',
]

// Group permissions in logical order
const groupedPermissions = computed(() => {
  const source = permissionsList.value.length > 0 ? permissionsList.value : fallbackPermissions
  const rawGroups: Record<string, RolePermission[]> = {}
  source.forEach((p) => {
    const g = p.group || 'general'
    if (!rawGroups[g]) rawGroups[g] = []
    rawGroups[g].push(p)
  })

  // Sort groups according to defined order
  const orderedGroups: Record<string, RolePermission[]> = {}
  groupDisplayOrder.forEach((key) => {
    if (rawGroups[key]) {
      orderedGroups[key] = rawGroups[key]
    }
  })

  // Append any groups not explicitly listed in groupDisplayOrder
  Object.keys(rawGroups).forEach((key) => {
    if (!orderedGroups[key]) {
      orderedGroups[key] = rawGroups[key]
    }
  })

  return orderedGroups
})

async function loadPermissions() {
  if (props.availablePermissions && props.availablePermissions.length > 0) {
    permissionsList.value = props.availablePermissions
    return
  }

  isLoadingPermissions.value = true
  try {
    const data = await userService.getPermissions()
    if (data && data.length > 0) {
      permissionsList.value = data
    } else {
      permissionsList.value = fallbackPermissions
    }
  } catch (e) {
    console.warn('Using fallback permissions:', e)
    permissionsList.value = fallbackPermissions
  } finally {
    isLoadingPermissions.value = false
  }
}

watch(() => props.isOpen, async (val) => {
  if (val) {
    errorMessage.value = null
    await loadPermissions()

    if (props.roleToEdit) {
      name.value = props.roleToEdit.name
      label.value = props.roleToEdit.label
      description.value = props.roleToEdit.description || ''
      selectedPermissionIds.value = props.roleToEdit.permissions?.map(p => p.id) || []
    } else {
      name.value = ''
      label.value = ''
      description.value = ''
      // Default: dashboard.view
      const source = permissionsList.value.length > 0 ? permissionsList.value : fallbackPermissions
      const defaultDash = source.find(p => p.name === 'dashboard.view')
      selectedPermissionIds.value = defaultDash ? [defaultDash.id] : [1]
    }
  }
})

// Auto-fill role code from label
function onLabelInput() {
  if (!isEdit.value) {
    name.value = label.value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
  }
}

function isGroupAllSelected(groupPerms: RolePermission[]): boolean {
  if (!groupPerms.length) return false
  return groupPerms.every(p => selectedPermissionIds.value.includes(p.id))
}

function isGroupPartiallySelected(groupPerms: RolePermission[]): boolean {
  if (!groupPerms.length) return false
  const selectedCount = groupPerms.filter(p => selectedPermissionIds.value.includes(p.id)).length
  return selectedCount > 0 && selectedCount < groupPerms.length
}

function toggleGroup(groupPerms: RolePermission[]) {
  const allSelected = isGroupAllSelected(groupPerms)
  const groupIds = groupPerms.map(p => p.id)

  if (allSelected) {
    selectedPermissionIds.value = selectedPermissionIds.value.filter(id => !groupIds.includes(id))
  } else {
    const toAdd = groupIds.filter(id => !selectedPermissionIds.value.includes(id))
    selectedPermissionIds.value = [...selectedPermissionIds.value, ...toAdd]
  }
}

function selectAllPermissions() {
  const source = permissionsList.value.length > 0 ? permissionsList.value : fallbackPermissions
  selectedPermissionIds.value = source.map(p => p.id)
}

function deselectAllPermissions() {
  selectedPermissionIds.value = []
}

async function handleSubmit() {
  errorMessage.value = null

  if (!label.value.trim()) {
    errorMessage.value = 'Nama label peran wajib diisi.'
    return
  }

  const cleanName = name.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '')
  if (!cleanName) {
    errorMessage.value = 'Kode peran (identifier) wajib diisi (hanya huruf kecil, angka, dan underscore).'
    return
  }

  isSubmitting.value = true

  const source = permissionsList.value.length > 0 ? permissionsList.value : fallbackPermissions
  const selectedNames = source
    .filter(p => selectedPermissionIds.value.includes(p.id))
    .map(p => p.name)

  try {
    if (isEdit.value && props.roleToEdit) {
      await userService.updateRole(props.roleToEdit.id, {
        name: isCoreRole.value ? undefined : cleanName,
        label: label.value.trim(),
        description: description.value.trim() || undefined,
        permission_ids: selectedPermissionIds.value,
        permissions: selectedNames
      })
    } else {
      await userService.createRole({
        name: cleanName,
        label: label.value.trim(),
        description: description.value.trim() || undefined,
        permission_ids: selectedPermissionIds.value,
        permissions: selectedNames
      })
    }

    emit('saved')
    emit('close')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Terjadi kendala saat menyimpan peran hak akses.'
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  loadPermissions()
})
</script>

<template>
  <div 
    v-if="isOpen" 
    class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    @click.self="emit('close')"
  >
    <div 
      class="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in flex flex-col max-h-[92vh]"
      role="dialog"
      aria-modal="true"
    >
      <!-- Modal Header -->
      <div class="px-6 py-4 bg-slate-50/90 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div>
          <div class="flex items-center gap-2">
            <h3 class="text-base sm:text-lg font-semibold text-slate-800 dark:text-white">
              {{ isEdit ? 'Edit Peran & Hak Akses Halaman' : 'Tambah Peran (Role) Baru' }}
            </h3>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/50 text-[#C8102E] dark:text-red-400 border border-red-100 dark:border-red-900/50">
              RBAC
            </span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Pilih halaman dan fitur apa saja yang dapat dibuka oleh staf dengan peran ini.
          </p>
        </div>
        <button 
          @click="emit('close')"
          class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Modal Body (Scrollable) -->
      <form @submit.prevent="handleSubmit" class="p-6 space-y-5 overflow-y-auto flex-1">
        
        <!-- Error Alert -->
        <div 
          v-if="errorMessage" 
          class="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-shake dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300"
        >
          <AlertCircle class="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
          <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
        </div>

        <!-- Role Label & Code Name -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Label Peran -->
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider" for="role-label">
              Nama Label Peran <span class="text-red-500">*</span>
            </label>
            <div class="relative rounded-lg shadow-xs">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <ShieldCheck class="w-4 h-4" />
              </div>
              <input 
                v-model="label"
                id="role-label"
                type="text" 
                required
                @input="onLabelInput"
                placeholder="Contoh: Telemarketing"
                class="block w-full h-11 pl-10 pr-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
              />
            </div>
          </div>

          <!-- Kode Identifier (Name) -->
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider" for="role-name">
              Kode Peran (System ID) <span class="text-red-500">*</span>
            </label>
            <div class="relative rounded-lg shadow-xs">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Tag class="w-4 h-4" />
              </div>
              <input 
                v-model="name"
                id="role-name"
                type="text" 
                :disabled="isCoreRole"
                required
                placeholder="telemarketing"
                class="block w-full h-11 pl-10 pr-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
              />
            </div>
            <p class="text-[10.5px] text-slate-400">
              Gunakan huruf kecil dan garis bawah (contoh: <code>telemarketing</code>).
            </p>
          </div>
        </div>

        <!-- Deskripsi Peran -->
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider" for="role-desc">
            Deskripsi Tugas &amp; Tanggung Jawab
          </label>
          <div class="relative rounded-lg shadow-xs">
            <div class="absolute inset-y-0 left-0 pl-3.5 pt-3 pointer-events-none text-slate-400">
              <FileText class="w-4 h-4" />
            </div>
            <textarea 
              v-model="description"
              id="role-desc"
              rows="2"
              placeholder="Contoh: Mengelola leads masuk dari kalkulator atap dan menindaklanjuti calon pembeli."
              class="block w-full pl-10 pr-3 py-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all resize-none"
            ></textarea>
          </div>
        </div>

        <!-- Permissions Configuration Matrix -->
        <div class="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Pilih Halaman &amp; Hak Akses Yang Diizinkan
                </span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 dark:bg-red-950/50 text-[#C8102E] dark:text-red-400 border border-red-100 dark:border-red-900/50">
                  {{ selectedPermissionIds.length }} izin dipilih
                </span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Centang halaman mana saja yang boleh dibuka oleh peran ini di menu navigasi.
              </p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button 
                type="button" 
                @click="selectAllPermissions"
                class="px-2.5 py-1 text-xs font-semibold text-[#C8102E] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
              >
                Pilih Semua
              </button>
              <span class="text-slate-300 dark:text-slate-700">|</span>
              <button 
                type="button" 
                @click="deselectAllPermissions"
                class="px-2.5 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Batal Semua
              </button>
            </div>
          </div>

          <!-- Loading state -->
          <div v-if="isLoadingPermissions" class="py-8 text-center text-slate-400">
            <Loader2 class="w-6 h-6 animate-spin text-[#C8102E] mx-auto mb-2" />
            <span class="text-xs">Memuat daftar modul dan halaman...</span>
          </div>

          <!-- Grouped Modules Cards (Grid of Pages) -->
          <div v-else class="space-y-3">
            <div 
              v-for="(perms, groupKey) in groupedPermissions" 
              :key="groupKey"
              class="rounded-lg border transition-all overflow-hidden"
              :class="isGroupAllSelected(perms) 
                ? 'border-[#C8102E]/50 bg-red-50/15 dark:bg-red-950/15' 
                : (isGroupPartiallySelected(perms) ? 'border-amber-300 dark:border-amber-700/60 bg-amber-50/10 dark:bg-amber-950/15' : 'border-slate-200/90 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-850/40')"
            >
              <!-- Group Header / Main Module Toggle -->
              <div class="flex items-center justify-between p-3.5 bg-white/80 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700">
                <div class="flex items-center gap-2.5">
                  <span class="text-xl leading-none">{{ groupMetadata[groupKey]?.icon || '📁' }}</span>
                  <div>
                    <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 block">
                      {{ groupMetadata[groupKey]?.label || groupKey.toUpperCase() }}
                    </span>
                    <span class="text-[11px] text-slate-400 block">
                      {{ groupMetadata[groupKey]?.desc || 'Akses modul ' + groupKey }}
                    </span>
                  </div>
                </div>

                <button 
                  type="button"
                  @click="toggleGroup(perms)"
                  class="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  :class="isGroupAllSelected(perms)
                    ? 'bg-red-50 dark:bg-red-950/50 text-[#C8102E] dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/70'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'"
                >
                  <CheckSquare v-if="isGroupAllSelected(perms)" class="w-4 h-4 text-[#C8102E] dark:text-red-400" />
                  <Square v-else class="w-4 h-4 text-slate-400" />
                  <span>{{ isGroupAllSelected(perms) ? 'Akses Aktif' : 'Beri Akses' }}</span>
                </button>
              </div>

              <!-- Permission checkboxes inside this group -->
              <div class="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50/30 dark:bg-slate-900/40">
                <label 
                  v-for="p in perms" 
                  :key="p.id"
                  class="flex items-start gap-2.5 p-2 rounded-lg bg-white dark:bg-slate-800 border cursor-pointer select-none transition-all shadow-2xs"
                  :class="selectedPermissionIds.includes(p.id) 
                    ? 'border-[#C8102E]/40 bg-red-50/20 dark:bg-red-950/25 ring-1 ring-[#C8102E]/20' 
                    : 'border-slate-200/70 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-750'"
                >
                  <input 
                    type="checkbox" 
                    :value="p.id" 
                    v-model="selectedPermissionIds"
                    class="mt-0.5 rounded text-[#C8102E] focus:ring-[#C8102E] border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                  />
                  <div class="min-w-0 flex-1">
                    <span class="text-xs font-semibold text-slate-800 dark:text-slate-100 block">
                      {{ p.description || p.name }}
                    </span>
                    <span class="text-[10px] text-slate-400 font-mono block">
                      {{ p.name }}
                    </span>
                  </div>
                </label>
              </div>

            </div>
          </div>

        </div>

      </form>

      <!-- Modal Footer Actions (Fixed at bottom) -->
      <div class="p-4 px-6 bg-slate-50/90 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <div class="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
          <span class="font-semibold text-slate-800 dark:text-white">{{ selectedPermissionIds.length }}</span> izin halaman dipilih untuk peran ini.
        </div>

        <div class="flex items-center gap-3 ml-auto">
          <button 
            type="button"
            @click="emit('close')"
            class="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>

          <button 
            type="button"
            @click="handleSubmit"
            :disabled="isSubmitting"
            class="px-5 py-2.5 rounded-lg bg-[#C8102E] hover:bg-[#C90510] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="isSubmitting" class="w-4 h-4 animate-spin" />
            <span>{{ isEdit ? 'Simpan Perubahan Peran' : 'Buat Peran Baru' }}</span>
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}
.animate-scale-in {
  animation: scaleIn 0.15s ease-out;
}
</style>
