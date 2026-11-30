<script setup lang="ts">
import { ref, computed } from 'vue'
import Dialog from 'primevue/dialog'
import SelectButton from 'primevue/selectbutton'
import DatePicker from 'primevue/datepicker'
import Checkbox from 'primevue/checkbox'
import Button from 'primevue/button'

const props = defineProps<{
  isOpen: boolean
  isExporting?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'export', config: {
    period: '1d' | '7d' | '30d' | '1y' | 'custom'
    startDate?: string
    endDate?: string
    selectedSheets: string[]
  }): void
}>()

const selectedPeriod = ref<'1d' | '7d' | '30d' | '1y' | 'custom'>('30d')

const todayDate = new Date()
const lastMonthDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
const customStartDate = ref<Date>(lastMonthDate)
const customEndDate = ref<Date>(todayDate)

function toYmd(d?: Date | null) {
  if (!d) return undefined
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

const availableSheets = [
  {
    id: 'summary',
    name: 'Ringkasan Eksekutif',
    desc: 'Indikator performa operasional seluruh modul (KPI Utama)',
    icon: 'pi pi-objects-column'
  },
  {
    id: 'traffic',
    name: 'Trafik Harian Website',
    desc: 'Tren tayangan halaman (pageviews), pengguna unik, & sesi',
    icon: 'pi pi-globe'
  },
  {
    id: 'top_pages',
    name: 'Top Halaman Populer',
    desc: 'Daftar URL halaman web yang paling sering diakses publik',
    icon: 'pi pi-chart-bar'
  },
  {
    id: 'channels',
    name: 'Saluran & Perangkat',
    desc: 'Distribusi Mobile vs Desktop, saluran marketing, & kota pengunjung',
    icon: 'pi pi-compass'
  },
  {
    id: 'leads',
    name: 'Leads & Estimasi Proyek',
    desc: 'Data simulasi kalkulator atap, closing order SP, & follow-up CS',
    icon: 'pi pi-calculator'
  },
  {
    id: 'hr',
    name: 'HR & Rekrutmen Pelamar',
    desc: 'Daftar kandidat pelamar karir, tahapan seleksi ATS, & posisi',
    icon: 'pi pi-briefcase'
  },
  {
    id: 'seo',
    name: 'Konten & Kualitas SEO',
    desc: 'Audit skor Yoast SEO artikel, views pembaca, & status terbit',
    icon: 'pi pi-check-circle'
  },
  {
    id: 'mican',
    name: 'Chatbot MiCan AI',
    desc: 'Top 5 topik pertanyaan konsumen & log percakapan AI bot terpisah',
    icon: 'pi pi-comments'
  }
]

const selectedSheets = ref<string[]>(availableSheets.map(s => s.id))

const selectAllSheets = () => {
  selectedSheets.value = availableSheets.map(s => s.id)
}

const clearAllSheets = () => {
  selectedSheets.value = []
}

const periodOptions = [
  { id: '1d' as const, label: 'Hari Ini' },
  { id: '7d' as const, label: '7 Hari' },
  { id: '30d' as const, label: '30 Hari' },
  { id: '1y' as const, label: '1 Tahun' },
  { id: 'custom' as const, label: 'Kustom' }
]

const dialogVisible = computed({
  get: () => props.isOpen,
  set: (val: boolean) => {
    if (!val) emit('close')
  }
})

const handleExport = () => {
  if (selectedSheets.value.length === 0) return
  emit('export', {
    period: selectedPeriod.value,
    startDate: selectedPeriod.value === 'custom' ? toYmd(customStartDate.value) : undefined,
    endDate: selectedPeriod.value === 'custom' ? toYmd(customEndDate.value) : undefined,
    selectedSheets: selectedSheets.value
  })
}
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    modal
    header="Ekspor Laporan Dashboard ke Excel (.xlsx)"
    :style="{ width: '44rem', maxWidth: '95vw' }"
    :closable="!isExporting"
  >
    <div class="space-y-5 pt-1">
      <!-- Period Selection -->
      <div class="space-y-2">
        <label class="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <i class="pi pi-calendar text-slate-500 dark:text-slate-400" />
          <span>Rentang Periode Data</span>
        </label>

        <SelectButton
          v-model="selectedPeriod"
          :options="periodOptions"
          optionLabel="label"
          optionValue="id"
          :allowEmpty="false"
          size="small"
          fluid
        />

        <div
          v-if="selectedPeriod === 'custom'"
          class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 mt-2"
        >
          <div class="flex flex-col gap-1">
            <label class="text-[11px] font-medium text-slate-600 dark:text-slate-300">Dari Tanggal</label>
            <DatePicker
              v-model="customStartDate"
              :maxDate="customEndDate"
              dateFormat="yy-mm-dd"
              showIcon
              size="small"
              fluid
            />
          </div>
          <div class="flex flex-col gap-1">
            <label class="text-[11px] font-medium text-slate-600 dark:text-slate-300">Sampai Tanggal</label>
            <DatePicker
              v-model="customEndDate"
              :minDate="customStartDate"
              :maxDate="todayDate"
              dateFormat="yy-mm-dd"
              showIcon
              size="small"
              fluid
            />
          </div>
        </div>
      </div>

      <!-- Sheets Selection -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <label class="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <i class="pi pi-table text-slate-500 dark:text-slate-400" />
            <span>Pilih Lembar Kerja (Sheets)</span>
          </label>
          <div class="flex items-center gap-2 text-xs">
            <Button label="Pilih Semua" size="small" text @click="selectAllSheets" />
            <Button label="Kosongkan" size="small" text severity="secondary" @click="clearAllSheets" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label
            v-for="sheet in availableSheets"
            :key="sheet.id"
            :for="`sheet_${sheet.id}`"
            class="p-3 rounded-md border flex items-start gap-2.5 cursor-pointer transition-colors"
            :class="selectedSheets.includes(sheet.id)
              ? 'border-[#C8102E]/60 bg-red-50/30 dark:bg-red-950/20'
              : 'border-slate-200 dark:border-slate-800 opacity-75 hover:opacity-100'"
          >
            <Checkbox
              v-model="selectedSheets"
              :inputId="`sheet_${sheet.id}`"
              :value="sheet.id"
              class="mt-0.5"
            />
            <div class="min-w-0">
              <div class="text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <i :class="sheet.icon" class="text-[11px] text-slate-500 dark:text-slate-400" />
                <span class="truncate">{{ sheet.name }}</span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 m-0">
                {{ sheet.desc }}
              </p>
            </div>
          </label>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full pt-2">
        <span class="text-xs text-slate-500 dark:text-slate-400">
          <span class="font-medium" :class="selectedSheets.length > 0 ? 'text-slate-900 dark:text-white' : 'text-red-500'">
            {{ selectedSheets.length }}
          </span>
          dari {{ availableSheets.length }} sheet dipilih
        </span>
        <div class="flex items-center gap-2">
          <Button
            label="Batal"
            severity="secondary"
            outlined
            size="small"
            :disabled="isExporting"
            @click="emit('close')"
          />
          <Button
            :label="isExporting ? 'Memproses...' : 'Unduh Excel (.xlsx)'"
            icon="pi pi-file-excel"
            size="small"
            :loading="isExporting"
            :disabled="isExporting || selectedSheets.length === 0"
            @click="handleExport"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>
