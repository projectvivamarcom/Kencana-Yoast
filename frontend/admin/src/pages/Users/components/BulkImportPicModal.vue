<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, Upload, FileText, AlertCircle, CheckCircle2, AlertTriangle, Loader2, ChevronRight } from 'lucide-vue-next'
import userService from '../../../services/user.service'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'imported'): void
}>()

type Step = 'select' | 'preview' | 'result'

const step = ref<Step>('select')
const isDragging = ref(false)
const selectedFile = ref<File | null>(null)
const isImporting = ref(false)
const errorMessage = ref<string | null>(null)

interface CsvRow {
  nama: string
  email: string
  password: string
  branch_id: string
}

const parsedRows = ref<CsvRow[]>([])
const importResult = ref<{ success: any[]; skipped: any[]; errors: any[] } | null>(null)

watch(() => props.isOpen, (val) => {
  if (!val) {
    // Reset on close
    setTimeout(() => {
      step.value = 'select'
      selectedFile.value = null
      parsedRows.value = []
      importResult.value = null
      errorMessage.value = null
      isDragging.value = false
      isImporting.value = false
    }, 300)
  }
})

function onDragOver(e: DragEvent) {
  e.preventDefault()
  isDragging.value = true
}

function onDragLeave() {
  isDragging.value = false
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  isDragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) selectFile(file)
}

function onFileInput(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) selectFile(file)
  input.value = ''
}

function selectFile(file: File) {
  errorMessage.value = null
  if (!file.name.toLowerCase().endsWith('.csv')) {
    errorMessage.value = 'Hanya file berformat .CSV yang diperbolehkan.'
    return
  }
  selectedFile.value = file
}

function parseCsv(text: string): CsvRow[] {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '')
  if (lines.length < 2) return []
  // Skip header row (index 0)
  const rows: CsvRow[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''))
    
    // Format Template 65 Cabang: [branch_id, nama_cabang, nama_pic, email_pic, password]
    if (cols.length >= 5 && /^\d+$/.test(cols[0])) {
      const nama = cols[2] || ''
      const email = cols[3] || ''
      const password = cols[4] || ''
      if (nama || email) {
        rows.push({
          nama,
          email,
          password,
          branch_id: `${cols[0]} (${cols[1]})`
        })
      }
    } else {
      // Format Bebas: [nama, email, password, cabang_atau_kota]
      rows.push({
        nama: cols[0] || '',
        email: cols[1] || '',
        password: cols[2] || '',
        branch_id: cols[3] || cols[4] || ''
      })
    }
  }
  return rows
}

async function handlePreview() {
  if (!selectedFile.value) return
  errorMessage.value = null
  const text = await selectedFile.value.text()
  const rows = parseCsv(text)
  if (rows.length === 0) {
    errorMessage.value = 'File CSV kosong atau tidak memiliki data setelah header.'
    return
  }
  parsedRows.value = rows
  step.value = 'preview'
}

async function handleConfirmImport() {
  if (!selectedFile.value) return
  isImporting.value = true
  errorMessage.value = null
  try {
    const result = await userService.bulkImportPic(selectedFile.value)
    importResult.value = result
    step.value = 'result'
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Terjadi kendala saat import data PIC.'
  } finally {
    isImporting.value = false
  }
}

function handleDone() {
  emit('imported')
  emit('close')
}
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
    @click.self="emit('close')"
  >
    <div
      class="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in"
      role="dialog"
      aria-modal="true"
    >
      <!-- Modal Header -->
      <div class="px-6 py-4 bg-slate-50/80 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h3 class="text-base sm:text-lg font-semibold text-slate-800 dark:text-white">
            Import PIC Cabang via CSV
          </h3>
          <p class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
            <template v-if="step === 'select'">Unggah file CSV berisi daftar PIC yang akan diimport</template>
            <template v-else-if="step === 'preview'">Periksa data sebelum dikonfirmasi</template>
            <template v-else>Hasil proses import</template>
          </p>
        </div>
        <button
          @click="emit('close')"
          class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 flex items-center justify-center transition-colors cursor-pointer dark:hover:bg-slate-700 dark:hover:text-white"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Step Indicator -->
      <div class="px-6 pt-4 flex items-center gap-2 text-xs font-medium">
        <span :class="step === 'select' ? 'text-blue-600 font-semibold' : 'text-slate-400'">1. Pilih File</span>
        <ChevronRight class="w-3.5 h-3.5 text-slate-300" />
        <span :class="step === 'preview' ? 'text-blue-600 font-semibold' : 'text-slate-400'">2. Preview</span>
        <ChevronRight class="w-3.5 h-3.5 text-slate-300" />
        <span :class="step === 'result' ? 'text-blue-600 font-semibold' : 'text-slate-400'">3. Hasil</span>
      </div>

      <!-- Modal Body -->
      <div class="p-6 space-y-4 max-h-[calc(85vh-160px)] overflow-y-auto">

        <!-- Error Alert -->
        <div
          v-if="errorMessage"
          class="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300"
        >
          <AlertCircle class="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
        </div>

        <!-- STEP 1: Select File -->
        <template v-if="step === 'select'">
          <!-- Drag & Drop Zone -->
          <div
            class="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all"
            :class="isDragging
              ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/30'
              : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'"
            @dragover="onDragOver"
            @dragleave="onDragLeave"
            @drop="onDrop"
            @click="($refs.fileInput as HTMLInputElement).click()"
          >
            <div class="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center">
              <Upload class="w-5 h-5 text-blue-500" />
            </div>
            <div class="text-center">
              <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Drag & drop file CSV di sini
              </p>
              <p class="text-xs text-slate-400 mt-1">atau klik untuk memilih file</p>
            </div>
            <span class="text-[11px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">.CSV only</span>
            <input
              ref="fileInput"
              type="file"
              accept=".csv"
              class="hidden text-slate-800 dark:text-slate-100"
              @change="onFileInput"
            />
          </div>

          <!-- Selected File Info -->
          <div
            v-if="selectedFile"
            class="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-100 dark:border-blue-800/50"
          >
            <FileText class="w-5 h-5 text-blue-500 shrink-0" />
            <div class="flex-1 min-w-0">
              <p class="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{{ selectedFile.name }}</p>
              <p class="text-[11px] text-slate-400 mt-0.5">{{ (selectedFile.size / 1024).toFixed(1) }} KB</p>
            </div>
          </div>

          <!-- Format Info -->
          <div class="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-100 dark:border-slate-700">
            <p class="font-semibold text-slate-600 dark:text-slate-300 mb-1">Format CSV yang diterima:</p>
            <code class="block font-mono text-[11px] text-slate-500 leading-relaxed dark:text-slate-400">
              nama,email,password,branch_id<br>
              Budi Santoso,budi@email.com,Pass123!,5
            </code>
          </div>
        </template>

        <!-- STEP 2: Preview -->
        <template v-else-if="step === 'preview'">
          <div class="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Menampilkan {{ Math.min(parsedRows.length, 10) }} dari {{ parsedRows.length }} baris data.
            <span v-if="parsedRows.length > 10" class="text-blue-500">Dan {{ parsedRows.length - 10 }} baris lainnya...</span>
          </div>
          <div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table class="w-full text-xs">
              <thead class="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th class="px-3 py-2.5 text-left text-slate-500 font-semibold dark:text-slate-400">#</th>
                  <th class="px-3 py-2.5 text-left text-slate-500 font-semibold dark:text-slate-400">Nama</th>
                  <th class="px-3 py-2.5 text-left text-slate-500 font-semibold dark:text-slate-400">Email</th>
                  <th class="px-3 py-2.5 text-left text-slate-500 font-semibold dark:text-slate-400">Password</th>
                  <th class="px-3 py-2.5 text-left text-slate-500 font-semibold dark:text-slate-400">Cabang ID</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                <tr
                  v-for="(row, index) in parsedRows.slice(0, 10)"
                  :key="index"
                  class="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td class="px-3 py-2 text-slate-400">{{ index + 1 }}</td>
                  <td class="px-3 py-2 text-slate-700 dark:text-slate-200 font-medium">{{ row.nama || '-' }}</td>
                  <td class="px-3 py-2 text-slate-600 dark:text-slate-300">{{ row.email || '-' }}</td>
                  <td class="px-3 py-2 text-slate-400 font-mono tracking-widest">{{ row.password ? '••••••••' : '-' }}</td>
                  <td class="px-3 py-2 text-slate-600 dark:text-slate-300">{{ row.branch_id || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <!-- STEP 3: Result -->
        <template v-else-if="step === 'result' && importResult">
          <div class="grid grid-cols-3 gap-3">
            <div class="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-100 dark:border-emerald-800/50 text-center">
              <CheckCircle2 class="w-6 h-6 text-emerald-500 mx-auto mb-1" />
              <p class="text-xl font-semibold text-emerald-600">{{ importResult.success.length }}</p>
              <p class="text-xs text-emerald-600 font-medium mt-0.5">Berhasil</p>
            </div>
            <div class="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-100 dark:border-amber-800/50 text-center">
              <AlertTriangle class="w-6 h-6 text-amber-500 mx-auto mb-1" />
              <p class="text-xl font-semibold text-amber-600">{{ importResult.skipped.length }}</p>
              <p class="text-xs text-amber-600 font-medium mt-0.5">Dilewati</p>
            </div>
            <div class="p-3 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-100 dark:border-red-800/50 text-center">
              <AlertCircle class="w-6 h-6 text-red-500 mx-auto mb-1" />
              <p class="text-xl font-semibold text-red-600">{{ importResult.errors.length }}</p>
              <p class="text-xs text-red-600 font-medium mt-0.5">Error</p>
            </div>
          </div>

          <!-- Error Details -->
          <div v-if="importResult.errors.length > 0" class="space-y-1.5">
            <p class="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Detail Error</p>
            <div class="max-h-40 overflow-y-auto rounded-lg border border-red-100 dark:border-red-800/50 divide-y divide-red-50 dark:divide-red-900/30">
              <div
                v-for="(err, idx) in importResult.errors"
                :key="idx"
                class="px-3 py-2 text-xs text-red-700 dark:text-red-300 bg-red-50/60 dark:bg-red-950/20"
              >
                <span class="font-semibold">Baris {{ err.row ?? (idx + 2) }}:</span>
                {{ err.message || err.error || JSON.stringify(err) }}
              </div>
            </div>
          </div>
        </template>

      </div>

      <!-- Modal Footer -->
      <div class="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
        <button
          type="button"
          @click="emit('close')"
          class="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
        >
          Batal
        </button>

        <!-- Step 1 action -->
        <button
          v-if="step === 'select'"
          type="button"
          :disabled="!selectedFile"
          @click="handlePreview"
          class="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>Preview & Import</span>
        </button>

        <!-- Step 2 actions -->
        <template v-if="step === 'preview'">
          <button
            type="button"
            @click="step = 'select'"
            class="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Kembali
          </button>
          <button
            type="button"
            :disabled="isImporting"
            @click="handleConfirmImport"
            class="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="isImporting" class="w-4 h-4 animate-spin" />
            <span>{{ isImporting ? 'Mengimport...' : 'Konfirmasi Import' }}</span>
          </button>
        </template>

        <!-- Step 3 action -->
        <button
          v-if="step === 'result'"
          type="button"
          @click="handleDone"
          class="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
        >
          <CheckCircle2 class="w-4 h-4" />
          <span>Selesai</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}
.animate-scale-in {
  animation: scaleIn 0.15s ease-out;
}
</style>
