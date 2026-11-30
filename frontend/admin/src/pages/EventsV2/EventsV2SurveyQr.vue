<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import QRCode from 'qrcode'
import { QrCode as QrIcon, Copy, Check, Download, Eye, Search, Lock } from 'lucide-vue-next'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import type { EventV2 } from '../../data/eventsV2Mock'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'

const store = useEventsV2Store()

const search = ref('')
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
      width: 240,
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
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · Integrasi Survei Digital"
      title="QR Survei Event (V2)"
      description="Setiap event BRD v1.3 (Hadir Staff maupun Event Kit) dilengkapi tautan & QR Code survei peserta untuk mengukur awareness dan feedback."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'QR Survei Event' },
      ]"
    >
      <template #actions>
        <div class="relative w-full sm:w-64">
          <Search class="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-2.5" />
          <input v-model="search" type="text" placeholder="Cari event atau cabang..." class="corp-input pl-8 text-slate-800 dark:text-slate-100" />
        </div>
      </template>
    </CorpPageHeader>

    <div v-if="!store.canSeeLeadPii.value" class="p-3.5 rounded-lg bg-[#F3F5F7] dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700 flex items-center gap-2.5 text-xs text-[#64748B]">
      <Lock class="w-4 h-4 shrink-0" />
      <span>Tautan &amp; QR Code tetap tersedia, sedangkan detail identitas responden dilindungi sesuai kebijakan privasi UU PDP BRD v1.3.</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="evt in filteredEvents"
        :key="evt.id"
        class="corp-surface p-4 flex flex-col justify-between gap-3"
      >
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono font-semibold text-[#203B5B] dark:text-slate-300">{{ evt.code }}</span>
            <EventV2StatusBadge :status="evt.status" />
          </div>
          <h3 class="font-semibold text-sm text-[#263445] dark:text-white leading-snug">{{ evt.name }}</h3>
          <p class="text-xs text-[#64748B] mt-1">{{ evt.branchName }} ({{ evt.staffSlot }}) · {{ evt.date }}</p>

          <div class="mt-3 p-2.5 rounded bg-[#F3F5F7] dark:bg-slate-800/70 border border-[#E0E5EB] dark:border-slate-700 text-[11px] font-mono text-[#64748B] break-all">
            {{ evt.survey.surveyUrl }}
          </div>
        </div>

        <div class="pt-3 border-t border-[#E0E5EB] dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
          <span class="font-semibold text-[#203B5B] dark:text-slate-200 tabular-nums">{{ evt.survey.responses.length }} / {{ evt.survey.minRequired }} respon</span>
          <div class="flex items-center gap-1.5">
            <button @click="copyLink(evt)" class="corp-btn-secondary py-1 px-2" title="Salin URL">
              <Check v-if="copiedId === evt.id" class="w-3.5 h-3.5 text-emerald-600" />
              <Copy v-else class="w-3.5 h-3.5" />
            </button>
            <button @click="openQrPreview(evt)" class="corp-btn-navy py-1 px-2.5">
              <QrIcon class="w-3.5 h-3.5" /> QR
            </button>
            <button @click="openResponses(evt)" class="corp-btn-primary py-1 px-2.5">
              <Eye class="w-3.5 h-3.5" /> Hasil
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- QR Modal -->
    <div v-if="qrEvent" class="corp-modal-backdrop" @click.self="qrEvent = null">
      <div class="corp-modal-panel p-5 max-w-sm w-full text-center space-y-4">
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">QR Code Survei</span>
          <h3 class="font-semibold text-sm text-[#263445] dark:text-white mt-0.5">{{ qrEvent.name }}</h3>
          <p class="text-xs text-[#64748B]">{{ qrEvent.branchName }} · {{ qrEvent.code }}</p>
        </div>
        <div class="flex justify-center">
          <canvas ref="qrCanvas" class="rounded border border-[#E0E5EB] bg-white p-2 dark:bg-slate-900 dark:border-slate-700/80"></canvas>
        </div>
        <p class="text-[11px] font-mono text-[#64748B] break-all">{{ qrEvent.survey.surveyUrl }}</p>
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
