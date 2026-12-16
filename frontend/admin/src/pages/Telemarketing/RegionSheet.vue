<template>
  <div class="space-y-4">
    <div v-if="errorMsg" class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs">
      {{ errorMsg }}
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

      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        <div
          v-for="r in regions"
          :key="r.id"
          class="bg-white rounded-xl p-4 shadow-sm border border-slate-100 space-y-3"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-sm font-bold text-slate-800">{{ r.name }}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">
                {{ r.total }} customer · {{ r.called }} sudah di-call · {{ r.ordered }} order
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
                <th class="p-2.5">Telepon</th>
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

async function exportRegion() {
  if (!activeRegion.value) return
  try {
    const params: Record<string, string> = { status: statusFilter.value }
    if (search.value.trim()) params.q = search.value.trim()
    const res = await laravelClient.get(`/admin/crm/regions/${activeRegion.value.id}/export`, {
      params,
      responseType: 'blob',
    })
    const url = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = url
    a.download = `REGION_${activeRegion.value.name}.csv`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    errorMsg.value = 'Gagal mengekspor region'
  }
}

onMounted(loadRegions)
defineExpose({ loadRegions })
</script>
