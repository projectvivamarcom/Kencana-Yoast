<template>
  <div class="space-y-4">
    <div v-if="errorMsg" class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs">
      {{ errorMsg }}
    </div>
    <div v-if="importMessage" class="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs">
      {{ importMessage }}
    </div>

    <!-- Pilih region -->
    <div v-if="!activeRegion" class="space-y-3">
      <div class="bg-sky-50 border border-sky-200 text-sky-900 rounded-xl px-4 py-3 text-xs">
        Daftar customer lama per cabang. Region bisa dipegang siapa saja dan lebih dari satu PIC
        (dirundingkan antar PIC). Klik <strong>Ambil</strong> untuk memegang region, lalu buka lembarnya untuk mengisi
        hasil call dan keterangan.
      </div>

      <div v-if="loadingRegions" class="bg-white rounded-xl p-8 shadow-sm border border-slate-100 text-center text-xs text-slate-400">
        Memuat region...
      </div>
      <div v-else-if="!regions.length" class="bg-white rounded-xl p-8 shadow-sm border border-slate-100 text-center text-xs text-slate-500">
        Belum ada data region. Jalankan <code>php artisan crm:import-region-customers &lt;file.xlsx&gt;</code> di server.
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center gap-2 bg-white rounded-xl px-4 py-2.5 border border-slate-100 shadow-sm">
          <input
            v-model="regionSearch"
            type="search"
            placeholder="Cari cabang / kota..."
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            v-model="regionalFilter"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
          >
            <option value="ALL">Semua Regional</option>
            <option v-for="reg in REGIONAL_OPTIONS" :key="reg.key" :value="reg.key">{{ reg.label }}</option>
            <option value="OTHER">Kota Lainnya (dari Leads)</option>
          </select>
          <span class="text-xs text-slate-400 ml-auto">
            Menampilkan {{ filteredRegions.length }} dari {{ regions.length }} cabang
          </span>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl px-4 py-2.5 border border-slate-100 shadow-sm">
          <div class="flex items-center gap-2 text-xs text-slate-600">
            <span class="font-medium">Pilih region untuk Export Excel (per sheet):</span>
            <button
              type="button"
              class="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
              @click="selectAllExportRegions"
            >
              Pilih Semua
            </button>
            <button
              v-if="selectedExportRegionIds.length"
              type="button"
              class="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
              @click="clearExportRegions"
            >
              Batal Pilih
            </button>
          </div>
          <div class="flex items-center gap-2">
            <input
              ref="importInputRef"
              type="file"
              accept=".xlsx"
              class="hidden"
              @change="handleImportExcel"
            />
            <button
              type="button"
              :disabled="importingExcel"
              class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              @click="importInputRef?.click()"
            >
              {{ importingExcel ? 'Mengimport...' : 'Import Excel (.xlsx)' }}
            </button>
            <button
              type="button"
              :disabled="!selectedExportRegionIds.length || exportingMulti"
              class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              @click="exportSelectedRegions"
            >
              {{ exportingMulti ? 'Mengekspor...' : `Export Excel (${selectedExportRegionIds.length} Region)` }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        <div
          v-for="r in filteredRegions"
          :key="r.id"
          class="bg-white rounded-xl p-4 shadow-sm border border-slate-100 space-y-3"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-start gap-2.5">
              <input
                type="checkbox"
                :checked="selectedExportRegionIds.includes(r.id)"
                class="mt-1 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                title="Pilih untuk export Excel"
                @change="toggleExportRegion(r.id)"
              />
              <div>
                <div class="text-sm font-bold text-slate-800">{{ r.name }}</div>
                <div class="text-[11px] text-slate-500 mt-0.5">
                  {{ r.total }} customer · {{ r.called }} sudah di-call · {{ r.ordered }} order
                </div>
              </div>
            </div>
            <button
              class="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800"
              @click="openRegion(r)"
            >
              Buka Lembar
            </button>
          </div>

          <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div class="h-full bg-blue-600" :style="{ width: r.total ? (r.called / r.total) * 100 + '%' : '0%' }"></div>
          </div>

          <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span class="text-slate-500">Dipegang:</span>
            <span v-if="!r.pics.length" class="text-slate-400 italic">belum ada</span>
            <span
              v-for="p in r.pics"
              :key="p.id"
              class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium"
            >
              {{ p.name }}
              <button
                v-if="p.id === myId"
                class="text-indigo-400 hover:text-red-600"
                title="Lepas region ini"
                @click="removePic(r, p.id)"
              >×</button>
            </span>
            <button
              v-if="!r.pics.some((p: any) => p.id === myId)"
              class="px-2 py-0.5 rounded-full border border-slate-300 text-slate-600 hover:bg-slate-100"
              @click="addPic(r)"
            >+ Ambil</button>
          </div>
        </div>
        </div>
      </div>
    </div>

    <!-- Lembar per region -->
    <div v-else class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <button
            class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            @click="closeRegion"
          >← Semua Region</button>
          <h2 class="text-sm font-bold text-slate-800">{{ activeRegion.name }}</h2>
          <span class="text-[11px] text-slate-500">{{ total }} customer</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span class="text-slate-500">Dipegang:</span>
          <span v-if="!activeRegion.pics.length" class="text-slate-400 italic">belum ada</span>
          <span
            v-for="p in activeRegion.pics"
            :key="p.id"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium"
          >
            {{ p.name }}
            <button class="text-indigo-400 hover:text-red-600" title="Lepas" @click="removePic(activeRegion, p.id)">×</button>
          </span>
          <select
            v-model="addUserId"
            class="px-2 py-1 border border-slate-300 rounded-lg bg-white text-slate-700"
            @change="addSelectedPic"
          >
            <option :value="null">+ Tambah PIC…</option>
            <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }}</option>
          </select>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-slate-100">
        <div class="p-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100">
          <div class="flex flex-wrap items-center gap-2">
            <input
              v-model="search"
              type="text"
              placeholder="Cari nama / HP / ID..."
              class="px-3 py-1.5 text-xs border border-slate-300 rounded-lg w-56"
              @keyup.enter="reload(1)"
            />
            <select v-model="statusFilter" class="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg" @change="reload(1)">
              <option value="all">Semua Status</option>
              <option value="__belum">Belum di-call</option>
              <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
            </select>
            <button class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 hover:bg-slate-100" @click="reload(1)">
              Cari
            </button>
          </div>
          <button
            class="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800"
            @click="exportRegion"
          >Ekspor Excel</button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead class="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th class="p-2.5 w-10">No</th>
                <th class="p-2.5">Customer ID</th>
                <th class="p-2.5">Nama Customer</th>
                <th class="p-2.5">Nomor Telepon</th>
                <th class="p-2.5 w-36">Status Call</th>
                <th class="p-2.5 min-w-[260px]">Keterangan</th>
                <th class="p-2.5">Terakhir</th>
                <th class="p-2.5 w-28"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loadingCustomers">
                <td colspan="8" class="p-6 text-center text-slate-400">Memuat...</td>
              </tr>
              <tr v-else-if="!customers.length">
                <td colspan="8" class="p-6 text-center text-slate-400">Tidak ada customer.</td>
              </tr>
              <template v-else>
              <tr
                v-for="c in customers"
                :key="c.id"
                class="border-t border-slate-100 align-top"
                :class="c._dirty ? 'bg-amber-50/60' : ''"
              >
                <td class="p-2.5 text-slate-400">{{ c.no }}</td>
                <td class="p-2.5 font-mono text-slate-500">{{ c.customerCode || '-' }}</td>
                <td class="p-2.5 font-semibold text-slate-800">{{ c.name }}</td>
                <td class="p-2.5 whitespace-nowrap">
                  <a v-if="c.phone" :href="'tel:' + c.phone" class="text-blue-700 hover:underline">{{ c.phone }}</a>
                  <span v-else class="text-slate-300">-</span>
                </td>
                <td class="p-2.5">
                  <select
                    v-model="c._status"
                    class="w-full px-2 py-1 border border-slate-300 rounded-lg bg-white"
                    @change="c._dirty = true"
                  >
                    <option :value="null">— belum di-call —</option>
                    <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
                  </select>
                </td>
                <td class="p-2.5">
                  <textarea
                    v-model="c._note"
                    rows="2"
                    class="w-full px-2 py-1 border border-slate-300 rounded-lg resize-y"
                    placeholder="Catatan after call..."
                    @input="c._dirty = true"
                  ></textarea>
                </td>
                <td class="p-2.5 text-[11px] text-slate-500 whitespace-nowrap">
                  <template v-if="c.lastCalledAt">
                    {{ formatDate(c.lastCalledAt) }}<br />
                    <span class="text-slate-400">{{ c.lastCalledBy || '-' }}</span>
                  </template>
                  <span v-else class="text-slate-300">-</span>
                </td>
                <td class="p-2.5 whitespace-nowrap">
                  <button
                    class="px-2.5 py-1 rounded-lg text-[11px] font-medium text-white disabled:opacity-40"
                    :class="c._dirty ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-400'"
                    :disabled="!c._dirty || c._saving"
                    @click="save(c)"
                  >{{ c._saving ? '...' : 'Simpan' }}</button>
                  <button class="ml-1 px-2 py-1 rounded-lg text-[11px] border border-slate-300 hover:bg-slate-100" @click="openHistory(c)">
                    Riwayat
                  </button>
                </td>
              </tr>
              </template>
            </tbody>
          </table>
        </div>

        <div class="p-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
          <span>Halaman {{ page }} dari {{ totalPages }}</span>
          <div class="flex gap-1.5">
            <button class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40" :disabled="page <= 1" @click="reload(page - 1)">‹ Sebelumnya</button>
            <button class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40" :disabled="page >= totalPages" @click="reload(page + 1)">Berikutnya ›</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Riwayat call -->
    <div v-if="historyFor" class="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-5 space-y-3 max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-800">Riwayat — {{ historyFor.name }}</h3>
          <button class="text-xs text-slate-400 hover:text-slate-600" @click="historyFor = null">Tutup</button>
        </div>
        <div v-if="!historyLogs.length" class="text-xs text-slate-400">Belum ada riwayat call.</div>
        <div v-for="l in historyLogs" :key="l.id" class="border border-slate-100 rounded-lg p-2.5 text-xs">
          <div class="flex items-center justify-between text-slate-500">
            <span class="font-semibold text-slate-700">{{ l.call_status || '(status dikosongkan)' }}</span>
            <span>{{ formatDate(l.called_at) }} · {{ l.pic_name || '-' }}</span>
          </div>
          <div v-if="l.note" class="mt-1 text-slate-700 whitespace-pre-wrap">{{ l.note }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { crmFetch } from '@/services/crmApi'
import { laravelClient } from '@/services/http/laravelClient'

const authStore = useAuthStore()
const myId = computed<number | null>(() => (authStore as any).user?.id ?? null)

const errorMsg = ref('')
const regions = ref<any[]>([])
const regionSearch = ref('')
const regionalFilter = ref('ALL')

const REGIONAL_OPTIONS = [
  { key: 'R1', label: 'Regional 1', branches: ['MASTRIP', 'SURABAYA', 'MOJOKERTO', 'SIDOARJO', 'TULUNGAGUNG', 'MALANG', 'KEDIRI', 'DENPASAR', 'SINGARAJA', 'BADUNG'] },
  { key: 'R2', label: 'Regional 2', branches: ['TASIKMALAYA', 'CIREBON', 'PURWOKERTO', 'TEGAL', 'YOGYAKARTA', 'PEKALONGAN', 'KEBUMEN', 'CILACAP'] },
  { key: 'R3', label: 'Regional 3', branches: ['JAKARTA', 'BOGOR', 'BEKASI', 'TANGERANG', 'BANDUNG', 'PURWAKARTA', 'PALEMBANG', 'LAMPUNG', 'PEKANBARU', 'JAMBI', 'PADANG'] },
  { key: 'R5', label: 'Regional 5', branches: ['JEMBER', 'BANYUWANGI', 'PROBOLINGGO', 'LUMAJANG', 'SITUBONDO', 'SEMARANG', 'BIMA', 'LOMBOK', 'MAKASSAR'] },
  { key: 'R6', label: 'Regional 6', branches: ['TEMANGGUNG', 'KARANGANYAR', 'PURWODADI', 'SOLO', 'KUDUS', 'PATI', 'MADIUN', 'TUBAN', 'GRESIK', 'NGANJUK', 'PONOROGO', 'JOMBANG'] },
  { key: 'R7', label: 'Regional 7', branches: ['BANJARMASIN', 'BALIKPAPAN', 'SAMARINDA', 'PONTIANAK', 'PALU', 'KENDARI', 'MANADO'] },
]

const ALL_MAPPED_BRANCHES = new Set(REGIONAL_OPTIONS.flatMap((r) => r.branches))

const filteredRegions = computed(() => {
  const q = regionSearch.value.trim().toUpperCase()
  const regObj = REGIONAL_OPTIONS.find((x) => x.key === regionalFilter.value)
  return regions.value.filter((r) => {
    const name = String(r.name || '').toUpperCase()
    if (regionalFilter.value === 'OTHER') {
      if (ALL_MAPPED_BRANCHES.has(name)) return false
    } else if (regObj) {
      if (!regObj.branches.includes(name)) return false
    }
    if (q && !name.includes(q)) return false
    return true
  })
})
const users = ref<{ id: number; name: string }[]>([])
const statuses = ref<string[]>(['Follow Up', 'Tanya Harga', 'Order', 'Invalid'])
const loadingRegions = ref(false)

const activeRegion = ref<any | null>(null)
const customers = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 50
const loadingCustomers = ref(false)
const search = ref('')
const statusFilter = ref('all')
const addUserId = ref<number | null>(null)

const historyFor = ref<any | null>(null)
const historyLogs = ref<any[]>([])

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))

function formatDate(v: string) {
  if (!v) return '-'
  const d = new Date(v)
  if (isNaN(d.getTime())) return v
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function loadRegions() {
  loadingRegions.value = true
  const r = await crmFetch<any>('/regions')
  loadingRegions.value = false
  if (r.ok) {
    regions.value = r.data.regions || []
    users.value = r.data.users || []
    if (r.data.statuses?.length) statuses.value = r.data.statuses
  } else {
    errorMsg.value = (r.data as any)?.error || 'Gagal memuat region'
  }
}

function decorate(c: any) {
  return { ...c, _status: c.callStatus ?? null, _note: c.note ?? '', _dirty: false, _saving: false }
}

async function reload(p = page.value) {
  if (!activeRegion.value) return
  page.value = p
  loadingCustomers.value = true
  const params = new URLSearchParams({ page: String(p), pageSize: String(pageSize), status: statusFilter.value })
  if (search.value.trim()) params.set('q', search.value.trim())
  const r = await crmFetch<any>(`/regions/${activeRegion.value.id}/customers?${params.toString()}`)
  loadingCustomers.value = false
  if (r.ok) {
    total.value = r.data.total
    activeRegion.value = { ...activeRegion.value, ...r.data.region }
    customers.value = (r.data.customers || []).map(decorate)
  } else {
    errorMsg.value = (r.data as any)?.error || 'Gagal memuat customer'
  }
}

function openRegion(r: any) {
  activeRegion.value = r
  search.value = ''
  statusFilter.value = 'all'
  customers.value = []
  reload(1)
}

async function closeRegion() {
  if (customers.value.some((c) => c._dirty) && !window.confirm('Ada perubahan yang belum disimpan. Tutup lembar ini?')) return
  activeRegion.value = null
  await loadRegions()
}

async function save(c: any) {
  c._saving = true
  errorMsg.value = ''
  const r = await crmFetch<any>(`/region-customers/${c.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ callStatus: c._status, note: c._note }),
  })
  c._saving = false
  if (r.ok) {
    Object.assign(c, decorate(r.data.customer))
  } else {
    errorMsg.value = (r.data as any)?.message || (r.data as any)?.error || 'Gagal menyimpan'
  }
}

async function openHistory(c: any) {
  historyFor.value = c
  historyLogs.value = []
  const r = await crmFetch<any>(`/region-customers/${c.id}/history`)
  if (r.ok) historyLogs.value = r.data.logs || []
}

function applyPics(region: any, pics: any[]) {
  region.pics = pics
  const inList = regions.value.find((x) => x.id === region.id)
  if (inList) inList.pics = pics
}

async function addPic(region: any, userId?: number) {
  const r = await crmFetch<any>(`/regions/${region.id}/pics`, {
    method: 'POST',
    body: JSON.stringify(userId ? { userId } : {}),
  })
  if (r.ok) applyPics(region, r.data.pics || [])
  else errorMsg.value = (r.data as any)?.error || 'Gagal mengambil region'
}

async function addSelectedPic() {
  if (!addUserId.value || !activeRegion.value) return
  await addPic(activeRegion.value, addUserId.value)
  addUserId.value = null
}

async function removePic(region: any, userId: number) {
  const r = await crmFetch<any>(`/regions/${region.id}/pics?userId=${userId}`, { method: 'DELETE' })
  if (r.ok) applyPics(region, r.data.pics || [])
  else errorMsg.value = (r.data as any)?.error || 'Gagal melepas region'
}

import ExcelJS from 'exceljs'

const importInputRef = ref<HTMLInputElement | null>(null)
const importingExcel = ref(false)
const importMessage = ref('')

async function handleImportExcel(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  importingExcel.value = true
  errorMsg.value = ''
  importMessage.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    const r = await crmFetch<any>('/regions/import', {
      method: 'POST',
      body: fd,
    })
    if (r.ok && r.data?.ok) {
      importMessage.value = `Berhasil import ${r.data.inserted ?? 0} data dari ${r.data.regions ?? 0} sheet (${r.data.skipped ?? 0} duplikat dilewati).`
      await loadRegions()
    } else {
      errorMsg.value = (r.data as any)?.error || 'Gagal mengimport file Excel'
    }
  } catch (err: any) {
    errorMsg.value = err?.message || 'Gagal mengimport file Excel'
  } finally {
    importingExcel.value = false
    input.value = ''
  }
}

const selectedExportRegionIds = ref<number[]>([])
const exportingMulti = ref(false)

function toggleExportRegion(id: number) {
  const idx = selectedExportRegionIds.value.indexOf(id)
  if (idx >= 0) selectedExportRegionIds.value.splice(idx, 1)
  else selectedExportRegionIds.value.push(id)
}

function selectAllExportRegions() {
  selectedExportRegionIds.value = regions.value.map((r: any) => r.id)
}

function clearExportRegions() {
  selectedExportRegionIds.value = []
}

function addRegionWorksheet(wb: ExcelJS.Workbook, regionName: string, rows: any[]) {
  const safeName = regionName.replace(/[\\/*?:[\]]/g, '_').slice(0, 31) || 'Region'
  const ws = wb.addWorksheet(safeName)
  const headers = ['No', 'Customer ID', 'Nama Customer', 'Nomor Telepon', 'Keterangan']
  const headerRow = ws.addRow(headers)
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } }
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' }

  let idx = 1
  for (const c of rows) {
    if ((c.name || '').trim() === 'Nama Customer') continue
    ws.addRow([
      c.rowNo || c.row_no || idx++,
      c.customerCode || c.customer_code || c.leadCode || c.lead_code || '',
      c.name ?? '',
      c.phone ?? '',
      c.note ?? '',
    ])
  }

  ws.columns.forEach((col) => {
    let maxLen = 12
    col.eachCell?.({ includeEmpty: true }, (cell) => {
      const len = String(cell.value ?? '').length
      if (len + 3 > maxLen) maxLen = Math.min(len + 3, 45)
    })
    col.width = maxLen
  })
}

async function downloadWorkbook(wb: ExcelJS.Workbook, filename: string) {
  const buf = await wb.xlsx.writeBuffer()
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

async function exportSelectedRegions() {
  if (!selectedExportRegionIds.value.length) return
  exportingMulti.value = true
  errorMsg.value = ''
  try {
    const wb = new ExcelJS.Workbook()
    for (const id of selectedExportRegionIds.value) {
      const region = regions.value.find((r: any) => r.id === id)
      if (!region) continue
      const r = await crmFetch<any>(`/regions/${id}/customers?perPage=5000`)
      const rows = r.ok ? (r.data?.customers || []) : []
      addRegionWorksheet(wb, region.name, rows)
    }
    const dateStr = new Date().toISOString().slice(0, 10)
    await downloadWorkbook(wb, `EXPORT_REGION_${dateStr}.xlsx`)
  } catch {
    errorMsg.value = 'Gagal mengekspor region ke Excel'
  } finally {
    exportingMulti.value = false
  }
}

async function exportRegion() {
  if (!activeRegion.value) return
  try {
    const params = new URLSearchParams({ status: statusFilter.value, perPage: '5000' })
    if (search.value.trim()) params.set('q', search.value.trim())
    const r = await crmFetch<any>(`/regions/${activeRegion.value.id}/customers?${params.toString()}`)
    const rows = r.ok ? (r.data?.customers || []) : []
    const wb = new ExcelJS.Workbook()
    addRegionWorksheet(wb, activeRegion.value.name, rows)
    const safeFile = activeRegion.value.name.replace(/[^A-Za-z0-9_-]+/g, '_')
    await downloadWorkbook(wb, `REGION_${safeFile}.xlsx`)
  } catch {
    errorMsg.value = 'Gagal mengekspor region'
  }
}

onMounted(loadRegions)
defineExpose({ loadRegions })
</script>
