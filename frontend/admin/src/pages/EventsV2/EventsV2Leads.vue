<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Lock, Search } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/authStore'
import { formatRupiahId } from '../../data/eventsV2Mock'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'

interface LeadItemV2 {
  id: string
  eventCode: string
  branchName: string
  name: string
  phone: string
  profession: string
  company: string
  productInterest: string
  isHot: boolean
  picFollowUp: string
  followUpDate: string
  status: 'New Lead' | 'Contacted' | 'Follow-up' | 'Quotation' | 'Negotiation' | 'Won' | 'Lost'
  potentialValue: number
  spNumber?: string
  spValue?: number
}

const authStore = useAuthStore()
const search = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

watch([search, filterStatus, pageSize], () => {
  currentPage.value = 1
})

// Sesuai BRD 4.3 & 9.3: PII leads hanya terlihat oleh Staff Event area & Manager Marketing (atau super_admin)
const canAccessPii = computed(() =>
  authStore.isSuperAdmin || authStore.isEventStaff || authStore.hasPermission('events.manage')
)

const leads = ref<LeadItemV2[]>([
  { id: 'LD-2701', eventCode: 'EVT27-JKT-001', branchName: 'JAKARTA', name: 'Hendra Wijaya', phone: '0812-8890-1122', profession: 'Kontraktor', company: 'CV Karya Baja Mandiri', productInterest: 'Kencana Truss', isHot: true, picFollowUp: 'RM Retail Jakarta', followUpDate: '2027-01-17', status: 'Won', potentialValue: 95000000, spNumber: 'SP-JKT-27019', spValue: 92000000 },
  { id: 'LD-2702', eventCode: 'EVT27-JKT-001', branchName: 'JAKARTA', name: 'Agus Setiawan', phone: '0813-4421-9088', profession: 'Aplikator', company: 'PT Bangun Nusantara', productInterest: 'Insulasi Atap', isHot: true, picFollowUp: 'RM Retail Jakarta', followUpDate: '2027-01-18', status: 'Quotation', potentialValue: 48000000 },
  { id: 'LD-2703', eventCode: 'EVT27-BDG-002', branchName: 'BANDUNG', name: 'Yudi Pratama', phone: '0856-2201-7712', profession: 'Arsitek', company: 'Arsitek Studio Bdg', productInterest: 'Genteng Metal Kencana', isHot: false, picFollowUp: 'Kacab Bandung', followUpDate: '2027-02-14', status: 'Follow-up', potentialValue: 35000000 },
  { id: 'LD-2704', eventCode: 'EVT27-BDG-002', branchName: 'BANDUNG', name: 'Siti Rahma', phone: '0811-2233-4455', profession: 'Kontraktor', company: 'CV Griya Indah', productInterest: 'Kencana Truss', isHot: true, picFollowUp: 'Kacab Bandung', followUpDate: '2027-02-13', status: 'Won', potentialValue: 64000000, spNumber: 'SP-BDG-27044', spValue: 64000000 },
  { id: 'LD-2705', eventCode: 'EVT27-GRT-005', branchName: 'GRESIK', name: 'Slamet Riyadi', phone: '0822-9981-3300', profession: 'Mandor', company: 'Mandor Konstruksi Gresik', productInterest: 'Reng Kencana', isHot: true, picFollowUp: 'Kacab Gresik', followUpDate: '2027-02-04', status: 'Won', potentialValue: 18500000, spNumber: 'SP-GRS-27008', spValue: 18500000 },
])

const filteredLeads = computed(() => {
  const q = search.value.trim().toLowerCase()
  return leads.value.filter((l) => {
    if (filterStatus.value && l.status !== filterStatus.value) return false
    if (q) {
      return (
        l.id.toLowerCase().includes(q) ||
        l.branchName.toLowerCase().includes(q) ||
        l.productInterest.toLowerCase().includes(q) ||
        (canAccessPii.value && (l.name.toLowerCase().includes(q) || l.company.toLowerCase().includes(q)))
      )
    }
    return true
  })
})

const paginatedLeads = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredLeads.value.slice(start, start + pageSize.value)
})

const leadSummary = computed(() => {
  const total = leads.value.length
  const hot = leads.value.filter((l) => l.isHot).length
  const won = leads.value.filter((l) => l.status === 'Won')
  const wonValue = won.reduce((s, l) => s + (l.spValue || 0), 0)
  return { total, hot, wonCount: won.length, wonValue }
})

function statusVariant(st: LeadItemV2['status']): 'success' | 'warning' | 'danger' | 'neutral' | 'navy' {
  if (st === 'Won') return 'success'
  if (st === 'Lost') return 'danger'
  if (st === 'Quotation' || st === 'Negotiation') return 'navy'
  if (st === 'Follow-up' || st === 'Contacted') return 'warning'
  return 'neutral'
}

function maskText(val: string): string {
  if (canAccessPii.value) return val
  return '•••••••• (Terlindungi UU PDP)'
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · BRD 5.7 (Fase P1 — Pratinjau UI)"
      title="Lead & Sales Follow-up"
      description="Pipeline tindak lanjut leads (SLA 3 hari), deteksi duplikat (No HP, Nama, Profesi, Instansi), dan kontribusi Surat Pesanan maks. 30 hari."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Lead & Sales Follow-up' },
      ]"
    >
      <template #filters>
        <div class="flex flex-wrap gap-2.5">
          <div class="relative flex-1 min-w-[220px]">
            <Search class="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-2.5" />
            <input v-model="search" type="text" placeholder="Cari ID lead, cabang, atau produk..." class="corp-input pl-8 text-slate-800 dark:text-slate-100" />
          </div>
          <select v-model="filterStatus" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Semua Status Pipeline</option>
            <option v-for="s in ['New Lead', 'Contacted', 'Follow-up', 'Quotation', 'Negotiation', 'Won', 'Lost']" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
      </template>
    </CorpPageHeader>

    <div v-if="!canAccessPii" class="p-3.5 rounded-lg bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700 flex items-center gap-2.5 text-xs text-[#64748B]">
      <Lock class="w-4 h-4 shrink-0" />
      <span>Identitas pribadi lead (Nama, No HP, Instansi) disamarkan sesuai pembatasan akses data pribadi UU PDP (BRD Bagian 9 #3).</span>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <CorpKpiCard label="Total Leads Pipeline" :value="leadSummary.total" unit="lead" context="Identitas unik: No HP + Nama + Profesi + Instansi" />
      <CorpKpiCard label="Leads Hot" :value="leadSummary.hot" unit="lead" context="Siap beli dalam 30 hari" accent="orange" />
      <CorpKpiCard label="Konversi Won (<= 30h)" :value="leadSummary.wonCount" unit="SP" context="Sudah menjadi Surat Pesanan" accent="success" />
      <CorpKpiCard label="Nilai Sales Contribution" :value="formatRupiahId(leadSummary.wonValue)" context="Total nilai Surat Pesanan 30 hari" accent="navy" />
    </div>

    <div class="corp-surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-3">ID &amp; Sumber Event</th>
              <th class="px-4 py-3">Identitas Lead (UU PDP)</th>
              <th class="px-4 py-3">Produk &amp; Label</th>
              <th class="px-4 py-3">PIC &amp; Tgl Follow-up</th>
              <th class="px-4 py-3 text-right">Nilai Potensi / SP</th>
              <th class="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr v-for="l in paginatedLeads" :key="l.id" class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40">
              <td class="px-4 py-3">
                <span class="font-mono font-semibold text-[#203B5B] dark:text-slate-200 block">{{ l.id }}</span>
                <span class="text-[11px] text-[#64748B]">{{ l.eventCode }} · {{ l.branchName }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-semibold block">{{ maskText(l.name) }}</span>
                <span class="text-[11px] text-[#64748B] block">{{ maskText(l.phone) }} · {{ l.profession }} ({{ maskText(l.company) }})</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-medium block">{{ l.productInterest }}</span>
                <CorpStatusBadge v-if="l.isHot" label="Hot" variant="warning" />
              </td>
              <td class="px-4 py-3">
                <span class="block">{{ l.picFollowUp }}</span>
                <span class="text-[11px] text-[#64748B] tabular-nums">{{ l.followUpDate }}</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums">
                <span class="font-semibold block">{{ formatRupiahId(l.spValue || l.potentialValue) }}</span>
                <span v-if="l.spNumber" class="text-[11px] text-emerald-700 font-mono dark:text-emerald-300">{{ l.spNumber }}</span>
              </td>
              <td class="px-4 py-3"><CorpStatusBadge :label="l.status" :variant="statusVariant(l.status)" /></td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="filteredLeads.length"
      />
    </div>
  </div>
</template>
