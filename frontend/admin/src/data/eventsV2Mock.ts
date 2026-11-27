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

export const INITIAL_EVENTS_V2: EventV2[] = [
  {
    id: 101,
    code: 'EVT27-JKT-001',
    name: 'Kencana Contractor & Applicator Gathering Jabodetabek',
    slug: 'kencana-contractor-gathering-jkt-2027',
    eventType: 'Gathering Customer',
    format: 'Hadir Staff',
    branchNo: 1,
    branchName: 'JAKARTA',
    area: 'Indonesia Barat',
    staffSlot: 'Staff Event 1',
    cluster: 'B1 Jabodetabek',
    branchTier: 'A',
    effectiveKpiTier: 'A',
    location: 'Hotel Pullman Jakarta Barat',
    date: '2027-01-16',
    timeRange: '09:00 - 15:00 WIB',
    goal: 'Akuisisi kontraktor & aplikator baru serta edukasi sistem atap & baja ringan Kencana',
    products: ['Kencana Truss', 'Spandek Kencana', 'Insulasi Atap'],
    picName: 'Budi Santoso (Kacab Jakarta)',
    targetParticipants: 120,
    targetCustomers: 90,
    targetLeads: 72,
    proposalPdfName: 'Proposal_Gathering_Jakarta_Q1_2027.pdf',
    status: 'Closed',
    budgets: [
      { category: 'venue', label: 'Venue & Sewa Lokasi', proposed: 18000000, approved: 17000000, actual: 16500000, receiptNote: 'INV-HTL-011.pdf' },
      { category: 'konsumsi', label: 'Konsumsi', proposed: 15000000, approved: 15000000, actual: 14800000, receiptNote: 'INV-KNS-012.pdf' },
      { category: 'benefit', label: 'Benefit & Merchandise', proposed: 6000000, approved: 5500000, actual: 5400000 },
      { category: 'perlengkapan', label: 'Perlengkapan', proposed: 3000000, approved: 3000000, actual: 2800000 },
      { category: 'dekorasi_branding', label: 'Dekorasi & Branding', proposed: 4500000, approved: 4500000, actual: 4500000 },
      { category: 'transportasi', label: 'Transportasi & Akomodasi', proposed: 2000000, approved: 2000000, actual: 1950000 },
      { category: 'dokumentasi', label: 'Dokumentasi', proposed: 2500000, approved: 2000000, actual: 2000000 },
      { category: 'lainnya', label: 'Lainnya', proposed: 1000000, approved: 1000000, actual: 850000 },
    ],
    checklist: [
      { id: 'c1', activity: 'Penetapan lokasi & kontrak venue', pic: 'Staff Event 1', deadline: '2027-01-05', status: 'Completed' },
      { id: 'c2', activity: 'Konfirmasi peserta & undangan kontraktor', pic: 'Cabang Jakarta', deadline: '2027-01-11', status: 'Completed' },
      { id: 'c3', activity: 'Distribusi benefit & merchandise', pic: 'Staff Event 1', deadline: '2027-01-13', status: 'Completed' },
      { id: 'c4', activity: 'Perlengkapan demo & mock-up produk', pic: 'Cabang Jakarta', deadline: '2027-01-14', status: 'Completed' },
      { id: 'c5', activity: 'Dekorasi, materi promosi & QR Survey', pic: 'Staff Event 1', deadline: '2027-01-15', status: 'Completed' },
    ],
    execution: {
      invitationsSent: 150,
      confirmedParticipants: 132,
      actualParticipants: 134,
      newParticipants: 42,
      existingCustomers: 92,
      dayHOrders: 14,
      totalLeads: 80,
      contactedLeads: 78,
      qualifiedLeads: 74,
      hotLeads: 18,
      wonOrders30d: 13,
      revenue30d: 312000000,
      reportSubmittedAt: '2027-01-18',
      summary: 'Antusiasme peserta tinggi; sesi demo pemasangan insulasi & baja ringan diikuti 134 peserta.',
      obstacles: 'Parkir hotel sempat padat di sesi pagi.',
      recommendations: 'Sediakan meja registrasi QR Survey terpisah di pintu masuk.',
      photosCount: 12,
    },
    survey: {
      enabled: true,
      surveyUrl: 'https://kencana.org/event/survei/kencana-contractor-gathering-jkt-2027',
      minRequired: 40,
      responses: [
        { id: 1, respondentName: 'Hendra Wijaya', organization: 'CV Karya Baja Mandiri', occupation: 'Kontraktor', awarenessBefore: 3, awarenessAfter: 5, relationshipScore: 5, brandRecall: 'Kencana Truss', mostInterestingProduct: 'Kencana Truss', submittedAt: '2027-01-16 14:10' },
        { id: 2, respondentName: 'Agus Setiawan', organization: 'PT Bangun Nusantara', occupation: 'Aplikator', awarenessBefore: 2, awarenessAfter: 5, relationshipScore: 4, brandRecall: 'Kencana', mostInterestingProduct: 'Insulasi Atap', submittedAt: '2027-01-16 14:15' },
        { id: 3, respondentName: 'Rina Kusuma', organization: 'Toko Besi Jaya Abadi', occupation: 'Toko Bangunan', awarenessBefore: 4, awarenessAfter: 5, relationshipScore: 5, brandRecall: 'PT Kencana', mostInterestingProduct: 'Spandek Kencana', submittedAt: '2027-01-16 14:22' },
      ],
    },
    auditTrail: [
      { id: 'a1', timestamp: '2026-12-20 09:30', actor: 'Admin Cabang Jakarta', role: 'Cabang', fromStatus: 'Draft', toStatus: 'Submitted', note: 'Pengajuan gathering Q1' },
      { id: 'a2', timestamp: '2026-12-20 14:15', actor: 'Staff Event 1', role: 'Staff Event 1 (Barat)', fromStatus: 'Submitted', toStatus: 'Review', note: 'Kelengkapan proposal PDF OK' },
      { id: 'a3', timestamp: '2026-12-21 10:00', actor: 'Manager Marketing', role: 'Manager Marketing', fromStatus: 'Review', toStatus: 'Review', note: 'Approve tahap 1 (anggaran Rp 50 jt)' },
      { id: 'a4', timestamp: '2026-12-21 16:40', actor: 'Direktur', role: 'Direktur', fromStatus: 'Review', toStatus: 'Approved', note: 'Disetujui masuk kalender nasional' },
      { id: 'a5', timestamp: '2027-02-17 11:00', actor: 'Supervisor Marketing', role: 'Marketing Nasional', fromStatus: 'Evaluation', toStatus: 'Closed', note: 'Laporan H+2 & Omzet 30 hari tervalidasi' },
    ],
  },
  {
    id: 102,
    code: 'EVT27-BDG-002',
    name: 'Bandung Building Expo & Material Showcase',
    slug: 'bandung-building-expo-2027',
    eventType: 'Exhibition/Pameran',
    format: 'Hadir Staff',
    branchNo: 5,
    branchName: 'BANDUNG',
    area: 'Indonesia Barat',
    staffSlot: 'Staff Event 1',
    cluster: 'B2 Priangan & Cirebon',
    branchTier: 'A',
    effectiveKpiTier: 'A',
    location: 'Sudirman Grand Ballroom Bandung',
    date: '2027-02-12',
    timeRange: '10:00 - 20:00 WIB',
    goal: 'Brand awareness & akuisisi proyek residensial wilayah Priangan',
    products: ['Kencana Truss', 'Genteng Metal Kencana', 'Hollow'],
    picName: 'Dian Permana (Kacab Bandung)',
    targetParticipants: 120,
    targetCustomers: 80,
    targetLeads: 72,
    proposalPdfName: 'Proposal_Expo_Bandung_2027.pdf',
    status: 'Evaluation',
    budgets: [
      { category: 'venue', label: 'Venue & Sewa Lokasi', proposed: 20000000, approved: 19000000, actual: 20500000, receiptNote: 'Overbudget sewa booth sudut' },
      { category: 'konsumsi', label: 'Konsumsi', proposed: 8000000, approved: 8000000, actual: 8200000 },
      { category: 'benefit', label: 'Benefit & Merchandise', proposed: 5000000, approved: 5000000, actual: 5000000 },
      { category: 'perlengkapan', label: 'Perlengkapan', proposed: 4000000, approved: 4000000, actual: 4600000 },
      { category: 'dekorasi_branding', label: 'Dekorasi & Branding', proposed: 6000000, approved: 5500000, actual: 6200000 },
      { category: 'transportasi', label: 'Transportasi & Akomodasi', proposed: 2500000, approved: 2500000, actual: 2400000 },
      { category: 'dokumentasi', label: 'Dokumentasi', proposed: 2000000, approved: 2000000, actual: 2000000 },
      { category: 'lainnya', label: 'Lainnya', proposed: 1500000, approved: 1000000, actual: 1300000 },
    ],
    checklist: [
      { id: 'c1', activity: 'Booking booth & layout pameran', pic: 'Staff Event 1', deadline: '2027-01-25', status: 'Completed' },
      { id: 'c2', activity: 'Pengiriman materi promosi & brosur', pic: 'Cabang Bandung', deadline: '2027-02-05', status: 'Completed' },
      { id: 'c3', activity: 'Koordinasi vendor booth', pic: 'Staff Event 1', deadline: '2027-02-08', status: 'Completed' },
    ],
    execution: {
      invitationsSent: 140,
      confirmedParticipants: 105,
      actualParticipants: 102,
      newParticipants: 31,
      existingCustomers: 71,
      dayHOrders: 9,
      totalLeads: 64,
      contactedLeads: 58,
      qualifiedLeads: 52,
      hotLeads: 12,
      wonOrders30d: 7,
      revenue30d: 185000000,
      reportSubmittedAt: '2027-02-14',
      summary: 'Traffic booth ramai namun beberapa biaya dekorasi & listrik booth melebihi pagu.',
      obstacles: 'Penambahan daya listrik venue di hari-H.',
      recommendations: 'Kunci kontrak vendor all-in termasuk listrik venue.',
      photosCount: 9,
    },
    survey: {
      enabled: true,
      surveyUrl: 'https://kencana.org/event/survei/bandung-building-expo-2027',
      minRequired: 35,
      responses: [
        { id: 1, respondentName: 'Yudi Pratama', organization: 'Arsitek Studio Bdg', occupation: 'Arsitek', awarenessBefore: 2, awarenessAfter: 4, relationshipScore: 4, brandRecall: 'Kencana', mostInterestingProduct: 'Genteng Metal Kencana', submittedAt: '2027-02-12 16:05' },
        { id: 2, respondentName: 'Siti Rahma', organization: 'CV Griya Indah', occupation: 'Kontraktor', awarenessBefore: 3, awarenessAfter: 5, relationshipScore: 5, brandRecall: 'Kencana Truss', mostInterestingProduct: 'Kencana Truss', submittedAt: '2027-02-12 17:40' },
      ],
    },
    auditTrail: [
      { id: 'a1', timestamp: '2027-01-12 10:00', actor: 'Cabang Bandung', role: 'Cabang', fromStatus: 'Draft', toStatus: 'Submitted', note: 'Ajukan pameran Februari' },
      { id: 'a2', timestamp: '2027-01-13 15:20', actor: 'Direktur', role: 'Direktur', fromStatus: 'Review', toStatus: 'Approved', note: 'Disetujui' },
      { id: 'a3', timestamp: '2027-02-14 17:00', actor: 'Staff Event 1', role: 'Staff Event 1 (Barat)', fromStatus: 'Completed', toStatus: 'Evaluation', note: 'Laporan awal H+2 masuk; menunggu tutup periode 30 hari' },
    ],
  },
  {
    id: 103,
    code: 'EVT27-SBY-003',
    name: 'Surabaya Raya Master Tukang & Applicator Summit',
    slug: 'surabaya-applicator-summit-2027',
    eventType: 'Gathering Customer',
    format: 'Hadir Staff',
    branchNo: 31,
    branchName: 'SURABAYA',
    area: 'Indonesia Timur',
    staffSlot: 'Staff Event 2',
    cluster: 'T1 Surabaya Raya',
    branchTier: 'A',
    effectiveKpiTier: 'A',
    location: 'Dyandra Convention Center Surabaya',
    date: '2027-03-10',
    timeRange: '09:00 - 16:00 WIB',
    goal: 'Penguatan jaringan aplikator Surabaya Raya & pengenalan produk baru',
    products: ['Kencana Truss', 'Insulasi Atap', 'Pagar BRC'],
    picName: 'Arif Kurniawan (Kacab Surabaya)',
    targetParticipants: 120,
    targetCustomers: 100,
    targetLeads: 72,
    proposalPdfName: 'Proposal_Summit_Surabaya_2027.pdf',
    status: 'Preparation',
    budgets: [
      { category: 'venue', label: 'Venue & Sewa Lokasi', proposed: 19000000, approved: 18500000, actual: 9000000 },
      { category: 'konsumsi', label: 'Konsumsi', proposed: 14000000, approved: 14000000, actual: 0 },
      { category: 'benefit', label: 'Benefit & Merchandise', proposed: 6000000, approved: 6000000, actual: 3000000 },
      { category: 'perlengkapan', label: 'Perlengkapan', proposed: 3500000, approved: 3500000, actual: 0 },
      { category: 'dekorasi_branding', label: 'Dekorasi & Branding', proposed: 4500000, approved: 4000000, actual: 0 },
      { category: 'transportasi', label: 'Transportasi & Akomodasi', proposed: 1500000, approved: 1500000, actual: 0 },
      { category: 'dokumentasi', label: 'Dokumentasi', proposed: 2000000, approved: 2000000, actual: 0 },
      { category: 'lainnya', label: 'Lainnya', proposed: 1000000, approved: 500000, actual: 0 },
    ],
    checklist: [
      { id: 'c1', activity: 'Penetapan lokasi & DP venue', pic: 'Staff Event 2', deadline: '2027-02-20', status: 'Completed' },
      { id: 'c2', activity: 'Konfirmasi peserta (target 120 orang)', pic: 'Cabang Surabaya', deadline: '2027-03-04', status: 'In Progress' },
      { id: 'c3', activity: 'Siapkan merchandise & benefit', pic: 'Staff Event 2', deadline: '2027-03-01', status: 'Delayed', note: 'Vendor kaos mundur 2 hari' },
      { id: 'c4', activity: 'Cetak QR Code Survei & meja registrasi', pic: 'Staff Event 2', deadline: '2027-03-07', status: 'Not Started' },
    ],
    execution: {
      invitationsSent: 135,
      confirmedParticipants: 88,
      actualParticipants: 0,
      newParticipants: 0,
      existingCustomers: 0,
      dayHOrders: 0,
      totalLeads: 0,
      contactedLeads: 0,
      qualifiedLeads: 0,
      hotLeads: 0,
      wonOrders30d: 0,
      revenue30d: 0,
      summary: '',
      obstacles: '',
      recommendations: '',
      photosCount: 0,
    },
    survey: {
      enabled: true,
      surveyUrl: 'https://kencana.org/event/survei/surabaya-applicator-summit-2027',
      minRequired: 40,
      responses: [],
    },
    auditTrail: [
      { id: 'a1', timestamp: '2027-02-01 09:00', actor: 'Cabang Surabaya', role: 'Cabang', fromStatus: 'Draft', toStatus: 'Submitted', note: 'Pengajuan Summit Q1' },
      { id: 'a2', timestamp: '2027-02-02 15:00', actor: 'Direktur', role: 'Direktur', fromStatus: 'Review', toStatus: 'Approved', note: 'Approved Rp 50 jt' },
    ],
  },
  {
    id: 104,
    code: 'EVT27-SDA-004',
    name: 'Sidoarjo Roadshow Toko Bangunan Mitra',
    slug: 'sidoarjo-roadshow-toko-2027',
    eventType: 'Gathering Customer',
    format: 'Hadir Staff',
    branchNo: 33,
    branchName: 'SIDOARJO',
    area: 'Indonesia Timur',
    staffSlot: 'Staff Event 2',
    cluster: 'T1 Surabaya Raya',
    branchTier: 'A',
    effectiveKpiTier: 'A',
    location: 'Favehotel Sidoarjo',
    date: '2027-03-10', // Sengaja sama dengan SURABAYA untuk demo peringatan bentrok jadwal area Timur!
    timeRange: '13:00 - 17:00 WIB',
    goal: 'Aktivasi toko bangunan baru area Sidoarjo & Gedangan',
    products: ['Reng Kencana', 'Kencana Truss'],
    picName: 'Teguh Prasetyo (Kacab Sidoarjo)',
    targetParticipants: 120,
    targetCustomers: 85,
    targetLeads: 72,
    proposalPdfName: 'Proposal_Roadshow_Sidoarjo_2027.pdf',
    status: 'Approved',
    budgets: [
      { category: 'venue', label: 'Venue & Sewa Lokasi', proposed: 12000000, approved: 11000000, actual: 0 },
      { category: 'konsumsi', label: 'Konsumsi', proposed: 9000000, approved: 9000000, actual: 0 },
      { category: 'benefit', label: 'Benefit & Merchandise', proposed: 4000000, approved: 4000000, actual: 0 },
      { category: 'perlengkapan', label: 'Perlengkapan', proposed: 2000000, approved: 2000000, actual: 0 },
      { category: 'dekorasi_branding', label: 'Dekorasi & Branding', proposed: 3000000, approved: 3000000, actual: 0 },
      { category: 'transportasi', label: 'Transportasi & Akomodasi', proposed: 1000000, approved: 1000000, actual: 0 },
      { category: 'dokumentasi', label: 'Dokumentasi', proposed: 1500000, approved: 1500000, actual: 0 },
      { category: 'lainnya', label: 'Lainnya', proposed: 500000, approved: 500000, actual: 0 },
    ],
    checklist: [
      { id: 'c1', activity: 'Konfirmasi venue hotel', pic: 'Cabang Sidoarjo', deadline: '2027-03-01', status: 'Completed' },
      { id: 'c2', activity: 'Briefing tim lapangan', pic: 'Staff Event 2', deadline: '2027-03-06', status: 'Not Started' },
    ],
    execution: {
      invitationsSent: 125,
      confirmedParticipants: 0,
      actualParticipants: 0,
      newParticipants: 0,
      existingCustomers: 0,
      dayHOrders: 0,
      totalLeads: 0,
      contactedLeads: 0,
      qualifiedLeads: 0,
      hotLeads: 0,
      wonOrders30d: 0,
      revenue30d: 0,
      summary: '',
      obstacles: '',
      recommendations: '',
      photosCount: 0,
    },
    survey: {
      enabled: true,
      surveyUrl: 'https://kencana.org/event/survei/sidoarjo-roadshow-toko-2027',
      minRequired: 40,
      responses: [],
    },
    auditTrail: [
      { id: 'a1', timestamp: '2027-02-05 11:00', actor: 'Cabang Sidoarjo', role: 'Cabang', fromStatus: 'Draft', toStatus: 'Submitted', note: 'Pengajuan tanggal 10 Maret' },
      { id: 'a2', timestamp: '2027-02-06 16:00', actor: 'Direktur', role: 'Direktur', fromStatus: 'Review', toStatus: 'Approved', note: 'Approved (catatan: bentrok tanggal dengan Surabaya)' },
    ],
  },
  {
    id: 105,
    code: 'EVT27-GRT-005',
    name: 'Demo Pemasangan & Event Kit Cabang Gresik',
    slug: 'gresik-demo-event-kit-2027',
    eventType: 'Gathering Customer',
    format: 'Event Kit',
    branchNo: 34,
    branchName: 'GRESIK',
    area: 'Indonesia Timur',
    staffSlot: 'Staff Event 2',
    cluster: 'T1 Surabaya Raya',
    branchTier: 'B',
    effectiveKpiTier: 'C', // Sesuai BRD 4.2: Event Kit memakai target KPI Tier C
    location: 'Gudang & Showroom KMB Gresik',
    date: '2027-02-03',
    timeRange: '09:30 - 13:00 WIB',
    goal: 'Demo teknis rangka atap untuk tukang lokal Gresik',
    products: ['Kencana Truss', 'Reng Kencana'],
    picName: 'Rizky Hidayat (Kacab Gresik)',
    targetParticipants: 20,
    targetCustomers: 15,
    targetLeads: 10,
    proposalPdfName: 'Proposal_EventKit_Gresik_2027.pdf',
    status: 'Closed',
    budgets: [
      { category: 'venue', label: 'Venue & Sewa Lokasi', proposed: 0, approved: 0, actual: 0 },
      { category: 'konsumsi', label: 'Konsumsi', proposed: 2500000, approved: 2500000, actual: 2350000 },
      { category: 'benefit', label: 'Benefit & Merchandise', proposed: 1500000, approved: 1500000, actual: 1500000 },
      { category: 'perlengkapan', label: 'Perlengkapan', proposed: 1000000, approved: 1000000, actual: 900000 },
      { category: 'dekorasi_branding', label: 'Dekorasi & Branding', proposed: 1500000, approved: 1500000, actual: 1450000 },
      { category: 'transportasi', label: 'Transportasi & Akomodasi', proposed: 500000, approved: 500000, actual: 400000 },
      { category: 'dokumentasi', label: 'Dokumentasi', proposed: 0, approved: 0, actual: 0 },
      { category: 'lainnya', label: 'Lainnya', proposed: 500000, approved: 500000, actual: 300000 },
    ],
    checklist: [
      { id: 'c1', activity: 'Event Kit diterima cabang (spanduk, kit demo, brosur)', pic: 'Cabang Gresik', deadline: '2027-01-29', status: 'Completed' },
      { id: 'c2', activity: 'Briefing online dengan Staff Event 2', pic: 'Staff Event 2', deadline: '2027-02-01', status: 'Completed' },
      { id: 'c3', activity: 'Siapkan QR Survey di lokasi showroom', pic: 'Cabang Gresik', deadline: '2027-02-02', status: 'Completed' },
    ],
    execution: {
      invitationsSent: 25,
      confirmedParticipants: 22,
      actualParticipants: 23,
      newParticipants: 7,
      existingCustomers: 16,
      dayHOrders: 2,
      totalLeads: 13,
      contactedLeads: 13,
      qualifiedLeads: 11,
      hotLeads: 3,
      wonOrders30d: 2,
      revenue30d: 32000000,
      reportSubmittedAt: '2027-02-04',
      summary: 'Berjalan mandiri dengan Event Kit dan dipantau online oleh Staff Event 2.',
      obstacles: 'Tidak ada kendala berarti.',
      recommendations: 'Lanjutkan pola Event Kit untuk kuartal 3.',
      photosCount: 6,
    },
    survey: {
      enabled: true,
      surveyUrl: 'https://kencana.org/event/survei/gresik-demo-event-kit-2027',
      minRequired: 10,
      responses: [
        { id: 1, respondentName: 'Slamet Riyadi', organization: 'Mandor Konstruksi Gresik', occupation: 'Tukang / Mandor', awarenessBefore: 3, awarenessAfter: 5, relationshipScore: 5, brandRecall: 'Kencana', mostInterestingProduct: 'Reng Kencana', submittedAt: '2027-02-03 12:30' },
      ],
    },
    auditTrail: [
      { id: 'a1', timestamp: '2027-01-15 10:00', actor: 'Cabang Gresik', role: 'Cabang', fromStatus: 'Draft', toStatus: 'Submitted', note: 'Ajukan Event Kit Q1' },
      { id: 'a2', timestamp: '2027-01-16 14:00', actor: 'Direktur', role: 'Direktur', fromStatus: 'Review', toStatus: 'Approved', note: 'Disetujui' },
      { id: 'a3', timestamp: '2027-03-06 09:30', actor: 'Supervisor Marketing', role: 'Marketing Nasional', fromStatus: 'Evaluation', toStatus: 'Closed', note: 'Tercapai target Tier C' },
    ],
  },
  {
    id: 106,
    code: 'EVT27-SMG-006',
    name: 'Semarang CSR Bedah Atap Sekolah & Edukasi Baja Ringan',
    slug: 'semarang-csr-bedah-atap-2027',
    eventType: 'Corporate Social Responsibility (CSR)',
    format: 'Hadir Staff',
    branchNo: 11,
    branchName: 'SEMARANG',
    area: 'Indonesia Barat',
    staffSlot: 'Staff Event 1',
    cluster: 'B3 Pantura Jateng',
    branchTier: 'A',
    effectiveKpiTier: 'A',
    location: 'Kecamatan Pedurungan, Semarang',
    date: '2027-03-22',
    timeRange: '08:00 - 14:00 WIB',
    goal: 'Program CSR renovasi atap & brand visibility di Pantura Jateng',
    products: ['Kencana Truss', 'Genteng Metal Kencana'],
    picName: 'Wahyu Nugroho (Kacab Semarang)',
    targetParticipants: 120,
    targetCustomers: 50,
    targetLeads: 72,
    proposalPdfName: 'Proposal_CSR_Semarang_2027.pdf',
    status: 'Review',
    budgets: [
      { category: 'venue', label: 'Venue & Sewa Lokasi', proposed: 3000000, approved: 0, actual: 0 },
      { category: 'konsumsi', label: 'Konsumsi', proposed: 7000000, approved: 0, actual: 0 },
      { category: 'benefit', label: 'Benefit & Merchandise', proposed: 4000000, approved: 0, actual: 0 },
      { category: 'perlengkapan', label: 'Perlengkapan', proposed: 12000000, approved: 0, actual: 0 },
      { category: 'dekorasi_branding', label: 'Dekorasi & Branding', proposed: 3500000, approved: 0, actual: 0 },
      { category: 'transportasi', label: 'Transportasi & Akomodasi', proposed: 2000000, approved: 0, actual: 0 },
      { category: 'dokumentasi', label: 'Dokumentasi', proposed: 3000000, approved: 0, actual: 0 },
      { category: 'lainnya', label: 'Lainnya', proposed: 1500000, approved: 0, actual: 0 },
    ],
    checklist: [],
    execution: {
      invitationsSent: 0,
      confirmedParticipants: 0,
      actualParticipants: 0,
      newParticipants: 0,
      existingCustomers: 0,
      dayHOrders: 0,
      totalLeads: 0,
      contactedLeads: 0,
      qualifiedLeads: 0,
      hotLeads: 0,
      wonOrders30d: 0,
      revenue30d: 0,
      summary: '',
      obstacles: '',
      recommendations: '',
      photosCount: 0,
    },
    survey: {
      enabled: true,
      surveyUrl: 'https://kencana.org/event/survei/semarang-csr-bedah-atap-2027',
      minRequired: 25,
      responses: [],
    },
    auditTrail: [
      { id: 'a1', timestamp: '2027-02-18 10:15', actor: 'Cabang Semarang', role: 'Cabang', fromStatus: 'Draft', toStatus: 'Submitted', note: 'Pengajuan CSR Maret' },
      { id: 'a2', timestamp: '2027-02-18 14:00', actor: 'Staff Event 1', role: 'Staff Event 1 (Barat)', fromStatus: 'Submitted', toStatus: 'Review', note: 'Verifikasi awal lengkap, menunggu approval Manager & Direktur' },
    ],
  },
  {
    id: 107,
    code: 'EVT27-NGW-007',
    name: 'Ngawi Temu Tukang & Event Kit Launching',
    slug: 'ngawi-temu-tukang-2027',
    eventType: 'Gathering Customer',
    format: 'Event Kit',
    branchNo: 42,
    branchName: 'NGAWI',
    area: 'Indonesia Timur',
    staffSlot: 'Staff Event 2',
    cluster: 'T2 Mataraman',
    branchTier: 'C',
    effectiveKpiTier: 'C',
    location: 'Area Cabang Ngawi',
    date: '2027-03-27',
    timeRange: '10:00 - 14:00 WIB',
    goal: 'Pengenalan cabang Ngawi & akuisisi tukang/kontraktor lokal',
    products: ['Kencana Truss', 'Spandek Kencana'],
    picName: 'Kacab Ngawi',
    targetParticipants: 20,
    targetCustomers: 15,
    targetLeads: 10,
    proposalPdfName: 'Proposal_Ngawi_EventKit_2027.pdf',
    status: 'Ready',
    budgets: [
      { category: 'venue', label: 'Venue & Sewa Lokasi', proposed: 1000000, approved: 1000000, actual: 0 },
      { category: 'konsumsi', label: 'Konsumsi', proposed: 2200000, approved: 2200000, actual: 0 },
      { category: 'benefit', label: 'Benefit & Merchandise', proposed: 1200000, approved: 1200000, actual: 0 },
      { category: 'perlengkapan', label: 'Perlengkapan', proposed: 800000, approved: 800000, actual: 0 },
      { category: 'dekorasi_branding', label: 'Dekorasi & Branding', proposed: 1000000, approved: 1000000, actual: 0 },
      { category: 'transportasi', label: 'Transportasi & Akomodasi', proposed: 400000, approved: 400000, actual: 0 },
      { category: 'dokumentasi', label: 'Dokumentasi', proposed: 0, approved: 0, actual: 0 },
      { category: 'lainnya', label: 'Lainnya', proposed: 400000, approved: 400000, actual: 0 },
    ],
    checklist: [
      { id: 'c1', activity: 'Event Kit diterima cabang', pic: 'Cabang Ngawi', deadline: '2027-03-20', status: 'Completed' },
      { id: 'c2', activity: 'Konfirmasi 20 peserta undangan', pic: 'Cabang Ngawi', deadline: '2027-03-24', status: 'Completed' },
      { id: 'c3', activity: 'Siapkan link & QR Survey', pic: 'Staff Event 2', deadline: '2027-03-25', status: 'Completed' },
    ],
    execution: {
      invitationsSent: 25,
      confirmedParticipants: 22,
      actualParticipants: 0,
      newParticipants: 0,
      existingCustomers: 0,
      dayHOrders: 0,
      totalLeads: 0,
      contactedLeads: 0,
      qualifiedLeads: 0,
      hotLeads: 0,
      wonOrders30d: 0,
      revenue30d: 0,
      summary: '',
      obstacles: '',
      recommendations: '',
      photosCount: 0,
    },
    survey: {
      enabled: true,
      surveyUrl: 'https://kencana.org/event/survei/ngawi-temu-tukang-2027',
      minRequired: 10,
      responses: [],
    },
    auditTrail: [
      { id: 'a1', timestamp: '2027-02-20 09:00', actor: 'Cabang Ngawi', role: 'Cabang', fromStatus: 'Draft', toStatus: 'Submitted', note: 'Event Kit Q1' },
      { id: 'a2', timestamp: '2027-02-21 11:30', actor: 'Direktur', role: 'Direktur', fromStatus: 'Review', toStatus: 'Approved', note: 'Approved' },
      { id: 'a3', timestamp: '2027-03-25 14:00', actor: 'Sistem', role: 'System', fromStatus: 'Preparation', toStatus: 'Ready', note: 'Seluruh checklist Completed' },
    ],
  },
]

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
