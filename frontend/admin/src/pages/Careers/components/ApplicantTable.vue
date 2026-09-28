<script setup lang="ts">
import { ref, computed } from 'vue'
import { Phone, Eye, MailCheck, Mail, Send } from 'lucide-vue-next'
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

function getStatusBadge(status: string) {
  switch (status) {
    case 'accepted':
      return { label: 'Diterima (Hired)', class: 'bg-emerald-50 text-emerald-700 border-emerald-200/90', dot: 'bg-emerald-500' }
    case 'interview':
      return { label: 'Wawancara', class: 'bg-violet-50 text-violet-700 border-violet-200/90', dot: 'bg-violet-500' }
    case 'offering':
      return { label: 'Offering', class: 'bg-indigo-50 text-indigo-700 border-indigo-200/90', dot: 'bg-indigo-500' }
    case 'reviewed':
      return { label: 'Ditinjau', class: 'bg-blue-50 text-blue-700 border-blue-200/90', dot: 'bg-blue-500' }
    case 'rejected':
      return { label: 'Ditolak', class: 'bg-rose-50 text-rose-700 border-rose-200/90', dot: 'bg-rose-400' }
    default:
      return { label: 'Pending', class: 'bg-amber-50 text-amber-700 border-amber-200/90', dot: 'bg-amber-500' }
  }
}
</script>

<template>
  <div class="space-y-3">
    
    <!-- ─── BULK ACTION TOOLBAR (WHEN CHECKED) ─── -->
    <div 
      v-if="selectedIds.length > 0" 
      class="bg-slate-900 text-white rounded-2xl p-3.5 px-5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-md animate-in fade-in duration-150"
    >
      <div class="flex items-center space-x-2 font-semibold">
        <span class="w-5 h-5 rounded-full bg-red-600 text-white text-[11px] font-mono flex items-center justify-center font-bold">
          {{ selectedIds.length }}
        </span>
        <span>Pelamar Dipilih</span>
      </div>

      <div class="flex items-center space-x-2.5">
        <span class="text-slate-300 text-xs">Ubah Status Menjadi:</span>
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
      </div>
    </div>

    <!-- ─── MAIN TABLE CONTAINER ─── -->
    <div class="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
      <div class="overflow-x-auto min-h-[300px]">
        <table class="w-full text-left border-collapse text-xs">
          <thead class="bg-slate-50/75 border-b border-slate-200 text-slate-600 select-none">
            <tr>
              <!-- Checkbox Select All -->
              <th class="w-10 px-4 py-3.5 text-center">
                <input 
                  type="checkbox"
                  :checked="allSelected"
                  @change="toggleSelectAll"
                  class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer"
                />
              </th>
              <th class="px-4 py-3.5 font-semibold min-w-[200px]">Nama Pelamar &amp; Kontak</th>
              <th class="px-4 py-3.5 font-semibold min-w-[180px]">Posisi yang Dilamar</th>
              <th class="px-4 py-3.5 font-semibold text-center">Sumber</th>
              <th class="px-4 py-3.5 font-semibold">Tanggal Melamar</th>
              <th class="px-4 py-3.5 font-semibold text-center">Status &amp; Email</th>
              <th class="px-5 py-3.5 font-semibold text-right min-w-[120px]">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr 
              v-for="app in applications" 
              :key="app.id"
              class="hover:bg-slate-50/60 transition-colors"
              :class="{ 'bg-red-50/30': selectedIds.includes(app.id) }"
            >
              <!-- Checkbox Row -->
              <td class="px-4 py-3.5 text-center">
                <input 
                  type="checkbox"
                  :checked="selectedIds.includes(app.id)"
                  @change="toggleSelectRow(app.id)"
                  class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer"
                />
              </td>

              <!-- Applicant Name & Contacts -->
              <td class="px-4 py-3.5">
                <div 
                  class="font-semibold text-slate-900 hover:text-red-600 cursor-pointer text-xs transition-colors"
                  @click="emit('view-candidate', app.id)"
                >
                  {{ (app as any).career_profile?.personal_data?.full_name || app.full_name }}
                </div>
                <div class="flex items-center space-x-2 mt-1">
                  <!-- WhatsApp Link Button -->
                  <a 
                    :href="formatWaUrl((app as any).career_profile?.personal_data?.phone || app.phone)" 
                    target="_blank"
                    class="inline-flex items-center space-x-1 text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors"
                    title="Kirim pesan WhatsApp"
                  >
                    <Phone class="w-2.5 h-2.5" />
                    <span>{{ (app as any).career_profile?.personal_data?.phone || app.phone }}</span>
                  </a>
                </div>
                <div class="text-[11px] text-slate-400 mt-0.5 truncate max-w-[220px]">
                  {{ app.email }}
                </div>
              </td>

              <!-- Applied Position -->
              <td class="px-4 py-3.5">
                <span class="font-medium text-slate-800 block">{{ app.job_title }}</span>
                <span v-if="app.job_posting?.location" class="text-[11px] text-slate-400 block mt-0.5">
                  {{ app.job_posting.location }}
                </span>
              </td>

              <!-- Source / Member Type -->
              <td class="px-4 py-3.5 text-center">
                <span 
                  class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                  :class="app.source === 'member' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'"
                >
                  {{ app.source === 'member' ? 'Member 100%' : 'Tamu (WP)' }}
                </span>
              </td>

              <!-- Date -->
              <td class="px-4 py-3.5 text-slate-500 whitespace-nowrap text-[11px]">
                {{ new Date(app.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
              </td>

              <!-- Status & Email Indicator -->
              <td class="px-4 py-3.5 text-center">
                <div class="flex flex-col items-center gap-1.5">
                  <span 
                    class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                    :class="getStatusBadge(app.status).class"
                  >
                    <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="getStatusBadge(app.status).dot"></span>
                    <span>{{ getStatusBadge(app.status).label }}</span>
                  </span>

                  <!-- Email Sent Indicator Badge -->
                  <span 
                    v-if="(app.email_logs_count || 0) > 0"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/90 shadow-2xs"
                    :title="'Email telah terkirim ' + app.email_logs_count + ' kali ke kandidat ini'"
                  >
                    <MailCheck class="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>Email Terkirim ({{ app.email_logs_count }})</span>
                  </span>
                  <span 
                    v-else
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-normal text-slate-400 bg-slate-50 border border-slate-200/60"
                  >
                    <Mail class="w-2.5 h-2.5 text-slate-300 shrink-0" />
                    <span>Belum Diemail</span>
                  </span>
                </div>
              </td>

              <!-- Action Buttons -->
              <td class="px-5 py-3.5 text-right whitespace-nowrap">
                <div class="inline-flex items-center space-x-1.5 justify-end">
                  <button 
                    type="button"
                    @click="emit('open-email', app)"
                    class="px-2 py-1 text-red-600 hover:text-red-700 hover:bg-red-50 font-semibold rounded-lg transition-colors inline-flex items-center space-x-1 cursor-pointer text-xs border border-red-200/70"
                    title="Kirim / Tulis Email ke Kandidat Ini"
                  >
                    <Send class="w-3 h-3 text-red-500" />
                    <span class="hidden sm:inline">Email</span>
                  </button>

                  <button 
                    type="button"
                    @click="emit('view-candidate', app.id)"
                    class="px-2.5 py-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-semibold rounded-lg transition-colors inline-flex items-center space-x-1 cursor-pointer text-xs border border-slate-200/80"
                    title="Lihat Detail Profil Kandidat"
                  >
                    <Eye class="w-3 h-3 text-slate-400" />
                    <span>Detail</span>
                  </button>
                </div>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-if="applications.length === 0">
              <td colspan="7" class="text-center py-14 text-slate-400">
                <div class="space-y-1.5">
                  <p class="font-semibold text-slate-700 text-sm">Tidak ada pelamar ditemukan</p>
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
