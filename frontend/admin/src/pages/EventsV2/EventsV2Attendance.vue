<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import ExcelJS from 'exceljs'
import { QrCode, UserPlus, Download, CheckCircle2, RotateCcw, Trash2, Search } from 'lucide-vue-next'
import { laravelClient } from '../../services/http/laravelClient'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'

interface EventOption {
  id: number
  code?: string
  name: string
  slug?: string
  event_date?: string
  location?: string
  target_participants?: number
}

interface Participant {
  id: number
  event_id: number
  name: string
  email?: string | null
  phone?: string | null
  company?: string | null
  qr_token: string
  checked_in_at?: string | null
  notes?: string | null
}

interface Summary {
  total: number
  checked_in: number
  pending: number
  target_participants: number
}

const events = ref<EventOption[]>([])
const selectedEventId = ref<number | null>(null)
const selectedEvent = computed(() => events.value.find((e) => e.id === selectedEventId.value) || null)
const selfCheckInUrl = computed(() => {
  if (!selectedEvent.value) return ''
  const identifier = selectedEvent.value.slug || selectedEvent.value.id
  const origin = window.location.origin.replace(':5173', ':3000')
  return `${origin}/event/absen/${identifier}`
})
const qrImageUrl = computed(() =>
  selfCheckInUrl.value
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(selfCheckInUrl.value)}`
    : ''
)

function copySelfCheckInUrl() {
  if (!selfCheckInUrl.value) return
  navigator.clipboard.writeText(selfCheckInUrl.value)
  showFeedback('success', 'Link Self Check-in berhasil disalin!')
}
const participants = ref<Participant[]>([])
const summary = ref<Summary>({ total: 0, checked_in: 0, pending: 0, target_participants: 0 })

const loadingEvents = ref(false)
const loadingParticipants = ref(false)
const submitting = ref(false)

const search = ref('')
const statusFilter = ref<'all' | 'checked_in' | 'pending'>('all')
const qrInput = ref('')
const feedback = ref<{ type: 'success' | 'error'; message: string } | null>(null)

const showAddModal = ref(false)
const newParticipant = ref({
  name: '',
  email: '',
  phone: '',
  company: '',
  notes: '',
})

const filteredParticipants = computed(() => {
  const q = search.value.trim().toLowerCase()
  return participants.value.filter((p) => {
    if (statusFilter.value === 'checked_in' && !p.checked_in_at) return false
    if (statusFilter.value === 'pending' && p.checked_in_at) return false
    if (!q) return true
    return (
      p.name.toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.phone || '').toLowerCase().includes(q) ||
      (p.company || '').toLowerCase().includes(q) ||
      p.qr_token.toLowerCase().includes(q)
    )
  })
})

function showFeedback(type: 'success' | 'error', message: string) {
  feedback.value = { type, message }
  setTimeout(() => {
    if (feedback.value?.message === message) {
      feedback.value = null
    }
  }, 4000)
}

async function fetchEvents() {
  loadingEvents.value = true
  try {
    const res = await laravelClient.get('/admin/events', { params: { per_page: 100 } })
    const list = res.data?.data?.data || res.data?.data || []
    events.value = Array.isArray(list) ? list : []
    if (events.value.length > 0 && !selectedEventId.value) {
      selectedEventId.value = events.value[0].id
    }
  } catch (err: any) {
    showFeedback('error', err?.response?.data?.message || 'Gagal memuat daftar event.')
  } finally {
    loadingEvents.value = false
  }
}

async function fetchParticipants() {
  if (!selectedEventId.value) return
  loadingParticipants.value = true
  try {
    const res = await laravelClient.get(`/admin/events/${selectedEventId.value}/participants`)
    const data = res.data?.data
    participants.value = data?.participants || []
    summary.value = data?.summary || { total: 0, checked_in: 0, pending: 0, target_participants: 0 }
  } catch (err: any) {
    showFeedback('error', err?.response?.data?.message || 'Gagal memuat daftar peserta.')
  } finally {
    loadingParticipants.value = false
  }
}

async function handleQrCheckIn() {
  const token = qrInput.value.trim()
  if (!token || !selectedEventId.value) return
  submitting.value = true
  try {
    const res = await laravelClient.post(`/admin/events/${selectedEventId.value}/check-in`, {
      qr_token: token,
    })
    showFeedback('success', res.data?.message || 'Check-in berhasil.')
    qrInput.value = ''
    await fetchParticipants()
  } catch (err: any) {
    showFeedback('error', err?.response?.data?.message || 'QR token tidak valid.')
  } finally {
    submitting.value = false
  }
}

async function handleManualCheckIn(participant: Participant) {
  if (!selectedEventId.value) return
  submitting.value = true
  try {
    const res = await laravelClient.post(`/admin/events/${selectedEventId.value}/check-in`, {
      participant_id: participant.id,
    })
    showFeedback('success', res.data?.message || 'Check-in berhasil.')
    await fetchParticipants()
  } catch (err: any) {
    showFeedback('error', err?.response?.data?.message || 'Gagal check-in peserta.')
  } finally {
    submitting.value = false
  }
}

async function handleUndoCheckIn(participant: Participant) {
  if (!selectedEventId.value) return
  submitting.value = true
  try {
    const res = await laravelClient.post(
      `/admin/events/${selectedEventId.value}/participants/${participant.id}/undo-check-in`
    )
    showFeedback('success', res.data?.message || 'Check-in dibatalkan.')
    await fetchParticipants()
  } catch (err: any) {
    showFeedback('error', err?.response?.data?.message || 'Gagal membatalkan check-in.')
  } finally {
    submitting.value = false
  }
}

async function handleAddParticipant() {
  if (!selectedEventId.value || !newParticipant.value.name.trim()) return
  submitting.value = true
  try {
    await laravelClient.post(`/admin/events/${selectedEventId.value}/participants`, {
      name: newParticipant.value.name.trim(),
      email: newParticipant.value.email.trim() || null,
      phone: newParticipant.value.phone.trim() || null,
      company: newParticipant.value.company.trim() || null,
      notes: newParticipant.value.notes.trim() || null,
    })
    showFeedback('success', 'Peserta berhasil ditambahkan.')
    newParticipant.value = { name: '', email: '', phone: '', company: '', notes: '' }
    showAddModal.value = false
    await fetchParticipants()
  } catch (err: any) {
    showFeedback('error', err?.response?.data?.message || 'Gagal menambahkan peserta.')
  } finally {
    submitting.value = false
  }
}

async function handleDeleteParticipant(participant: Participant) {
  if (!selectedEventId.value) return
  if (!confirm(`Hapus peserta "${participant.name}"?`)) return
  submitting.value = true
  try {
    await laravelClient.delete(`/admin/events/${selectedEventId.value}/participants/${participant.id}`)
    showFeedback('success', 'Peserta dihapus.')
    await fetchParticipants()
  } catch (err: any) {
    showFeedback('error', err?.response?.data?.message || 'Gagal menghapus peserta.')
  } finally {
    submitting.value = false
  }
}

async function handleExportCsv() {
  if (!selectedEventId.value) return
  try {
    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet('Absensi Event')

    const eventName =
      events.value.find((e) => e.id === selectedEventId.value)?.name || `Event #${selectedEventId.value}`

    sheet.mergeCells('A1:H1')
    const titleCell = sheet.getCell('A1')
    titleCell.value = `Rekap Absensi Event: ${eventName}`
    titleCell.font = { name: 'Calibri', size: 13, bold: true }

    sheet.mergeCells('A2:H2')
    const dateCell = sheet.getCell('A2')
    dateCell.value = `Diekspor pada: ${new Date().toLocaleString('id-ID')}`
    dateCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF64748B' } }

    sheet.addRow([])

    const headers = ['No', 'Nama', 'No. HP', 'Perusahaan/Instansi', 'QR Token', 'Status', 'Waktu Check-in', 'Catatan']
    const headerRow = sheet.addRow(headers)
    headerRow.height = 24
    headerRow.eachCell((cell) => {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } }
      cell.alignment = { vertical: 'middle', horizontal: 'left' }
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      }
    })
    headerRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }
    headerRow.getCell(6).alignment = { vertical: 'middle', horizontal: 'center' }
    headerRow.getCell(7).alignment = { vertical: 'middle', horizontal: 'center' }

    participants.value.forEach((p, idx) => {
      const checkedIn = p.checked_in_at
        ? new Date(p.checked_in_at).toLocaleString('id-ID')
        : '-'
      const row = sheet.addRow([
        idx + 1,
        p.name,
        p.phone || '-',
        p.company || '-',
        p.qr_token,
        p.checked_in_at ? 'Hadir' : 'Belum Hadir',
        checkedIn,
        p.notes || '-',
      ])
      row.height = 20
      row.eachCell((cell, colNumber) => {
        cell.font = { name: 'Calibri', size: 11 }
        cell.alignment = {
          vertical: 'middle',
          horizontal: colNumber === 1 || colNumber === 6 || colNumber === 7 ? 'center' : 'left',
        }
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        }
      })
      row.getCell(3).numFmt = '@'
      row.getCell(5).numFmt = '@'
    })

    sheet.columns = [
      { width: 6 },
      { width: 26 },
      { width: 18 },
      { width: 26 },
      { width: 38 },
      { width: 14 },
      { width: 22 },
      { width: 28 },
    ]

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `absensi-event-${selectedEventId.value}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (err: any) {
    showFeedback('error', 'Gagal mengunduh file Excel.')
  }
}

watch(selectedEventId, () => {
  fetchParticipants()
})

onMounted(() => {
  fetchEvents()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <CorpPageHeader
      title="Absensi & Check-in Event"
      subtitle="Kelola daftar peserta, scan QR token, check-in manual, dan export rekap kehadiran."
    >
      <template #actions>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            :disabled="!selectedEventId"
            @click="handleExportCsv"
          >
            <Download class="w-4 h-4" />
            Export Excel
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            :disabled="!selectedEventId"
            @click="showAddModal = true"
          >
            <UserPlus class="w-4 h-4" />
            Tambah Peserta
          </button>
        </div>
      </template>
    </CorpPageHeader>

    <div
      v-if="feedback"
      :class="[
        'px-4 py-3 rounded-lg text-sm font-medium border',
        feedback.type === 'success'
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
          : 'bg-red-50 text-red-800 border-red-200',
      ]"
    >
      {{ feedback.message }}
    </div>

    <!-- Event Selector & QR Check-in -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 bg-white p-4 rounded-xl border border-slate-200">
      <div>
        <label class="block text-xs font-semibold text-slate-600 uppercase mb-1">Pilih Event</label>
        <select
          v-model="selectedEventId"
          class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          :disabled="loadingEvents"
        >
          <option v-if="events.length === 0" :value="null">Belum ada event</option>
          <option v-for="ev in events" :key="ev.id" :value="ev.id">
            {{ ev.code ? `[${ev.code}] ` : '' }}{{ ev.name }} {{ ev.event_date ? `(${ev.event_date})` : '' }}
          </option>
        </select>
      </div>

      <form @submit.prevent="handleQrCheckIn">
        <label class="block text-xs font-semibold text-slate-600 uppercase mb-1">
          Scan / Input QR Token Check-in
        </label>
        <div class="flex gap-2">
          <div class="relative flex-1">
            <QrCode class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              v-model="qrInput"
              type="text"
              placeholder="Scan QR atau tempel token peserta lalu tekan Enter..."
              class="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              :disabled="!selectedEventId || submitting"
            />
          </div>
          <button
            type="submit"
            class="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
            :disabled="!qrInput.trim() || !selectedEventId || submitting"
          >
            Check-in
          </button>
        </div>
      </form>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <CorpKpiCard label="Total Pendaftar" :value="summary.total" />
      <CorpKpiCard label="Sudah Hadir" :value="summary.checked_in" accent="success" />
      <CorpKpiCard label="Belum Hadir" :value="summary.pending" accent="warning" />
      <CorpKpiCard label="Target Peserta" :value="summary.target_participants" />
    </div>

    <!-- QR Self Check-in Event -->
    <div
      v-if="selectedEvent && selfCheckInUrl"
      class="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-5"
    >
      <img
        :src="qrImageUrl"
        alt="QR Self Check-in Event"
        class="w-32 h-32 rounded-lg border border-slate-200 shrink-0 bg-white p-1"
      />
      <div class="space-y-2 text-center sm:text-left">
        <div class="text-sm font-semibold text-slate-900">QR Self Check-in Peserta (Tinggal Scan &amp; Join)</div>
        <p class="text-xs text-slate-500">
          Tampilkan atau cetak QR ini di lokasi event. Peserta cukup scan pakai kamera HP lalu isi nama dan klik
          <strong>Join / Hadir</strong>.
        </p>
        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <code class="px-2.5 py-1 rounded bg-slate-100 text-xs text-slate-700 break-all">{{ selfCheckInUrl }}</code>
          <button
            type="button"
            class="px-3 py-1 rounded-md border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
            @click="copySelfCheckInUrl"
          >
            Salin Link
          </button>
        </div>
      </div>
    </div>

    <!-- Filter & Table -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div class="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
        <div class="relative flex-1 max-w-md">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama, email, no. HP, perusahaan, atau token..."
            class="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div class="flex items-center gap-2">
          <select
            v-model="statusFilter"
            class="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Semua Status</option>
            <option value="checked_in">Sudah Hadir</option>
            <option value="pending">Belum Hadir</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
            <tr>
              <th class="px-4 py-3">Nama</th>
              <th class="px-4 py-3">Kontak</th>
              <th class="px-4 py-3">Perusahaan/Instansi</th>
              <th class="px-4 py-3">QR Token</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr v-if="loadingParticipants">
              <td colspan="6" class="px-4 py-8 text-center text-slate-500">Memuat data peserta...</td>
            </tr>
            <tr v-else-if="filteredParticipants.length === 0">
              <td colspan="6" class="px-4 py-8 text-center text-slate-500">
                Belum ada peserta yang sesuai.
              </td>
            </tr>
            <tr v-for="p in filteredParticipants" :key="p.id" class="hover:bg-slate-50">
              <td class="px-4 py-3 font-medium text-slate-900">{{ p.name }}</td>
              <td class="px-4 py-3 text-slate-600">
                <div v-if="p.email">{{ p.email }}</div>
                <div v-if="p.phone" :class="p.email ? 'text-xs text-slate-400' : ''">{{ p.phone }}</div>
                <div v-if="!p.email && !p.phone">-</div>
              </td>
              <td class="px-4 py-3 text-slate-600">{{ p.company || '-' }}</td>
              <td class="px-4 py-3 font-mono text-xs text-slate-500">{{ p.qr_token }}</td>
              <td class="px-4 py-3">
                <span
                  v-if="p.checked_in_at"
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800"
                >
                  <CheckCircle2 class="w-3.5 h-3.5" />
                  Hadir
                </span>
                <span
                  v-else
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700"
                >
                  Belum Hadir
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <button
                    v-if="!p.checked_in_at"
                    type="button"
                    class="px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                    :disabled="submitting"
                    @click="handleManualCheckIn(p)"
                  >
                    Check-in
                  </button>
                  <button
                    v-else
                    type="button"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-100"
                    :disabled="submitting"
                    @click="handleUndoCheckIn(p)"
                  >
                    <RotateCcw class="w-3 h-3" />
                    Batal
                  </button>
                  <button
                    type="button"
                    class="p-1.5 rounded-md text-red-600 hover:bg-red-50"
                    :disabled="submitting"
                    title="Hapus peserta"
                    @click="handleDeleteParticipant(p)"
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

    <!-- Add Participant Modal -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div class="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <h3 class="text-lg font-semibold text-slate-900">Tambah Peserta Event</h3>
        <form class="space-y-3" @submit.prevent="handleAddParticipant">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Nama Lengkap *</label>
            <input
              v-model="newParticipant.name"
              type="text"
              required
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input
              v-model="newParticipant.email"
              type="email"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">No. HP / WhatsApp</label>
            <input
              v-model="newParticipant.phone"
              type="text"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Perusahaan / Instansi</label>
            <input
              v-model="newParticipant.company"
              type="text"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Catatan</label>
            <input
              v-model="newParticipant.notes"
              type="text"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
              @click="showAddModal = false"
            >
              Batal
            </button>
            <button
              type="submit"
              class="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              :disabled="submitting || !newParticipant.name.trim()"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
