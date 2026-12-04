<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import QRCode from 'qrcode'
import { QrCode as QrIcon, Copy, Check, Download, Eye, Search, Lock } from 'lucide-vue-next'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import type { EventV2 } from '../../data/eventsV2Mock'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'

const store = useEventsV2Store()

const search = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const copiedId = ref<number | null>(null)
const qrEvent = ref<EventV2 | null>(null)
const qrCanvas = ref<HTMLCanvasElement | null>(null)
const detailEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)

const filteredEvents = computed(() => {
  const q = search.value.trim().toLowerCase()
  return store.allEvents.value.filter((e) => {
    if (!q) return true
    return (
      e.code.toLowerCase().includes(q) ||
      e.name.toLowerCase().includes(q) ||
      e.branchName.toLowerCase().includes(q)
    )
  })
})

const paginatedEvents = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredEvents.value.slice(start, start + pageSize.value)
})

watch([search, pageSize], () => {
  currentPage.value = 1
})

function copyLink(evt: EventV2) {
  navigator.clipboard.writeText(evt.survey.surveyUrl)
  copiedId.value = evt.id
  setTimeout(() => {
    copiedId.value = null
  }, 2000)
}

async function openQrPreview(evt: EventV2) {
  qrEvent.value = evt
  await nextTick()
  if (qrCanvas.value) {
    await QRCode.toCanvas(qrCanvas.value, evt.survey.surveyUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#203B5B', light: '#ffffff' },
    })
  }
}

async function downloadQr(evt: EventV2) {
  const dataUrl = await QRCode.toDataURL(evt.survey.surveyUrl, {
    width: 800,
    margin: 2,
    color: { dark: '#203B5B', light: '#ffffff' },
  })
  const link = document.createElement('a')
  link.download = `QR_SURVEI_${evt.code}.png`
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function openResponses(evt: EventV2) {
  detailEvent.value = evt
  showDetailModal.value = true
}

function responPct(evt: EventV2) {
  if (!evt.survey.minRequired) return 0
  return Math.min(100, Math.round((evt.survey.responses.length / evt.survey.minRequired) * 100))
}
</script>

<template>
  <div class="space-y-3 text-xs text-[#263445] dark:text-slate-100">
    <!-- Compact 1-Row Toolbar -->
    <div class="corp-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <h1 class="text-sm font-bold text-[#263445] dark:text-white">QR Survei Event</h1>
        <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-semibold tabular-nums">
          {{ filteredEvents.length }} Event
        </span>
        <span
          v-if="!store.canSeeLeadPii.value"
          v-tooltip.top="'Identitas responden disamarkan sesuai UU PDP'"
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs"
        >
          <Lock class="w-3 h-3" /> Responden PDP
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="relative w-52 sm:w-64">
          <Search class="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-2" />
          <input v-model="search" type="text" placeholder="Cari kode, event, cabang..." class="corp-input py-1.5 pl-8 text-xs text-slate-800 dark:text-slate-100" />
        </div>
        <select v-model.number="pageSize" class="corp-select py-1.5 text-xs text-slate-800 dark:text-slate-100">
          <option :value="10">10 / hal</option>
          <option :value="25">25 / hal</option>
          <option :value="50">50 / hal</option>
        </select>
      </div>
    </div>

    <!-- Clean Data Table + Pagination -->
    <div class="corp-surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="corp-table-head">
            <tr>
              <th class="px-3.5 py-2.5">Kode</th>
              <th class="px-3.5 py-2.5">Event</th>
              <th class="px-3.5 py-2.5">Status</th>
              <th class="px-3.5 py-2.5 w-36">Responden</th>
              <th class="px-3.5 py-2.5">Tautan</th>
              <th class="px-3.5 py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr
              v-for="evt in paginatedEvents"
              :key="evt.id"
              class="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
            >
              <td class="px-3.5 py-2 whitespace-nowrap">
                <div class="font-mono font-semibold text-[#203B5B] dark:text-slate-200">{{ evt.code }}</div>
                <div class="text-xs text-[#64748B]">{{ evt.date }}</div>
              </td>
              <td class="px-3.5 py-2">
                <div class="font-semibold text-[#263445] dark:text-white truncate max-w-xs" :title="evt.name">{{ evt.name }}</div>
                <div class="text-xs text-[#64748B]">{{ evt.branchName }} · {{ evt.staffSlot }}</div>
              </td>
              <td class="px-3.5 py-2 whitespace-nowrap">
                <EventV2StatusBadge :status="evt.status" />
              </td>
              <td class="px-3.5 py-2">
                <div class="flex items-center gap-2">
                  <div class="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div class="h-full bg-emerald-500 rounded-full" :style="{ width: `${responPct(evt)}%` }"></div>
                  </div>
                  <span class="font-semibold tabular-nums text-xs whitespace-nowrap">{{ evt.survey.responses.length }}/{{ evt.survey.minRequired }}</span>
                </div>
              </td>
              <td class="px-3.5 py-2 max-w-[240px]">
                <div class="flex items-center gap-1.5">
                  <span class="font-mono text-xs text-[#64748B] truncate block" :title="evt.survey.surveyUrl">{{ evt.survey.surveyUrl }}</span>
                  <button @click="copyLink(evt)" class="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-[#64748B] shrink-0 cursor-pointer" title="Salin Link">
                    <Check v-if="copiedId === evt.id" class="w-3.5 h-3.5 text-emerald-600" />
                    <Copy v-else class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
              <td class="px-3.5 py-2 text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-1.5">
                  <button @click="openQrPreview(evt)" class="corp-btn-navy py-1 px-2 text-xs">
                    <QrIcon class="w-3 h-3" /> QR
                  </button>
                  <button @click="openResponses(evt)" class="corp-btn-primary py-1 px-2 text-xs">
                    <Eye class="w-3 h-3" /> Hasil
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginatedEvents.length">
              <td colspan="6" class="px-4 py-8 text-center text-[#64748B]">Tidak ada event yang cocok.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="filteredEvents.length"
      />
    </div>

    <!-- QR Modal -->
    <div v-if="qrEvent" class="corp-modal-backdrop" @click.self="qrEvent = null">
      <div class="corp-modal-panel p-5 max-w-sm w-full text-center space-y-4">
        <div>
          <span class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">QR Code Survei</span>
          <h3 class="font-semibold text-sm text-[#263445] dark:text-white mt-0.5">{{ qrEvent.name }}</h3>
          <p class="text-xs text-[#64748B]">{{ qrEvent.branchName }} · {{ qrEvent.code }}</p>
        </div>
        <div class="flex justify-center">
          <canvas ref="qrCanvas" class="rounded border border-[#E0E5EB] bg-white p-2 dark:bg-slate-900 dark:border-slate-700"></canvas>
        </div>
        <p class="text-xs font-mono text-[#64748B] break-all">{{ qrEvent.survey.surveyUrl }}</p>
        <div class="flex justify-center gap-2">
          <button @click="downloadQr(qrEvent)" class="corp-btn-primary">
            <Download class="w-3.5 h-3.5" /> Unduh PNG
          </button>
          <button @click="qrEvent = null" class="corp-btn-secondary">Tutup</button>
        </div>
      </div>
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="detailEvent" @close="showDetailModal = false" />
  </div>
</template>
