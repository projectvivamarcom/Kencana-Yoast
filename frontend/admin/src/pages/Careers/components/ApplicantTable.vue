<script setup lang="ts">
import { ref, computed } from 'vue'
import { 
  Phone, 
  Mail, 
  ExternalLink, 
  Eye, 
  Send, 
  FileText, 
  CheckSquare, 
  Square, 
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-vue-next'
import type { CareerApplication } from '../types/career.types'

const props = defineProps<{
  applications: CareerApplication[]
  selectedIds: number[]
  isLoading: boolean
}>()

const emit = defineEmits<{
  (e: 'update:selectedIds', ids: number[]): void
  (e: 'view-candidate', id: number): void
  (e: 'open-email', candidate: CareerApplication): void
  (e: 'bulk-status', status: string): void
}>()

const bulkTargetStatus = ref('rejected')

const allSelected = computed(() => {
  return props.applications.length > 0 && props.applications.every(a => props.selectedIds.includes(a.id))
})

function toggleSelectAll() {
  if (allSelected.value) {
    emit('update:selectedIds', [])
  } else {
    emit('update:selectedIds', props.applications.map(a => a.id))
  }
}

function toggleSelectRow(id: number) {
  const ids = [...props.selectedIds]
  const idx = ids.indexOf(id)
  if (idx > -1) {
    ids.splice(idx, 1)
  } else {
    ids.push(id)
  }
  emit('update:selectedIds', ids)
}

function formatWaUrl(phone: string): string {
  if (!phone) return '#'
  let cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  }
  return `https://wa.me/${cleaned}`
}

function formatStorageUrl(path?: string | null): string {
  if (!path) return '#'
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const clean = path.replace(/^\/?storage\/?/, '')
  return `http://127.0.0.1:8080/storage/${clean}`
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'accepted':
      return { label: 'Diterima (Hired)', class: 'bg-emerald-50 text-emerald-700 border-emerald-300' }
    case 'interview':
      return { label: 'Wawancara', class: 'bg-purple-50 text-purple-700 border-purple-300' }
    case 'offering':
      return { label: 'Offering', class: 'bg-indigo-50 text-indigo-700 border-indigo-300' }
    case 'reviewed':
      return { label: 'Ditinjau', class: 'bg-blue-50 text-blue-700 border-blue-300' }
    case 'rejected':
      return { label: 'Ditolak', class: 'bg-red-50 text-red-700 border-red-300' }
    default:
      return { label: 'Pending', class: 'bg-amber-50 text-amber-700 border-amber-300' }
  }
}
</script>

<template>
  <div class="space-y-3">
    
    <!-- ─── BULK ACTION TOOLBAR (WHEN CHECKED) ─── -->
    <div 
      v-if="selectedIds.length > 0" 
      class="bg-red-50 border border-red-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs animate-in fade-in duration-150"
    >
      <div class="flex items-center space-x-2 font-bold text-red-900">
        <span class="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs">
          {{ selectedIds.length }}
        </span>
        <span>Pelamar Dipilih untuk Aksi Massal</span>
      </div>

      <div class="flex items-center space-x-2">
        <span class="text-gray-600 font-medium">Ubah Status Terpilih Menjadi:</span>
        <select 
          v-model="bulkTargetStatus"
          class="px-3 py-1.5 border border-red-300 rounded-lg bg-white font-bold text-gray-800 outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="rejected">✕ Ditolak (Belum Terpilih)</option>
          <option value="reviewed">👁️ Reviewed (Ditinjau)</option>
          <option value="interview">📅 Wawancara</option>
          <option value="offering">🎉 Offering</option>
          <option value="accepted">✓ Diterima (Hired)</option>
          <option value="pending">⏳ Kembalikan ke Pending</option>
        </select>
        <button 
          type="button"
          @click="emit('bulk-status', bulkTargetStatus)"
          class="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
        >
          Terapkan ke {{ selectedIds.length }} Pelamar
        </button>
      </div>
    </div>

    <!-- ─── MAIN TABLE CONTAINER ─── -->
    <div class="bg-white border border-wp-border rounded-xl shadow-xs overflow-hidden">
      <div class="overflow-x-auto min-h-[300px]">
        <table class="w-full text-left border-collapse text-xs">
          <thead class="bg-gray-50 border-b border-wp-border text-gray-700 select-none">
            <tr>
              <!-- Checkbox Select All -->
              <th class="w-10 px-3 py-3 text-center">
                <input 
                  type="checkbox"
                  :checked="allSelected"
                  @change="toggleSelectAll"
                  class="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500 cursor-pointer"
                />
              </th>
              <th class="px-4 py-3 font-semibold min-w-[200px]">Nama Pelamar &amp; Kontak</th>
              <th class="px-4 py-3 font-semibold min-w-[180px]">Posisi yang Dilamar</th>
              <th class="px-4 py-3 font-semibold text-center">Tipe / Sumber</th>
              <th class="px-4 py-3 font-semibold">Tanggal Melamar</th>
              <th class="px-4 py-3 font-semibold text-center">Status</th>
              <th class="px-4 py-3 font-semibold text-right min-w-[160px]">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr 
              v-for="app in applications" 
              :key="app.id"
              class="hover:bg-blue-50/30 transition-colors"
              :class="{ 'bg-red-50/20': selectedIds.includes(app.id) }"
            >
              <!-- Checkbox Row -->
              <td class="px-3 py-3 text-center">
                <input 
                  type="checkbox"
                  :checked="selectedIds.includes(app.id)"
                  @change="toggleSelectRow(app.id)"
                  class="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500 cursor-pointer"
                />
              </td>

              <!-- Applicant Name & Contacts -->
              <td class="px-4 py-3">
                <div class="font-bold text-gray-900 text-xs">
                  {{ app.full_name }}
                </div>
                <div class="flex items-center space-x-2 mt-1">
                  <!-- WhatsApp Link Button -->
                  <a 
                    :href="formatWaUrl(app.phone)" 
                    target="_blank"
                    class="inline-flex items-center space-x-1 text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded text-[11px] font-medium border border-emerald-200 transition-colors"
                    title="Kirim pesan WhatsApp langsung"
                  >
                    <Phone class="w-3 h-3" />
                    <span>{{ app.phone }}</span>
                  </a>
                </div>
                <div class="text-[11px] text-gray-400 mt-0.5 truncate max-w-[220px]">
                  {{ app.email }}
                </div>
              </td>

              <!-- Applied Position -->
              <td class="px-4 py-3 font-semibold text-gray-800">
                <span>{{ app.job_title }}</span>
                <span v-if="app.job_posting?.location" class="block text-[11px] font-normal text-gray-400">
                  {{ app.job_posting.location }}
                </span>
              </td>

              <!-- Source / Member Type -->
              <td class="px-4 py-3 text-center">
                <span 
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                  :class="app.source === 'member' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-blue-50 text-blue-700 border-blue-300'"
                >
                  {{ app.source === 'member' ? 'Member 100%' : 'Arsip WP' }}
                </span>
              </td>

              <!-- Date -->
              <td class="px-4 py-3 text-gray-600 whitespace-nowrap text-[11px]">
                {{ new Date(app.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
              </td>

              <!-- Status Badge -->
              <td class="px-4 py-3 text-center">
                <span 
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                  :class="getStatusBadge(app.status).class"
                >
                  {{ getStatusBadge(app.status).label }}
                </span>
              </td>

              <!-- Action Buttons -->
              <td class="px-4 py-3 text-right">
                <div class="flex items-center justify-end space-x-1.5">
                  <!-- Kirim Email Manual -->
                  <button 
                    type="button"
                    @click="emit('open-email', app)"
                    class="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    title="Kirim Email ke Pelamar"
                  >
                    <Mail class="w-4 h-4" />
                  </button>

                  <!-- Unduh CV PDF -->
                  <a 
                    v-if="app.cv_path"
                    :href="formatStorageUrl(app.cv_path)" 
                    target="_blank"
                    class="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                    title="Buka Berkas CV PDF"
                  >
                    <FileText class="w-4 h-4" />
                  </a>

                  <!-- Lihat Detail Profil Lengkap -->
                  <button 
                    type="button"
                    @click="emit('view-candidate', app.id)"
                    class="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-md transition-colors flex items-center space-x-1 cursor-pointer"
                    title="Lihat Detail Profil Kandidat"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    <span>Detail</span>
                  </button>
                </div>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-if="applications.length === 0">
              <td colspan="7" class="text-center py-12 text-gray-400">
                <div class="space-y-1">
                  <p class="font-bold text-sm">Tidak ada pelamar ditemukan</p>
                  <p class="text-xs">Coba sesuaikan filter pencarian atau posisi lowongan.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>

