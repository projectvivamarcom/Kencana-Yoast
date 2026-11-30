<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Calendar, Clock, Timer, Eye, FileText, ChevronDown, ChevronUp } from 'lucide-vue-next'

const props = defineProps<{
  status: 'Published' | 'Draft' | 'Pending Review' | 'Archived' | 'Scheduled'
  visibility?: 'Public' | 'Private' | 'Password protected'
  publishDate: string
  isEditMode?: boolean
  isSaving?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:status', val: 'Published' | 'Draft' | 'Pending Review' | 'Archived' | 'Scheduled'): void
  (e: 'update:visibility', val: 'Public' | 'Private' | 'Password protected'): void
  (e: 'update:publishDate', val: string): void
  (e: 'saveDraft'): void
  (e: 'publish'): void
  (e: 'preview'): void
  (e: 'delete'): void
}>()

const isOpen = ref(true)

// Editing states
const isEditingStatus = ref(false)
const tempStatus = ref(props.status)

const isEditingVisibility = ref(false)
const tempVisibility = ref(props.visibility || 'Public')
const passwordValue = ref('')

const isEditingDate = ref(false)

// Month lookup for Indonesian names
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

// Intelligent date & time parser
function parsePublishDate(str: string): { date: string; time: string } {
  const now = new Date()
  const defaultDate = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
  const defaultTime = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`

  if (!str || typeof str !== 'string') {
    return { date: defaultDate, time: defaultTime }
  }

  // 1. Indonesian format: e.g. "24 November 2026" or "24 November 2026 pukul 14:30 WIB"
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

  // 3. Fallback to standard JS Date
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

// Initial state for date and time inputs
const initialParsed = parsePublishDate(props.publishDate)
const selectedDate = ref(initialParsed.date)
const selectedTime = ref(initialParsed.time)

watch(() => props.status, (val) => { tempStatus.value = val })
watch(() => props.visibility, (val) => { tempVisibility.value = val || 'Public' })
watch(() => props.publishDate, (val) => {
  const p = parsePublishDate(val)
  selectedDate.value = p.date
  selectedTime.value = p.time
})

// Status actions
const handleSaveStatus = () => {
  emit('update:status', tempStatus.value)
  isEditingStatus.value = false
}
const handleCancelStatus = () => {
  tempStatus.value = props.status
  isEditingStatus.value = false
}

// Visibility actions
const handleSaveVisibility = () => {
  emit('update:visibility', tempVisibility.value)
  isEditingVisibility.value = false
}
const handleCancelVisibility = () => {
  tempVisibility.value = props.visibility || 'Public'
  isEditingVisibility.value = false
}

// Date & Time actions
const toggleEditDate = () => {
  if (!isEditingDate.value) {
    const p = parsePublishDate(props.publishDate)
    selectedDate.value = p.date
    selectedTime.value = p.time
  }
  isEditingDate.value = !isEditingDate.value
}

const isTargetInFuture = computed(() => {
  if (!selectedDate.value) return false
  const parts = selectedDate.value.split('-').map(Number)
  if (parts.length < 3) return false
  const [hh, mm] = (selectedTime.value || '00:00').split(':').map(Number)
  const target = new Date(parts[0], parts[1] - 1, parts[2], hh, mm)
  return target.getTime() > Date.now()
})

const handleSaveDate = () => {
  const formatted = formatPublishString(selectedDate.value, selectedTime.value)
  emit('update:publishDate', formatted)
  if (isTargetInFuture.value && props.status !== 'Draft' && props.status !== 'Pending Review') {
    emit('update:status', 'Scheduled')
  } else if (!isTargetInFuture.value && props.status === 'Scheduled') {
    emit('update:status', 'Published')
  }
  isEditingDate.value = false
}

const handleCancelDate = () => {
  const p = parsePublishDate(props.publishDate)
  selectedDate.value = p.date
  selectedTime.value = p.time
  isEditingDate.value = false
}

// Quick Spare Jam / Interval actions (mempermudah upload beberapa artikel dalam 1 hari)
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

const handleMainButtonClick = () => {
  if (isTargetInFuture.value) {
    emit('update:status', 'Scheduled')
  } else {
    emit('update:status', 'Published')
  }
  emit('publish')
}

const formattedPreview = computed(() => {
  return formatPublishString(selectedDate.value, selectedTime.value)
})
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#c3c4c7] dark:border-slate-800 rounded-[3px] shadow-xs mb-4">
    <!-- Header -->
    <div
      @click="isOpen = !isOpen"
      class="flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-slate-900 border-b border-[#c3c4c7] dark:border-slate-800 cursor-pointer select-none"
    >
      <span class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-100">Publish</span>
      <button type="button" class="text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-white">
        <ChevronUp v-if="isOpen" class="w-4 h-4 text-[#50575e] dark:text-slate-300" />
        <ChevronDown v-else class="w-4 h-4 text-[#50575e] dark:text-slate-300" />
      </button>
    </div>

    <!-- Body -->
    <div v-show="isOpen" class="p-3.5 text-[13px] text-[#2c3338] dark:text-slate-200 space-y-3.5">
      <!-- Top Actions: Save Draft & Preview -->
      <div class="flex items-center justify-between pb-3 border-b border-[#f0f0f1] dark:border-slate-800">
        <button
          type="button"
          @click="emit('saveDraft')"
          :disabled="isSaving"
          class="border border-[#8c8f94] dark:border-slate-700 bg-[#f6f7f7] dark:bg-slate-800 hover:bg-[#f0f0f1] dark:hover:bg-slate-700 text-[#2c3338] dark:text-slate-200 px-3 py-1 text-[13px] rounded-[3px] font-normal cursor-pointer transition-colors shadow-2xs"
        >
          Save Draft
        </button>
        <button
          type="button"
          @click="emit('preview')"
          class="border border-[#8c8f94] dark:border-slate-700 bg-[#f6f7f7] dark:bg-slate-800 hover:bg-[#f0f0f1] dark:hover:bg-slate-700 text-[#2c3338] dark:text-slate-200 px-3 py-1 text-[13px] rounded-[3px] font-normal flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
        >
          <Eye class="w-4 h-4 text-[#50575e] dark:text-slate-300" />
          <span>Preview</span>
        </button>
      </div>

      <!-- Publishing Details -->
      <div class="space-y-3 text-[#50575e] dark:text-slate-400">
        <!-- 1. Status -->
        <div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <FileText class="w-4 h-4 text-[#8c8f94] shrink-0" />
              <span>Status:</span>
              <strong class="text-[#1d2327] dark:text-slate-100 font-semibold">{{ status }}</strong>
            </div>
            <button
              type="button"
              @click="isEditingStatus = !isEditingStatus"
              class="text-[#2271b1] hover:underline cursor-pointer text-[13px]"
            >
              {{ isEditingStatus ? 'Cancel' : 'Edit' }}
            </button>
          </div>

          <!-- Status Editor Drawer -->
          <div v-if="isEditingStatus" class="mt-2 p-2.5 bg-[#f6f7f7] border border-[#dcdcde] rounded-[3px] space-y-2 dark:bg-slate-800/60">
            <select
              v-model="tempStatus"
              class="w-full border border-[#8c8f94] rounded-[3px] px-2 py-1 text-[13px] bg-white text-[#2c3338] outline-none focus:border-[#2271b1] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
            >
              <option value="Published">Published (Terbit)</option>
              <option value="Scheduled">Scheduled (Terjadwal)</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </select>
            <div class="flex items-center gap-2 pt-1">
              <button
                type="button"
                @click="handleSaveStatus"
                class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] px-2.5 py-0.5 text-xs rounded-[3px] cursor-pointer dark:bg-slate-800/60 dark:hover:bg-slate-800"
              >
                OK
              </button>
              <button
                type="button"
                @click="handleCancelStatus"
                class="text-[#2271b1] hover:underline text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        <!-- 2. Visibility -->
        <div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Eye class="w-4 h-4 text-[#8c8f94] shrink-0" />
              <span>Visibility:</span>
              <strong class="text-[#1d2327] dark:text-slate-100 font-semibold">{{ visibility || 'Public' }}</strong>
            </div>
            <button
              type="button"
              @click="isEditingVisibility = !isEditingVisibility"
              class="text-[#2271b1] hover:underline cursor-pointer text-[13px]"
            >
              {{ isEditingVisibility ? 'Cancel' : 'Edit' }}
            </button>
          </div>

          <!-- Visibility Editor Drawer -->
          <div v-if="isEditingVisibility" class="mt-2 p-2.5 bg-[#f6f7f7] dark:bg-slate-800 border border-[#dcdcde] dark:border-slate-700 rounded-[3px] space-y-2 text-xs">
            <label class="flex items-center gap-2 cursor-pointer text-[#2c3338] dark:text-slate-100">
              <input type="radio" v-model="tempVisibility" value="Public" class="text-[#2271b1] text-slate-800 dark:text-slate-100" />
              <span>Public</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer text-[#2c3338] dark:text-slate-100">
              <input type="radio" v-model="tempVisibility" value="Password protected" class="text-[#2271b1] text-slate-800 dark:text-slate-100" />
              <span>Password protected</span>
            </label>
            <div v-if="tempVisibility === 'Password protected'" class="pl-5 pt-1">
              <input
                type="text"
                v-model="passwordValue"
                placeholder="Password"
                class="border border-[#8c8f94] rounded-[3px] px-2 py-0.5 text-xs w-full bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>
            <label class="flex items-center gap-2 cursor-pointer text-[#2c3338] dark:text-slate-100">
              <input type="radio" v-model="tempVisibility" value="Private" class="text-[#2271b1] text-slate-800 dark:text-slate-100" />
              <span>Private</span>
            </label>

            <div class="flex items-center gap-2 pt-1">
              <button
                type="button"
                @click="handleSaveVisibility"
                class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] px-2.5 py-0.5 text-xs rounded-[3px] cursor-pointer dark:bg-slate-800/60 dark:hover:bg-slate-800"
              >
                OK
              </button>
              <button
                type="button"
                @click="handleCancelVisibility"
                class="text-[#2271b1] hover:underline text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        <!-- 3. Publish Date & Schedule (dengan Pilihan Jam & Spare Jam) -->
        <div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2 flex-wrap">
              <Calendar class="w-4 h-4 text-[#8c8f94] shrink-0" />
              <span>Publish:</span>
              <strong class="text-[#1d2327] dark:text-slate-100 font-semibold">{{ publishDate || '16 September 2026' }}</strong>
            </div>
            <button
              type="button"
              @click="toggleEditDate"
              class="text-[#2271b1] hover:underline cursor-pointer text-[13px] ml-2 shrink-0"
            >
              {{ isEditingDate ? 'Cancel' : 'Edit' }}
            </button>
          </div>

          <!-- Date & Time Scheduling Drawer -->
          <div v-if="isEditingDate" class="mt-2.5 p-3 bg-[#f6f7f7] dark:bg-slate-800/80 border border-[#c3c4c7] dark:border-slate-700 rounded-[4px] space-y-3 text-xs shadow-2xs">
            <!-- Inputs Grid: Tanggal & Jam -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] font-medium text-[#50575e] dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Calendar class="w-3.5 h-3.5 text-[#2271b1]" />
                  <span>Tanggal Tayang</span>
                </label>
                <input
                  type="date"
                  v-model="selectedDate"
                  class="w-full border border-[#8c8f94] dark:border-slate-600 rounded-[3px] px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] outline-none"
                />
              </div>

              <div>
                <label class="block text-[11px] font-medium text-[#50575e] dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Clock class="w-3.5 h-3.5 text-[#2271b1]" />
                  <span>Jam Publikasi</span>
                </label>
                <input
                  type="time"
                  v-model="selectedTime"
                  class="w-full border border-[#8c8f94] dark:border-slate-600 rounded-[3px] px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 text-[#2c3338] dark:text-slate-100 focus:border-[#2271b1] outline-none"
                />
              </div>
            </div>

            <!-- Spare Jam / Jeda Waktu (Solusi untuk upload beberapa artikel dalam 1 hari) -->
            <div class="pt-1 border-t border-[#e2e4e7] dark:border-slate-700">
              <div class="flex items-center justify-between mb-1.5">
                <span class="flex items-center gap-1 text-[11px] font-medium text-[#50575e] dark:text-slate-300">
                  <Timer class="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Jeda / Spare Jam:</span>
                </span>
                <button
                  type="button"
                  @click="setNow"
                  class="text-[11px] text-[#2271b1] hover:underline font-medium cursor-pointer"
                  title="Setel ke tanggal dan jam sekarang"
                >
                  ⚡ Set Sekarang
                </button>
              </div>

              <!-- Quick Hour Interval Chips -->
              <div class="flex items-center gap-1.5 flex-wrap">
                <button
                  v-for="hours in [1, 2, 3, 4, 6]"
                  :key="hours"
                  type="button"
                  @click="addSpareHours(hours)"
                  class="px-2 py-1 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-[#2271b1] dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded text-[11px] font-medium cursor-pointer transition-colors shadow-2xs"
                  :title="`Tambahkan jeda ${hours} jam dari jam saat ini`"
                >
                  +{{ hours }} Jam
                </button>
              </div>
            </div>

            <!-- Preset Slot Jam Populer -->
            <div>
              <div class="text-[10px] text-slate-500 dark:text-slate-400 mb-1">Preset Jam Publikasi:</div>
              <div class="grid grid-cols-4 gap-1">
                <button
                  type="button"
                  v-for="preset in [
                    { time: '08:00', label: '08:00' },
                    { time: '12:00', label: '12:00' },
                    { time: '16:00', label: '16:00' },
                    { time: '19:30', label: '19:30' }
                  ]"
                  :key="preset.time"
                  @click="setPresetSlot(preset.time)"
                  :class="selectedTime === preset.time 
                    ? 'bg-[#2271b1] text-white border-[#2271b1] font-semibold' 
                    : 'bg-white dark:bg-slate-900 text-[#2c3338] dark:text-slate-300 border-[#c3c4c7] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'"
                  class="px-1.5 py-1 text-[11px] rounded border text-center transition-colors cursor-pointer"
                >
                  {{ preset.label }}
                </button>
              </div>
            </div>

            <!-- Pratinjau Jadwal Tayang -->
            <div class="p-2 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded text-[11px] text-blue-900 dark:text-blue-200">
              <div class="text-[10px] text-blue-600 dark:text-blue-400 font-medium">Pratinjau Jadwal Tayang:</div>
              <div class="font-semibold mt-0.5 text-slate-800 dark:text-slate-100">{{ formattedPreview }}</div>
            </div>

            <!-- Save / Cancel Drawer Actions -->
            <div class="flex items-center gap-2 pt-1 border-t border-[#e2e4e7] dark:border-slate-700">
              <button
                type="button"
                @click="handleSaveDate"
                class="bg-[#2271b1] hover:bg-[#135e96] text-white px-3 py-1 text-xs rounded-[3px] font-medium cursor-pointer shadow-2xs transition-colors"
              >
                Terapkan Jadwal
              </button>
              <button
                type="button"
                @click="handleCancelDate"
                class="text-[#50575e] hover:text-[#2c3338] hover:underline text-xs cursor-pointer px-1 dark:text-slate-300"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Actions: Move to Trash & Update / Publish Button -->
      <div class="pt-3.5 border-t border-[#f0f0f1] dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          @click="emit('delete')"
          class="text-[#b32d2e] hover:underline cursor-pointer text-[13px]"
        >
          Move to trash
        </button>

        <button
          type="button"
          @click="handleMainButtonClick"
          :disabled="isSaving"
          class="bg-[#2271b1] hover:bg-[#135e96] text-white text-[13px] font-medium px-4 py-1.5 rounded-[3px] border border-[#2271b1] shadow-2xs cursor-pointer disabled:opacity-50 transition-colors"
        >
          {{ isSaving ? 'Saving...' : (status === 'Draft' ? (isTargetInFuture ? 'Schedule' : 'Publish') : (isEditMode ? 'Update' : (isTargetInFuture ? 'Schedule' : 'Publish'))) }}
        </button>
      </div>
    </div>
  </div>
</template>
