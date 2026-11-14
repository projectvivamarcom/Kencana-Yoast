<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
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
  ArrowRight
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'

// Main Tabs
const activeTab = ref<'plans' | 'meetings' | 'contracts'>('plans')

const loading = ref(true)
const plans = ref<any[]>([])
const kols = ref<any[]>([])

const currentMonth = ref(new Date().toISOString().substring(0, 7))

// ==========================================
// 1. ENDORSEMENT PLANS STATE
// ==========================================
const showCreatePlanModal = ref(false)
const createPlanSubmitting = ref(false)
const planForm = reactive({
  kol_id: '' as any,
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
  impact_level: 'tinggi',
  recommendation: 'kolaborasi_lagi',
  notes: '',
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

// Formal Document Preview Modal
const showContractPreviewModal = ref(false)
const previewContract = ref<any>(null)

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
    const [pRes, kRes] = await Promise.all([
      socmedApi.getEndorsements({ month: currentMonth.value }),
      socmedApi.getKols()
    ])
    plans.value = pRes.data
    kols.value = kRes.data
    if (kols.value.length > 0 && !planForm.kol_id) {
      planForm.kol_id = kols.value[0].id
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
// 3. SOW & MOU CONTRACT BUILDER ACTIONS
// ==========================================
function getMOUDefaultClauses() {
  return [
    {
      judul: 'Pasal 1 - Maksud dan Tujuan Kerja Sama',
      poin: [
        'Pihak Pertama menunjuk Pihak Kedua sebagai Key Opinion Leader (KOL) / Content Creator untuk mempromosikan produk baja ringan dan genteng metal bermerek resmi KENCANA.',
        'Pihak Kedua menyetujui penunjukan ini dan bersedia memproduksi serta mempublikasikan materi promosi digital sesuai ketentuan yang disepakati bersama.',
      ]
    },
    {
      judul: 'Pasal 2 - Ruang Lingkup dan Kewajiban Pihak Kedua',
      poin: [
        'Pihak Kedua wajib menayangkan konten kreatif pada akun media sosial resminya sesuai format, durasi, dan jadwal yang tertera pada lampiran SOW.',
        'Wajib menyertakan hashtag resmi kampanye: #KencanaBajaRingan #SNIPastiAman #SolusiAtapKencana serta menandai akun @kencana.id.',
        'Dilarang keras mempromosikan atau menampilkan produk baja ringan/genteng dari merek kompetitor sejenis dalam kurun waktu 30 hari kalender sebelum dan sesudah penayangan.',
        'Konten tidak boleh bermuatan SARA, pornografi, ujaran kebencian, atau hal-hal yang mencemarkan reputasi korporasi Pihak Pertama.',
      ]
    },
    {
      judul: 'Pasal 3 - Hak Cipta, Penggunaan Materi, dan Batas Revisi',
      poin: [
        'Pihak Kedua memberikan hak revisi minor maksimal 2 (dua) kali sebelum materi final ditayangkan.',
        'Pihak Pertama berhak menggunakan potongan video, foto, dan konten Pihak Kedua untuk kebutuhan promosi digital, ads, dan website internal PT Kencana Maju Bersama selama 1 (satu) tahun.',
        'Pihak Kedua dilarang menghapus atau mengarsipkan (archive) konten endorsement minimal selama 6 (enam) bulan terhitung sejak tanggal publikasi.',
      ]
    },
    {
      judul: 'Pasal 4 - Nilai Perjanjian dan Tata Cara Pembayaran',
      poin: [
        'Total kompensasi kerja sama telah disepakati dan dibayarkan melalui transfer ke rekening resmi Pihak Kedua.',
        'Pajak Penghasilan (PPh) ditanggung sesuai kesepakatan status perpajakan (Include / Exclude) dengan bukti potong resmi.',
        'Pembayaran dilakukan secara bertahap (Termin DP dan Pelunasan) sesuai bukti tayang dan penyerahan insight performa konten.',
      ]
    },
    {
      judul: 'Pasal 5 - Kerahasiaan (Non-Disclosure) dan Pembatalan',
      poin: [
        'Kedua belah pihak wajib menjaga kerahasiaan seluruh informasi bisnis, brief kreatif internal, dan nilai kontrak ini kepada pihak ketiga.',
        'Apabila Pihak Kedua membatalkan sepihak kerja sama setelah menerima uang muka (DP), maka Pihak Kedua wajib mengembalikan 100% uang muka yang telah diterima maksimal dalam 3 hari kerja.',
      ]
    }
  ]
}

function getSOWDefaultClauses() {
  return [
    {
      judul: 'Pasal 1 - Spesifikasi Teknis Deliverables',
      poin: [
        'Resolusi video wajib minimal 1080p 60fps dengan pencahayaan terang dan audio jernih.',
        'Key visual logo KENCANA dan sertifikasi SNI harus terlihat jelas tanpa tertutup grafis teks platform.',
        'Menyertakan Call to Action (CTA) ajakan mengunjungi website www.kencana.org atau menghubungi kontak resmi Kencana.',
      ]
    },
    {
      judul: 'Pasal 2 - Alur Produksi, Review Script, dan Batas Waktu',
      poin: [
        'Draft Script & Konsep Video wajib dikirimkan oleh Pihak Kedua maksimal H+3 setelah penandatanganan SOW.',
        'Draft Video Kasar (Rough Cut) diserahkan maksimal H+5 untuk review oleh Tim Marketing Kencana.',
        'Feedback revisi dari Tim Marketing Kencana diberikan maksimal dalam waktu 1x24 jam kerja.',
        'Penayangan konten final dilakukan tepat pada tanggal dan jam emas (golden hours) yang telah disepakati.',
      ]
    },
    {
      judul: 'Pasal 3 - Pelaporan Insight & Evaluasi',
      poin: [
        'Pihak Kedua wajib mengirimkan screenshot insight lengkap analitik postingan (Views, Reach, Likes, Comments, Shares, Saves) tepat pada hari ke-7 (tujuh) setelah penayangan.',
        'Pelunasan pembayaran termin akhir akan diproses setelah laporan insight resmi diserahkan kepada Social Media Analyst Kencana.',
      ]
    }
  ]
}

function openCreateContract(type: 'MOU' | 'SOW' = 'MOU', prefillPlan?: any) {
  contractBuilderMode.value = 'create'
  contractBuilderTargetId.value = null
  contractForm.doc_type = type
  contractForm.endorsement_id = prefillPlan ? prefillPlan.id : null
  contractForm.kol_id = prefillPlan ? prefillPlan.kol_id : (kols.value[0]?.id || '')
  contractForm.title = type === 'MOU'
    ? 'Nota Kesepahaman (MOU) Kemitraan Konten Digital Kencana'
    : 'Scope of Work (SOW) Teknis Kampanye Endorsement Kencana'
  
  contractForm.doc_number = '' // Will be auto-generated by backend if blank
  
  // Fill second party details
  const selKol = kols.value.find(k => k.id == contractForm.kol_id)
  contractForm.second_party = {
    nama: selKol?.name || '',
    username: selKol?.username || '',
    nik_npwp: '3578012345678901 / 82.123.456.7-604.000',
    kontak: selKol?.contact || '',
    alamat: 'Surabaya, Jawa Timur',
    rekening: selKol?.payment_account || 'BCA 123-456-7890 a/n ' + (selKol?.name || 'KOL'),
  }

  if (prefillPlan && prefillPlan.deliverables?.length) {
    contractForm.deliverables = prefillPlan.deliverables.map((d: any) => ({
      format: d.format,
      platform: d.platform,
      qty: d.qty,
      unit_price: d.unit_price,
      specs: 'Materi edukasi baja ringan SNI',
    }))
    contractForm.nilai_kontrak = prefillPlan.rate
    contractForm.diterima_kol = prefillPlan.net_to_kol
    contractForm.tax_status = prefillPlan.tax_status
  } else {
    contractForm.deliverables = [
      { format: 'IG Reels Collab', platform: 'Instagram', qty: 1, unit_price: 5000000, specs: 'Review langsung keunggulan genteng metal & baja ringan Kencana' },
      { format: 'IG Stories', platform: 'Instagram', qty: 2, unit_price: 1500000, specs: 'Swipe up sticker link ke katalog resmi Kencana' },
    ]
    contractForm.nilai_kontrak = 8000000
    contractForm.diterima_kol = 7800000
    contractForm.tax_status = 'include'
  }

  // Auto termin
  const dpNominal = Math.round(contractForm.diterima_kol * 0.5)
  const pelunasanNominal = contractForm.diterima_kol - dpNominal
  contractForm.termin_pembayaran = [
    { nama: 'DP 50%', persen: 50, nominal: dpNominal, syarat: 'Setelah dokumen ' + type + ' ditandatangani' },
    { nama: 'Pelunasan 50%', persen: 50, nominal: pelunasanNominal, syarat: 'Setelah seluruh konten tayang & insight 7 hari diserahkan' },
  ]

  // Default clauses
  contractForm.klausul_pasal = type === 'MOU' ? getMOUDefaultClauses() : getSOWDefaultClauses()

  showContractBuilderModal.value = true
}

function onKolChangedInContract() {
  const selKol = kols.value.find(k => k.id == contractForm.kol_id)
  if (selKol) {
    contractForm.second_party.nama = selKol.name
    contractForm.second_party.username = selKol.username
    contractForm.second_party.kontak = selKol.contact || ''
    contractForm.second_party.rekening = selKol.payment_account || 'BCA 123-456-7890 a/n ' + selKol.name
  }
}

function switchDocType(type: 'MOU' | 'SOW') {
  contractForm.doc_type = type
  contractForm.title = type === 'MOU'
    ? 'Nota Kesepahaman (MOU) Kemitraan Konten Digital Kencana'
    : 'Scope of Work (SOW) Teknis Kampanye Endorsement Kencana'
  contractForm.klausul_pasal = type === 'MOU' ? getMOUDefaultClauses() : getSOWDefaultClauses()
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
    // Dipotong PPh 2.5%
    contractForm.diterima_kol = Math.round(total * 0.975)
  } else {
    // Perusahaan menanggung PPh
    contractForm.diterima_kol = total
  }
  const dpNominal = Math.round(contractForm.diterima_kol * 0.5)
  const pelunasanNominal = contractForm.diterima_kol - dpNominal
  contractForm.termin_pembayaran = [
    { nama: 'DP 50%', persen: 50, nominal: dpNominal, syarat: 'Setelah dokumen ' + contractForm.doc_type + ' ditandatangani' },
    { nama: 'Pelunasan 50%', persen: 50, nominal: pelunasanNominal, syarat: 'Setelah seluruh konten tayang & insight 7 hari diserahkan' },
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
    const payload = {
      doc_type: contractForm.doc_type,
      kol_id: contractForm.kol_id,
      endorsement_id: contractForm.endorsement_id,
      doc_number: contractForm.doc_number || undefined,
      body_json: {
        title: contractForm.title,
        kampanye: contractForm.kampanye,
        effective_date: contractForm.effective_date,
        end_date: contractForm.end_date,
        pihak_pertama: contractForm.first_party,
        pihak_kedua: contractForm.second_party,
        deliverables: contractForm.deliverables,
        nilai_kontrak: contractForm.nilai_kontrak,
        status_pajak: contractForm.tax_status,
        diterima_kol: contractForm.diterima_kol,
        termin_pembayaran: contractForm.termin_pembayaran,
        klausul_pasal: contractForm.klausul_pasal,
        pic_internal: contractForm.pic_internal,
      },
      status: 'menunggu_ttd'
    }

    if (contractBuilderMode.value === 'edit' && contractBuilderTargetId.value) {
      await socmedApi.updateContract(contractBuilderTargetId.value, payload)
      alert('Dokumen berhasil diperbarui!')
    } else {
      const res = await socmedApi.createCustomContract(payload)
      alert(`Dokumen ${contractForm.doc_type} berhasil dibuat dengan nomor ${res.data.doc_number}!`)
    }
    showContractBuilderModal.value = false
    loadContracts()
  } catch (e: any) {
    alert('Gagal menyimpan dokumen: ' + (e.response?.data?.message || e.message))
  } finally {
    contractBuilderSubmitting.value = false
  }
}

function openEditContract(contract: any) {
  contractBuilderMode.value = 'edit'
  contractBuilderTargetId.value = contract.id
  contractForm.doc_type = contract.doc_type
  contractForm.doc_number = contract.doc_number
  contractForm.kol_id = contract.kol_id || contract.endorsement?.kol_id
  contractForm.endorsement_id = contract.endorsement_id
  
  const b = contract.body_json || {}
  contractForm.title = b.title || `Perjanjian ${contract.doc_type}`
  contractForm.kampanye = b.kampanye || 'Kampanye Endorsement Kencana'
  contractForm.effective_date = b.effective_date || new Date().toISOString().substring(0, 10)
  contractForm.end_date = b.end_date || new Date().toISOString().substring(0, 10)
  contractForm.first_party = b.pihak_pertama || contractForm.first_party
  contractForm.second_party = b.pihak_kedua || contractForm.second_party
  contractForm.deliverables = b.deliverables || []
  contractForm.nilai_kontrak = b.nilai_kontrak || 0
  contractForm.tax_status = b.status_pajak || 'include'
  contractForm.diterima_kol = b.diterima_kol || 0
  contractForm.termin_pembayaran = b.termin_pembayaran || []
  contractForm.klausul_pasal = b.klausul_pasal || []
  contractForm.pic_internal = b.pic_internal || 'Social Media Analyst'

  showContractBuilderModal.value = true
}

function openPreviewContract(contract: any) {
  previewContract.value = contract
  showContractPreviewModal.value = true
}

function printDocument() {
  window.print()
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
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Header -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
            <Flame class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Modul Paid — Endorsement KOL &amp; Selebgram
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Kelola rencana endorsement, jadwalkan meeting dengan selebgram, dan terbitkan dokumen SOW &amp; MOU resmi berbadan hukum.
            </p>
          </div>
        </div>
      </div>

      <!-- Quick Action Buttons -->
      <div class="flex items-center flex-wrap gap-2.5">
        <button
          v-if="activeTab === 'plans'"
          @click="openCreatePlan"
          class="flex items-center space-x-2 bg-[#E30613] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus class="w-4 h-4" />
          <span>+ Rencana Endorsement</span>
        </button>

        <button
          v-if="activeTab === 'meetings'"
          @click="openCreateMeeting()"
          class="flex items-center space-x-2 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          <Calendar class="w-4 h-4" />
          <span>+ Atur Jadwal Meeting Selebgram</span>
        </button>

        <button
          v-if="activeTab === 'contracts'"
          @click="openCreateContract('MOU')"
          class="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          <FileText class="w-4 h-4" />
          <span>+ Buat SOW / MOU Baru</span>
        </button>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
      <button
        @click="activeTab = 'plans'"
        :class="[
          'flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all',
          activeTab === 'plans'
            ? 'bg-red-50 text-[#E30613] dark:bg-red-950/40 dark:text-red-400 shadow-xs'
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
          'flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all',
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
          'flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all',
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
      <!-- Funnel Status Guide Bar -->
      <div class="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
        <div class="flex items-center space-x-1 text-slate-700 dark:text-slate-300 font-bold">
          <span>Alur Status Endorsement:</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded bg-slate-100">1. Rencana</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">2. Screening &amp; Skor</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">3. Layak</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-bold">4. SOW &amp; MOU</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-bold">5. ACC</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-bold">6. Dibayar (PPh 2.5%)</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-bold">7. Tayang</span>
          <span>&rarr;</span>
          <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">8. Evaluasi Impact</span>
        </div>
      </div>

      <!-- Month Filter Bar -->
      <div class="flex items-center justify-between bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-xs">
        <div class="text-slate-600 dark:text-slate-400 font-medium">
          Menampilkan rencana endorsement untuk periode:
        </div>
        <input
          v-model="currentMonth"
          type="month"
          @change="loadData"
          class="bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:outline-hidden"
        />
      </div>

      <!-- Endorsements Table -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div v-if="loading" class="p-12 text-center text-xs text-slate-400">
          Memuat data endorsement...
        </div>

        <div v-else-if="plans.length === 0" class="p-12 text-center text-xs text-slate-400">
          Belum ada rencana endorsement untuk periode {{ currentMonth }}.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b">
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
              <tr v-for="plan in plans" :key="plan.id" class="hover:bg-slate-50/60 transition-colors">
                <!-- KOL Info -->
                <td class="p-3.5">
                  <div class="space-y-0.5">
                    <h3 class="font-bold text-slate-900 dark:text-white">{{ plan.kol?.name }}</h3>
                    <p class="text-[11px] text-slate-400">{{ plan.kol?.username }} &bull; {{ plan.kol?.platform }}</p>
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
                      class="block text-[10.5px] text-slate-600 font-medium"
                    >
                      &bull; {{ d.qty }}x {{ d.format }} ({{ d.platform }})
                    </span>
                  </div>
                </td>

                <!-- Rate & Pajak -->
                <td class="p-3.5 text-right">
                  <div class="space-y-0.5">
                    <span class="font-bold text-slate-900 dark:text-white">{{ formatCurrency(plan.rate) }}</span>
                    <p class="text-[10px] text-slate-400">PPh 2.5%: {{ formatCurrency(plan.pph_amount) }} ({{ plan.tax_status }})</p>
                  </div>
                </td>

                <!-- Net to KOL -->
                <td class="p-3.5 text-right font-bold text-emerald-600">
                  {{ formatCurrency(plan.net_to_kol) }}
                </td>

                <!-- Status -->
                <td class="p-3.5">
                  <span class="text-[10.5px] font-bold px-2 py-1 rounded-lg border" :class="getPlanBadge(plan.status).color">
                    {{ getPlanBadge(plan.status).text }}
                  </span>
                </td>

                <!-- Actions per Workflow Step -->
                <td class="p-3.5 text-right">
                  <div class="flex items-center justify-end space-x-1.5 flex-wrap gap-y-1">
                    <!-- Quick Meeting Button -->
                    <button
                      @click="openCreateMeeting(plan.kol_id, plan.id)"
                      title="Atur Meeting dengan Selebgram ini"
                      class="px-2 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 font-semibold text-[11px] flex items-center space-x-1"
                    >
                      <Calendar class="w-3 h-3" />
                      <span>Meeting</span>
                    </button>

                    <!-- Step 2: Screening & Scoring -->
                    <button
                      v-if="['rencana', 'screening'].includes(plan.status)"
                      @click="openScreening(plan)"
                      class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 font-semibold text-[11px]"
                    >
                      Screening
                    </button>

                    <!-- Step 4: SOW / MOU Generator -->
                    <button
                      v-if="['layak', 'mou_sow'].includes(plan.status)"
                      @click="openCreateContract('MOU', plan)"
                      class="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 font-semibold text-[11px]"
                    >
                      Buat MOU / SOW
                    </button>

                    <!-- Step 6: Catat Pembayaran -->
                    <button
                      v-if="['acc', 'dibayar'].includes(plan.status)"
                      @click="openPayment(plan)"
                      class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 font-semibold text-[11px]"
                    >
                      Catat Bayar
                    </button>

                    <!-- Step 7: Input Insight Tayang -->
                    <button
                      v-if="['dibayar', 'tayang'].includes(plan.status)"
                      @click="openPostInsight(plan)"
                      class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold text-[11px]"
                    >
                      Input Tayang
                    </button>

                    <!-- Step 8: Evaluasi Impact -->
                    <button
                      v-if="['tayang', 'selesai'].includes(plan.status)"
                      @click="openImpact(plan)"
                      class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-semibold text-[11px]"
                    >
                      Evaluasi Dampak
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- TAB 2: JADWAL MEETING SELEBGRAM / KOL -->
    <!-- ======================================================== -->
    <div v-if="activeTab === 'meetings'" class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div class="flex items-center space-x-3 w-full md:w-auto">
          <div class="relative flex-1 md:w-64">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="meetingSearch"
              type="text"
              placeholder="Cari topik meeting / selebgram..."
              class="w-full bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden text-xs"
            />
          </div>

          <select v-model="meetingFilterStatus" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <option value="all">Semua Status</option>
            <option value="scheduled">Terjadwal</option>
            <option value="completed">Selesai</option>
            <option value="rescheduled">Reschedule</option>
            <option value="cancelled">Dibatalkan</option>
          </select>

          <select v-model="meetingFilterKol" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <option value="all">Semua Selebgram</option>
            <option v-for="k in kols" :key="k.id" :value="k.id">{{ k.name }} ({{ k.username }})</option>
          </select>
        </div>

        <button
          @click="openCreateMeeting()"
          class="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-xl font-bold shadow-xs whitespace-nowrap"
        >
          <Calendar class="w-3.5 h-3.5" />
          <span>+ Atur Jadwal Meeting</span>
        </button>
      </div>

      <!-- Meetings List Cards -->
      <div v-if="loadingMeetings" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border">
        Memuat jadwal meeting selebgram...
      </div>

      <div v-else-if="filteredMeetings.length === 0" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border">
        Belum ada jadwal meeting selebgram yang sesuai dengan filter.
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="m in filteredMeetings"
          :key="m.id"
          class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between hover:border-amber-400 transition-all space-y-4"
        >
          <div>
            <!-- Card Header: Date & Status -->
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div class="flex items-center space-x-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Clock class="w-3.5 h-3.5 text-amber-600" />
                <span>{{ new Date(m.meeting_date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) }} WIB ({{ m.duration_minutes }} mnt)</span>
              </div>

              <span
                class="text-[10px] font-bold px-2 py-0.5 rounded-full"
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
              <h3 class="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {{ m.title }}
              </h3>
              <div class="flex items-center space-x-2 text-xs text-slate-500">
                <Users class="w-3.5 h-3.5 text-slate-400" />
                <span class="font-semibold text-slate-700 dark:text-slate-200">{{ m.kol?.name }}</span>
                <span>({{ m.kol?.username }} &bull; {{ m.kol?.platform }})</span>
              </div>
            </div>

            <!-- Location / Meeting Link -->
            <div class="mt-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between text-xs">
              <div class="flex items-center space-x-2 truncate">
                <Video v-if="m.platform_type === 'online'" class="w-4 h-4 text-blue-600 shrink-0" />
                <MapPin v-else class="w-4 h-4 text-emerald-600 shrink-0" />
                <span class="truncate font-medium text-slate-700 dark:text-slate-300">{{ m.location_or_link || 'Lokasi belum diatur' }}</span>
              </div>

              <a
                v-if="m.platform_type === 'online' && m.location_or_link"
                :href="m.location_or_link"
                target="_blank"
                class="ml-2 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10.5px] font-bold flex items-center space-x-1 shrink-0"
              >
                <span>Buka Link</span>
                <ExternalLink class="w-3 h-3" />
              </a>
            </div>

            <!-- Attendees & Minutes of Meeting -->
            <div class="mt-3 space-y-2 text-xs">
              <div class="text-[11px] text-slate-500">
                <span class="font-semibold text-slate-700 dark:text-slate-300">Tim Kencana:</span> {{ m.internal_attendees || '-' }}
              </div>
              <div class="text-[11px] text-slate-500">
                <span class="font-semibold text-slate-700 dark:text-slate-300">Peserta Eksternal:</span> {{ m.external_attendees || '-' }}
              </div>

              <div v-if="m.notes" class="p-3 bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200/60 dark:border-amber-800 text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
                <div class="font-bold text-amber-800 dark:text-amber-400 flex items-center space-x-1">
                  <FileText class="w-3 h-3" />
                  <span>Notulen &amp; Catatan Diskusi (MoM):</span>
                </div>
                <p class="whitespace-pre-line">{{ m.notes }}</p>
                <div v-if="m.action_items" class="pt-1 text-slate-600 dark:text-slate-400">
                  <span class="font-bold text-slate-700 dark:text-slate-300">Tindak Lanjut:</span> {{ m.action_items }}
                </div>
              </div>
            </div>
          </div>

          <!-- Card Actions -->
          <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <button
              @click="openMoM(m)"
              class="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 font-bold border border-amber-200 flex items-center space-x-1"
            >
              <Check class="w-3.5 h-3.5" />
              <span>{{ m.notes ? 'Edit Notulen / MoM' : '+ Isi Notulen (MoM)' }}</span>
            </button>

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
    </div>

    <!-- ======================================================== -->
    <!-- TAB 3: PEMBUAT SOW & MOU (CONTRACT BUILDER) -->
    <!-- ======================================================== -->
    <div v-if="activeTab === 'contracts'" class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div class="flex items-center space-x-3 w-full md:w-auto">
          <div class="relative flex-1 md:w-64">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="contractSearch"
              type="text"
              placeholder="Cari nomor dokumen / selebgram..."
              class="w-full bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden text-xs"
            />
          </div>

          <select v-model="contractDocTypeFilter" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <option value="all">Semua Tipe Dokumen</option>
            <option value="MOU">MOU (Nota Kesepahaman)</option>
            <option value="SOW">SOW (Scope of Work)</option>
          </select>

          <select v-model="contractStatusFilter" class="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <option value="all">Semua Status</option>
            <option value="draft">Draft</option>
            <option value="menunggu_ttd">Menunggu TTD</option>
            <option value="ditandatangani">Ditandatangani (ACC)</option>
          </select>
        </div>

        <div class="flex items-center space-x-2">
          <button
            @click="openCreateContract('MOU')"
            class="flex items-center space-x-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-xl font-bold shadow-xs whitespace-nowrap"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>+ Buat MOU</span>
          </button>
          <button
            @click="openCreateContract('SOW')"
            class="flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-xl font-bold shadow-xs whitespace-nowrap"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>+ Buat SOW</span>
          </button>
        </div>
      </div>

      <!-- Contracts Table -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div v-if="loadingContracts" class="p-12 text-center text-xs text-slate-400">
          Memuat dokumen perjanjian SOW &amp; MOU...
        </div>

        <div v-else-if="filteredContracts.length === 0" class="p-12 text-center text-xs text-slate-400">
          Belum ada dokumen SOW / MOU yang dibuat.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b">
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
              <tr v-for="c in filteredContracts" :key="c.id" class="hover:bg-slate-50/60 transition-colors">
                <!-- Doc Number & Type -->
                <td class="p-3.5">
                  <div class="space-y-0.5">
                    <span class="font-bold text-slate-900 dark:text-white font-mono">{{ c.doc_number }}</span>
                    <div class="flex items-center space-x-1">
                      <span
                        class="text-[10px] font-bold px-1.5 py-0.2 rounded"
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
                    <span class="font-bold text-slate-800 dark:text-slate-200">{{ c.kol?.name || c.endorsement?.kol?.name || c.body_json?.pihak_kedua?.nama || 'KOL' }}</span>
                    <p class="text-[10.5px] text-slate-400">@{{ c.kol?.username || c.endorsement?.kol?.username || c.body_json?.pihak_kedua?.username || '-' }}</p>
                  </div>
                </td>

                <!-- Title -->
                <td class="p-3.5 max-w-xs">
                  <p class="font-medium text-slate-800 dark:text-slate-200 truncate">{{ c.body_json?.title || 'Perjanjian Kerja Sama' }}</p>
                  <p class="text-[10px] text-slate-400 truncate">{{ c.body_json?.kampanye || '-' }}</p>
                </td>

                <!-- Value -->
                <td class="p-3.5 text-right font-bold text-slate-900 dark:text-white">
                  {{ formatCurrency(c.body_json?.nilai_kontrak || c.endorsement?.rate || 0) }}
                </td>

                <!-- Status -->
                <td class="p-3.5">
                  <span
                    class="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    :class="{
                      'bg-slate-100 text-slate-600': c.status === 'draft',
                      'bg-amber-50 text-amber-700': c.status === 'menunggu_ttd',
                      'bg-emerald-50 text-emerald-700': c.status === 'ditandatangani',
                      'bg-rose-50 text-rose-700': c.status === 'dibatalkan',
                    }"
                  >
                    {{ c.status === 'ditandatangani' ? 'Ditandatangani (ACC)' : c.status.toUpperCase() }}
                  </span>
                </td>

                <!-- Actions -->
                <td class="p-3.5 text-right">
                  <div class="flex items-center justify-end space-x-1.5">
                    <!-- Preview & Print Button -->
                    <button
                      @click="openPreviewContract(c)"
                      title="Lihat Format Kop Surat Resmi & Cetak PDF"
                      class="px-2.5 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 rounded-lg font-bold text-[11px] flex items-center space-x-1"
                    >
                      <Eye class="w-3 h-3" />
                      <span>Cetak PDF</span>
                    </button>

                    <!-- Upload Signed File -->
                    <button
                      @click="openUploadSigned(c)"
                      title="Unggah Dokumen Bertanda Tangan"
                      class="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                    >
                      <Upload class="w-4 h-4" />
                    </button>

                    <!-- Edit -->
                    <button
                      @click="openEditContract(c)"
                      title="Edit Isi Dokumen"
                      class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100"
                    >
                      <Edit class="w-4 h-4" />
                    </button>

                    <!-- Delete -->
                    <button
                      @click="deleteContract(c.id)"
                      title="Hapus Dokumen"
                      class="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50"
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

    <!-- ======================================================== -->
    <!-- MODAL: ATUR JADWAL MEETING BARU / EDIT -->
    <!-- ======================================================== -->
    <div v-if="showMeetingModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <Calendar class="w-5 h-5 text-amber-600" />
            <h2 class="text-sm font-bold text-slate-900 dark:text-white">
              {{ isEditingMeeting ? 'Edit Jadwal Meeting Selebgram' : 'Atur Jadwal Meeting Selebgram Baru' }}
            </h2>
          </div>
          <button @click="showMeetingModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs">
          <!-- Pilih KOL -->
          <div>
            <label class="block font-semibold mb-1">Selebgram / KOL yang Diendorse *</label>
            <select v-model="meetingForm.kol_id" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs">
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
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs"
            />
          </div>

          <!-- Tanggal & Durasi -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Tanggal &amp; Waktu (WIB) *</label>
              <input
                v-model="meetingForm.meeting_date"
                type="datetime-local"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1">Durasi Meeting (Menit)</label>
              <input
                v-model.number="meetingForm.duration_minutes"
                type="number"
                min="15"
                step="15"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs"
              />
            </div>
          </div>

          <!-- Tipe Platform: Online / Offline -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Tipe Meeting</label>
              <select v-model="meetingForm.platform_type" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs">
                <option value="online">Online (Google Meet / Zoom)</option>
                <option value="offline">Offline (Tatap Muka / Kantor / Cafe)</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Status Meeting</label>
              <select v-model="meetingForm.status" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs font-semibold">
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
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs"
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
                class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border text-xs"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1">Peserta Eksternal (Selebgram &amp; Tim)</label>
              <input
                v-model="meetingForm.external_attendees"
                type="text"
                placeholder="Nama Selebgram & Manajer"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border text-xs"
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
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs"
            ></textarea>
          </div>
        </div>

        <div class="p-4 bg-slate-50 dark:bg-slate-800/40 border-t flex items-center justify-end space-x-2">
          <button @click="showMeetingModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold text-xs">
            Batal
          </button>
          <button
            @click="submitMeetingForm"
            :disabled="meetingSubmitting"
            class="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-xl font-bold text-xs shadow-xs"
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
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <div class="flex items-center justify-between pb-2 border-b">
          <div class="flex items-center space-x-2">
            <CheckCircle2 class="w-4 h-4 text-amber-600" />
            <h2 class="text-sm font-bold text-slate-900 dark:text-white">Notulen Hasil Meeting (Minutes of Meeting)</h2>
          </div>
          <button @click="showMoMModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div>
          <h3 class="font-bold text-slate-800 dark:text-slate-200">{{ momTarget?.title }}</h3>
          <p class="text-[11px] text-slate-400">Bersama: {{ momTarget?.kol?.name }} ({{ momTarget?.kol?.username }})</p>
        </div>

        <div>
          <label class="block font-semibold mb-1">Status Setelah Meeting</label>
          <select v-model="momStatus" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs font-semibold">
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
            class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs"
          ></textarea>
        </div>

        <div>
          <label class="block font-semibold mb-1">Tindak Lanjut / Action Items</label>
          <input
            v-model="momActionItems"
            type="text"
            placeholder="Contoh: Kirim sampel genteng klasik ke studio KOL, Buat draft SOW"
            class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border text-xs"
          />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showMoMModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button
            @click="submitMoM"
            :disabled="momSubmitting"
            class="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-xl font-bold shadow-xs"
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
      <div class="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[92vh]">
        <!-- Modal Header -->
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <FileText class="w-5 h-5 text-purple-600" />
            <div>
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">
                {{ contractBuilderMode === 'edit' ? 'Edit Dokumen' : 'Pembuat Dokumen Baru' }} — {{ contractForm.doc_type }}
              </h2>
              <p class="text-[11px] text-slate-400">Sesuaikan pasal, ruang lingkup, deliverables, dan termin pembayaran secara interaktif.</p>
            </div>
          </div>
          <button @click="showContractBuilderModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-6 overflow-y-auto space-y-6 text-xs">
          <!-- 1. Tipe Dokumen & Identitas -->
          <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border space-y-4">
            <div class="flex items-center justify-between">
              <span class="font-bold text-slate-800 dark:text-slate-200 text-xs">1. Identitas Dokumen &amp; Jenis Perjanjian</span>
              <div class="flex items-center space-x-2">
                <button
                  type="button"
                  @click="switchDocType('MOU')"
                  :class="contractForm.doc_type === 'MOU' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'"
                  class="px-3 py-1 rounded-lg font-bold border text-xs"
                >
                  MOU (Nota Kesepahaman)
                </button>
                <button
                  type="button"
                  @click="switchDocType('SOW')"
                  :class="contractForm.doc_type === 'SOW' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'"
                  class="px-3 py-1 rounded-lg font-bold border text-xs"
                >
                  SOW (Scope of Work)
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label class="block font-semibold mb-1">Nomor Dokumen (Opsional Auto)</label>
                <input
                  v-model="contractForm.doc_number"
                  type="text"
                  placeholder="Auto-generate jika kosong"
                  class="w-full bg-white dark:bg-slate-800 p-2 rounded-xl border text-xs font-mono"
                />
              </div>
              <div class="md:col-span-2">
                <label class="block font-semibold mb-1">Judul Dokumen Perjanjian *</label>
                <input
                  v-model="contractForm.title"
                  type="text"
                  class="w-full bg-white dark:bg-slate-800 p-2 rounded-xl border text-xs font-bold"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label class="block font-semibold mb-1">Pilih Selebgram / KOL Penerima *</label>
                <select
                  v-model="contractForm.kol_id"
                  @change="onKolChangedInContract"
                  class="w-full bg-white dark:bg-slate-800 p-2 rounded-xl border text-xs font-semibold"
                >
                  <option v-for="k in kols" :key="k.id" :value="k.id">
                    {{ k.name }} (@{{ k.username }})
                  </option>
                </select>
              </div>
              <div>
                <label class="block font-semibold mb-1">Tanggal Mulai (Efektif)</label>
                <input v-model="contractForm.effective_date" type="date" class="w-full bg-white dark:bg-slate-800 p-2 rounded-xl border text-xs" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Tanggal Berakhir</label>
                <input v-model="contractForm.end_date" type="date" class="w-full bg-white dark:bg-slate-800 p-2 rounded-xl border text-xs" />
              </div>
            </div>
          </div>

          <!-- 2. Pihak Pertama & Pihak Kedua -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Pihak 1 -->
            <div class="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border space-y-2.5">
              <span class="font-bold text-slate-800 dark:text-slate-200">Pihak Pertama (Perusahaan)</span>
              <div>
                <label class="block text-[11px] font-semibold text-slate-500">Nama Badan Usaha</label>
                <input v-model="contractForm.first_party.nama_pt" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs" />
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500">Nama Perwakilan</label>
                  <input v-model="contractForm.first_party.perwakilan" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs" />
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500">Jabatan</label>
                  <input v-model="contractForm.first_party.jabatan" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-500">Alamat Kantor</label>
                <input v-model="contractForm.first_party.alamat" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs" />
              </div>
            </div>

            <!-- Pihak 2 -->
            <div class="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border space-y-2.5">
              <span class="font-bold text-slate-800 dark:text-slate-200">Pihak Kedua (Selebgram / KOL)</span>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500">Nama Lengkap (KTP)</label>
                  <input v-model="contractForm.second_party.nama" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs" />
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500">Username Akun</label>
                  <input v-model="contractForm.second_party.username" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500">No. NIK / NPWP</label>
                  <input v-model="contractForm.second_party.nik_npwp" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs" />
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-500">No. Kontak / WA</label>
                  <input v-model="contractForm.second_party.kontak" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-500">Rekening Bank Pencairan</label>
                <input v-model="contractForm.second_party.rekening" type="text" class="w-full bg-white dark:bg-slate-800 p-1.5 rounded-lg border text-xs font-mono" />
              </div>
            </div>
          </div>

          <!-- 3. Deliverables & Nilai Kontrak -->
          <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border space-y-3">
            <div class="flex items-center justify-between">
              <span class="font-bold text-slate-800 dark:text-slate-200">2. Rincian Deliverables &amp; Nilai Kontrak</span>
              <button
                type="button"
                @click="addContractDeliverable"
                class="px-2.5 py-1 bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 font-bold border rounded-lg text-xs"
              >
                + Tambah Deliverable
              </button>
            </div>

            <div class="space-y-2">
              <div
                v-for="(d, idx) in contractForm.deliverables"
                :key="idx"
                class="p-2.5 bg-white dark:bg-slate-800 rounded-xl border grid grid-cols-12 gap-2 items-center"
              >
                <div class="col-span-3">
                  <input v-model="d.format" type="text" placeholder="Format" class="w-full p-1.5 rounded border text-xs font-semibold" />
                </div>
                <div class="col-span-2">
                  <select v-model="d.platform" class="w-full p-1.5 rounded border text-xs">
                    <option value="Instagram">Instagram</option>
                    <option value="TikTok">TikTok</option>
                    <option value="YouTube">YouTube</option>
                  </select>
                </div>
                <div class="col-span-2">
                  <input v-model.number="d.qty" @input="recalcContractValues" type="number" min="1" placeholder="Qty" class="w-full p-1.5 rounded border text-xs text-center" />
                </div>
                <div class="col-span-2">
                  <input v-model.number="d.unit_price" @input="recalcContractValues" type="number" step="500000" placeholder="Harga" class="w-full p-1.5 rounded border text-xs text-right" />
                </div>
                <div class="col-span-2">
                  <span class="text-xs font-bold text-slate-800 dark:text-slate-200">{{ formatCurrency(d.qty * d.unit_price) }}</span>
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
                <span class="text-base font-bold text-emerald-600">{{ formatCurrency(contractForm.diterima_kol) }}</span>
              </div>
            </div>
          </div>

          <!-- 4. Klausul & Pasal-Pasal Perjanjian (Editable) -->
          <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border space-y-3">
            <div class="flex items-center justify-between">
              <span class="font-bold text-slate-800 dark:text-slate-200">3. Klausul &amp; Pasal-Pasal Hukum Perjanjian</span>
              <button
                type="button"
                @click="addPasal"
                class="px-2.5 py-1 bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 font-bold border rounded-lg text-xs"
              >
                + Tambah Pasal Baru
              </button>
            </div>

            <div class="space-y-4">
              <div
                v-for="(pasal, pIdx) in contractForm.klausul_pasal"
                :key="pIdx"
                class="p-3 bg-white dark:bg-slate-800 rounded-xl border space-y-2"
              >
                <div class="flex items-center justify-between">
                  <input
                    v-model="pasal.judul"
                    type="text"
                    class="font-bold text-slate-900 dark:text-white p-1 rounded border text-xs w-2/3"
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
                      class="flex-1 p-1 rounded border text-xs text-slate-700 dark:text-slate-300"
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
          <div class="text-[11px] text-slate-500">
            Klausul hukum dapat diedit langsung sebelum diterbitkan.
          </div>
          <div class="flex items-center space-x-2">
            <button @click="showContractBuilderModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold text-xs">
              Batal
            </button>
            <button
              @click="submitContractBuilder"
              :disabled="contractBuilderSubmitting"
              class="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-xl font-bold text-xs shadow-xs"
            >
              {{ contractBuilderSubmitting ? 'Menyimpan...' : (contractBuilderMode === 'edit' ? 'Perbarui Dokumen' : 'Terbitkan Dokumen ' + contractForm.doc_type) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: FORMAL KOP SURAT LETTERHEAD PREVIEW & PRINT (A4) -->
    <!-- ======================================================== -->
    <div v-if="showContractPreviewModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div class="bg-white text-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        <!-- Action Bar at Top (Hidden on Print) -->
        <div class="print:hidden p-4 bg-slate-800 text-white flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <FileText class="w-4 h-4 text-purple-400" />
            <span class="font-bold text-xs">Pratinjau Kop Surat Resmi &amp; Format Cetak A4</span>
          </div>

          <div class="flex items-center space-x-2">
            <button
              @click="printDocument"
              class="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-xs"
            >
              <Printer class="w-3.5 h-3.5" />
              <span>Cetak / Simpan PDF (A4)</span>
            </button>
            <button @click="showContractPreviewModal = false" class="p-1.5 rounded-lg hover:bg-slate-700">
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Document Sheet (Styled for Letterhead & Print) -->
        <div id="printable-contract" class="p-8 md:p-12 overflow-y-auto space-y-6 text-xs text-slate-900 font-serif leading-relaxed bg-white">
          <!-- Kop Surat Resmi PT Kencana Maju Bersama -->
          <div class="border-b-4 border-double border-slate-900 pb-4 flex items-center justify-between">
            <div class="space-y-1">
              <h1 class="text-xl font-black tracking-wider text-[#E30613] font-sans">PT KENCANA MAJU BERSAMA</h1>
              <p class="text-[11px] font-sans text-slate-600 leading-tight">
                Head Office: Jl. Bubutan No. 127, Alun-Alun Contong, Bubutan, Surabaya, Jawa Timur 60174<br />
                Telp: (031) 5345678 | Email: legal@kencana.org | Website: www.kencana.org
              </p>
            </div>
            <div class="text-right font-sans">
              <span class="px-3 py-1 rounded bg-slate-100 font-bold text-xs font-mono border">
                {{ previewContract?.doc_type }}
              </span>
            </div>
          </div>

          <!-- Document Title & Number -->
          <div class="text-center space-y-1 pt-2">
            <h2 class="text-sm font-bold uppercase underline tracking-wide">
              {{ previewContract?.body_json?.title || ('SURAT PERJANJIAN KERJA SAMA ' + previewContract?.doc_type) }}
            </h2>
            <p class="text-xs font-mono font-semibold text-slate-700">
              Nomor: {{ previewContract?.doc_number }}
            </p>
          </div>

          <!-- Opening Paragraph -->
          <p class="text-justify text-xs">
            Pada hari ini, <strong>{{ new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }}</strong>, bertempat di Surabaya, telah dibuat dan disepakati perjanjian kerja sama endorsement konten digital oleh dan antara pihak-pihak di bawah ini:
          </p>

          <!-- Para Pihak -->
          <div class="space-y-3 text-xs pl-4 border-l-2 border-slate-300">
            <div>
              <strong>1. {{ previewContract?.body_json?.pihak_pertama?.nama_pt || 'PT KENCANA MAJU BERSAMA' }}</strong>, beralamat di {{ previewContract?.body_json?.pihak_pertama?.alamat || 'Surabaya' }}, dalam hal ini diwakili oleh <strong>{{ previewContract?.body_json?.pihak_pertama?.perwakilan || 'David Santoso' }}</strong> selaku {{ previewContract?.body_json?.pihak_pertama?.jabatan || 'Head of Marketing' }}, bertindak untuk dan atas nama perseroan, selanjutnya disebut sebagai <strong>PIHAK PERTAMA</strong>.
            </div>
            <div>
              <strong>2. {{ previewContract?.body_json?.pihak_kedua?.nama || previewContract?.kol?.name }}</strong>, pemilik akun media sosial <strong>@{{ previewContract?.body_json?.pihak_kedua?.username || previewContract?.kol?.username }}</strong>, NIK/NPWP: {{ previewContract?.body_json?.pihak_kedua?.nik_npwp || '-' }}, kontak: {{ previewContract?.body_json?.pihak_kedua?.kontak || '-' }}, selanjutnya disebut sebagai <strong>PIHAK KEDUA</strong>.
            </div>
          </div>

          <p class="text-xs text-justify">
            Kedua belah pihak sepakat mengikatkan diri dalam perjanjian kerja sama kampanye promosi digital <em>"{{ previewContract?.body_json?.kampanye || 'Kencana Baja Ringan SNI' }}"</em> dengan ketentuan dan pasal-pasal sebagai berikut:
          </p>

          <!-- Deliverables Table -->
          <div class="space-y-1.5 font-sans">
            <h4 class="font-bold text-xs uppercase font-serif">Lampiran Ruang Lingkup Deliverables Konten:</h4>
            <table class="w-full text-left text-xs border border-slate-300">
              <thead class="bg-slate-100 font-semibold border-b">
                <tr>
                  <th class="p-2 border-r">Format Konten</th>
                  <th class="p-2 border-r">Platform</th>
                  <th class="p-2 border-r text-center">Jumlah (Qty)</th>
                  <th class="p-2 border-r text-right">Harga Satuan</th>
                  <th class="p-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="(deliv, dIdx) in (previewContract?.body_json?.deliverables || [])" :key="dIdx">
                  <td class="p-2 border-r font-medium">{{ deliv.format }}</td>
                  <td class="p-2 border-r">{{ deliv.platform }}</td>
                  <td class="p-2 border-r text-center">{{ deliv.qty }}</td>
                  <td class="p-2 border-r text-right">{{ formatCurrency(deliv.unit_price) }}</td>
                  <td class="p-2 text-right font-bold">{{ formatCurrency(deliv.qty * deliv.unit_price) }}</td>
                </tr>
                <tr class="bg-slate-50 font-bold">
                  <td colspan="4" class="p-2 border-r text-right">Total Nilai Perjanjian:</td>
                  <td class="p-2 text-right">{{ formatCurrency(previewContract?.body_json?.nilai_kontrak || 0) }}</td>
                </tr>
                <tr class="bg-slate-50 text-[11px]">
                  <td colspan="4" class="p-2 border-r text-right">Status Pajak &amp; Net Diterima KOL:</td>
                  <td class="p-2 text-right text-emerald-700 font-bold">
                    {{ formatCurrency(previewContract?.body_json?.diterima_kol || previewContract?.body_json?.nilai_kontrak || 0) }} ({{ previewContract?.body_json?.status_pajak?.toUpperCase() }})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pasal-Pasal Perjanjian -->
          <div class="space-y-4 pt-2">
            <div
              v-for="(pasal, pIdx) in (previewContract?.body_json?.klausul_pasal || [])"
              :key="pIdx"
              class="space-y-1.5"
            >
              <h4 class="font-bold uppercase text-xs tracking-wide">{{ pasal.judul }}</h4>
              <ol class="list-decimal list-inside space-y-1 pl-2 text-xs text-justify">
                <li v-for="(poin, ptIdx) in pasal.poin" :key="ptIdx">{{ poin }}</li>
              </ol>
            </div>
          </div>

          <!-- Termin Pembayaran -->
          <div v-if="previewContract?.body_json?.termin_pembayaran?.length" class="space-y-2 pt-2 font-sans">
            <h4 class="font-bold text-xs uppercase font-serif">Skema Termin Pembayaran:</h4>
            <div class="grid grid-cols-2 gap-3 text-xs">
              <div
                v-for="(term, tIdx) in previewContract?.body_json?.termin_pembayaran"
                :key="tIdx"
                class="p-2.5 bg-slate-50 rounded border space-y-1"
              >
                <div class="flex justify-between font-bold">
                  <span>{{ term.nama }} ({{ term.persen }}%)</span>
                  <span>{{ formatCurrency(term.nominal) }}</span>
                </div>
                <p class="text-[10.5px] text-slate-600">{{ term.syarat }}</p>
              </div>
            </div>
          </div>

          <!-- Kolom Tanda Tangan Para Pihak -->
          <div class="pt-8 grid grid-cols-2 gap-8 text-center font-sans text-xs">
            <!-- Pihak 1 -->
            <div class="space-y-16">
              <div>
                <p class="font-bold">PIHAK PERTAMA</p>
                <p class="text-[11px] text-slate-500">PT Kencana Maju Bersama</p>
              </div>
              <div>
                <p class="font-bold underline">{{ previewContract?.body_json?.pihak_pertama?.perwakilan || 'David Santoso' }}</p>
                <p class="text-[10px] text-slate-500">{{ previewContract?.body_json?.pihak_pertama?.jabatan || 'Head of Marketing' }}</p>
              </div>
            </div>

            <!-- Pihak 2 with Materai Box -->
            <div class="space-y-6">
              <div>
                <p class="font-bold">PIHAK KEDUA</p>
                <p class="text-[11px] text-slate-500">KOL / Selebgram</p>
              </div>
              <div class="mx-auto w-24 h-14 border border-dashed border-slate-400 rounded flex items-center justify-center text-[9px] text-slate-400 font-mono">
                [ Materai 10.000 ]
              </div>
              <div>
                <p class="font-bold underline">{{ previewContract?.body_json?.pihak_kedua?.nama || previewContract?.kol?.name }}</p>
                <p class="text-[10px] text-slate-500">@{{ previewContract?.body_json?.pihak_kedua?.username || previewContract?.kol?.username }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: UPLOAD SIGNED DOCUMENT FILE -->
    <!-- ======================================================== -->
    <div v-if="showUploadSignedModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <div class="flex items-center justify-between pb-2 border-b">
          <div class="flex items-center space-x-2">
            <Upload class="w-4 h-4 text-emerald-600" />
            <h2 class="text-sm font-bold text-slate-900 dark:text-white">Unggah Dokumen Bertanda Tangan</h2>
          </div>
          <button @click="showUploadSignedModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div>
          <span class="font-bold text-slate-800 dark:text-slate-200 font-mono">{{ uploadSignedTarget?.doc_number }}</span>
          <p class="text-[11px] text-slate-500">Unggah file scan atau PDF dokumen yang telah ditandatangani basah / digital bermaterai.</p>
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
          <button @click="showUploadSignedModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button
            @click="submitUploadSignedFile"
            :disabled="uploadSignedSubmitting"
            class="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl font-bold shadow-xs"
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
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div class="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white">Form Rencana Endorsement KOL Baru</h2>
          <button @click="showCreatePlanModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Pilih KOL / Selebgram *</label>
              <select v-model="planForm.kol_id" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
                <option v-for="k in kols" :key="k.id" :value="k.id">
                  {{ k.name }} (@{{ k.username }}) — {{ k.platform }}
                </option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Kategori Produk</label>
              <input v-model="planForm.product_category" type="text" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Bulan</label>
              <input v-model="planForm.month" type="month" class="w-full bg-slate-50 p-2 rounded-xl border text-xs" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Minggu (Week)</label>
              <select v-model="planForm.week" class="w-full bg-slate-50 p-2 rounded-xl border text-xs">
                <option value="Week 1">Week 1</option>
                <option value="Week 2">Week 2</option>
                <option value="Week 3">Week 3</option>
                <option value="Week 4">Week 4</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1">Objective / Target Kampanye *</label>
            <input v-model="planForm.objective" type="text" placeholder="Contoh: Brand awareness produk genteng metal pasir untuk renovasi" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
          </div>

          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="font-semibold">Deliverables Konten</label>
              <button type="button" @click="addDeliverable" class="text-purple-600 font-bold hover:underline">+ Tambah Format</button>
            </div>
            <div class="space-y-2">
              <div v-for="(d, idx) in planForm.deliverables" :key="idx" class="flex items-center space-x-2">
                <select v-model="d.platform" class="bg-slate-50 p-2 rounded-lg border text-xs">
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                  <option value="youtube">YouTube</option>
                </select>
                <input v-model="d.format" type="text" placeholder="Format (Reels, Story)" class="bg-slate-50 p-2 rounded-lg border text-xs flex-1" />
                <input v-model.number="d.qty" @input="recalcRate" type="number" min="1" class="bg-slate-50 p-2 rounded-lg border text-xs w-16 text-center" />
                <input v-model.number="d.unit_price" @input="recalcRate" type="number" step="500000" class="bg-slate-50 p-2 rounded-lg border text-xs w-32 text-right" />
                <button type="button" @click="removeDeliverable(idx)" class="text-rose-500 p-1"><X class="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label class="block font-semibold mb-1">Status Pajak PPh 2.5%</label>
              <select v-model="planForm.tax_status" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
                <option value="include">Include (Dipotong Fee)</option>
                <option value="exclude">Exclude (Ditanggung PT)</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Total Rate yang Disepakati</label>
              <input v-model.number="planForm.rate" type="number" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs font-bold" />
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1">Brief Singkat Konten</label>
            <textarea v-model="planForm.brief" rows="3" placeholder="Pesan utama yang harus disampaikan KOL..." class="w-full bg-slate-50 p-2 rounded-xl border text-xs"></textarea>
          </div>
        </div>

        <div class="p-4 bg-slate-50 border-t flex justify-end space-x-2">
          <button @click="showCreatePlanModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button @click="submitCreatePlan" :disabled="createPlanSubmitting" class="bg-[#E30613] text-white px-5 py-2 rounded-xl font-semibold">
            {{ createPlanSubmitting ? 'Menyimpan...' : 'Simpan Rencana' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: SCREENING KOL -->
    <!-- ======================================================== -->
    <div v-if="showScreenModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-bold text-slate-900 flex items-center space-x-2">
          <Award class="w-4 h-4 text-blue-600" />
          <span>Screening &amp; Scoring Otomatis — {{ screenTarget?.kol?.name }}</span>
        </h2>
        <p class="text-slate-500 text-[11px]">
          Sistem akan menghitung ER aktual, estimasi CPE terhadap benchmark Kencana (Rp 3.200), dan skor kelayakan (0-100).
        </p>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Followers Akun</label>
            <input v-model.number="screenForm.followers" type="number" class="w-full bg-slate-50 p-2 rounded-xl border text-xs" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Rata-rata Views / Post</label>
            <input v-model.number="screenForm.avg_views" type="number" class="w-full bg-slate-50 p-2 rounded-xl border text-xs font-bold" />
          </div>
        </div>

        <div class="grid grid-cols-4 gap-2">
          <div>
            <label class="block text-[10px] font-semibold mb-1">Avg Likes</label>
            <input v-model.number="screenForm.avg_likes" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Avg Comments</label>
            <input v-model.number="screenForm.avg_comments" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Avg Shares</label>
            <input v-model.number="screenForm.avg_shares" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Avg Saves</label>
            <input v-model.number="screenForm.avg_saves" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs" />
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1">Keputusan Akhir Analyst</label>
          <select v-model="screenForm.decision" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs font-semibold">
            <option value="layak">Layak Diendorse (Skor &ge; 70)</option>
            <option value="pertimbangkan">Pertimbangkan (Skor 50 - 69)</option>
            <option value="tidak_layak">Tidak Layak (Skor &lt; 50)</option>
          </select>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showScreenModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button @click="submitScreening" :disabled="screenSubmitting" class="bg-blue-600 text-white px-5 py-2 rounded-xl font-semibold">
            {{ screenSubmitting ? 'Memproses...' : 'Jalankan Scoring' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: CATAT PEMBAYARAN -->
    <!-- ======================================================== -->
    <div v-if="showPaymentModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl border shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-bold text-slate-900 flex items-center space-x-2">
          <CreditCard class="w-4 h-4 text-amber-600" />
          <span>Catat Pembayaran Endorsement</span>
        </h2>

        <div>
          <label class="block font-semibold mb-1">Penerima &amp; Rekening</label>
          <p class="font-bold text-slate-800">{{ paymentTarget?.kol?.name }} ({{ paymentTarget?.kol?.payment_account || 'BCA' }})</p>
        </div>

        <div>
          <label class="block font-semibold mb-1">Termin Pembayaran</label>
          <select v-model="paymentForm.payment_term" class="w-full bg-slate-50 p-2 rounded-xl border text-xs">
            <option value="DP 50%">DP 50%</option>
            <option value="Pelunasan">Pelunasan</option>
            <option value="Full 100%">Full 100%</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Nominal Bayar</label>
            <input v-model.number="paymentForm.amount" type="number" class="w-full bg-slate-50 p-2 rounded-xl border text-xs font-bold" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Tanggal Transfer</label>
            <input v-model="paymentForm.paid_at" type="date" class="w-full bg-slate-50 p-2 rounded-xl border text-xs" />
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1">Upload Bukti Transfer</label>
          <input type="file" @change="(e: any) => paymentProofFile = e.target.files[0]" class="w-full text-xs" />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showPaymentModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button @click="submitPayment" :disabled="paymentSubmitting" class="bg-amber-600 text-white px-5 py-2 rounded-xl font-semibold">
            {{ paymentSubmitting ? 'Menyimpan...' : 'Konfirmasi Bayar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: POST INSIGHT -->
    <!-- ======================================================== -->
    <div v-if="showInsightModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-bold text-slate-900 flex items-center space-x-2">
          <Flame class="w-4 h-4 text-rose-600" />
          <span>Input Insight Postingan Tayang — {{ insightTarget?.kol?.name }}</span>
        </h2>

        <div>
          <label class="block font-semibold mb-1">Link URL Postingan Tayang *</label>
          <input v-model="insightForm.post_url" type="url" placeholder="https://instagram.com/reel/..." class="w-full bg-slate-50 p-2 rounded-xl border text-xs" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Tanggal Tayang</label>
            <input v-model="insightForm.posted_at" type="date" class="w-full bg-slate-50 p-2 rounded-xl border text-xs" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Total Views Aktual *</label>
            <input v-model.number="insightForm.views" type="number" class="w-full bg-slate-50 p-2 rounded-xl border text-xs font-bold" />
          </div>
        </div>

        <div class="grid grid-cols-4 gap-2">
          <div>
            <label class="block text-[10px] font-semibold mb-1">Likes</label>
            <input v-model.number="insightForm.likes" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Comments</label>
            <input v-model.number="insightForm.comments" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Shares</label>
            <input v-model.number="insightForm.shares" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold mb-1">Saves</label>
            <input v-model.number="insightForm.saves" type="number" class="w-full bg-slate-50 p-1.5 rounded-lg border text-xs" />
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showInsightModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button @click="submitPostInsight" class="bg-rose-600 text-white px-5 py-2 rounded-xl font-semibold">
            Simpan Insight &amp; Hitung CPE
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL: EVALUASI IMPACT -->
    <!-- ======================================================== -->
    <div v-if="showImpactModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-bold text-slate-900 flex items-center space-x-2">
          <CheckCircle2 class="w-4 h-4 text-emerald-600" />
          <span>Evaluasi Dampak bagi Perusahaan</span>
        </h2>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Followers Akun Sebelum Tayang</label>
            <input v-model.number="impactForm.followers_before" type="number" class="w-full bg-slate-50 p-2 rounded-xl border text-xs" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Followers Akun Setelah Tayang</label>
            <input v-model.number="impactForm.followers_after" type="number" class="w-full bg-slate-50 p-2 rounded-xl border text-xs" />
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1">Kenaikan Kunjungan Profil (Profile Visit)</label>
          <input v-model.number="impactForm.profile_visit_delta" type="number" class="w-full bg-slate-50 p-2 rounded-xl border text-xs" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Tingkat Impact</label>
            <select v-model="impactForm.impact_level" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
              <option value="tinggi">Tinggi</option>
              <option value="sedang">Sedang</option>
              <option value="rendah">Rendah</option>
              <option value="tidak_ada">Tidak Ada Dampak</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Rekomendasi Kerja Sama Berikutnya</label>
            <select v-model="impactForm.recommendation" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs font-semibold">
              <option value="kolaborasi_lagi">Kolaborasi Lagi</option>
              <option value="evaluasi_ulang">Evaluasi Ulang</option>
              <option value="stop">Stop / Tidak Lanjut</option>
            </select>
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showImpactModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button @click="submitImpact" class="bg-emerald-600 text-white px-5 py-2 rounded-xl font-semibold">
            Simpan Evaluasi Dampak
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@media print {
  /* Sembunyikan elemen non-dokumen saat cetak */
  body * {
    visibility: hidden;
  }
  #printable-contract, #printable-contract * {
    visibility: visible;
  }
  #printable-contract {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    margin: 0;
    padding: 1.5cm;
    font-size: 11pt !important;
    line-height: 1.6 !important;
    background: white !important;
    color: black !important;
  }
}
</style>
