<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import {
  Calculator,
  Search,
  RefreshCw,
  Eye,
  Trash2,
  Calendar,
  User,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  MessageCircle,
  X,
  FileSpreadsheet,
  Download,
  ChevronDown,
  Layers,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Info,
  RotateCcw,
  Filter,
  CheckCircle2,
  Clock,
  CheckSquare,
  Square,
  AlertCircle,
  Check,
  Send,
  PhoneForwarded,
  ArrowRightCircle,
  ShoppingCart,
  Edit3,
  Hash
} from 'lucide-vue-next'
import { laravelClient } from '../../services/http/laravelClient'
import { estimationService } from '../../services/estimationService'
import { useAuthStore } from '../../stores/authStore'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'

interface EstimationUser {
  id: number
  name: string
  username: string
  email: string
  phone?: string
  avatar?: string
}

interface EstimationLead {
  id: number
  user_id: number
  calculation_type: 'rangkaAtap' | 'kebutuhanAtap' | 'paraPara' | 'furing'
  title: string
  ticket_code?: string
  inputs: Record<string, any>
  results: Record<string, any>
  total_cost?: number
  notes?: string
  contact_status?: 'inbound_cs' | 'completed' | 'escalated' | 'follow_up' | 'order' | 'pending' | 'contacted'
  sp_number?: string | null
  order_amount?: string | number | null
  contacted_at?: string | null
  contacted_by?: number | null
  contacted_by_user?: { id: number; name: string; username?: string } | null
  admin_notes?: string | null
  created_at: string
  updated_at: string
  user?: EstimationUser
}

interface StatsSummary {
  total: number
  all_time_total?: number
  rangkaAtap: number
  kebutuhanAtap: number
  paraPara: number
  furing: number
  inbound_cs?: number
  completed?: number
  escalated?: number
  follow_up?: number
  order?: number
  pending?: number
  contacted?: number
  sources?: Record<string, number>
}

// State
const authStore = useAuthStore()
const estimations = ref<EstimationLead[]>([])
const stats = ref<StatsSummary>({
  total: 0,
  all_time_total: 0,
  rangkaAtap: 0,
  kebutuhanAtap: 0,
  paraPara: 0,
  furing: 0,
  inbound_cs: 0,
  completed: 0,
  escalated: 0,
  follow_up: 0,
  order: 0,
  pending: 0,
  sources: {}
})
const isLoading = ref(false)
const search = ref('')
const selectedType = ref('all')
const selectedSource = ref('all')
const selectedContactStatus = ref('all')
const selectedDatePreset = ref('all')
const dateFrom = ref('')
const dateTo = ref('')
const currentPage = ref(1)
const lastPage = ref(1)
const perPage = ref(15)
const totalRecords = ref(0)
const noticeMessage = ref<string | null>(null)

// Export States
const isExporting = ref(false)
const isExportDropdownOpen = ref(false)
const exportDropdownRef = ref<HTMLElement | null>(null)

// Selection & Bulk Actions
const selectedIds = ref<number[]>([])
const isBulkDeleting = ref(false)
const isBulkDeleteModalOpen = ref(false)

const referralSources = [
  'Website',
  'Billboard',
  'Instagram',
  'TikTok',
  'Pameran Konstruksi',
  'Rekomendasi Kontraktor / Tukang',
  'Televisi / Radio'
]

// Modal states
const selectedEstimation = ref<EstimationLead | null>(null)
const isDetailModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref<EstimationLead | null>(null)

// Calculation type labels & badges
const typeBadges: Record<string, { label: string; class: string; icon: any }> = {
  rangkaAtap: {
    label: 'Rangka Atap',
    class: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    icon: Layers
  },
  kebutuhanAtap: {
    label: 'Penutup Atap',
    class: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: Sparkles
  },
  paraPara: {
    label: 'Para-Para',
    class: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    icon: Calculator
  },
  furing: {
    label: 'Furing Plafon',
    class: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    icon: FileSpreadsheet
  }
}

// Contact status metadata & descriptions for 2-team coordination
const statusConfig: Record<string, { label: string; shortLabel: string; badgeClass: string; icon: any; hint: string }> = {
  inbound_cs: {
    label: 'Dialihkan ke Halo KENCANA',
    shortLabel: 'Dialihkan ke Halo KENCANA',
    badgeClass: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800 hover:bg-sky-100 dark:hover:bg-sky-900/60',
    icon: PhoneForwarded,
    hint: 'User telah membuka chat ke Tim Halo KENCANA (0811-3115-8000). Admin website dilarang menghubungi agar tidak bentrok.'
  },
  completed: {
    label: 'Selesai Ditangani Halo KENCANA',
    shortLabel: 'Selesai oleh Halo KENCANA',
    badgeClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60',
    icon: CheckCircle2,
    hint: 'Konsultasi di WhatsApp Halo KENCANA sudah tuntas / deal.'
  },
  escalated: {
    label: 'Eskalasi ke Sales / Cabang',
    shortLabel: 'Eskalasi ke Sales',
    badgeClass: 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/60 font-bold',
    icon: AlertCircle,
    hint: 'Tim Halo KENCANA mengalihkan ke Admin/Sales Kantor untuk penawaran PO resmi / survey lapangan.'
  },
  follow_up: {
    label: 'Perlu Follow-up Tambahan',
    shortLabel: 'Perlu Follow-up',
    badgeClass: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/60',
    icon: ArrowRightCircle,
    hint: 'User belum merespon chat Halo KENCANA setelah 1-2 hari. Admin dapat menghubungi untuk konfirmasi layanan.'
  },
  order: {
    label: 'Order',
    shortLabel: 'Order',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 border-emerald-400 dark:border-emerald-700 hover:bg-emerald-200 dark:hover:bg-emerald-800/80 font-bold',
    icon: ShoppingCart,
    hint: 'Pesanan telah diproses dengan Nomor SP dan Angka.'
  },
  pending: {
    label: 'Belum Dihubungi',
    shortLabel: 'Belum Dihubungi',
    badgeClass: 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 border-gray-300 dark:border-slate-700 hover:bg-gray-200 dark:hover:bg-slate-750',
    icon: Clock,
    hint: 'Data penawaran baru yang belum diproses.'
  }
}

const getStatusMeta = (status?: string) => {
  if (!status || status === 'contacted') {
    return status === 'contacted' ? statusConfig.completed : statusConfig.inbound_cs
  }
  return statusConfig[status] || statusConfig.inbound_cs
}

// Selection helpers
const isAllSelected = computed(() => {
  return estimations.value.length > 0 && selectedIds.value.length === estimations.value.length
})

const isSomeSelected = computed(() => {
  return selectedIds.value.length > 0 && selectedIds.value.length < estimations.value.length
})

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = estimations.value.map(item => item.id)
  }
}

// Check if any filter is active
const hasActiveFilters = computed(() => {
  return (
    search.value.trim() !== '' ||
    selectedType.value !== 'all' ||
    selectedSource.value !== 'all' ||
    selectedContactStatus.value !== 'all' ||
    selectedDatePreset.value !== 'all' ||
    dateFrom.value !== '' ||
    dateTo.value !== ''
  )
})

// Reset all filters to default
const resetFilters = () => {
  search.value = ''
  selectedType.value = 'all'
  selectedSource.value = 'all'
  selectedContactStatus.value = 'all'
  selectedDatePreset.value = 'all'
  dateFrom.value = ''
  dateTo.value = ''
  selectedIds.value = []
  fetchEstimations(1)
}

// 1-Click filter toggle for calculation category
const toggleTypeFilter = (type: string) => {
  selectedType.value = selectedType.value === type ? 'all' : type
  fetchEstimations(1)
}

// 1-Click filter toggle for referral source
const toggleSourceFilter = (source: string) => {
  selectedSource.value = selectedSource.value === source ? 'all' : source
  fetchEstimations(1)
}

// Fetch estimations from API
const fetchEstimations = async (page = 1) => {
  isLoading.value = true
  currentPage.value = page
  try {
    const params: Record<string, any> = {
      page,
      per_page: perPage.value
    }
    if (search.value.trim()) {
      params.search = search.value.trim()
    }
    if (selectedType.value !== 'all') {
      params.calculation_type = selectedType.value
    }
    if (selectedSource.value !== 'all') {
      params.source = selectedSource.value
    }
    if (selectedContactStatus.value !== 'all') {
      params.contact_status = selectedContactStatus.value
    }
    if (selectedDatePreset.value !== 'all') {
      if (selectedDatePreset.value === 'custom') {
        if (dateFrom.value) params.date_from = dateFrom.value
        if (dateTo.value) params.date_to = dateTo.value
      } else {
        params.date_preset = selectedDatePreset.value
      }
    } else {
      if (dateFrom.value) params.date_from = dateFrom.value
      if (dateTo.value) params.date_to = dateTo.value
    }

    const res = await laravelClient.get('/admin/estimations', { params })
    if (res.data.status === 'success') {
      estimations.value = res.data.data || []
      if (res.data.pagination) {
        currentPage.value = res.data.pagination.current_page
        lastPage.value = res.data.pagination.last_page
        totalRecords.value = res.data.pagination.total
      }
      if (res.data.stats) {
        stats.value = res.data.stats
      }
    }
  } catch (error: any) {
    console.error('Failed to load estimations:', error)
  } finally {
    isLoading.value = false
  }
}

// View details
const openDetail = (item: EstimationLead) => {
  selectedEstimation.value = item
  isDetailModalOpen.value = true
}

const closeDetail = () => {
  isDetailModalOpen.value = false
  selectedEstimation.value = null
}

// Single Delete handling
const requestDelete = (item: EstimationLead) => {
  itemToDelete.value = item
  isDeleteModalOpen.value = true
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  try {
    await laravelClient.delete(`/admin/estimations/${itemToDelete.value.id}`)
    noticeMessage.value = 'Data penawaran/estimasi berhasil dihapus.'
    selectedIds.value = selectedIds.value.filter(id => id !== itemToDelete.value?.id)
    fetchEstimations(currentPage.value)
  } catch (error: any) {
    console.error('Failed to delete estimation:', error)
  } finally {
    isDeleteModalOpen.value = false
    itemToDelete.value = null
  }
}

// Bulk Actions
const requestBulkDelete = () => {
  if (selectedIds.value.length === 0) return
  isBulkDeleteModalOpen.value = true
}

const confirmBulkDelete = async () => {
  if (selectedIds.value.length === 0) return
  isBulkDeleting.value = true
  try {
    const res = await laravelClient.post('/admin/estimations/bulk-delete', {
      ids: selectedIds.value
    })
    noticeMessage.value = res.data.message || `Sebanyak ${selectedIds.value.length} data penawaran berhasil dihapus.`
    selectedIds.value = []
    await fetchEstimations(currentPage.value)
  } catch (error: any) {
    console.error('Failed to bulk delete:', error)
    noticeMessage.value = error.response?.data?.message || 'Gagal menghapus data terpilih.'
  } finally {
    isBulkDeleting.value = false
    isBulkDeleteModalOpen.value = false
  }
}

const handleBulkStatus = async (status: 'inbound_cs' | 'completed' | 'follow_up') => {
  if (selectedIds.value.length === 0) return
  try {
    const res = await laravelClient.post('/admin/estimations/bulk-contact-status', {
      ids: selectedIds.value,
      status
    })
    noticeMessage.value = res.data.message || 'Status data penawaran berhasil diperbarui.'
    selectedIds.value = []
    await fetchEstimations(currentPage.value)
  } catch (error: any) {
    console.error('Failed to bulk update status:', error)
    noticeMessage.value = error.response?.data?.message || 'Gagal memperbarui status data terpilih.'
  }
}

// Order Modal state
const isOrderModalOpen = ref(false)
const orderModalItem = ref<EstimationLead | null>(null)
const orderForm = ref({
  sp_number: '',
  order_amount: ''
})
const isSubmittingOrder = ref(false)

const formatPriceInput = (val: any) => {
  if (val === undefined || val === null || val === '') return ''
  const clean = String(val).replace(/[^0-9]/g, '')
  if (!clean) return ''
  return new Intl.NumberFormat('id-ID').format(Number(clean))
}

const onOrderAmountInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  const raw = target.value.replace(/[^0-9]/g, '')
  if (!raw) {
    orderForm.value.order_amount = ''
    return
  }
  orderForm.value.order_amount = new Intl.NumberFormat('id-ID').format(Number(raw))
}

const openOrderModal = (item: EstimationLead) => {
  orderModalItem.value = item
  const rawAmount = item.order_amount || ''
  orderForm.value = {
    sp_number: item.sp_number || '',
    order_amount: formatPriceInput(rawAmount)
  }
  isOrderModalOpen.value = true
}

const closeOrderModal = () => {
  isOrderModalOpen.value = false
  orderModalItem.value = null
  orderForm.value = { sp_number: '', order_amount: '' }
}

// Send Quotation Email State & Handlers
const isSendEmailModalOpen = ref(false)
const emailTargetEstimation = ref<EstimationLead | null>(null)
const emailForm = ref({
  recipient_name: '',
  recipient_email: '',
  subject: '',
  custom_note: ''
})
const isSendingEmail = ref(false)

const openSendEmailModal = (item: EstimationLead) => {
  emailTargetEstimation.value = item
  emailForm.value = {
    recipient_name: item.user?.name || item.inputs?.client_name || 'Pelanggan Kencana',
    recipient_email: item.user?.email || '',
    subject: `[KENCANA] Rangkuman Estimasi & Penawaran Kebutuhan Material - ${item.title || 'Proyek Anda'}`,
    custom_note: ''
  }
  isSendEmailModalOpen.value = true
}

const handleSendEmail = async () => {
  if (!emailTargetEstimation.value) return
  if (!emailForm.value.recipient_email) {
    noticeMessage.value = 'Alamat email penerima wajib diisi.'
    return
  }

  isSendingEmail.value = true
  try {
    const res = await laravelClient.post(`/admin/estimations/${emailTargetEstimation.value.id}/send-email`, {
      recipient_name: emailForm.value.recipient_name,
      recipient_email: emailForm.value.recipient_email,
      subject: emailForm.value.subject,
      custom_note: emailForm.value.custom_note
    })

    if (res.data.status === 'success') {
      noticeMessage.value = res.data.message || 'Email penawaran berhasil dikirim ke pelanggan.'
      isSendEmailModalOpen.value = false
      await fetchEstimations(currentPage.value)
      if (selectedEstimation.value && selectedEstimation.value.id === emailTargetEstimation.value.id) {
        selectedEstimation.value = res.data.data
      }
    } else {
      noticeMessage.value = res.data.message || 'Gagal mengirim email.'
    }
  } catch (err: any) {
    noticeMessage.value = err.response?.data?.message || err.message || 'Gagal mengirim email penawaran.'
  } finally {
    isSendingEmail.value = false
  }
}

const handleStatusChange = async (item: EstimationLead, event: Event) => {
  const selectEl = event.target as HTMLSelectElement
  const newStatus = selectEl.value

  if (newStatus === 'order') {
    selectEl.value = item.contact_status || 'inbound_cs'
    openOrderModal(item)
    return
  }

  await setItemStatus(item, newStatus)
}

const submitOrder = async () => {
  if (!orderModalItem.value) return
  if (!orderForm.value.sp_number.trim()) {
    alert('Nomor SP wajib diisi!')
    return
  }
  if (!orderForm.value.order_amount.trim()) {
    alert('Angka wajib diisi!')
    return
  }

  isSubmittingOrder.value = true
  try {
    const res = await laravelClient.patch(`/admin/estimations/${orderModalItem.value.id}/contact-status`, {
      status: 'order',
      sp_number: orderForm.value.sp_number.trim(),
      order_amount: orderForm.value.order_amount.trim()
    })

    if (res.data.status === 'success') {
      const updatedData = res.data.data
      orderModalItem.value.contact_status = updatedData.contact_status
      orderModalItem.value.sp_number = updatedData.sp_number
      orderModalItem.value.order_amount = updatedData.order_amount
      orderModalItem.value.contacted_at = updatedData.contacted_at
      orderModalItem.value.contacted_by_user = updatedData.contacted_by_user

      if (selectedEstimation.value && selectedEstimation.value.id === orderModalItem.value.id) {
        selectedEstimation.value.contact_status = updatedData.contact_status
        selectedEstimation.value.sp_number = updatedData.sp_number
        selectedEstimation.value.order_amount = updatedData.order_amount
        selectedEstimation.value.contacted_at = updatedData.contacted_at
        selectedEstimation.value.contacted_by_user = updatedData.contacted_by_user
      }

      noticeMessage.value = `Status berhasil diubah menjadi Order dengan No. SP: ${updatedData.sp_number}`
      closeOrderModal()
      fetchEstimations(currentPage.value)
    }
  } catch (error: any) {
    console.error('Failed to submit order:', error)
    alert(error.response?.data?.message || 'Gagal menyimpan data order.')
  } finally {
    isSubmittingOrder.value = false
  }
}

const PIC_BADGE_COLORS = [
  'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-900/30 dark:text-pink-300 dark:border-pink-800',
  'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800',
  'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-300 dark:border-cyan-800',
  'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
  'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800',
  'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800',
]

const picBadgeClass = (name?: string | null) => {
  if (!name) return PIC_BADGE_COLORS[0]
  const lower = name.toLowerCase()
  if (lower.includes('adel')) return PIC_BADGE_COLORS[0]
  if (lower.includes('wawa')) return PIC_BADGE_COLORS[1]
  if (lower.includes('acha')) return PIC_BADGE_COLORS[2]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return PIC_BADGE_COLORS[hash % PIC_BADGE_COLORS.length]
}

const claimingId = ref<number | null>(null)

const claimEstimation = async (item: EstimationLead) => {
  claimingId.value = item.id
  try {
    const res = await laravelClient.post(`/admin/estimations/${item.id}/claim`)
    if (res.data?.status === 'success' && res.data?.data) {
      item.contacted_at = res.data.data.contacted_at
      item.contacted_by = res.data.data.contacted_by
      item.contacted_by_user = res.data.data.contacted_by_user
      noticeMessage.value = 'Pekerjaan berhasil diambil.'
    }
  } catch (error: any) {
    noticeMessage.value = error?.response?.data?.message || 'Gagal mengambil pekerjaan.'
    fetchEstimations(currentPage.value)
  } finally {
    claimingId.value = null
  }
}

// Change status directly on item
const setItemStatus = async (item: EstimationLead, newStatus: string) => {
  try {
    const res = await laravelClient.patch(`/admin/estimations/${item.id}/contact-status`, {
      status: newStatus
    })
    if (res.data.status === 'success') {
      item.contact_status = res.data.data.contact_status
      item.contacted_at = res.data.data.contacted_at
      item.contacted_by_user = res.data.data.contacted_by_user
      noticeMessage.value = res.data.message || 'Status penawaran berhasil diperbarui.'
      fetchEstimations(currentPage.value)
    }
  } catch (error: any) {
    console.error('Failed to update status:', error)
  }
}

// Formatters
const formatDate = (dateString?: string | null) => {
  if (!dateString) return '-'
  const d = new Date(dateString)
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatNumber = (num?: number) => {
  if (num === undefined || num === null) return '0'
  return new Intl.NumberFormat('id-ID').format(num)
}

const formatCurrency = (val?: number) => {
  if (!val) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

const cleanPhone = (phone?: string) => {
  if (!phone) return ''
  let cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  } else if (!cleaned.startsWith('62') && cleaned.length >= 8) {
    cleaned = '62' + cleaned
  }
  return cleaned
}

// Polite, Safe WhatsApp Link for Admin Website (Avoid double-handling)
const getAdminWhatsAppLink = (item: EstimationLead) => {
  const phone = item.inputs?.client_phone || item.user?.phone
  if (!phone) return ''
  const phoneFormatted = cleanPhone(phone)

  // Customer Name Greeting
  const rawCustomerName = (item.inputs?.client_name || item.user?.name || '').trim()
  const cleanCustomerName = rawCustomerName.replace(/^(bapak|ibu|pak|bu)\s+/i, '').trim()
  const greeting = cleanCustomerName ? `Halo Bapak/Ibu ${cleanCustomerName} 👋` : 'Halo Bapak/Ibu 👋'

  // Ticket Code
  const rawTicket = item.ticket_code || `EST-${String(item.id).padStart(5, '0')}`
  const ticket = rawTicket.startsWith('#') ? rawTicket : `#${rawTicket}`

  // Material category label
  const materialTypeMap: Record<string, string> = {
    rangkaAtap: 'Rangka Atap',
    kebutuhanAtap: 'Penutup Atap',
    paraPara: 'Plafon Para-Para',
    furing: 'Furing Plafon'
  }
  const materialCategory = materialTypeMap[item.calculation_type] || typeBadges[item.calculation_type]?.label || item.calculation_type || 'Baja Ringan'

  const text = `${greeting}\n\nNo. Tiket: ${ticket}\n\nTerima kasih telah menggunakan Kalkulator KENCANA dan mengajukan permintaan penawaran material ${materialCategory}.\n\nSaya [.....] dari KENCANA, siap membantu menindaklanjuti kebutuhan Anda, mulai dari informasi harga dan ketersediaan material hingga konsultasi teknis jika diperlukan.\n\nAgar penawaran lebih sesuai, mohon informasikan lokasi proyek jika belum tercantum pada data estimasi. Jika memiliki gambar kerja atau membutuhkan analisis melalui layanan MaxiCAD, Anda juga dapat mengirimkannya melalui chat ini.\n\nTerima kasih telah mempercayakan kebutuhan baja ringan Anda kepada KENCANA. Saya siap membantu Anda dalam proses selanjutnya. 🙏`

  return `https://api.whatsapp.com/send/?phone=${phoneFormatted}&text=${encodeURIComponent(text)}`
}

// Action button to contact via WhatsApp safely
const handleAdminWhatsAppContact = async (item: EstimationLead) => {
  const waUrl = getAdminWhatsAppLink(item)
  if (!waUrl) return

  // Update status to follow_up or escalated
  if (item.contact_status === 'inbound_cs' || item.contact_status === 'pending') {
    await setItemStatus(item, 'follow_up')
  }

  if (typeof window !== 'undefined') {
    window.open(waUrl, '_blank')
  }

  const clientName = item.inputs?.client_name || item.user?.name || 'Pemohon'
  noticeMessage.value = `Membuka WhatsApp untuk konfirmasi follow-up dengan "${clientName}".`
}

// Export Helpers
const getActiveFilterParams = (useSelectedOnly = false) => {
  const params: Record<string, any> = {}
  if (useSelectedOnly && selectedIds.value.length > 0) {
    params.ids = selectedIds.value
    return params
  }

  if (search.value.trim()) {
    params.search = search.value.trim()
  }
  if (selectedType.value !== 'all') {
    params.calculation_type = selectedType.value
  }
  if (selectedSource.value !== 'all') {
    params.source = selectedSource.value
  }
  if (selectedContactStatus.value !== 'all') {
    params.contact_status = selectedContactStatus.value
  }
  if (selectedDatePreset.value !== 'all') {
    if (selectedDatePreset.value === 'custom') {
      if (dateFrom.value) params.date_from = dateFrom.value
      if (dateTo.value) params.date_to = dateTo.value
    } else {
      params.date_preset = selectedDatePreset.value
    }
  } else {
    if (dateFrom.value) params.date_from = dateFrom.value
    if (dateTo.value) params.date_to = dateTo.value
  }

  return params
}

const handleExportExcel = async (useSelectedOnly = false) => {
  isExporting.value = true
  isExportDropdownOpen.value = false
  try {
    const params = getActiveFilterParams(useSelectedOnly)
    const data = await estimationService.getExportData(params)

    if (!data || data.length === 0) {
      noticeMessage.value = 'Tidak ada data penawaran yang memenuhi kriteria ekspor.'
      return
    }

    const dateStr = new Date().toISOString().slice(0, 10)
    const suffix = useSelectedOnly ? 'terpilih' : (hasActiveFilters.value ? 'terfilter' : 'semua')
    const filename = 'kencana-leads-estimasi-' + suffix + '-' + dateStr + '.xlsx'

    estimationService.exportToExcel(data, filename)
    noticeMessage.value = 'Berhasil mengekspor ' + data.length + ' data leads penawaran ke file Excel (.xlsx).'
  } catch (err: any) {
    console.error('Export Excel failed:', err)
    noticeMessage.value = err?.response?.data?.message || err?.message || 'Gagal mengekspor data ke Excel.'
  } finally {
    isExporting.value = false
  }
}

const handleExportCsv = async (useSelectedOnly = false) => {
  isExporting.value = true
  isExportDropdownOpen.value = false
  try {
    const params = getActiveFilterParams(useSelectedOnly)
    const blob = await estimationService.exportCsvStream(params)

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const dateStr = new Date().toISOString().slice(0, 10)
    const suffix = useSelectedOnly ? 'terpilih' : (hasActiveFilters.value ? 'terfilter' : 'semua')
    link.setAttribute('download', 'kencana-leads-estimasi-' + suffix + '-' + dateStr + '.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    noticeMessage.value = 'File CSV leads penawaran berhasil diunduh.'
  } catch (err: any) {
    console.error('Export CSV failed:', err)
    noticeMessage.value = 'Gagal mengekspor data ke file CSV.'
  } finally {
    isExporting.value = false
  }
}

const closeDropdownOnClickOutside = (e: MouseEvent) => {
  if (isExportDropdownOpen.value && exportDropdownRef.value && !exportDropdownRef.value.contains(e.target as Node)) {
    isExportDropdownOpen.value = false
  }
}

onMounted(() => {
  fetchEstimations(1)
  if (typeof window !== 'undefined') {
    window.addEventListener('click', closeDropdownOnClickOutside)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('click', closeDropdownOnClickOutside)
  }
})
</script>

<template>
  <div class="space-y-5">
    <!-- Page Header -->
    <PageHeader 
      title="Estimasi &amp; Penawaran" 
      subtitle="Data leads penawaran harga &amp; kalkulasi kebutuhan material member website"
      :total-count="totalRecords" 
      total-label="Leads"
    >
      <template #right>
        <div class="flex items-center space-x-2">
          <!-- Export Excel Button & Dropdown -->
          <div ref="exportDropdownRef" class="relative">
            <div class="inline-flex rounded-md overflow-hidden border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium">
              <button
                type="button"
                @click="handleExportExcel(false)"
                :disabled="isExporting || totalRecords === 0"
                class="py-1.5 px-3 flex items-center space-x-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                title="Ekspor data leads penawaran ke file Excel (.xlsx)"
              >
                <FileSpreadsheet class="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" :class="{ 'animate-bounce': isExporting }" />
                <span>{{ isExporting ? 'Mengekspor...' : 'Export Excel' }}</span>
              </button>
              <button
                type="button"
                @click="isExportDropdownOpen = !isExportDropdownOpen"
                :disabled="isExporting || totalRecords === 0"
                class="px-1.5 border-l border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer disabled:opacity-60"
                title="Pilihan Format Ekspor"
              >
                <ChevronDown class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Export Dropdown Menu -->
            <div
              v-if="isExportDropdownOpen"
              class="absolute right-0 mt-1 w-60 bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-gray-200 dark:border-slate-800 py-1.5 z-50 text-xs text-gray-700 dark:text-slate-300 animate-in fade-in duration-100"
            >
              <div class="px-3 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Format Ekspor
              </div>
              <button
                type="button"
                @click="handleExportExcel(false)"
                class="w-full text-left px-3 py-2 hover:bg-emerald-50 hover:text-emerald-900 flex items-center justify-between cursor-pointer dark:hover:bg-emerald-950/60"
              >
                <div class="flex items-center space-x-2">
                  <FileSpreadsheet class="w-4 h-4 text-emerald-600" />
                  <div>
                    <div class="font-semibold">Excel (.xlsx)</div>
                    <div class="text-xs text-gray-500 dark:text-slate-400">Terfilter ({{ totalRecords }})</div>
                  </div>
                </div>
                <span class="text-xs font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-semibold dark:bg-emerald-950/60 dark:text-emerald-300">XLSX</span>
              </button>

              <button
                v-if="selectedIds.length > 0"
                type="button"
                @click="handleExportExcel(true)"
                class="w-full text-left px-3 py-2 hover:bg-blue-50 hover:text-blue-900 flex items-center justify-between cursor-pointer border-t border-gray-100"
              >
                <div class="flex items-center space-x-2">
                  <CheckSquare class="w-4 h-4 text-blue-600" />
                  <div>
                    <div class="font-semibold">Excel Terpilih (.xlsx)</div>
                    <div class="text-xs text-gray-500 dark:text-slate-400">{{ selectedIds.length }} dipilih</div>
                  </div>
                </div>
                <span class="text-xs font-mono bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-semibold dark:bg-blue-950/60 dark:text-blue-300">{{ selectedIds.length }}</span>
              </button>

              <button
                type="button"
                @click="handleExportCsv(false)"
                class="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center justify-between cursor-pointer border-t border-gray-100 dark:hover:bg-slate-800 dark:border-slate-800"
              >
                <div class="flex items-center space-x-2">
                  <Download class="w-4 h-4 text-gray-600 dark:text-slate-300" />
                  <div>
                    <div class="font-semibold">CSV (.csv)</div>
                    <div class="text-xs text-gray-500 dark:text-slate-400">Ekspor cepat</div>
                  </div>
                </div>
                <span class="text-xs font-mono bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded font-semibold dark:bg-slate-800 dark:text-slate-300">CSV</span>
              </button>
            </div>
          </div>

          <!-- Refresh Button -->
          <button
            type="button"
            @click="fetchEstimations(currentPage)"
            :disabled="isLoading"
            class="wp-btn-secondary text-xs py-1.5 px-3 flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
            title="Segarkan data"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
            <span>Refresh</span>
          </button>
        </div>
      </template>
    </PageHeader>

    <!-- Admin Notice -->
    <AdminNotice 
      v-if="noticeMessage"
      :message="noticeMessage" 
      type="success" 
      @dismiss="noticeMessage = null" 
    />

    <!-- Summary Statistics Grid (Coordinated between Halo KENCANA & Admin) -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <!-- Total Penawaran -->
      <div 
        @click="resetFilters"
        class="bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/80 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center space-x-3 cursor-pointer transition-all"
        title="Klik untuk reset filter ke semua data"
      >
        <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <Calculator class="w-4 h-4" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">
            {{ (selectedDatePreset !== 'all' || hasActiveFilters) ? 'Leads Terfilter' : 'Total Leads' }}
          </div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {{ stats.total }}
            <span v-if="stats.all_time_total && stats.all_time_total !== stats.total" class="text-xs font-normal text-slate-400">
              / {{ stats.all_time_total }}
            </span>
          </div>
        </div>
      </div>

      <!-- Dialihkan ke Halo KENCANA (Bola ada di Halo KENCANA WA) -->
      <div 
        @click="selectedContactStatus = 'inbound_cs'; fetchEstimations(1)"
        class="bg-white dark:bg-slate-900 p-3.5 rounded-lg border flex items-center space-x-3 cursor-pointer transition-all"
        :class="selectedContactStatus === 'inbound_cs' 
          ? 'border-[#C8102E] ring-1 ring-[#C8102E]/25' 
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'"
        title="User sedang chat dengan Tim Halo KENCANA di WhatsApp 0811-3115-8000"
      >
        <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <PhoneForwarded class="w-4 h-4" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Di Halo KENCANA</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ stats.inbound_cs || 0 }}</div>
        </div>
      </div>

      <!-- Selesai Ditangani Halo KENCANA -->
      <div 
        @click="selectedContactStatus = 'completed'; fetchEstimations(1)"
        class="bg-white dark:bg-slate-900 p-3.5 rounded-lg border flex items-center space-x-3 cursor-pointer transition-all"
        :class="selectedContactStatus === 'completed' 
          ? 'border-[#C8102E] ring-1 ring-[#C8102E]/25' 
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'"
        title="Konsultasi selesai ditangani oleh tim Halo KENCANA"
      >
        <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-4 h-4" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Selesai Halo KENCANA</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ (stats.completed || 0) + (stats.contacted || 0) }}</div>
        </div>
      </div>

      <!-- Perlu Follow-up Tambahan -->
      <div 
        @click="selectedContactStatus = 'follow_up'; fetchEstimations(1)"
        class="bg-white dark:bg-slate-900 p-3.5 rounded-lg border flex items-center space-x-3 cursor-pointer transition-all"
        :class="selectedContactStatus === 'follow_up' 
          ? 'border-[#C8102E] ring-1 ring-[#C8102E]/25' 
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'"
        title="User belum respon Halo KENCANA, perlu follow-up konfirmasi dari tim admin"
      >
        <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <ArrowRightCircle class="w-4 h-4" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Perlu Follow-up</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ stats.follow_up || 0 }}</div>
        </div>
      </div>

      <!-- Order -->
      <div 
        @click="selectedContactStatus = 'order'; fetchEstimations(1)"
        class="bg-white dark:bg-slate-900 p-3.5 rounded-lg border flex items-center space-x-3 cursor-pointer transition-all"
        :class="selectedContactStatus === 'order' 
          ? 'border-[#C8102E] ring-1 ring-[#C8102E]/25' 
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'"
        title="Pesanan telah diproses dengan Nomor SP dan Angka"
      >
        <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <ShoppingCart class="w-4 h-4" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Order</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ stats.order || 0 }}</div>
        </div>
      </div>
    </div>

    <!-- Kategori Perhitungan Estimasi (1-Click Interactive Filter) -->
    <div class="bg-white dark:bg-slate-900 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2.5">
      <div class="flex items-center justify-between text-xs">
        <div class="flex items-center space-x-2">
          <span class="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5" title="Klik kartu untuk filter tabel">
            <Layers class="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>Kategori Estimasi</span>
          </span>
        </div>
        <div v-if="selectedType !== 'all'" class="flex items-center space-x-1.5">
          <span class="px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
            {{ typeBadges[selectedType]?.label || selectedType }}
          </span>
          <button
            @click="toggleTypeFilter('all')"
            class="text-xs text-red-600 hover:underline cursor-pointer font-medium"
          >
            Hapus
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <!-- Rangka Atap -->
        <div
          @click="toggleTypeFilter('rangkaAtap')"
          class="p-3 rounded-lg border transition-all cursor-pointer relative shadow-xs flex items-center space-x-3"
          :class="selectedType === 'rangkaAtap' 
            ? 'bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20' 
            : 'bg-slate-50/60 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-blue-50/20 dark:hover:bg-slate-800'"
          title="Filter kategori Rangka Atap"
        >
          <div 
            class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors shadow-xs"
            :class="selectedType === 'rangkaAtap' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60'"
          >
            <Layers class="w-5 h-5" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-semibold text-gray-600 dark:text-slate-300 truncate">Rangka Atap</div>
            <div class="text-lg font-semibold font-mono text-gray-900 dark:text-white leading-tight">
              {{ stats.rangkaAtap || 0 }}
              <span class="text-xs font-normal text-gray-400">leads</span>
            </div>
            <div class="text-xs text-gray-400 truncate">Kanal C &amp; Reng</div>
          </div>
          <div v-if="selectedType === 'rangkaAtap'" class="absolute top-2 right-2">
            <span class="w-2 h-2 rounded-full bg-blue-600 inline-block animate-pulse"></span>
          </div>
        </div>

        <!-- Penutup Atap -->
        <div
          @click="toggleTypeFilter('kebutuhanAtap')"
          class="p-3 rounded-lg border transition-all cursor-pointer relative shadow-xs flex items-center space-x-3"
          :class="selectedType === 'kebutuhanAtap' 
            ? 'bg-emerald-50/90 border-emerald-500 ring-2 ring-emerald-500/20' 
            : 'bg-slate-50/60 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-500 hover:bg-emerald-50/20 dark:hover:bg-slate-800'"
          title="Filter kategori Penutup Atap"
        >
          <div 
            class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors shadow-xs"
            :class="selectedType === 'kebutuhanAtap' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60'"
          >
            <Sparkles class="w-5 h-5" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-semibold text-gray-600 dark:text-slate-300 truncate">Penutup Atap</div>
            <div class="text-lg font-semibold font-mono text-gray-900 dark:text-white leading-tight">
              {{ stats.kebutuhanAtap || 0 }}
              <span class="text-xs font-normal text-gray-400">leads</span>
            </div>
            <div class="text-xs text-gray-400 truncate">Genteng &amp; Spandek</div>
          </div>
          <div v-if="selectedType === 'kebutuhanAtap'" class="absolute top-2 right-2">
            <span class="w-2 h-2 rounded-full bg-emerald-600 inline-block animate-pulse"></span>
          </div>
        </div>

        <!-- Plafon Para-Para -->
        <div
          @click="toggleTypeFilter('paraPara')"
          class="p-3 rounded-lg border transition-all cursor-pointer relative shadow-xs flex items-center space-x-3"
          :class="selectedType === 'paraPara' 
            ? 'bg-purple-50/90 border-purple-500 ring-2 ring-purple-500/20' 
            : 'bg-slate-50/60 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-500 hover:bg-purple-50/20 dark:hover:bg-slate-800'"
          title="Filter kategori Plafon Para-Para"
        >
          <div 
            class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors shadow-xs"
            :class="selectedType === 'paraPara' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-900/60'"
          >
            <Calculator class="w-5 h-5" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-semibold text-gray-600 dark:text-slate-300 truncate">Plafon Para-Para</div>
            <div class="text-lg font-semibold font-mono text-gray-900 dark:text-white leading-tight">
              {{ stats.paraPara || 0 }}
              <span class="text-xs font-normal text-gray-400">leads</span>
            </div>
            <div class="text-xs text-gray-400 truncate">Hollow Plafon</div>
          </div>
          <div v-if="selectedType === 'paraPara'" class="absolute top-2 right-2">
            <span class="w-2 h-2 rounded-full bg-purple-600 inline-block animate-pulse"></span>
          </div>
        </div>

        <!-- Rangka Plafon Furing -->
        <div
          @click="toggleTypeFilter('furing')"
          class="p-3 rounded-lg border transition-all cursor-pointer relative shadow-xs flex items-center space-x-3"
          :class="selectedType === 'furing' 
            ? 'bg-amber-50/90 border-amber-500 ring-2 ring-amber-500/20' 
            : 'bg-slate-50/60 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700 hover:border-amber-300 dark:hover:border-amber-500 hover:bg-amber-50/20 dark:hover:bg-slate-800'"
          title="Filter kategori Rangka Furing"
        >
          <div 
            class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors shadow-xs"
            :class="selectedType === 'furing' ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/60'"
          >
            <FileSpreadsheet class="w-5 h-5" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-semibold text-gray-600 dark:text-slate-300 truncate">Rangka Furing</div>
            <div class="text-lg font-semibold font-mono text-gray-900 dark:text-white leading-tight">
              {{ stats.furing || 0 }}
              <span class="text-xs font-normal text-gray-400">leads</span>
            </div>
            <div class="text-xs text-gray-400 truncate">Sistem Plafon Furing</div>
          </div>
          <div v-if="selectedType === 'furing'" class="absolute top-2 right-2">
            <span class="w-2 h-2 rounded-full bg-amber-600 inline-block animate-pulse"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters & Search Toolbar -->
    <div class="bg-white dark:bg-slate-900 p-3.5 border border-wp-border dark:border-slate-800 rounded-lg shadow-xs space-y-3 text-xs">
      <div class="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
        <!-- Search bar (support Ticket ID, Name, Phone, Email, Title) -->
        <div class="flex items-center space-x-2 flex-1 max-w-lg">
          <div class="relative flex-1">
            <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              v-model="search"
              @keyup.enter="fetchEstimations(1)"
              type="text"
              placeholder="Cari tiket, pemohon, WA, judul..."
              class="w-full pl-8 pr-3 py-1.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] outline-none"
            />
          </div>
          <button
            @click="fetchEstimations(1)"
            class="wp-btn-secondary py-1.5 px-3 cursor-pointer shrink-0 font-medium"
          >
            Cari
          </button>
        </div>

        <!-- Filter Dropdowns Row -->
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Status Koordinasi Filter -->
          <select
            v-model="selectedContactStatus"
            @change="fetchEstimations(1)"
            title="Filter Status"
            class="border border-gray-300 dark:border-slate-700 rounded px-2.5 py-1.5 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 outline-none focus:border-[#2271b1] cursor-pointer font-medium"
          >
            <option value="all">Semua Status ({{ stats.total || 0 }})</option>
            <option value="inbound_cs">📱 Halo KENCANA ({{ stats.inbound_cs || 0 }})</option>
            <option value="completed">✓ Selesai Halo KENCANA ({{ (stats.completed || 0) + (stats.contacted || 0) }})</option>
            <option value="follow_up">🔄 Follow-up ({{ stats.follow_up || 0 }})</option>
            <option value="order">🛒 Order ({{ stats.order || 0 }})</option>
          </select>

          <!-- Kategori Filter -->
          <select
            v-model="selectedType"
            @change="fetchEstimations(1)"
            title="Filter Kategori"
            class="border border-gray-300 dark:border-slate-700 rounded px-2.5 py-1.5 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 outline-none focus:border-[#2271b1] cursor-pointer"
          >
            <option value="all">Semua Kategori ({{ stats.total || 0 }})</option>
            <option value="rangkaAtap">Rangka Atap ({{ stats.rangkaAtap || 0 }})</option>
            <option value="kebutuhanAtap">Penutup Atap ({{ stats.kebutuhanAtap || 0 }})</option>
            <option value="paraPara">Para-Para ({{ stats.paraPara || 0 }})</option>
            <option value="furing">Furing Plafon ({{ stats.furing || 0 }})</option>
          </select>

          <!-- Sumber Info Filter with Exact Counts -->
          <select
            v-model="selectedSource"
            @change="fetchEstimations(1)"
            title="Filter Sumber"
            class="border border-gray-300 dark:border-slate-700 rounded px-2.5 py-1.5 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 outline-none focus:border-[#2271b1] cursor-pointer font-medium"
          >
            <option value="all">Semua Sumber ({{ stats.total || 0 }})</option>
            <option v-for="src in referralSources" :key="src" :value="src">
              {{ src }} ({{ stats.sources?.[src] ?? 0 }})
            </option>
          </select>

          <!-- Tanggal Preset Filter -->
          <select
            v-model="selectedDatePreset"
            @change="() => { if (selectedDatePreset !== 'custom') { dateFrom = ''; dateTo = ''; } fetchEstimations(1); }"
            title="Filter Tanggal"
            class="border border-gray-300 dark:border-slate-700 rounded px-2.5 py-1.5 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 outline-none focus:border-[#2271b1] cursor-pointer"
          >
            <option value="all">Semua Waktu</option>
            <option value="today">Hari Ini</option>
            <option value="yesterday">Kemarin</option>
            <option value="this_week">Minggu Ini</option>
            <option value="this_month">Bulan Ini</option>
            <option value="last_30_days">30 Hari Terakhir</option>
            <option value="custom">Rentang Tanggal...</option>
          </select>

          <!-- Reset Filter Button -->
          <button
            v-if="hasActiveFilters"
            @click="resetFilters"
            class="px-2.5 py-1.5 text-gray-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 bg-gray-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 rounded border border-gray-200 dark:border-slate-700 transition-colors flex items-center gap-1 cursor-pointer font-medium"
            title="Reset semua filter"
          >
            <RotateCcw class="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <!-- Quick Sumber Filter Chips with dynamic counts -->
      <div class="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-gray-100 dark:border-slate-800">
        <button
          type="button"
          @click="toggleSourceFilter('all')"
          class="px-2.5 py-1 rounded-full text-xs transition-all cursor-pointer flex items-center space-x-1.5"
          :class="selectedSource === 'all' 
            ? 'bg-gray-900 dark:bg-slate-700 text-white shadow-xs font-semibold' 
            : 'bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-750 text-gray-700 dark:text-slate-300 font-medium'"
        >
          <span>Semua Sumber</span>
          <span 
            class="px-1.5 py-0.5 rounded-full text-xs font-mono font-semibold" 
            :class="selectedSource === 'all' ? 'bg-gray-700 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300'"
          >
            {{ stats.total || 0 }}
          </span>
        </button>

        <button
          v-for="src in referralSources"
          :key="src"
          type="button"
          @click="toggleSourceFilter(src)"
          class="px-2.5 py-1 rounded-full text-xs transition-all cursor-pointer flex items-center space-x-1.5"
          :class="selectedSource === src 
            ? 'bg-[#2271b1] text-white shadow-xs font-semibold ring-2 ring-blue-300 dark:ring-blue-800' 
            : ((stats.sources?.[src] ?? 0) > 0 
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 font-medium' 
              : 'bg-gray-50 dark:bg-slate-800 text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-750 border border-gray-200/60 dark:border-slate-700')"
        >
          <span>{{ src }}</span>
          <span 
            class="px-1.5 py-0.5 rounded-full text-xs font-mono"
            :class="selectedSource === src 
              ? 'bg-blue-800 text-white font-semibold' 
              : ((stats.sources?.[src] ?? 0) > 0 ? 'bg-blue-200/80 dark:bg-blue-900/80 text-blue-950 dark:text-blue-200 font-semibold' : 'bg-gray-200/50 dark:bg-slate-700/80 text-gray-400 dark:text-slate-400')"
          >
            {{ stats.sources?.[src] ?? 0 }}
          </span>
        </button>
      </div>

      <!-- Custom Date Range Row -->
      <div 
        v-if="selectedDatePreset === 'custom'" 
        class="pt-2.5 border-t border-gray-100 flex flex-wrap items-center gap-3 bg-slate-50/70 p-2.5 rounded-md dark:bg-slate-800/60 dark:border-slate-800"
      >
        <div class="flex items-center space-x-1.5">
          <span class="text-gray-500 dark:text-slate-400 font-medium">Dari:</span>
          <input
            v-model="dateFrom"
            @change="fetchEstimations(1)"
            type="date"
            class="border border-gray-300 dark:border-slate-700 rounded px-2.5 py-1 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 outline-none focus:border-[#2271b1]"
          />
        </div>
        <div class="flex items-center space-x-1.5">
          <span class="text-gray-500 dark:text-slate-400 font-medium">Sampai:</span>
          <input
            v-model="dateTo"
            @change="fetchEstimations(1)"
            type="date"
            class="border border-gray-300 dark:border-slate-700 rounded px-2.5 py-1 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 outline-none focus:border-[#2271b1]"
          />
        </div>
        <button
          @click="fetchEstimations(1)"
          class="wp-btn-primary py-1 px-3 text-xs cursor-pointer"
        >
          Terapkan
        </button>
      </div>
    </div>

    <!-- Estimations Data Table Card -->
    <div class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded shadow-xs overflow-hidden">
      <!-- Bulk Actions Toolbar (Shown when rows are selected) -->
      <div 
        v-if="selectedIds.length > 0" 
        class="bg-blue-50 border-b border-blue-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs animate-in fade-in duration-150"
      >
        <div class="flex items-center space-x-2 text-blue-900 font-semibold dark:text-blue-300">
          <CheckSquare class="w-4 h-4 text-blue-600" />
          <span>{{ selectedIds.length }} dipilih</span>
        </div>
        <div class="flex items-center space-x-2">
          <!-- Bulk Export Excel -->
          <button
            type="button"
            @click="handleExportExcel(true)"
            :disabled="isExporting"
            class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium flex items-center gap-1 shadow-xs cursor-pointer transition-colors disabled:opacity-60"
            title="Ekspor data terpilih ke file Excel (.xlsx)"
          >
            <FileSpreadsheet class="w-3.5 h-3.5" :class="{ 'animate-bounce': isExporting }" />
            <span>{{ isExporting ? 'Mengekspor...' : `Export Excel (${selectedIds.length})` }}</span>
          </button>

          <!-- Bulk Mark Selesai Halo KENCANA -->
          <button
            @click="handleBulkStatus('completed')"
            class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium flex items-center gap-1 shadow-xs cursor-pointer transition-colors"
            title="Tandai selesai ditangani Halo KENCANA"
          >
            <CheckCircle2 class="w-3.5 h-3.5" />
            <span>Tandai Selesai</span>
          </button>
          <!-- Bulk Delete -->
          <button
            @click="requestBulkDelete"
            class="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-medium flex items-center gap-1 shadow-xs cursor-pointer transition-colors"
            title="Hapus data terpilih"
          >
            <Trash2 class="w-3.5 h-3.5" />
            <span>Hapus ({{ selectedIds.length }})</span>
          </button>
          <!-- Clear Selection -->
          <button
            @click="selectedIds = []"
            class="px-2 py-1 text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded cursor-pointer"
          >
            Batal
          </button>
        </div>
      </div>

      <div class="overflow-x-auto min-h-[300px]">
        <table class="w-full text-left border-collapse text-xs">
          <thead class="bg-gray-50 dark:bg-slate-800/80 border-b border-wp-border dark:border-slate-800 text-gray-700 dark:text-slate-300 select-none">
            <tr>
              <!-- Checkbox Select All -->
              <th class="w-10 px-3 py-2.5 text-center">
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  :indeterminate.prop="isSomeSelected"
                  @change="toggleSelectAll"
                  class="rounded border-gray-300 text-[#2271b1] focus:ring-[#2271b1] cursor-pointer w-4 h-4 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                  title="Pilih Semua di Halaman Ini"
                />
              </th>
              <th class="px-3 py-2.5 font-semibold">Tiket</th>
              <th class="px-4 py-2.5 font-semibold">Pemohon</th>
              <th class="px-4 py-2.5 font-semibold">Status</th>
              <th class="px-3 py-2.5 font-semibold">Kategori</th>
              <th class="px-4 py-2.5 font-semibold">Judul &amp; Sumber</th>
              <th class="px-4 py-2.5 font-semibold">Material</th>
              <th class="px-4 py-2.5 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-slate-800">
            <!-- Loading Row -->
            <tr v-if="isLoading">
              <td colspan="8" class="px-4 py-12 text-center text-gray-500 dark:text-slate-400">
                <div class="inline-block w-6 h-6 border-2 border-[#2271b1] border-t-transparent rounded-full animate-spin mb-2"></div>
                <div>Memuat data...</div>
              </td>
            </tr>

            <!-- Empty Row -->
            <tr v-else-if="estimations.length === 0">
              <td colspan="8" class="px-4 py-12 text-center text-gray-400 space-y-2">
                <Calculator class="w-10 h-10 text-gray-300 mx-auto" />
                <div class="font-medium text-gray-600 dark:text-slate-300">Tidak ada data estimasi.</div>
              </td>
            </tr>

            <!-- Data Rows -->
            <tr 
              v-else 
              v-for="item in estimations" 
              :key="item.id" 
              class="hover:bg-blue-50/30 dark:hover:bg-slate-800/60 transition-colors"
              :class="{ 'bg-blue-50/20 dark:bg-blue-950/30': selectedIds.includes(item.id) }"
            >
              <!-- Row Checkbox -->
              <td class="w-10 px-3 py-3 text-center">
                <input
                  type="checkbox"
                  :value="item.id"
                  v-model="selectedIds"
                  class="rounded border-gray-300 text-[#2271b1] focus:ring-[#2271b1] cursor-pointer w-4 h-4 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
              </td>

              <!-- Ticket & Date -->
              <td class="px-3 py-3 whitespace-nowrap text-gray-500 font-mono text-xs dark:text-slate-400">
                <div class="space-y-1">
                  <!-- Ticket Badge -->
                  <div class="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold border border-slate-200 dark:border-slate-700">
                    #{{ item.ticket_code || `EST-${String(item.id).padStart(5, '0')}` }}
                  </div>
                  <div class="flex items-center space-x-1 text-gray-400">
                    <Calendar class="w-3 h-3 shrink-0" />
                    <span>{{ formatDate(item.created_at) }}</span>
                  </div>
                </div>
              </td>

              <!-- Member User / Contact -->
              <td class="px-4 py-3 min-w-[190px]">
                <div class="space-y-0.5">
                  <div class="font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-1.5">
                    <User class="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{{ item.inputs?.client_name || item.user?.name || item.user?.username || 'Member' }}</span>
                  </div>
                  <div v-if="item.inputs?.client_phone || item.user?.phone" class="text-xs text-gray-600 dark:text-slate-300 flex items-center gap-1 font-mono">
                    <Phone class="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>{{ item.inputs?.client_phone || item.user?.phone }}</span>
                  </div>
                  <div v-if="item.user?.email" class="text-xs text-gray-400 dark:text-slate-400 flex items-center gap-1">
                    <Mail class="w-3 h-3 text-gray-400 shrink-0" />
                    <span>{{ item.user.email }}</span>
                  </div>
                </div>
              </td>

              <!-- Follow-up Status with Quick Dropdown -->
              <td class="px-4 py-3 min-w-[215px]">
                <div class="space-y-1">
                  <!-- Status Selector Dropdown -->
                  <select
                    :value="item.contact_status || 'inbound_cs'"
                    @change="(e) => handleStatusChange(item, e)"
                    class="text-xs font-semibold rounded-lg px-2 py-1 border transition-colors cursor-pointer outline-none w-full max-w-[205px]"
                    :class="getStatusMeta(item.contact_status).badgeClass"
                    :title="getStatusMeta(item.contact_status).hint"
                  >
                    <option value="inbound_cs">📱 Halo KENCANA</option>
                    <option value="completed">✓ Selesai Halo KENCANA</option>
                    <option value="follow_up">🔄 Follow-up</option>
                    <option value="order">🛒 Order</option>
                  </select>

                  <div v-if="item.contact_status === 'order' && (item.sp_number || item.order_amount)" class="flex items-center gap-1.5 text-xs">
                    <span class="font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-800">
                      SP: {{ item.sp_number || '-' }}
                    </span>
                    <button
                      type="button"
                      @click="openOrderModal(item)"
                      class="text-blue-600 hover:underline font-medium cursor-pointer"
                      title="Ubah data Nomor SP & Angka"
                    >
                      Edit
                    </button>
                  </div>

                  <div class="mt-1 flex items-center gap-1.5 flex-wrap">
                    <span
                      v-if="item.contacted_by_user?.name"
                      :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border', picBadgeClass(item.contacted_by_user.name)]"
                    >
                      PIC: {{ item.contacted_by_user.name }}
                    </span>
                    <button
                      v-else
                      type="button"
                      @click="claimEstimation(item)"
                      :disabled="claimingId === item.id"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 cursor-pointer disabled:opacity-50"
                    >
                      {{ claimingId === item.id ? 'Mengambil...' : 'Ambil Pekerjaan' }}
                    </button>
                    <span v-if="item.contacted_at" class="text-[11px] text-gray-400 dark:text-slate-500">
                      {{ formatDate(item.contacted_at) }}
                    </span>
                  </div>
                </div>
              </td>

              <!-- Calculation Category -->
              <td class="px-3 py-3 whitespace-nowrap">
                <span 
                  class="px-2 py-0.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1"
                  :class="typeBadges[item.calculation_type]?.class || 'bg-gray-100 text-gray-700'"
                >
                  <component :is="typeBadges[item.calculation_type]?.icon || Calculator" class="w-3 h-3" />
                  <span>{{ typeBadges[item.calculation_type]?.label || item.calculation_type }}</span>
                </span>
              </td>

              <!-- Title & Source -->
              <td class="px-4 py-3 max-w-[240px]">
                <div class="space-y-0.5">
                  <div class="font-semibold text-gray-800 dark:text-slate-200 line-clamp-1">{{ item.title }}</div>
                  <div v-if="item.inputs?.source || item.notes" class="text-xs text-gray-500 dark:text-slate-400 italic line-clamp-1">
                    {{ item.inputs?.source || item.notes }}
                  </div>
                </div>
              </td>

              <!-- Material Summary -->
              <td class="px-4 py-3 min-w-[200px]">
                <div class="space-y-0.5 text-xs">
                  <!-- Rangka Atap -->
                  <div v-if="item.calculation_type === 'rangkaAtap'" class="text-gray-700 dark:text-slate-300">
                    <span class="font-semibold text-red-600 dark:text-red-400">{{ item.results?.volumeAtap }} m²</span>
                    <span class="text-gray-400 mx-1">|</span>
                    <span>{{ item.results?.jumlahKanalCRounded || item.results?.totalKanalC }} Kanal C, {{ item.results?.jumlahRengRounded || item.results?.totalReng }} Reng</span>
                  </div>
                  <!-- Penutup Atap -->
                  <div v-else-if="item.calculation_type === 'kebutuhanAtap'" class="text-gray-700 dark:text-slate-300">
                    <span class="font-semibold text-emerald-600 dark:text-emerald-400">{{ item.results?.totalLembarOrder || item.results?.totalLembar }} Lembar</span>
                    <span class="text-gray-400 mx-1">|</span>
                    <span>{{ item.results?.totalMeterOrder }} m'</span>
                  </div>
                  <!-- Para-Para -->
                  <div v-else-if="item.calculation_type === 'paraPara'" class="text-gray-700 dark:text-slate-300">
                    <span class="font-semibold text-purple-600 dark:text-purple-400">{{ item.results?.jumlahParaPara || item.results?.totalHollow }} Hollow</span>
                    <span class="text-gray-400 mx-1">|</span>
                    <span>{{ item.results?.totalPanjangParaPara }} m</span>
                  </div>
                  <!-- Furing -->
                  <div v-else-if="item.calculation_type === 'furing'" class="text-gray-700 dark:text-slate-300">
                    <span class="font-semibold text-amber-600 dark:text-amber-400">{{ item.results?.jumlahBatangFuring }} Furing</span>
                    <span class="text-gray-400 mx-1">|</span>
                    <span>{{ item.results?.statusIzin }}</span>
                  </div>
                </div>
              </td>

              <!-- Actions -->
              <td class="px-4 py-3 text-right whitespace-nowrap">
                <div class="flex items-center justify-end space-x-1.5">
                  <!-- Safe WhatsApp Follow-up for Admin Website -->
                  <button
                    v-if="item.inputs?.client_phone || item.user?.phone"
                    type="button"
                    @click="handleAdminWhatsAppContact(item)"
                    class="p-1.5 rounded-lg transition-all cursor-pointer text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 dark:hover:text-emerald-100 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
                    title="Follow-up WhatsApp (aman, tidak bentrok Halo KENCANA)"
                  >
                    <MessageCircle class="w-3.5 h-3.5" />
                  </button>

                  <!-- Send Quotation Email -->
                  <button
                    type="button"
                    @click="openSendEmailModal(item)"
                    class="p-1.5 rounded-lg transition-all cursor-pointer text-red-600 dark:text-red-400 hover:text-red-800 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900/60"
                    title="Kirim Email Penawaran"
                  >
                    <Mail class="w-3.5 h-3.5" />
                  </button>

                  <!-- View Details -->
                  <button
                    @click="openDetail(item)"
                    class="p-1.5 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    title="Lihat Detail"
                  >
                    <Eye class="w-3.5 h-3.5" />
                  </button>

                  <!-- Delete -->
                  <button
                    @click="requestDelete(item)"
                    class="p-1.5 text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div 
        v-if="lastPage > 1" 
        class="bg-gray-50 dark:bg-slate-800/80 border-t border-wp-border dark:border-slate-800 px-4 py-3 flex items-center justify-between text-xs text-gray-600 dark:text-slate-300"
      >
        <div>
          Hal. <span class="font-semibold">{{ currentPage }}</span> / <span class="font-semibold">{{ lastPage }}</span> ({{ totalRecords }} data)
        </div>
        <div class="flex items-center space-x-1">
          <button
            @click="fetchEstimations(currentPage - 1)"
            :disabled="currentPage <= 1"
            class="px-2.5 py-1 border border-gray-300 dark:border-slate-700 rounded hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>Sebelumnya</span>
          </button>
          <button
            @click="fetchEstimations(currentPage + 1)"
            :disabled="currentPage >= lastPage"
            class="px-2.5 py-1 border border-gray-300 dark:border-slate-700 rounded hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
          >
            <span>Berikutnya</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- DETAIL ESTIMATION MODAL -->
    <!-- ============================================================== -->
    <div 
      v-if="isDetailModalOpen && selectedEstimation" 
      class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <!-- Modal Header -->
        <div class="p-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-850 rounded-t-xl sticky top-0 z-10 backdrop-blur-md">
          <div class="flex items-center space-x-2">
            <span class="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-mono font-semibold">
              #{{ selectedEstimation.ticket_code || `EST-${String(selectedEstimation.id).padStart(5, '0')}` }}
            </span>
            <span 
              class="px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1"
              :class="typeBadges[selectedEstimation.calculation_type]?.class || 'bg-gray-100 text-gray-700'"
            >
              <component :is="typeBadges[selectedEstimation.calculation_type]?.icon || Calculator" class="w-3.5 h-3.5" />
              <span>{{ typeBadges[selectedEstimation.calculation_type]?.label }}</span>
            </span>
            <h3 class="font-semibold text-gray-900 dark:text-white text-sm truncate max-w-xs">
              {{ selectedEstimation.title }}
            </h3>
          </div>
          <button 
            type="button" 
            @click="closeDetail"
            class="text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-5 space-y-4 text-xs">
          <!-- Follow-up Status Card in Modal -->
          <div 
            class="p-4 rounded-lg border flex flex-wrap items-center justify-between gap-3"
            :class="getStatusMeta(selectedEstimation.contact_status).badgeClass"
          >
            <div class="space-y-1">
              <div class="flex items-center space-x-2">
                <component :is="getStatusMeta(selectedEstimation.contact_status).icon" class="w-4 h-4 shrink-0" />
                <span class="font-semibold text-xs">
                  {{ getStatusMeta(selectedEstimation.contact_status).label }}
                </span>
                <Info
                  class="w-3.5 h-3.5 opacity-75 cursor-help shrink-0"
                  v-tooltip.top="getStatusMeta(selectedEstimation.contact_status).hint"
                />
              </div>
              <div v-if="selectedEstimation.contacted_at" class="text-xs text-gray-500 font-mono dark:text-slate-400">
                Update: {{ formatDate(selectedEstimation.contacted_at) }}
                <span v-if="selectedEstimation.contacted_by_user?.name" class="font-semibold"> ({{ selectedEstimation.contacted_by_user.name }})</span>
              </div>
            </div>

            <!-- Status Dropdown Selector inside modal -->
            <div>
              <select
                :value="selectedEstimation.contact_status || 'inbound_cs'"
                @change="(e) => handleStatusChange(selectedEstimation!, e)"
                title="Ubah Status"
                class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-800 dark:text-slate-100 text-xs rounded-lg px-2.5 py-1.5 font-semibold shadow-xs cursor-pointer outline-none"
              >
                <option value="inbound_cs">📱 Halo KENCANA</option>
                <option value="completed">✓ Selesai Halo KENCANA</option>
                <option value="follow_up">🔄 Follow-up</option>
                <option value="order">🛒 Order</option>
              </select>
            </div>
          </div>

          <!-- Applicant Information Card -->
          <div class="bg-gray-50 dark:bg-slate-850 border border-gray-200 dark:border-slate-800 rounded-lg p-3.5 space-y-2">
            <h4 class="font-semibold text-gray-800 dark:text-slate-200 uppercase text-xs tracking-wider">Data Pemohon</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-gray-700 dark:text-slate-300">
              <div>
                <span class="text-gray-400 block text-xs">No. Tiket</span>
                <span class="font-mono font-semibold text-blue-700 dark:text-blue-300">
                  #{{ selectedEstimation.ticket_code || `EST-${String(selectedEstimation.id).padStart(5, '0')}` }}
                </span>
              </div>
              <div>
                <span class="text-gray-400 block text-xs">Nama</span>
                <span class="font-semibold text-gray-900 dark:text-white">
                  {{ selectedEstimation.inputs?.client_name || selectedEstimation.user?.name || selectedEstimation.user?.username || '-' }}
                </span>
              </div>
              <div>
                <span class="text-gray-400 block text-xs">WhatsApp / Telp</span>
                <span class="font-semibold font-mono text-emerald-700 dark:text-emerald-300">
                  {{ selectedEstimation.inputs?.client_phone || selectedEstimation.user?.phone || '-' }}
                </span>
              </div>
              <div>
                <span class="text-gray-400 block text-xs">Email</span>
                <span>{{ selectedEstimation.user?.email || '-' }}</span>
              </div>
              <div>
                <span class="text-gray-400 block text-xs">Sumber</span>
                <span class="font-medium text-blue-700 dark:text-blue-300">{{ selectedEstimation.inputs?.source || selectedEstimation.notes || 'Website' }}</span>
              </div>
            </div>
          </div>

          <!-- Input Parameters Grid -->
          <div class="space-y-2">
            <h4 class="font-semibold text-gray-800 dark:text-slate-200 uppercase text-xs tracking-wider">Parameter Input</h4>
            <div class="bg-gray-50 dark:bg-slate-850 border border-gray-200 dark:border-slate-800 rounded-lg p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div v-for="(val, key) in selectedEstimation.inputs" :key="key" v-show="!['client_name', 'client_phone', 'source'].includes(key)">
                <span class="text-gray-400 block text-xs capitalize">{{ key.replace(/([A-Z])/g, ' $1') }}</span>
                <span class="font-semibold text-gray-800 font-mono dark:text-slate-100">{{ val }}</span>
              </div>
            </div>
          </div>

          <!-- Calculated Materials Table -->
          <div class="space-y-2">
            <h4 class="font-semibold text-gray-800 dark:text-slate-200 uppercase text-xs tracking-wider">Kebutuhan Material</h4>
            <div class="border border-gray-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 font-semibold border-b border-gray-200 dark:border-slate-700">
                  <tr>
                    <th class="px-3 py-2">Material</th>
                    <th class="px-3 py-2 text-right">Jumlah</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-slate-800">
                  <tr v-for="(val, key) in selectedEstimation.results" :key="key" class="hover:bg-slate-50 dark:hover:bg-slate-850">
                    <td class="px-3 py-2 text-gray-700 dark:text-slate-300 capitalize font-medium">{{ key.replace(/([A-Z])/g, ' $1') }}</td>
                    <td class="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-white">
                      {{ typeof val === 'number' ? formatNumber(val) : val }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Total Cost if present -->
          <div v-if="selectedEstimation.total_cost" class="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg p-3.5 flex justify-between items-center text-sm font-semibold text-red-700 dark:text-red-300">
            <span>Estimasi Biaya</span>
            <span class="font-mono text-base">{{ formatCurrency(selectedEstimation.total_cost) }}</span>
          </div>

          <!-- HASIL AKHIR (DATA ORDER / SP) -->
          <div class="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
            <div class="flex items-center justify-between">
              <h4 class="font-semibold text-gray-800 uppercase text-xs tracking-wider flex items-center gap-1.5 dark:text-slate-100">
                <ShoppingCart class="w-4 h-4 text-emerald-600" />
                <span>Data Order</span>
              </h4>
              <button
                v-if="selectedEstimation.sp_number || selectedEstimation.order_amount || selectedEstimation.contact_status === 'order'"
                type="button"
                @click="openOrderModal(selectedEstimation)"
                class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Edit3 class="w-3.5 h-3.5" />
                <span>Edit SP &amp; Angka</span>
              </button>
            </div>

            <!-- Jika data SP sudah ada atau status Order -->
            <div 
              v-if="selectedEstimation.sp_number || selectedEstimation.order_amount || selectedEstimation.contact_status === 'order'"
              class="bg-emerald-50/70 border-2 border-emerald-300 rounded-lg p-4 shadow-xs space-y-3 dark:bg-emerald-950/40 dark:border-emerald-900/60"
            >
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-emerald-900 flex items-center gap-1.5 dark:text-emerald-300">
                  <span class="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                  Order Diproses
                </span>
                <span class="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-600 text-white tracking-wider">
                  TERKONFIRMASI
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <!-- Nomor SP -->
                <div class="bg-white dark:bg-slate-800 p-3 rounded-lg border border-emerald-200 dark:border-emerald-800/60 shadow-2xs">
                  <span class="text-xs font-semibold text-emerald-700 uppercase tracking-wider block dark:text-emerald-300">Nomor SP</span>
                  <div class="text-base font-semibold font-mono text-gray-900 mt-0.5 flex items-center gap-1.5 dark:text-white">
                    <FileText class="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{{ selectedEstimation.sp_number || '-' }}</span>
                  </div>
                </div>

                <!-- Angka -->
                <div class="bg-white dark:bg-slate-800 p-3 rounded-lg border border-emerald-200 dark:border-emerald-800/60 shadow-2xs">
                  <span class="text-xs font-semibold text-emerald-700 uppercase tracking-wider block dark:text-emerald-300">Angka</span>
                  <div class="text-base font-semibold font-mono text-emerald-700 mt-0.5 flex items-center gap-1.5 dark:text-emerald-300">
                    <span class="text-xs font-semibold text-emerald-600">Rp</span>
                    <span>{{ formatPriceInput(selectedEstimation.order_amount) || '-' }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Jika belum ada data SP -->
            <div 
              v-else
              class="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-3.5 flex items-center justify-between text-xs dark:bg-slate-800/60 dark:border-slate-700/80"
            >
              <span class="text-gray-500 text-xs dark:text-slate-400">Belum ada data order.</span>
              <button
                type="button"
                @click="openOrderModal(selectedEstimation)"
                class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <ShoppingCart class="w-3.5 h-3.5" />
                <span>+ Input Order</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between rounded-b-xl dark:bg-slate-800/60 dark:border-slate-800">
          <button 
            type="button" 
            @click="closeDetail"
            class="wp-btn-secondary px-4 py-2 cursor-pointer"
          >
            Tutup
          </button>

          <button
            type="button"
            @click="openSendEmailModal(selectedEstimation)"
            class="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <Mail class="w-4 h-4" />
            <span>Kirim Email</span>
          </button>

          <button
            v-if="selectedEstimation.inputs?.client_phone || selectedEstimation.user?.phone"
            type="button"
            @click="handleAdminWhatsAppContact(selectedEstimation)"
            class="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <MessageCircle class="w-4 h-4" />
            <span>WhatsApp</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Confirm Delete Modal (Single) -->
    <ConfirmDeleteModal
      :is-open="isDeleteModalOpen"
      title="Hapus Penawaran"
      message="Yakin ingin menghapus data penawaran ini?"
      :item-name="itemToDelete?.title"
      @confirm="confirmDelete"
      @cancel="isDeleteModalOpen = false"
    />

    <!-- Confirm Bulk Delete Modal -->
    <div 
      v-if="isBulkDeleteModalOpen" 
      class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 w-full max-w-md p-6 space-y-4">
        <div class="flex items-center space-x-3 text-rose-600">
          <div class="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0 dark:bg-red-950/60">
            <Trash2 class="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h3 class="text-base font-semibold text-gray-900 dark:text-white">Hapus {{ selectedIds.length }} Data</h3>
            <p class="text-xs text-gray-500 dark:text-slate-400">Tindakan ini tidak dapat dibatalkan.</p>
          </div>
        </div>
        <p class="text-xs text-gray-600 dark:text-slate-300">
          Hapus permanen <strong>{{ selectedIds.length }} data</strong> terpilih?
        </p>
        <div class="flex items-center justify-end space-x-2 pt-2">
          <button 
            type="button" 
            @click="isBulkDeleteModalOpen = false" 
            :disabled="isBulkDeleting"
            class="wp-btn-secondary px-4 py-2 cursor-pointer text-xs"
          >
            Batal
          </button>
          <button 
            type="button" 
            @click="confirmBulkDelete" 
            :disabled="isBulkDeleting"
            class="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg text-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <span v-if="isBulkDeleting" class="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            <span>Hapus</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- POP-UP MODAL INPUT ORDER (NOMOR SP & ANGKA) -->
    <!-- ============================================================== -->
    <div 
      v-if="isOrderModalOpen && orderModalItem" 
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      @click.self="closeOrderModal"
    >
      <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 w-full max-w-md overflow-hidden transform transition-all">
        <!-- Header -->
        <div class="px-5 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0 dark:bg-slate-900">
              <ShoppingCart class="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 class="font-semibold text-base leading-tight">Input Order</h3>
              <p class="text-xs text-emerald-100 font-mono">
                #{{ orderModalItem.ticket_code || `EST-${String(orderModalItem.id).padStart(5, '0')}` }}
              </p>
            </div>
          </div>
          <button 
            type="button" 
            @click="closeOrderModal"
            class="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Body / Form -->
        <form @submit.prevent="submitOrder" class="p-5 space-y-4 text-xs">
          <!-- Info Ringkas Pemohon -->
          <div class="bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg p-3 flex items-center justify-between text-gray-700 dark:text-slate-200">
            <div>
              <div class="text-xs text-gray-400 uppercase font-semibold">Pemohon</div>
              <div class="font-semibold text-gray-900 text-xs dark:text-white">
                {{ orderModalItem.inputs?.client_name || orderModalItem.user?.name || 'Member' }}
              </div>
            </div>
            <div class="text-right">
              <div class="text-xs text-gray-400 uppercase font-semibold">Kategori</div>
              <div class="font-semibold text-gray-900 text-xs dark:text-white">
                {{ typeBadges[orderModalItem.calculation_type]?.label || orderModalItem.calculation_type }}
              </div>
            </div>
          </div>

          <!-- Input 1: Nomor SP -->
          <div class="space-y-1.5">
            <label class="block font-semibold text-gray-800 text-xs dark:text-slate-100">
              Nomor SP <span class="text-rose-500">*</span>
            </label>
            <div class="relative">
              <FileText class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="orderForm.sp_number"
                type="text"
                required
                placeholder="Nomor Surat Pesanan (SP)"
                class="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 rounded-lg text-xs font-mono font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all shadow-2xs"
              />
            </div>
          </div>

          <!-- Input 2: Angka -->
          <div class="space-y-1.5">
            <label class="block font-semibold text-gray-800 text-xs dark:text-slate-100">
              Angka <span class="text-rose-500">*</span>
            </label>
            <div class="relative">
              <span class="text-xs font-semibold text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 select-none">Rp</span>
              <input
                :value="orderForm.order_amount"
                @input="onOrderAmountInput"
                type="text"
                inputmode="numeric"
                required
                placeholder="0"
                class="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 rounded-lg text-xs font-mono font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all shadow-2xs"
              />
            </div>
          </div>

          <!-- Footer Buttons -->
          <div class="flex items-center justify-end space-x-2 pt-2 border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              @click="closeOrderModal"
              :disabled="isSubmittingOrder"
              class="wp-btn-secondary px-4 py-2 cursor-pointer text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="isSubmittingOrder"
              v-tooltip.top="'Status otomatis berubah menjadi Order dan tersimpan di akun user'"
              class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs cursor-pointer flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
            >
              <span v-if="isSubmittingOrder" class="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <Check class="w-4 h-4" v-else />
              <span>{{ isSubmittingOrder ? 'Menyimpan...' : 'Simpan & Set Order' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Send Quotation Email Modal -->
    <div
      v-if="isSendEmailModalOpen && emailTargetEstimation"
      class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-800 w-full max-w-lg overflow-hidden transform transition-all">
        <!-- Header -->
        <div class="px-5 py-4 bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white flex items-center justify-between">
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0 dark:bg-slate-900">
              <Mail class="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 class="font-semibold text-base leading-tight">Kirim Email Penawaran</h3>
              <p class="text-xs text-red-100 font-mono">
                #{{ emailTargetEstimation.ticket_code || `EST-${String(emailTargetEstimation.id).padStart(5, '0')}` }}
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="isSendEmailModalOpen = false"
            class="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Body -->
        <form @submit.prevent="handleSendEmail" class="p-5 space-y-4 text-xs">
          <!-- Recipient Preview -->
          <div class="bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-xs text-gray-400 uppercase font-semibold block">Penerima</span>
                <span class="font-semibold text-gray-900 dark:text-white">{{ emailForm.recipient_name }}</span>
              </div>
              <div class="text-right">
                <span class="text-xs text-gray-400 uppercase font-semibold block">Email</span>
                <span class="font-mono font-semibold text-blue-600 dark:text-blue-400">{{ emailForm.recipient_email || 'Belum ada email' }}</span>
              </div>
            </div>
            <div class="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-xs text-gray-600 dark:text-slate-300">
              <strong>Proyek:</strong> {{ emailTargetEstimation.title }}
            </div>
          </div>

          <!-- Input Email if empty or editable -->
          <div class="space-y-1.5" v-if="!emailTargetEstimation.user?.email">
            <label class="block font-semibold text-gray-800 dark:text-slate-200 text-xs">
              Email Penerima <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="emailForm.recipient_email"
              type="email"
              required
              placeholder="nama@gmail.com"
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 rounded-lg text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
            />
          </div>

          <!-- Subject -->
          <div class="space-y-1.5">
            <label class="block font-semibold text-gray-800 dark:text-slate-200 text-xs">
              Subjek Email <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="emailForm.subject"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 rounded-lg text-xs font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
            />
          </div>

          <!-- Material Calculation Preview -->
          <div class="space-y-1.5">
            <label class="font-semibold text-gray-800 dark:text-slate-200 text-xs flex items-center gap-1.5">
              <span>Rincian Material</span>
              <Info
                class="w-3.5 h-3.5 text-gray-400 cursor-help"
                v-tooltip.top="'Otomatis dari hasil kalkulator'"
              />
            </label>
            <div class="max-h-32 overflow-y-auto border border-gray-200 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800/50 p-2 space-y-1">
              <div
                v-for="(val, key) in emailTargetEstimation.results"
                :key="key"
                class="flex justify-between items-center text-xs py-0.5 border-b border-gray-100 dark:border-slate-700/50 last:border-0"
              >
                <span class="text-gray-600 dark:text-slate-300 capitalize">{{ String(key).replace(/([A-Z])/g, ' $1') }}</span>
                <span class="font-mono font-semibold text-gray-900 dark:text-white">{{ val }}</span>
              </div>
            </div>
          </div>

          <!-- Optional Custom Note / Special Discount -->
          <div class="space-y-1.5">
            <label class="block font-semibold text-gray-800 dark:text-slate-200 text-xs" title="Ditampilkan di kotak khusus pada email customer">
              Catatan / Diskon (Opsional)
            </label>
            <textarea
              v-model="emailForm.custom_note"
              rows="3"
              placeholder="Contoh: Diskon 5% &amp; gratis ongkir..."
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 rounded-lg text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
            ></textarea>
          </div>

          <!-- Footer Buttons -->
          <div class="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-slate-800">
            <span
              class="inline-flex items-center gap-1 text-xs text-gray-400 cursor-help"
              v-tooltip.top="'Email penerima otomatis tersinkronisasi ke daftar Newsletter Kencana'"
            >
              <Info class="w-3.5 h-3.5" />
              <span>Sinkron Newsletter</span>
            </span>
            <div class="flex items-center space-x-2">
              <button
                type="button"
                @click="isSendEmailModalOpen = false"
                :disabled="isSendingEmail"
                class="wp-btn-secondary px-4 py-2 cursor-pointer text-xs"
              >
                Batal
              </button>
              <button
                type="submit"
                :disabled="isSendingEmail || !emailForm.recipient_email"
                class="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-xs cursor-pointer flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
              >
                <span v-if="isSendingEmail" class="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <Send class="w-3.5 h-3.5" v-else />
                <span>{{ isSendingEmail ? 'Mengirim...' : 'Kirim Email' }}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
