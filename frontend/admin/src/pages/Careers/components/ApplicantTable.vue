<script setup lang="ts">
import { ref, computed } from 'vue'
import { Phone, Eye, MessageSquare, Trash2, Mail, MailOpen } from 'lucide-vue-next'
import { useAuthStore } from '../../../stores/authStore'
import type { CareerApplication } from '../types/career.types'

const props = defineProps<{
  applications: CareerApplication[]
  selectedIds: number[]
  isLoading: boolean
}>()

const emit = defineEmits<{
  (e: 'update:selectedIds', ids: number[]): void
  (e: 'view-candidate', id: number): void
  (e: 'delete-applicant', applicant: CareerApplication): void
  (e: 'bulk-delete'): void
  (e: 'open-email', candidate: CareerApplication): void
  (e: 'bulk-status', status: string): void
  (e: 'update-status', id: number, status: string): void
}>()

const authStore = useAuthStore()
const bulkTargetStatus = ref('rejected')

function isUnread(app: CareerApplication): boolean {
  return app.status === 'pending'
}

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

function getStatusBadge(status: string) {
  switch (status) {
    case 'pending':
      return { label: 'Pending', class: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800', dot: 'bg-amber-500' }
    case 'reviewed':
      return { label: 'Ditinjau', class: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800', dot: 'bg-blue-500' }
    case 'interview':
      return { label: 'Wawancara', class: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800', dot: 'bg-purple-500' }
    case 'offering':
      return { label: 'Offering', class: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800', dot: 'bg-indigo-500' }
    case 'accepted':
      return { label: 'Diterima', class: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500' }
    case 'rejected':
      return { label: 'Ditolak', class: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800', dot: 'bg-rose-500' }
    default:
      return { label: status, class: 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700', dot: 'bg-slate-400' }
  }
}
</script>

<template>
  <div class="space-y-3">
    
    <!-- ─── BULK ACTION TOOLBAR (WHEN CHECKED) ─── -->
    <div 
      v-if="selectedIds.length > 0" 
      class="bg-slate-900 text-white rounded-lg p-3.5 px-5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-md animate-in fade-in duration-150"
    >
      <div class="flex items-center space-x-2 font-semibold">
        <span class="w-5 h-5 rounded-full bg-red-600 text-white text-[11px] font-mono flex items-center justify-center font-semibold">
          {{ selectedIds.length }}
        </span>
        <span>Pelamar Dipilih</span>
      </div>

      <div class="flex items-center space-x-2.5 flex-wrap">
        <span class="text-slate-300 text-xs">Ubah Status:</span>
        <select 
          v-model="bulkTargetStatus"
          class="px-3 py-1.5 border border-slate-700 rounded-lg bg-slate-800 text-white font-medium text-xs outline-none focus:ring-1 focus:ring-red-500"
        >
          <option value="rejected">Ditolak</option>
          <option value="reviewed">Ditinjau (Reviewed)</option>
          <option value="interview">Wawancara</option>
          <option value="offering">Offering</option>
          <option value="accepted">Diterima (Hired)</option>
          <option value="pending">Kembalikan ke Pending</option>
        </select>
        <button 
          type="button"
          @click="emit('bulk-status', bulkTargetStatus)"
          class="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
        >
          Terapkan
        </button>

        <!-- Tombol Bulk Delete: HANYA untuk Super Admin -->
        <button 
          v-if="authStore.isSuperAdmin"
          type="button"
          @click="emit('bulk-delete')"
          class="px-3 py-1.5 bg-rose-600/30 hover:bg-rose-600 text-rose-200 hover:text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer border border-rose-500/40 flex items-center gap-1.5 ml-1"
          title="Hapus seluruh pelamar terpilih dari database (Khusus Super Admin)"
        >
          <Trash2 class="w-3.5 h-3.5" />
          <span>Hapus Terpilih ({{ selectedIds.length }})</span>
        </button>
      </div>
    </div>

    <!-- ─── MAIN TABLE CONTAINER ─── -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs overflow-hidden">
      <div class="overflow-x-auto min-h-[300px]">
        <table class="w-full text-left border-collapse text-xs">
          <thead class="bg-slate-50/75 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 select-none">
            <tr>
              <!-- Checkbox Select All -->
              <th class="w-10 px-4 py-3.5 text-center">
                <input 
                  type="checkbox"
                  :checked="allSelected"
                  @change="toggleSelectAll"
                  class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
              </th>
              <th class="px-4 py-3.5 font-semibold min-w-[200px]">Nama Pelamar &amp; Kontak</th>
              <th class="px-4 py-3.5 font-semibold min-w-[180px]">Posisi yang Dilamar</th>
              <th class="px-4 py-3.5 font-semibold text-center">Sumber</th>
              <th class="px-4 py-3.5 font-semibold">Tanggal Melamar</th>
              <th class="px-4 py-3.5 font-semibold text-center">Status</th>
              <th class="px-5 py-3.5 font-semibold text-right min-w-[120px]">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr 
              v-for="app in applications" 
              :key="app.id"
              class="transition-colors border-b border-slate-100 dark:border-slate-800/60 last:border-0"
              :class="[
                selectedIds.includes(app.id) 
                  ? 'bg-red-50/50 hover:bg-red-50/70 border-l-4 border-l-red-600' 
                  : isUnread(app) 
                    ? 'bg-slate-100 hover:bg-slate-200/80 border-l-4 border-l-slate-400 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 dark:border-l-slate-500' 
                    : 'bg-white hover:bg-slate-50/70 border-l-4 border-l-transparent dark:bg-slate-900 dark:hover:bg-slate-800/50'
              ]"
            >
              <!-- Checkbox Row -->
              <td class="px-4 py-3.5 text-center">
                <input 
                  type="checkbox"
                  :checked="selectedIds.includes(app.id)"
                  @change="toggleSelectRow(app.id)"
                  class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
              </td>

              <!-- Applicant Name, Email Icon, & WhatsApp -->
              <td class="px-4 py-3.5">
                <div class="flex items-start gap-2.5">
                  <!-- Email Status Icon (Like Gmail inbox unread/read indicator) -->
                  <div 
                    class="mt-0.5 p-1 rounded-md shrink-0 transition-colors"
                    :class="isUnread(app) 
                      ? 'bg-slate-200/90 text-slate-700 dark:bg-slate-700 dark:text-slate-200' 
                      : 'text-slate-300 dark:text-slate-600'"
                    :title="isUnread(app) ? 'Lamaran Masuk: Belum Diberi Aksi' : 'Sudah Diberi Aksi'"
                  >
                    <Mail v-if="isUnread(app)" class="w-3.5 h-3.5" />
                    <MailOpen v-else class="w-3.5 h-3.5" />
                  </div>

                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span 
                        class="cursor-pointer text-xs transition-colors hover:text-red-600 truncate"
                        :class="isUnread(app) ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'"
                        @click="emit('view-candidate', app.id)"
                      >
                        {{ (app as any).career_profile?.personal_data?.full_name || app.full_name }}
                      </span>
                      
                      <!-- Badge Belum Dibaca -->
                      <span 
                        v-if="isUnread(app)" 
                        class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 shadow-2xs"
                        title="Lamaran ini baru masuk dan belum diberi tindakan oleh tim HR"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                        <span>Belum Dibaca</span>
                      </span>
                    </div>

                    <div v-if="app.bio" class="mt-1">
                      <span 
                        class="inline-flex items-center gap-1 text-[10px] text-amber-800 bg-amber-50 border border-amber-200/80 px-1.5 py-0.5 rounded font-medium max-w-[200px] truncate cursor-pointer hover:bg-amber-100 transition-colors dark:bg-amber-950/40 dark:hover:bg-amber-950/60 dark:border-amber-900/60 dark:text-amber-300" 
                        :title="'Pesan pengantar: ' + app.bio"
                        @click="emit('view-candidate', app.id)"
                      >
                        <MessageSquare class="w-2.5 h-2.5 text-amber-600 shrink-0" />
                        <span class="truncate">{{ app.bio }}</span>
                      </span>
                    </div>

                    <div class="flex items-center space-x-2 mt-1">
                      <!-- WhatsApp Link Button -->
                      <a 
                        :href="formatWaUrl((app as any).career_profile?.personal_data?.phone || app.phone)" 
                        target="_blank"
                        class="inline-flex items-center space-x-1 text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors"
                        title="Kirim pesan WhatsApp"
                      >
                        <Phone class="w-2.5 h-2.5" />
                        <span>{{ (app as any).career_profile?.personal_data?.phone || app.phone || '-' }}</span>
                      </a>
                    </div>
                    <div class="text-[11px] text-slate-400 mt-0.5 font-sans">
                      {{ app.email }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- Position Applied -->
              <td class="px-4 py-3.5">
                <span 
                  class="block text-xs"
                  :class="isUnread(app) ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-800 dark:text-slate-200'"
                >
                  {{ app.job_title }}
                </span>
                <span v-if="(app as any).job_posting?.location" class="text-slate-400 text-[11px]">
                  {{ (app as any).job_posting?.location }}
                </span>
              </td>

              <!-- Source Badge -->
              <td class="px-4 py-3.5 text-center">
                <span 
                  v-if="app.source === 'member'" 
                  class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                >
                  Member {{ (app as any).career_profile?.completion_pct ? `${(app as any).career_profile.completion_pct}%` : '100%' }}
                </span>
                <span 
                  v-else 
                  class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  Tamu (WP)
                </span>
              </td>

              <!-- Date -->
              <td class="px-4 py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-[11px]">
                {{ new Date(app.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
              </td>

              <!-- Status Badge -->
              <td class="px-4 py-3.5 text-center">
                <span 
                  class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                  :class="getStatusBadge(app.status).class"
                >
                  <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="getStatusBadge(app.status).dot"></span>
                  <span>{{ getStatusBadge(app.status).label }}</span>
                </span>
              </td>

              <!-- Action Buttons -->
              <td class="px-5 py-3.5 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <!-- Quick Status Dropdown (Beri Aksi Cepat) -->
                  <select 
                    :value="app.status"
                    @change="emit('update-status', app.id, ($event.target as HTMLSelectElement).value)"
                    class="px-2 py-1 text-[11px] border rounded-lg bg-white dark:bg-slate-800 font-medium outline-none transition-colors cursor-pointer shadow-2xs text-slate-800 dark:text-slate-100"
                    :class="isUnread(app) 
                      ? 'border-amber-400 text-amber-900 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/40 font-semibold focus:ring-1 focus:ring-amber-500' 
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 focus:ring-1 focus:ring-red-500'"
                    title="Beri aksi langsung: ubah status pelamar"
                  >
                    <option value="pending" disabled>⏳ Pending (Belum Aksi)</option>
                    <option value="reviewed">✓ Ditinjau (Reviewed)</option>
                    <option value="interview">📅 Wawancara</option>
                    <option value="offering">💼 Offering</option>
                    <option value="accepted">🎉 Diterima (Hired)</option>
                    <option value="rejected">✕ Ditolak</option>
                    <option v-if="!isUnread(app)" value="pending">↺ Kembalikan ke Pending</option>
                  </select>

                  <button 
                    type="button"
                    @click="emit('view-candidate', app.id)"
                    class="px-2.5 py-1 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold rounded-lg transition-colors inline-flex items-center space-x-1 cursor-pointer text-xs border border-slate-200/80 dark:border-slate-700"
                    title="Lihat Detail Profil Kandidat & Berkas"
                  >
                    <Eye class="w-3 h-3 text-slate-400" />
                    <span>Detail</span>
                  </button>

                  <!-- Tombol Hapus: HANYA Berlaku di Role Super Admin -->
                  <button 
                    v-if="authStore.isSuperAdmin"
                    type="button"
                    @click.stop="emit('delete-applicant', app)"
                    class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors inline-flex items-center cursor-pointer border border-slate-200/80 hover:border-rose-200 dark:hover:bg-red-950/60 dark:border-slate-700/80"
                    title="Hapus Lamaran Ini (Khusus Super Admin)"
                  >
                    <Trash2 class="w-3 h-3" />
                  </button>
                </div>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-if="applications.length === 0">
              <td colspan="7" class="text-center py-14 text-slate-400">
                <div class="space-y-1.5">
                  <p class="font-semibold text-slate-700 text-sm dark:text-slate-300">Tidak ada pelamar ditemukan</p>
                  <p class="text-xs text-slate-400">Coba sesuaikan filter pencarian atau posisi lowongan.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>
