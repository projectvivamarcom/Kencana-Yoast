export type EventArea = 'Indonesia Barat' | 'Indonesia Timur'
export type StaffSlot = 'Staff Event 1' | 'Staff Event 2'
export type BranchTier = 'A' | 'B' | 'C'
export type EventFormat = 'Hadir Staff' | 'Event Kit'
export type BrdEventType =
  | 'Gathering Customer'
  | 'Exhibition/Pameran'
  | 'Sponsorship'
  | 'Corporate Social Responsibility (CSR)'
  | 'Event Media'

export type EventStatusV2 =
  | 'Draft'
  | 'Submitted'
  | 'Review'
  | 'Revision Required'
  | 'Approved'
  | 'Rejected'
  | 'Preparation'
  | 'Ready'
  | 'In Progress'
  | 'Completed'
  | 'Evaluation'
  | 'Closed'
  | 'Cancelled'

export type BudgetCategoryKey =
  | 'venue'
  | 'konsumsi'
  | 'benefit'
  | 'perlengkapan'
  | 'dekorasi_branding'
  | 'transportasi'
  | 'dokumentasi'
  | 'lainnya'

export interface BudgetItemV2 {
  category: BudgetCategoryKey
  label: string
  proposed: number
  approved: number
  actual: number
  receiptNote?: string
}

export interface ChecklistItemV2 {
  id: string
  activity: string
  pic: string
  deadline: string
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed'
  note?: string
}

export interface SurveyResponseV2 {
  id: number
  respondentName: string
  organization: string
  occupation: string
  awarenessBefore: number
  awarenessAfter: number
  relationshipScore: number
  brandRecall: string
  mostInterestingProduct: string
  submittedAt: string
}

export interface AuditLogV2 {
  id: string
  timestamp: string
  actor: string
  role: string
  fromStatus: EventStatusV2 | '-'
  toStatus: EventStatusV2
  note: string
}

export interface BranchV2 {
  no: number
  code: string
  name: string
  area: EventArea
  staffSlot: StaffSlot
  cluster: string
  tier: BranchTier
  kacab: string
  inCurrentDb: boolean
  dbNote?: string
}

export interface EventV2 {
  id: number
  code: string
  name: string
  slug: string
  eventType: BrdEventType
  format: EventFormat
  branchNo: number
  branchName: string
  area: EventArea
  staffSlot: StaffSlot
  cluster: string
  branchTier: BranchTier
  effectiveKpiTier: BranchTier
  location: string
  date: string // YYYY-MM-DD
  timeRange: string
  goal: string
  products: string[]
  picName: string
  targetParticipants: number
  targetCustomers: number
  targetLeads: number
  proposalPdfName: string
  status: EventStatusV2
  budgets: BudgetItemV2[]
  checklist: ChecklistItemV2[]
  execution: {
    invitationsSent: number
    confirmedParticipants: number
    actualParticipants: number
    newParticipants: number
    existingCustomers: number
    dayHOrders: number
    totalLeads: number
    contactedLeads: number
    qualifiedLeads: number
    hotLeads: number
    wonOrders30d: number
    revenue30d: number
    reportSubmittedAt?: string
    summary: string
    obstacles: string
    recommendations: string
    photosCount: number
  }
  survey: {
    enabled: boolean
    surveyUrl: string
    minRequired: number
    responses: SurveyResponseV2[]
  }
  auditTrail: AuditLogV2[]
}

export const BUDGET_CATEGORIES: Array<{ key: BudgetCategoryKey; label: string }> = [
  { key: 'venue', label: 'Venue & Sewa Lokasi' },
  { key: 'konsumsi', label: 'Konsumsi' },
  { key: 'benefit', label: 'Benefit & Merchandise' },
  { key: 'perlengkapan', label: 'Perlengkapan' },
  { key: 'dekorasi_branding', label: 'Dekorasi & Branding' },
  { key: 'transportasi', label: 'Transportasi & Akomodasi' },
  { key: 'dokumentasi', label: 'Dokumentasi' },
  { key: 'lainnya', label: 'Lainnya' },
]

export const EVENT_TYPES_V2: BrdEventType[] = [
  'Gathering Customer',
  'Exhibition/Pameran',
  'Sponsorship',
  'Corporate Social Responsibility (CSR)',
  'Event Media',
]

export const EVENT_STATUS_FLOW: EventStatusV2[] = [
  'Draft',
  'Submitted',
  'Review',
  'Revision Required',
  'Approved',
  'Rejected',
  'Preparation',
  'Ready',
  'In Progress',
  'Completed',
  'Evaluation',
  'Closed',
  'Cancelled',
]

export interface TierKpiTarget {
  tier: BranchTier
  label: string
  staffVisitsPerYear: string
  formatDescription: string
  pesertaHadir: number
  leadsValid: number
  leadsHot: number
  pesertaBaru: number
  orderHariH: number
  transaksi30Hari: number
  batasFollowUpHari: number
  omzetBiayaRatio: number
  batasLaporanHariKerja: number
}

export const TIER_KPI_TARGETS: Record<BranchTier, TierKpiTarget> = {
  A: {
    tier: 'A',
    label: 'Tier A (Hub / Kota Besar)',
    staffVisitsPerYear: '4x setahun',
    formatDescription: 'Event besar (expo, customer gathering, pameran); staff menjadi PIC lapangan',
    pesertaHadir: 120,
    leadsValid: 72,
    leadsHot: 15,
    pesertaBaru: 36,
    orderHariH: 12,
    transaksi30Hari: 11,
    batasFollowUpHari: 3,
    omzetBiayaRatio: 5,
    batasLaporanHariKerja: 2,
  },
  B: {
    tier: 'B',
    label: 'Tier B (Cabang Menengah)',
    staffVisitsPerYear: '2x setahun',
    formatDescription: 'Roadshow / demo; di 2 kuartal lain cabang jalan sendiri dengan Event Kit',
    pesertaHadir: 50,
    leadsValid: 30,
    leadsHot: 6,
    pesertaBaru: 15,
    orderHariH: 4,
    transaksi30Hari: 5,
    batasFollowUpHari: 3,
    omzetBiayaRatio: 5,
    batasLaporanHariKerja: 2,
  },
  C: {
    tier: 'C',
    label: 'Tier C / Event Kit',
    staffVisitsPerYear: '1x setahun',
    formatDescription: 'Event Kit mandiri oleh cabang; staff brief & pantau online (Target Event Kit = Tier C)',
    pesertaHadir: 20,
    leadsValid: 10,
    leadsHot: 2,
    pesertaBaru: 4,
    orderHariH: 1,
    transaksi30Hari: 1,
    batasFollowUpHari: 3,
    omzetBiayaRatio: 3,
    batasLaporanHariKerja: 2,
  },
}

export const ANNUAL_STAFF_TARGETS_2027 = [
  {
    staff: 'Staff Event 1 - Barat',
    area: 'Indonesia Barat' as EventArea,
    branchesCount: 30,
    totalEvent: 120,
    peserta: 7520,
    leads: 4408,
    leadsHot: 908,
    orderHariH: 676,
    transaksi30Hari: 656,
  },
  {
    staff: 'Staff Event 2 - Timur',
    area: 'Indonesia Timur' as EventArea,
    branchesCount: 29,
    totalEvent: 116,
    peserta: 6580,
    leads: 3832,
    leadsHot: 788,
    orderHariH: 578,
    transaksi30Hari: 564,
  },
]

// 59 Cabang resmi sesuai Lampiran A BRD v1.3 & PDF Pembagian Cabang per Staff Event
export const BRANCHES_V2: BranchV2[] = [
  // STAFF 1 - INDONESIA BARAT (30 Cabang)
  { no: 1, code: 'KMB-JKT', name: 'JAKARTA', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B1 Jabodetabek', tier: 'A', kacab: 'Kacab Jakarta', inCurrentDb: true },
  { no: 2, code: 'KMB-BGR', name: 'BOGOR', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B1 Jabodetabek', tier: 'A', kacab: 'Kacab Bogor', inCurrentDb: true },
  { no: 3, code: 'KMB-BKS', name: 'BEKASI', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B1 Jabodetabek', tier: 'A', kacab: 'Kacab Bekasi', inCurrentDb: true },
  { no: 4, code: 'KMB-TGR', name: 'TANGERANG', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B1 Jabodetabek', tier: 'A', kacab: 'Kacab Tangerang', inCurrentDb: true },
  { no: 5, code: 'KMB-BDG', name: 'BANDUNG', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B2 Priangan & Cirebon', tier: 'A', kacab: 'Kacab Bandung', inCurrentDb: true },
  { no: 6, code: 'KMB-PWK', name: 'PURWAKARTA', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B2 Priangan & Cirebon', tier: 'B', kacab: 'Kacab Purwakarta', inCurrentDb: true },
  { no: 7, code: 'KMB-TSM', name: 'TASIKMALAYA', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B2 Priangan & Cirebon', tier: 'B', kacab: 'Kacab Tasikmalaya', inCurrentDb: true },
  { no: 8, code: 'KMB-CRB', name: 'CIREBON', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B2 Priangan & Cirebon', tier: 'B', kacab: 'Kacab Cirebon', inCurrentDb: true, dbNote: 'Di DB lama ada Cirebon & Cirebon DC' },
  { no: 9, code: 'KMB-TGL', name: 'TEGAL', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B3 Pantura Jateng', tier: 'B', kacab: 'Kacab Tegal', inCurrentDb: true },
  { no: 10, code: 'KMB-PKL', name: 'PEKALONGAN', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B3 Pantura Jateng', tier: 'B', kacab: 'Kacab Pekalongan', inCurrentDb: true },
  { no: 11, code: 'KMB-SMG', name: 'SEMARANG', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B3 Pantura Jateng', tier: 'A', kacab: 'Kacab Semarang', inCurrentDb: true, dbNote: 'Di DB lama ada Semarang & Semarang DC' },
  { no: 12, code: 'KMB-KDS', name: 'KUDUS', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B3 Pantura Jateng', tier: 'B', kacab: 'Kacab Kudus', inCurrentDb: true },
  { no: 13, code: 'KMB-PTI', name: 'PATI', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B3 Pantura Jateng', tier: 'C', kacab: 'Kacab Pati', inCurrentDb: true },
  { no: 14, code: 'KMB-PWD', name: 'PURWODADI', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B3 Pantura Jateng', tier: 'C', kacab: 'Kacab Purwodadi', inCurrentDb: true },
  { no: 15, code: 'KMB-PWT', name: 'PURWOKERTO', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B4 Jateng Selatan & Solo Raya', tier: 'B', kacab: 'Kacab Purwokerto', inCurrentDb: true },
  { no: 16, code: 'KMB-CLP', name: 'CILACAP', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B4 Jateng Selatan & Solo Raya', tier: 'C', kacab: 'Kacab Cilacap', inCurrentDb: true },
  { no: 17, code: 'KMB-KBM', name: 'KEBUMEN', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B4 Jateng Selatan & Solo Raya', tier: 'C', kacab: 'Kacab Kebumen', inCurrentDb: true },
  { no: 18, code: 'KMB-YGY', name: 'YOGYAKARTA', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B4 Jateng Selatan & Solo Raya', tier: 'A', kacab: 'Kacab Yogyakarta', inCurrentDb: true },
  { no: 19, code: 'KMB-SLO', name: 'SOLO', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B4 Jateng Selatan & Solo Raya', tier: 'A', kacab: 'Kacab Solo', inCurrentDb: true },
  { no: 20, code: 'KMB-KRA', name: 'KARANGANYAR', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B4 Jateng Selatan & Solo Raya', tier: 'C', kacab: 'Kacab Karanganyar', inCurrentDb: true },
  { no: 21, code: 'KMB-TMG', name: 'TEMANGGUNG', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B4 Jateng Selatan & Solo Raya', tier: 'C', kacab: 'Kacab Temanggung', inCurrentDb: true },
  { no: 22, code: 'KMB-PLG', name: 'PALEMBANG', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B5 Sumatera', tier: 'A', kacab: 'Kacab Palembang', inCurrentDb: true },
  { no: 23, code: 'KMB-LPG', name: 'LAMPUNG', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B5 Sumatera', tier: 'B', kacab: 'Kacab Lampung', inCurrentDb: true },
  { no: 24, code: 'KMB-PKU', name: 'PEKANBARU', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B5 Sumatera', tier: 'A', kacab: 'Kacab Pekanbaru', inCurrentDb: true },
  { no: 25, code: 'KMB-JMB', name: 'JAMBI', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B5 Sumatera', tier: 'B', kacab: 'Kacab Jambi', inCurrentDb: true },
  { no: 26, code: 'KMB-PDG', name: 'PADANG', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B5 Sumatera', tier: 'C', kacab: 'Kacab Padang', inCurrentDb: true },
  { no: 27, code: 'KMB-PTK', name: 'PONTIANAK', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B6 Kalimantan', tier: 'B', kacab: 'Kacab Pontianak', inCurrentDb: true },
  { no: 28, code: 'KMB-BJM', name: 'BANJARMASIN', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B6 Kalimantan', tier: 'A', kacab: 'Kacab Banjarmasin', inCurrentDb: true },
  { no: 29, code: 'KMB-BPN', name: 'BALIKPAPAN', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B6 Kalimantan', tier: 'B', kacab: 'Kacab Balikpapan', inCurrentDb: true },
  { no: 30, code: 'KMB-SMD', name: 'SAMARINDA', area: 'Indonesia Barat', staffSlot: 'Staff Event 1', cluster: 'B6 Kalimantan', tier: 'B', kacab: 'Kacab Samarinda', inCurrentDb: true },

  // STAFF 2 - INDONESIA TIMUR (29 Cabang)
  { no: 31, code: 'KMB-SBY', name: 'SURABAYA', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T1 Surabaya Raya', tier: 'A', kacab: 'Kacab Surabaya', inCurrentDb: true, dbNote: 'Di DB lama tercatat KMB Surabaya (PUSAT)' },
  { no: 32, code: 'KMB-MST', name: 'MASTRIP', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T1 Surabaya Raya', tier: 'A', kacab: 'Kacab Mastrip', inCurrentDb: true },
  { no: 33, code: 'KMB-SDA', name: 'SIDOARJO', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T1 Surabaya Raya', tier: 'A', kacab: 'Kacab Sidoarjo', inCurrentDb: true, dbNote: 'Di DB lama ada Sidoarjo & Sidoarjo DC' },
  { no: 34, code: 'KMB-GRS', name: 'GRESIK', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T1 Surabaya Raya', tier: 'B', kacab: 'Kacab Gresik', inCurrentDb: true },
  { no: 35, code: 'KMB-MJK', name: 'MOJOKERTO', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T1 Surabaya Raya', tier: 'B', kacab: 'Kacab Mojokerto', inCurrentDb: true, dbNote: 'Di DB lama terpecah: Mojokerto Cabang (DC) & Mojokerto By Pass' },
  { no: 36, code: 'KMB-JBG', name: 'JOMBANG', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T1 Surabaya Raya', tier: 'C', kacab: 'Kacab Jombang', inCurrentDb: true },
  { no: 37, code: 'KMB-TBN', name: 'TUBAN', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T1 Surabaya Raya', tier: 'B', kacab: 'Kacab Tuban', inCurrentDb: true },
  { no: 38, code: 'KMB-KDR', name: 'KEDIRI', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T2 Mataraman', tier: 'A', kacab: 'Kacab Kediri', inCurrentDb: true },
  { no: 39, code: 'KMB-NJK', name: 'NGANJUK', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T2 Mataraman', tier: 'C', kacab: 'Kacab Nganjuk', inCurrentDb: true },
  { no: 40, code: 'KMB-TLG', name: 'TULUNGAGUNG', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T2 Mataraman', tier: 'B', kacab: 'Kacab Tulungagung', inCurrentDb: true },
  { no: 41, code: 'KMB-MDN', name: 'MADIUN', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T2 Mataraman', tier: 'A', kacab: 'Kacab Madiun', inCurrentDb: true },
  { no: 42, code: 'KMB-NGW', name: 'NGAWI', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T2 Mataraman', tier: 'C', kacab: 'Kacab Ngawi', inCurrentDb: false, dbNote: 'Belum ada di branches_source.json lama' },
  { no: 43, code: 'KMB-MGT', name: 'MAGETAN', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T2 Mataraman', tier: 'C', kacab: 'Kacab Magetan', inCurrentDb: true },
  { no: 44, code: 'KMB-PNG', name: 'PONOROGO', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T2 Mataraman', tier: 'C', kacab: 'Kacab Ponorogo', inCurrentDb: true },
  { no: 45, code: 'KMB-MLG', name: 'MALANG', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T3 Malang & Tapal Kuda', tier: 'A', kacab: 'Kacab Malang', inCurrentDb: true },
  { no: 46, code: 'KMB-PBL', name: 'PROBOLINGGO', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T3 Malang & Tapal Kuda', tier: 'B', kacab: 'Kacab Probolinggo', inCurrentDb: true },
  { no: 47, code: 'KMB-LMJ', name: 'LUMAJANG', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T3 Malang & Tapal Kuda', tier: 'C', kacab: 'Kacab Lumajang', inCurrentDb: true },
  { no: 48, code: 'KMB-JBR', name: 'JEMBER', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T3 Malang & Tapal Kuda', tier: 'A', kacab: 'Kacab Jember', inCurrentDb: true, dbNote: 'Di DB lama ada Jember & Jember DC' },
  { no: 49, code: 'KMB-SBD', name: 'SITUBONDO', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T3 Malang & Tapal Kuda', tier: 'C', kacab: 'Kacab Situbondo', inCurrentDb: true },
  { no: 50, code: 'KMB-BWI', name: 'BANYUWANGI', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T3 Malang & Tapal Kuda', tier: 'B', kacab: 'Kacab Banyuwangi', inCurrentDb: true },
  { no: 51, code: 'KMB-DPS', name: 'DENPASAR', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T4 Bali & NTB', tier: 'A', kacab: 'Kacab Denpasar', inCurrentDb: true },
  { no: 52, code: 'KMB-BDN', name: 'BADUNG', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T4 Bali & NTB', tier: 'B', kacab: 'Kacab Badung', inCurrentDb: true },
  { no: 53, code: 'KMB-SGR', name: 'SINGARAJA', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T4 Bali & NTB', tier: 'C', kacab: 'Kacab Singaraja', inCurrentDb: true },
  { no: 54, code: 'KMB-LMB', name: 'LOMBOK', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T4 Bali & NTB', tier: 'B', kacab: 'Kacab Lombok', inCurrentDb: true },
  { no: 55, code: 'KMB-BMA', name: 'BIMA', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T4 Bali & NTB', tier: 'C', kacab: 'Kacab Bima', inCurrentDb: true },
  { no: 56, code: 'KMB-MKS', name: 'MAKASSAR', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T5 Sulawesi', tier: 'A', kacab: 'Kacab Makassar', inCurrentDb: true },
  { no: 57, code: 'KMB-MND', name: 'MANADO', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T5 Sulawesi', tier: 'B', kacab: 'Kacab Manado', inCurrentDb: true },
  { no: 58, code: 'KMB-PLU', name: 'PALU', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T5 Sulawesi', tier: 'B', kacab: 'Kacab Palu', inCurrentDb: true },
  { no: 59, code: 'KMB-KDI', name: 'KENDARI', area: 'Indonesia Timur', staffSlot: 'Staff Event 2', cluster: 'T5 Sulawesi', tier: 'B', kacab: 'Kacab Kendari', inCurrentDb: true },
]

export const INITIAL_EVENTS_V2: EventV2[] = []

export function sumBudgetProposed(budgets: BudgetItemV2[]): number {
  return budgets.reduce((sum, b) => sum + (b.proposed || 0), 0)
}

export function sumBudgetApproved(budgets: BudgetItemV2[]): number {
  return budgets.reduce((sum, b) => sum + (b.approved || 0), 0)
}

export function sumBudgetActual(budgets: BudgetItemV2[]): number {
  return budgets.reduce((sum, b) => sum + (b.actual || 0), 0)
}

export function computeKpiAchievementStatus(evt: EventV2): {
  pesertaPct: number
  leadsPct: number
  transaksiPct: number
  statusLabel: 'Tercapai' | 'Hampir tercapai' | 'Di bawah target' | 'Belum dievaluasi'
} {
  const target = TIER_KPI_TARGETS[evt.effectiveKpiTier]
  if (!['Completed', 'Evaluation', 'Closed'].includes(evt.status)) {
    return { pesertaPct: 0, leadsPct: 0, transaksiPct: 0, statusLabel: 'Belum dievaluasi' }
  }
  const pesertaPct = target.pesertaHadir > 0 ? Math.round((evt.execution.actualParticipants / target.pesertaHadir) * 100) : 0
  const leadsPct = target.leadsValid > 0 ? Math.round((evt.execution.totalLeads / target.leadsValid) * 100) : 0
  const transaksiPct = target.transaksi30Hari > 0 ? Math.round((evt.execution.wonOrders30d / target.transaksi30Hari) * 100) : 0

  let statusLabel: 'Tercapai' | 'Hampir tercapai' | 'Di bawah target' = 'Di bawah target'
  if (pesertaPct >= 100 && leadsPct >= 100) {
    statusLabel = 'Tercapai'
  } else if (pesertaPct >= 80 && leadsPct >= 80) {
    statusLabel = 'Hampir tercapai'
  }
  return { pesertaPct, leadsPct, transaksiPct, statusLabel }
}

export function formatRupiahId(val: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val || 0)
}

export function formatRupiahCompact(val: number): string {
  if (val >= 1_000_000_000) return `Rp ${(val / 1_000_000_000).toFixed(2)} M`
  if (val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1)} Jt`
  return formatRupiahId(val)
}
