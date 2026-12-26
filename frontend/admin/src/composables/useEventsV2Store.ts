import { ref, computed } from 'vue'
import { eventsV2Api, type EventV2ApiItem } from '../services/eventsV2Api'
import {
  BRANCHES_V2,
  INITIAL_EVENTS_V2,
  TIER_KPI_TARGETS,
  type EventV2,
  type EventStatusV2,
  type BrdEventType,
  type EventFormat,
  type BudgetItemV2,
} from '../data/eventsV2Mock'

export type PreviewRoleV2 =
  | 'Manager Marketing'
  | 'Direktur'
  | 'Supervisor Marketing'
  | 'Staff Event 1 (Barat)'
  | 'Staff Event 2 (Timur)'
  | 'Cabang (Jakarta)'
  | 'Management (Read-only)'

const eventsRef = ref<EventV2[]>(JSON.parse(JSON.stringify(INITIAL_EVENTS_V2)))
const previewRoleRef = ref<PreviewRoleV2>('Manager Marketing')
const isLoadingRef = ref(false)
const hasLoadedRef = ref(false)
const loadErrorRef = ref<string | null>(null)

function mapApiEventToV2(item: EventV2ApiItem): EventV2 {
  const branchInfo = BRANCHES_V2.find(
    (b) => b.name.toUpperCase() === (item.branch?.name || '').toUpperCase()
  )
  const area =
    (item.area as 'Indonesia Barat' | 'Indonesia Timur') ||
    (item.branch?.area as 'Indonesia Barat' | 'Indonesia Timur') ||
    branchInfo?.area ||
    'Indonesia Barat'
  const statusMap: Record<string, EventStatusV2> = {
    pending: 'Submitted',
    approved: 'Approved',
    rejected: 'Cancelled',
    completed: 'Completed',
  }
  const v2Statuses = new Set([
    'Draft', 'Submitted', 'Review', 'Approved', 'Revision Required',
    'Rejected', 'Preparation', 'Ready', 'In Progress', 'Completed',
    'Evaluation', 'Closed', 'Cancelled',
  ])
  const status: EventStatusV2 =
    (item.director_decision && v2Statuses.has(item.director_decision) ? (item.director_decision as EventStatusV2) : null) ||
    statusMap[(item.verification_status || '').toLowerCase()] ||
    'Submitted'

  return {
    id: item.id,
    code: item.code || `EVT-${item.id}`,
    name: item.name,
    slug: item.slug || `event-${item.id}`,
    eventType: (item.event_category as BrdEventType) || 'Gathering Customer',
    format: 'Hadir Staff',
    branchNo: branchInfo?.no || item.branch_id || 1,
    branchName: item.branch?.name || branchInfo?.name || 'CABANG',
    area,
    staffSlot: area === 'Indonesia Timur' ? 'Staff Event 2' : 'Staff Event 1',
    cluster: branchInfo?.cluster || 'Umum',
    branchTier: branchInfo?.tier || 'B',
    effectiveKpiTier: branchInfo?.tier || 'B',
    location: item.location || '-',
    date: item.event_date ? item.event_date.slice(0, 10) : '',
    timeRange: '09:00 - 15:00 WIB',
    goal: item.goal || '-',
    products: item.theme_product ? [item.theme_product] : [],
    picName: item.pic_name || '-',
    targetParticipants: Number(item.target_participants || 0),
    targetCustomers: 0,
    targetLeads: Number(item.target_leads || 0),
    proposalPdfName: item.proposal_doc_path || '',
    status,
    budgets: [
      {
        category: 'venue',
        label: 'Pengajuan Anggaran',
        proposed: Number(item.proposal_cost || 0),
        approved: Number(item.team_budget || 0),
        actual: 0,
      },
    ],
    checklist: Array.isArray(item.checklist) ? (item.checklist as any[]) : [],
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
      surveyUrl: `${typeof window !== 'undefined' ? window.location.origin : 'https://kencanaindonesia.co.id'}/survei-event/${item.slug || `event-${item.id}`}`,
      minRequired: 10,
      responses: [],
    },
    auditTrail: [],
  }
}

async function fetchEvents(force = false) {
  if (isLoadingRef.value || (hasLoadedRef.value && !force)) return
  isLoadingRef.value = true
  loadErrorRef.value = null
  try {
    const res = await eventsV2Api.getEvents({ per_page: 200 })
    const rows: EventV2ApiItem[] = Array.isArray(res?.data?.data)
      ? res.data.data
      : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : []
    eventsRef.value = rows.map(mapApiEventToV2)
    hasLoadedRef.value = true
  } catch (err: any) {
    loadErrorRef.value =
      err?.response?.data?.message || err?.message || 'Gagal memuat data event'
  } finally {
    isLoadingRef.value = false
  }
}

export function useEventsV2Store() {
  if (!hasLoadedRef.value && !isLoadingRef.value) {
    void fetchEvents()
  }
  const previewRole = previewRoleRef
  const allEvents = eventsRef

  const scopedEvents = computed(() => {
    const role = previewRole.value
    if (role === 'Staff Event 1 (Barat)') {
      return allEvents.value.filter((e) => e.area === 'Indonesia Barat')
    }
    if (role === 'Staff Event 2 (Timur)') {
      return allEvents.value.filter((e) => e.area === 'Indonesia Timur')
    }
    if (role === 'Cabang (Jakarta)') {
      return allEvents.value.filter((e) => e.branchName === 'JAKARTA')
    }
    return allEvents.value
  })

  const canSeeLeadPii = computed(() => {
    return (
      previewRole.value === 'Manager Marketing' ||
      previewRole.value === 'Staff Event 1 (Barat)' ||
      previewRole.value === 'Staff Event 2 (Timur)'
    )
  })

  async function changeStatus(
    eventId: number,
    newStatus: EventStatusV2,
    note: string,
    actorOverride?: string
  ): Promise<{ ok: boolean; message?: string; teamBudget?: number }> {
    const evt = allEvents.value.find((e) => e.id === eventId)
    if (!evt) return { ok: false, message: 'Event tidak ditemukan.' }
    const oldStatus = evt.status

    // Simpan ke server lebih dulu. Server juga yang memotong / mengembalikan Budget Nasional.
    let teamBudget: number | undefined
    try {
      const res: any = await eventsV2Api.verifyEvent(eventId, newStatus, note)
      const tb = res?.data?.team_budget
      if (tb !== undefined && tb !== null) teamBudget = Number(tb)
    } catch (err: any) {
      return {
        ok: false,
        message: err?.response?.data?.message || 'Gagal menyimpan perubahan status.',
      }
    }

    evt.status = newStatus
    if (teamBudget !== undefined && evt.budgets.length === 1) {
      evt.budgets[0].approved = teamBudget
    }

    evt.auditTrail.push({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor: actorOverride || previewRole.value,
      role: previewRole.value,
      fromStatus: oldStatus,
      toStatus: newStatus,
      note: note || `Perubahan status ke ${newStatus}`,
    })

    return { ok: true, teamBudget }
  }

  function toggleChecklistItem(eventId: number, itemId: string) {
    const evt = allEvents.value.find((e) => e.id === eventId)
    if (!evt) return
    const item = evt.checklist.find((c) => c.id === itemId)
    if (!item) return
    item.status = item.status === 'Completed' ? 'In Progress' : 'Completed'
    void eventsV2Api.updateChecklist(eventId, evt.checklist).catch(() => {})

    // BRD 6: Sistem otomatis mengubah Preparation -> Ready saat seluruh checklist Completed
    if (
      evt.status === 'Preparation' &&
      evt.checklist.length > 0 &&
      evt.checklist.every((c) => c.status === 'Completed')
    ) {
      changeStatus(eventId, 'Ready', 'Seluruh checklist persiapan Completed (otomatis oleh sistem)', 'Sistem')
    } else if (
      evt.status === 'Ready' &&
      evt.checklist.some((c) => c.status !== 'Completed')
    ) {
      changeStatus(eventId, 'Preparation', 'Ada checklist yang dibuka kembali', 'Sistem')
    }
  }

  function addEvent(payload: {
    name: string
    eventType: BrdEventType
    format: EventFormat
    branchNo: number
    location: string
    date: string
    timeRange: string
    goal: string
    products: string[]
    picName: string
    proposalPdfName: string
    budgets: BudgetItemV2[]
    submitImmediately: boolean
  }): EventV2 {
    const branch = BRANCHES_V2.find((b) => b.no === payload.branchNo) || BRANCHES_V2[0]
    const effectiveTier = payload.format === 'Event Kit' ? 'C' : branch.tier
    const kpiTarget = TIER_KPI_TARGETS[effectiveTier]
    const nextId = Math.max(...allEvents.value.map((e) => e.id), 100) + 1
    const slug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') + `-${nextId}`

    const initialStatus: EventStatusV2 = payload.submitImmediately ? 'Submitted' : 'Draft'

    const newEvent: EventV2 = {
      id: nextId,
      code: `EVT27-${branch.code.replace('KMB-', '')}-${String(nextId).padStart(3, '0')}`,
      name: payload.name,
      slug,
      eventType: payload.eventType,
      format: payload.format,
      branchNo: branch.no,
      branchName: branch.name,
      area: branch.area,
      staffSlot: branch.staffSlot,
      cluster: branch.cluster,
      branchTier: branch.tier,
      effectiveKpiTier: effectiveTier,
      location: payload.location,
      date: payload.date,
      timeRange: payload.timeRange || '09:00 - 15:00 WIB',
      goal: payload.goal,
      products: payload.products.length ? payload.products : ['Kencana Truss'],
      picName: payload.picName || branch.kacab,
      targetParticipants: kpiTarget.pesertaHadir,
      targetCustomers: Math.round(kpiTarget.pesertaHadir * 0.7),
      targetLeads: kpiTarget.leadsValid,
      proposalPdfName: payload.proposalPdfName || 'Proposal_Event_2027.pdf',
      status: initialStatus,
      budgets: payload.budgets,
      checklist: [
        { id: `chk-${nextId}-1`, activity: 'Penetapan lokasi & konfirmasi venue', pic: branch.staffSlot, deadline: payload.date, status: 'Not Started' },
        { id: `chk-${nextId}-2`, activity: 'Konfirmasi peserta & undangan', pic: `Cabang ${branch.name}`, deadline: payload.date, status: 'Not Started' },
        { id: `chk-${nextId}-3`, activity: 'Siapkan QR Survey & materi promosi', pic: branch.staffSlot, deadline: payload.date, status: 'Not Started' },
        ...(payload.format === 'Event Kit'
          ? [{ id: `chk-${nextId}-kit`, activity: 'Event Kit diterima cabang', pic: `Cabang ${branch.name}`, deadline: payload.date, status: 'Not Started' as const }]
          : []),
      ],
      execution: {
        invitationsSent: kpiTarget.pesertaHadir + 15,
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
        surveyUrl: `https://kencana.org/event/survei/${slug}`,
        minRequired: Math.max(10, Math.round(kpiTarget.pesertaHadir * 0.35)),
        responses: [],
      },
      auditTrail: [
        {
          id: `aud-${nextId}-1`,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: previewRole.value,
          role: previewRole.value,
          fromStatus: '-',
          toStatus: initialStatus,
          note: payload.submitImmediately ? 'Pengajuan baru dikirim ke Staff Event area' : 'Disimpan sebagai Draft',
        },
      ],
    }

    allEvents.value.unshift(newEvent)
    return newEvent
  }

  function hasAreaScheduleConflict(evt: EventV2): boolean {
    if (evt.status === 'Cancelled' || evt.status === 'Rejected') return false
    return allEvents.value.some(
      (other) =>
        other.id !== evt.id &&
        other.date === evt.date &&
        other.area === evt.area &&
        other.status !== 'Cancelled' &&
        other.status !== 'Rejected'
    )
  }

  return {
    previewRole,
    allEvents,
    scopedEvents,
    canSeeLeadPii,
    changeStatus,
    toggleChecklistItem,
    addEvent,
    hasAreaScheduleConflict,
  }
}
