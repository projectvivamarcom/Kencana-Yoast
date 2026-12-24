<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed, nextTick, watch } from 'vue'
import {
  FileText,
  Plus,
  Search,
  Filter,
  Copy,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  Trash2,
  Edit,
  X,
  Upload,
  Layers,
  Sparkles,
  Link as LinkIcon,
  Send,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Users,
  UserPlus,
  Phone,
  Mail,
  RotateCcw
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { filterPillarsByAccount, formatPillarLabel } from '../../utils/socmedPillars'
import { useAuthStore } from '../../stores/authStore'
import PageHeader from '../../components/common/PageHeader.vue'

const authStore = useAuthStore()

// State Data
const loading = ref(true)
const requests = ref<any[]>([])
const pillars = ref<any[]>([])
const accounts = ref<any[]>([])
const productionTeam = ref<any[]>([])
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })

const planningKpiStats = computed(() => {
  const total = pagination.value.total || requests.value.length
  let scheduled = 0
  let draftOrProcess = 0
  let published = 0

  requests.value.forEach(r => {
    if (r.status === 'ready_to_post') scheduled++
    if (['request_baru', 'proses', 'revisi'].includes(r.status)) draftOrProcess++
    if (['sudah_diposting', 'tracking_selesai'].includes(r.status)) published++
  })

  return { total, scheduled, draftOrProcess, published }
})

const divisionList = [
  'HR & People',
  'Sales & Marketing',
  'Project & B2B',
  'R&D & Produk',
  'Operasional & Jaringan Cabang',
  'Pabrik / Produksi',
  'Corporate Secretary & Legal',
  'Umum'
]

// Filter State
const filters = reactive({
  content_type: 'all',
  source: 'all',
  division: 'all',
  account_id: 'all',
  platform: 'all',
  pillar_id: 'all',
  status: 'all',
  search: '',
  page: 1,
})

// Modal Form State (Dua Tahap — Create & Edit)
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const modalStep = ref(1) // 1: Tipe, Platform, Pillar; 2: Detail Brief Organik
const formSubmitting = ref(false)
const formError = ref<string | null>(null)

const formData = reactive({
  // Tahap 1
  content_type: 'organik',
  platform: 'instagram',
  account_id: '' as any,
  pillar_id: '' as any,

  // Tahap 2
  title: '',
  brief: '',
  objective: '',
  format: 'Reels',
  references: [''],
  deadline_at: '',
  planned_post_at: '',
  priority: 'normal',
  status: 'request_baru',
  caption: '',
  target_product: 'Baja Ringan SNI',
  assigned_to: '' as any,
  result_link: '',
  headline: '',
  subheadline: '',
  cover_ref_url: '',
})

// Filtered Accounts by Platform
const filteredAccountsByPlatform = computed(() => {
  if (!formData.platform) return accounts.value
  const plat = formData.platform.toLowerCase()
  const matched = accounts.value.filter(a => a.platform && a.platform.toLowerCase() === plat)
  return matched.length > 0 ? matched : accounts.value
})

const filteredPillarsForForm = computed(() =>
  filterPillarsByAccount(pillars.value, formData.account_id, formData.platform, accounts.value)
)

const filteredPillarsForFilter = computed(() =>
  filterPillarsByAccount(pillars.value, filters.account_id, filters.platform, accounts.value)
)

watch(filteredPillarsForForm, (list) => {
  if (formData.content_type !== 'organik') return
  const exists = list.some(p => Number(p.id) === Number(formData.pillar_id))
  if (!exists) {
    formData.pillar_id = list[0]?.id ?? ''
  }
})

watch(() => [filters.account_id, filters.platform], () => {
  if (filters.pillar_id !== 'all') {
    const exists = filteredPillarsForFilter.value.some(p => Number(p.id) === Number(filters.pillar_id))
    if (!exists) {
      filters.pillar_id = 'all'
    }
  }
})

const DEFAULT_FORMATS_BY_PLATFORM: Record<string, string[]> = {
  instagram: ['Reels', 'Motion', 'Feed Design', 'Feed Mix', 'Carousel', 'Stories', 'Collab Post'],
  tiktok: ['TikTok Video', 'Trending Sound', 'Tutorial Singkat', 'TikTok Carousel'],
  youtube: ['YouTube Video', 'Shorts', 'Webinar / Podcast', 'Vlog Pabrik'],
}

const formatsByPlatform = ref<Record<string, string[]>>({ ...DEFAULT_FORMATS_BY_PLATFORM })

// Format options per platform
const formatOptions = computed(() => {
  const plat = (formData.platform || '').toLowerCase()
  const base = formatsByPlatform.value[plat] || DEFAULT_FORMATS_BY_PLATFORM[plat] || ['Reels', 'Feed', 'Video']
  const list = [...base]
  if (formData.format && formData.format !== '__add_new__' && !list.includes(formData.format)) {
    list.push(formData.format)
  }
  return list
})

// Quick Add Format State
const showAddFormatInput = ref(false)
const newFormatName = ref('')
const savingNewFormat = ref(false)
const newFormatInputRef = ref<HTMLInputElement | null>(null)
const previousFormat = ref('Reels')

function openAddFormatInput() {
  previousFormat.value = formData.format && formData.format !== '__add_new__'
    ? formData.format
    : (formatOptions.value[0] || 'Reels')
  newFormatName.value = ''
  showAddFormatInput.value = true
  nextTick(() => {
    newFormatInputRef.value?.focus()
  })
}

function cancelAddFormat() {
  showAddFormatInput.value = false
  newFormatName.value = ''
  if (formData.format === '__add_new__') {
    formData.format = previousFormat.value || formatOptions.value[0] || 'Reels'
  }
}

function onFormatSelectChange() {
  if (formData.format === '__add_new__') {
    openAddFormatInput()
  } else {
    previousFormat.value = formData.format
  }
}

async function submitQuickFormat() {
  const name = newFormatName.value.trim()
  if (!name) {
    showToast('Nama format baru wajib diisi.', 'error')
    return
  }

  savingNewFormat.value = true
  try {
    const plat = (formData.platform || 'instagram').toLowerCase()
    const res = await socmedApi.storeFormat({ platform: plat, name })
    const updatedMap = res.data?.formats
    const addedName = res.data?.added || name

    if (updatedMap && typeof updatedMap === 'object') {
      formatsByPlatform.value = updatedMap
    } else {
      const current = formatsByPlatform.value[plat] || []
      if (!current.some(f => f.toLowerCase() === addedName.toLowerCase())) {
        formatsByPlatform.value = {
          ...formatsByPlatform.value,
          [plat]: [...current, addedName],
        }
      }
    }

    formData.format = addedName
    previousFormat.value = addedName
    showAddFormatInput.value = false
    newFormatName.value = ''
    showToast(res.message || `Format "${addedName}" berhasil ditambahkan.`)
  } catch (e: any) {
    showToast(e.response?.data?.message || 'Gagal menambahkan format baru.', 'error')
  } finally {
    savingNewFormat.value = false
  }
}

function selectPlatform(plat: string) {
  formData.platform = plat
  const platLower = plat.toLowerCase()
  const platAccounts = accounts.value.filter(a => a.platform && a.platform.toLowerCase() === platLower)
  if (platAccounts.length > 0) {
    const currentStillValid = platAccounts.some(a => Number(a.id) === Number(formData.account_id))
    if (!currentStillValid) {
      formData.account_id = platAccounts[0].id
    }
  } else {
    formData.account_id = ''
  }
  const available = formatsByPlatform.value[plat] || DEFAULT_FORMATS_BY_PLATFORM[plat] || ['Reels', 'Feed', 'Video']
  if (!available.includes(formData.format)) {
    formData.format = available[0] || 'Reels'
  }
  previousFormat.value = formData.format
}

// Modal Duplikasi State
const showDuplicateModal = ref(false)
const duplicateTarget = ref<any>(null)
const duplicateForm = reactive({
  target_platform: 'tiktok',
  new_format: 'TikTok Video',
})

// Modal Tandai Sudah Diposting State
const showPostModal = ref(false)
const postTarget = ref<any>(null)
const postForm = reactive({
  account_id: '' as any,
  post_url: '',
  external_post_id: '',
  posted_at: new Date().toISOString().substring(0, 16),
})

// Modal Konfirmasi Hapus
const showDeleteModal = ref(false)
const deleteTarget = ref<any>(null)
const deleting = ref(false)

// Quick Add Pillar Modal State
const showQuickPillarModal = ref(false)
const quickPillarLoading = ref(false)
const quickPillarForm = reactive({
  account_id: null as number | null,
  name: '',
  code: '',
  description: '',
  target_quota: 3,
  color: '#E30613',
})

function openQuickAddPillar() {
  quickPillarForm.account_id = formData.account_id ? Number(formData.account_id) : null
  quickPillarForm.name = ''
  quickPillarForm.code = ''
  quickPillarForm.description = ''
  quickPillarForm.target_quota = 3
  quickPillarForm.color = '#E30613'
  showQuickPillarModal.value = true
}

async function submitQuickPillar() {
  if (!quickPillarForm.name.trim() || !quickPillarForm.code.trim()) {
    showToast('Nama dan Kode Pillar wajib diisi.', 'error')
    return
  }
  quickPillarLoading.value = true
  try {
    const res = await socmedApi.storePillar({
      account_id: quickPillarForm.account_id ? Number(quickPillarForm.account_id) : null,
      name: quickPillarForm.name.trim(),
      code: quickPillarForm.code.trim().toUpperCase(),
      description: quickPillarForm.description.trim(),
      target_quota: Number(quickPillarForm.target_quota) || 3,
      color: quickPillarForm.color || '#E30613',
      is_active: true
    })
    const newPillar = res.data || res
    pillars.value.push(newPillar)
    formData.pillar_id = newPillar.id
    showQuickPillarModal.value = false
    showToast(`Content Pillar "${newPillar.name}" berhasil ditambahkan.`)
  } catch (e: any) {
    showToast(e.response?.data?.message || 'Gagal menambahkan pillar.', 'error')
  } finally {
    quickPillarLoading.value = false
  }
}

// Quick Add PIC & Manage Tim Produksi State
const showManagePicModal = ref(false)
const showQuickPicModal = ref(false)
const savingQuickPic = ref(false)
const quickPicForm = reactive({
  name: '',
  phone: '',
  username: '',
  email: '',
  password: 'password123',
})

function openQuickAddPic() {
  quickPicForm.name = ''
  quickPicForm.phone = ''
  quickPicForm.username = ''
  quickPicForm.email = ''
  quickPicForm.password = 'password123'
  showQuickPicModal.value = true
}

function openManagePicModal() {
  showManagePicModal.value = true
}

async function submitQuickPic() {
  if (!quickPicForm.name.trim()) {
    showToast('Nama anggota tim produksi wajib diisi.', 'error')
    return
  }
  savingQuickPic.value = true
  try {
    const res = await socmedApi.createProductionTeam({
      name: quickPicForm.name.trim(),
      phone: quickPicForm.phone?.trim() || undefined,
      username: quickPicForm.username?.trim() || undefined,
      email: quickPicForm.email?.trim() || undefined,
      password: quickPicForm.password || 'password123',
    })
    const newMember = res.data
    const teamRes = await socmedApi.getProductionTeam().catch(() => [])
    productionTeam.value = teamRes || []
    if (newMember && newMember.id) {
      formData.assigned_to = newMember.id
    }
    showToast(`Anggota '${quickPicForm.name}' berhasil ditambahkan ke Tim Produksi.`)
    showQuickPicModal.value = false
  } catch (err: any) {
    showToast(err.response?.data?.message || 'Gagal menambahkan anggota tim produksi.', 'error')
  } finally {
    savingQuickPic.value = false
  }
}

async function deletePicFromTeam(member: any) {
  if (!confirm(`Hapus '${member.name}' dari Tim Produksi? Semua tugas yang ditugaskan ke PIC ini akan dikosongkan.`)) return
  try {
    await socmedApi.deleteProductionTeam(member.id)
    const teamRes = await socmedApi.getProductionTeam().catch(() => [])
    productionTeam.value = teamRes || []
    if (formData.assigned_to === member.id) {
      formData.assigned_to = ''
    }
    showToast('Anggota PIC berhasil dihapus dari tim produksi.')
  } catch (err: any) {
    showToast(err.response?.data?.message || 'Gagal menghapus anggota tim produksi.', 'error')
  }
}

// Toast Notification
const toastMessage = ref<string | null>(null)
const toastType = ref<'success' | 'error'>('success')
let toastTimer: any = null

function showToast(msg: string, type: 'success' | 'error' = 'success') {
  toastMessage.value = msg
  toastType.value = type
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMessage.value = null
  }, 4000)
}

// Detail Drawer
const showDetailDrawer = ref(false)
const selectedDetail = ref<any>(null)

// Format date to local datetime-local format (YYYY-MM-DDTHH:mm)
function formatDateTimeLocal(dateStr: string) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  const year = d.getFullYear()
  const month = pad(d.getMonth() + 1)
  const day = pad(d.getDate())
  const hours = pad(d.getHours())
  const minutes = pad(d.getMinutes())
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

async function loadPillarsAndAccounts() {
  try {
    const [pRes, aRes, teamRes, fmtRes] = await Promise.all([
      socmedApi.getPillars(),
      socmedApi.getAccounts(),
      socmedApi.getProductionTeam().catch(() => []),
      socmedApi.getFormats().catch(() => null),
    ])
    pillars.value = pRes
    accounts.value = aRes
    productionTeam.value = teamRes || []
    if (fmtRes && typeof fmtRes === 'object') {
      formatsByPlatform.value = fmtRes
    }
    if (pillars.value.length > 0 && !formData.pillar_id) {
      formData.pillar_id = pillars.value[0].id
    }
    if (accounts.value.length > 0) {
      postForm.account_id = accounts.value[0].id
    }
  } catch (e) {
    console.error('Failed to load pillars/accounts:', e)
  }
}

async function loadRequests() {
  loading.value = true
  try {
    const res = await socmedApi.getRequests({
      content_type: filters.content_type,
      source: filters.source !== 'all' ? filters.source : undefined,
      division: filters.division !== 'all' ? filters.division : undefined,
      platform: filters.platform,
      account_id: filters.account_id !== 'all' ? filters.account_id : undefined,
      pillar_id: filters.pillar_id,
      status: filters.status,
      search: filters.search,
      page: filters.page,
    })
    requests.value = (res.data || []).filter((r: any) => r.division !== 'Event')
    pagination.value = {
      current_page: res.current_page,
      last_page: res.last_page,
      total: res.total,
    }
  } catch (e) {
    console.error('Failed to load requests:', e)
  } finally {
    loading.value = false
  }
}

let searchTimer: any = null
function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    filters.page = 1
    loadRequests()
  }, 350)
}

function onFilterChange() {
  filters.page = 1
  loadRequests()
}

function changePage(page: number) {
  if (page < 1 || page > pagination.value.last_page) return
  filters.page = page
  loadRequests()
}

// Buka Modal Create Baru
function openCreateModal() {
  isEditing.value = false
  editingId.value = null
  modalStep.value = 1
  formError.value = null
  formData.content_type = 'organik'
  formData.platform = 'instagram'
  formData.account_id = filteredAccountsByPlatform.value[0]?.id ?? ''
  formData.pillar_id = filteredPillarsForForm.value[0]?.id ?? ''
  formData.title = ''
  formData.brief = ''
  formData.objective = ''
  formData.format = 'Reels'
  previousFormat.value = 'Reels'
  showAddFormatInput.value = false
  newFormatName.value = ''
  formData.references = ['']
  formData.deadline_at = ''
  formData.planned_post_at = ''
  formData.priority = 'normal'
  formData.status = 'request_baru'
  formData.caption = ''
  formData.target_product = 'Baja Ringan SNI'
  formData.assigned_to = ''
  formData.headline = ''
  formData.subheadline = ''
  formData.cover_ref_url = ''
  formData.result_link = ''
  showModal.value = true
}

// Buka Modal Edit
function openEditModal(item: any) {
  isEditing.value = true
  editingId.value = item.id
  modalStep.value = 1
  formError.value = null

  formData.content_type = item.content_type || 'organik'
  formData.platform = item.platform || 'instagram'
  formData.account_id = item.account_id || item.account?.id || ''
  formData.pillar_id = item.pillar_id || item.pillar?.id || ''
  formData.title = item.title || ''
  formData.brief = item.brief || ''
  formData.objective = item.objective || ''
  formData.format = item.format || 'Reels'
  previousFormat.value = formData.format
  showAddFormatInput.value = false
  newFormatName.value = ''
  formData.target_product = item.target_product || ''
  formData.priority = item.priority || 'normal'
  formData.status = item.status || 'request_baru'
  formData.caption = item.caption || ''
  formData.assigned_to = item.assigned_to || item.assignee?.id || ''
  formData.result_link = item.result_link || ''
  formData.headline = item.headline || ''
  formData.subheadline = item.subheadline || ''
  formData.cover_ref_url = item.cover_ref_url || ''

  if (Array.isArray(item.references) && item.references.length > 0) {
    formData.references = item.references.map((r: any) => typeof r === 'string' ? r : (r.url || ''))
  } else {
    formData.references = ['']
  }

  formData.deadline_at = item.deadline_at ? formatDateTimeLocal(item.deadline_at) : ''
  formData.planned_post_at = item.planned_post_at ? formatDateTimeLocal(item.planned_post_at) : ''

  showModal.value = true
}

function nextStep() {
  if (!formData.platform) {
    formError.value = 'Platform wajib dipilih.'
    return
  }
  if (filteredAccountsByPlatform.value.length > 0 && !formData.account_id) {
    formError.value = 'Akun Target wajib dipilih agar konten muncul saat difilter per akun.'
    return
  }
  if (formData.content_type === 'organik' && !formData.pillar_id) {
    formError.value = 'Content Pillar wajib dipilih.'
    return
  }
  formError.value = null
  modalStep.value = 2
}

function addReferenceUrl() {
  formData.references.push('')
}

function removeReferenceUrl(index: number) {
  formData.references.splice(index, 1)
}

async function submitForm() {
  if (!formData.title || !formData.brief || !formData.objective || !formData.deadline_at) {
    formError.value = 'Judul, Brief, Objective, dan Deadline wajib diisi.'
    return
  }
  if (filteredAccountsByPlatform.value.length > 0 && !formData.account_id) {
    formError.value = 'Akun Target wajib dipilih (kembali ke tahap 1).'
    modalStep.value = 1
    return
  }

  formSubmitting.value = true
  formError.value = null
  try {
    const cleanRefs = formData.references.filter(r => r && r.trim() !== '')
    const payload: any = {
      content_type: formData.content_type,
      platform: formData.platform,
      account_id: formData.account_id ? Number(formData.account_id) : null,
      pillar_id: formData.pillar_id ? Number(formData.pillar_id) : null,
      title: formData.title,
      brief: formData.brief,
      objective: formData.objective,
      format: formData.format,
      target_product: formData.target_product || null,
      deadline_at: formData.deadline_at,
      planned_post_at: formData.planned_post_at || null,
      priority: formData.priority,
      caption: formData.caption || null,
      assigned_to: formData.assigned_to ? Number(formData.assigned_to) : null,
      result_link: formData.result_link || null,
      headline: formData.headline || null,
      subheadline: formData.subheadline || null,
      cover_ref_url: formData.cover_ref_url || null,
      references: cleanRefs,
    }

    if (isEditing.value && editingId.value) {
      payload.status = formData.status
      await socmedApi.updateRequest(editingId.value, payload)
      showToast('Content Plan berhasil diperbarui!', 'success')
      if (showDetailDrawer.value && selectedDetail.value?.id === editingId.value) {
        await openDetail(editingId.value)
      }
    } else {
      await socmedApi.createRequest(payload)
      showToast('Content Plan baru berhasil dibuat!', 'success')
    }

    showModal.value = false
    loadRequests()
  } catch (e: any) {
    formError.value = e.response?.data?.message || 'Gagal menyimpan request konten.'
  } finally {
    formSubmitting.value = false
  }
}

// Buka Modal Konfirmasi Hapus
function openDeleteModal(item: any) {
  deleteTarget.value = item
  showDeleteModal.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await socmedApi.deleteRequest(deleteTarget.value.id)
    showToast(`Content Plan "${deleteTarget.value.title}" berhasil dihapus.`, 'success')
    showDeleteModal.value = false
    if (showDetailDrawer.value && selectedDetail.value?.id === deleteTarget.value.id) {
      showDetailDrawer.value = false
      selectedDetail.value = null
    }
    deleteTarget.value = null
    loadRequests()
  } catch (e: any) {
    showToast('Gagal menghapus konten: ' + (e.response?.data?.message || e.message), 'error')
  } finally {
    deleting.value = false
  }
}

function openDuplicate(item: any) {
  duplicateTarget.value = item
  duplicateForm.target_platform = item.platform === 'instagram' ? 'tiktok' : (item.platform === 'tiktok' ? 'youtube' : 'instagram')
  duplicateForm.new_format = duplicateForm.target_platform === 'instagram' ? 'Reels' : (duplicateForm.target_platform === 'tiktok' ? 'TikTok Video' : 'Shorts')
  showDuplicateModal.value = true
}

async function submitDuplicate() {
  if (!duplicateTarget.value) return
  try {
    await socmedApi.duplicateRequest(duplicateTarget.value.id, duplicateForm.target_platform, duplicateForm.new_format)
    showToast('Konten berhasil diduplikasi ke platform tujuan.', 'success')
    showDuplicateModal.value = false
    loadRequests()
  } catch (e: any) {
    showToast('Gagal menduplikasi: ' + (e.response?.data?.message || e.message), 'error')
  }
}

function openPostModal(item: any) {
  postTarget.value = item
  postForm.post_url = ''
  postForm.posted_at = new Date().toISOString().substring(0, 16)
  const matchedAcc = accounts.value.find(a => a.platform === item.platform)
  if (matchedAcc) {
    postForm.account_id = matchedAcc.id
  }
  showPostModal.value = true
}

async function submitMarkPosted() {
  if (!postTarget.value || !postForm.post_url) {
    showToast('URL Postingan wajib diisi.', 'error')
    return
  }
  try {
    await socmedApi.markAsPosted(postTarget.value.id, postForm)
    showToast('Konten ditandai tayang & tracking 7 hari dimulai!', 'success')
    showPostModal.value = false
    loadRequests()
    if (showDetailDrawer.value && selectedDetail.value?.id === postTarget.value.id) {
      openDetail(postTarget.value.id)
    }
  } catch (e: any) {
    showToast('Gagal menandai posting: ' + (e.response?.data?.message || e.message), 'error')
  }
}

async function openDetail(id: number) {
  try {
    const res = await socmedApi.getRequest(id)
    selectedDetail.value = res
    showDetailDrawer.value = true
  } catch (e) {
    console.error('Failed to get detail:', e)
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'request_baru': return { text: 'Request Baru', color: 'bg-blue-50 text-blue-700 border-blue-200' }
    case 'proses': return { text: 'Proses', color: 'bg-amber-50 text-amber-700 border-amber-200' }
    case 'selesai': return { text: 'Ready to Review', color: 'bg-teal-50 text-teal-700 border-teal-200' }
    case 'revisi': return { text: 'Revisi', color: 'bg-rose-50 text-rose-700 border-rose-200' }
    case 'ready_to_post': return { text: 'Ready to Post', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
    case 'sudah_diposting': return { text: 'Sudah Diposting', color: 'bg-purple-50 text-purple-700 border-purple-200' }
    case 'tracking_selesai': return { text: 'Tracking Selesai', color: 'bg-slate-100 text-slate-700 border-slate-200' }
    case 'dibatalkan': return { text: 'Dibatalkan', color: 'bg-red-100 text-red-700 border-red-200' }
    default: return { text: status, color: 'bg-slate-100 text-slate-700 border-slate-200' }
  }
}

let refreshTimer: ReturnType<typeof setInterval> | null = null

function handleVisibilityChange() {
  if (document.visibilityState === 'visible' && !loading.value) {
    loadRequests()
  }
}

onMounted(() => {
  loadPillarsAndAccounts()
  loadRequests()
  document.addEventListener('visibilitychange', handleVisibilityChange)
  refreshTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && !loading.value) {
      loadRequests()
    }
  }, 30000)
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Content Planning"
      subtitle="Perencanaan konten per platform, target content pillar, penyusunan brief terstruktur, dan penugasan PIC"
      :totalCount="pagination.total || requests.length"
      totalLabel="Jadwal"
    >
      <template #actions>
        <button
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Buat Plan</span>
        </button>
      </template>

      <template #right>
        <button
          @click="openManagePicModal"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-semibold shadow-xs transition cursor-pointer dark:hover:bg-slate-800"
        >
          <Users class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Tim ({{ productionTeam.length }})</span>
        </button>

        <button
          @click="loadRequests"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer dark:hover:bg-slate-800"
          title="Segarkan Data"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- KPI Metric Cards Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total Perencanaan -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <FileText class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Perencanaan</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ planningKpiStats.total }} <span class="text-xs font-normal text-slate-400">Konten</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Rencana aktif</span>
          </div>
        </div>
      </div>

      <!-- Terjadwal Tayang -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Terjadwal Tayang</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ planningKpiStats.scheduled }} <span class="text-xs font-normal text-emerald-600 font-semibold">Ready</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Siap tayang</span>
          </div>
        </div>
      </div>

      <!-- Draft & Proses -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Draft &amp; Proses</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ planningKpiStats.draftOrProcess }} <span class="text-xs font-normal text-slate-400">Item</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Brief &amp; produksi</span>
          </div>
        </div>
      </div>

      <!-- Sudah Diposting -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Layers class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Konten Terbit</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ planningKpiStats.published }} <span class="text-xs font-normal text-slate-400">Post</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Sudah tayang</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="filters.search"
            @input="onSearchInput"
            type="text"
            placeholder="Cari judul, brief, caption, produk, PIC..."
            class="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-red-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder-slate-500"
          />
          <button
            v-if="filters.search"
            @click="filters.search = ''; onSearchInput()"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 dark:hover:text-white"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <!-- Second Line: Dropdowns -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <!-- Tipe Konten Filter -->
        <select
          v-model="filters.content_type"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Tipe</option>
          <option value="organik">Organik</option>
          <option value="paid">Paid (Endorsement)</option>
        </select>

        <!-- Sumber Filter -->
        <select
          v-model="filters.source"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Sumber</option>
          <option value="planning_internal">Planning Sosmed</option>
          <option value="request_divisi">Request Divisi</option>
        </select>

        <!-- Divisi Filter -->
        <select
          v-model="filters.division"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Divisi</option>
          <option v-for="d in divisionList" :key="d" :value="d">{{ d }}</option>
        </select>

        <!-- Platform Filter -->
        <select
          v-model="filters.platform"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Platform</option>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
          <option value="youtube">YouTube</option>
        </select>

        <!-- Account Filter (Multi-Akun) -->
        <select
          v-model="filters.account_id"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Akun</option>
          <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
            {{ acc.account_name }} ({{ acc.account_handle }})
          </option>
        </select>

        <!-- Content Pillar Filter -->
        <select
          v-model="filters.pillar_id"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Pillar</option>
          <option v-for="p in filteredPillarsForFilter" :key="p.id" :value="p.id">
            {{ filters.account_id !== 'all' ? p.name : formatPillarLabel(p) }}
          </option>
        </select>

        <!-- Status Filter -->
        <select
          v-model="filters.status"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Status</option>
          <option value="request_baru">Request Baru</option>
          <option value="proses">Proses Produksi</option>
          <option value="selesai">Ready to Review</option>
          <option value="revisi">Perlu Revisi</option>
          <option value="ready_to_post">Ready to Post</option>
          <option value="sudah_diposting">Sudah Diposting</option>
          <option value="tracking_selesai">Tracking Selesai</option>
          <option value="dibatalkan">Dibatalkan</option>
        </select>
      </div>
    </div>

    <!-- Data Table Content Requests -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <!-- Card Header -->
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
            <FileText class="w-4 h-4" />
          </div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Daftar Content Plan</h3>
        </div>
      </div>
      <div v-if="loading" class="p-12 text-center text-xs text-slate-400">
        Memuat content plan...
      </div>

      <div v-else-if="requests.length === 0" class="p-12 text-center space-y-3">
        <p class="text-xs text-slate-400">Tidak ada konten yang cocok.</p>
        <button
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-[#C8102E] text-white text-xs font-semibold rounded-lg hover:bg-red-700 transition-colors"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Buat Plan</span>
        </button>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200/80 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th class="p-3.5">Konten</th>
              <th class="p-3.5">Pillar</th>
              <th class="p-3.5">Format</th>
              <th class="p-3.5">PIC</th>
              <th class="p-3.5">Deadline</th>
              <th class="p-3.5">Status</th>
              <th class="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
            <tr
              v-for="item in requests"
              :key="item.id"
              class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
              :class="{ 'bg-rose-50/20': item.status === 'revisi' }"
            >
              <!-- Konten & Platform -->
              <td class="p-3.5">
                <div class="space-y-0.5 max-w-sm">
                  <div class="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 truncate">
                    <span class="capitalize font-medium text-slate-500 dark:text-slate-400">{{ item.platform }}</span>
                    <span v-if="item.account">· {{ item.account.account_handle || item.account.account_name }}</span>
                    <span v-else class="text-amber-600 dark:text-amber-400 font-medium" title="Edit plan ini dan pilih Akun Target">· Akun belum diisi</span>
                    <span v-if="item.content_type === 'paid'" class="text-amber-600 dark:text-amber-400 font-medium">· Paid</span>
                    <span v-if="item.source === 'request_divisi' || item.division" class="text-rose-600 dark:text-rose-400 font-medium">
                      · {{ item.division || 'Request Divisi' }}
                    </span>
                    <span
                      v-if="item.priority === 'urgent' || item.priority === 'high'"
                      class="inline-flex items-center gap-1 font-medium"
                      :class="item.priority === 'urgent' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'"
                    >
                      <span class="w-1.5 h-1.5 rounded-full" :class="item.priority === 'urgent' ? 'bg-rose-500' : 'bg-amber-500'"></span>
                      {{ item.priority === 'urgent' ? 'Urgent' : 'Tinggi' }}
                    </span>
                  </div>
                  <h3
                    @click="openDetail(item.id)"
                    class="font-semibold text-slate-900 dark:text-white hover:text-rose-600 cursor-pointer line-clamp-1"
                  >
                    {{ item.title }}
                  </h3>
                  <p class="text-xs text-slate-400 line-clamp-1">{{ item.objective }}</p>
                </div>
              </td>

              <!-- Content Pillar -->
              <td class="p-3.5">
                <span v-if="item.pillar?.name" class="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  <span class="w-1.5 h-1.5 rounded-full shrink-0" :style="{ backgroundColor: item.pillar?.color || '#64748b' }"></span>
                  {{ item.pillar.name }}
                </span>
                <span v-else class="text-xs text-slate-400">-</span>
              </td>

              <!-- Format & Produk -->
              <td class="p-3.5">
                <div class="space-y-0.5">
                  <p class="font-medium text-slate-800 dark:text-slate-200">{{ item.format }}</p>
                  <p class="text-xs text-slate-400">{{ item.target_product || 'Umum' }}</p>
                </div>
              </td>

              <!-- PIC -->
              <td class="p-3.5 font-medium text-slate-700 dark:text-slate-300">
                {{ item.assignee?.name || 'Belum Ditugaskan' }}
              </td>

              <!-- Deadline -->
              <td class="p-3.5">
                <div class="space-y-0.5">
                  <p
                    class="font-medium"
                    :class="new Date(item.deadline_at) < new Date() && !['ready_to_post', 'sudah_diposting'].includes(item.status) ? 'text-rose-600 font-semibold' : ''"
                  >
                    {{ new Date(item.deadline_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) }}
                  </p>
                  <p class="text-xs text-slate-400">
                    {{ new Date(item.deadline_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }} WIB
                  </p>
                </div>
              </td>

              <!-- Status -->
              <td class="p-3.5">
                <span class="text-xs font-semibold px-2 py-1 rounded-lg border shadow-2xs whitespace-nowrap" :class="getStatusBadge(item.status).color">
                  {{ getStatusBadge(item.status).text }}
                </span>
              </td>

              <!-- Action buttons (CRUD: Edit, Delete, Duplicate, Detail) -->
              <td class="p-3.5 text-right">
                <div class="flex items-center justify-end space-x-1">
                  <!-- Duplikasi ke Platform Lain -->
                  <button
                    @click="openDuplicate(item)"
                    title="Duplikasi ke Platform Lain"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>

                  <!-- Edit Content Plan (UPDATE) -->
                  <button
                    @click="openEditModal(item)"
                    title="Edit Content Plan"
                    class="p-1.5 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                  >
                    <Edit class="w-3.5 h-3.5" />
                  </button>

                  <!-- Hapus Content Plan (DELETE) -->
                  <button
                    @click="openDeleteModal(item)"
                    title="Hapus Content Plan"
                    class="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>

                  <!-- Tandai Sudah Diposting / Input Link Tracking Insight -->
                  <button
                    v-if="(item.status === 'ready_to_post' || item.status === 'sudah_diposting') && (authStore.hasPermission('socmed.manage') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst)"
                    @click="openPostModal(item)"
                    title="Input Link Postingan / Mulai Tracking 7 Hari"
                    class="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 transition-colors dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60"
                  >
                    <Send class="w-3.5 h-3.5" />
                  </button>

                  <!-- Buka Detail (READ) -->
                  <button
                    @click="openDetail(item.id)"
                    class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Buka Detail Brief &amp; Log"
                  >
                    <ExternalLink class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar -->
      <div
        v-if="pagination.total > 0"
        class="bg-slate-50/50 dark:bg-slate-800/40 px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
      >
        <div class="text-slate-500 dark:text-slate-400">
          <span class="font-semibold text-slate-800 dark:text-slate-200">{{ ((pagination.current_page - 1) * 15) + 1 }}</span>–<span class="font-semibold text-slate-800 dark:text-slate-200">{{ Math.min(pagination.current_page * 15, pagination.total) }}</span>
          dari
          <span class="font-semibold text-slate-800 dark:text-slate-200">{{ pagination.total }}</span>
        </div>

        <div class="flex items-center space-x-1.5">
          <button
            @click="changePage(pagination.current_page - 1)"
            :disabled="pagination.current_page <= 1"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-slate-700 transition-colors"
            title="Halaman Sebelumnya"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>

          <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-300">
            {{ pagination.current_page }} / {{ pagination.last_page }}
          </span>

          <button
            @click="changePage(pagination.current_page + 1)"
            :disabled="pagination.current_page >= pagination.last_page"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-slate-700 transition-colors"
            title="Halaman Selanjutnya"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Form Dua Tahap (CREATE & EDIT) -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <!-- Modal Header -->
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
            <span v-if="isEditing" class="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs uppercase font-semibold">Edit</span>
            <span>{{ isEditing ? 'Edit Plan: ' + (formData.title || 'Konten') : 'Buat Plan — Tahap ' + modalStep + '/2' }}</span>
          </h2>
          <button @click="showModal = false" class="p-1 text-slate-400 hover:text-slate-600 rounded-lg dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Step Navigation Tabs -->
        <div class="flex border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-xs font-semibold">
          <button
            type="button"
            @click="modalStep = 1"
            class="flex-1 py-2.5 text-center border-b-2 transition-colors cursor-pointer"
            :class="modalStep === 1 ? 'border-rose-600 text-rose-600 bg-white dark:bg-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            1. Tipe &amp; Platform
          </button>
          <button
            type="button"
            @click="nextStep"
            class="flex-1 py-2.5 text-center border-b-2 transition-colors cursor-pointer"
            :class="modalStep === 2 ? 'border-rose-600 text-rose-600 bg-white dark:bg-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            2. Detail Brief &amp; Jadwal
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-6 overflow-y-auto space-y-4 text-xs">
          <div v-if="formError" class="p-3 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
            {{ formError }}
          </div>

          <!-- TAHAP 1: Tipe, Platform, Pillar -->
          <div v-if="modalStep === 1" class="space-y-4">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tipe Konten *</label>
              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  @click="formData.content_type = 'organik'"
                  class="p-4 rounded-lg border text-left transition-all cursor-pointer"
                  :class="formData.content_type === 'organik' ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 font-semibold' : 'border-slate-200 dark:border-slate-700 text-slate-600'"
                >
                  <div class="font-semibold">Organik</div>
                  <div class="text-xs font-normal text-slate-400 mt-0.5">Produksi tim internal</div>
                </button>
                <button
                  type="button"
                  @click="formData.content_type = 'paid'"
                  class="p-4 rounded-lg border text-left transition-all cursor-pointer"
                  :class="formData.content_type === 'paid' ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 font-semibold' : 'border-slate-200 dark:border-slate-700 text-slate-600'"
                >
                  <div class="font-semibold">Paid (Endorsement)</div>
                  <div class="text-xs font-normal text-slate-400 mt-0.5">Kolaborasi berbayar KOL</div>
                </button>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Platform *</label>
              <div class="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  v-for="plat in ['instagram', 'tiktok', 'youtube']"
                  :key="plat"
                  @click="selectPlatform(plat)"
                  class="p-3 rounded-lg border text-center capitalize transition-all cursor-pointer"
                  :class="formData.platform === plat ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 font-semibold' : 'border-slate-200 dark:border-slate-700 text-slate-600'"
                >
                  {{ plat }}
                </button>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Akun Target *</label>
              <select
                v-model="formData.account_id"
                class="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium cursor-pointer"
              >
                <option value="" disabled>— Pilih akun —</option>
                <option
                  v-for="acc in filteredAccountsByPlatform"
                  :key="acc.id"
                  :value="acc.id"
                >
                  {{ acc.account_name }} ({{ acc.account_handle }})
                </option>
              </select>
            </div>

            <div v-if="formData.content_type === 'organik'">
              <div class="flex items-center justify-between mb-1.5">
                <label class="block font-semibold text-slate-700 dark:text-slate-300">Content Pillar *</label>
                <button
                  type="button"
                  @click="openQuickAddPillar"
                  class="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3.5 h-3.5" />
                  <span>Tambah Pillar</span>
                </button>
              </div>

              <div v-if="filteredPillarsForForm.length > 0" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  v-for="p in filteredPillarsForForm"
                  :key="p.id"
                  @click="formData.pillar_id = p.id"
                  class="p-3 rounded-lg border text-left transition-all flex items-center justify-between cursor-pointer"
                  :class="formData.pillar_id === p.id ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 font-semibold' : 'border-slate-200 dark:border-slate-700'"
                >
                  <div>
                    <div class="font-semibold" :style="{ color: p.color }">{{ p.name }}</div>
                    <div class="text-xs text-slate-400 line-clamp-1">{{ p.description }}</div>
                  </div>
                  <span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono dark:text-slate-400 shrink-0">
                    {{ p.target_quota }}/bln
                  </span>
                </button>
              </div>

              <!-- Empty state jika database di hosting belum memiliki content pillar -->
              <div v-else class="p-4 rounded-lg border border-dashed border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-700/50 text-center">
                <AlertTriangle class="w-6 h-6 text-amber-500 mx-auto mb-1.5" />
                <p class="font-semibold text-amber-900 dark:text-amber-200 text-xs">Belum Ada Content Pillar</p>
                <div class="flex items-center justify-center gap-2 mt-3">
                  <button
                    type="button"
                    @click="openQuickAddPillar"
                    class="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    <Plus class="w-3.5 h-3.5" />
                    <span>Tambah Pillar</span>
                  </button>
                  <router-link
                    to="/socmed/master"
                    class="inline-flex items-center gap-1 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer dark:hover:bg-slate-800"
                  >
                    <span>Master Data</span>
                  </router-link>
                </div>
              </div>
            </div>
          </div>

          <!-- TAHAP 2: Detail Brief Organik & Jadwal -->
          <div v-else class="space-y-4">
            <!-- Status Konten (Khusus Mode Edit) -->
            <div v-if="isEditing">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Konten</label>
              <select
                v-model="formData.status"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200 font-medium"
              >
                <option value="request_baru">Request Baru</option>
                <option value="proses">Proses Produksi</option>
                <option value="selesai">Ready to Review</option>
                <option value="revisi">Perlu Revisi</option>
                <option value="ready_to_post">Ready to Post</option>
                <option value="sudah_diposting">Sudah Diposting</option>
                <option value="tracking_selesai">Tracking Selesai</option>
                <option value="dibatalkan">Dibatalkan</option>
              </select>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Judul Konten *</label>
              <input
                v-model="formData.title"
                type="text"
                placeholder="Mis. Cara Cek Ketebalan BMT Baja Ringan Kencana Asli"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden focus:border-rose-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="block font-semibold text-slate-700 dark:text-slate-300">Format *</label>
                  <button
                    type="button"
                    @click="openAddFormatInput"
                    class="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 font-semibold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" />
                    <span>Tambah Format</span>
                  </button>
                </div>
                <select
                  v-model="formData.format"
                  @change="onFormatSelectChange"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                >
                  <option v-for="f in formatOptions" :key="f" :value="f">{{ f }}</option>
                  <option value="__add_new__">+ Tambah Format Baru...</option>
                </select>
                <div
                  v-if="showAddFormatInput"
                  class="mt-2 p-2.5 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 space-y-2"
                >
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Tambah Format Baru ({{ formData.platform }})
                  </label>
                  <div class="flex items-center gap-1.5">
                    <input
                      ref="newFormatInputRef"
                      v-model="newFormatName"
                      type="text"
                      placeholder="Mis. Feed Mix, IG Live..."
                      @keydown.enter.prevent="submitQuickFormat"
                      @keydown.esc.prevent="cancelAddFormat"
                      class="flex-1 bg-white dark:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                    />
                    <button
                      type="button"
                      @click="submitQuickFormat"
                      :disabled="savingNewFormat"
                      class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {{ savingNewFormat ? '...' : 'Simpan' }}
                    </button>
                    <button
                      type="button"
                      @click="cancelAddFormat"
                      class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Produk</label>
                <input
                  v-model="formData.target_product"
                  type="text"
                  placeholder="Mis. Kencana Truss C75, Genteng Klasik"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Objective *</label>
              <textarea
                v-model="formData.objective"
                rows="2"
                placeholder="Mis. Edukasi sertifikasi SNI dan tingkatkan brand trust"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
              ></textarea>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Brief Produksi *</label>
              <textarea
                v-model="formData.brief"
                rows="3"
                placeholder="Alur video/desain, hook, poin utama, visual, dan CTA..."
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
              ></textarea>
            </div>

            <!-- Multi URL Referensi -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="font-semibold text-slate-700 dark:text-slate-300">Link Referensi</label>
                <button
                  type="button"
                  @click="addReferenceUrl"
                  class="text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                >
                  + Tambah URL
                </button>
              </div>
              <div class="space-y-2">
                <div v-for="(refUrl, idx) in formData.references" :key="idx" class="flex items-center space-x-2">
                  <input
                    v-model="formData.references[idx]"
                    type="url"
                    placeholder="https://www.tiktok.com/@contoh/video/123..."
                    class="flex-1 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                  />
                  <button
                    v-if="formData.references.length > 1"
                    type="button"
                    @click="removeReferenceUrl(idx)"
                    class="p-2 text-rose-500 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Deadline Produksi *</label>
                <input
                  v-model="formData.deadline_at"
                  type="datetime-local"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Rencana Posting</label>
                <input
                  v-model="formData.planned_post_at"
                  type="datetime-local"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="block font-semibold text-slate-700 dark:text-slate-300">PIC Produksi</label>
                  <button
                    type="button"
                    @click="openQuickAddPic"
                    class="text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline flex items-center space-x-0.5 cursor-pointer"
                  >
                    <Plus class="w-3 h-3" />
                    <span>Tambah PIC</span>
                  </button>
                </div>
                <select
                  v-model="formData.assigned_to"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                >
                  <option value="">— Belum Ditugaskan —</option>
                  <option v-for="member in productionTeam" :key="member.id" :value="member.id">
                    {{ member.name }} ({{ member.active_tasks_count || 0 }} tugas aktif)
                  </option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Prioritas</label>
                <select
                  v-model="formData.priority"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                >
                  <option value="low">Rendah</option>
                  <option value="normal">Normal</option>
                  <option value="high">Tinggi</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Draft Caption &amp; Hashtag</label>
              <textarea
                v-model="formData.caption"
                rows="2"
                placeholder="Tulis caption dan hashtag resmi #KencanaBajaRingan #SNIPastiAman..."
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
              ></textarea>
            </div>

            <!-- Link Hasil Produksi & Cover Reference -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Link Drive / Hasil Produksi</label>
                <input
                  v-model="formData.result_link"
                  type="url"
                  placeholder="https://drive.google.com/..."
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Headline Cover (Opsional)</label>
                <input
                  v-model="formData.headline"
                  type="text"
                  placeholder="Mis. Jangan Salah Beli Baja Ringan!"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <button
            v-if="modalStep === 2"
            type="button"
            @click="modalStep = 1"
            class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            &larr; Kembali
          </button>
          <div v-else></div>

          <div class="flex items-center space-x-2">
            <button
              type="button"
              @click="showModal = false"
              class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              v-if="modalStep === 1"
              type="button"
              @click="nextStep"
              class="bg-[#C8102E] hover:bg-red-700 text-white px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Lanjut &rarr;
            </button>
            <button
              v-else
              type="button"
              :disabled="formSubmitting"
              @click="submitForm"
              class="bg-[#C8102E] hover:bg-red-700 text-white px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer transition-all"
            >
              {{ formSubmitting ? 'Menyimpan...' : (isEditing ? 'Simpan' : 'Simpan Plan') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Konfirmasi Hapus (DELETE) -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
        <div class="flex items-center space-x-3 text-rose-600">
          <div class="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center shrink-0">
            <Trash2 class="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Hapus Content Plan</h3>
            <p class="text-xs text-slate-400">Konfirmasi tindakan penghapusan</p>
          </div>
        </div>

        <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Apakah Anda yakin ingin menghapus content plan <strong>"{{ deleteTarget?.title }}"</strong>? Tindakan ini akan menghapus brief, link referensi, dan riwayat status secara permanen.
        </p>

        <div class="flex items-center justify-end space-x-2 pt-2">
          <button
            type="button"
            :disabled="deleting"
            @click="showDeleteModal = false"
            class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            :disabled="deleting"
            @click="confirmDelete"
            class="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 flex items-center space-x-1.5 cursor-pointer"
          >
            <span v-if="deleting">Menghapus...</span>
            <span v-else>Ya, Hapus Konten</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Duplikasi ke Platform Lain -->
    <div v-if="showDuplicateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-5 space-y-4">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
          <Copy class="w-4 h-4 text-rose-600" />
          <span>Duplikasi ke Platform Lain</span>
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Salin brief "<strong>{{ duplicateTarget?.title }}</strong>" ke platform lain.
        </p>

        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Platform Tujuan</label>
            <select v-model="duplicateForm.target_platform" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100">
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Format Baru</label>
            <input v-model="duplicateForm.new_format" type="text" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showDuplicateModal = false" class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer">Batal</button>
          <button @click="submitDuplicate" class="bg-[#C8102E] hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer">Duplikasi</button>
        </div>
      </div>
    </div>

    <!-- Modal Tandai Sudah Diposting (Memicu Tracker 7 Hari) -->
    <div v-if="showPostModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
        <div class="flex items-center space-x-2.5 text-purple-600">
          <Send class="w-5 h-5" />
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Tandai Sudah Tayang</h2>
        </div>
        <p class="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
          Pelacakan performa otomatis berjalan <strong>7 × 24 jam</strong> sejak waktu tayang.
        </p>

        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Akun Platform *</label>
            <select v-model="postForm.account_id" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100">
              <option v-for="a in accounts" :key="a.id" :value="a.id">
                {{ a.account_name }} ({{ a.account_handle }}) • {{ a.platform }}
              </option>
            </select>
          </div>

          <div>
            <label class="block font-semibold mb-1">Link Postingan *</label>
            <input
              v-model="postForm.post_url"
              type="url"
              placeholder="https://www.instagram.com/reel/C.../"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label class="block font-semibold mb-1">Waktu Tayang *</label>
            <input
              v-model="postForm.posted_at"
              type="datetime-local"
              title="Disimpan dalam UTC dan dihitung 7 hari (WIB)"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-3">
          <button @click="showPostModal = false" class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer">Batal</button>
          <button @click="submitMarkPosted" class="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer">
            Mulai Tracking 7 Hari
          </button>
        </div>
      </div>
    </div>

    <!-- Detail Drawer (READ, EDIT, DELETE triggers) -->
    <div v-if="showDetailDrawer && selectedDetail" class="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-2xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xl h-full shadow-2xl overflow-y-auto p-6 space-y-5 border-l border-slate-200 dark:border-slate-800">
        <!-- Drawer Header with CRUD Actions -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div class="flex items-center space-x-1.5 mb-1">
              <span class="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {{ selectedDetail.platform }} • {{ selectedDetail.format }}
              </span>
              <span v-if="selectedDetail.content_type === 'paid'" class="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                PAID
              </span>
            </div>
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">{{ selectedDetail.title }}</h2>
          </div>

          <div class="flex items-center space-x-1.5 shrink-0">
            <!-- Edit Button -->
            <button
              @click="openEditModal(selectedDetail)"
              title="Edit Content Plan"
              class="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-900/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Edit class="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            <!-- Delete Button -->
            <button
              @click="openDeleteModal(selectedDetail)"
              title="Hapus Content Plan"
              class="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>

            <!-- Close Drawer -->
            <button @click="showDetailDrawer = false" class="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer dark:hover:text-white">
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>

        <div class="space-y-4 text-xs">
          <div class="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <div>
              <span class="text-slate-400">Content Pillar:</span>
              <p class="font-semibold text-slate-800 dark:text-slate-200">{{ selectedDetail.pillar?.name || '-' }}</p>
            </div>
            <div>
              <span class="text-slate-400">Target Produk:</span>
              <p class="font-semibold text-slate-800 dark:text-slate-200">{{ selectedDetail.target_product || '-' }}</p>
            </div>
            <div>
              <span class="text-slate-400">PIC Produksi:</span>
              <p class="font-semibold text-slate-800 dark:text-slate-200">{{ selectedDetail.assignee?.name || 'Belum Ditugaskan' }}</p>
            </div>
            <div>
              <span class="text-slate-400">Prioritas:</span>
              <p class="font-semibold uppercase text-slate-800 dark:text-slate-200">{{ selectedDetail.priority }}</p>
            </div>
            <div>
              <span class="text-slate-400">Deadline:</span>
              <p class="font-semibold text-slate-800 dark:text-slate-200">{{ new Date(selectedDetail.deadline_at).toLocaleString('id-ID') }}</p>
            </div>
            <div>
              <span class="text-slate-400">Status:</span>
              <p class="font-semibold" :class="getStatusBadge(selectedDetail.status).color">{{ getStatusBadge(selectedDetail.status).text }}</p>
            </div>
          </div>

          <div>
            <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Objective</h3>
            <p class="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg leading-relaxed">{{ selectedDetail.objective }}</p>
          </div>

          <div>
            <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Brief Konten</h3>
            <div class="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg whitespace-pre-line leading-relaxed">{{ selectedDetail.brief }}</div>
          </div>

          <div v-if="selectedDetail.references?.length > 0">
            <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Link Referensi</h3>
            <div class="space-y-1.5">
              <a
                v-for="refItem in selectedDetail.references"
                :key="refItem.id"
                :href="refItem.url"
                target="_blank"
                class="flex items-center space-x-1.5 text-rose-600 hover:underline bg-rose-50 dark:bg-rose-950/20 p-2 rounded-lg"
              >
                <LinkIcon class="w-3.5 h-3.5 shrink-0" />
                <span class="truncate">{{ refItem.url }}</span>
              </a>
            </div>
          </div>

          <div v-if="selectedDetail.result_link">
            <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Link Hasil Produksi</h3>
            <a
              :href="selectedDetail.result_link"
              target="_blank"
              class="flex items-center space-x-1.5 text-blue-600 hover:underline bg-blue-50 dark:bg-blue-950/20 p-2 rounded-lg"
            >
              <ExternalLink class="w-3.5 h-3.5 shrink-0" />
              <span class="truncate">{{ selectedDetail.result_link }}</span>
            </a>
          </div>

          <div v-if="selectedDetail.caption">
            <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Caption &amp; Hashtag</h3>
            <p class="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg whitespace-pre-line leading-relaxed">{{ selectedDetail.caption }}</p>
          </div>

          <!-- Status Logs & Komentar Revisi -->
          <div>
            <h3 class="font-semibold text-slate-900 dark:text-white mb-2">Riwayat Status &amp; Revisi</h3>
            <div class="space-y-2">
              <div
                v-for="log in selectedDetail.status_logs"
                :key="log.id"
                class="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs"
              >
                <div class="flex justify-between text-slate-400">
                  <span class="font-semibold text-slate-700 dark:text-slate-300">{{ log.user?.name || 'Sistem' }}</span>
                  <span>{{ new Date(log.changed_at).toLocaleString('id-ID') }}</span>
                </div>
                <div class="mt-1">
                  Status: <strong>{{ log.from_status }}</strong> &rarr; <strong class="text-rose-600">{{ log.to_status }}</strong>
                </div>
                <div v-if="log.note" class="mt-1 text-slate-500 italic bg-slate-50 dark:bg-slate-900 p-1.5 rounded dark:text-slate-400">
                  "{{ log.note }}"
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Quick Add Pillar -->
    <div v-if="showQuickPillarModal" class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center text-rose-600">
              <Plus class="w-4 h-4" />
            </div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Tambah Content Pillar</h2>
          </div>
          <button @click="showQuickPillarModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="submitQuickPillar" class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Akun Sosial Media</label>
            <select
              v-model="quickPillarForm.account_id"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
            >
              <option :value="null">Umum / Semua Akun (Global)</option>
              <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                {{ acc.account_name }} ({{ acc.account_handle }}) — {{ acc.platform }}
              </option>
            </select>
          </div>

          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Nama Pillar *</label>
            <input
              v-model="quickPillarForm.name"
              type="text"
              placeholder="Contoh: Edukasi, Promosi, Interaksi"
              required
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Kode *</label>
              <input
                v-model="quickPillarForm.code"
                type="text"
                placeholder="EDUKASI / PROMO"
                required
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono uppercase text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Kuota/Bulan *</label>
              <input
                v-model.number="quickPillarForm.target_quota"
                type="number"
                min="1"
                required
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Warna Label</label>
            <div class="flex items-center space-x-2">
              <input v-model="quickPillarForm.color" type="color" class="w-10 h-9 p-0.5 border rounded-lg cursor-pointer bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
              <input v-model="quickPillarForm.color" type="text" class="flex-1 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white" />
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Deskripsi Singkat</label>
            <textarea
              v-model="quickPillarForm.description"
              rows="2"
              placeholder="Fokus materi atau tujuan pilar ini..."
              class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
            ></textarea>
          </div>

          <div class="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              @click="showQuickPillarModal = false"
              class="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-400 font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="quickPillarLoading"
              class="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {{ quickPillarLoading ? 'Menyimpan...' : 'Simpan Pillar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Quick Tambah PIC Baru -->
    <div
      v-if="showQuickPicModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-2.5">
            <div class="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600">
              <UserPlus class="w-5 h-5" />
            </div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Tambah PIC</h2>
          </div>
          <button @click="showQuickPicModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="submitQuickPic" class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Nama PIC *</label>
            <input
              v-model="quickPicForm.name"
              type="text"
              placeholder="Mis. Dimas Pratama (Video Editor)"
              required
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">No. WhatsApp</label>
              <input
                v-model="quickPicForm.phone"
                type="text"
                placeholder="08123456789"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Username</label>
              <input
                v-model="quickPicForm.username"
                type="text"
                placeholder="dimas"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Email</label>
            <input
              v-model="quickPicForm.email"
              type="email"
              placeholder="dimas@kencana.id"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div class="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              @click="showQuickPicModal = false"
              class="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-400 font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="savingQuickPic"
              class="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {{ savingQuickPic ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Kelola Tim Produksi -->
    <div
      v-if="showManagePicModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 w-full max-w-xl rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-2.5">
            <div class="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600">
              <Users class="w-5 h-5" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Tim Produksi</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400">{{ productionTeam.length }} anggota</p>
            </div>
          </div>
          <button @click="showManagePicModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="flex justify-end">
          <button
            type="button"
            @click="showManagePicModal = false; openQuickAddPic()"
            class="flex items-center space-x-1.5 bg-purple-600 hover:bg-purple-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition"
          >
            <UserPlus class="w-3.5 h-3.5" />
            <span>Tambah PIC</span>
          </button>
        </div>

        <div v-if="productionTeam.length === 0" class="p-8 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800 rounded-lg">
          Belum ada anggota tim produksi.
        </div>

        <div v-else class="max-h-[50vh] overflow-y-auto space-y-2">
          <div
            v-for="member in productionTeam"
            :key="member.id"
            class="p-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between"
          >
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950/40 text-[#C8102E] font-semibold flex items-center justify-center text-xs uppercase">
                {{ member.name ? member.name.substring(0, 2) : 'PIC' }}
              </div>
              <div>
                <h4 class="font-semibold text-xs text-slate-900 dark:text-white">{{ member.name }}</h4>
                <p class="text-xs text-slate-400">{{ member.phone || member.email || member.username || '-' }}</p>
              </div>
            </div>

            <div class="flex items-center space-x-3">
              <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
                {{ member.active_tasks_count || 0 }} tugas aktif
              </span>

              <button
                @click="deletePicFromTeam(member)"
                class="text-rose-500 hover:text-rose-700 p-1 rounded"
                title="Hapus Anggota"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div class="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            @click="showManagePicModal = false"
            class="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-400 font-semibold text-xs"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div
      v-if="toastMessage"
      class="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-lg shadow-lg border text-xs font-medium transition-all"
      :class="toastType === 'success' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-rose-600 text-white border-rose-500'"
    >
      <CheckCircle2 v-if="toastType === 'success'" class="w-4 h-4" />
      <AlertCircle v-else class="w-4 h-4" />
      <span>{{ toastMessage }}</span>
      <button @click="toastMessage = null" class="ml-2 hover:opacity-80 p-0.5 cursor-pointer">
        <X class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>
