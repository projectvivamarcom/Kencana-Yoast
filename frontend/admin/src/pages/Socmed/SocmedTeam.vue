<template>
  <div class="space-y-5">
    <PageHeader
      title="Kelola Tim"
      subtitle="Pengelolaan Notulen Rapat dan Penilaian KPI (Key Performance Indicators) Tim Digital Marketing"
    >
      <template #actions>
        <div class="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
          <button
            @click="activeTab = 'notulen'"
            :class="[
              'px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer',
              activeTab === 'notulen'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            ]"
          >
            Notulen Rapat
          </button>
          <button
            v-if="isSuperAdmin"
            @click="activeTab = 'kpi'"
            :class="[
              'px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer',
              activeTab === 'kpi'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            ]"
          >
            KPI (Superadmin)
          </button>
        </div>
      </template>
    </PageHeader>

    <!-- TAB 1: NOTULEN RAPAT -->
    <div v-if="activeTab === 'notulen'" class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <InputText
          v-model="noteSearch"
          placeholder="Cari judul, peserta, atau ringkasan notulen..."
          class="w-full sm:w-80 !text-xs"
          @keyup.enter="loadNotes"
        />
        <Button label="Tambah Notulen" icon="pi pi-plus" size="small" @click="openNoteModal()" />
      </div>

      <div v-if="notesLoading" class="text-xs text-slate-400 py-8 text-center">Memuat notulen...</div>
      <div v-else-if="notes.length === 0" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-xs text-slate-400">
        Belum ada notulen rapat yang dicatat.
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card v-for="note in notes" :key="note.id" class="h-full">
          <template #title>
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="text-sm font-semibold text-slate-900 dark:text-white truncate">{{ note.title }}</div>
                <div class="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                  {{ note.meeting_date }} &bull; Peserta: {{ note.participants || '-' }}
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <Button icon="pi pi-pencil" size="small" text severity="secondary" @click="openNoteModal(note)" />
                <Button icon="pi pi-trash" size="small" text severity="danger" @click="removeNote(note.id)" />
              </div>
            </div>
          </template>
          <template #content>
            <p class="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">{{ note.summary }}</p>
            <div v-if="note.action_items?.length" class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
              <div class="text-[11px] font-semibold text-slate-500 uppercase">Action Items</div>
              <ul class="list-disc list-inside text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                <li v-for="(ai, idx) in note.action_items" :key="idx">{{ ai }}</li>
              </ul>
            </div>
          </template>
        </Card>
      </div>
    </div>

    <!-- TAB 2: KPI (HANYA SUPERADMIN) -->
    <div v-if="activeTab === 'kpi' && isSuperAdmin" class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <input
            v-model="kpiPeriod"
            type="month"
            @change="loadKpis"
            class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-100"
          />
          <Select
            v-if="kpis.length > 0"
            v-model="selectedKpiId"
            :options="kpis"
            optionLabel="employee_name"
            optionValue="id"
            placeholder="Pilih Form KPI"
            class="w-60 !text-xs"
            @change="selectKpiById(selectedKpiId)"
          />
        </div>
        <div class="flex items-center gap-2">
          <Button label="Buat Form KPI Baru" icon="pi pi-plus" size="small" @click="createNewKpiForm" />
          <Button v-if="kpiForm.id" label="Hapus Form" icon="pi pi-trash" size="small" severity="danger" outlined @click="removeKpi(kpiForm.id)" />
        </div>
      </div>

      <!-- Ringkasan Kecepatan & Ketepatan Konten Tim (Otomatis dari Deadline Content Planning) -->
      <Card v-if="teamMetrics.length > 0">
        <template #title>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">
            Performa Deadline & Ketepatan Konten Tim ({{ kpiPeriod }})
          </div>
        </template>
        <template #content>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead class="bg-slate-50 dark:bg-slate-800 text-[11px] uppercase text-slate-500">
                <tr>
                  <th class="p-2 border-b dark:border-slate-700">PIC / Anggota Tim</th>
                  <th class="p-2 border-b dark:border-slate-700 text-right">Total Konten</th>
                  <th class="p-2 border-b dark:border-slate-700 text-right">Selesai</th>
                  <th class="p-2 border-b dark:border-slate-700 text-right">Tepat Waktu</th>
                  <th class="p-2 border-b dark:border-slate-700 text-right">Terlambat</th>
                  <th class="p-2 border-b dark:border-slate-700 text-right">Revisi</th>
                  <th class="p-2 border-b dark:border-slate-700 text-right">Rata-rata Kecepatan</th>
                  <th class="p-2 border-b dark:border-slate-700 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr v-for="m in teamMetrics" :key="m.user_id">
                  <td class="p-2 font-semibold text-slate-900 dark:text-white">{{ m.name }}</td>
                  <td class="p-2 text-right font-mono">{{ m.total_tasks }}</td>
                  <td class="p-2 text-right font-mono">{{ m.completed_tasks }}</td>
                  <td class="p-2 text-right font-mono text-emerald-600">{{ m.on_time_tasks }} ({{ m.on_time_rate }}%)</td>
                  <td class="p-2 text-right font-mono text-red-600">{{ m.overdue_tasks }}</td>
                  <td class="p-2 text-right font-mono text-amber-600">{{ m.revision_count }}</td>
                  <td class="p-2 text-right font-mono">{{ m.avg_completion_days }} hari</td>
                  <td class="p-2 text-right">
                    <Button label="Isi KPI" size="small" text @click="applyMetricToForm(m)" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </Card>

      <!-- Form PA KPI -->
      <Card>
        <template #title>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-sm font-bold text-slate-900 dark:text-white">FORM PA - KEY PERFORMANCE INDICATORS</div>
              <div class="text-[11px] font-normal text-slate-500">SIFAT: RAHASIA (Hanya Superadmin)</div>
            </div>
            <div class="flex items-center gap-3">
              <div class="text-right">
                <div class="text-[11px] text-slate-400">Nilai Akhir</div>
                <div class="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {{ finalScore.toFixed(2) }}
                  <Tag :value="kpiCategory" :severity="kpiCategorySeverity" class="!text-xs ml-1" />
                </div>
              </div>
              <Button label="Simpan KPI" icon="pi pi-save" size="small" :loading="kpiSaving" @click="saveKpi" />
            </div>
          </div>
        </template>
        <template #content>
          <div class="space-y-6 text-xs">
            <!-- Identitas Karyawan -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <div>
                <label class="block font-semibold mb-1">Nama Karyawan *</label>
                <InputText v-model="kpiForm.employee_name" placeholder="Nama lengkap" class="w-full !text-xs" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Jabatan *</label>
                <InputText v-model="kpiForm.job_title" class="w-full !text-xs" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Kode Jabatan *</label>
                <InputText v-model="kpiForm.job_code" class="w-full !text-xs" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Bertanggung Jawab Ke</label>
                <InputText v-model="kpiForm.supervisor_title" class="w-full !text-xs" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Membawahi</label>
                <InputText v-model="kpiForm.subordinates" class="w-full !text-xs" />
              </div>
            </div>

            <!-- A. Teknis Penilaian -->
            <div>
              <div class="font-bold text-slate-800 dark:text-slate-100 mb-2">A. TEKNIS PENILAIAN (Total Bobot: {{ totalWeight }}%)</div>
              <div class="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 dark:bg-slate-800 text-[11px] uppercase text-slate-600 dark:text-slate-300">
                    <tr>
                      <th class="p-2 border-b dark:border-slate-700 w-8">No</th>
                      <th class="p-2 border-b dark:border-slate-700 min-w-[220px]">Objektif</th>
                      <th class="p-2 border-b dark:border-slate-700">1 (SR)</th>
                      <th class="p-2 border-b dark:border-slate-700">2 (R)</th>
                      <th class="p-2 border-b dark:border-slate-700">3 (S)</th>
                      <th class="p-2 border-b dark:border-slate-700">4 (T)</th>
                      <th class="p-2 border-b dark:border-slate-700 w-28">Score (Hasil Nyata)</th>
                      <th class="p-2 border-b dark:border-slate-700 w-20">Angka (1-4)</th>
                      <th class="p-2 border-b dark:border-slate-700 w-16">Bobot</th>
                      <th class="p-2 border-b dark:border-slate-700 w-16 text-right">Nilai</th>
                      <th class="p-2 border-b dark:border-slate-700 min-w-[140px]">Pengambilan Data</th>
                      <th class="p-2 border-b dark:border-slate-700 min-w-[160px]">Catatan Evaluasi</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr v-for="(obj, idx) in kpiForm.objectives" :key="idx" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td class="p-2 font-mono">{{ idx + 1 }}</td>
                      <td class="p-2 font-medium">{{ obj.title }}</td>
                      <td class="p-2 text-[11px] text-slate-500">{{ obj.scale_1 }}</td>
                      <td class="p-2 text-[11px] text-slate-500">{{ obj.scale_2 }}</td>
                      <td class="p-2 text-[11px] text-slate-500">{{ obj.scale_3 }}</td>
                      <td class="p-2 text-[11px] text-slate-500">{{ obj.scale_4 }}</td>
                      <td class="p-2">
                        <input v-model="obj.actual_score" type="text" class="w-full px-2 py-1 rounded border border-amber-300 bg-amber-50/60 dark:bg-slate-800 dark:border-slate-600 text-xs" placeholder="Hasil nyata" />
                      </td>
                      <td class="p-2">
                        <select v-model.number="obj.number_score" class="w-full px-1.5 py-1 rounded border border-amber-300 bg-amber-50/60 dark:bg-slate-800 dark:border-slate-600 text-xs font-semibold">
                          <option :value="null">-</option>
                          <option :value="1">1</option>
                          <option :value="2">2</option>
                          <option :value="3">3</option>
                          <option :value="4">4</option>
                        </select>
                      </td>
                      <td class="p-2 font-mono">{{ obj.weight }}</td>
                      <td class="p-2 font-mono font-semibold text-right">{{ calcObjValue(obj).toFixed(2) }}</td>
                      <td class="p-2">
                        <input v-model="obj.data_source" type="text" class="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                      </td>
                      <td class="p-2">
                        <input v-model="obj.notes" type="text" class="w-full px-2 py-1 rounded border border-amber-300 bg-amber-50/60 dark:bg-slate-800 dark:border-slate-600 text-xs" />
                      </td>
                    </tr>
                  </tbody>
                  <tfoot class="bg-slate-50 dark:bg-slate-800/60 font-bold">
                    <tr>
                      <td colspan="8" class="p-2 text-right">Total Nilai KPI:</td>
                      <td class="p-2 font-mono">{{ totalWeight }}</td>
                      <td class="p-2 font-mono text-right text-emerald-600">{{ totalKpiScore.toFixed(2) }}</td>
                      <td colspan="2" class="p-2">Kategori: {{ kpiCategory }}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <!-- B. Kedisiplinan -->
            <div>
              <div class="font-bold text-slate-800 dark:text-slate-100 mb-2">B. KEDISIPLINAN (Pengurang Nilai Akhir)</div>
              <div class="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 dark:bg-slate-800 text-[11px] uppercase text-slate-600 dark:text-slate-300">
                    <tr>
                      <th class="p-2 border-b dark:border-slate-700">Aspek</th>
                      <th class="p-2 border-b dark:border-slate-700 w-20">Bobot (B)</th>
                      <th class="p-2 border-b dark:border-slate-700 w-24">Frekuensi (F)</th>
                      <th class="p-2 border-b dark:border-slate-700 w-24 text-right">Nilai (F × B)</th>
                      <th class="p-2 border-b dark:border-slate-700">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr v-for="(d, idx) in kpiForm.discipline" :key="idx">
                      <td class="p-2">{{ d.aspect }}</td>
                      <td class="p-2 font-mono">{{ d.weight }}</td>
                      <td class="p-2">
                        <input v-model.number="d.frequency" type="number" min="0" class="w-full px-2 py-1 rounded border border-amber-300 bg-amber-50/60 dark:bg-slate-800 dark:border-slate-600 text-xs" />
                      </td>
                      <td class="p-2 font-mono text-right">{{ ((d.frequency || 0) * (d.weight || 0)).toFixed(1) }}</td>
                      <td class="p-2">
                        <input v-model="d.note" type="text" class="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                      </td>
                    </tr>
                  </tbody>
                  <tfoot class="bg-slate-50 dark:bg-slate-800/60 font-bold">
                    <tr>
                      <td colspan="3" class="p-2 text-right">Total Nilai Kedisiplinan:</td>
                      <td class="p-2 font-mono text-right text-red-600">{{ totalDisciplineScore.toFixed(2) }}</td>
                      <td class="p-2">Nilai Akhir = {{ totalKpiScore.toFixed(2) }} - {{ totalDisciplineScore.toFixed(2) }} = {{ finalScore.toFixed(2) }}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <!-- Catatan Atasan -->
            <div>
              <label class="block font-bold mb-1">Catatan Atasan</label>
              <textarea
                v-model="kpiForm.evaluator_notes"
                rows="3"
                class="w-full px-3 py-2 rounded-lg border border-amber-300 bg-amber-50/60 dark:bg-slate-800 dark:border-slate-600 text-xs"
                placeholder="Catatan mengenai kondite, proses, dan hasil kerja karyawan..."
              ></textarea>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Modal Tambah/Edit Notulen -->
    <div v-if="showNoteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <div class="text-sm font-bold text-slate-900 dark:text-white">{{ noteForm.id ? 'Edit Notulen Rapat' : 'Tambah Notulen Rapat' }}</div>
        <div class="space-y-3">
          <div>
            <label class="block font-semibold mb-1">Judul Rapat *</label>
            <InputText v-model="noteForm.title" class="w-full !text-xs" placeholder="Contoh: Rapat Content Planning Januari" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Tanggal Rapat *</label>
              <input v-model="noteForm.meeting_date" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Peserta</label>
              <InputText v-model="noteForm.participants" class="w-full !text-xs" placeholder="Contoh: SPV, DED, Content Creator" />
            </div>
          </div>
          <div>
            <label class="block font-semibold mb-1">Ringkasan Pembahasan *</label>
            <textarea v-model="noteForm.summary" rows="4" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" placeholder="Poin-poin hasil rapat..."></textarea>
          </div>
          <div>
            <label class="block font-semibold mb-1">Action Items (1 per baris)</label>
            <textarea v-model="noteForm.action_items_text" rows="3" class="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" placeholder="- Set up Live Streaming&#10;- Revisi template IG"></textarea>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <Button label="Batal" size="small" text severity="secondary" @click="showNoteModal = false" />
          <Button label="Simpan Notulen" size="small" :loading="noteSaving" @click="saveNote" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Card from 'primevue/card'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import PageHeader from '../../components/common/PageHeader.vue'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()
const isSuperAdmin = computed(() => authStore.isSuperAdmin)
const activeTab = ref<'notulen' | 'kpi'>('notulen')

// --- NOTULEN STATE ---
const notes = ref<any[]>([])
const notesLoading = ref(false)
const noteSearch = ref('')
const showNoteModal = ref(false)
const noteSaving = ref(false)
const noteForm = ref<any>({
  id: null,
  title: '',
  meeting_date: new Date().toISOString().substring(0, 10),
  participants: '',
  summary: '',
  action_items_text: ''
})

async function loadNotes() {
  notesLoading.value = true
  try {
    notes.value = await socmedApi.getTeamNotes(noteSearch.value || undefined)
  } finally {
    notesLoading.value = false
  }
}

function openNoteModal(note?: any) {
  if (note) {
    noteForm.value = {
      id: note.id,
      title: note.title,
      meeting_date: note.meeting_date,
      participants: note.participants || '',
      summary: note.summary,
      action_items_text: (note.action_items || []).join('\n')
    }
  } else {
    noteForm.value = {
      id: null,
      title: '',
      meeting_date: new Date().toISOString().substring(0, 10),
      participants: '',
      summary: '',
      action_items_text: ''
    }
  }
  showNoteModal.value = true
}

async function saveNote() {
  if (!noteForm.value.title || !noteForm.value.summary) return
  noteSaving.value = true
  try {
    const payload = {
      title: noteForm.value.title,
      meeting_date: noteForm.value.meeting_date,
      participants: noteForm.value.participants,
      summary: noteForm.value.summary,
      action_items: noteForm.value.action_items_text
        .split('\n')
        .map((s: string) => s.trim())
        .filter(Boolean)
    }
    if (noteForm.value.id) {
      await socmedApi.updateTeamNote(noteForm.value.id, payload)
    } else {
      await socmedApi.createTeamNote(payload)
    }
    showNoteModal.value = false
    await loadNotes()
  } finally {
    noteSaving.value = false
  }
}

async function removeNote(id: number) {
  await socmedApi.deleteTeamNote(id)
  await loadNotes()
}

// --- KPI STATE (SUPERADMIN ONLY) ---
const kpiPeriod = ref(new Date().toISOString().substring(0, 7))
const kpis = ref<any[]>([])
const teamMetrics = ref<any[]>([])
const selectedKpiId = ref<number | null>(null)
const kpiSaving = ref(false)

function applyMetricToForm(m: any) {
  createNewKpiForm()
  kpiForm.value.user_id = m.user_id
  kpiForm.value.employee_name = m.name
}

function defaultObjectives() {
  return [
    { title: 'Kecepatan produksi desain digital (dari brief sampai final)', scale_1: '> 3 hari', scale_2: '3 hari', scale_3: '2 hari', scale_4: '≤ 1 hari', actual_score: '', number_score: null as number | null, weight: 15, data_source: 'Log request / brief desain', notes: '' },
    { title: 'Kecepatan produksi desain non digital (target 2 – 3 hari)', scale_1: '> 5 hari', scale_2: '5 hari', scale_3: '4 hari', scale_4: '≤ 3 hari', actual_score: '', number_score: null as number | null, weight: 10, data_source: 'Log request / brief desain', notes: '' },
    { title: 'Ketepatan hasil desain digital & non digital (tidak ada kesalahan setelah cetak/tayang)', scale_1: '≥ 3 kesalahan/bln', scale_2: '2 kesalahan/bln', scale_3: '1 kesalahan/bln', scale_4: '0 kesalahan', actual_score: '', number_score: null as number | null, weight: 15, data_source: 'Laporan revisi & hasil cetak', notes: '' },
    { title: 'Jumlah hasil desain (target 20 – 30 desain)', scale_1: '< 10 desain/bln', scale_2: '10 – 14 desain/bln', scale_3: '15 – 19 desain/bln', scale_4: '≥ 20 desain/bln', actual_score: '', number_score: null as number | null, weight: 15, data_source: 'Log request / folder hasil desain', notes: '' },
    { title: 'Pengembangan ide digital marketing (target 5 – 7 ide)', scale_1: '≤ 2 ide/kuartal', scale_2: '3 ide/kuartal', scale_3: '4 ide/kuartal', scale_4: '≥ 5 ide/kuartal', actual_score: '', number_score: null as number | null, weight: 10, data_source: 'Notulen rapat content planning', notes: '' },
    { title: 'Kecepatan produksi video digital (target 3 – 5 hari)', scale_1: '> 7 hari', scale_2: '7 hari', scale_3: '6 hari', scale_4: '≤ 5 hari', actual_score: '', number_score: null as number | null, weight: 10, data_source: 'Log request / brief video', notes: '' },
    { title: 'Ketepatan hasil video (tidak ada kesalahan setelah tayang)', scale_1: '≥ 3 kesalahan/bln', scale_2: '2 kesalahan/bln', scale_3: '1 kesalahan/bln', scale_4: '0 kesalahan', actual_score: '', number_score: null as number | null, weight: 10, data_source: 'Laporan revisi video', notes: '' },
    { title: 'Jumlah hasil video (target 10 – 15 video)', scale_1: '< 4 video/bln', scale_2: '4 – 6 video/bln', scale_3: '7 – 9 video/bln', scale_4: '≥ 10 video/bln', actual_score: '', number_score: null as number | null, weight: 15, data_source: 'Log request / folder hasil video', notes: '' }
  ]
}

function defaultDiscipline() {
  return [
    { aspect: 'a. Sakit dengan keterangan dokter', weight: 0.1, frequency: 0, note: '' },
    { aspect: 'b. Sakit tanpa keterangan dokter', weight: 0.2, frequency: 0, note: '' },
    { aspect: 'c. Keperluan, izin pimpinan', weight: 0.2, frequency: 0, note: '' },
    { aspect: 'd. Alpa / mangkir', weight: 0.4, frequency: 0, note: '' },
    { aspect: 'Keterlambatan hadir (tanpa izin) atau absen tidak sesuai tempat', weight: 0.3, frequency: 0, note: '' },
    { aspect: 'Izin dalam jam kerja', weight: 0.1, frequency: 0, note: '' },
    { aspect: 'Pulang sebelum akhir jam kerja (tanpa izin)', weight: 0.3, frequency: 0, note: '' }
  ]
}

const kpiForm = ref<any>({
  id: null,
  employee_name: '',
  job_title: 'Desain & Edit Digital',
  job_code: 'DED',
  supervisor_title: 'SPV Digital Marketing',
  subordinates: '-',
  period_month: kpiPeriod.value,
  objectives: defaultObjectives(),
  discipline: defaultDiscipline(),
  evaluator_notes: ''
})

function createNewKpiForm() {
  selectedKpiId.value = null
  kpiForm.value = {
    id: null,
    employee_name: '',
    job_title: 'Desain & Edit Digital',
    job_code: 'DED',
    supervisor_title: 'SPV Digital Marketing',
    subordinates: '-',
    period_month: kpiPeriod.value,
    objectives: defaultObjectives(),
    discipline: defaultDiscipline(),
    evaluator_notes: ''
  }
}

function selectKpiById(id: number | null) {
  const found = kpis.value.find((k: any) => k.id === id)
  if (found) {
    kpiForm.value = JSON.parse(JSON.stringify(found))
  }
}

function calcObjValue(obj: any) {
  const n = Number(obj.number_score || 0)
  const w = Number(obj.weight || 0)
  return (n * w) / 100
}

const totalWeight = computed(() => kpiForm.value.objectives.reduce((s: number, o: any) => s + Number(o.weight || 0), 0))
const totalKpiScore = computed(() => kpiForm.value.objectives.reduce((s: number, o: any) => s + calcObjValue(o), 0))
const totalDisciplineScore = computed(() => kpiForm.value.discipline.reduce((s: number, d: any) => s + Number(d.frequency || 0) * Number(d.weight || 0), 0))
const finalScore = computed(() => totalKpiScore.value - totalDisciplineScore.value)
const kpiCategory = computed(() => {
  const v = totalKpiScore.value
  if (v > 3) return 'TINGGI'
  if (v > 2) return 'SEDANG'
  if (v > 1) return 'RENDAH'
  return 'SANGAT RENDAH'
})
const kpiCategorySeverity = computed(() => {
  if (kpiCategory.value === 'TINGGI') return 'success'
  if (kpiCategory.value === 'SEDANG') return 'info'
  if (kpiCategory.value === 'RENDAH') return 'warn'
  return 'danger'
})

async function loadKpis() {
  if (!isSuperAdmin.value) return
  const [kpiList, metricsList] = await Promise.all([
    socmedApi.getTeamKpis(kpiPeriod.value),
    socmedApi.getTeamKpiMetrics(kpiPeriod.value)
  ])
  kpis.value = kpiList
  teamMetrics.value = metricsList
  if (kpis.value.length > 0) {
    selectedKpiId.value = kpis.value[0].id
    selectKpiById(selectedKpiId.value)
  } else {
    createNewKpiForm()
  }
}

async function saveKpi() {
  if (!kpiForm.value.employee_name) return
  kpiSaving.value = true
  try {
    const payload = { ...kpiForm.value, period_month: kpiPeriod.value }
    if (kpiForm.value.id) {
      await socmedApi.updateTeamKpi(kpiForm.value.id, payload)
    } else {
      await socmedApi.createTeamKpi(payload)
    }
    await loadKpis()
  } finally {
    kpiSaving.value = false
  }
}

async function removeKpi(id: number) {
  await socmedApi.deleteTeamKpi(id)
  await loadKpis()
}

onMounted(() => {
  loadNotes()
  if (isSuperAdmin.value) {
    loadKpis()
  }
})
</script>
