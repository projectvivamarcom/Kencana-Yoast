<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { X, Calendar, Clock, Timer, Send, CalendarX, Check } from 'lucide-vue-next'
import type { Post } from '../types/post.types'
import { usePostStore } from '../../../stores/postStore'

const props = defineProps<{
  post: Post | null
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'rescheduled', post: Post, newDate: string): void
  (e: 'cancelled', post: Post): void
  (e: 'publishedNow', post: Post): void
}>()

const postStore = usePostStore()

const INDO_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]
const INDO_MONTHS_LOWER = INDO_MONTHS.map(m => m.toLowerCase())
const INDO_MONTHS_SHORT = [
  'jan', 'feb', 'mar', 'apr', 'mei', 'jun',
  'jul', 'agu', 'sep', 'okt', 'nov', 'des'
]

const pad2 = (n: number) => String(n).padStart(2, '0')

function parseDateString(str?: string): { date: string; time: string } {
  const now = new Date()
  const defaultDate = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
  const defaultTime = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`

  if (!str || typeof str !== 'string') {
    return { date: defaultDate, time: defaultTime }
  }

  // 1. Indonesian format: "24 November 2026" or "24 November 2026 pukul 14:30 WIB"
  const indoMatch = str.match(/(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})(?:.*?(\d{1,2})[:.](\d{2}))?/)
  if (indoMatch) {
    const day = parseInt(indoMatch[1], 10)
    const monthRaw = indoMatch[2].toLowerCase()
    let mIdx = INDO_MONTHS_LOWER.indexOf(monthRaw)
    if (mIdx === -1) {
      mIdx = INDO_MONTHS_SHORT.findIndex(s => monthRaw.startsWith(s))
    }
    const year = parseInt(indoMatch[3], 10)
    const hours = indoMatch[4] ? parseInt(indoMatch[4], 10) : now.getHours()
    const minutes = indoMatch[5] ? parseInt(indoMatch[5], 10) : now.getMinutes()

    if (mIdx !== -1 && !isNaN(day) && !isNaN(year)) {
      return {
        date: `${year}-${pad2(mIdx + 1)}-${pad2(day)}`,
        time: `${pad2(hours)}:${pad2(minutes)}`
      }
    }
  }

  // 2. Format: "YYYY/MM/DD at HH:MM am/pm"
  const slashMatch = str.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})(?:.*?(\d{1,2}):(\d{2})\s*(am|pm)?)?/i)
  if (slashMatch) {
    const year = parseInt(slashMatch[1], 10)
    const month = parseInt(slashMatch[2], 10)
    const day = parseInt(slashMatch[3], 10)
    let hours = slashMatch[4] ? parseInt(slashMatch[4], 10) : now.getHours()
    const minutes = slashMatch[5] ? parseInt(slashMatch[5], 10) : now.getMinutes()
    const ampm = slashMatch[6]?.toLowerCase()
    if (ampm === 'pm' && hours < 12) hours += 12
    if (ampm === 'am' && hours === 12) hours = 0

    return {
      date: `${year}-${pad2(month)}-${pad2(day)}`,
      time: `${pad2(hours)}:${pad2(minutes)}`
    }
  }

  const parsed = new Date(str)
  if (!isNaN(parsed.getTime())) {
    return {
      date: `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(parsed.getDate())}`,
      time: `${pad2(parsed.getHours())}:${pad2(parsed.getMinutes())}`
    }
  }

  return { date: defaultDate, time: defaultTime }
}

function formatPublishString(dateVal: string, timeVal: string): string {
  if (!dateVal) return ''
  const parts = dateVal.split('-').map(Number)
  if (parts.length < 3) return dateVal
  const [y, m, d] = parts
  const [hh, mm] = (timeVal || '00:00').split(':').map(Number)
  const monthName = INDO_MONTHS[m - 1] || 'Januari'
  return `${d} ${monthName} ${y} pukul ${pad2(hh)}:${pad2(mm)} WIB`
}

function formatToStandardDatetime(dateVal: string, timeVal: string): string {
  if (!dateVal) return ''
  const [hh, mm] = (timeVal || '00:00').split(':').map(Number)
  return `${dateVal} ${pad2(hh)}:${pad2(mm)}:00`
}

const selectedDate = ref('')
const selectedTime = ref('')
const isSubmitting = ref(false)

watch(
  () => props.post,
  (newPost) => {
    if (newPost) {
      const p = parseDateString(newPost.date)
      selectedDate.value = p.date
      selectedTime.value = p.time
    }
  },
  { immediate: true }
)

const addSpareHours = (hours: number) => {
  const parts = selectedDate.value.split('-').map(Number)
  const [hh, mm] = (selectedTime.value || '00:00').split(':').map(Number)
  const dt = new Date(parts[0], parts[1] - 1, parts[2], hh, mm)
  dt.setHours(dt.getHours() + hours)

  selectedDate.value = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`
  selectedTime.value = `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`
}

const setNow = () => {
  const now = new Date()
  selectedDate.value = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
  selectedTime.value = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`
}

const setPresetSlot = (time: string) => {
  selectedTime.value = time
}

const formattedPreview = computed(() => {
  return formatPublishString(selectedDate.value, selectedTime.value)
})

// Actions
const handleSaveReschedule = async () => {
  if (!props.post) return
  isSubmitting.value = true
  try {
    const displayStr = formattedPreview.value
    const standardStr = formatToStandardDatetime(selectedDate.value, selectedTime.value)
    await postStore.reschedulePost(props.post.id, displayStr, standardStr)
    emit('rescheduled', props.post, displayStr)
    emit('close')
  } finally {
    isSubmitting.value = false
  }
}

const handleCancelSchedule = async () => {
  if (!props.post) return
  if (!confirm(`Batalkan jadwal untuk artikel "${props.post.title}" dan kembalikan statusnya ke Draf?`)) {
    return
  }
  isSubmitting.value = true
  try {
    await postStore.cancelSchedule(props.post.id)
    emit('cancelled', props.post)
    emit('close')
  } finally {
    isSubmitting.value = false
  }
}

const handlePublishNow = async () => {
  if (!props.post) return
  if (!confirm(`Terbitkan artikel "${props.post.title}" SEKARANG juga ke website publik?`)) {
    return
  }
  isSubmitting.value = true
  try {
    await postStore.publishNow(props.post.id)
    emit('publishedNow', props.post)
    emit('close')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div 
    v-if="isOpen && post"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs select-none animate-fadeIn"
    @click.self="emit('close')"
  >
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden animate-scaleIn">
      <!-- Modal Header -->
      <div class="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Clock class="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span class="font-semibold text-sm text-slate-800 dark:text-slate-100">Atur Ulang Jadwal Publikasi</span>
          <span class="text-xs text-slate-400 font-mono">#{{ post.id }}</span>
        </div>
        <button 
          @click="emit('close')" 
          class="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Modal Body -->
      <div class="p-5 space-y-4 text-xs">
        <!-- Post Title & Current Status -->
        <div class="p-3 bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 rounded-lg space-y-1">
          <div class="font-semibold text-slate-800 dark:text-slate-100 text-[13px] line-clamp-1">
            {{ post.title }}
          </div>
          <div class="text-[11px] text-purple-800 dark:text-purple-300 flex items-center gap-1.5 flex-wrap">
            <span class="font-medium">Jadwal Sebelumnya:</span>
            <span class="font-semibold">{{ post.date }}</span>
          </div>
        </div>

        <!-- Date & Time Inputs -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
              <Calendar class="w-3.5 h-3.5 text-[#2271b1]" />
              <span>Tanggal Tayang Baru</span>
            </label>
            <input 
              type="date" 
              v-model="selectedDate" 
              class="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-[#2271b1]"
            />
          </div>

          <div>
            <label class="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
              <Clock class="w-3.5 h-3.5 text-[#2271b1]" />
              <span>Jam Publikasi Baru</span>
            </label>
            <input 
              type="time" 
              v-model="selectedTime" 
              class="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-[#2271b1]"
            />
          </div>
        </div>

        <!-- Spare Jam / Jeda Waktu Chips -->
        <div class="pt-2 border-t border-slate-200 dark:border-slate-800">
          <div class="flex items-center justify-between mb-1.5">
            <span class="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
              <Timer class="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Jeda / Spare Jam Tayang:</span>
            </span>
            <button
              type="button"
              @click="setNow"
              class="text-[11px] text-[#2271b1] hover:underline font-medium cursor-pointer"
            >
              ⚡ Set Sekarang
            </button>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button
              v-for="hours in [1, 2, 3, 4, 6]"
              :key="hours"
              type="button"
              @click="addSpareHours(hours)"
              class="px-2 py-1 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-[#2271b1] dark:text-blue-400 border border-blue-200 dark:border-blue-900 rounded text-[11px] font-medium cursor-pointer transition-colors shadow-2xs"
            >
              +{{ hours }} Jam
            </button>
          </div>
        </div>

        <!-- Preset Jam Populer -->
        <div>
          <div class="text-[10px] text-slate-500 dark:text-slate-400 mb-1">Preset Jam Publikasi:</div>
          <div class="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              v-for="preset in [
                { time: '08:00', label: '08:00 (Pagi)' },
                { time: '12:00', label: '12:00 (Siang)' },
                { time: '16:00', label: '16:00 (Sore)' },
                { time: '19:30', label: '19:30 (Malam)' }
              ]"
              :key="preset.time"
              @click="setPresetSlot(preset.time)"
              :class="selectedTime === preset.time 
                ? 'bg-purple-600 text-white border-purple-600 font-semibold' 
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'"
              class="px-2 py-1.5 text-[10px] rounded-lg border text-center transition-colors cursor-pointer"
            >
              {{ preset.label }}
            </button>
          </div>
        </div>

        <!-- Pratinjau Jadwal Baru -->
        <div class="p-2.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-lg text-blue-900 dark:text-blue-200 text-xs">
          <div class="text-[10px] text-blue-600 dark:text-blue-400 font-medium">Pratinjau Jadwal Tayang Baru:</div>
          <div class="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{{ formattedPreview }}</div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="px-5 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <!-- Left: Destructive or Immediate Actions -->
        <div class="flex items-center gap-1.5">
          <button 
            type="button"
            @click="handleCancelSchedule"
            :disabled="isSubmitting"
            class="px-2.5 py-1.5 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-lg font-medium transition-colors flex items-center gap-1 cursor-pointer"
            title="Batalkan jadwal dan ubah artikel kembali menjadi Draf"
          >
            <CalendarX class="w-3.5 h-3.5" />
            <span>Batalkan Jadwal (Ke Draf)</span>
          </button>

          <button 
            type="button"
            @click="handlePublishNow"
            :disabled="isSubmitting"
            class="px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg font-semibold transition-colors flex items-center gap-1 cursor-pointer"
            title="Terbitkan sekarang juga ke website publik tanpa menunggu"
          >
            <Send class="w-3.5 h-3.5" />
            <span>Tayangkan Sekarang</span>
          </button>
        </div>

        <!-- Right: Primary Save & Close -->
        <div class="flex items-center gap-1.5">
          <button 
            type="button"
            @click="emit('close')"
            :disabled="isSubmitting"
            class="px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
          <button 
            type="button"
            @click="handleSaveReschedule"
            :disabled="isSubmitting"
            class="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Check class="w-3.5 h-3.5" />
            <span>{{ isSubmitting ? 'Menyimpan...' : 'Simpan Jadwal Baru' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
