<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { QrCode } from 'lucide-vue-next'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import type { EventV2 } from '../../data/eventsV2Mock'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'

const store = useEventsV2Store()
const currentPage = ref(1)
const pageSize = ref(10)
const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)

watch(pageSize, () => {
  currentPage.value = 1
})

const executionEvents = computed(() =>
  store.allEvents.value.filter((e) => ['Ready', 'In Progress', 'Completed', 'Evaluation', 'Closed'].includes(e.status))
)

const paginatedExecutionEvents = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return executionEvents.value.slice(start, start + pageSize.value)
})

const totals = computed(() => {
  const list = executionEvents.value
  const invitations = list.reduce((s, e) => s + e.execution.invitationsSent, 0)
  const actual = list.reduce((s, e) => s + e.execution.actualParticipants, 0)
  const newPart = list.reduce((s, e) => s + e.execution.newParticipants, 0)
  const dayHOrders = list.reduce((s, e) => s + e.execution.dayHOrders, 0)
  const attendanceRate = invitations > 0 ? `${Math.round((actual / invitations) * 100)}%` : '-'
  return { invitations, actual, newPart, dayHOrders, attendanceRate }
})

function openDetail(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · BRD 5.6 + QR Survey (Data Pratinjau)"
      title="Event Execution"
      description="Pencatatan kehadiran peserta, peserta baru vs customer existing, order hari H, dokumentasi foto JPG (maks. 10 MB), dan distribusi QR Survey."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Event Execution' },
      ]"
    />

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <CorpKpiCard label="Undangan Terkirim" :value="totals.invitations" unit="undangan" context="Total undangan event aktif/selesai" />
      <CorpKpiCard label="Peserta Hadir" :value="totals.actual" unit="orang" :context="`Attendance Rate: ${totals.attendanceRate}`" accent="navy" />
      <CorpKpiCard label="Peserta Baru" :value="totals.newPart" unit="orang" context="Belum pernah bertransaksi di cabang" accent="success" />
      <CorpKpiCard label="Order Hari H" :value="totals.dayHOrders" unit="transaksi" context="Surat Pesanan di lokasi acara" accent="orange" />
    </div>

    <div class="corp-surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-3">Kode &amp; Event</th>
              <th class="px-4 py-3">Cabang / Format</th>
              <th class="px-4 py-3 text-right">Undangan</th>
              <th class="px-4 py-3 text-right">Konfirmasi</th>
              <th class="px-4 py-3 text-right">Hadir (Baru / Existing)</th>
              <th class="px-4 py-3 text-right">Order Hari H</th>
              <th class="px-4 py-3 text-right">Foto &amp; QR Survey</th>
              <th class="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr
              v-for="evt in paginatedExecutionEvents"
              :key="evt.id"
              @click="openDetail(evt)"
              class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <td class="px-4 py-3">
                <span class="font-mono text-[11px] text-[#64748B] block">{{ evt.code }} · {{ evt.date }}</span>
                <span class="font-semibold text-[#263445] dark:text-white">{{ evt.name }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-medium block">{{ evt.branchName }}</span>
                <span class="text-[11px] text-[#64748B]">{{ evt.format }}</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums">{{ evt.execution.invitationsSent }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ evt.execution.confirmedParticipants }}</td>
              <td class="px-4 py-3 text-right tabular-nums">
                <strong>{{ evt.execution.actualParticipants }}</strong>
                <span class="text-[#64748B] block text-[11px]">{{ evt.execution.newParticipants }} baru / {{ evt.execution.existingCustomers }} existing</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums font-semibold">{{ evt.execution.dayHOrders }}</td>
              <td class="px-4 py-3 text-right tabular-nums">
                <span class="block">{{ evt.execution.photosCount }} JPG</span>
                <span class="inline-flex items-center gap-1 text-[11px] text-[#203B5B] dark:text-slate-300">
                  <QrCode class="w-3 h-3" /> {{ evt.survey.responses.length }} respon
                </span>
              </td>
              <td class="px-4 py-3"><EventV2StatusBadge :status="evt.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="executionEvents.length"
      />
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
  </div>
</template>
