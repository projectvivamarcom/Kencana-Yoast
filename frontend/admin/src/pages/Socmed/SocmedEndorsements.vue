<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import {
  Flame,
  Plus,
  Search,
  Users,
  DollarSign,
  FileText,
  CheckCircle2,
  AlertCircle,
  Award,
  Upload,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  X,
  CreditCard,
  Building2,
  FileCheck2,
  Calendar,
  Clock,
  Video,
  MapPin,
  Printer,
  Edit,
  Trash2,
  Check,
  Sparkles,
  Eye,
  ArrowRight,
  Download,
  FileDown,
  Save,
  RotateCcw,
  MessageSquare,
  Link,
  Copy,
  Share2,
  ChevronDown,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  PanelLeftOpen,
  PanelLeftClose,
  ZoomIn,
  ZoomOut,
  SlidersHorizontal,
  Image as ImageIcon
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import PageHeader from '../../components/common/PageHeader.vue'

const route = useRoute()

// Main Tabs
const activeTab = ref<'plans' | 'meetings' | 'contracts'>('plans')

const baseUrl = import.meta.env.BASE_URL || '/admin/'
const wasInEditModeBeforePrint = ref(false)
const originalDocumentTitle = ref('')
let printRestoreTimer: any = null

const loading = ref(true)
const plans = ref<any[]>([])
const kols = ref<any[]>([])
const accounts = ref<any[]>([])
const planAccountFilter = ref('all')

const currentMonth = ref(new Date().toISOString().substring(0, 7))

// ==========================================
// EXECUTIVE BUDGET TRACKER
// ==========================================
const monthlyBudgetLimit = ref(50000000)

const totalBudgetContracted = computed(() => {
  return plans.value.reduce((acc, curr) => acc + (Number(curr.rate) || 0), 0)
})

const totalBudgetPaid = computed(() => {
  return plans.value.reduce((acc, curr) => {
    if (['dibayar', 'tayang', 'selesai'].includes(curr.status)) {
      return acc + (Number(curr.net_to_kol) || Number(curr.rate) || 0)
    }
    return acc
  }, 0)
})

const remainingBudget = computed(() => {
  return Math.max(0, monthlyBudgetLimit.value - totalBudgetContracted.value)
})

const budgetPercentUsed = computed(() => {
  if (monthlyBudgetLimit.value <= 0) return 0
  return Math.min(100, Math.round((totalBudgetContracted.value / monthlyBudgetLimit.value) * 100))
})

// Google Calendar 1-Click Sync Helper
function addToGoogleCalendar(m: any) {
  const start = m.meeting_date ? new Date(m.meeting_date) : new Date()
  const durationMin = m.duration_minutes || 45
  const end = new Date(start.getTime() + durationMin * 60 * 1000)

  const formatGCalDate = (d: Date) => {
    return d.toISOString().replace(/-|:|\.\d\d\d/g, "")
  }

  const title = encodeURIComponent(m.title || `Meeting Selebgram: ${m.kol?.name || 'KOL'}`)
  const dates = `${formatGCalDate(start)}/${formatGCalDate(end)}`
  const details = encodeURIComponent(
    `Meeting Bersama: ${m.kol?.name || 'KOL'} (@${m.kol?.username || '-'})\n` +
    `Internal Kencana: ${m.internal_attendees || '-'}\n` +
    `Peserta Eksternal: ${m.external_attendees || '-'}\n` +
    `Catatan / Agenda: ${m.notes || '-'}\n\n` +
    `Link / Lokasi: ${m.location_or_link || '-'}`
  )
  const location = encodeURIComponent(m.location_or_link || (m.platform_type === 'online' ? 'Google Meet' : 'Kantor PT Kencana Maju Bersama'))

  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`
  window.open(gcalUrl, '_blank')
}

// ==========================================
// WHATSAPP TEMPLATE GENERATOR
// ==========================================
function cleanPhoneNumber(phone?: string) {
  if (!phone) return ''
  let cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1)
  }
  return cleaned
}

function openWhatsAppMeeting(m: any) {
  const phone = cleanPhoneNumber(m.kol?.contact)
  const kolName = m.kol?.name || 'KOL'
  const dateFormatted = m.meeting_date ? new Date(m.meeting_date).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) : '-'
  const msg = 
`Halo Kak ${kolName}, salam dari PT Kencana Maju Bersama.

Berikut kami sampaikan jadwal meeting koordinasi konten:
📌 *Topik:* ${m.title || 'Briefing Teknis Konten'}
🗓️ *Waktu:* ${dateFormatted} WIB (${m.duration_minutes || 45} menit)
📍 *Link/Lokasi:* ${m.location_or_link || 'Google Meet'}
👥 *Tim Kencana:* ${m.internal_attendees || 'David Santoso & Tim Marketing'}

Agenda / Catatan:
${m.notes || 'Pembahasan storyline, review brief & deliverables konten'}

Mohon konfirmasi kehadirannya ya kak. Terima kasih! 🙏`

  const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`
  window.open(url, '_blank')
}

function openWhatsAppH2(plan: any) {
  const phone = cleanPhoneNumber(plan.kol?.contact)
  const kolName = plan.kol?.name || 'KOL'
  const delivText = (plan.deliverables || []).map((d: any) => `• ${d.qty}x ${d.format} (${d.platform})`).join('\n')
  
  const msg =
`Halo Kak ${kolName}, salam hangat dari Tim Social Media PT Kencana Maju Bersama.

Mengingatkan kembali sesuai kesepakatan Dokumen SOW (Klausul 3):
⚠️ *Batas waktu pengumpulan preview materi konten & draft video adalah H-2 sebelum tanggal penayangan.*

🗓️ *Jadwal Tayang:* ${plan.week} (${plan.month})
📦 *Deliverables:*
${delivText || 'Video Review Produk Baja Ringan Kencana'}

Mohon dapat mengirimkan link preview video untuk review dan approval tim kami.
Jika ada kendala produksi atau revisi teknis, silakan kabari kami ya kak. Terima kasih banyak! 🙏`

  const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`
  window.open(url, '_blank')
}

function openWhatsAppSOW(contract: any) {
  const norm = (previewEditState && previewEditState.doc_number === contract.doc_number) ? previewEditState : normalizeContractData(contract)
  const phone = cleanPhoneNumber(contract.kol?.contact || norm.pihak_kedua?.kontak)
  const kolName = norm.pihak_kedua?.nama || contract.kol?.name || 'KOL'
  const docType = norm.doc_type || contract.doc_type || 'MOU'
  const docNumber = norm.doc_number || contract.doc_number || '-'
  const campaign = norm.kampanye || norm.project_name || contract.body_json?.kampanye || 'Kampanye Endorsement Kencana'
  const nilai = formatCurrency(norm.nilai_kontrak || contract.body_json?.nilai_kontrak || 0)
  const bersih = formatCurrency(norm.diterima_kol || contract.body_json?.diterima_kol || 0)

  const msg =
`Halo Kak ${kolName}, salam dari PT Kencana Maju Bersama.

Berikut kami sampaikan rincian dokumen resmi kerjasama endorsement:
📄 *Tipe Dokumen:* ${docType} (Nomor: ${docNumber})
🎯 *Kampanye:* ${campaign}
💰 *Nilai Kerjasama:* ${nilai} (Netto diterima: ${bersih})

Dokumen lengkap dapat diakses dan diunduh pada sistem kami.
PIC Kencana: ${norm.pic_name || 'Adam'} (${norm.pic_phone || '+62 838 5452 6739'}).

Mohon dikonfirmasi jika draft sudah sesuai. Terima kasih atas kerjasamanya! 🙏`

  const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`
  window.open(url, '_blank')
}

// ==========================================
// PAYMENT VOUCHER & BUKTI POTONG PPh 2.5%
// ==========================================
const showPaymentVoucherModal = ref(false)
const voucherTarget = ref<any>(null)

function angkaTerbilang(n: number): string {
  n = Math.abs(Math.round(n || 0))
  const bilangan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas']
  if (n < 12) return bilangan[n]
  if (n < 20) return bilangan[n - 10] + ' Belas'
  if (n < 100) return (bilangan[Math.floor(n / 10)] + ' Puluh ' + bilangan[n % 10]).trim()
  if (n < 200) return ('Seratus ' + angkaTerbilang(n - 100)).trim()
  if (n < 1000) return (bilangan[Math.floor(n / 100)] + ' Ratus ' + angkaTerbilang(n % 100)).trim()
  if (n < 2000) return ('Seribu ' + angkaTerbilang(n - 1000)).trim()
  if (n < 1000000) return (angkaTerbilang(Math.floor(n / 1000)) + ' Ribu ' + angkaTerbilang(n % 1000)).trim()
  if (n < 1000000000) return (angkaTerbilang(Math.floor(n / 1000000)) + ' Juta ' + angkaTerbilang(n % 1000000)).trim()
  return (angkaTerbilang(Math.floor(n / 1000000000)) + ' Miliar ' + angkaTerbilang(n % 1000000000)).trim()
}

function openPaymentVoucher(plan: any) {
  voucherTarget.value = plan
  showPaymentVoucherModal.value = true
}

function printPaymentVoucher() {
  window.print()
}

function sendVoucherWhatsApp() {
  if (!voucherTarget.value) return
  const phone = cleanPhoneNumber(voucherTarget.value.kol?.contact)
  const kolName = voucherTarget.value.kol?.name || 'KOL'
  const gross = formatCurrency(voucherTarget.value.rate)
  const pph = formatCurrency(voucherTarget.value.pph_amount)
  const netto = formatCurrency(voucherTarget.value.net_to_kol)
  const norek = voucherTarget.value.kol?.payment_account || 'Rekening terdaftar'

  const msg =
`Halo Kak ${kolName}, salam dari Tim Finance & Accounting PT Kencana Maju Bersama.

Berikut kami kirimkan rincian Bukti Pembayaran / Payment Voucher Honorarium Endorsement:
📄 *No. Voucher:* PV-KMB/${voucherTarget.value.id || '001'}/${(voucherTarget.value.month || currentMonth.value).replace('-', '')}
👤 *Penerima:* ${kolName} (${norek})
💰 *DPP (Honor Bruto):* ${gross}
📉 *Potongan PPh 23 / 2.5%:* -${pph}
💵 *Total Transfer Bersih (Netto):* *${netto}*
🗓️ *Tanggal:* ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}

Pembayaran telah kami proses ke rekening kakak. Terima kasih atas kerjasamanya! 🙏`

  const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`
  window.open(url, '_blank')
}

// ==========================================
// UTM LINK GENERATOR (WEBSITE & KALKULATOR)
// ==========================================
const showUtmModal = ref(false)
const utmTarget = ref<any>(null)
const utmBaseUrl = ref('https://kencana.id/kalkulator-kencana')
const utmCampaign = ref('edukasi_sni_2026')
const utmMedium = ref('kol_endorsement')
const copiedFeedback = ref(false)

function openUtmModal(plan: any) {
  utmTarget.value = plan
  utmCampaign.value = `kol_${(plan.kol?.username || 'kol').replace('@', '').toLowerCase()}_${plan.product_category ? plan.product_category.toLowerCase().replace(/\s+/g, '_') : 'baja_ringan'}`
  showUtmModal.value = true
}

const generatedUtmUrl = computed(() => {
  const source = utmTarget.value?.kol?.platform || 'instagram'
  const content = utmTarget.value?.kol?.username?.replace('@', '') || 'kol'
  return `${utmBaseUrl.value}?utm_source=${source}&utm_medium=${utmMedium.value}&utm_campaign=${utmCampaign.value}&utm_content=${content}`
})

async function copyUtmLink() {
  try {
    await navigator.clipboard.writeText(generatedUtmUrl.value)
    copiedFeedback.value = true
    setTimeout(() => { copiedFeedback.value = false }, 3000)
  } catch (err) {
    alert('URL berhasil disalin: ' + generatedUtmUrl.value)
  }
}

function sendUtmWhatsApp() {
  if (!utmTarget.value) return
  const phone = cleanPhoneNumber(utmTarget.value.kol?.contact)
  const kolName = utmTarget.value.kol?.name || 'KOL'
  const msg =
`Halo Kak ${kolName}, berikut link promo resmi Kencana untuk disematkan di bio / sticker link IG Stories ya:
🔗 ${generatedUtmUrl.value}

Link ini mengarahkan audiens langsung ke Kalkulator Kencana & katalog resmi produk baja ringan SNI Kencana. Terima kasih! 🙏`

  const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`
  window.open(url, '_blank')
}

// ==========================================
// 1. ENDORSEMENT PLANS STATE
// ==========================================
const showCreatePlanModal = ref(false)
const createPlanSubmitting = ref(false)
const planForm = reactive({
  kol_id: '' as any,
  account_id: '' as any,
  month: new Date().toISOString().substring(0, 7),
  week: 'Week 1',
  product_category: 'Baja Ringan',
  kol_category: 'Arsitektur',
  objective: '',
  compensation_type: 'uang',
  tax_status: 'include',
  rate: 5000000,
  brief: '',
  deliverables: [
    { platform: 'instagram', format: 'IG Reels Collab', qty: 1, unit_price: 3500000 },
    { platform: 'instagram', format: 'IG Stories', qty: 2, unit_price: 1500000 },
  ],
})

// Modal Screening KOL
const showScreenModal = ref(false)
const screenTarget = ref<any>(null)
const screenSubmitting = ref(false)
const screenForm = reactive({
  followers: 100000,
  avg_views: 35000,
  avg_likes: 2500,
  avg_comments: 120,
  avg_shares: 300,
  avg_saves: 450,
  decision: 'layak',
  decision_note: '',
})

// Modal Catat Pembayaran
const showPaymentModal = ref(false)
const paymentTarget = ref<any>(null)
const paymentForm = reactive({
  amount: 0,
  payment_term: 'Pelunasan',
  paid_at: new Date().toISOString().substring(0, 10),
  note: '',
})
const paymentProofFile = ref<File | null>(null)
const paymentSubmitting = ref(false)

// Modal Post Insight & Evaluasi Impact
const showInsightModal = ref(false)
const insightTarget = ref<any>(null)
const insightForm = reactive({
  platform: 'instagram',
  post_url: '',
  posted_at: new Date().toISOString().substring(0, 10),
  views: 0,
  likes: 0,
  comments: 0,
  shares: 0,
  reposts: 0,
  saves: 0,
  reach: 0,
  notes: '',
})

const showImpactModal = ref(false)
const impactTarget = ref<any>(null)
const impactForm = reactive({
  followers_before: 25000,
  followers_after: 25800,
  profile_visit_delta: 420,
  views: 35000,
  likes: 2500,
  comments: 120,
  shares: 300,
  saves: 450,
  impact_level: 'tinggi',
  recommendation: 'kolaborasi_lagi',
  notes: '',
})

const impactComputedMetrics = computed(() => {
  const rate = Number(impactTarget.value?.rate) || 5000000
  const views = Number(impactForm.views) || 1
  const totalEngagement = Number(impactForm.likes || 0) + Number(impactForm.comments || 0) + Number(impactForm.shares || 0) + Number(impactForm.saves || 0)
  const followers = Number(impactTarget.value?.kol?.followers || impactForm.followers_after || 50000)
  
  const cpv = Math.round(rate / Math.max(1, views))
  const cpe = Math.round(rate / Math.max(1, totalEngagement))
  const er = ((totalEngagement / Math.max(1, followers)) * 100).toFixed(2)

  let badgeText = ''
  let badgeColor = ''
  if (cpv <= 150) {
    badgeText = 'Super Efisien (CPV di bawah Rp 150)'
    badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200'
  } else if (cpv <= 300) {
    badgeText = 'Efisien Sesuai Target (CPV Rp 150 - 300)'
    badgeColor = 'bg-blue-50 text-blue-700 border-blue-200'
  } else {
    badgeText = 'Kurang Efisien / Mahal (CPV > Rp 300)'
    badgeColor = 'bg-amber-50 text-amber-700 border-amber-200'
  }

  return { cpv, cpe, totalEngagement, er, badgeText, badgeColor }
})

// ==========================================
// 2. KOL MEETINGS SCHEDULER STATE
// ==========================================
const meetings = ref<any[]>([])
const loadingMeetings = ref(false)
const meetingFilterStatus = ref('all')
const meetingFilterKol = ref('all')
const meetingSearch = ref('')

const showMeetingModal = ref(false)
const isEditingMeeting = ref(false)
const meetingSubmitting = ref(false)
const meetingForm = reactive({
  id: null as number | null,
  kol_id: '' as any,
  endorsement_id: null as number | null,
  title: '',
  meeting_date: '',
  duration_minutes: 45,
  platform_type: 'online' as 'online' | 'offline',
  location_or_link: '',
  internal_attendees: 'Citra Lestari (Social Media Analyst), David Santoso (Head of Marketing)',
  external_attendees: '',
  notes: '',
  action_items: '',
  status: 'scheduled' as 'scheduled' | 'completed' | 'rescheduled' | 'cancelled',
})

// Quick MoM Modal
const showMoMModal = ref(false)
const momTarget = ref<any>(null)
const momNotes = ref('')
const momActionItems = ref('')
const momStatus = ref('completed')
const momSubmitting = ref(false)

// ==========================================
// 3. SOW & MOU CONTRACT BUILDER STATE
// ==========================================
const contracts = ref<any[]>([])
const loadingContracts = ref(false)
const contractDocTypeFilter = ref('all')
const contractStatusFilter = ref('all')
const contractSearch = ref('')

// Interactive Contract Builder Modal
const showContractBuilderModal = ref(false)
const contractBuilderMode = ref<'create' | 'edit'>('create')
const contractBuilderTargetId = ref<number | null>(null)
const contractBuilderSubmitting = ref(false)

const contractForm = reactive({
  doc_type: 'MOU' as 'MOU' | 'SOW',
  status: 'menunggu_ttd' as 'draft' | 'menunggu_ttd' | 'ditandatangani' | 'dibatalkan',
  kol_id: '' as any,
  endorsement_id: null as number | null,
  doc_number: '',
  title: '',
  kampanye: 'Kampanye Edukasi SNI Pasti Aman 2026',
  effective_date: new Date().toISOString().substring(0, 10),
  end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
  first_party: {
    nama_pt: 'PT Kencana Maju Bersama',
    perwakilan: 'David Santoso',
    jabatan: 'Head of Marketing',
    alamat: 'Jl. Bubutan No. 127, Alun-Alun Contong, Bubutan, Surabaya',
    kontak: '(031) 5345678 / marketing@kencana.id',
  },
  second_party: {
    nama: '',
    username: '',
    nik_npwp: '',
    kontak: '',
    alamat: '',
    rekening: '',
  },
  deliverables: [
    { format: 'IG Reels Collab', platform: 'Instagram', qty: 1, unit_price: 5000000, specs: 'Durasi min. 60 dtk, highlight SNI & estetika' },
    { format: 'IG Stories', platform: 'Instagram', qty: 2, unit_price: 1500000, specs: 'Swipe up / sticker link ke website resmi Kencana' },
  ],
  nilai_kontrak: 8000000,
  tax_status: 'include' as 'include' | 'exclude',
  diterima_kol: 7800000,
  termin_pembayaran: [
    { nama: 'DP 50%', persen: 50, nominal: 3900000, syarat: 'Setelah dokumen MOU & SOW ditandatangani kedua belah pihak' },
    { nama: 'Pelunasan 50%', persen: 50, nominal: 3900000, syarat: 'Setelah seluruh materi konten tayang dan insight diserahkan' },
  ],
  klausul_pasal: [] as Array<{ judul: string; poin: string[] }>,
  pic_internal: 'Citra Lestari (Social Media Analyst)',
})

// Formal Document Preview & In-Place Editor Modal
const showContractPreviewModal = ref(false)
const previewContract = ref<any>(null)
const previewViewMode = ref<'preview' | 'edit'>('preview')
const isSavingPreviewContract = ref(false)
const isPrintingDocument = ref(false)
const previewSaveSuccess = ref(false)
const showDocOutline = ref(true)
const showLayoutPanel = ref(false)
const layoutDefaultSavedFeedback = ref(false)
const docZoom = ref(100)
const activeOutlineSection = ref('')

const DOC_LAYOUT_STORAGE_KEY = 'kencana_socmed_doc_layout_v1'

interface DocLayoutSettings {
  showHeader: boolean
  showFooter: boolean
  headerImage: string
  footerImage: string
  headerHeight: number
  headerGap: number
  footerHeight: number
  footerGap: number
  paddingX: number
  paddingY: number
  fontSize: number
  lineHeight: number
}

function getDefaultDocLayout(ignoreSaved = false): DocLayoutSettings {
  const base: DocLayoutSettings = {
    showHeader: true,
    showFooter: true,
    headerImage: `${baseUrl}assets/img/kencana-letterhead-header.png`,
    footerImage: `${baseUrl}assets/img/kencana-letterhead-footer.png`,
    headerHeight: 64,
    headerGap: 28,
    footerHeight: 76,
    footerGap: 16,
    paddingX: 48,
    paddingY: 40,
    fontSize: 12,
    lineHeight: 1.55
  }
  if (ignoreSaved) return base
  try {
    const saved = localStorage.getItem(DOC_LAYOUT_STORAGE_KEY)
    if (saved) {
      return { ...base, ...JSON.parse(saved) }
    }
  } catch {
    // ignore storage errors
  }
  return base
}

function saveDocLayoutAsDefault() {
  try {
    localStorage.setItem(DOC_LAYOUT_STORAGE_KEY, JSON.stringify(docLayout.value))
    layoutDefaultSavedFeedback.value = true
    setTimeout(() => {
      layoutDefaultSavedFeedback.value = false
    }, 2500)
  } catch (e) {
    console.warn('Gagal menyimpan preferensi tata letak:', e)
  }
}

function resetDocLayoutToStandard() {
  previewEditState.layout_settings = getDefaultDocLayout(true)
}

function onCustomLetterheadUpload(e: Event, target: 'header' | 'footer') {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    alert('Ukuran file gambar maksimal 5MB.')
    input.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      if (!previewEditState.layout_settings) {
        previewEditState.layout_settings = getDefaultDocLayout()
      }
      if (target === 'header') {
        previewEditState.layout_settings.headerImage = reader.result
        previewEditState.layout_settings.showHeader = true
      } else {
        previewEditState.layout_settings.footerImage = reader.result
        previewEditState.layout_settings.showFooter = true
      }
    }
  }
  reader.readAsDataURL(file)
  input.value = ''
}

const docOutlineItems = computed(() => {
  if (previewContract.value?.doc_type === 'SOW') {
    return [
      { id: 'doc-sec-sow-header', label: 'Kop & Judul SOW' },
      { id: 'doc-sec-sow-meta', label: 'PIC, Proyek & Tanggal' },
      { id: 'doc-sec-sow-objective', label: 'Objective' },
      { id: 'doc-sec-sow-deliverables', label: 'Deliverables & Brief' },
      { id: 'doc-sec-sow-notes', label: 'Catatan Khusus' },
      { id: 'doc-sec-sow-sign', label: 'Tanda Tangan' }
    ]
  }
  return [
    { id: 'doc-sec-mou-header', label: 'Kop & Pembukaan' },
    { id: 'doc-sec-mou-parties', label: 'Identitas Para Pihak' },
    { id: 'doc-sec-mou-pasal1', label: 'Pasal 1 · Maksud & Tujuan' },
    { id: 'doc-sec-mou-pasal2', label: 'Pasal 2 · Ruang Lingkup' },
    { id: 'doc-sec-mou-deliverables', label: 'Tabel Deliverables' },
    { id: 'doc-sec-mou-pasal3', label: 'Pasal 3 · Pelaksanaan' },
    { id: 'doc-sec-mou-pasal4', label: 'Pasal 4 · Jangka Waktu' },
    { id: 'doc-sec-mou-pasal56', label: 'Pasal 5 & 6 · Addendum' },
    { id: 'doc-sec-mou-pasal7', label: 'Pasal 7 · Pembayaran' },
    { id: 'doc-sec-mou-pasal8', label: 'Pasal 8 & Tanda Tangan' }
  ]
})

function scrollToDocSection(id: string) {
  activeOutlineSection.value = id
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function autoResizeTextarea(e: Event) {
  const el = e.target as HTMLTextAreaElement | null
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}
const previewEditState = reactive<any>({
  title: '',
  doc_number: '',
  doc_type: 'MOU',
  // SOW specific
  pic_name: 'Adam',
  pic_phone: '+62 838 5452 6739',
  project_name: '',
  contract_date_text: '',
  objective: 'Edukasi produk',
  items: [] as any[],
  catatan_khusus: [] as string[],
  // MOU specific
  hari_perjanjian: 'Kamis',
  tanggal_teks: '',
  pihak_pertama: { nama: 'Lely Damayanti Setiawan', instansi: 'PT. Kencana Maju Bersama', jabatan: 'Direktur Utama', alamat: 'Jl. Bubutan No. 127-135' },
  pihak_kedua: { nama: '', instansi: '-', jabatan: 'Influencer', nik: '', alamat: '', kontak: '', username: '' },
  pasal_1_maksud: '',
  pasal_2_hak_kewajiban_p1: [] as string[],
  pasal_2_hak_kewajiban_p2: [] as string[],
  pasal_2_deliverables: [] as any[],
  pasal_2_lainnya: [] as string[],
  pasal_3_proses: '',
  pasal_3_lokasi: '',
  pasal_4_durasi: '',
  pasal_4_perpanjangan: '',
  pasal_4_pengakhiran: '',
  pasal_4_pemberhentian: [] as string[],
  pasal_5: [] as string[],
  pasal_6: [] as string[],
  pasal_7_deskripsi: '',
  pasal_7_termin: [] as any[],
  pasal_8: [] as string[],
  // shared
  nilai_kontrak: 0,
  tax_status: 'include',
  diterima_kol: 0,
  kampanye: '',
  layout_settings: getDefaultDocLayout(),
})

const docLayout = computed<DocLayoutSettings>(() => {
  if (!previewEditState.layout_settings) {
    return getDefaultDocLayout()
  }
  return previewEditState.layout_settings
})

const docCssVars = computed(() => {
  const l = docLayout.value
  return {
    '--doc-pad-x': `${l.paddingX}px`,
    '--doc-pad-y': `${l.paddingY}px`,
    '--doc-header-h': `${l.headerHeight}px`,
    '--doc-header-gap': `${l.headerGap}px`,
    '--doc-footer-h': `${l.footerHeight}px`,
    '--doc-footer-gap': `${l.footerGap}px`,
    '--doc-font-size': `${l.fontSize}px`,
    '--doc-line-height': `${l.lineHeight}`
  }
})

// Upload Signed Document Modal
const showUploadSignedModal = ref(false)
const uploadSignedTarget = ref<any>(null)
const signedFile = ref<File | null>(null)
const uploadSignedSubmitting = ref(false)

// ==========================================
// DATA LOADERS
// ==========================================
async function loadData() {
  loading.value = true
  try {
    const params: any = { month: currentMonth.value }
    if (planAccountFilter.value !== 'all') {
      params.account_id = planAccountFilter.value
    }
    const [pRes, kRes, aRes] = await Promise.all([
      socmedApi.getEndorsements(params),
      socmedApi.getKols(),
      socmedApi.getAccounts().catch(() => [])
    ])
    plans.value = (pRes && pRes.data) ? pRes.data : (Array.isArray(pRes) ? pRes : [])
    kols.value = (kRes && kRes.data) ? kRes.data : (Array.isArray(kRes) ? kRes : [])
    accounts.value = aRes || []
    if (kols.value.length > 0 && !planForm.kol_id) {
      planForm.kol_id = kols.value[0].id
    }
    if (accounts.value.length > 0 && !planForm.account_id) {
      planForm.account_id = accounts.value[0].id
    }
  } catch (e) {
    console.error('Failed to load endorsement data:', e)
  } finally {
    loading.value = false
  }
}

async function loadMeetings() {
  loadingMeetings.value = true
  try {
    const res = await socmedApi.getMeetings()
    meetings.value = res.data || []
  } catch (e) {
    console.error('Failed to load meetings:', e)
  } finally {
    loadingMeetings.value = false
  }
}

async function loadContracts() {
  loadingContracts.value = true
  try {
    const res = await socmedApi.getContracts()
    contracts.value = res.data || []
  } catch (e) {
    console.error('Failed to load contracts:', e)
  } finally {
    loadingContracts.value = false
  }
}

watch(activeTab, (tab) => {
  if (tab === 'meetings') loadMeetings()
  if (tab === 'contracts') loadContracts()
})

// ==========================================
// 1. ENDORSEMENT PLANS ACTIONS
// ==========================================
function openCreatePlan() {
  showCreatePlanModal.value = true
}

function addDeliverable() {
  planForm.deliverables.push({ platform: 'instagram', format: 'Reels', qty: 1, unit_price: 1000000 })
}

function removeDeliverable(idx: number) {
  planForm.deliverables.splice(idx, 1)
}

function recalcRate() {
  planForm.rate = planForm.deliverables.reduce((acc, curr) => acc + (curr.qty * curr.unit_price), 0)
}

async function submitCreatePlan() {
  if (!planForm.kol_id || !planForm.objective) {
    alert('KOL dan Objective wajib diisi.')
    return
  }
  createPlanSubmitting.value = true
  try {
    await socmedApi.createEndorsement(planForm)
    showCreatePlanModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal membuat plan endorsement: ' + (e.response?.data?.message || e.message))
  } finally {
    createPlanSubmitting.value = false
  }
}

function openScreening(plan: any) {
  screenTarget.value = plan
  screenSubmitting.value = false
  showScreenModal.value = true
}

async function submitScreening() {
  if (!screenTarget.value) return
  screenSubmitting.value = true
  try {
    const res = await socmedApi.screenKol(screenTarget.value.id, screenForm)
    alert(`Screening berhasil! Skor: ${res.data.score}/100 - Rekomendasi: ${res.data.recommendation.toUpperCase()}`)
    showScreenModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal submit screening: ' + (e.response?.data?.message || e.message))
  } finally {
    screenSubmitting.value = false
  }
}

function openPayment(plan: any) {
  paymentTarget.value = plan
  paymentForm.amount = plan.net_to_kol
  showPaymentModal.value = true
}

async function submitPayment() {
  if (!paymentTarget.value) return
  paymentSubmitting.value = true
  try {
    const fd = new FormData()
    fd.append('amount', paymentForm.amount.toString())
    fd.append('payment_term', paymentForm.payment_term)
    fd.append('paid_at', paymentForm.paid_at)
    if (paymentForm.note) fd.append('note', paymentForm.note)
    if (paymentProofFile.value) fd.append('proof_file', paymentProofFile.value)

    await socmedApi.recordPayment(paymentTarget.value.id, fd)
    alert('Pembayaran berhasil dicatat!')
    showPaymentModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal mencatat pembayaran: ' + (e.response?.data?.message || e.message))
  } finally {
    paymentSubmitting.value = false
  }
}

function openPostInsight(plan: any) {
  insightTarget.value = plan
  showInsightModal.value = true
}

async function submitPostInsight() {
  if (!insightTarget.value || !insightForm.post_url) {
    alert('URL postingan wajib diisi.')
    return
  }
  try {
    const res = await socmedApi.storePaidPostInsight(insightTarget.value.id, insightForm)
    alert(`Insight posting tayang tersimpan! Aktual CPE: Rp ${res.data.cpe}`)
    showInsightModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal menyimpan insight tayang: ' + (e.response?.data?.message || e.message))
  }
}

function openImpact(plan: any) {
  impactTarget.value = plan
  const insight = plan.post_insight || {}
  impactForm.views = insight.views || 35000
  impactForm.likes = insight.likes || 2500
  impactForm.comments = insight.comments || 120
  impactForm.shares = insight.shares || 300
  impactForm.saves = insight.saves || 450
  impactForm.followers_before = plan.kol?.followers || 25000
  impactForm.followers_after = Math.round(impactForm.followers_before * 1.03)
  impactForm.profile_visit_delta = 420
  impactForm.notes = plan.evaluation_notes || ''

  const cpv = Math.round((plan.rate || 5000000) / Math.max(1, impactForm.views))
  if (cpv <= 250) {
    impactForm.recommendation = 'kolaborasi_lagi'
    impactForm.impact_level = 'tinggi'
  } else {
    impactForm.recommendation = 'evaluasi_ulang'
    impactForm.impact_level = 'sedang'
  }
  showImpactModal.value = true
}

async function submitImpact() {
  if (!impactTarget.value) return
  try {
    await socmedApi.storeImpactEvaluation(impactTarget.value.id, impactForm)
    alert('Evaluasi dampak kerja sama berhasil disimpan ke riwayat KOL!')
    showImpactModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal menyimpan evaluasi impact: ' + (e.response?.data?.message || e.message))
  }
}

// ==========================================
// 2. KOL MEETING ACTIONS
// ==========================================
function openCreateMeeting(kolId?: any, planId?: any) {
  isEditingMeeting.value = false
  meetingForm.id = null
  meetingForm.kol_id = kolId || (kols.value[0]?.id || '')
  meetingForm.endorsement_id = planId || null
  meetingForm.title = 'Briefing Teknis Konten & Review Script'
  
  // Default to tomorrow 14:00
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(14, 0, 0, 0)
  meetingForm.meeting_date = d.toISOString().substring(0, 16)
  meetingForm.duration_minutes = 45
  meetingForm.platform_type = 'online'
  meetingForm.location_or_link = 'https://meet.google.com/kmb-' + Math.random().toString(36).substring(2, 8)
  meetingForm.internal_attendees = 'Citra Lestari (Social Media Analyst), David Santoso (Head of Marketing)'
  
  const selKol = kols.value.find(k => k.id == meetingForm.kol_id)
  meetingForm.external_attendees = selKol ? `${selKol.name} (${selKol.username}) & Manajer` : ''
  meetingForm.notes = ''
  meetingForm.action_items = ''
  meetingForm.status = 'scheduled'
  showMeetingModal.value = true
}

function openEditMeeting(meeting: any) {
  isEditingMeeting.value = true
  meetingForm.id = meeting.id
  meetingForm.kol_id = meeting.kol_id
  meetingForm.endorsement_id = meeting.endorsement_id
  meetingForm.title = meeting.title
  meetingForm.meeting_date = meeting.meeting_date ? new Date(meeting.meeting_date).toISOString().substring(0, 16) : ''
  meetingForm.duration_minutes = meeting.duration_minutes || 45
  meetingForm.platform_type = meeting.platform_type || 'online'
  meetingForm.location_or_link = meeting.location_or_link || ''
  meetingForm.internal_attendees = meeting.internal_attendees || ''
  meetingForm.external_attendees = meeting.external_attendees || ''
  meetingForm.notes = meeting.notes || ''
  meetingForm.action_items = meeting.action_items || ''
  meetingForm.status = meeting.status || 'scheduled'
  showMeetingModal.value = true
}

async function submitMeetingForm() {
  if (!meetingForm.kol_id || !meetingForm.title || !meetingForm.meeting_date) {
    alert('Nama Selebgram, Judul Meeting, dan Tanggal Waktu wajib diisi.')
    return
  }
  meetingSubmitting.value = true
  try {
    if (isEditingMeeting.value && meetingForm.id) {
      await socmedApi.updateMeeting(meetingForm.id, meetingForm)
      alert('Jadwal meeting berhasil diperbarui!')
    } else {
      await socmedApi.createMeeting(meetingForm)
      alert('Jadwal meeting baru dengan selebgram berhasil dibuat!')
    }
    showMeetingModal.value = false
    loadMeetings()
  } catch (e: any) {
    alert('Gagal menyimpan jadwal meeting: ' + (e.response?.data?.message || e.message))
  } finally {
    meetingSubmitting.value = false
  }
}

function openMoM(meeting: any) {
  momTarget.value = meeting
  momNotes.value = meeting.notes || ''
  momActionItems.value = meeting.action_items || ''
  momStatus.value = meeting.status === 'scheduled' ? 'completed' : meeting.status
  showMoMModal.value = true
}

async function submitMoM() {
  if (!momTarget.value) return
  momSubmitting.value = true
  try {
    await socmedApi.updateMeeting(momTarget.value.id, {
      notes: momNotes.value,
      action_items: momActionItems.value,
      status: momStatus.value,
    })
    alert('Notulen (MoM) & hasil meeting berhasil disimpan!')
    showMoMModal.value = false
    loadMeetings()
  } catch (e: any) {
    alert('Gagal menyimpan notulen: ' + (e.response?.data?.message || e.message))
  } finally {
    momSubmitting.value = false
  }
}

async function deleteMeeting(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus jadwal meeting ini?')) return
  try {
    await socmedApi.deleteMeeting(id)
    loadMeetings()
  } catch (e: any) {
    alert('Gagal menghapus meeting: ' + (e.response?.data?.message || e.message))
  }
}

const filteredMeetings = computed(() => {
  return meetings.value.filter(m => {
    if (meetingFilterStatus.value !== 'all' && m.status !== meetingFilterStatus.value) return false
    if (meetingFilterKol.value !== 'all' && m.kol_id != meetingFilterKol.value) return false
    if (meetingSearch.value) {
      const q = meetingSearch.value.toLowerCase()
      const titleMatch = m.title?.toLowerCase().includes(q)
      const kolMatch = m.kol?.name?.toLowerCase().includes(q) || m.kol?.username?.toLowerCase().includes(q)
      if (!titleMatch && !kolMatch) return false
    }
    return true
  })
})

// ==========================================
// 3. SOW & MOU CONTRACT BUILDER & TEMPLATE ACTIONS
// ==========================================
function getSOWDefaultTemplate(kolName = 'KOL', kolUsername = 'sarn_nab') {
  return {
    title: 'Scope of Work',
    doc_type: 'SOW',
    pic_name: 'Adam',
    pic_phone: '+62 838 5452 6739',
    project_name: `Endorsement @${kolUsername || 'sarn_nab'}`,
    contract_date_text: 'Oktober 2026',
    objective: 'Edukasi produk',
    items: [
      {
        item_request: 'Instagram mirror TikTok',
        qty: '1x',
        approach: 'transformasi before–after plus edukasi singkat (“kenapa material penting di ruang kecil”).',
        storyline_title: 'Storyline video utama (Reels mirror TikTok, 30–60 detik):',
        storyline: [
          'Hook (0–3 dtk): kondisi tiny house polos dengan teks “Tiny house kok terlihat biasa saja?”',
          'Masalah: plafon/dinding polos membuat ruang terasa datar dan sempit.',
          'Solusi: proses pemasangan 3D ceiling dan para-para (time-lapse).',
          'Reveal: hasil akhir, dengan close-up tekstur, permainan cahaya, dan sudut lebar.',
          'Testimoni: pendapat jujur KOL tentang kualitas, bobot, dan kemudahan pasang mengenai ceiling 3D / Para Para.',
          'Detail produk: Ceiling 3D & Para-para'
        ],
        talking_points_title: 'Talking Points Wajib',
        talking_points: [
          'Ruang kecil membutuhkan material berkualitas karena semuanya terlihat jelas.',
          'Pola Ceiling 3D dan garis Para-para menciptakan kedalaman dan ilusi ruang.',
          'Ceiling 3D bisa digunakan untuk ceiling dan cladding',
          'Para-para bisa digunakan untuk partisi dan ceiling di area teras/halaman/carport',
          'Bobot ringan, cocok untuk struktur tiny house.',
          'Finishing premium dan tahan lama ([sesuai spesifikasi]).',
          'Pemasangan praktis, hasil tetap rapi.',
          'Nama brand: KENCANA, Tagline: Ahlinya Baja Ringan #TidakTIPUTIPU (dari segi: Ketebalan PASTI, Berat PASTI, Sertifikasi SNI dan TKDN)'
        ]
      },
      {
        item_request: 'Live Instagram',
        qty: '1x',
        approach: 'Live interaktif Q&A pengenalan material bangunan ramah ruang bersama followers.',
        storyline_title: '',
        storyline: [],
        talking_points_title: 'Talking Points Utama',
        talking_points: [
          'Edukasi keunggulan genteng metal pasir dan rangka baja ringan Kencana.',
          'Informasi ketebalan pasti, berat pasti, dan sertifikasi resmi SNI & TKDN.'
        ]
      }
    ],
    catatan_khusus: [
      'Menggunakan pakaian sopan dan rapi',
      'Tag @kencana.bajaringan, caption dan hashtag #ahlinyabajaringan',
      'Isi atau atribut dalam video tidak boleh memuat senjata tajam, perkataan kotor, pembahasan politik dan unsur-unsur negatif lainnya untuk menjaga brand awareness yang beredar di masyarakat',
      'Keterlambatan edit dan upload konten dapat didiskusikan antara kedua belah pihak, maksimal 3 hari setelah take konten berlangsung'
    ],
    kantor_penjualan: {
      nama: 'KANTOR PUSAT PENJUALAN',
      gedung: 'Kencana Building Lt. 2',
      alamat: 'Jl. Bubutan 127-135 Surabaya',
      telp: 'Telp. 031 - 33601144',
      halo: 'Halo Kencana 0811-3115-8000'
    },
    kantor_administrasi: {
      nama: 'KANTOR PUSAT ADMINISTRASI',
      alamat: 'Jl. Raya By Pass Km 54, RT 003 RW 001 Jampirogo, Sooko, Mojokerto',
      telp: 'Telp. 0811 3113 9000'
    },
    website: 'www.kencanaindonesia.co.id',
    nilai_kontrak: 7500000,
    status_pajak: 'include',
    diterima_kol: 7312500,
    kampanye: 'Scope of Work (SOW) Teknis Kampanye Q4 Kencana'
  }
}

function getMOUDefaultTemplate(kolName = 'Agus Wahyuono', kolUsername = 'aguswahyuono', kolNik = '3603181608790012', kolContact = '0878-8385-0022', kolAlamat = 'Jl. Selaras 7 blok HV9, Cluster Harmony, Perumahan Talaga Bestari, Desa. Wanakerta, Kec. Sindang Jaya, Kab. Tangerang, Banten') {
  return {
    title: `PERJANJIAN KERJASAMA ENDORSEMENT ANTARA PT. KENCANA MAJU BERSAMA DAN ${(kolName || 'AGUS WAHYUONO').toUpperCase()}`,
    doc_type: 'MOU',
    hari_perjanjian: 'Kamis',
    tanggal_teks: '1 Oktober 2026',
    pihak_pertama: {
      nama: 'Lely Damayanti Setiawan',
      instansi: 'PT. Kencana Maju Bersama',
      jabatan: 'Direktur Utama',
      alamat: 'Jl. Bubutan No. 127-135'
    },
    pihak_kedua: {
      nama: kolName || 'Agus Wahyuono',
      instansi: '-',
      jabatan: 'Influencer',
      nik: kolNik || '3603181608790012',
      alamat: kolAlamat || 'Jl. Selaras 7 blok HV9, Cluster Harmony, Perumahan Talaga Bestari, Desa. Wanakerta, Kec. Sindang Jaya, Kab. Tangerang, Banten',
      kontak: kolContact || '0878-8385-0022',
      username: kolUsername || 'sarn_nab'
    },
    pasal_1_maksud: 'Maksud dilakukan perjanjian kerjasama ini adalah untuk melakukan endorsement (kontrak eksklusif 6 bulan) yang tayang di Youtube, Facebook, dan Tiktok mengenai DIY produk baja ringan KENCANA secara berkala setiap bulannya dengan jenis produk dan proyek DIY yang berbeda berdasarkan diskusi PARA PIHAK setiap bulannya, dengan detail yang disampaikan melalui pasal 2.',
    pasal_2_hak_kewajiban_p1: [
      'PARA PIHAK dapat melakukan koordinasi terkait konten yang diproduksi dan diunggah di kanal media sosial yang telah disepakati sesuai di poin 2 pasal 2 di bawah ini.',
      'PIHAK PERTAMA dapat menginisiasi jadwal unggah konten PIHAK KEDUA.',
      'PIHAK PERTAMA berhak mengetahui informasi, penjelasan atau peringatan terlebih dahulu terhadap konten yang hilang dan atau pengarsipan konten pada beberapa akun yang tercantum di Scope of Work (SoW).',
      'PIHAK PERTAMA berhak untuk menerima insight dari setiap konten yang terunggah di kanal media sosial Instagram, YouTube milik PIHAK KEDUA H+7 setelah 1 konten terunggah per bulannya untuk kebutuhan reporting PIHAK PERTAMA.',
      'PIHAK PERTAMA melakukan pengiriman kebutuhan baja ringan/material setiap bulannya dengan jenis produk yang berbeda untuk proyek DIY yang berbeda berdasarkan hasil diskusi dan kesepakatan PARA PIHAK setiap bulannya dan dapat pula melalui proses drafter, pengecekan harga dan stok yang tersedia.'
    ],
    pasal_2_hak_kewajiban_p2: [
      'Proses produksi dan unggah konten dilakukan oleh PIHAK KEDUA.',
      'PIHAK KEDUA dapat menginisiasi briefing konten sesuai dengan tren yang ada serta memberikan saran serta masukan agar hasil engagement konten menjadi maksimal.',
      'PIHAK KEDUA berkewajiban untuk menjaga konten terunggah di beberapa akun media sosial PIHAK KEDUA secara permanen.',
      'PIHAK KEDUA berkewajiban memberikan informasi, penjelasan atau peringatan terlebih dahulu terhadap konten yang hilang dan atau pengarsipan konten pada akun PIHAK KEDUA yang tercantum di Scope of Work (SoW).',
      'PIHAK KEDUA berhak mengirimkan preview konten terlebih dahulu sebelum melakukan unggah konten di kanal media sosial PIHAK KEDUA.',
      'PIHAK KEDUA berkewajiban untuk mengirimkan insight sosial media masing-masing akun H+7 setelah setiap konten terunggah untuk kebutuhan reporting PIHAK PERTAMA.',
      'PIHAK KEDUA melakukan produksi dan unggah konten pembangunan dan atau promo / produk PT Kencana Maju Bersama yang tayang di Instagram.',
      'PIHAK KEDUA memberikan file edited yang telah diproduksi kepada PIHAK PERTAMA sebagai owning konten.',
      'Terkait dengan konten, PIHAK KEDUA wajib melakukan produksi, edit, dan unggah konten tanpa adanya dukungan SDM dari PIHAK PERTAMA.',
      'SDM dan biaya tukang untuk pembangunan dan produksi konten, 100% (seratus persen) ditanggung oleh PIHAK KEDUA.',
      'PIHAK KEDUA membebaskan PIHAK PERTAMA dari segala tanggung jawab atas biaya kerugian yang timbul akibat kesalahan proses konstruksi / pembangunan dalam produksi konten.',
      'PIHAK KEDUA membebaskan PIHAK PERTAMA dari tanggung jawab atas kecelakaan kerja selama proses konstruksi / pembangunan berlangsung.'
    ],
    pasal_2_deliverables: [
      {
        item: '6x Video panjang (durasi min. 8 menit)\nPlatform: YouTube, TikTok, dan Facebook',
        detail: 'Brief detail ada di Scope of Work (SoW)'
      },
      {
        item: '6x Video pendek (durasi min. 90 detik)\nPlatform: YouTube, TikTok, dan Facebook',
        detail: 'Eksklusif maksimal 3 produk'
      }
    ],
    pasal_2_lainnya: [
      'Perihal caption, dapat meminta approval melalui tim marketing.',
      'Footer dan header frame konten dapat disiapkan oleh PIHAK PERTAMA.',
      'Hal lainnya yang belum tertera pada MoU ini dapat didiskusikan melalui meeting online maupun chat via WhatsApp dengan tim marketing.'
    ],
    pasal_3_proses: 'Proses pembuatan konten DIY akan dilaksanakan setiap bulannya selama masa berlaku perjanjian kerjasama ini.',
    pasal_3_lokasi: 'Jl. Selaras 7 blok HV9, Cluster Harmony, Perumahan Talaga Bestari, Desa. Wanakerta, Kec. Sindang Jaya, Kab. Tangerang, Banten',
    pasal_4_durasi: 'Perjanjian kerjasama ini berlaku selama 6 (enam) bulan, terhitung sejak tanggal 1 Oktober 2026 hingga 31 Maret 2027.',
    pasal_4_perpanjangan: 'Perjanjian kerjasama ini dapat diperpanjang atas dasar kesepakatan PARA PIHAK, dimana salah satu pihak dapat mengajukan permohonan secara tertulis kepada pihak lainnya, sebelum berakhirnya jangka waktu perjanjian kerjasama.',
    pasal_4_pengakhiran: 'PIHAK PERTAMA dapat mengakhiri perjanjian kerjasama dengan terlebih dahulu memberikan pemberitahuan secara tertulis kepada PIHAK KEDUA apabila terbukti melakukan pelanggaran hukum tindak pidana, pelanggaran norma dan atau etika yang dapat mempengaruhi brand image PIHAK PERTAMA.',
    pasal_4_pemberhentian: [
      'Tidak melakukan kewajiban yang telah disepakati bersama.',
      'PIHAK KEDUA melakukan tindak pidana, seperti: pembunuhan, tindak kekerasan, pemerkosaan, pencurian, perampokan, perampasan, penipuan, penganiayaan dan lainnya yang bersifat merugikan brand image PIHAK PERTAMA.'
    ],
    pasal_5: [
      'Apabila terjadi perselisihan antara PARA PIHAK, akan diselesaikan secara musyawarah untuk mencapai mufakat.',
      'Jika kesepakatan tidak mencapai musyawarah mufakat atau tidak ada itikad baik dari PARA PIHAK maka, perselisihan akan dibawa kepada pihak Kepolisian setempat.'
    ],
    pasal_6: [
      'Bila terjadi ketidaksesuaian antara rencana dan kondisi riil dalam pelaksanaan akan dilakukan perubahan sesuai kesepakatan PARA PIHAK.',
      'Perjanjian kerjasama dapat diubah dan/atau ditambahkan hanya dengan kesepakatan tertulis dari PARA PIHAK.'
    ],
    pasal_7_deskripsi: 'Pembayaran kerjasama endorsement dilakukan melalui 2 (dua) termin, yaitu termin I pada bulan Oktober 2026 dan termin II pada bulan Januari 2027 (atau setiap 3 bulan sekali), selambatnya sebelum akhir setiap bulan Oktober 2026 dan Januari 2027.',
    pasal_7_termin: [
      { termin: 'Termin I', dpp: 37500000, pph: 937500, total: 36562500, keterangan: 'Bulan Oktober 2026' },
      { termin: 'Termin II', dpp: 37500000, pph: 937500, total: 36562500, keterangan: 'Bulan Januari 2027' }
    ],
    pasal_8: [
      'Perjanjian kerjasama ini akan batal dengan sendirinya jika dalam keadaan atau situasi yang memaksa, seperti: bencana alam, pemberontakan, perang, huru-hara, kerusuhan, Peraturan Pemerintah atau apapun yang mengakibatkan kerja ini tidak mungkin lagi untuk diwujudkan.',
      'Force Majeure wajib diberitahukan secara tertulis selambat-lambatnya satu kali dua puluh empat jam (24) jam, masing-masing kepada:'
    ],
    nilai_kontrak: 75000000,
    status_pajak: 'include',
    diterima_kol: 73125000,
    kampanye: 'Nota Kesepahaman Kemitraan Konten Digital Kencana x ' + (kolName || 'Agus Wahyuono')
  }
}

function normalizeContractData(contract: any) {
  if (!contract) return {}
  const b = contract.body_json || {}
  const kolName = contract.kol?.name || b.pihak_kedua?.nama || 'KOL'
  const kolUsername = contract.kol?.username || b.pihak_kedua?.username || 'sarn_nab'
  const isSow = contract.doc_type === 'SOW'

  if (isSow) {
    const def = getSOWDefaultTemplate(kolName, kolUsername)
    return {
      title: b.title || def.title,
      doc_type: 'SOW',
      doc_number: contract.doc_number || b.doc_number || '',
      kol_id: contract.kol_id || b.kol_id || (kols.value[0]?.id || 1),
      endorsement_id: contract.endorsement_id || b.endorsement_id || null,
      pic_name: b.pic_name || def.pic_name,
      pic_phone: b.pic_phone || b.pic_internal || def.pic_phone,
      project_name: b.project_name || `Endorsement @${kolUsername}`,
      contract_date_text: b.contract_date_text || def.contract_date_text,
      objective: b.objective || def.objective,
      items: (b.items && b.items.length) ? b.items : (b.deliverables && b.deliverables.length ? b.deliverables.map((d: any) => ({
        item_request: d.format || d.item_request || 'Video Konten',
        qty: d.qty ? `${d.qty}x` : '1x',
        approach: d.specs || def.items[0].approach,
        storyline_title: def.items[0].storyline_title,
        storyline: def.items[0].storyline,
        talking_points_title: def.items[0].talking_points_title,
        talking_points: def.items[0].talking_points
      })) : def.items),
      catatan_khusus: (b.catatan_khusus && b.catatan_khusus.length) ? b.catatan_khusus : def.catatan_khusus,
      kantor_penjualan: b.kantor_penjualan || def.kantor_penjualan,
      kantor_administrasi: b.kantor_administrasi || def.kantor_administrasi,
      website: b.website || def.website,
      nilai_kontrak: b.nilai_kontrak || def.nilai_kontrak,
      status_pajak: b.status_pajak || def.status_pajak,
      diterima_kol: b.diterima_kol || def.diterima_kol,
      kampanye: b.kampanye || def.kampanye,
      pihak_kedua: b.pihak_kedua || { nama: kolName, username: kolUsername },
      layout_settings: { ...getDefaultDocLayout(), ...(b.layout_settings || {}) }
    }
  } else {
    const def = getMOUDefaultTemplate(kolName, kolUsername)
    return {
      title: b.title || def.title,
      doc_type: 'MOU',
      doc_number: contract.doc_number || b.doc_number || '',
      kol_id: contract.kol_id || b.kol_id || (kols.value[0]?.id || 1),
      endorsement_id: contract.endorsement_id || b.endorsement_id || null,
      hari_perjanjian: b.hari_perjanjian || def.hari_perjanjian,
      tanggal_teks: b.tanggal_teks || def.tanggal_teks,
      pihak_pertama: {
        nama: b.pihak_pertama?.nama || b.pihak_pertama?.perwakilan || def.pihak_pertama.nama,
        instansi: b.pihak_pertama?.instansi || b.pihak_pertama?.nama_pt || def.pihak_pertama.instansi,
        jabatan: b.pihak_pertama?.jabatan || def.pihak_pertama.jabatan,
        alamat: b.pihak_pertama?.alamat || def.pihak_pertama.alamat
      },
      pihak_kedua: {
        nama: b.pihak_kedua?.nama || kolName,
        instansi: b.pihak_kedua?.instansi || '-',
        jabatan: b.pihak_kedua?.jabatan || 'Influencer',
        nik: b.pihak_kedua?.nik || b.pihak_kedua?.nik_npwp || def.pihak_kedua.nik,
        alamat: b.pihak_kedua?.alamat || def.pihak_kedua.alamat,
        kontak: b.pihak_kedua?.kontak || def.pihak_kedua.kontak,
        username: b.pihak_kedua?.username || kolUsername
      },
      pasal_1_maksud: b.pasal_1_maksud || def.pasal_1_maksud,
      pasal_2_hak_kewajiban_p1: (b.pasal_2_hak_kewajiban_p1 && b.pasal_2_hak_kewajiban_p1.length) ? b.pasal_2_hak_kewajiban_p1 : def.pasal_2_hak_kewajiban_p1,
      pasal_2_hak_kewajiban_p2: (b.pasal_2_hak_kewajiban_p2 && b.pasal_2_hak_kewajiban_p2.length) ? b.pasal_2_hak_kewajiban_p2 : def.pasal_2_hak_kewajiban_p2,
      pasal_2_deliverables: (b.pasal_2_deliverables && b.pasal_2_deliverables.length) ? b.pasal_2_deliverables : (b.deliverables && b.deliverables.length ? b.deliverables.map((d: any) => ({
        item: `${d.qty || 1}x ${d.format || 'Video'}\nPlatform: ${d.platform || 'Sosial Media'}`,
        detail: d.specs || 'Brief detail ada di Scope of Work (SoW)'
      })) : def.pasal_2_deliverables),
      pasal_2_lainnya: (b.pasal_2_lainnya && b.pasal_2_lainnya.length) ? b.pasal_2_lainnya : def.pasal_2_lainnya,
      pasal_3_proses: b.pasal_3_proses || def.pasal_3_proses,
      pasal_3_lokasi: b.pasal_3_lokasi || def.pasal_3_lokasi,
      pasal_4_durasi: b.pasal_4_durasi || def.pasal_4_durasi,
      pasal_4_perpanjangan: b.pasal_4_perpanjangan || def.pasal_4_perpanjangan,
      pasal_4_pengakhiran: b.pasal_4_pengakhiran || def.pasal_4_pengakhiran,
      pasal_4_pemberhentian: (b.pasal_4_pemberhentian && b.pasal_4_pemberhentian.length) ? b.pasal_4_pemberhentian : def.pasal_4_pemberhentian,
      pasal_5: (b.pasal_5 && b.pasal_5.length) ? b.pasal_5 : def.pasal_5,
      pasal_6: (b.pasal_6 && b.pasal_6.length) ? b.pasal_6 : def.pasal_6,
      pasal_7_deskripsi: b.pasal_7_deskripsi || def.pasal_7_deskripsi,
      pasal_7_termin: (b.pasal_7_termin && b.pasal_7_termin.length) ? b.pasal_7_termin : (b.termin_pembayaran && b.termin_pembayaran.length ? b.termin_pembayaran.map((t: any) => ({
        termin: t.nama || 'Termin',
        dpp: t.nominal ? Math.round(t.nominal / 0.975) : 37500000,
        pph: t.nominal ? Math.round((t.nominal / 0.975) * 0.025) : 937500,
        total: t.nominal || 36562500,
        keterangan: t.syarat || ''
      })) : def.pasal_7_termin),
      pasal_8: (b.pasal_8 && b.pasal_8.length) ? b.pasal_8 : def.pasal_8,
      nilai_kontrak: b.nilai_kontrak || def.nilai_kontrak,
      status_pajak: b.status_pajak || def.status_pajak,
      diterima_kol: b.diterima_kol || def.diterima_kol,
      kampanye: b.kampanye || def.kampanye,
      layout_settings: { ...getDefaultDocLayout(), ...(b.layout_settings || {}) }
    }
  }
}

function getFixedClausesForType(type: 'MOU' | 'SOW') {
  if (type === 'MOU') {
    return [
      {
        judul: 'PASAL 1 - MAKSUD & TUJUAN',
        poin: [
          'Maksud dilakukan perjanjian kerjasama ini adalah untuk melakukan endorsement (kontrak eksklusif 6 bulan) yang tayang di Youtube, Facebook, dan Tiktok mengenai DIY produk baja ringan KENCANA secara berkala setiap bulannya dengan jenis produk dan proyek DIY yang berbeda berdasarkan diskusi PARA PIHAK setiap bulannya, dengan detail yang disampaikan melalui pasal 2.'
        ]
      },
      {
        judul: 'PASAL 2 - RUANG LINGKUP & KEWAJIBAN PIHAK PERTAMA',
        poin: [
          'a. PARA PIHAK dapat melakukan koordinasi terkait konten yang diproduksi dan diunggah di kanal media sosial yang telah disepakati.',
          'b. PIHAK PERTAMA dapat menginisiasi jadwal unggah konten PIHAK KEDUA.',
          'c. PIHAK PERTAMA berhak mengetahui informasi atau peringatan terlebih dahulu terhadap konten yang hilang/diarsipkan pada akun SoW.',
          'd. PIHAK PERTAMA berhak untuk menerima insight dari setiap konten terunggah H+7 per bulannya untuk kebutuhan reporting.',
          'e. PIHAK PERTAMA melakukan pengiriman kebutuhan baja ringan/material setiap bulannya untuk proyek DIY.'
        ]
      },
      {
        judul: 'PASAL 2 - HAK DAN KEWAJIBAN PIHAK KEDUA',
        poin: [
          'a. Proses produksi dan unggah konten dilakukan oleh PIHAK KEDUA.',
          'b. PIHAK KEDUA dapat menginisiasi briefing konten dan memberikan saran masukan agar engagement konten maksimal.',
          'c. PIHAK KEDUA berkewajiban untuk menjaga konten terunggah secara permanen.',
          'd. PIHAK KEDUA wajib memberikan peringatan terlebih dahulu terhadap konten yang hilang/diarsipkan.',
          'e. PIHAK KEDUA berhak mengirimkan preview konten terlebih dahulu sebelum melakukan unggah.',
          'f. PIHAK KEDUA berkewajiban mengirimkan insight media sosial H+7 setelah setiap konten terunggah.',
          'g. SDM dan biaya tukang untuk pembangunan dan produksi konten 100% ditanggung oleh PIHAK KEDUA.',
          'h. PIHAK KEDUA membebaskan PIHAK PERTAMA dari tanggung jawab atas kecelakaan kerja selama proses konstruksi berlangsung.'
        ]
      },
      {
        judul: 'PASAL 3 - PELAKSANAAN',
        poin: [
          'a. Proses pembuatan konten DIY akan dilaksanakan setiap bulannya selama masa berlaku perjanjian kerjasama ini.',
          'b. Lokasi pembuatan di Jl. Selaras 7 blok HV9, Cluster Harmony, Perumahan Talaga Bestari, Kab. Tangerang, Banten.'
        ]
      },
      {
        judul: 'PASAL 4 - JANGKA WAKTU',
        poin: [
          '1. Perjanjian kerjasama ini berlaku selama 6 (enam) bulan, terhitung sejak tanggal 1 Oktober 2026 hingga 31 Maret 2027.',
          '2. Perjanjian dapat diperpanjang atas dasar kesepakatan tertulis PARA PIHAK sebelum berakhirnya jangka waktu.',
          '3. PIHAK PERTAMA dapat mengakhiri perjanjian apabila terbukti pelanggaran norma/pidana yang mempengaruhi brand image.'
        ]
      },
      {
        judul: 'PASAL 5 - PENYELESAIAN PERSELISIHAN',
        poin: [
          '1. Apabila terjadi perselisihan antara PARA PIHAK, akan diselesaikan secara musyawarah untuk mencapai mufakat.',
          '2. Jika kesepakatan tidak tercapai, perselisihan akan dibawa kepada pihak Kepolisian setempat.'
        ]
      },
      {
        judul: 'PASAL 6 - ADDENDUM',
        poin: [
          '1. Bila terjadi ketidaksesuaian antara rencana dan kondisi riil pelaksanaan akan dilakukan perubahan sesuai kesepakatan PARA PIHAK.',
          '2. Perjanjian kerjasama dapat diubah dan/atau ditambahkan hanya dengan kesepakatan tertulis dari PARA PIHAK.'
        ]
      },
      {
        judul: 'PASAL 7 - METODE PEMBAYARAN',
        poin: [
          '1. Pembayaran kerjasama endorsement dilakukan melalui 2 (dua) termin: Termin I (Oktober 2026) dan Termin II (Januari 2027).',
          '2. Rincian: Termin I DPP Rp 37.500.000, PPh 2.5% Rp 937.500, Total Bayar Rp 36.562.500. Termin II DPP Rp 37.500.000, PPh 2.5% Rp 937.500, Total Bayar Rp 36.562.500.'
        ]
      },
      {
        judul: 'PASAL 8 - FORCE MAJEURE',
        poin: [
          '1. Perjanjian batal dengan sendirinya jika dalam keadaan memaksa (bencana alam, huru-hara, peraturan pemerintah).',
          '2. Force Majeure wajib diberitahukan tertulis selambat-lambatnya 1x24 jam kepada masing-masing pihak.'
        ]
      }
    ]
  } else {
    return [
      {
        judul: 'Storyline Video Utama (Reels mirror TikTok, 30–60 detik)',
        poin: [
          '1. Hook (0–3 dtk): kondisi tiny house polos dengan teks "Tiny house kok terlihat biasa saja?"',
          '2. Masalah: plafon/dinding polos membuat ruang terasa datar dan sempit.',
          '3. Solusi: proses pemasangan 3D ceiling dan para-para (time-lapse).',
          '4. Reveal: hasil akhir, dengan close-up tekstur, permainan cahaya, dan sudut lebar.',
          '5. Testimoni: pendapat jujur KOL tentang kualitas, bobot, dan kemudahan pasang mengenai ceiling 3D / Para Para.',
          '6. Detail produk: Ceiling 3D & Para-para Kencana.'
        ]
      },
      {
        judul: 'Talking Points Wajib',
        poin: [
          '1. Ruang kecil membutuhkan material berkualitas karena semuanya terlihat jelas.',
          '2. Pola Ceiling 3D dan garis Para-para menciptakan kedalaman dan ilusi ruang.',
          '3. Ceiling 3D bisa digunakan untuk ceiling dan cladding.',
          '4. Para-para bisa digunakan untuk partisi dan ceiling di area teras/halaman/carport.',
          '5. Bobot ringan, cocok untuk struktur tiny house.',
          '6. Finishing premium dan tahan lama ([sesuai spesifikasi]).',
          '7. Pemasangan praktis, hasil tetap rapi.',
          '8. Nama brand: KENCANA, Tagline: Ahlinya Baja Ringan #TidakTIPUTIPU (dari segi: Ketebalan PASTI, Berat PASTI, Sertifikasi SNI dan TKDN).'
        ]
      },
      {
        judul: 'Catatan Khusus',
        poin: [
          '1. Menggunakan pakaian sopan dan rapi.',
          '2. Tag @kencana.bajaringan, caption dan hashtag #ahlinyabajaringan.',
          '3. Isi atau atribut dalam video tidak boleh memuat senjata tajam, perkataan kotor, pembahasan politik dan unsur-unsur negatif lainnya.',
          '4. Keterlambatan edit dan upload konten dapat didiskusikan antara kedua belah pihak, maksimal 3 hari setelah take konten berlangsung.'
        ]
      }
    ]
  }
}

function openCreateContract(type: 'MOU' | 'SOW' = 'MOU', prefillPlan?: any) {
  const selKol = prefillPlan ? kols.value.find(k => k.id == prefillPlan.kol_id) : (kols.value[0] || null)
  const kolName = selKol?.name || 'Agus Wahyuono'
  const kolUsername = selKol?.username || 'sarn_nab'
  const kolId = selKol?.id || (kols.value[0]?.id || 1)

  let baseBody: any = {}
  if (type === 'SOW') {
    baseBody = getSOWDefaultTemplate(kolName, kolUsername)
    if (prefillPlan) {
      baseBody.endorsement_id = prefillPlan.id
      baseBody.kol_id = prefillPlan.kol_id
      baseBody.project_name = `Endorsement @${kolUsername}`
      if (prefillPlan.deliverables?.length) {
        baseBody.items = prefillPlan.deliverables.map((d: any) => ({
          item_request: d.format,
          qty: `${d.qty || 1}x`,
          approach: 'Review produk baja ringan SNI Kencana',
          storyline_title: 'Storyline video utama (Reels mirror TikTok, 30–60 detik):',
          storyline: [
            '1. Hook (0–3 dtk): Masalah struktur bangunan.',
            '2. Solusi: Gunakan material baja ringan Kencana ber-SNI.',
            '3. Review & Reveal: Pemasangan rapi dan kokoh.',
            '4. Call to Action: Cek link di bio untuk katalog lengkap.'
          ],
          talking_points_title: 'Talking Points Wajib',
          talking_points: [
            '1. Ahlinya Baja Ringan #TidakTIPUTIPU',
            '2. Ketebalan dan berat PASTI sesuai standar SNI & TKDN'
          ]
        }))
      }
    }
  } else {
    baseBody = getMOUDefaultTemplate(kolName, kolUsername, selKol?.nik_npwp, selKol?.contact, selKol?.address)
    if (prefillPlan) {
      baseBody.endorsement_id = prefillPlan.id
      baseBody.kol_id = prefillPlan.kol_id
      baseBody.nilai_kontrak = prefillPlan.rate || 75000000
      baseBody.diterima_kol = prefillPlan.net_to_kol || 73125000
      if (prefillPlan.deliverables?.length) {
        baseBody.pasal_2_deliverables = prefillPlan.deliverables.map((d: any) => ({
          item: `${d.qty || 1}x ${d.format || 'Video'}\nPlatform: ${d.platform || 'Sosial Media'}`,
          detail: d.specs || 'Brief detail ada di Scope of Work (SoW)'
        }))
      }
    }
  }

  const currentYear = new Date().getFullYear()
  const romanMonth = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][new Date().getMonth()]
  const countThisYear = contracts.value.filter(c => c.doc_type === type).length + 1
  const draftDocNumber = `${String(countThisYear).padStart(3, '0')}/${type}/KMB/${romanMonth}/${currentYear}`

  previewContract.value = {
    id: null,
    doc_type: type,
    doc_number: draftDocNumber,
    kol_id: kolId,
    kol: selKol,
    endorsement_id: prefillPlan ? prefillPlan.id : null,
    status: 'draft',
    body_json: baseBody
  }

  const normalized = normalizeContractData(previewContract.value)
  Object.assign(previewEditState, normalized)
  previewViewMode.value = 'edit' // Start directly in edit mode on the document
  previewSaveSuccess.value = false
  showContractPreviewModal.value = true

  nextTick(() => {
    const el = document.getElementById('contract-scroll-container')
    if (el) el.scrollTop = 0
  })
}

function onKolChangedInContract() {
  const selKol = kols.value.find(k => k.id == contractForm.kol_id)
  if (selKol) {
    contractForm.second_party.nama = selKol.name
    contractForm.second_party.username = selKol.username
    contractForm.second_party.kontak = selKol.contact || ''
    contractForm.second_party.rekening = selKol.payment_account || 'BCA 123-456-7890 a/n ' + selKol.name
    if (contractForm.doc_type === 'MOU') {
      contractForm.title = `PERJANJIAN KERJASAMA ENDORSEMENT ANTARA PT. KENCANA MAJU BERSAMA DAN ${selKol.name.toUpperCase()}`
    } else {
      contractForm.title = 'Scope of Work'
    }
  }
}

function switchDocType(type: 'MOU' | 'SOW') {
  contractForm.doc_type = type
  const selKol = kols.value.find(k => k.id == contractForm.kol_id)
  const kolName = selKol?.name || 'KOL'
  const kolUsername = selKol?.username || 'username'

  if (type === 'SOW') {
    const sow = getSOWDefaultTemplate(kolName, kolUsername)
    contractForm.title = sow.title
    contractForm.pic_internal = `${sow.pic_name} (${sow.pic_phone})`
    contractForm.first_party = {
      nama_pt: 'PT Kencana Maju Bersama',
      perwakilan: 'Adam',
      jabatan: 'PIC Endorsement & Partnership',
      alamat: 'Jl. Bubutan No. 127-135 Surabaya',
      kontak: '+62 838 5452 6739',
    }
    contractForm.deliverables = [
      { format: 'Instagram mirror TikTok', platform: 'TikTok', qty: 1, unit_price: 5000000, specs: 'Transformasi before-after & edukasi produk Kencana' },
      { format: 'Live Instagram', platform: 'Instagram', qty: 1, unit_price: 2500000, specs: 'Live session interaktif keunggulan genteng metal pasir' },
    ]
    contractForm.nilai_kontrak = 7500000
    contractForm.diterima_kol = 7312500
    contractForm.tax_status = 'include'
    contractForm.klausul_pasal = getFixedClausesForType('SOW')
  } else {
    const mou = getMOUDefaultTemplate(kolName, kolUsername)
    contractForm.title = mou.title
    contractForm.first_party = {
      nama_pt: 'PT Kencana Maju Bersama',
      perwakilan: 'Lely Damayanti Setiawan',
      jabatan: 'Direktur Utama',
      alamat: 'Jl. Bubutan No. 127-135 Surabaya',
      kontak: '(031) 33601144 / 0811-3115-8000',
    }
    contractForm.deliverables = [
      { format: '6x Video panjang (durasi min. 8 menit)', platform: 'YouTube', qty: 6, unit_price: 10000000, specs: 'Brief detail ada di Scope of Work (SoW)' },
      { format: '6x Video pendek (durasi min. 90 detik)', platform: 'TikTok', qty: 6, unit_price: 2500000, specs: 'Eksklusif maksimal 3 produk' },
    ]
    contractForm.nilai_kontrak = 75000000
    contractForm.diterima_kol = 73125000
    contractForm.tax_status = 'include'
    contractForm.klausul_pasal = getFixedClausesForType('MOU')
  }
}

function addContractDeliverable() {
  contractForm.deliverables.push({ format: 'IG Reels', platform: 'Instagram', qty: 1, unit_price: 2000000, specs: 'Video 60 detik' })
  recalcContractValues()
}

function removeContractDeliverable(idx: number) {
  contractForm.deliverables.splice(idx, 1)
  recalcContractValues()
}

function recalcContractValues() {
  const total = contractForm.deliverables.reduce((acc, curr) => acc + (curr.qty * curr.unit_price), 0)
  contractForm.nilai_kontrak = total
  if (contractForm.tax_status === 'include') {
    contractForm.diterima_kol = Math.round(total * 0.975)
  } else {
    contractForm.diterima_kol = total
  }
  const dpNominal = Math.round(contractForm.diterima_kol * 0.5)
  const pelunasanNominal = contractForm.diterima_kol - dpNominal
  contractForm.termin_pembayaran = [
    { nama: 'Termin I (DP 50%)', persen: 50, nominal: dpNominal, syarat: 'Setelah dokumen ' + contractForm.doc_type + ' ditandatangani' },
    { nama: 'Termin II (Pelunasan 50%)', persen: 50, nominal: pelunasanNominal, syarat: 'Setelah seluruh konten tayang & insight 7 hari diserahkan' },
  ]
}

function addPasal() {
  const nextNo = contractForm.klausul_pasal.length + 1
  contractForm.klausul_pasal.push({
    judul: `Pasal ${nextNo} - Ketentuan Tambahan`,
    poin: ['Ketentuan khusus poin 1.', 'Ketentuan khusus poin 2.']
  })
}

function removePasal(idx: number) {
  contractForm.klausul_pasal.splice(idx, 1)
}

function addPoin(pasalIdx: number) {
  contractForm.klausul_pasal[pasalIdx].poin.push('Poin ketentuan baru.')
}

function removePoin(pasalIdx: number, poinIdx: number) {
  contractForm.klausul_pasal[pasalIdx].poin.splice(poinIdx, 1)
}

async function submitContractBuilder() {
  if (!contractForm.kol_id || !contractForm.title) {
    alert('Pilih KOL dan isi Judul Dokumen.')
    return
  }
  contractBuilderSubmitting.value = true
  try {
    const selKol = kols.value.find(k => k.id == contractForm.kol_id)
    const kolName = selKol?.name || contractForm.second_party.nama || 'KOL'
    const kolUsername = selKol?.username || contractForm.second_party.username || 'username'

    let baseBody: any = {}
    if (contractForm.doc_type === 'SOW') {
      baseBody = getSOWDefaultTemplate(kolName, kolUsername)
      baseBody.title = contractForm.title
      baseBody.kampanye = contractForm.kampanye
      baseBody.nilai_kontrak = contractForm.nilai_kontrak
      baseBody.diterima_kol = contractForm.diterima_kol
      baseBody.status_pajak = contractForm.tax_status
      baseBody.deliverables = contractForm.deliverables
      baseBody.klausul_pasal = contractForm.klausul_pasal
      baseBody.termin_pembayaran = contractForm.termin_pembayaran
      if (contractForm.pic_internal) {
        baseBody.pic_name = contractForm.pic_internal.split('(')[0].trim() || 'Adam'
      }
    } else {
      baseBody = getMOUDefaultTemplate(kolName, kolUsername, contractForm.second_party.nik_npwp, contractForm.second_party.kontak, contractForm.second_party.alamat)
      baseBody.title = contractForm.title
      baseBody.kampanye = contractForm.kampanye
      baseBody.nilai_kontrak = contractForm.nilai_kontrak
      baseBody.diterima_kol = contractForm.diterima_kol
      baseBody.status_pajak = contractForm.tax_status
      baseBody.pihak_pertama = contractForm.first_party
      baseBody.pihak_kedua = contractForm.second_party
      baseBody.deliverables = contractForm.deliverables
      baseBody.klausul_pasal = contractForm.klausul_pasal
      baseBody.termin_pembayaran = contractForm.termin_pembayaran
    }

    const payload = {
      doc_type: contractForm.doc_type,
      kol_id: contractForm.kol_id,
      endorsement_id: contractForm.endorsement_id || null,
      doc_number: contractForm.doc_number || undefined,
      body_json: baseBody,
      status: contractForm.status || 'menunggu_ttd'
    }

    let savedContract: any = null
    if (contractBuilderMode.value === 'edit' && contractBuilderTargetId.value) {
      const res = await socmedApi.updateContract(contractBuilderTargetId.value, payload)
      savedContract = res.data
      alert('Dokumen berhasil diperbarui!')
    } else {
      const res = await socmedApi.createCustomContract(payload)
      savedContract = res.data
      alert(`Dokumen ${contractForm.doc_type} berhasil dibuat dengan nomor ${res.data.doc_number}!`)
    }
    showContractBuilderModal.value = false
    await loadContracts()
    if (savedContract) {
      openPreviewContract(savedContract)
    }
  } catch (e: any) {
    alert('Gagal menyimpan dokumen: ' + (e.response?.data?.message || e.message))
  } finally {
    contractBuilderSubmitting.value = false
  }
}

function onContractKolChanged(kolId: number | string) {
  const kol = kols.value.find(k => k.id == kolId)
  if (!kol) return
  if (previewContract.value) {
    previewContract.value.kol_id = kol.id
    previewContract.value.kol = kol
  }
  previewEditState.kol_id = kol.id
  if (previewEditState.doc_type === 'MOU') {
    previewEditState.title = `PERJANJIAN KERJASAMA ENDORSEMENT ANTARA PT. KENCANA MAJU BERSAMA DAN ${kol.name.toUpperCase()}`
    if (!previewEditState.pihak_kedua) previewEditState.pihak_kedua = {}
    previewEditState.pihak_kedua.nama = kol.name
    previewEditState.pihak_kedua.username = kol.username
    if (kol.contact) previewEditState.pihak_kedua.kontak = kol.contact
    if (kol.address) previewEditState.pihak_kedua.alamat = kol.address
    if (kol.nik_npwp) previewEditState.pihak_kedua.nik = kol.nik_npwp
  } else {
    previewEditState.project_name = `Endorsement @${kol.username}`
    if (previewEditState.pihak_kedua) {
      previewEditState.pihak_kedua.nama = kol.name
      previewEditState.pihak_kedua.username = kol.username
    }
  }
}

function openEditContract(contract: any) {
  openPreviewContract(contract, 'edit')
}

function openPreviewContract(contract: any, mode: 'preview' | 'edit' = 'preview') {
  previewContract.value = contract
  previewViewMode.value = mode
  previewSaveSuccess.value = false
  const normalized = normalizeContractData(contract)
  Object.assign(previewEditState, normalized)
  showContractPreviewModal.value = true
  nextTick(() => {
    const el = document.getElementById('contract-scroll-container')
    if (el) el.scrollTop = 0
  })
}

async function savePreviewContract() {
  if (!previewContract.value && !previewEditState.doc_type) return
  isSavingPreviewContract.value = true
  try {
    const docType = previewEditState.doc_type || previewContract.value?.doc_type || 'MOU'
    const kolId = previewContract.value?.kol_id || previewEditState.kol_id || (kols.value[0]?.id || 1)
    const endorsementId = previewContract.value?.endorsement_id || previewEditState.endorsement_id || null
    const docNumber = previewEditState.doc_number || previewContract.value?.doc_number || undefined

    const payload = {
      doc_type: docType,
      kol_id: kolId,
      endorsement_id: endorsementId,
      doc_number: docNumber,
      body_json: JSON.parse(JSON.stringify(previewEditState)),
      status: previewContract.value?.status || 'menunggu_ttd'
    }

    if (previewContract.value?.id) {
      const res = await socmedApi.updateContract(previewContract.value.id, payload)
      previewContract.value = res.data
    } else {
      const res = await socmedApi.createCustomContract(payload)
      previewContract.value = res.data
      previewEditState.doc_number = res.data.doc_number
    }

    previewSaveSuccess.value = true
    await loadContracts()
    setTimeout(() => {
      previewSaveSuccess.value = false
    }, 4000)
  } catch (e: any) {
    alert('Gagal menyimpan perubahan dokumen: ' + (e.response?.data?.message || e.message))
  } finally {
    isSavingPreviewContract.value = false
  }
}

function resetPreviewToTemplate(docType: 'MOU' | 'SOW') {
  if (!confirm('Apakah Anda ingin memuat ulang format template standar resmi Kencana? Perubahan yang belum disimpan akan digantikan dengan template default.')) return
  const kolName = previewContract.value?.kol?.name || previewEditState.pihak_kedua?.nama || 'KOL'
  const kolUsername = previewContract.value?.kol?.username || previewEditState.pihak_kedua?.username || 'sarn_nab'
  if (docType === 'SOW') {
    Object.assign(previewEditState, getSOWDefaultTemplate(kolName, kolUsername))
  } else {
    Object.assign(previewEditState, getMOUDefaultTemplate(kolName, kolUsername))
  }
}

function downloadContractWord(contract: any) {
  const norm = (previewEditState && previewEditState.doc_type) ? previewEditState : normalizeContractData(contract)
  const docType = norm.doc_type || contract?.doc_type || 'DOKUMEN'
  const docNum = (norm.doc_number || contract?.doc_number || 'DOK').replace(/[\/\\?%*:|"<>]/g, '_')
  const kolName = (norm.pihak_kedua?.nama || contract?.kol?.name || 'KOL').replace(/\s+/g, '_')
  const filename = `${docType}_${docNum}_${kolName}.doc`

  let htmlBody = ''
  if (docType === 'SOW') {
    htmlBody = `
      <div style="font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #111;">
        <table style="width: 100%; border: none; margin-bottom: 20px;">
          <tr style="border: none;">
            <td style="border: none; vertical-align: middle;">
              <h1 style="color: #E30613; margin: 0; font-size: 24pt; font-weight: bold; letter-spacing: 1px;">KENCANA&reg;</h1>
              <p style="color: #333; margin: 0; font-size: 11pt; font-weight: bold;">AHLINYA BAJA RINGAN</p>
            </td>
            <td style="border: none; text-align: right; vertical-align: middle; font-size: 8.5pt; color: #555; line-height: 1.3;">
              atap - dek lantai - kanalum - rangka atap - rangka plafon<br/>
              penutup plafon - rangka dinding - genteng metal - turbin ventilator
            </td>
          </tr>
        </table>

        <h2 style="text-align: center; font-size: 14pt; margin: 25px 0 15px 0; font-weight: bold;">Scope of Work</h2>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 10.5pt;">
          <tr style="background-color: #fafafa; font-weight: bold;">
            <th style="border: 1px solid #333; padding: 8px;">Contact Person - PIC</th>
            <th style="border: 1px solid #333; padding: 8px;">Project</th>
            <th style="border: 1px solid #333; padding: 8px;">Date Contract</th>
          </tr>
          <tr>
            <td style="border: 1px solid #333; padding: 8px;">${norm.pic_name || ''} ${norm.pic_phone || ''}</td>
            <td style="border: 1px solid #333; padding: 8px;">${norm.project_name || ''}</td>
            <td style="border: 1px solid #333; padding: 8px;">${norm.contract_date_text || ''}</td>
          </tr>
        </table>

        <div style="margin-bottom: 15px;">
          <p style="font-weight: bold; margin: 0 0 5px 0;">Objective</p>
          <p style="margin: 0; color: #333;">${norm.objective || 'Edukasi produk'}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 10pt;">
          <tr style="background-color: #fafafa; font-weight: bold;">
            <th style="border: 1px solid #333; padding: 8px; width: 25%;">Item Request</th>
            <th style="border: 1px solid #333; padding: 8px; width: 10%; text-align: center;">Qty</th>
            <th style="border: 1px solid #333; padding: 8px; width: 65%;">Brief in Details</th>
          </tr>
          ${(norm.items || []).map((it: any) => `
            <tr>
              <td style="border: 1px solid #333; padding: 8px; vertical-align: top; font-weight: bold;">${it.item_request}</td>
              <td style="border: 1px solid #333; padding: 8px; vertical-align: top; text-align: center;">${it.qty}</td>
              <td style="border: 1px solid #333; padding: 8px; vertical-align: top;">
                ${it.approach ? `<p style="margin: 0 0 10px 0;"><strong>Pendekatan:</strong> ${it.approach}</p>` : ''}
                ${it.storyline && it.storyline.length ? `
                  <p style="margin: 8px 0 4px 0; font-weight: bold;">${it.storyline_title || 'Storyline video utama:'}</p>
                  <ol style="margin: 0 0 10px 0; padding-left: 20px;">
                    ${it.storyline.map((s: string) => `<li>${s}</li>`).join('')}
                  </ol>
                ` : ''}
                ${it.talking_points && it.talking_points.length ? `
                  <p style="margin: 8px 0 4px 0; font-weight: bold;">${it.talking_points_title || 'Talking Points Wajib:'}</p>
                  <ol style="margin: 0; padding-left: 20px;">
                    ${it.talking_points.map((t: string) => `<li>${t}</li>`).join('')}
                  </ol>
                ` : ''}
              </td>
            </tr>
          `).join('')}
        </table>

        <div style="margin-bottom: 25px;">
          <p style="font-weight: bold; margin: 0 0 6px 0;">Catatan Khusus</p>
          <ol style="margin: 0; padding-left: 20px; font-size: 10pt; line-height: 1.5;">
            ${(norm.catatan_khusus || []).map((c: string) => `<li>${c}</li>`).join('')}
          </ol>
        </div>

        <div style="margin-top: 40px; padding: 15px; border-top: 2px solid #E30613; background-color: #fdf2f2; font-size: 8.5pt;">
          <table style="width: 100%; border: none;">
            <tr style="border: none;">
              <td style="border: none; width: 60%; vertical-align: top;">
                <strong>KANTOR PUSAT PENJUALAN:</strong> Kencana Building Lt. 2, Jl. Bubutan 127-135 Surabaya, Telp. 031 - 33601144, Halo Kencana 0811-3115-8000<br/>
                <strong>KANTOR PUSAT ADMINISTRASI:</strong> Jl. Raya By Pass Km 54, RT 003 RW 001 Jampirogo, Sooko, Mojokerto, Telp. 0811 3113 9000
              </td>
              <td style="border: none; width: 40%; text-align: right; vertical-align: middle;">
                <strong style="color: #0d47a1; font-size: 10pt;">PT. KENCANA MAJU BERSAMA</strong><br/>
                <span style="color: #555;">www.kencanaindonesia.co.id</span>
              </td>
            </tr>
          </table>
        </div>
      </div>
    `
  } else {
    htmlBody = `
      <div style="font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #111; line-height: 1.5;">
        <table style="width: 100%; border: none; margin-bottom: 20px;">
          <tr style="border: none;">
            <td style="border: none; vertical-align: middle;">
              <h1 style="color: #E30613; margin: 0; font-size: 24pt; font-weight: bold; letter-spacing: 1px;">KENCANA&reg;</h1>
              <p style="color: #333; margin: 0; font-size: 11pt; font-weight: bold;">AHLINYA BAJA RINGAN</p>
            </td>
            <td style="border: none; text-align: right; vertical-align: middle; font-size: 8.5pt; color: #555; line-height: 1.3;">
              atap - dek lantai - kanalum - rangka atap - rangka plafon<br/>
              penutup plafon - rangka dinding - genteng metal - turbin ventilator
            </td>
          </tr>
        </table>
        <div style="border-bottom: 1px solid #333; margin-bottom: 25px;"></div>

        <h2 style="text-align: center; font-size: 13pt; font-weight: bold; margin-bottom: 4px;">PERJANJIAN KERJASAMA ENDORSEMENT</h2>
        <h3 style="text-align: center; font-size: 12pt; font-weight: bold; margin-top: 0; margin-bottom: 25px;">ANTARA PT. KENCANA MAJU BERSAMA DAN ${(norm.pihak_kedua?.nama || 'KOL').toUpperCase()}</h3>

        <p style="text-align: justify; margin-bottom: 12px;">
          Pada hari <strong>${norm.hari_perjanjian || 'Kamis'}</strong> tanggal <strong>${norm.tanggal_teks || '1 Oktober 2026'}</strong>, disepakati dan ditandatangani Perjanjian Kerjasama antara PT. Kencana Maju Bersama dan ${norm.pihak_kedua?.nama || 'KOL'}. Kami yang bertandatangan di bawah ini:
        </p>

        <table style="width: 100%; border: none; margin-bottom: 12px;">
          <tr style="border: none;"><td style="border: none; width: 120px;"><strong>Nama</strong></td><td style="border: none;">: ${norm.pihak_pertama?.nama}</td></tr>
          <tr style="border: none;"><td style="border: none;"><strong>Instansi</strong></td><td style="border: none;">: ${norm.pihak_pertama?.instansi}</td></tr>
          <tr style="border: none;"><td style="border: none;"><strong>Jabatan</strong></td><td style="border: none;">: ${norm.pihak_pertama?.jabatan}</td></tr>
          <tr style="border: none;"><td style="border: none;"><strong>Alamat</strong></td><td style="border: none;">: ${norm.pihak_pertama?.alamat}</td></tr>
        </table>
        <p style="margin-bottom: 15px; font-size: 10.5pt;">Pada hal ini bertindak untuk dan atas nama PT. Kencana Maju Bersama, selanjutnya disebut sebagai <strong>PIHAK PERTAMA</strong>.</p>

        <table style="width: 100%; border: none; margin-bottom: 12px;">
          <tr style="border: none;"><td style="border: none; width: 120px;"><strong>Nama</strong></td><td style="border: none;">: ${norm.pihak_kedua?.nama}</td></tr>
          <tr style="border: none;"><td style="border: none;"><strong>Instansi</strong></td><td style="border: none;">: ${norm.pihak_kedua?.instansi || '-'}</td></tr>
          <tr style="border: none;"><td style="border: none;"><strong>Jabatan</strong></td><td style="border: none;">: ${norm.pihak_kedua?.jabatan || 'Influencer'}</td></tr>
          <tr style="border: none;"><td style="border: none;"><strong>NIK</strong></td><td style="border: none;">: ${norm.pihak_kedua?.nik || '-'}</td></tr>
          <tr style="border: none;"><td style="border: none;"><strong>Alamat</strong></td><td style="border: none;">: ${norm.pihak_kedua?.alamat || '-'}</td></tr>
          <tr style="border: none;"><td style="border: none;"><strong>Nomor telepon</strong></td><td style="border: none;">: ${norm.pihak_kedua?.kontak || '-'}</td></tr>
        </table>
        <p style="margin-bottom: 15px; font-size: 10.5pt;">Pada hal ini bertindak untuk dan atas ${norm.pihak_kedua?.nama} selanjutnya disebut sebagai <strong>PIHAK KEDUA</strong>.</p>

        <p style="text-align: justify; margin-bottom: 20px;">Kedua belah pihak secara bersama-sama disebut sebagai <strong>PARA PIHAK</strong>, telah bersepakat untuk kerjasama yang dituangkan dalam pasal-pasal, sebagai berikut:</p>

        <h4 style="text-align: center; margin: 15px 0 5px 0;">PASAL 1<br/>MAKSUD &amp; TUJUAN</h4>
        <p style="text-align: justify; margin-bottom: 15px;">${norm.pasal_1_maksud}</p>

        <h4 style="text-align: center; margin: 15px 0 5px 0;">PASAL 2<br/>RUANG LINGKUP KERJASAMA</h4>
        <p style="font-weight: bold; margin: 8px 0 4px 0;">1. HAK DAN KEWAJIBAN PIHAK PERTAMA</p>
        <ol type="a" style="margin: 0 0 10px 0; padding-left: 20px; text-align: justify;">
          ${(norm.pasal_2_hak_kewajiban_p1 || []).map((p: string) => `<li>${p}</li>`).join('')}
        </ol>

        <p style="font-weight: bold; margin: 8px 0 4px 0;">2. HAK DAN KEWAJIBAN PIHAK KEDUA</p>
        <ol type="a" style="margin: 0 0 10px 0; padding-left: 20px; text-align: justify;">
          ${(norm.pasal_2_hak_kewajiban_p2 || []).map((p: string) => `<li>${p}</li>`).join('')}
        </ol>

        <p style="margin: 6px 0; font-size: 10pt;">Detail deliverables konten:</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10pt;">
          <tr style="background-color: #fafafa; font-weight: bold;">
            <th style="border: 1px solid #333; padding: 6px; width: 60%;">Item</th>
            <th style="border: 1px solid #333; padding: 6px; width: 40%;">Detail</th>
          </tr>
          ${(norm.pasal_2_deliverables || []).map((d: any) => `
            <tr>
              <td style="border: 1px solid #333; padding: 6px; white-space: pre-line;">${d.item}</td>
              <td style="border: 1px solid #333; padding: 6px;">${d.detail}</td>
            </tr>
          `).join('')}
        </table>

        <p style="font-weight: bold; margin: 8px 0 4px 0;">Lainnya:</p>
        <ul style="margin: 0 0 15px 0; padding-left: 20px;">
          ${(norm.pasal_2_lainnya || []).map((l: string) => `<li>${l}</li>`).join('')}
        </ul>

        <h4 style="text-align: center; margin: 15px 0 5px 0;">PASAL 3<br/>PELAKSANAAN</h4>
        <p style="text-align: justify; margin: 4px 0;">a. ${norm.pasal_3_proses}</p>
        <p style="text-align: justify; margin: 4px 0 15px 0;">b. Lokasi pembuatan di ${norm.pasal_3_lokasi}</p>

        <h4 style="text-align: center; margin: 15px 0 5px 0;">PASAL 4<br/>JANGKA WAKTU</h4>
        <p style="text-align: justify; margin: 4px 0;">1. ${norm.pasal_4_durasi}</p>
        <p style="text-align: justify; margin: 4px 0;">2. ${norm.pasal_4_perpanjangan}</p>
        <p style="text-align: justify; margin: 4px 0;">3. ${norm.pasal_4_pengakhiran}</p>
        <p style="text-align: justify; margin: 4px 0;">4. Adapun pemberhentian kerjasama PIHAK PERTAMA kepada PIHAK KEDUA karena hal-hal berikut:</p>
        <ul style="margin: 0 0 15px 0; padding-left: 20px;">
          ${(norm.pasal_4_pemberhentian || []).map((pb: string) => `<li>${pb}</li>`).join('')}
        </ul>

        <h4 style="text-align: center; margin: 15px 0 5px 0;">PASAL 5<br/>PENYELESAIAN PERSELISIHAN</h4>
        <ol style="margin: 0 0 15px 0; padding-left: 20px; text-align: justify;">
          ${(norm.pasal_5 || []).map((ps: string) => `<li>${ps}</li>`).join('')}
        </ol>

        <h4 style="text-align: center; margin: 15px 0 5px 0;">PASAL 6<br/>ADDENDUM</h4>
        <ol style="margin: 0 0 15px 0; padding-left: 20px; text-align: justify;">
          ${(norm.pasal_6 || []).map((ad: string) => `<li>${ad}</li>`).join('')}
        </ol>

        <h4 style="text-align: center; margin: 15px 0 5px 0;">PASAL 7<br/>METODE PEMBAYARAN</h4>
        <p style="text-align: justify; margin: 4px 0 8px 0;">1. ${norm.pasal_7_deskripsi}</p>
        <p style="margin: 4px 0 8px 0;">2. Rincian pembayaran untuk setiap termin adalah sebagai berikut:</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 10pt;">
          <tr style="background-color: #fafafa; font-weight: bold; text-align: center;">
            <th style="border: 1px solid #333; padding: 6px;">Termin</th>
            <th style="border: 1px solid #333; padding: 6px;">DPP</th>
            <th style="border: 1px solid #333; padding: 6px;">PPh 2,5%</th>
            <th style="border: 1px solid #333; padding: 6px;">Total Bayar</th>
          </tr>
          ${(norm.pasal_7_termin || []).map((t: any) => `
            <tr>
              <td style="border: 1px solid #333; padding: 6px; font-weight: bold;">${t.termin}</td>
              <td style="border: 1px solid #333; padding: 6px; text-align: right;">${formatCurrency(t.dpp)}</td>
              <td style="border: 1px solid #333; padding: 6px; text-align: right;">${formatCurrency(t.pph)}</td>
              <td style="border: 1px solid #333; padding: 6px; text-align: right; font-weight: bold;">${formatCurrency(t.total)}</td>
            </tr>
          `).join('')}
          <tr style="background-color: #f2f2f2; font-weight: bold;">
            <td style="border: 1px solid #333; padding: 6px; text-align: center;">Total</td>
            <td style="border: 1px solid #333; padding: 6px; text-align: right;">${formatCurrency((norm.pasal_7_termin || []).reduce((acc: number, cur: any) => acc + (cur.dpp || 0), 0))}</td>
            <td style="border: 1px solid #333; padding: 6px; text-align: right;">${formatCurrency((norm.pasal_7_termin || []).reduce((acc: number, cur: any) => acc + (cur.pph || 0), 0))}</td>
            <td style="border: 1px solid #333; padding: 6px; text-align: right; color: #166534;">${formatCurrency((norm.pasal_7_termin || []).reduce((acc: number, cur: any) => acc + (cur.total || 0), 0))}</td>
          </tr>
        </table>

        <h4 style="text-align: center; margin: 15px 0 5px 0;">PASAL 8<br/>FORCE MAJEURE</h4>
        <ol style="margin: 0 0 25px 0; padding-left: 20px; text-align: justify;">
          ${(norm.pasal_8 || []).map((fm: string) => `<li>${fm}</li>`).join('')}
        </ol>

        <table style="width: 100%; border: none; margin-top: 40px; text-align: center;">
          <tr style="border: none;">
            <td style="border: none; width: 50%;">
              <p style="font-weight: bold; margin-bottom: 70px;">PIHAK PERTAMA</p>
              <p style="font-weight: bold; margin: 0;">( ${norm.pihak_pertama?.nama || 'Lely Damayanti Setiawan'} )</p>
            </td>
            <td style="border: none; width: 50%;">
              <p style="font-weight: bold; margin-bottom: 20px;">PIHAK KEDUA</p>
              <div style="margin: 0 auto 20px auto; width: 90px; height: 50px; border: 1px dashed #777; display: flex; align-items: center; justify-content: center; font-size: 8pt; color: #777;">[ Materai 10.000 ]</div>
              <p style="font-weight: bold; margin: 0;">( ${norm.pihak_kedua?.nama || 'KOL'} )</p>
            </td>
          </tr>
        </table>
      </div>
    `
  }

  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${contract.body_json?.title || docType}</title>
      <style>
        body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; line-height: 1.5; color: #111; margin: 25mm 20mm; }
        h1, h2, h3, h4 { color: #111; }
        table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 10pt; }
        th, td { border: 1px solid #333; padding: 6px 8px; vertical-align: top; }
        th { background-color: #f2f2f2; font-weight: bold; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .text-justify { text-align: justify; }
        .bold { font-weight: bold; }
      </style>
    </head>
    <body>
      ${htmlBody}
    </body>
    </html>
  `

  const blob = new Blob(['\ufeff' + fullHtml], { type: 'application/msword;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function handleContractPrintKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
    if (showContractPreviewModal.value) {
      e.preventDefault()
      printDocument()
    }
  }
}

function handleBeforePrint() {
  if (showContractPreviewModal.value) {
    document.body.classList.add('printing-contract')
  }
}

function handleAfterPrint() {
  document.body.classList.remove('printing-contract')
  isPrintingDocument.value = false
  if (wasInEditModeBeforePrint.value) {
    previewViewMode.value = 'edit'
    wasInEditModeBeforePrint.value = false
  }
  if (originalDocumentTitle.value) {
    document.title = originalDocumentTitle.value
  }
}

async function printDocument() {
  if (isPrintingDocument.value) return
  isPrintingDocument.value = true

  originalDocumentTitle.value = document.title
  const wasEdit = previewViewMode.value === 'edit'
  wasInEditModeBeforePrint.value = wasEdit

  if (wasEdit) {
    // Switch to preview mode temporarily so inputs and edit buttons are replaced with clean formatted document text
    previewViewMode.value = 'preview'
    await nextTick()
  }

  const docType = previewEditState.doc_type || previewContract.value?.doc_type || 'MOU'
  const docNumber = (previewEditState.doc_number || previewContract.value?.doc_number || 'DRAFT').replace(/[\/\\?%*:|"<>]/g, '_')
  const kolName = (previewEditState.pihak_kedua?.nama || previewContract.value?.kol?.name || 'KOL').replace(/\s+/g, '_')
  const docTitle = `${docType}_${docNumber}_${kolName}`

  try {
    document.title = docTitle
    document.body.classList.add('printing-contract')

    // Wait for contract container images to finish loading (logo Kencana, KMB, etc.)
    const printableArea = document.getElementById('printable-contract-content')
    if (printableArea) {
      const images = Array.from(printableArea.querySelectorAll('img'))
      await Promise.all(
        images.map(
          img =>
            new Promise<void>(resolve => {
              if (img.complete) return resolve()
              img.onload = () => resolve()
              img.onerror = () => resolve()
            })
        )
      )
    }

    // Allow Vue reactive DOM & font layout to settle before printing
    await new Promise(r => setTimeout(r, 200))

    window.print()
  } catch (err) {
    console.error('Error during contract printing:', err)
  } finally {
    // Note: Do NOT synchronously remove 'printing-contract' or restore edit mode here,
    // as modern Chromium (Chrome/Edge) renders the print dialog asynchronously.
    // handleAfterPrint() will handle the cleanup when the print preview is completed or cancelled.
    if (printRestoreTimer) clearTimeout(printRestoreTimer)
    printRestoreTimer = setTimeout(() => {
      isPrintingDocument.value = false
    }, 1500)
  }
}

function openUploadSigned(contract: any) {
  uploadSignedTarget.value = contract
  signedFile.value = null
  showUploadSignedModal.value = true
}

async function submitUploadSignedFile() {
  if (!uploadSignedTarget.value || !signedFile.value) {
    alert('Silakan pilih file hasil scan/foto dokumen bertanda tangan.')
    return
  }
  uploadSignedSubmitting.value = true
  try {
    const fd = new FormData()
    fd.append('signed_file', signedFile.value)
    await socmedApi.uploadSignedContract(uploadSignedTarget.value.id, fd)
    alert('Dokumen bertanda tangan berhasil diunggah! Status diubah menjadi Ditandatangani.')
    showUploadSignedModal.value = false
    loadContracts()
    loadData()
  } catch (e: any) {
    alert('Gagal mengunggah file: ' + (e.response?.data?.message || e.message))
  } finally {
    uploadSignedSubmitting.value = false
  }
}

const updatingContractId = ref<number | null>(null)

async function onUpdateContractStatus(contract: any, newStatus: string) {
  if (!contract || contract.status === newStatus) return
  const oldStatus = contract.status
  updatingContractId.value = contract.id
  try {
    await socmedApi.updateContract(contract.id, { status: newStatus })
    contract.status = newStatus
    if (previewContract.value && previewContract.value.id === contract.id) {
      previewContract.value.status = newStatus
    }
    if (newStatus === 'ditandatangani') {
      alert(`Status dokumen ${contract.doc_number || contract.doc_type} berhasil diubah menjadi DITANDATANGANI (ACC)!`)
    }
    await loadContracts()
    await loadData()
  } catch (err: any) {
    contract.status = oldStatus
    alert('Gagal mengubah status dokumen: ' + (err.response?.data?.message || err.message))
  } finally {
    updatingContractId.value = null
  }
}

async function deleteContract(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus dokumen ini?')) return
  try {
    await socmedApi.deleteContract(id)
    loadContracts()
  } catch (e: any) {
    alert('Gagal menghapus dokumen: ' + (e.response?.data?.message || e.message))
  }
}

const filteredContracts = computed(() => {
  return contracts.value.filter(c => {
    if (contractDocTypeFilter.value !== 'all' && c.doc_type !== contractDocTypeFilter.value) return false
    if (contractStatusFilter.value !== 'all' && c.status !== contractStatusFilter.value) return false
    if (contractSearch.value) {
      const q = contractSearch.value.toLowerCase()
      const numMatch = c.doc_number?.toLowerCase().includes(q)
      const kolMatch = c.kol?.name?.toLowerCase().includes(q) || c.endorsement?.kol?.name?.toLowerCase().includes(q)
      if (!numMatch && !kolMatch) return false
    }
    return true
  })
})

// ==========================================
// SEARCH, FILTER & PAGINATION: TAB 1 (PLANS)
// ==========================================
const planSearch = ref('')
const planStatusFilter = ref('all')
const planCurrentPage = ref(1)
const planPerPage = ref(10)

const filteredPlans = computed(() => {
  return plans.value.filter(plan => {
    if (planStatusFilter.value !== 'all' && plan.status !== planStatusFilter.value) {
      return false
    }
    if (planAccountFilter.value !== 'all' && plan.account_id != planAccountFilter.value) {
      return false
    }
    if (planSearch.value) {
      const q = planSearch.value.toLowerCase()
      const kolName = plan.kol?.name?.toLowerCase() || ''
      const kolUser = plan.kol?.username?.toLowerCase() || ''
      const prod = plan.product_category?.toLowerCase() || ''
      const obj = plan.objective?.toLowerCase() || ''
      const week = plan.week?.toLowerCase() || ''
      const acc = plan.account?.account_handle?.toLowerCase() || plan.account?.account_name?.toLowerCase() || ''
      if (!kolName.includes(q) && !kolUser.includes(q) && !prod.includes(q) && !obj.includes(q) && !week.includes(q) && !acc.includes(q)) {
        return false
      }
    }
    return true
  })
})

const totalPlanPages = computed(() => {
  return Math.ceil(filteredPlans.value.length / planPerPage.value) || 1
})

const paginatedPlans = computed(() => {
  const start = (planCurrentPage.value - 1) * planPerPage.value
  return filteredPlans.value.slice(start, start + planPerPage.value)
})

watch([planSearch, planStatusFilter, planAccountFilter, currentMonth], () => {
  planCurrentPage.value = 1
})

// ==========================================
// PAGINATION: TAB 2 (MEETINGS)
// ==========================================
const meetingCurrentPage = ref(1)
const meetingPerPage = ref(8)

const totalMeetingPages = computed(() => {
  return Math.ceil(filteredMeetings.value.length / meetingPerPage.value) || 1
})

const paginatedMeetings = computed(() => {
  const start = (meetingCurrentPage.value - 1) * meetingPerPage.value
  return filteredMeetings.value.slice(start, start + meetingPerPage.value)
})

watch([meetingSearch, meetingFilterStatus, meetingFilterKol], () => {
  meetingCurrentPage.value = 1
})

// ==========================================
// PAGINATION: TAB 3 (CONTRACTS)
// ==========================================
const contractCurrentPage = ref(1)
const contractPerPage = ref(10)

const totalContractPages = computed(() => {
  return Math.ceil(filteredContracts.value.length / contractPerPage.value) || 1
})

const paginatedContracts = computed(() => {
  const start = (contractCurrentPage.value - 1) * contractPerPage.value
  return filteredContracts.value.slice(start, start + contractPerPage.value)
})

watch([contractSearch, contractDocTypeFilter, contractStatusFilter], () => {
  contractCurrentPage.value = 1
})

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}

function getPlanBadge(status: string) {
  switch (status) {
    case 'rencana': return { text: '1. Rencana', color: 'bg-slate-100 text-slate-700' }
    case 'screening': return { text: '2. Screening', color: 'bg-blue-50 text-blue-700' }
    case 'layak': return { text: '3. Layak Diendorse', color: 'bg-emerald-50 text-emerald-700' }
    case 'mou_sow': return { text: '4. SOW / MOU', color: 'bg-purple-50 text-purple-700' }
    case 'acc': return { text: '5. ACC Kontrak', color: 'bg-teal-50 text-teal-700' }
    case 'dibayar': return { text: '6. Sudah Dibayar', color: 'bg-amber-50 text-amber-700' }
    case 'tayang': return { text: '7. Tayang', color: 'bg-rose-50 text-rose-700' }
    case 'selesai': return { text: '8. Selesai & Dievaluasi', color: 'bg-emerald-100 text-emerald-800' }
    default: return { text: status, color: 'bg-slate-100 text-slate-700' }
  }
}

onMounted(() => {
  loadData()
  window.addEventListener('keydown', handleContractPrintKeydown)
  window.addEventListener('beforeprint', handleBeforePrint)
  window.addEventListener('afterprint', handleAfterPrint)

  // Auto-route from KOL List: "Buat Kontrak" shortcut
  if (route.query.action === 'new_contract') {
    activeTab.value = 'contracts'
    const targetKolId = route.query.kol_id ? Number(route.query.kol_id) : null
    setTimeout(() => {
      openCreateContract('MOU', targetKolId ? { kol_id: targetKolId } : undefined)
    }, 400)
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleContractPrintKeydown)
  window.removeEventListener('beforeprint', handleBeforePrint)
  window.removeEventListener('afterprint', handleAfterPrint)
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Paid Endorsement &amp; KOL"
      subtitle="Kelola rencana endorsement, negosiasi rate selebgram, dan terbitkan dokumen SOW &amp; MOU resmi berbadan hukum"
      :totalCount="plans.length"
      totalLabel="Rencana"
    >
      <template #actions>
        <button
          v-if="activeTab === 'plans'"
          @click="openCreatePlan"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Rencana Endorsement</span>
        </button>

        <button
          v-if="activeTab === 'meetings'"
          @click="openCreateMeeting()"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Calendar class="w-4 h-4" />
          <span>Jadwal Meeting Selebgram</span>
        </button>

        <button
          v-if="activeTab === 'contracts'"
          @click="openCreateContract('MOU')"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <FileText class="w-4 h-4" />
          <span>Buat SOW / MOU</span>
        </button>
      </template>

      <template #right>
        <button
          @click="loadData"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer dark:hover:bg-slate-800"
          title="Segarkan Data"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Navigation Tabs -->
    <div class="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
      <button
        @click="activeTab = 'plans'"
        :class="[
          'flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all',
          activeTab === 'plans'
            ? 'bg-red-50 text-[#C8102E] dark:bg-red-950/40 dark:text-red-400 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
        ]"
      >
        <Flame class="w-4 h-4" />
        <span>1. Rencana &amp; Workflow Endorsement</span>
        <span class="ml-1 px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px]">{{ plans.length }}</span>
      </button>

      <button
        @click="activeTab = 'meetings'"
        :class="[
          'flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all',
          activeTab === 'meetings'
            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
        ]"
      >
        <Calendar class="w-4 h-4" />
        <span>2. Jadwal Meeting Selebgram</span>
        <span class="ml-1 px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px]">{{ meetings.length }}</span>
      </button>

      <button
        @click="activeTab = 'contracts'"
        :class="[
          'flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all',
          activeTab === 'contracts'
            ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
        ]"
      >
        <FileText class="w-4 h-4" />
        <span>3. Pembuat SOW &amp; MOU (Contract Builder)</span>
        <span class="ml-1 px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px]">{{ contracts.length }}</span>
      </button>
    </div>

    <!-- ======================================================== -->
    <!-- TAB 1: RENCANA ENDORSEMENT -->
    <!-- ======================================================== -->
    <div v-if="activeTab === 'plans'" class="space-y-6">
      <!-- Executive Budget Tracker Widget -->
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center space-x-2.5">
            <div class="p-2 rounded-lg bg-red-50 text-[#C8102E] dark:bg-red-950/40">
              <DollarSign class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
                Executive Endorsement Budget Tracker
              </h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">
                Monitoring plafon pengeluaran endorsement &amp; realisasi bayar netto KOL periode {{ currentMonth }}
              </p>
            </div>
          </div>
          <div class="flex items-center space-x-2 text-xs">
            <span class="text-slate-500 font-medium dark:text-slate-400">Batas Plafon Bulanan:</span>
            <div class="relative flex items-center">
              <span class="absolute left-2.5 text-slate-400 font-semibold text-xs">Rp</span>
              <input
                v-model.number="monthlyBudgetLimit"
                type="number"
                step="5000000"
                class="w-36 pl-8 pr-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-800 text-xs focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span class="text-[11px] font-semibold text-slate-400">Total Plafon Anggaran</span>
            <p class="text-base font-semibold text-slate-900 dark:text-white mt-1">{{ formatCurrency(monthlyBudgetLimit) }}</p>
            <span class="text-[10px] text-slate-400">Target Bulanan Kencana</span>
          </div>

          <div class="p-3.5 rounded-lg bg-purple-50/70 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40">
            <span class="text-[11px] font-semibold text-purple-700 dark:text-purple-300">Total Terkontrak (Gross)</span>
            <p class="text-base font-semibold text-purple-900 dark:text-purple-100 mt-1">{{ formatCurrency(totalBudgetContracted) }}</p>
            <span class="text-[10px] text-purple-600/80">{{ budgetPercentUsed }}% dari Plafon Bulanan</span>
          </div>

          <div class="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
            <span class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Sudah Direalisasikan (Netto)</span>
            <p class="text-base font-semibold text-emerald-900 dark:text-emerald-100 mt-1">{{ formatCurrency(totalBudgetPaid) }}</p>
            <span class="text-[10px] text-emerald-600/80">Termin Terbayar + PPh 2.5%</span>
          </div>

          <div class="p-3.5 rounded-lg border" :class="remainingBudget > 0 ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40 text-amber-900' : 'bg-red-50 dark:bg-red-950/20 border-red-200 text-red-900'">
            <span class="text-[11px] font-semibold" :class="remainingBudget > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-red-700 dark:text-red-300'">Sisa Plafon Anggaran</span>
            <p class="text-base font-semibold mt-1" :class="remainingBudget > 0 ? 'text-amber-900 dark:text-amber-100' : 'text-red-900 dark:text-red-100'">{{ formatCurrency(remainingBudget) }}</p>
            <span class="text-[10px]" :class="remainingBudget > 0 ? 'text-amber-600/80' : 'text-red-600/80'">{{ remainingBudget > 0 ? 'Aman untuk ekspansi KOL baru' : 'Overbudget!' }}</span>
          </div>
        </div>

        <!-- Budget Progress Bar -->
        <div class="space-y-1.5 pt-1">
          <div class="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>Tingkat Penyerapan Plafon Anggaran</span>
            <span class="font-semibold text-slate-800 dark:text-slate-200">{{ budgetPercentUsed }}% Terpakai</span>
          </div>
          <div class="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-500"
              :class="budgetPercentUsed > 90 ? 'bg-red-500' : (budgetPercentUsed > 70 ? 'bg-amber-500' : 'bg-[#C8102E]')"
              :style="{ width: `${budgetPercentUsed}%` }"
            ></div>
          </div>
        </div>
      </div>

      <!-- Funnel Status Guide Bar -->
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
        <div class="flex items-center space-x-1 text-slate-700 dark:text-slate-300 font-semibold">
          <span>Alur Status Endorsement:</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">1. Rencana</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/40 dark:text-blue-300">2. Screening &amp; Skor</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold dark:bg-emerald-950/40 dark:text-emerald-300">3. Layak</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-semibold dark:bg-purple-950/40 dark:text-purple-300">4. SOW &amp; MOU</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-semibold">5. ACC</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold dark:bg-amber-950/40 dark:text-amber-300">6. Dibayar (PPh 2.5%)</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-semibold dark:bg-red-950/40 dark:text-red-300">7. Tayang</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold dark:bg-emerald-950/60 dark:text-emerald-300">8. Evaluasi Impact</span>
        </div>
      </div>

      <!-- Search & Filter Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div class="relative flex-1 md:w-64">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="planSearch"
              type="text"
              placeholder="Cari KOL, produk, campaign..."
              class="w-full bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

          <select v-model="planStatusFilter" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100">
            <option value="all">Semua Status ({{ plans.length }})</option>
            <option value="rencana">1. Rencana</option>
            <option value="screening">2. Screening</option>
            <option value="layak">3. Layak</option>
            <option value="mou_sow">4. MOU / SOW</option>
            <option value="acc">5. ACC</option>
            <option value="dibayar">6. Dibayar</option>
            <option value="tayang">7. Tayang</option>
            <option value="selesai">8. Selesai</option>
          </select>

          <select
            v-model="planAccountFilter"
            @change="loadData"
            class="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="all">Semua Akun Kencana</option>
            <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
              {{ acc.account_name }} ({{ acc.account_handle }})
            </option>
          </select>
        </div>

        <div class="flex items-center space-x-2 text-xs">
          <span class="text-slate-500 font-medium dark:text-slate-400">Periode:</span>
          <input
            v-model="currentMonth"
            type="month"
            @change="loadData"
            class="bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:outline-hidden"
          />
        </div>
      </div>

      <!-- Endorsements Table -->
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div v-if="loading" class="p-12 text-center text-xs text-slate-400">
          Memuat data endorsement...
        </div>

        <div v-else-if="filteredPlans.length === 0" class="p-12 text-center text-xs text-slate-400">
          Tidak ada data rencana endorsement yang cocok dengan filter / pencarian.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b dark:text-slate-400">
              <tr>
                <th class="p-3.5">KOL / Selebgram</th>
                <th class="p-3.5">Timeline &amp; Produk</th>
                <th class="p-3.5">Deliverables</th>
                <th class="p-3.5 text-right">Nilai Rate &amp; Pajak</th>
                <th class="p-3.5 text-right">Diterima KOL</th>
                <th class="p-3.5">Status Alur</th>
                <th class="p-3.5 text-right">Tindakan Workflow</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="plan in paginatedPlans" :key="plan.id" class="hover:bg-slate-50/60 transition-colors dark:hover:bg-slate-800">
                <!-- KOL Info -->
                <td class="p-3.5">
                  <div class="space-y-1">
                    <h3 class="font-semibold text-slate-900 dark:text-white">{{ plan.kol?.name }}</h3>
                    <p class="text-[11px] text-slate-400">{{ plan.kol?.username }} &bull; {{ plan.kol?.platform }}</p>
                    <div v-if="plan.account" class="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] bg-red-50 text-[#C8102E] dark:bg-red-950/40 font-semibold border border-red-200/50 dark:border-red-900/40">
                      <span>Akun:</span>
                      <span class="font-semibold">{{ plan.account.account_handle }}</span>
                    </div>
                  </div>
                </td>

                <!-- Timeline & Produk -->
                <td class="p-3.5">
                  <div class="space-y-0.5">
                    <span class="font-semibold text-slate-800 dark:text-slate-200">{{ plan.week }} ({{ plan.month }})</span>
                    <p class="text-[11px] text-slate-400">{{ plan.product_category }}</p>
                  </div>
                </td>

                <!-- Deliverables -->
                <td class="p-3.5">
                  <div class="space-y-1">
                    <span
                      v-for="d in plan.deliverables"
                      :key="d.id"
                      class="block text-[10.5px] text-slate-600 font-medium dark:text-slate-300"
                    >
                      &bull; {{ d.qty }}x {{ d.format }} ({{ d.platform }})
                    </span>
                  </div>
                </td>

                <!-- Rate & Pajak -->
                <td class="p-3.5 text-right">
                  <div class="space-y-0.5">
                    <span class="font-semibold text-slate-900 dark:text-white">{{ formatCurrency(plan.rate) }}</span>
                    <p class="text-[10px] text-slate-400">PPh 2.5%: {{ formatCurrency(plan.pph_amount) }} ({{ plan.tax_status }})</p>
                  </div>
                </td>

                <!-- Net to KOL -->
                <td class="p-3.5 text-right font-semibold text-emerald-600">
                  {{ formatCurrency(plan.net_to_kol) }}
                </td>

                <!-- Status & SOW SLA Alerts -->
                <td class="p-3.5">
                  <div class="space-y-1.5">
                    <span class="text-[10.5px] font-semibold px-2 py-1 rounded-lg border block text-center" :class="getPlanBadge(plan.status).color">
                      {{ getPlanBadge(plan.status).text }}
                    </span>
                    <div
                      v-if="['acc', 'dibayar'].includes(plan.status)"
                      class="px-2 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800 font-semibold text-[10px] flex items-center justify-between space-x-1 dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300"
                      title="SOW Klausul 3: Preview konten & draft video wajib diserahkan maksimal H-2 sebelum tanggal tayang"
                    >
                      <div class="flex items-center space-x-1 truncate">
                        <AlertCircle class="w-3 h-3 text-amber-600 shrink-0" />
                        <span class="truncate">H-2: Tunggu Video</span>
                      </div>
                      <button
                        @click="openWhatsAppH2(plan)"
                        title="Kirim Pengingat H-2 ke WhatsApp KOL"
                        class="p-0.5 rounded hover:bg-emerald-100 text-emerald-700 font-semibold shrink-0 flex items-center space-x-0.5 dark:hover:bg-emerald-950/60 dark:text-emerald-300"
                      >
                        <MessageSquare class="w-3 h-3 text-emerald-600" />
                        <span class="text-[9px]">WA</span>
                      </button>
                    </div>
                  </div>
                </td>

                <!-- Actions per Workflow Step -->
                <td class="p-3.5 text-right">
                  <div class="flex items-center justify-end space-x-1.5 flex-wrap gap-y-1">
                    <!-- Quick Meeting Button -->
                    <button
                      @click="openCreateMeeting(plan.kol_id, plan.id)"
                      title="Atur Meeting dengan Selebgram ini"
                      class="px-2 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 font-semibold text-[11px] flex items-center space-x-1 dark:bg-amber-950/40 dark:hover:bg-amber-950/60 dark:border-amber-900/60 dark:text-amber-300"
                    >
                      <Calendar class="w-3 h-3" />
                      <span>Meeting</span>
                    </button>

                    <!-- UTM Link Generator Button -->
                    <button
                      @click="openUtmModal(plan)"
                      title="Buat Link Promo UTM (Kalkulator Kencana / Website)"
                      class="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 font-semibold text-[11px] flex items-center space-x-1 dark:bg-indigo-950/40 dark:border-indigo-900/60 dark:text-indigo-300"
                    >
                      <Link class="w-3 h-3" />
                      <span>UTM Link</span>
                    </button>

                    <!-- Step 2: Screening & Scoring -->
                    <button
                      v-if="['rencana', 'screening'].includes(plan.status)"
                      @click="openScreening(plan)"
                      class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 font-semibold text-[11px] dark:bg-blue-950/40 dark:hover:bg-blue-950/60 dark:border-blue-900/60 dark:text-blue-300"
                    >
                      Screening
                    </button>

                    <!-- Step 4: SOW / MOU Generator -->
                    <button
                      v-if="['layak', 'mou_sow'].includes(plan.status)"
                      @click="openCreateContract('MOU', plan)"
                      class="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 font-semibold text-[11px] dark:bg-purple-950/40 dark:border-purple-900/60 dark:text-purple-300"
                    >
                      Buat MOU / SOW
                    </button>

                    <!-- Step 6: Catat Pembayaran -->
                    <button
                      v-if="['acc', 'dibayar'].includes(plan.status)"
                      @click="openPayment(plan)"
                      class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 font-semibold text-[11px] dark:bg-amber-950/40 dark:hover:bg-amber-950/60 dark:border-amber-900/60 dark:text-amber-300"
                    >
                      Catat Bayar
                    </button>

                    <!-- Cetak Payment Voucher & Bukti Potong Pajak -->
                    <button
                      v-if="['acc', 'dibayar', 'tayang', 'selesai'].includes(plan.status)"
                      @click="openPaymentVoucher(plan)"
                      title="Cetak Payment Voucher & Bukti Potong Pajak PPh 2.5%"
                      class="px-2 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 font-semibold text-[11px] flex items-center space-x-1"
                    >
                      <FileText class="w-3 h-3" />
                      <span>Slip Bayar</span>
                    </button>

                    <!-- Step 7: Input Insight Tayang -->
                    <button
                      v-if="['dibayar', 'tayang'].includes(plan.status)"
                      @click="openPostInsight(plan)"
                      class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold text-[11px] dark:bg-red-950/40 dark:hover:bg-red-950/60 dark:border-red-900/60 dark:text-red-300"
                    >
                      Input Tayang
                    </button>

                    <!-- Step 8: Evaluasi Impact -->
                    <button
                      v-if="['tayang', 'selesai'].includes(plan.status)"
                      @click="openImpact(plan)"
                      class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-semibold text-[11px] dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300"
                    >
                      Evaluasi Dampak
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Bar Plans -->
        <div
          v-if="filteredPlans.length > 0"
          class="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500"
        >
          <div>
            Menampilkan
            <span class="font-semibold text-slate-700 dark:text-slate-300">{{ (planCurrentPage - 1) * planPerPage + 1 }}</span>
            -
            <span class="font-semibold text-slate-700 dark:text-slate-300">{{ Math.min(planCurrentPage * planPerPage, filteredPlans.length) }}</span>
            dari
            <span class="font-semibold text-slate-700 dark:text-slate-300">{{ filteredPlans.length }}</span> rencana
          </div>

          <div class="flex items-center space-x-2">
            <button
              :disabled="planCurrentPage === 1"
              @click="planCurrentPage = 1"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Halaman Pertama"
            >
              <ChevronsLeft class="w-4 h-4" />
            </button>
            <button
              :disabled="planCurrentPage === 1"
              @click="planCurrentPage--"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>

            <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              {{ planCurrentPage }} / {{ totalPlanPages }}
            </span>

            <button
              :disabled="planCurrentPage >= totalPlanPages"
              @click="planCurrentPage++"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Halaman Selanjutnya"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
            <button
              :disabled="planCurrentPage >= totalPlanPages"
              @click="planCurrentPage = totalPlanPages"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Halaman Terakhir"
            >
              <ChevronsRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- TAB 2: JADWAL MEETING SELEBGRAM / KOL -->
    <!-- ======================================================== -->
    <div v-if="activeTab === 'meetings'" class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div class="flex items-center space-x-3 w-full md:w-auto">
          <div class="relative flex-1 md:w-64">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="meetingSearch"
              type="text"
              placeholder="Cari topik meeting / selebgram..."
              class="w-full bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

          <select v-model="meetingFilterStatus" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100">
            <option value="all">Semua Status</option>
            <option value="scheduled">Terjadwal</option>
            <option value="completed">Selesai</option>
            <option value="rescheduled">Reschedule</option>
            <option value="cancelled">Dibatalkan</option>
          </select>

          <select v-model="meetingFilterKol" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100">
            <option value="all">Semua Selebgram</option>
            <option v-for="k in kols" :key="k.id" :value="k.id">{{ k.name }} ({{ k.username }})</option>
          </select>
        </div>

        <button
          @click="openCreateMeeting()"
          class="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-lg font-semibold shadow-xs whitespace-nowrap"
        >
          <Calendar class="w-3.5 h-3.5" />
          <span>+ Atur Jadwal Meeting</span>
        </button>
      </div>

      <!-- Meetings List Cards -->
      <div v-if="loadingMeetings" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-lg border">
        Memuat jadwal meeting selebgram...
      </div>

      <div v-else-if="filteredMeetings.length === 0" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-lg border">
        Belum ada jadwal meeting selebgram yang sesuai dengan filter.
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="m in paginatedMeetings"
          :key="m.id"
          class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between hover:border-amber-400 transition-all space-y-4"
        >
          <div>
            <!-- Card Header: Date & Status -->
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div class="flex items-center space-x-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Clock class="w-3.5 h-3.5 text-amber-600" />
                <span>{{ new Date(m.meeting_date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) }} WIB ({{ m.duration_minutes }} mnt)</span>
              </div>

              <span
                class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                :class="{
                  'bg-blue-50 text-blue-700': m.status === 'scheduled',
                  'bg-emerald-50 text-emerald-700': m.status === 'completed',
                  'bg-amber-50 text-amber-700': m.status === 'rescheduled',
                  'bg-rose-50 text-rose-700': m.status === 'cancelled',
                }"
              >
                {{ m.status.toUpperCase() }}
              </span>
            </div>

            <!-- Title & KOL Info -->
            <div class="mt-3 space-y-1.5">
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                {{ m.title }}
              </h3>
              <div class="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
                <Users class="w-3.5 h-3.5 text-slate-400" />
                <span class="font-semibold text-slate-700 dark:text-slate-200">{{ m.kol?.name }}</span>
                <span>({{ m.kol?.username }} &bull; {{ m.kol?.platform }})</span>
              </div>
            </div>

            <!-- Location / Meeting Link -->
            <div class="mt-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg flex items-center justify-between text-xs">
              <div class="flex items-center space-x-2 truncate">
                <Video v-if="m.platform_type === 'online'" class="w-4 h-4 text-blue-600 shrink-0" />
                <MapPin v-else class="w-4 h-4 text-emerald-600 shrink-0" />
                <span class="truncate font-medium text-slate-700 dark:text-slate-300">{{ m.location_or_link || 'Lokasi belum diatur' }}</span>
              </div>

              <a
                v-if="m.platform_type === 'online' && m.location_or_link"
                :href="m.location_or_link"
                target="_blank"
                class="ml-2 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10.5px] font-semibold flex items-center space-x-1 shrink-0"
              >
                <span>Buka Link</span>
                <ExternalLink class="w-3 h-3" />
              </a>
            </div>

            <!-- Attendees & Minutes of Meeting -->
            <div class="mt-3 space-y-2 text-xs">
              <div class="text-[11px] text-slate-500 dark:text-slate-400">
                <span class="font-semibold text-slate-700 dark:text-slate-300">Tim Kencana:</span> {{ m.internal_attendees || '-' }}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">
                <span class="font-semibold text-slate-700 dark:text-slate-300">Peserta Eksternal:</span> {{ m.external_attendees || '-' }}
              </div>

              <div v-if="m.notes" class="p-3 bg-amber-50/70 dark:bg-amber-950/30 rounded-lg border border-amber-200/60 dark:border-amber-800 text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
                <div class="font-semibold text-amber-800 dark:text-amber-400 flex items-center space-x-1">
                  <FileText class="w-3 h-3" />
                  <span>Notulen &amp; Catatan Diskusi (MoM):</span>
                </div>
                <p class="whitespace-pre-line">{{ m.notes }}</p>
                <div v-if="m.action_items" class="pt-1 text-slate-600 dark:text-slate-400">
                  <span class="font-semibold text-slate-700 dark:text-slate-300">Tindak Lanjut:</span> {{ m.action_items }}
                </div>
              </div>
            </div>
          </div>

          <!-- Card Actions -->
          <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs flex-wrap gap-2">
            <div class="flex items-center space-x-2">
              <button
                @click="openMoM(m)"
                class="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 font-semibold border border-amber-200 flex items-center space-x-1 dark:bg-amber-950/40 dark:hover:bg-amber-950/60 dark:border-amber-900/60 dark:text-amber-300"
              >
                <Check class="w-3.5 h-3.5" />
                <span>{{ m.notes ? 'Edit Notulen / MoM' : '+ Isi Notulen (MoM)' }}</span>
              </button>

              <button
                @click="addToGoogleCalendar(m)"
                class="px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold border border-blue-200 flex items-center space-x-1 dark:bg-blue-950/40 dark:hover:bg-blue-950/60 dark:border-blue-900/60 dark:text-blue-300"
                title="Sinkronkan jadwal meeting ke Google Calendar"
              >
                <Calendar class="w-3.5 h-3.5 text-blue-600" />
                <span>+ Google Calendar</span>
              </button>

              <button
                @click="openWhatsAppMeeting(m)"
                class="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold border border-emerald-200 flex items-center space-x-1 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300"
                title="Kirim Undangan Jadwal Meeting via WhatsApp"
              >
                <MessageSquare class="w-3.5 h-3.5 text-emerald-600" />
                <span>Undang WA</span>
              </button>
            </div>

            <div class="flex items-center space-x-1.5">
              <button
                @click="openEditMeeting(m)"
                class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Edit Jadwal"
              >
                <Edit class="w-4 h-4" />
              </button>
              <button
                @click="deleteMeeting(m.id)"
                class="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                title="Hapus Jadwal"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination Bar Meetings -->
      <div
        v-if="filteredMeetings.length > 0"
        class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500"
      >
        <div>
          Menampilkan
          <span class="font-semibold text-slate-700 dark:text-slate-300">{{ (meetingCurrentPage - 1) * meetingPerPage + 1 }}</span>
          -
          <span class="font-semibold text-slate-700 dark:text-slate-300">{{ Math.min(meetingCurrentPage * meetingPerPage, filteredMeetings.length) }}</span>
          dari
          <span class="font-semibold text-slate-700 dark:text-slate-300">{{ filteredMeetings.length }}</span> jadwal
        </div>

        <div class="flex items-center space-x-2">
          <button
            :disabled="meetingCurrentPage === 1"
            @click="meetingCurrentPage = 1"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Pertama"
          >
            <ChevronsLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="meetingCurrentPage === 1"
            @click="meetingCurrentPage--"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Sebelumnya"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>

          <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            {{ meetingCurrentPage }} / {{ totalMeetingPages }}
          </span>

          <button
            :disabled="meetingCurrentPage >= totalMeetingPages"
            @click="meetingCurrentPage++"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Selanjutnya"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
          <button
            :disabled="meetingCurrentPage >= totalMeetingPages"
            @click="meetingCurrentPage = totalMeetingPages"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Terakhir"
          >
            <ChevronsRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- TAB 3: PEMBUAT SOW & MOU (CONTRACT BUILDER) -->
    <!-- ======================================================== -->
    <div v-if="activeTab === 'contracts'" class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div class="flex items-center space-x-3 w-full md:w-auto">
          <div class="relative flex-1 md:w-64">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="contractSearch"
              type="text"
              placeholder="Cari nomor dokumen / selebgram..."
              class="w-full bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

          <select v-model="contractDocTypeFilter" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100">
            <option value="all">Semua Tipe Dokumen</option>
            <option value="MOU">MOU (Nota Kesepahaman)</option>
            <option value="SOW">SOW (Scope of Work)</option>
          </select>

          <select v-model="contractStatusFilter" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100">
            <option value="all">Semua Status</option>
            <option value="draft">Draft</option>
            <option value="menunggu_ttd">Menunggu TTD</option>
            <option value="ditandatangani">Ditandatangani (ACC)</option>
          </select>
        </div>

        <div class="flex items-center space-x-2">
          <button
            @click="openCreateContract('MOU')"
            class="flex items-center space-x-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg font-semibold shadow-xs whitespace-nowrap"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>+ Buat MOU</span>
          </button>
          <button
            @click="openCreateContract('SOW')"
            class="flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg font-semibold shadow-xs whitespace-nowrap"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>+ Buat SOW</span>
          </button>
        </div>
      </div>

      <!-- Contracts Table -->
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div v-if="loadingContracts" class="p-12 text-center text-xs text-slate-400">
          Memuat dokumen perjanjian SOW &amp; MOU...
        </div>

        <div v-else-if="filteredContracts.length === 0" class="p-12 text-center text-xs text-slate-400">
          Belum ada dokumen SOW / MOU yang dibuat.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b dark:text-slate-400">
              <tr>
                <th class="p-3.5">Nomor &amp; Tipe Dokumen</th>
                <th class="p-3.5">Pihak Kedua (KOL / Selebgram)</th>
                <th class="p-3.5">Judul Perjanjian</th>
                <th class="p-3.5 text-right">Nilai Kontrak</th>
                <th class="p-3.5">Status Tanda Tangan</th>
                <th class="p-3.5 text-right">Aksi &amp; Cetak</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="c in paginatedContracts" :key="c.id" class="hover:bg-slate-50/60 transition-colors dark:hover:bg-slate-800">
                <!-- Doc Number & Type -->
                <td class="p-3.5">
                  <div class="space-y-0.5">
                    <span class="font-semibold text-slate-900 dark:text-white font-mono">{{ c.doc_number }}</span>
                    <div class="flex items-center space-x-1">
                      <span
                        class="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                        :class="c.doc_type === 'MOU' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'"
                      >
                        {{ c.doc_type }}
                      </span>
                      <span class="text-[10px] text-slate-400">v{{ c.version }}</span>
                    </div>
                  </div>
                </td>

                <!-- KOL Info -->
                <td class="p-3.5">
                  <div class="space-y-0.5">
                    <span class="font-semibold text-slate-800 dark:text-slate-200">{{ c.kol?.name || c.endorsement?.kol?.name || c.body_json?.pihak_kedua?.nama || 'KOL' }}</span>
                    <p class="text-[10.5px] text-slate-400">@{{ c.kol?.username || c.endorsement?.kol?.username || c.body_json?.pihak_kedua?.username || '-' }}</p>
                  </div>
                </td>

                <!-- Title -->
                <td class="p-3.5 max-w-xs">
                  <p class="font-medium text-slate-800 dark:text-slate-200 truncate">{{ c.body_json?.title || 'Perjanjian Kerja Sama' }}</p>
                  <p class="text-[10px] text-slate-400 truncate">{{ c.body_json?.kampanye || '-' }}</p>
                </td>

                <!-- Value -->
                <td class="p-3.5 text-right font-semibold text-slate-900 dark:text-white">
                  {{ formatCurrency(c.body_json?.nilai_kontrak || c.endorsement?.rate || 0) }}
                </td>

                <!-- Status Tanda Tangan (Interactive Dropdown Changer) -->
                <td class="p-3.5">
                  <div class="relative inline-flex items-center">
                    <select
                      :value="c.status"
                      @change="onUpdateContractStatus(c, ($event.target as HTMLSelectElement).value)"
                      :disabled="updatingContractId === c.id"
                      title="Klik untuk mengubah status dokumen"
                      :class="[
                        'text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-all cursor-pointer focus:outline-hidden appearance-none pr-6',
                        c.status === 'draft' ? 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 hover:border-slate-400' :
                        c.status === 'menunggu_ttd' ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 hover:border-amber-400' :
                        c.status === 'ditandatangani' ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 hover:border-emerald-400' :
                        'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 hover:border-rose-400'
                      ]"
                    >
                      <option value="draft">DRAFT</option>
                      <option value="menunggu_ttd">MENUNGGU TTD</option>
                      <option value="ditandatangani">DITANDATANGANI (ACC)</option>
                      <option value="dibatalkan">DIBATALKAN</option>
                    </select>
                    <ChevronDown class="w-3 h-3 absolute right-1.5 top-2 pointer-events-none opacity-60" />
                  </div>
                </td>

                <!-- Actions -->
                <td class="p-3.5 text-right">
                  <div class="flex items-center justify-end space-x-1.5">
                    <!-- Preview & Print Button -->
                    <button
                      @click="openPreviewContract(c, 'preview')"
                      title="Lihat Format Resmi & Cetak PDF"
                      class="px-2.5 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 rounded-lg font-semibold text-[11px] flex items-center space-x-1 dark:bg-purple-950/40 dark:border-purple-900/60 dark:text-purple-300"
                    >
                      <Eye class="w-3 h-3" />
                      <span>Cetak PDF</span>
                    </button>

                    <!-- Direct Download Word .doc Button -->
                    <button
                      @click="downloadContractWord(c)"
                      title="Unduh Dokumen Word (.doc)"
                      class="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg font-semibold text-[11px] flex items-center space-x-1 dark:bg-blue-950/40 dark:hover:bg-blue-950/60 dark:border-blue-900/60 dark:text-blue-300"
                    >
                      <FileDown class="w-3 h-3" />
                      <span>Unduh Word</span>
                    </button>

                    <!-- Kirim WA Button -->
                    <button
                      @click="openWhatsAppSOW(c)"
                      title="Kirim Ringkasan Dokumen ke WhatsApp KOL"
                      class="px-2 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg font-semibold text-[11px] flex items-center space-x-1 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300"
                    >
                      <MessageSquare class="w-3 h-3 text-emerald-600" />
                      <span>Kirim WA</span>
                    </button>

                    <!-- Edit In-Place -->
                    <button
                      @click="openPreviewContract(c, 'edit')"
                      title="Edit Isi Dokumen Langsung"
                      class="p-1.5 rounded-lg text-amber-600 hover:text-amber-800 hover:bg-amber-50 dark:hover:bg-amber-950/60"
                    >
                      <Edit class="w-4 h-4" />
                    </button>

                    <!-- Delete -->
                    <button
                      @click="deleteContract(c.id)"
                      title="Hapus Dokumen"
                      class="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-red-950/60"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Bar Contracts -->
        <div
          v-if="filteredContracts.length > 0"
          class="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500"
        >
          <div>
            Menampilkan
            <span class="font-semibold text-slate-700 dark:text-slate-300">{{ (contractCurrentPage - 1) * contractPerPage + 1 }}</span>
            -
            <span class="font-semibold text-slate-700 dark:text-slate-300">{{ Math.min(contractCurrentPage * contractPerPage, filteredContracts.length) }}</span>
            dari
            <span class="font-semibold text-slate-700 dark:text-slate-300">{{ filteredContracts.length }}</span> dokumen
          </div>

          <div class="flex items-center space-x-2">
            <button
              :disabled="contractCurrentPage === 1"
              @click="contractCurrentPage = 1"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Halaman Pertama"
            >
              <ChevronsLeft class="w-4 h-4" />
            </button>
            <button
              :disabled="contractCurrentPage === 1"
              @click="contractCurrentPage--"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>

            <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              {{ contractCurrentPage }} / {{ totalContractPages }}
            </span>

            <button
              :disabled="contractCurrentPage >= totalContractPages"
              @click="contractCurrentPage++"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Halaman Selanjutnya"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
            <button
              :disabled="contractCurrentPage >= totalContractPages"
              @click="contractCurrentPage = totalContractPages"
              class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Halaman Terakhir"
            >
              <ChevronsRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: ATUR JADWAL MEETING BARU / EDIT -->
    <!-- ======================================================== -->
    <div v-if="showMeetingModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xl rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <Calendar class="w-5 h-5 text-amber-600" />
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
              {{ isEditingMeeting ? 'Edit Jadwal Meeting Selebgram' : 'Atur Jadwal Meeting Selebgram Baru' }}
            </h2>
          </div>
          <button @click="showMeetingModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs">
          <!-- Pilih KOL -->
          <div>
            <label class="block font-semibold mb-1">Selebgram / KOL yang Diendorse *</label>
            <select v-model="meetingForm.kol_id" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100">
              <option v-for="k in kols" :key="k.id" :value="k.id">
                {{ k.name }} (@{{ k.username }}) — {{ k.platform }}
              </option>
            </select>
          </div>

          <!-- Judul / Topik Agenda -->
          <div>
            <label class="block font-semibold mb-1">Topik / Agenda Meeting *</label>
            <input
              v-model="meetingForm.title"
              type="text"
              placeholder="Contoh: Briefing Detail Script Video Reels Kencana & Negosiasi Rate"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

          <!-- Tanggal & Durasi -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Tanggal &amp; Waktu (WIB) *</label>
              <input
                v-model="meetingForm.meeting_date"
                type="datetime-local"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1">Durasi Meeting (Menit)</label>
              <input
                v-model.number="meetingForm.duration_minutes"
                type="number"
                min="15"
                step="15"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <!-- Tipe Platform: Online / Offline -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Tipe Meeting</label>
              <select v-model="meetingForm.platform_type" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100">
                <option value="online">Online (Google Meet / Zoom)</option>
                <option value="offline">Offline (Tatap Muka / Kantor / Cafe)</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Status Meeting</label>
              <select v-model="meetingForm.status" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs font-semibold text-slate-800 dark:text-slate-100">
                <option value="scheduled">Dijadwalkan</option>
                <option value="completed">Selesai</option>
                <option value="rescheduled">Reschedule</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>
          </div>

          <!-- Link / Alamat Lokasi -->
          <div>
            <label class="block font-semibold mb-1">
              {{ meetingForm.platform_type === 'online' ? 'Link Google Meet / Zoom *' : 'Alamat Lokasi Pertemuan *' }}
            </label>
            <input
              v-model="meetingForm.location_or_link"
              type="text"
              :placeholder="meetingForm.platform_type === 'online' ? 'https://meet.google.com/xyz-abcd-efg' : 'Head Office Kencana Lt. 2 / Cafe Titik Temu'"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

          <!-- Attendees -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Peserta Internal (Kencana)</label>
              <input
                v-model="meetingForm.internal_attendees"
                type="text"
                placeholder="Citra Lestari, David Santoso"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1">Peserta Eksternal (Selebgram &amp; Tim)</label>
              <input
                v-model="meetingForm.external_attendees"
                type="text"
                placeholder="Nama Selebgram & Manajer"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <!-- Notes / Agenda -->
          <div>
            <label class="block font-semibold mb-1">Catatan Agenda Diskusi</label>
            <textarea
              v-model="meetingForm.notes"
              rows="3"
              placeholder="Poin pembahasan meeting, bahan presentasi, dan hal yang perlu disepakati..."
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
            ></textarea>
          </div>
        </div>

        <div class="p-4 bg-slate-50 dark:bg-slate-800/40 border-t flex items-center justify-end space-x-2">
          <button @click="showMeetingModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold text-xs dark:text-slate-300">
            Batal
          </button>
          <button
            @click="submitMeetingForm"
            :disabled="meetingSubmitting"
            class="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg font-semibold text-xs shadow-xs"
          >
            {{ meetingSubmitting ? 'Menyimpan...' : (isEditingMeeting ? 'Perbarui Jadwal' : 'Simpan Jadwal Meeting') }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: ISI NOTULEN / MOM HASIL MEETING -->
    <!-- ======================================================== -->
    <div v-if="showMoMModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <div class="flex items-center justify-between pb-2 border-b">
          <div class="flex items-center space-x-2">
            <CheckCircle2 class="w-4 h-4 text-amber-600" />
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Notulen Hasil Meeting (Minutes of Meeting)</h2>
          </div>
          <button @click="showMoMModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div>
          <h3 class="font-semibold text-slate-800 dark:text-slate-200">{{ momTarget?.title }}</h3>
          <p class="text-[11px] text-slate-400">Bersama: {{ momTarget?.kol?.name }} ({{ momTarget?.kol?.username }})</p>
        </div>

        <div>
          <label class="block font-semibold mb-1">Status Setelah Meeting</label>
          <select v-model="momStatus" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs font-semibold text-slate-800 dark:text-slate-100">
            <option value="completed">Selesai (Sudah Terlaksana)</option>
            <option value="rescheduled">Perlu Reschedule / Lanjutan</option>
            <option value="cancelled">Dibatalkan</option>
          </select>
        </div>

        <div>
          <label class="block font-semibold mb-1">Poin-Poin Hasil Diskusi *</label>
          <textarea
            v-model="momNotes"
            rows="4"
            placeholder="Tuliskan kesepakatan rate, arahan angle visual, pesan kunci produk, atau batasan revisi yang disetujui..."
            class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
          ></textarea>
        </div>

        <div>
          <label class="block font-semibold mb-1">Tindak Lanjut / Action Items</label>
          <input
            v-model="momActionItems"
            type="text"
            placeholder="Contoh: Kirim sampel genteng klasik ke studio KOL, Buat draft SOW"
            class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100"
          />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showMoMModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
          <button
            @click="submitMoM"
            :disabled="momSubmitting"
            class="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg font-semibold shadow-xs"
          >
            {{ momSubmitting ? 'Menyimpan...' : 'Simpan Notulen (MoM)' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: INTERACTIVE SOW / MOU CONTRACT BUILDER -->
    <!-- ======================================================== -->
    <div v-if="showContractBuilderModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[92vh]">
        <!-- Modal Header -->
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <FileText class="w-5 h-5 text-purple-600" />
            <div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
                {{ contractBuilderMode === 'edit' ? 'Edit Dokumen' : 'Pembuat Dokumen Baru' }} — {{ contractForm.doc_type }}
              </h2>
              <p class="text-[11px] text-slate-400">Sesuaikan pasal, ruang lingkup, deliverables, dan termin pembayaran secara interaktif.</p>
            </div>
          </div>
          <button @click="showContractBuilderModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-6 overflow-y-auto space-y-6 text-xs">
          <!-- 1. Tipe Dokumen & Identitas -->
          <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border space-y-4">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-slate-800 dark:text-slate-200 text-xs">1. Identitas Dokumen &amp; Jenis Perjanjian</span>
              <div class="flex items-center space-x-2">
                <button
                  type="button"
                  @click="switchDocType('MOU')"
                  :class="contractForm.doc_type === 'MOU' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'"
                  class="px-3 py-1 rounded-lg font-semibold border text-xs"
                >
                  MOU (Nota Kesepahaman)
                </button>
                <button
                  type="button"
                  @click="switchDocType('SOW')"
                  :class="contractForm.doc_type === 'SOW' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'"
                  class="px-3 py-1 rounded-lg font-semibold border text-xs"
                >
                  SOW (Scope of Work)
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label class="block font-semibold mb-1">Nomor Dokumen</label>
                <input
                  v-model="contractForm.doc_number"
                  type="text"
                  placeholder="Auto-generate"
                  class="w-full bg-white dark:bg-slate-800 p-2 rounded-lg border text-xs font-mono text-slate-800 dark:text-slate-100"
                />
              </div>
              <div class="md:col-span-2">
                <label class="block font-semibold mb-1">Judul Dokumen Perjanjian *</label>
                <input
                  v-model="contractForm.title"
                  type="text"
                  class="w-full bg-white dark:bg-slate-800 p-2 rounded-lg border text-xs font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label class="block font-semibold mb-1">Status Dokumen *</label>
                <select
                  v-model="contractForm.status"
                  class="w-full bg-white dark:bg-slate-800 p-2 rounded-lg border text-xs font-semibold text-slate-800 dark:text-white"
                >
                  <option value="draft">DRAFT</option>
                  <option value="menunggu_ttd">MENUNGGU TTD</option>
                  <option value="ditandatangani">DITANDATANGANI (ACC)</option>
                  <option value="dibatalkan">DIBATALKAN</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label class="block font-semibold mb-1">Pilih Selebgram / KOL Penerima *</label>
                <select
                  v-model="contractForm.kol_id"
                  @change="onKolChangedInContract"
                  class="w-full bg-white dark:bg-slate-800 p-2 rounded-lg border text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option v-for="k in kols" :key="k.id" :value="k.id">
                    {{ k.name }} (@{{ k.username }})
                  </option>
                </select>
              </div>
              <div>
                <label class="block font-semibold mb-1">Tanggal Mulai (Efektif)</label>
                <input v-model="contractForm.effective_date" type="date" class="w-full bg-white dark:bg-slate-800 p-2 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Tanggal Berakhir</label>
                <input v-model="contractForm.end_date" type="date" class="w-full bg-white dark:bg-slate-800 p-2 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
              </div>
            </div>
          </div>

          <!-- 2. Pihak Pertama & Pihak Kedua -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Pihak 1 -->
            <div class="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-lg border space-y-2.5">
              <span class="font-semibold text-slate-800 dark:text-slate-200">Pihak Pertama (Perusahaan)</span>
              <div>
                <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nama Badan Usaha</label>
                <input v-model="contractForm.first_party.nama_pt" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nama Perwakilan</label>
                  <input v-model="contractForm.first_party.perwakilan" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Jabatan</label>
                  <input v-model="contractForm.first_party.jabatan" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Alamat Kantor</label>
                <input v-model="contractForm.first_party.alamat" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
              </div>
            </div>

            <!-- Pihak 2 -->
            <div class="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-lg border space-y-2.5">
              <span class="font-semibold text-slate-800 dark:text-slate-200">Pihak Kedua (Selebgram / KOL)</span>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nama Lengkap (KTP)</label>
                  <input v-model="contractForm.second_party.nama" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Username Akun</label>
                  <input v-model="contractForm.second_party.username" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">No. NIK / NPWP</label>
                  <input v-model="contractForm.second_party.nik_npwp" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">No. Kontak / WA</label>
                  <input v-model="contractForm.second_party.kontak" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs text-slate-800 dark:text-slate-100" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Rekening Bank Pencairan</label>
                <input v-model="contractForm.second_party.rekening" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs font-mono text-slate-800 dark:text-slate-100" />
              </div>
            </div>
          </div>

          <!-- 3. Deliverables & Nilai Kontrak -->
          <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border space-y-3">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-slate-800 dark:text-slate-200">2. Rincian Deliverables &amp; Nilai Kontrak</span>
              <button
                type="button"
                @click="addContractDeliverable"
                class="px-2.5 py-1 bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 font-semibold border rounded-lg text-xs"
              >
                + Tambah Deliverable
              </button>
            </div>

            <div class="space-y-2">
              <div
                v-for="(d, idx) in contractForm.deliverables"
                :key="idx"
                class="p-2.5 bg-white dark:bg-slate-800 rounded-lg border grid grid-cols-12 gap-2 items-center"
              >
                <div class="col-span-3">
                  <input v-model="d.format" type="text" placeholder="Format" class="w-full p-1.5 rounded border text-xs font-semibold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
                </div>
                <div class="col-span-2">
                  <select v-model="d.platform" class="w-full p-1.5 rounded border text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
                    <option value="Instagram">Instagram</option>
                    <option value="TikTok">TikTok</option>
                    <option value="YouTube">YouTube</option>
                  </select>
                </div>
                <div class="col-span-2">
                  <input v-model.number="d.qty" @input="recalcContractValues" type="number" min="1" placeholder="Qty" class="w-full p-1.5 rounded border text-xs text-center bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
                </div>
                <div class="col-span-2">
                  <input v-model.number="d.unit_price" @input="recalcContractValues" type="number" step="500000" placeholder="Harga" class="w-full p-1.5 rounded border text-xs text-right bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
                </div>
                <div class="col-span-2">
                  <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">{{ formatCurrency(d.qty * d.unit_price) }}</span>
                </div>
                <div class="col-span-1 text-right">
                  <button type="button" @click="removeContractDeliverable(idx)" class="text-rose-500 hover:text-rose-700">
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Total Nilai & Pajak -->
            <div class="pt-2 flex flex-col md:flex-row items-center justify-between gap-3 text-xs border-t">
              <div class="flex items-center space-x-3">
                <label class="font-semibold">Status Pajak PPh 2.5%:</label>
                <label class="flex items-center space-x-1">
                  <input type="radio" value="include" v-model="contractForm.tax_status" @change="recalcContractValues" />
                  <span>Include (Dipotong Fee KOL)</span>
                </label>
                <label class="flex items-center space-x-1">
                  <input type="radio" value="exclude" v-model="contractForm.tax_status" @change="recalcContractValues" />
                  <span>Exclude (Ditanggung PT)</span>
                </label>
              </div>

              <div class="text-right">
                <span class="text-slate-400">Total Net Diterima KOL: </span>
                <span class="text-base font-semibold text-emerald-600">{{ formatCurrency(contractForm.diterima_kol) }}</span>
              </div>
            </div>
          </div>

          <!-- 4. Klausul & Pasal-Pasal Perjanjian (Editable) -->
          <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border space-y-3">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-slate-800 dark:text-slate-200">3. Klausul &amp; Pasal-Pasal Hukum Perjanjian</span>
              <button
                type="button"
                @click="addPasal"
                class="px-2.5 py-1 bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 font-semibold border rounded-lg text-xs"
              >
                + Tambah Pasal Baru
              </button>
            </div>

            <div class="space-y-4">
              <div
                v-for="(pasal, pIdx) in contractForm.klausul_pasal"
                :key="pIdx"
                class="p-3 bg-white dark:bg-slate-800 rounded-lg border space-y-2"
              >
                <div class="flex items-center justify-between">
                  <input
                    v-model="pasal.judul"
                    type="text"
                    class="font-semibold text-slate-900 dark:text-white p-1 rounded border text-xs w-2/3 bg-white dark:bg-slate-800"
                  />
                  <button type="button" @click="removePasal(pIdx)" class="text-rose-500 hover:text-rose-700 text-[11px] font-semibold">
                    Hapus Pasal
                  </button>
                </div>

                <!-- Poin-poin pasal -->
                <div class="space-y-1.5 pl-2 border-l-2 border-purple-300 dark:border-purple-800">
                  <div
                    v-for="(poin, poinIdx) in pasal.poin"
                    :key="poinIdx"
                    class="flex items-center space-x-2"
                  >
                    <span class="text-slate-400 font-mono text-[11px]">{{ poinIdx + 1 }}.</span>
                    <input
                      v-model="pasal.poin[poinIdx]"
                      type="text"
                      class="flex-1 p-1 rounded border text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800"
                    />
                    <button type="button" @click="removePoin(pIdx, poinIdx)" class="text-slate-400 hover:text-rose-500">
                      <X class="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    @click="addPoin(pIdx)"
                    class="text-[11px] text-purple-600 dark:text-purple-400 font-semibold hover:underline pt-1 block"
                  >
                    + Tambah Poin Ketentuan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 bg-slate-50 dark:bg-slate-800/40 border-t flex items-center justify-between">
          <div class="text-[11px] text-slate-500 dark:text-slate-400">
            Klausul hukum dapat diedit langsung sebelum diterbitkan.
          </div>
          <div class="flex items-center space-x-2">
            <button @click="showContractBuilderModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold text-xs dark:text-slate-300">
              Batal
            </button>
            <button
              @click="submitContractBuilder"
              :disabled="contractBuilderSubmitting"
              class="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg font-semibold text-xs shadow-xs"
            >
              {{ contractBuilderSubmitting ? 'Menyimpan...' : (contractBuilderMode === 'edit' ? 'Perbarui Dokumen' : 'Terbitkan Dokumen ' + contractForm.doc_type) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: DOKUMEN RESMI SOW & MOU (GOOGLE DOCS WORKSPACE)   -->
    <!-- ======================================================== -->
    <Teleport to="body">
      <div
        v-if="showContractPreviewModal"
        class="contract-preview-modal-overlay fixed inset-0 z-50 flex flex-col bg-[#F9FBFD] text-slate-900 print:static print:p-0 print:bg-white print:z-auto print:block"
      >
        <div class="contract-preview-modal-container w-full h-full flex flex-col overflow-hidden bg-[#F9FBFD] print:h-auto print:max-w-none print:shadow-none print:rounded-none print:overflow-visible print:bg-white print:block">
          <!-- ============================================== -->
          <!-- GOOGLE DOCS STYLE TOP HEADER BAR               -->
          <!-- ============================================== -->
          <header class="print:hidden bg-white border-b border-slate-200/90 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0 dark:bg-slate-900 dark:border-slate-700/80">
            <!-- Left: Docs Icon, Document Title, Doc Number & Inline Metadata -->
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border"
                :class="previewContract?.doc_type === 'SOW'
                  ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                  : 'bg-[#E8F0FE] text-[#1A73E8] border-blue-100'"
                :title="previewContract?.doc_type === 'SOW' ? 'Scope of Work' : 'Memorandum of Understanding'"
              >
                <FileText class="w-5 h-5" />
              </div>

              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h1 class="text-[15px] font-medium text-slate-900 tracking-tight leading-tight truncate dark:text-white">
                    {{ previewContract?.doc_type === 'SOW' ? 'Scope of Work (SOW)' : 'Perjanjian Kerjasama (MOU)' }}
                  </h1>
                  <span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-mono font-medium border border-slate-200/70 dark:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300">
                    {{ previewContract?.doc_type || 'MOU' }}
                  </span>
                  <span class="text-xs font-mono text-slate-400">
                    {{ previewEditState.doc_number || previewContract?.doc_number || 'DRAFT' }}
                  </span>
                  <span
                    v-if="previewSaveSuccess"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-medium dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300"
                  >
                    <CheckCircle2 class="w-3 h-3" />
                    Tersimpan
                  </span>
                </div>

                <!-- Subtitle Metadata Row: Pihak Kedua & Status -->
                <div class="flex items-center flex-wrap gap-x-3 gap-y-1 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  <label class="inline-flex items-center gap-1.5">
                    <span class="text-slate-400">Pihak Kedua:</span>
                    <select
                      :value="previewContract?.kol_id || previewEditState.kol_id"
                      @change="onContractKolChanged(($event.target as HTMLSelectElement).value)"
                      class="bg-transparent hover:bg-slate-100 focus:bg-slate-100 text-slate-800 font-medium px-1.5 py-0.5 rounded border border-transparent hover:border-slate-200 text-xs focus:outline-none cursor-pointer transition-colors dark:hover:bg-slate-800 dark:text-slate-100"
                    >
                      <option v-for="kol in kols" :key="kol.id" :value="kol.id">
                        {{ kol.name }} (@{{ kol.username }})
                      </option>
                    </select>
                  </label>

                  <span class="text-slate-300 hidden sm:inline">|</span>

                  <label class="inline-flex items-center gap-1.5">
                    <span class="text-slate-400">Status:</span>
                    <select
                      :value="previewContract?.status || 'menunggu_ttd'"
                      @change="previewContract.id ? onUpdateContractStatus(previewContract, ($event.target as HTMLSelectElement).value) : (previewContract.status = ($event.target as HTMLSelectElement).value)"
                      class="bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-full border border-slate-200/90 text-[11px] focus:outline-none focus:border-[#1A73E8] cursor-pointer transition-colors dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                    >
                      <option value="draft">Draft</option>
                      <option value="menunggu_ttd">Menunggu TTD</option>
                      <option value="ditandatangani">Ditandatangani (ACC)</option>
                      <option value="dibatalkan">Dibatalkan</option>
                    </select>
                  </label>
                </div>
              </div>
            </div>

            <!-- Right: Clean Timeless Action Buttons -->
            <div class="flex items-center gap-2 flex-wrap">
              <button
                @click="downloadContractWord(previewContract)"
                class="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300/80 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
                title="Download Microsoft Word (.doc) lengkap"
              >
                <FileDown class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Unduh Word</span>
              </button>

              <button
                @click="printDocument"
                :disabled="isPrintingDocument"
                class="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300/80 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
                title="Cetak langsung atau simpan sebagai PDF A4"
              >
                <Printer class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>{{ isPrintingDocument ? 'Menyiapkan...' : 'Cetak / PDF' }}</span>
              </button>

              <button
                @click="savePreviewContract"
                :disabled="isSavingPreviewContract"
                class="inline-flex items-center gap-1.5 bg-[#1A73E8] hover:bg-[#1557B0] text-white px-4 py-1.5 rounded-full text-xs font-medium shadow-2xs transition-colors disabled:opacity-60 cursor-pointer"
                title="Simpan dokumen ke database"
              >
                <Save class="w-3.5 h-3.5" />
                <span>{{ isSavingPreviewContract ? 'Menyimpan...' : 'Simpan Dokumen' }}</span>
              </button>

              <div class="h-5 w-px bg-slate-200 mx-0.5 hidden sm:block dark:bg-slate-700"></div>

              <button
                @click="showContractPreviewModal = false"
                class="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white"
                title="Tutup editor dokumen"
              >
                <X class="w-4 h-4" />
              </button>
            </div>
          </header>

          <!-- ============================================== -->
          <!-- GOOGLE DOCS PILL UTILITY TOOLBAR               -->
          <!-- ============================================== -->
          <div class="print:hidden px-4 sm:px-6 py-2 bg-[#F9FBFD] border-b border-slate-200/70 shrink-0 dark:border-slate-700/80">
            <div class="max-w-[1160px] mx-auto bg-[#EDF2FA] border border-slate-200/80 rounded-full px-3 py-1 flex flex-wrap items-center justify-between gap-2 dark:border-slate-700/80">
              <div class="flex items-center gap-1.5 flex-wrap">
                <!-- Outline Toggle (Desktop) -->
                <button
                  type="button"
                  @click="showDocOutline = !showDocOutline"
                  :class="showDocOutline ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'"
                  class="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer"
                  title="Tampilkan atau sembunyikan navigasi outline dokumen"
                >
                  <PanelLeftClose v-if="showDocOutline" class="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                  <PanelLeftOpen v-else class="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                  <span>Outline</span>
                </button>

                <div class="hidden lg:block h-4 w-px bg-slate-300/80 mx-1"></div>

                <!-- Mode Switcher Segmented Control -->
                <div class="inline-flex items-center bg-slate-200/70 p-0.5 rounded-full dark:bg-slate-700">
                  <button
                    type="button"
                    @click="previewViewMode = 'edit'"
                    :class="previewViewMode === 'edit'
                      ? 'bg-white text-slate-900 shadow-2xs font-medium'
                      : 'text-slate-600 hover:text-slate-900'"
                    class="px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs transition-all cursor-pointer"
                    title="Klik langsung dan ubah teks di dalam halaman dokumen"
                  >
                    <Edit class="w-3.5 h-3.5" />
                    <span>Edit Dokumen</span>
                  </button>
                  <button
                    type="button"
                    @click="previewViewMode = 'preview'"
                    :class="previewViewMode === 'preview'
                      ? 'bg-white text-slate-900 shadow-2xs font-medium'
                      : 'text-slate-600 hover:text-slate-900'"
                    class="px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs transition-all cursor-pointer"
                    title="Lihat tampilan rapi siap cetak"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    <span>Pratinjau Cetak</span>
                  </button>
                </div>

                <div class="hidden sm:block h-4 w-px bg-slate-300/80 mx-1"></div>

                <!-- Zoom Control -->
                <div class="hidden sm:inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                  <button
                    type="button"
                    @click="docZoom = Math.max(80, docZoom - 10)"
                    class="p-1 rounded-full hover:bg-white/80 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer dark:text-slate-300 dark:hover:text-white"
                    title="Perkecil tampilan kertas"
                  >
                    <ZoomOut class="w-3.5 h-3.5" />
                  </button>
                  <select
                    v-model.number="docZoom"
                    class="bg-transparent hover:bg-white/70 text-slate-700 font-medium text-xs px-1.5 py-0.5 rounded-full focus:outline-none cursor-pointer dark:text-slate-300"
                    title="Skala tampilan halaman"
                  >
                    <option :value="80">80%</option>
                    <option :value="90">90%</option>
                    <option :value="100">100%</option>
                    <option :value="110">110%</option>
                    <option :value="120">120%</option>
                  </select>
                  <button
                    type="button"
                    @click="docZoom = Math.min(120, docZoom + 10)"
                    class="p-1 rounded-full hover:bg-white/80 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer dark:text-slate-300 dark:hover:text-white"
                    title="Perbesar tampilan kertas"
                  >
                    <ZoomIn class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <!-- Right Utility Info, Layout Drawer Toggle & Reset Template -->
              <div class="flex items-center gap-1.5">
                <span
                  v-if="previewViewMode === 'edit'"
                  class="hidden xl:inline-flex items-center gap-1.5 text-[11px] text-slate-500 px-2 dark:text-slate-400"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-[#1A73E8]"></span>
                  Klik teks atau tabel di kertas untuk mengedit langsung
                </span>

                <button
                  type="button"
                  @click="showLayoutPanel = !showLayoutPanel"
                  :class="showLayoutPanel ? 'bg-white text-[#1A73E8] shadow-2xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer"
                  title="Atur jarak kop surat, margin kertas, ukuran teks, dan ganti template kop/footer"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                  <span>Tata Letak &amp; Kop</span>
                </button>

                <button
                  type="button"
                  @click="resetPreviewToTemplate(previewContract?.doc_type || 'MOU')"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-white/80 transition-colors cursor-pointer dark:text-slate-300 dark:hover:text-white"
                  title="Muat ulang teks template resmi standar Kencana"
                >
                  <RotateCcw class="w-3.5 h-3.5" />
                  <span class="hidden sm:inline">Reset Template</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Success Toast Notification Banner -->
          <div v-if="previewSaveSuccess" class="print:hidden bg-emerald-50 border-b border-emerald-200/80 px-6 py-2 flex items-center justify-between text-xs text-emerald-800 shrink-0 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
            <div class="flex items-center space-x-2 font-medium">
              <CheckCircle2 class="w-4 h-4 text-emerald-600" />
              <span>Dokumen berhasil disimpan ke sistem. Anda dapat langsung mengunduh Word atau mencetak PDF.</span>
            </div>
            <button @click="previewSaveSuccess = false" class="text-emerald-700 hover:text-emerald-900 font-semibold px-1 dark:text-emerald-300">&times;</button>
          </div>

          <!-- ============================================== -->
          <!-- MAIN WORKSPACE: OUTLINE + A4 PAPER CANVAS      -->
          <!-- ============================================== -->
          <div class="flex-1 min-h-0 flex overflow-hidden bg-[#F9FBFD] print:block print:h-auto print:overflow-visible print:bg-white">
            <!-- Left Document Outline Sidebar (Google Docs Style) -->
            <aside
              v-if="showDocOutline"
              class="print:hidden hidden lg:flex flex-col w-60 shrink-0 border-r border-slate-200/70 bg-[#F9FBFD] px-3 py-6 overflow-y-auto select-none dark:border-slate-700/80"
            >
              <div class="px-3 mb-2 flex items-center justify-between">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Outline Dokumen
                </span>
                <span class="text-[10px] font-mono text-slate-400">
                  {{ previewContract?.doc_type === 'SOW' ? '2 hal' : '4 hal' }}
                </span>
              </div>

              <nav class="space-y-0.5">
                <button
                  v-for="sec in docOutlineItems"
                  :key="sec.id"
                  type="button"
                  @click="scrollToDocSection(sec.id)"
                  :class="activeOutlineSection === sec.id
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'"
                  class="w-full text-left px-3 py-1.5 rounded-full text-xs transition-colors truncate cursor-pointer"
                >
                  {{ sec.label }}
                </button>
              </nav>

              <div class="mt-auto pt-6 px-3 text-[11px] text-slate-400 leading-relaxed border-t border-slate-200/60 dark:border-slate-700/80">
                Format standar A4 PT. Kencana Maju Bersama. Perubahan otomatis tersinkronisasi saat mencetak PDF atau mengunduh Word.
              </div>
            </aside>

            <!-- Document Sheets Scroller (Centered A4 Canvas) -->
            <div
              id="contract-scroll-container"
              class="flex-1 min-h-0 overflow-y-auto px-4 py-6 sm:px-8 sm:py-10 bg-[#F9FBFD] flex flex-col items-center print:overflow-visible print:p-0 print:bg-white print:block print:h-auto"
            >
              <div
                id="printable-contract-content"
                class="w-full flex flex-col items-center print:block transition-transform duration-150"
                :style="[docCssVars, { zoom: docZoom / 100 }]"
              >

                <!-- ============================================== -->
                <!-- TEMPLATE 1: SOW (SCOPE OF WORK - 2 PAGES)      -->
                <!-- ============================================== -->
                <div v-if="previewContract?.doc_type === 'SOW'" class="space-y-7 w-full max-w-[794px] print:space-y-0 print:max-w-none print:w-full">
                  <!-- SOW SHEET 1 -->
                  <div class="contract-page-sheet bg-white text-slate-900 w-full min-h-[1123px] shadow-[0_1px_3px_rgba(60,64,67,0.14),0_6px_16px_rgba(60,64,67,0.06)] border border-slate-200/80 font-sans relative flex flex-col justify-between print:shadow-none print:border-none print:m-0 print:p-0 print:break-after-page dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
                    <div class="print:hidden absolute top-3 right-4 text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-full select-none dark:bg-slate-800/60 dark:border-slate-700/80">
                      Halaman 1 / 2
                    </div>

                    <!-- Top Section: Kop Surat Resmi Kencana -->
                    <div id="doc-sec-sow-header">
                      <div v-if="docLayout.showHeader" class="contract-page-header select-none">
                        <img :src="docLayout.headerImage" alt="Kop Surat Resmi Kencana" class="w-full h-auto object-contain" />
                      </div>

                      <!-- SOW Document Title -->
                      <div class="text-center pt-2">
                        <h1 v-if="previewViewMode === 'preview'" class="text-base sm:text-lg font-semibold text-slate-900 tracking-wide uppercase dark:text-white">
                          {{ previewEditState.title || 'Scope of Work' }}
                        </h1>
                        <input
                          v-else
                          v-model="previewEditState.title"
                          class="doc-inline-field text-base sm:text-lg font-semibold text-slate-900 tracking-wide uppercase text-center w-full max-w-md mx-auto block dark:text-white"
                        />
                        <p class="text-[11px] font-mono text-slate-500 mt-1 dark:text-slate-400">
                          No: {{ previewEditState.doc_number || previewContract?.doc_number || 'DRAFT' }}
                        </p>
                      </div>
                    </div>

                    <!-- Middle Section: Content Table, Brief & Catatan Khusus -->
                    <div class="space-y-4 my-2 flex-1">
                      <!-- Contact & Project Metadata Table -->
                      <table id="doc-sec-sow-meta" class="w-full border-collapse border border-slate-900 text-xs">
                        <thead>
                          <tr class="bg-slate-50 border-b border-slate-900 dark:bg-slate-800/60">
                            <th class="border-r border-slate-900 p-2 text-left font-semibold w-1/3">Contact Person - PIC</th>
                            <th class="border-r border-slate-900 p-2 text-left font-semibold w-1/3">Project</th>
                            <th class="p-2 text-left font-semibold w-1/3">Date Contract</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td class="border-r border-slate-900 p-2">
                              <div v-if="previewViewMode === 'preview'">
                                {{ previewEditState.pic_name }} {{ previewEditState.pic_phone }}
                              </div>
                              <div v-else class="space-y-1">
                                <input v-model="previewEditState.pic_name" placeholder="Nama PIC" class="doc-inline-field w-full text-xs font-semibold text-slate-800 dark:text-slate-100" />
                                <input v-model="previewEditState.pic_phone" placeholder="No. Telp PIC" class="doc-inline-field w-full text-xs text-slate-800 dark:text-slate-100" />
                              </div>
                            </td>
                            <td class="border-r border-slate-900 p-2 font-semibold">
                              <div v-if="previewViewMode === 'preview'">
                                {{ previewEditState.project_name || ('Endorsement @' + (previewEditState.pihak_kedua?.username || previewContract?.kol?.username)) }}
                              </div>
                              <input
                                v-else
                                v-model="previewEditState.project_name"
                                class="doc-inline-field w-full text-xs font-semibold text-slate-800 dark:text-slate-100"
                              />
                            </td>
                            <td class="p-2">
                              <div v-if="previewViewMode === 'preview'">
                                {{ previewEditState.contract_date_text || 'Oktober 2026' }}
                              </div>
                              <input
                                v-else
                                v-model="previewEditState.contract_date_text"
                                class="doc-inline-field w-full text-xs text-slate-800 dark:text-slate-100"
                              />
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      <!-- Objective Section -->
                      <div id="doc-sec-sow-objective" class="space-y-1">
                        <h3 class="font-semibold text-xs text-slate-900 dark:text-white">Objective</h3>
                        <p v-if="previewViewMode === 'preview'" class="text-slate-800 text-xs leading-normal dark:text-slate-100">
                          {{ previewEditState.objective || 'Edukasi produk' }}
                        </p>
                        <textarea
                          v-else
                          v-model="previewEditState.objective"
                          rows="1"
                          @input="autoResizeTextarea"
                          class="doc-inline-area w-full text-xs text-slate-800 dark:text-slate-100"
                        ></textarea>
                      </div>

                      <!-- Deliverables & Brief Table -->
                      <div id="doc-sec-sow-deliverables" class="space-y-2">
                        <table class="w-full border-collapse border border-slate-900 text-xs">
                          <thead>
                            <tr class="bg-slate-50 border-b border-slate-900 dark:bg-slate-800/60">
                              <th class="border-r border-slate-900 p-2 text-left font-semibold w-1/4">Item Request</th>
                              <th class="border-r border-slate-900 p-2 text-center font-semibold w-16">Qty</th>
                              <th class="p-2 text-left font-semibold">Brief in Details</th>
                            </tr>
                          </thead>
                          <tbody class="divide-y divide-slate-900">
                            <tr v-for="(item, idx) in (previewEditState.items || [])" :key="idx" class="align-top group/row">
                              <td class="border-r border-slate-900 p-2.5 font-semibold text-slate-900 dark:text-white">
                                <div v-if="previewViewMode === 'preview'">{{ item.item_request }}</div>
                                <div v-else class="space-y-1">
                                  <textarea v-model="item.item_request" rows="1" @input="autoResizeTextarea" class="doc-inline-area w-full text-xs font-semibold text-slate-800 dark:text-slate-100"></textarea>
                                  <button
                                    v-if="(previewEditState.items || []).length > 1"
                                    type="button"
                                    @click="previewEditState.items.splice(idx, 1)"
                                    class="opacity-0 group-hover/row:opacity-100 text-[10px] font-medium text-slate-400 hover:text-rose-600 transition-opacity"
                                  >
                                    Hapus baris
                                  </button>
                                </div>
                              </td>
                              <td class="border-r border-slate-900 p-2.5 text-center font-semibold">
                                <div v-if="previewViewMode === 'preview'">{{ item.qty }}</div>
                                <input v-else v-model="item.qty" class="doc-inline-field w-12 text-center text-xs font-semibold text-slate-800 dark:text-slate-100" />
                              </td>
                              <td class="p-2.5 space-y-2.5 leading-relaxed">
                                <!-- Pendekatan -->
                                <div>
                                  <strong class="text-slate-900 dark:text-white">Pendekatan:</strong>
                                  <span v-if="previewViewMode === 'preview'"> {{ item.approach }}</span>
                                  <textarea v-else v-model="item.approach" rows="2" @input="autoResizeTextarea" class="doc-inline-area w-full mt-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                                </div>

                                <!-- Storyline video utama -->
                                <div class="space-y-1">
                                  <p class="font-semibold text-slate-900 dark:text-white">
                                    {{ item.storyline_title || 'Storyline video utama (Reels mirror TikTok, 30–60 detik):' }}
                                  </p>
                                  <ol class="list-decimal list-inside space-y-1 text-slate-800 pl-1 text-justify dark:text-slate-100">
                                    <li v-for="(step, sIdx) in (item.storyline || [])" :key="sIdx" class="group/item">
                                      <span v-if="previewViewMode === 'preview'">{{ step }}</span>
                                      <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.4rem)] align-top">
                                        <textarea v-model="item.storyline[sIdx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                                        <button type="button" @click="item.storyline.splice(sIdx, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus poin">&times;</button>
                                      </div>
                                    </li>
                                  </ol>
                                  <button v-if="previewViewMode === 'edit'" type="button" @click="if (!item.storyline) item.storyline = []; item.storyline.push('Langkah alur konten baru')" class="doc-add-btn">
                                    + Tambah Langkah Storyline
                                  </button>
                                </div>

                                <!-- Talking Points Wajib -->
                                <div class="space-y-1 pt-1">
                                  <p class="font-semibold text-slate-900 dark:text-white">
                                    {{ item.talking_points_title || 'Talking Points Wajib' }}
                                  </p>
                                  <ol class="list-decimal list-inside space-y-1 text-slate-800 pl-1 text-justify dark:text-slate-100">
                                    <li v-for="(tp, tpIdx) in (item.talking_points || [])" :key="tpIdx" class="group/item">
                                      <span v-if="previewViewMode === 'preview'">{{ tp }}</span>
                                      <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.4rem)] align-top">
                                        <textarea v-model="item.talking_points[tpIdx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                                        <button type="button" @click="item.talking_points.splice(tpIdx, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus poin">&times;</button>
                                      </div>
                                    </li>
                                  </ol>
                                  <button v-if="previewViewMode === 'edit'" type="button" @click="if (!item.talking_points) item.talking_points = []; item.talking_points.push('Poin edukasi baru')" class="doc-add-btn">
                                    + Tambah Talking Point
                                  </button>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        <button
                          v-if="previewViewMode === 'edit'"
                          type="button"
                          @click="if (!previewEditState.items) previewEditState.items = []; previewEditState.items.push({ item_request: 'Format Baru', qty: '1x', approach: 'Deskripsi pendekatan', storyline: ['Hook konten', 'Review produk'], talking_points: ['Keunggulan Kencana'] })"
                          class="doc-add-btn"
                        >
                          + Tambah Baris Deliverable SOW
                        </button>
                      </div>

                      <!-- Catatan Khusus Section (Poin 1 - 3) -->
                      <div id="doc-sec-sow-notes" class="space-y-1.5 pt-2">
                        <h3 class="font-semibold text-xs text-slate-900 dark:text-white">Catatan Khusus</h3>
                        <ol class="list-decimal list-inside space-y-1 text-slate-800 pl-1 text-justify text-xs dark:text-slate-100">
                          <li v-for="(cat, cIdx) in (previewEditState.catatan_khusus || []).slice(0, 3)" :key="cIdx" class="group/item">
                            <span v-if="previewViewMode === 'preview'">{{ cat }}</span>
                            <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.4rem)] align-top">
                              <textarea v-model="previewEditState.catatan_khusus[cIdx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                              <button type="button" @click="previewEditState.catatan_khusus.splice(cIdx, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus catatan">&times;</button>
                            </div>
                          </li>
                        </ol>
                      </div>
                    </div>

                    <!-- SOW Sheet 1 Official Footer -->
                    <div v-if="docLayout.showFooter" class="contract-page-footer mt-auto select-none">
                      <img :src="docLayout.footerImage" alt="Footer Resmi PT Kencana Maju Bersama" class="w-full h-auto object-contain" />
                    </div>
                  </div>

                  <!-- SOW SHEET 2 -->
                  <div class="contract-page-sheet last-sheet bg-white text-slate-900 w-full min-h-[1123px] shadow-[0_1px_3px_rgba(60,64,67,0.14),0_6px_16px_rgba(60,64,67,0.06)] border border-slate-200/80 font-sans relative flex flex-col justify-between print:shadow-none print:border-none print:m-0 print:p-0 dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
                    <div class="print:hidden absolute top-3 right-4 text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-full select-none dark:bg-slate-800/60 dark:border-slate-700/80">
                      Halaman 2 / 2
                    </div>

                    <!-- Top Section: Kop Surat Resmi Kencana -->
                    <div>
                      <div v-if="docLayout.showHeader" class="contract-page-header select-none">
                        <img :src="docLayout.headerImage" alt="Kop Surat Resmi Kencana" class="w-full h-auto object-contain" />
                      </div>
                    </div>

                    <!-- Middle Section: Catatan Khusus Poin 4 Lanjutan & Signatures Block -->
                    <div class="space-y-4 my-2 flex-1">
                      <div class="space-y-3 pt-2">
                        <h3 class="font-semibold text-xs text-slate-900 dark:text-white">Catatan Khusus (Lanjutan)</h3>
                        <ol start="4" class="list-decimal list-inside space-y-2 text-slate-800 pl-1 text-justify text-xs dark:text-slate-100">
                          <li v-for="(cat, cIdx) in (previewEditState.catatan_khusus || []).slice(3)" :key="cIdx" class="group/item">
                            <span v-if="previewViewMode === 'preview'">{{ cat }}</span>
                            <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.4rem)] align-top">
                              <textarea v-model="previewEditState.catatan_khusus[cIdx + 3]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                              <button type="button" @click="previewEditState.catatan_khusus.splice(cIdx + 3, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus catatan">&times;</button>
                            </div>
                          </li>
                        </ol>
                        <button
                          v-if="previewViewMode === 'edit'"
                          type="button"
                          @click="previewEditState.catatan_khusus.push('Catatan tambahan')"
                          class="doc-add-btn"
                        >
                          + Tambah Poin Catatan Khusus
                        </button>
                      </div>

                      <!-- SOW Signatures Block -->
                      <div id="doc-sec-sow-sign" class="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
                        <div>
                          <p class="font-semibold uppercase tracking-wider mb-20">PIHAK PERTAMA<br /><span class="font-normal text-slate-500 text-[10px] dark:text-slate-400">PT. Kencana Maju Bersama</span></p>
                          <p class="font-semibold underline">( {{ previewEditState.pic_name || 'Citra Lestari' }} )</p>
                          <p class="text-[11px] text-slate-500 dark:text-slate-400">Social Media &amp; KOL Specialist</p>
                        </div>
                        <div>
                          <p class="font-semibold uppercase tracking-wider mb-20">PIHAK KEDUA<br /><span class="font-normal text-slate-500 text-[10px] dark:text-slate-400">KOL / Creator / Influencer</span></p>
                          <p class="font-semibold underline">( {{ previewEditState.pihak_kedua?.nama || previewContract?.kol?.name || 'KOL' }} )</p>
                          <p class="text-[11px] text-slate-500 dark:text-slate-400">@{{ previewEditState.pihak_kedua?.username || previewContract?.kol?.username || 'kol' }}</p>
                        </div>
                      </div>
                    </div>

                    <!-- SOW Sheet 2 Official Footer -->
                    <div v-if="docLayout.showFooter" class="contract-page-footer mt-auto select-none">
                      <img :src="docLayout.footerImage" alt="Footer Resmi PT Kencana Maju Bersama" class="w-full h-auto object-contain" />
                    </div>
                  </div>
                </div>

                <!-- ============================================== -->
                <!-- TEMPLATE 2: MOU (PERJANJIAN KERJASAMA - 4 PAGES) -->
                <!-- ============================================== -->
                <div v-else class="space-y-7 w-full max-w-[794px] print:space-y-0 print:max-w-none print:w-full">
                  <!-- MOU SHEET 1 -->
                  <div class="contract-page-sheet bg-white text-slate-900 w-full min-h-[1123px] shadow-[0_1px_3px_rgba(60,64,67,0.14),0_6px_16px_rgba(60,64,67,0.06)] border border-slate-200/80 font-sans relative flex flex-col justify-between print:shadow-none print:border-none print:m-0 print:p-0 print:break-after-page dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
                    <div class="print:hidden absolute top-3 right-4 text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-full select-none dark:bg-slate-800/60 dark:border-slate-700/80">
                      Halaman 1 / 4
                    </div>

                    <!-- Top Section: Kop Surat Resmi Kencana -->
                    <div id="doc-sec-mou-header">
                      <div v-if="docLayout.showHeader" class="contract-page-header select-none">
                        <img :src="docLayout.headerImage" alt="Kop Surat Resmi Kencana" class="w-full h-auto object-contain" />
                      </div>

                      <!-- Title -->
                      <div class="text-center space-y-1 pb-2">
                        <h1 class="text-sm sm:text-base font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
                          PERJANJIAN KERJASAMA ENDORSEMENT
                        </h1>
                        <h2 class="text-xs sm:text-sm font-semibold uppercase text-slate-800 dark:text-slate-100">
                          ANTARA PT. KENCANA MAJU BERSAMA DAN {{ (previewEditState.pihak_kedua?.nama || 'KOL').toUpperCase() }}
                        </h2>
                        <p class="text-[11px] font-mono text-slate-500 pt-1 dark:text-slate-400">
                          Nomor: {{ previewEditState.doc_number || previewContract?.doc_number || 'DRAFT' }}
                        </p>
                      </div>
                    </div>

                    <!-- Middle Section: Preamble, Identitas & Pasal 1 -->
                    <div class="space-y-3.5 my-2 flex-1">
                      <!-- Preamble -->
                      <p class="text-justify text-xs leading-relaxed">
                        Pada hari
                        <strong v-if="previewViewMode === 'preview'">{{ previewEditState.hari_perjanjian || 'Kamis' }}</strong>
                        <input v-else v-model="previewEditState.hari_perjanjian" class="doc-inline-field font-semibold w-24 text-xs text-center text-slate-800 dark:text-slate-100" />
                        tanggal
                        <strong v-if="previewViewMode === 'preview'">{{ previewEditState.tanggal_teks || '1 Oktober 2026' }}</strong>
                        <input v-else v-model="previewEditState.tanggal_teks" class="doc-inline-field font-semibold w-36 text-xs text-center text-slate-800 dark:text-slate-100" />
                        , disepakati dan ditandatangani Perjanjian Kerjasama antara PT. Kencana Maju Bersama dan {{ previewEditState.pihak_kedua?.nama || 'KOL' }}. Kami yang bertandatangan di bawah ini:
                      </p>

                      <!-- Identitas Para Pihak -->
                      <div id="doc-sec-mou-parties" class="space-y-3 text-xs pl-3 border-l-2 border-slate-200 dark:border-slate-700/80">
                        <!-- Pihak 1 -->
                        <div class="space-y-1">
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Nama</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10">: {{ previewEditState.pihak_pertama?.nama || 'Lely Damayanti Setiawan' }}</span>
                            <input v-else v-model="previewEditState.pihak_pertama.nama" class="col-span-9 sm:col-span-10 doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Instansi</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10">: {{ previewEditState.pihak_pertama?.instansi || 'PT. Kencana Maju Bersama' }}</span>
                            <input v-else v-model="previewEditState.pihak_pertama.instansi" class="col-span-9 sm:col-span-10 doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Jabatan</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10">: {{ previewEditState.pihak_pertama?.jabatan || 'Direktur Utama' }}</span>
                            <input v-else v-model="previewEditState.pihak_pertama.jabatan" class="col-span-9 sm:col-span-10 doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Alamat</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10">: {{ previewEditState.pihak_pertama?.alamat || 'Jl. Bubutan No. 127-135' }}</span>
                            <input v-else v-model="previewEditState.pihak_pertama.alamat" class="col-span-9 sm:col-span-10 doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <p class="pt-1 text-[11px] text-slate-600 dark:text-slate-300">
                            Pada hal ini bertindak untuk dan atas nama PT. Kencana Maju Bersama, selanjutnya disebut sebagai <strong>PIHAK PERTAMA</strong>.
                          </p>
                        </div>

                        <!-- Pihak 2 -->
                        <div class="space-y-1 pt-1">
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Nama</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10 font-semibold">: {{ previewEditState.pihak_kedua?.nama || 'Agus Wahyuono' }}</span>
                            <input v-else v-model="previewEditState.pihak_kedua.nama" class="col-span-9 sm:col-span-10 font-semibold doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Instansi</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10">: {{ previewEditState.pihak_kedua?.instansi || '-' }}</span>
                            <input v-else v-model="previewEditState.pihak_kedua.instansi" class="col-span-9 sm:col-span-10 doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Jabatan</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10">: {{ previewEditState.pihak_kedua?.jabatan || 'Influencer' }}</span>
                            <input v-else v-model="previewEditState.pihak_kedua.jabatan" class="col-span-9 sm:col-span-10 doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">NIK</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10 font-mono">: {{ previewEditState.pihak_kedua?.nik || '-' }}</span>
                            <input v-else v-model="previewEditState.pihak_kedua.nik" class="col-span-9 sm:col-span-10 font-mono doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Alamat</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10">: {{ previewEditState.pihak_kedua?.alamat || '-' }}</span>
                            <input v-else v-model="previewEditState.pihak_kedua.alamat" class="col-span-9 sm:col-span-10 doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <div class="grid grid-cols-12 gap-1 items-center">
                            <span class="col-span-3 sm:col-span-2 font-semibold">Nomor telepon</span>
                            <span v-if="previewViewMode === 'preview'" class="col-span-9 sm:col-span-10">: {{ previewEditState.pihak_kedua?.kontak || '-' }}</span>
                            <input v-else v-model="previewEditState.pihak_kedua.kontak" class="col-span-9 sm:col-span-10 doc-inline-field text-slate-800 dark:text-slate-100" />
                          </div>
                          <p class="pt-1 text-[11px] text-slate-600 dark:text-slate-300">
                            Pada hal ini bertindak untuk dan atas {{ previewEditState.pihak_kedua?.nama || 'KOL' }} selanjutnya disebut sebagai <strong>PIHAK KEDUA</strong>.
                          </p>
                        </div>
                      </div>

                      <p class="text-justify text-xs pt-1">
                        Kedua belah pihak secara bersama-sama disebut sebagai <strong>PARA PIHAK</strong>, telah bersepakat untuk kerjasama yang dituangkan dalam pasal-pasal, sebagai berikut:
                      </p>

                      <!-- PASAL 1 -->
                      <div id="doc-sec-mou-pasal1" class="space-y-1.5 pt-1">
                        <h4 class="text-center font-semibold uppercase text-xs">PASAL 1<br />MAKSUD &amp; TUJUAN</h4>
                        <p v-if="previewViewMode === 'preview'" class="text-justify leading-relaxed">{{ previewEditState.pasal_1_maksud }}</p>
                        <textarea v-else v-model="previewEditState.pasal_1_maksud" rows="3" @input="autoResizeTextarea" class="doc-inline-area w-full text-xs text-justify leading-relaxed text-slate-800 dark:text-slate-100"></textarea>
                      </div>
                    </div>

                    <!-- MOU Sheet 1 Official Footer -->
                    <div v-if="docLayout.showFooter" class="contract-page-footer mt-auto select-none">
                      <img :src="docLayout.footerImage" alt="Footer Resmi PT Kencana Maju Bersama" class="w-full h-auto object-contain" />
                    </div>
                  </div>

                  <!-- MOU SHEET 2 -->
                  <div class="contract-page-sheet bg-white text-slate-900 w-full min-h-[1123px] shadow-[0_1px_3px_rgba(60,64,67,0.14),0_6px_16px_rgba(60,64,67,0.06)] border border-slate-200/80 font-sans relative flex flex-col justify-between print:shadow-none print:border-none print:m-0 print:p-0 print:break-after-page dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
                    <div class="print:hidden absolute top-3 right-4 text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-full select-none dark:bg-slate-800/60 dark:border-slate-700/80">
                      Halaman 2 / 4
                    </div>

                    <!-- Top Section: Kop Surat Resmi Kencana -->
                    <div>
                      <div v-if="docLayout.showHeader" class="contract-page-header select-none">
                        <img :src="docLayout.headerImage" alt="Kop Surat Resmi Kencana" class="w-full h-auto object-contain" />
                      </div>
                    </div>

                    <!-- Middle Section: Pasal 2 Ruang Lingkup -->
                    <div id="doc-sec-mou-pasal2" class="space-y-4 my-2 flex-1">
                      <h4 class="text-center font-semibold uppercase text-xs">PASAL 2<br />RUANG LINGKUP KERJASAMA</h4>

                      <!-- 1. HAK DAN KEWAJIBAN PIHAK PERTAMA -->
                      <div class="space-y-2">
                        <p class="font-semibold">1. HAK DAN KEWAJIBAN PIHAK PERTAMA</p>
                        <ol class="list-[lower-alpha] list-inside space-y-1.5 pl-2 text-justify leading-relaxed pt-1">
                          <li v-for="(p1, p1Idx) in (previewEditState.pasal_2_hak_kewajiban_p1 || [])" :key="p1Idx" class="group/item">
                            <span v-if="previewViewMode === 'preview'">{{ p1 }}</span>
                            <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.5rem)] align-top">
                              <textarea v-model="previewEditState.pasal_2_hak_kewajiban_p1[p1Idx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                              <button type="button" @click="previewEditState.pasal_2_hak_kewajiban_p1.splice(p1Idx, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus poin">&times;</button>
                            </div>
                          </li>
                        </ol>
                        <button
                          v-if="previewViewMode === 'edit'"
                          type="button"
                          @click="if (!previewEditState.pasal_2_hak_kewajiban_p1) previewEditState.pasal_2_hak_kewajiban_p1 = []; previewEditState.pasal_2_hak_kewajiban_p1.push('Kewajiban baru Pihak Pertama')"
                          class="doc-add-btn ml-2"
                        >
                          + Tambah Poin Hak &amp; Kewajiban Pihak Pertama
                        </button>
                      </div>

                      <!-- 2. HAK DAN KEWAJIBAN PIHAK KEDUA (BAGIAN 1: Poin a - g) -->
                      <div class="space-y-2 pt-2">
                        <p class="font-semibold">2. HAK DAN KEWAJIBAN PIHAK KEDUA</p>
                        <ol class="list-[lower-alpha] list-inside space-y-1.5 pl-2 text-justify leading-relaxed pt-1">
                          <li v-for="(p2, p2Idx) in (previewEditState.pasal_2_hak_kewajiban_p2 || []).slice(0, 7)" :key="p2Idx" class="group/item">
                            <span v-if="previewViewMode === 'preview'">{{ p2 }}</span>
                            <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.5rem)] align-top">
                              <textarea v-model="previewEditState.pasal_2_hak_kewajiban_p2[p2Idx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                              <button type="button" @click="previewEditState.pasal_2_hak_kewajiban_p2.splice(p2Idx, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus poin">&times;</button>
                            </div>
                          </li>
                        </ol>
                      </div>
                    </div>

                    <!-- MOU Sheet 2 Official Footer -->
                    <div v-if="docLayout.showFooter" class="contract-page-footer mt-auto select-none">
                      <img :src="docLayout.footerImage" alt="Footer Resmi PT Kencana Maju Bersama" class="w-full h-auto object-contain" />
                    </div>
                  </div>

                  <!-- MOU SHEET 3 -->
                  <div class="contract-page-sheet bg-white text-slate-900 w-full min-h-[1123px] shadow-[0_1px_3px_rgba(60,64,67,0.14),0_6px_16px_rgba(60,64,67,0.06)] border border-slate-200/80 font-sans relative flex flex-col justify-between print:shadow-none print:border-none print:m-0 print:p-0 print:break-after-page dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
                    <div class="print:hidden absolute top-3 right-4 text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-full select-none dark:bg-slate-800/60 dark:border-slate-700/80">
                      Halaman 3 / 4
                    </div>

                    <!-- Top Section: Kop Surat Resmi Kencana -->
                    <div>
                      <div v-if="docLayout.showHeader" class="contract-page-header select-none">
                        <img :src="docLayout.headerImage" alt="Kop Surat Resmi Kencana" class="w-full h-auto object-contain" />
                      </div>
                    </div>

                    <!-- Middle Section: Pasal 2 Lanjutan, Deliverables Table, Pasal 3 - 6 -->
                    <div class="space-y-3.5 my-2 flex-1">
                      <!-- 2. HAK DAN KEWAJIBAN PIHAK KEDUA (LANJUTAN: Poin h - l) -->
                      <div class="space-y-1.5">
                        <ol start="8" style="list-style-type: lower-alpha;" class="list-inside space-y-1.5 pl-2 text-justify leading-relaxed">
                          <li v-for="(p2, p2Idx) in (previewEditState.pasal_2_hak_kewajiban_p2 || []).slice(7)" :key="p2Idx" class="group/item">
                            <span v-if="previewViewMode === 'preview'">{{ p2 }}</span>
                            <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.5rem)] align-top">
                              <textarea v-model="previewEditState.pasal_2_hak_kewajiban_p2[p2Idx + 7]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                              <button type="button" @click="previewEditState.pasal_2_hak_kewajiban_p2.splice(p2Idx + 7, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus poin">&times;</button>
                            </div>
                          </li>
                        </ol>
                        <button
                          v-if="previewViewMode === 'edit'"
                          type="button"
                          @click="if (!previewEditState.pasal_2_hak_kewajiban_p2) previewEditState.pasal_2_hak_kewajiban_p2 = []; previewEditState.pasal_2_hak_kewajiban_p2.push('Kewajiban baru Pihak Kedua')"
                          class="doc-add-btn ml-2"
                        >
                          + Tambah Poin Hak &amp; Kewajiban Pihak Kedua
                        </button>

                        <p id="doc-sec-mou-deliverables" class="pt-1 font-semibold">Detail jumlah upload dan kanal media yang diupload disertakan pada tabel di bawah ini:</p>
                        <table class="w-full border-collapse border border-slate-900 text-xs my-1.5">
                          <thead class="bg-slate-50 border-b border-slate-900 font-semibold dark:bg-slate-800/60">
                            <tr>
                              <th class="border-r border-slate-900 p-2 text-left w-3/5">Item</th>
                              <th class="p-2 text-left w-2/5">Detail</th>
                            </tr>
                          </thead>
                          <tbody class="divide-y divide-slate-900">
                            <tr v-for="(deliv, dIdx) in (previewEditState.pasal_2_deliverables || [])" :key="dIdx" class="align-top group/row">
                              <td class="border-r border-slate-900 p-2 whitespace-pre-line font-medium">
                                <div v-if="previewViewMode === 'preview'">{{ deliv.item }}</div>
                                <textarea v-else v-model="deliv.item" rows="2" @input="autoResizeTextarea" class="doc-inline-area w-full text-xs text-slate-800 dark:text-slate-100"></textarea>
                              </td>
                              <td class="p-2">
                                <div v-if="previewViewMode === 'preview'">{{ deliv.detail }}</div>
                                <div v-else class="flex items-start gap-1">
                                  <textarea v-model="deliv.detail" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                                  <button type="button" @click="previewEditState.pasal_2_deliverables.splice(dIdx, 1)" class="opacity-40 group-hover/row:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus baris">&times;</button>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                        <button
                          v-if="previewViewMode === 'edit'"
                          type="button"
                          @click="if (!previewEditState.pasal_2_deliverables) previewEditState.pasal_2_deliverables = []; previewEditState.pasal_2_deliverables.push({ item: 'Konten Baru\nPlatform: Instagram', detail: 'Brief detail di SOW' })"
                          class="doc-add-btn"
                        >
                          + Tambah Baris Deliverable MOU
                        </button>

                        <!-- Lainnya -->
                        <div class="space-y-1 pt-1">
                          <p class="font-semibold">Lainnya:</p>
                          <ul class="list-disc list-inside space-y-0.5 pl-2 text-slate-800 dark:text-slate-100">
                            <li v-for="(ln, lnIdx) in (previewEditState.pasal_2_lainnya || [])" :key="lnIdx" class="group/item">
                              <span v-if="previewViewMode === 'preview'">{{ ln }}</span>
                              <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.5rem)] align-top">
                                <textarea v-model="previewEditState.pasal_2_lainnya[lnIdx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                                <button type="button" @click="previewEditState.pasal_2_lainnya.splice(lnIdx, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus poin">&times;</button>
                              </div>
                            </li>
                          </ul>
                          <button
                            v-if="previewViewMode === 'edit'"
                            type="button"
                            @click="if (!previewEditState.pasal_2_lainnya) previewEditState.pasal_2_lainnya = []; previewEditState.pasal_2_lainnya.push('Ketentuan teknis lainnya.')"
                            class="doc-add-btn ml-2"
                          >
                            + Tambah Poin Catatan Lainnya
                          </button>
                        </div>
                      </div>

                      <!-- PASAL 3 -->
                      <div id="doc-sec-mou-pasal3" class="space-y-1 pt-1">
                        <h4 class="text-center font-semibold uppercase text-xs">PASAL 3<br />PELAKSANAAN</h4>
                        <div class="space-y-1 text-justify leading-relaxed">
                          <div class="flex items-start gap-1.5">
                            <span>a.</span>
                            <span v-if="previewViewMode === 'preview'">{{ previewEditState.pasal_3_proses }}</span>
                            <textarea v-else v-model="previewEditState.pasal_3_proses" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                          </div>
                          <div class="flex items-start gap-1.5">
                            <span class="shrink-0">b. Lokasi pembuatan di</span>
                            <span v-if="previewViewMode === 'preview'">{{ previewEditState.pasal_3_lokasi }}</span>
                            <input v-else v-model="previewEditState.pasal_3_lokasi" class="doc-inline-field flex-1 text-xs text-slate-800 dark:text-slate-100" />
                          </div>
                        </div>
                      </div>

                      <!-- PASAL 4 -->
                      <div id="doc-sec-mou-pasal4" class="space-y-1 pt-1">
                        <h4 class="text-center font-semibold uppercase text-xs">PASAL 4<br />JANGKA WAKTU</h4>
                        <div class="space-y-1 text-justify leading-relaxed">
                          <div class="flex items-start gap-1.5">
                            <span>1.</span>
                            <span v-if="previewViewMode === 'preview'">{{ previewEditState.pasal_4_durasi }}</span>
                            <textarea v-else v-model="previewEditState.pasal_4_durasi" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs font-semibold text-slate-800 dark:text-slate-100"></textarea>
                          </div>
                          <div class="flex items-start gap-1.5">
                            <span>2.</span>
                            <span v-if="previewViewMode === 'preview'">{{ previewEditState.pasal_4_perpanjangan }}</span>
                            <textarea v-else v-model="previewEditState.pasal_4_perpanjangan" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                          </div>
                          <div class="flex items-start gap-1.5">
                            <span>3.</span>
                            <span v-if="previewViewMode === 'preview'">{{ previewEditState.pasal_4_pengakhiran }}</span>
                            <textarea v-else v-model="previewEditState.pasal_4_pengakhiran" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                          </div>
                        </div>
                      </div>

                      <!-- PASAL 5 & 6 -->
                      <div id="doc-sec-mou-pasal56" class="grid grid-cols-2 gap-4 pt-1">
                        <div class="space-y-1">
                          <h4 class="text-center font-semibold uppercase text-xs">PASAL 5<br />PENYELESAIAN PERSELISIHAN</h4>
                          <ol class="list-decimal list-inside space-y-0.5 pl-1 text-justify leading-relaxed">
                            <li v-for="(ps, psIdx) in (previewEditState.pasal_5 || [])" :key="psIdx">
                              <span v-if="previewViewMode === 'preview'">{{ ps }}</span>
                              <textarea v-else v-model="previewEditState.pasal_5[psIdx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area w-[calc(100%-1.2rem)] align-top text-xs text-slate-800 dark:text-slate-100"></textarea>
                            </li>
                          </ol>
                        </div>
                        <div class="space-y-1">
                          <h4 class="text-center font-semibold uppercase text-xs">PASAL 6<br />ADDENDUM</h4>
                          <ol class="list-decimal list-inside space-y-0.5 pl-1 text-justify leading-relaxed">
                            <li v-for="(ad, adIdx) in (previewEditState.pasal_6 || [])" :key="adIdx">
                              <span v-if="previewViewMode === 'preview'">{{ ad }}</span>
                              <textarea v-else v-model="previewEditState.pasal_6[adIdx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area w-[calc(100%-1.2rem)] align-top text-xs text-slate-800 dark:text-slate-100"></textarea>
                            </li>
                          </ol>
                        </div>
                      </div>
                    </div>

                    <!-- MOU Sheet 3 Official Footer -->
                    <div v-if="docLayout.showFooter" class="contract-page-footer mt-auto select-none">
                      <img :src="docLayout.footerImage" alt="Footer Resmi PT Kencana Maju Bersama" class="w-full h-auto object-contain" />
                    </div>
                  </div>

                  <!-- MOU SHEET 4 -->
                  <div class="contract-page-sheet last-sheet bg-white text-slate-900 w-full min-h-[1123px] shadow-[0_1px_3px_rgba(60,64,67,0.14),0_6px_16px_rgba(60,64,67,0.06)] border border-slate-200/80 font-sans relative flex flex-col justify-between print:shadow-none print:border-none print:m-0 print:p-0 dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
                    <div class="print:hidden absolute top-3 right-4 text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-full select-none dark:bg-slate-800/60 dark:border-slate-700/80">
                      Halaman 4 / 4
                    </div>

                    <!-- Top Section: Kop Surat Resmi Kencana -->
                    <div>
                      <div v-if="docLayout.showHeader" class="contract-page-header select-none">
                        <img :src="docLayout.headerImage" alt="Kop Surat Resmi Kencana" class="w-full h-auto object-contain" />
                      </div>
                    </div>

                    <!-- Middle Section: Pasal 7 Pembayaran & Termin, Pasal 8 Force Majeure, Signatures Block -->
                    <div class="space-y-5 my-2 flex-1">
                      <!-- PASAL 7 -->
                      <div id="doc-sec-mou-pasal7" class="space-y-2">
                        <h4 class="text-center font-semibold uppercase text-xs">PASAL 7<br />METODE PEMBAYARAN</h4>
                        <p v-if="previewViewMode === 'preview'" class="text-justify leading-relaxed">
                          1. {{ previewEditState.pasal_7_deskripsi }}
                        </p>
                        <textarea
                          v-else
                          v-model="previewEditState.pasal_7_deskripsi"
                          rows="2"
                          @input="autoResizeTextarea"
                          class="doc-inline-area w-full text-xs text-justify text-slate-800 dark:text-slate-100"
                        ></textarea>

                        <p class="font-semibold pt-1">2. Rincian pembayaran untuk setiap termin adalah sebagai berikut:</p>
                        <table class="w-full border-collapse border border-slate-900 text-xs my-2">
                          <thead class="bg-slate-50 border-b border-slate-900 font-semibold dark:bg-slate-800/60">
                            <tr>
                              <th class="border-r border-slate-900 p-2 text-center w-1/4">Termin</th>
                              <th class="border-r border-slate-900 p-2 text-right w-1/4">DPP</th>
                              <th class="border-r border-slate-900 p-2 text-right w-1/4">PPh 2,5%</th>
                              <th class="p-2 text-right w-1/4">Total Bayar</th>
                            </tr>
                          </thead>
                          <tbody class="divide-y divide-slate-900">
                            <tr v-for="(term, tIdx) in (previewEditState.pasal_7_termin || [])" :key="tIdx">
                              <td class="border-r border-slate-900 p-2 text-center font-semibold">
                                <span v-if="previewViewMode === 'preview'">{{ term.termin }}</span>
                                <input v-else v-model="term.termin" class="doc-inline-field w-full text-center text-xs font-semibold text-slate-800 dark:text-slate-100" />
                              </td>
                              <td class="border-r border-slate-900 p-2 text-right">
                                <span v-if="previewViewMode === 'preview'">{{ formatCurrency(term.dpp) }}</span>
                                <input
                                  v-else
                                  v-model.number="term.dpp"
                                  @input="term.pph = Math.round(term.dpp * 0.025); term.total = term.dpp - term.pph"
                                  type="number"
                                  class="doc-inline-field w-full text-right text-xs text-slate-800 dark:text-slate-100"
                                />
                              </td>
                              <td class="border-r border-slate-900 p-2 text-right">
                                <span>{{ formatCurrency(term.pph) }}</span>
                              </td>
                              <td class="p-2 text-right font-semibold">
                                <span>{{ formatCurrency(term.total) }}</span>
                              </td>
                            </tr>
                            <tr class="bg-slate-100 font-semibold border-t border-slate-900 dark:bg-slate-800">
                              <td class="border-r border-slate-900 p-2 text-center">Total</td>
                              <td class="border-r border-slate-900 p-2 text-right">{{ formatCurrency((previewEditState.pasal_7_termin || []).reduce((acc: number, cur: any) => acc + (cur.dpp || 0), 0)) }}</td>
                              <td class="border-r border-slate-900 p-2 text-right">{{ formatCurrency((previewEditState.pasal_7_termin || []).reduce((acc: number, cur: any) => acc + (cur.pph || 0), 0)) }}</td>
                              <td class="p-2 text-right text-emerald-800 font-semibold dark:text-emerald-300">{{ formatCurrency((previewEditState.pasal_7_termin || []).reduce((acc: number, cur: any) => acc + (cur.total || 0), 0)) }}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <!-- PASAL 8 -->
                      <div id="doc-sec-mou-pasal8" class="space-y-1.5 pt-2">
                        <h4 class="text-center font-semibold uppercase text-xs">PASAL 8<br />FORCE MAJEURE</h4>
                        <ol class="list-decimal list-inside space-y-1.5 pl-2 text-justify leading-relaxed">
                          <li v-for="(fm, fmIdx) in (previewEditState.pasal_8 || [])" :key="fmIdx" class="group/item">
                            <span v-if="previewViewMode === 'preview'">{{ fm }}</span>
                            <div v-else class="inline-flex items-start gap-1 w-[calc(100%-1.5rem)] align-top">
                              <textarea v-model="previewEditState.pasal_8[fmIdx]" rows="1" @input="autoResizeTextarea" class="doc-inline-area flex-1 text-xs text-slate-800 dark:text-slate-100"></textarea>
                              <button type="button" @click="previewEditState.pasal_8.splice(fmIdx, 1)" class="opacity-40 group-hover/item:opacity-100 text-slate-400 hover:text-rose-600 font-semibold px-1 transition-opacity" title="Hapus poin">&times;</button>
                            </div>
                          </li>
                        </ol>
                        <div class="pl-6 space-y-0.5 text-xs text-justify pt-1">
                          <p>a. PIHAK PERTAMA kepada PIHAK KEDUA</p>
                          <p>b. PIHAK KEDUA kepada PIHAK PERTAMA</p>
                        </div>
                      </div>

                      <!-- Signatures Block -->
                      <div class="pt-8 grid grid-cols-2 gap-8 text-center text-xs">
                        <div>
                          <p class="font-semibold uppercase tracking-wider mb-20">PIHAK PERTAMA</p>
                          <p class="font-semibold underline">( {{ previewEditState.pihak_pertama?.nama || 'Lely Damayanti Setiawan' }} )</p>
                          <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ previewEditState.pihak_pertama?.jabatan || 'Direktur Utama' }}</p>
                        </div>

                        <div>
                          <p class="font-semibold uppercase tracking-wider mb-4">PIHAK KEDUA</p>
                          <div class="mx-auto w-24 h-12 border border-dashed border-slate-400 rounded flex items-center justify-center text-[9px] text-slate-400 font-mono mb-4">
                            [ Materai 10.000 ]
                          </div>
                          <p class="font-semibold underline">( {{ previewEditState.pihak_kedua?.nama || 'Agus Wahyuono' }} )</p>
                          <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ previewEditState.pihak_kedua?.jabatan || 'Influencer' }}</p>
                        </div>
                      </div>
                    </div>

                    <!-- MOU Sheet 4 Official Footer -->
                    <div v-if="docLayout.showFooter" class="contract-page-footer mt-auto select-none">
                      <img :src="docLayout.footerImage" alt="Footer Resmi PT Kencana Maju Bersama" class="w-full h-auto object-contain" />
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <!-- Right Page & Template Setup Drawer (Google Docs Page Setup) -->
            <aside
              v-if="showLayoutPanel"
              class="print:hidden w-72 sm:w-80 shrink-0 border-l border-slate-200/80 bg-white flex flex-col overflow-y-auto text-xs text-slate-700 dark:bg-slate-900 dark:border-slate-700/80 dark:text-slate-300"
            >
              <div class="px-4 py-3 border-b border-slate-200/80 flex items-center justify-between sticky top-0 bg-white z-10 dark:bg-slate-900 dark:border-slate-700/80">
                <div class="flex items-center gap-2">
                  <SlidersHorizontal class="w-4 h-4 text-[#1A73E8]" />
                  <h3 class="text-[13px] font-medium text-slate-900 dark:text-white">Tata Letak &amp; Template Kop</h3>
                </div>
                <button
                  type="button"
                  @click="showLayoutPanel = false"
                  class="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer dark:hover:bg-slate-800 dark:hover:text-white"
                  title="Tutup panel pengaturan"
                >
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>

              <div class="p-4 space-y-5 flex-1">
                <!-- Section 1: Spacing & Kop Distance -->
                <div class="space-y-3">
                  <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Jarak &amp; Proporsi Halaman
                  </p>

                  <div>
                    <div class="flex items-center justify-between mb-1">
                      <label class="font-medium text-slate-700 dark:text-slate-300">Jarak Kop Surat ke Judul/Isi</label>
                      <span class="font-mono text-[11px] text-[#1A73E8] bg-blue-50 px-1.5 py-0.5 rounded dark:bg-blue-950/40">{{ docLayout.headerGap }}px</span>
                    </div>
                    <input
                      v-model.number="docLayout.headerGap"
                      type="range"
                      min="0"
                      max="72"
                      step="2"
                      class="w-full accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1">
                      <label class="font-medium text-slate-700 dark:text-slate-300">Jarak Isi ke Footer</label>
                      <span class="font-mono text-[11px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded dark:bg-slate-800 dark:text-slate-300">{{ docLayout.footerGap }}px</span>
                    </div>
                    <input
                      v-model.number="docLayout.footerGap"
                      type="range"
                      min="0"
                      max="60"
                      step="2"
                      class="w-full accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div class="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="text-[11px] text-slate-600 dark:text-slate-300">Margin Kiri/Kanan</label>
                        <span class="font-mono text-[10px] text-slate-500 dark:text-slate-400">{{ docLayout.paddingX }}px</span>
                      </div>
                      <input
                        v-model.number="docLayout.paddingX"
                        type="range"
                        min="24"
                        max="72"
                        step="2"
                        class="w-full accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="text-[11px] text-slate-600 dark:text-slate-300">Margin Atas/Bawah</label>
                        <span class="font-mono text-[10px] text-slate-500 dark:text-slate-400">{{ docLayout.paddingY }}px</span>
                      </div>
                      <input
                        v-model.number="docLayout.paddingY"
                        type="range"
                        min="20"
                        max="64"
                        step="2"
                        class="w-full accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="text-[11px] text-slate-600 dark:text-slate-300">Ukuran Teks</label>
                        <span class="font-mono text-[10px] text-slate-500 dark:text-slate-400">{{ docLayout.fontSize }}px</span>
                      </div>
                      <input
                        v-model.number="docLayout.fontSize"
                        type="range"
                        min="10"
                        max="14"
                        step="0.5"
                        class="w-full accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="text-[11px] text-slate-600 dark:text-slate-300">Spasi Baris</label>
                        <span class="font-mono text-[10px] text-slate-500 dark:text-slate-400">{{ docLayout.lineHeight }}</span>
                      </div>
                      <input
                        v-model.number="docLayout.lineHeight"
                        type="range"
                        min="1.3"
                        max="1.8"
                        step="0.05"
                        class="w-full accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>

                <div class="border-t border-slate-200/80 pt-4 space-y-3 dark:border-slate-700/80">
                  <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Template Kop Surat (Header)
                  </p>

                  <label class="flex items-center justify-between cursor-pointer select-none">
                    <span class="font-medium text-slate-700 dark:text-slate-300">Tampilkan Kop Surat</span>
                    <input
                      v-model="docLayout.showHeader"
                      type="checkbox"
                      class="w-4 h-4 rounded accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                    />
                  </label>

                  <div v-if="docLayout.showHeader" class="space-y-2.5">
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="text-[11px] text-slate-600 dark:text-slate-300">Tinggi Maks. Kop</label>
                        <span class="font-mono text-[10px] text-slate-500 dark:text-slate-400">{{ docLayout.headerHeight }}px</span>
                      </div>
                      <input
                        v-model.number="docLayout.headerHeight"
                        type="range"
                        min="36"
                        max="120"
                        step="2"
                        class="w-full accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                      />
                    </div>

                    <div class="grid grid-cols-1 gap-1.5">
                      <button
                        type="button"
                        @click="docLayout.headerImage = `${baseUrl}assets/img/kencana-letterhead-header.png`"
                        :class="docLayout.headerImage.includes('kencana-letterhead-header.png') ? 'border-[#1A73E8] bg-blue-50/50 text-[#1A73E8]' : 'border-slate-200 hover:bg-slate-50 text-slate-700'"
                        class="text-left px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        Kop Lengkap Resmi KMB (Default)
                      </button>
                      <button
                        type="button"
                        @click="docLayout.headerImage = `${baseUrl}assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp`"
                        :class="docLayout.headerImage.includes('Logo-Kencana-Ahlinya-Baja-Ringan.webp') ? 'border-[#1A73E8] bg-blue-50/50 text-[#1A73E8]' : 'border-slate-200 hover:bg-slate-50 text-slate-700'"
                        class="text-left px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        Logo Kencana Saja (Ringkas)
                      </button>
                      <label class="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-slate-300 hover:border-[#1A73E8] hover:bg-blue-50/30 text-[11px] font-medium text-slate-600 cursor-pointer transition-colors dark:hover:bg-blue-950/60 dark:border-slate-700/80 dark:text-slate-300">
                        <ImageIcon class="w-3.5 h-3.5" />
                        <span>Upload Kop Surat Baru...</span>
                        <input type="file" accept="image/*" class="hidden text-slate-800 dark:text-slate-100" @change="onCustomLetterheadUpload($event, 'header')" />
                      </label>
                    </div>
                  </div>
                </div>

                <div class="border-t border-slate-200/80 pt-4 space-y-3 dark:border-slate-700/80">
                  <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Template Footer Dokumen
                  </p>

                  <label class="flex items-center justify-between cursor-pointer select-none">
                    <span class="font-medium text-slate-700 dark:text-slate-300">Tampilkan Footer Resmi</span>
                    <input
                      v-model="docLayout.showFooter"
                      type="checkbox"
                      class="w-4 h-4 rounded accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                    />
                  </label>

                  <div v-if="docLayout.showFooter" class="space-y-2.5">
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="text-[11px] text-slate-600 dark:text-slate-300">Tinggi Maks. Footer</label>
                        <span class="font-mono text-[10px] text-slate-500 dark:text-slate-400">{{ docLayout.footerHeight }}px</span>
                      </div>
                      <input
                        v-model.number="docLayout.footerHeight"
                        type="range"
                        min="36"
                        max="120"
                        step="2"
                        class="w-full accent-[#1A73E8] cursor-pointer text-slate-800 dark:text-slate-100"
                      />
                    </div>

                    <div class="grid grid-cols-1 gap-1.5">
                      <button
                        type="button"
                        @click="docLayout.footerImage = `${baseUrl}assets/img/kencana-letterhead-footer.png`"
                        :class="docLayout.footerImage.includes('kencana-letterhead-footer.png') ? 'border-[#1A73E8] bg-blue-50/50 text-[#1A73E8]' : 'border-slate-200 hover:bg-slate-50 text-slate-700'"
                        class="text-left px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        Footer Resmi KMB (Default)
                      </button>
                      <label class="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-slate-300 hover:border-[#1A73E8] hover:bg-blue-50/30 text-[11px] font-medium text-slate-600 cursor-pointer transition-colors dark:hover:bg-blue-950/60 dark:border-slate-700/80 dark:text-slate-300">
                        <ImageIcon class="w-3.5 h-3.5" />
                        <span>Upload Footer Baru...</span>
                        <input type="file" accept="image/*" class="hidden text-slate-800 dark:text-slate-100" @change="onCustomLetterheadUpload($event, 'footer')" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Drawer Footer Actions -->
              <div class="p-4 border-t border-slate-200/80 bg-slate-50/70 space-y-2 sticky bottom-0 dark:bg-slate-800/60 dark:border-slate-700/80">
                <button
                  type="button"
                  @click="saveDocLayoutAsDefault"
                  class="w-full py-2 px-3 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-medium text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 v-if="layoutDefaultSavedFeedback" class="w-3.5 h-3.5" />
                  <span>{{ layoutDefaultSavedFeedback ? 'Default Tersimpan!' : 'Jadikan Default Semua Dokumen' }}</span>
                </button>
                <button
                  type="button"
                  @click="resetDocLayoutToStandard"
                  class="w-full py-1.5 px-3 rounded-full bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 font-medium text-[11px] transition-colors cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
                >
                  Kembalikan ke Standar
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ======================================================== -->
    <!-- MODAL: UPLOAD SIGNED DOCUMENT FILE -->
    <!-- ======================================================== -->
    <div v-if="showUploadSignedModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <div class="flex items-center justify-between pb-2 border-b">
          <div class="flex items-center space-x-2">
            <Upload class="w-4 h-4 text-emerald-600" />
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Unggah Dokumen Bertanda Tangan</h2>
          </div>
          <button @click="showUploadSignedModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div>
          <span class="font-semibold text-slate-800 dark:text-slate-200 font-mono">{{ uploadSignedTarget?.doc_number }}</span>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Unggah file scan atau PDF dokumen yang telah ditandatangani basah / digital bermaterai.</p>
        </div>

        <div>
          <label class="block font-semibold mb-1">Pilih File PDF / Gambar (Maks 20MB) *</label>
          <input
            type="file"
            accept=".pdf,image/*"
            @change="(e: any) => signedFile = e.target.files[0]"
            class="w-full text-xs"
          />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showUploadSignedModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
          <button
            @click="submitUploadSignedFile"
            :disabled="uploadSignedSubmitting"
            class="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg font-semibold shadow-xs"
          >
            {{ uploadSignedSubmitting ? 'Mengunggah...' : 'Unggah & Verifikasi ACC' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: FORM RENCANA ENDORSEMENT BARU -->
    <!-- ======================================================== -->
    <div v-if="showCreatePlanModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div class="p-5 border-b border-slate-100 flex items-center justify-between dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Form Rencana Endorsement KOL Baru</h2>
          <button @click="showCreatePlanModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Pilih KOL / Selebgram *</label>
              <select v-model="planForm.kol_id" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
                <option v-for="k in kols" :key="k.id" :value="k.id">
                  {{ k.name }} (@{{ k.username }}) — {{ k.platform }}
                </option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Target Akun Kencana *</label>
              <select v-model="planForm.account_id" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
                <option value="">-- Multi-Akun / Umum --</option>
                <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                  {{ acc.account_name }} ({{ acc.account_handle }}) &bull; {{ acc.platform }}
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block font-semibold mb-1">Kategori Produk</label>
              <input v-model="planForm.product_category" type="text" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Bulan</label>
              <input v-model="planForm.month" type="month" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Minggu (Week)</label>
              <select v-model="planForm.week" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
                <option value="Week 1">Week 1</option>
                <option value="Week 2">Week 2</option>
                <option value="Week 3">Week 3</option>
                <option value="Week 4">Week 4</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1">Objective / Target Kampanye *</label>
            <input v-model="planForm.objective" type="text" placeholder="Contoh: Brand awareness produk genteng metal pasir untuk renovasi" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>

          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="font-semibold">Deliverables Konten</label>
              <button type="button" @click="addDeliverable" class="text-purple-600 font-semibold hover:underline">+ Tambah Format</button>
            </div>
            <div class="space-y-2">
              <div v-for="(d, idx) in planForm.deliverables" :key="idx" class="flex items-center space-x-2">
                <select v-model="d.platform" class="bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                  <option value="youtube">YouTube</option>
                </select>
                <input v-model="d.format" type="text" placeholder="Format (Reels, Story)" class="bg-slate-50 p-2 rounded-lg border text-xs flex-1 dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
                <input v-model.number="d.qty" @input="recalcRate" type="number" min="1" class="bg-slate-50 p-2 rounded-lg border text-xs w-16 text-center dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
                <input v-model.number="d.unit_price" @input="recalcRate" type="number" step="500000" class="bg-slate-50 p-2 rounded-lg border text-xs w-32 text-right dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
                <button type="button" @click="removeDeliverable(idx)" class="text-rose-500 p-1"><X class="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label class="block font-semibold mb-1">Status Pajak PPh 2.5%</label>
              <select v-model="planForm.tax_status" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
                <option value="include">Include (Dipotong Fee)</option>
                <option value="exclude">Exclude (Ditanggung PT)</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Total Rate yang Disepakati</label>
              <input v-model.number="planForm.rate" type="number" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs font-semibold dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1">Brief Singkat Konten</label>
            <textarea v-model="planForm.brief" rows="3" placeholder="Pesan utama yang harus disampaikan KOL..." class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100"></textarea>
          </div>
        </div>

        <div class="p-4 bg-slate-50 border-t flex justify-end space-x-2 dark:bg-slate-800/60">
          <button @click="showCreatePlanModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
          <button @click="submitCreatePlan" :disabled="createPlanSubmitting" class="bg-[#C8102E] text-white px-5 py-2 rounded-lg font-semibold">
            {{ createPlanSubmitting ? 'Menyimpan...' : 'Simpan Rencana' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: SCREENING KOL -->
    <!-- ======================================================== -->
    <div v-if="showScreenModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-semibold text-slate-900 flex items-center space-x-2 dark:text-white">
          <Award class="w-4 h-4 text-blue-600" />
          <span>Screening &amp; Scoring Otomatis — {{ screenTarget?.kol?.name }}</span>
        </h2>
        <p class="text-slate-500 text-[11px] dark:text-slate-400">
          Sistem akan menghitung ER aktual, estimasi CPE terhadap benchmark Kencana (Rp 3.200), dan skor kelayakan (0-100).
        </p>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Followers Akun</label>
            <input v-model.number="screenForm.followers" type="number" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Rata-rata Views / Post</label>
            <input v-model.number="screenForm.avg_views" type="number" class="w-full bg-slate-50 p-2 rounded-lg border text-xs font-semibold dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div class="grid grid-cols-4 gap-2">
          <div>
            <label class="block text-[10px] font-semibold mb-1">Avg Likes</label>
            <input v-model.number="screenForm.avg_likes" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Avg Comments</label>
            <input v-model.number="screenForm.avg_comments" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Avg Shares</label>
            <input v-model.number="screenForm.avg_shares" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Avg Saves</label>
            <input v-model.number="screenForm.avg_saves" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1">Keputusan Akhir Analyst</label>
          <select v-model="screenForm.decision" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs font-semibold dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
            <option value="layak">Layak Diendorse (Skor &ge; 70)</option>
            <option value="pertimbangkan">Pertimbangkan (Skor 50 - 69)</option>
            <option value="tidak_layak">Tidak Layak (Skor &lt; 50)</option>
          </select>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showScreenModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
          <button @click="submitScreening" :disabled="screenSubmitting" class="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold">
            {{ screenSubmitting ? 'Memproses...' : 'Jalankan Scoring' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: CATAT PEMBAYARAN -->
    <!-- ======================================================== -->
    <div v-if="showPaymentModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-semibold text-slate-900 flex items-center space-x-2 dark:text-white">
          <CreditCard class="w-4 h-4 text-amber-600" />
          <span>Catat Pembayaran Endorsement</span>
        </h2>

        <div>
          <label class="block font-semibold mb-1">Penerima &amp; Rekening</label>
          <p class="font-semibold text-slate-800 dark:text-slate-100">{{ paymentTarget?.kol?.name }} ({{ paymentTarget?.kol?.payment_account || 'BCA' }})</p>
        </div>

        <div>
          <label class="block font-semibold mb-1">Termin Pembayaran</label>
          <select v-model="paymentForm.payment_term" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
            <option value="DP 50%">DP 50%</option>
            <option value="Pelunasan">Pelunasan</option>
            <option value="Full 100%">Full 100%</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Nominal Bayar</label>
            <input v-model.number="paymentForm.amount" type="number" class="w-full bg-slate-50 p-2 rounded-lg border text-xs font-semibold dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Tanggal Transfer</label>
            <input v-model="paymentForm.paid_at" type="date" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1">Upload Bukti Transfer</label>
          <input type="file" @change="(e: any) => paymentProofFile = e.target.files[0]" class="w-full text-xs" />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showPaymentModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
          <button @click="submitPayment" :disabled="paymentSubmitting" class="bg-amber-600 text-white px-5 py-2 rounded-lg font-semibold">
            {{ paymentSubmitting ? 'Menyimpan...' : 'Konfirmasi Bayar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: POST INSIGHT -->
    <!-- ======================================================== -->
    <div v-if="showInsightModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-semibold text-slate-900 flex items-center space-x-2 dark:text-white">
          <Flame class="w-4 h-4 text-rose-600" />
          <span>Input Insight Postingan Tayang — {{ insightTarget?.kol?.name }}</span>
        </h2>

        <div>
          <label class="block font-semibold mb-1">Link URL Postingan Tayang *</label>
          <input v-model="insightForm.post_url" type="url" placeholder="https://instagram.com/reel/..." class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Tanggal Tayang</label>
            <input v-model="insightForm.posted_at" type="date" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Total Views Aktual *</label>
            <input v-model.number="insightForm.views" type="number" class="w-full bg-slate-50 p-2 rounded-lg border text-xs font-semibold dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div class="grid grid-cols-4 gap-2">
          <div>
            <label class="block text-[10px] font-semibold mb-1">Likes</label>
            <input v-model.number="insightForm.likes" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Comments</label>
            <input v-model.number="insightForm.comments" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Shares</label>
            <input v-model.number="insightForm.shares" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Saves</label>
            <input v-model.number="insightForm.saves" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showInsightModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
          <button @click="submitPostInsight" class="bg-rose-600 text-white px-5 py-2 rounded-lg font-semibold">
            Simpan Insight &amp; Hitung CPE
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: EVALUASI IMPACT & KALKULATOR ROI -->
    <!-- ======================================================== -->
    <div v-if="showImpactModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xl rounded-lg border shadow-xl p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
            <CheckCircle2 class="w-4 h-4 text-emerald-600" />
            <span>Evaluasi Dampak &amp; Analisis ROI — {{ impactTarget?.kol?.name }}</span>
          </h2>
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Rate: {{ formatCurrency(impactTarget?.rate) }}</span>
        </div>

        <!-- Metrik Performa Riil Konten -->
        <div class="space-y-2">
          <span class="font-semibold text-slate-700 dark:text-slate-300 block">1. Metrik Postingan Konten Aktual</span>
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-0.5">Total Views</label>
              <input v-model.number="impactForm.views" type="number" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-0.5">Likes</label>
              <input v-model.number="impactForm.likes" type="number" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-0.5">Comments</label>
              <input v-model.number="impactForm.comments" type="number" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-0.5">Shares</label>
              <input v-model.number="impactForm.shares" type="number" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-0.5">Saves</label>
              <input v-model.number="impactForm.saves" type="number" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100" />
            </div>
          </div>
        </div>

        <!-- Kalkulator Efisiensi Biaya (CPV, CPE, ER) -->
        <div class="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-800 dark:text-slate-200">2. Analisis Efisiensi Biaya (Kalkulator ROI)</span>
            <span class="px-2 py-0.5 rounded-lg border font-semibold text-[10px]" :class="impactComputedMetrics.badgeColor">
              {{ impactComputedMetrics.badgeText }}
            </span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div class="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
              <span class="text-[10px] text-slate-400 font-semibold block">CPV (Cost Per View)</span>
              <p class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{{ formatCurrency(impactComputedMetrics.cpv) }}</p>
              <span class="text-[9px] text-slate-400">Target &le; Rp 200</span>
            </div>
            <div class="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
              <span class="text-[10px] text-slate-400 font-semibold block">CPE (Cost Per Engage)</span>
              <p class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{{ formatCurrency(impactComputedMetrics.cpe) }}</p>
              <span class="text-[9px] text-slate-400">Per Interaksi</span>
            </div>
            <div class="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
              <span class="text-[10px] text-slate-400 font-semibold block">Total Engagement</span>
              <p class="text-sm font-semibold text-purple-600 mt-0.5">{{ impactComputedMetrics.totalEngagement.toLocaleString('id-ID') }}</p>
              <span class="text-[9px] text-slate-400">Likes+Komen+Share</span>
            </div>
            <div class="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
              <span class="text-[10px] text-slate-400 font-semibold block">Engagement Rate</span>
              <p class="text-sm font-semibold text-emerald-600 mt-0.5">{{ impactComputedMetrics.er }}%</p>
              <span class="text-[9px] text-slate-400">Dihitung dr Followers</span>
            </div>
          </div>
        </div>

        <!-- Dampak Followers & Kunjungan Profil -->
        <div class="space-y-2">
          <span class="font-semibold text-slate-700 dark:text-slate-300 block">3. Dampak ke Akun Resmi Kencana</span>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Followers Akun Sebelum Tayang</label>
              <input v-model.number="impactForm.followers_before" type="number" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Followers Akun Setelah Tayang</label>
              <input v-model.number="impactForm.followers_after" type="number" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1">Kenaikan Kunjungan Profil (Profile Visit)</label>
            <input v-model.number="impactForm.profile_visit_delta" type="number" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <!-- Rekomendasi Kerja Sama -->
        <div class="space-y-2">
          <span class="font-semibold text-slate-700 dark:text-slate-300 block">4. Keputusan Rekomendasi Manajemen</span>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Tingkat Impact</label>
              <select v-model="impactForm.impact_level" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100">
                <option value="tinggi">Tinggi (Sangat Berdampak)</option>
                <option value="sedang">Sedang (Standar)</option>
                <option value="rendah">Rendah (Kurang Maksimal)</option>
                <option value="tidak_ada">Tidak Ada Dampak</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Rekomendasi Kerja Sama Berikutnya</label>
              <select v-model="impactForm.recommendation" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white">
                <option value="kolaborasi_lagi">Kolaborasi Lagi (Prioritas)</option>
                <option value="evaluasi_ulang">Evaluasi Ulang (Negosiasi Rate)</option>
                <option value="stop">Stop / Tidak Lanjut</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1">Catatan Evaluasi Khusus (MoM / Insight Kualitatif)</label>
            <textarea v-model="impactForm.notes" rows="2" placeholder="Catatan respons audiens, pertanyaan terbanyak tentang produk, dll." class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"></textarea>
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button @click="showImpactModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300">Batal</button>
          <button @click="submitImpact" class="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg font-semibold shadow-xs">
            Simpan Evaluasi Dampak
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: PAYMENT VOUCHER & BUKTI POTONG PPh 2.5% -->
    <!-- ======================================================== -->
    <Teleport to="body">
      <div v-if="showPaymentVoucherModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
        <div class="bg-white text-slate-900 w-full max-w-2xl rounded-lg shadow-2xl p-6 sm:p-8 space-y-5 text-xs my-8 border border-slate-200 dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
          <!-- Top Toolbar -->
          <div class="flex items-center justify-between pb-3 border-b border-slate-200 no-print dark:border-slate-700/80">
            <div class="flex items-center space-x-2">
              <div class="p-2 rounded-lg bg-teal-50 text-teal-700">
                <FileText class="w-5 h-5" />
              </div>
              <div>
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Payment Voucher &amp; Bukti Potong Pajak</h2>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">PT Kencana Maju Bersama — Dokumen Kas Keluar Honorarium KOL</p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="sendVoucherWhatsApp"
                class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold border border-emerald-200 flex items-center space-x-1 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300"
              >
                <MessageSquare class="w-3.5 h-3.5" />
                <span>Kirim WA</span>
              </button>
              <button
                @click="printPaymentVoucher"
                class="px-3.5 py-1.5 rounded-lg bg-[#C8102E] text-white hover:bg-red-700 font-semibold flex items-center space-x-1 shadow-xs"
              >
                <Printer class="w-3.5 h-3.5" />
                <span>Cetak Slip</span>
              </button>
              <button
                @click="showPaymentVoucherModal = false"
                class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Voucher Printable Body -->
          <div class="p-6 border border-slate-300 rounded-lg space-y-4 bg-white dark:bg-slate-900 dark:border-slate-700/80" id="printable-voucher-card">
            <!-- Kop Surat Mini -->
            <div class="flex items-center justify-between border-b-2 border-slate-800 pb-3">
              <div>
                <h1 class="text-xl font-semibold text-[#C8102E] tracking-wider m-0">KENCANA&reg;</h1>
                <p class="text-[10px] font-semibold text-slate-700 tracking-wide m-0 dark:text-slate-300">AHLINYA BAJA RINGAN</p>
              </div>
              <div class="text-right text-[10px] text-slate-600 leading-tight dark:text-slate-300">
                <p class="font-semibold text-slate-900 dark:text-white">PT. KENCANA MAJU BERSAMA</p>
                <p>Kantor Pusat Penjualan: Jl. Bubutan No. 127-135 Surabaya</p>
                <p>Telp. (031) 33601144 &bull; Halo Kencana 0811-3115-8000</p>
              </div>
            </div>

            <!-- Judul Dokumen -->
            <div class="text-center py-1">
              <h2 class="text-sm font-semibold tracking-wide uppercase text-slate-900 dark:text-white">PAYMENT VOUCHER &amp; BUKTI POTONG HONORARIUM KOL</h2>
              <p class="text-[11px] font-mono text-slate-600 mt-0.5 dark:text-slate-300">
                No. Voucher: PV-KMB/{{ String(voucherTarget?.id || 1).padStart(4, '0') }}/{{ (voucherTarget?.month || currentMonth).replace('-', '') }}
              </p>
            </div>

            <!-- Info Penerima & Tanggal -->
            <div class="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs dark:bg-slate-800/60 dark:border-slate-700/80">
              <div class="space-y-1">
                <div class="flex"><span class="w-28 text-slate-500 dark:text-slate-400">Nama Penerima</span><span class="font-semibold text-slate-900 dark:text-white">: {{ voucherTarget?.kol?.name }}</span></div>
                <div class="flex"><span class="w-28 text-slate-500 dark:text-slate-400">Akun Medsos</span><span class="text-slate-800 dark:text-slate-100">: @{{ voucherTarget?.kol?.username }} ({{ voucherTarget?.kol?.platform }})</span></div>
                <div class="flex"><span class="w-28 text-slate-500 dark:text-slate-400">NIK / NPWP</span><span class="text-slate-800 dark:text-slate-100">: {{ voucherTarget?.kol?.nik_npwp || '-' }}</span></div>
              </div>
              <div class="space-y-1">
                <div class="flex"><span class="w-28 text-slate-500 dark:text-slate-400">Tanggal Bayar</span><span class="font-semibold text-slate-900 dark:text-white">: {{ new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }) }}</span></div>
                <div class="flex"><span class="w-28 text-slate-500 dark:text-slate-400">No. Rekening</span><span class="font-semibold text-slate-900 dark:text-white">: {{ voucherTarget?.kol?.payment_account || 'BCA (Terkonfirmasi)' }}</span></div>
                <div class="flex"><span class="w-28 text-slate-500 dark:text-slate-400">Metode Bayar</span><span class="text-slate-800 dark:text-slate-100">: Bank Transfer (BCA KMB)</span></div>
              </div>
            </div>

            <!-- Rincian Tabel Pembayaran -->
            <table class="w-full text-left text-xs border border-slate-300 border-collapse dark:border-slate-700/80">
              <thead class="bg-slate-100 font-semibold border-b border-slate-300 dark:bg-slate-800 dark:border-slate-700/80">
                <tr>
                  <th class="p-2 border-r border-slate-300 dark:border-slate-700/80">Keterangan / Keperluan</th>
                  <th class="p-2 text-right w-44">Jumlah (IDR)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
                <tr>
                  <td class="p-2 border-r border-slate-300 dark:border-slate-700/80">
                    <p class="font-semibold text-slate-900 dark:text-white">Honorarium Kerjasama Endorsement (DPP)</p>
                    <p class="text-[10px] text-slate-500 dark:text-slate-400">{{ voucherTarget?.objective || 'Kampanye Edukasi Produk Kencana' }} &bull; {{ voucherTarget?.week }} ({{ voucherTarget?.month }})</p>
                  </td>
                  <td class="p-2 text-right font-semibold text-slate-900 dark:text-white">{{ formatCurrency(voucherTarget?.rate) }}</td>
                </tr>
                <tr>
                  <td class="p-2 border-r border-slate-300 dark:border-slate-700/80">
                    <p class="font-semibold text-rose-700 dark:text-red-300">Potongan Pajak Penghasilan PPh Pasal 23 / 21 Final (2.5%)</p>
                    <p class="text-[10px] text-slate-500 dark:text-slate-400">Dipungut dan disetorkan oleh PT Kencana Maju Bersama ke Kas Negara</p>
                  </td>
                  <td class="p-2 text-right font-semibold text-rose-700 dark:text-red-300">- {{ formatCurrency(voucherTarget?.pph_amount) }}</td>
                </tr>
                <tr class="bg-emerald-50/70 font-semibold dark:bg-emerald-950/40">
                  <td class="p-2.5 border-r border-slate-300 text-emerald-900 text-xs dark:border-slate-700/80 dark:text-emerald-300">TOTAL BERSIH DITRANSFER KE KOL (NETTO)</td>
                  <td class="p-2.5 text-right text-emerald-800 text-sm font-semibold dark:text-emerald-300">{{ formatCurrency(voucherTarget?.net_to_kol) }}</td>
                </tr>
              </tbody>
            </table>

            <!-- Terbilang -->
            <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs dark:bg-slate-800/60 dark:border-slate-700/80">
              <span class="font-semibold text-slate-500 dark:text-slate-400">Terbilang: </span>
              <span class="font-semibold italic text-slate-800 capitalize dark:text-slate-100">{{ angkaTerbilang(voucherTarget?.net_to_kol) }} Rupiah</span>
            </div>

            <!-- Tanda Tangan 3 Kolom -->
            <div class="grid grid-cols-3 gap-2 pt-4 text-center text-xs">
              <div class="space-y-12">
                <p class="font-semibold text-slate-700 dark:text-slate-300">Disiapkan Oleh,</p>
                <div>
                  <p class="font-semibold text-slate-900 underline dark:text-white">Citra Lestari</p>
                  <p class="text-[10px] text-slate-500 dark:text-slate-400">Social Media Analyst</p>
                </div>
              </div>
              <div class="space-y-12">
                <p class="font-semibold text-slate-700 dark:text-slate-300">Diverifikasi Oleh,</p>
                <div>
                  <p class="font-semibold text-slate-900 underline dark:text-white">Adam Prasetya</p>
                  <p class="text-[10px] text-slate-500 dark:text-slate-400">Finance &amp; Tax Kencana</p>
                </div>
              </div>
              <div class="space-y-12">
                <p class="font-semibold text-slate-700 dark:text-slate-300">Disetujui Oleh,</p>
                <div>
                  <p class="font-semibold text-slate-900 underline dark:text-white">David Santoso</p>
                  <p class="text-[10px] text-slate-500 dark:text-slate-400">Head of Marketing</p>
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end space-x-2 pt-2 no-print">
            <button @click="showPaymentVoucherModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300">Tutup</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ======================================================== -->
    <!-- MODAL: UTM LINK GENERATOR (WEBSITE & KALKULATOR) -->
    <!-- ======================================================== -->
    <Teleport to="body">
      <div v-if="showUtmModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border shadow-xl p-6 space-y-4 text-xs">
          <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
              <Link class="w-4 h-4 text-indigo-600" />
              <span>Generator Link Promosi UTM — {{ utmTarget?.kol?.name }}</span>
            </h2>
            <button @click="showUtmModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
              <X class="w-4 h-4" />
            </button>
          </div>

          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Pilih Halaman Tujuan (Landing Page Kencana)</label>
            <select v-model="utmBaseUrl" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-xs text-slate-900 dark:text-white">
              <option value="https://kencana.id/kalkulator-kencana">Kalkulator Kencana (Hitung Estimasi Atap &amp; Rangka)</option>
              <option value="https://kencana.id/produk/atap">Katalog Genteng Metal &amp; Seng Pasir Kencana</option>
              <option value="https://kencana.id/produk/baja-ringan">Katalog Kanal C &amp; Reng Baja Ringan SNI</option>
              <option value="https://kencana.id/distributor">Cari Toko &amp; Distributor Kencana Terdekat</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">UTM Source (Platform)</label>
              <input :value="utmTarget?.kol?.platform || 'instagram'" readonly class="w-full bg-slate-100 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-500 dark:text-slate-400" />
            </div>
            <div>
              <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">UTM Medium</label>
              <input v-model="utmMedium" type="text" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">UTM Campaign Name</label>
            <input v-model="utmCampaign" type="text" class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-100" />
          </div>

          <!-- Generated Result Box -->
          <div class="p-3 bg-indigo-50/70 dark:bg-indigo-950/30 rounded-lg border border-indigo-200 dark:border-indigo-800 space-y-2">
            <div class="flex items-center justify-between text-[11px] font-semibold text-indigo-900 dark:text-indigo-300">
              <span>Link Promosi Siap Pasang:</span>
              <span v-if="copiedFeedback" class="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1">
                <Check class="w-3.5 h-3.5" />
                <span>Link Berhasil Disalin!</span>
              </span>
            </div>
            <div class="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-indigo-100 dark:border-indigo-900 text-xs font-mono break-all text-slate-800 dark:text-slate-200 select-all">
              {{ generatedUtmUrl }}
            </div>
          </div>

          <div class="flex items-center justify-between pt-2">
            <button
              @click="sendUtmWhatsApp"
              class="px-3.5 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold border border-emerald-200 flex items-center space-x-1.5 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300"
            >
              <MessageSquare class="w-3.5 h-3.5 text-emerald-600" />
              <span>Kirim Link ke WA KOL</span>
            </button>

            <div class="flex items-center space-x-2">
              <button @click="showUtmModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300">Tutup</button>
              <button @click="copyUtmLink" class="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-semibold flex items-center space-x-1.5 shadow-xs">
                <Copy class="w-3.5 h-3.5" />
                <span>Salin Link Promo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style>
/* Dynamic document layout & kop surat spacing */
.contract-page-sheet {
  padding: var(--doc-pad-y, 40px) var(--doc-pad-x, 48px);
  font-size: var(--doc-font-size, 12px);
  line-height: var(--doc-line-height, 1.55);
}

.contract-page-header {
  padding-bottom: var(--doc-header-gap, 28px);
}

.contract-page-header img {
  max-height: var(--doc-header-h, 64px);
}

.contract-page-footer {
  padding-top: var(--doc-footer-gap, 16px);
}

.contract-page-footer img {
  max-height: var(--doc-footer-h, 76px);
}

/* Timeless Google Docs style seamless inline fields */
.doc-inline-field {
  background: transparent;
  border: 1px solid transparent;
  border-bottom: 1px dashed #cbd5e1;
  border-radius: 3px;
  padding: 2px 5px;
  color: #0f172a;
  transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.doc-inline-field:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.doc-inline-field:focus {
  outline: none;
  background: rgba(232, 240, 254, 0.35);
  border-color: #1a73e8;
  box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.12);
}

.doc-inline-area {
  background: transparent;
  border: 1px solid transparent;
  border-bottom: 1px dashed #cbd5e1;
  border-radius: 4px;
  padding: 2px 6px;
  color: #0f172a;
  resize: none;
  overflow: hidden;
  field-sizing: content;
  line-height: 1.5;
  transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.doc-inline-area:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.doc-inline-area:focus {
  outline: none;
  background: rgba(232, 240, 254, 0.35);
  border-color: #1a73e8;
  box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.12);
}

.doc-add-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 500;
  color: #475569;
  padding: 3px 8px;
  border-radius: 9999px;
  transition: background-color 0.15s ease, color 0.15s ease;
  cursor: pointer;
}

.doc-add-btn:hover {
  color: #1a73e8;
  background: #e8f0fe;
}

@media print {
  @page {
    size: A4 portrait;
    margin: 8mm 10mm 8mm 10mm;
  }
  html, body {
    background: #ffffff !important;
    color: #0f172a !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    height: auto !important;
    font-size: 10px !important;
    line-height: 1.4 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* Sembunyikan elemen utama admin portal saat mencetak dokumen kontrak atau voucher */
  body.printing-contract #app,
  body:has(#printable-contract-content) #app,
  body:has(#printable-voucher-card) #app {
    display: none !important;
  }

  .print\:hidden,
  .no-print {
    display: none !important;
  }

  .contract-preview-modal-overlay {
    position: static !important;
    inset: auto !important;
    display: block !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    width: 100% !important;
    height: auto !important;
    overflow: visible !important;
    z-index: auto !important;
  }

  .contract-preview-modal-container {
    border: none !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    max-width: 100% !important;
    width: 100% !important;
    background: #ffffff !important;
    display: block !important;
    height: auto !important;
    overflow: visible !important;
  }

  #contract-scroll-container {
    display: block !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    overflow: visible !important;
    height: auto !important;
    width: 100% !important;
  }

  #printable-contract-content {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    zoom: 1 !important;
  }

  .contract-page-sheet {
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: calc(297mm - 20mm) !important;
    height: calc(297mm - 20mm) !important;
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
    page-break-after: always !important;
    break-after: page !important;
  }

  .contract-page-sheet:last-child,
  .contract-page-sheet.last-sheet {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }

  /* Pastikan banner kop surat dan footer tercetak sempurna dan tajam */
  .contract-page-header {
    padding-bottom: var(--doc-header-gap, 28px) !important;
  }

  .contract-page-footer {
    padding-top: var(--doc-footer-gap, 16px) !important;
  }

  .contract-page-header img {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    max-height: var(--doc-header-h, 64px) !important;
    height: auto !important;
    object-fit: contain !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .contract-page-footer img {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    max-height: var(--doc-footer-h, 76px) !important;
    height: auto !important;
    object-fit: contain !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  input, textarea {
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
    outline: none !important;
    padding: 0 !important;
  }

  table {
    page-break-inside: auto !important;
    break-inside: auto !important;
  }

  tr {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
}
</style>
