<script setup lang="ts">
import { Edit, Trash2, Clock, Calendar, Share2 } from 'lucide-vue-next'
import type { JobPosting } from '../types/career.types'

defineProps<{
  jobs: JobPosting[]
}>()

const emit = defineEmits<{
  (e: 'edit', job: JobPosting): void
  (e: 'delete', job: JobPosting): void
  (e: 'close-job', job: JobPosting): void
  (e: 'extend-deadline', job: JobPosting): void
  (e: 'view-applicants', job: JobPosting): void
  (e: 'request-socmed', job: JobPosting): void
}>()

function getStatusBadge(job: JobPosting) {
  if (job.status === 'closed') {
    return { label: 'Ditutup', class: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700', dot: 'bg-slate-400' }
  }
  if (job.is_expired) {
    return { label: 'Kedaluwarsa', class: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60', dot: 'bg-amber-500' }
  }
  if (job.status === 'draft') {
    return { label: 'Draft', class: 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700', dot: 'bg-slate-400' }
  }
  return { label: 'Aktif (Open)', class: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/90 dark:border-emerald-800/60', dot: 'bg-emerald-500' }
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs overflow-hidden">
    <div class="overflow-x-auto min-h-[260px]">
      <table class="w-full text-left border-collapse text-xs">
        <thead class="bg-slate-50/75 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 select-none">
          <tr>
            <th class="px-5 py-3.5 font-semibold min-w-[240px]">Posisi Lowongan</th>
            <th class="px-4 py-3.5 font-semibold min-w-[180px]">Departemen &amp; Lokasi</th>
            <th class="px-4 py-3.5 font-semibold text-center whitespace-nowrap">Tanggal Upload</th>
            <th class="px-4 py-3.5 font-semibold text-center">Batas Waktu</th>
            <th class="px-4 py-3.5 font-semibold text-center">Tayangan</th>
            <th class="px-4 py-3.5 font-semibold text-center">Pelamar</th>
            <th class="px-4 py-3.5 font-semibold text-center">Konversi</th>
            <th class="px-4 py-3.5 font-semibold text-center">Status</th>
            <th class="px-5 py-3.5 font-semibold text-right min-w-[130px]">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
          <tr 
            v-for="job in jobs" 
            :key="job.id" 
            class="hover:bg-slate-50/60 dark:hover:bg-slate-800/50 transition-colors group"
          >
            <!-- Position Title -->
            <td class="px-5 py-3.5">
              <div 
                class="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors cursor-pointer text-xs"
                @click="emit('edit', job)"
              >
                {{ job.title }}
              </div>
              <div class="text-[11px] text-slate-400 mt-0.5 font-mono">
                /karir/{{ job.slug || job.id }}
              </div>
            </td>

            <!-- Department & Location -->
            <td class="px-4 py-3.5">
              <span class="font-medium text-slate-800 dark:text-slate-200 block">{{ job.department || 'Umum / Lainnya' }}</span>
              <span class="text-slate-400 text-[11px]">{{ job.location || 'Semua Cabang' }}</span>
            </td>

            <!-- Tanggal Upload (Created At) -->
            <td class="px-4 py-3.5 text-center whitespace-nowrap text-slate-600 dark:text-slate-400 text-[11px] font-medium">
              {{ job.created_at ? new Date(job.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-' }}
            </td>

            <!-- Deadline -->
            <td class="px-4 py-3.5 text-center whitespace-nowrap">
              <div v-if="job.deadline">
                <span class="font-medium text-slate-700 dark:text-slate-300 text-[11px]">
                  {{ new Date(job.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
                </span>
                <span 
                  v-if="job.is_expired" 
                  class="block text-[10px] text-rose-600 font-semibold"
                >
                  Sudah Berakhir
                </span>
              </div>
              <span v-else class="text-slate-400 text-[11px]">Tanpa Batas</span>
            </td>

            <!-- Views -->
            <td class="px-4 py-3.5 text-center font-mono text-slate-600 dark:text-slate-400">
              {{ (job.views_count || 0).toLocaleString('id-ID') }}
            </td>

            <!-- Applicants -->
            <td class="px-4 py-3.5 text-center font-mono font-semibold text-slate-900 dark:text-white">
              <span 
                @click.stop="emit('view-applicants', job)"
                class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-400 text-slate-800 dark:text-slate-200 text-[11px] cursor-pointer transition-colors"
                title="Lihat pelamar untuk posisi ini"
              >
                {{ (job.applicants_count || 0).toLocaleString('id-ID') }}
              </span>
            </td>

            <!-- Conversion Rate -->
            <td class="px-4 py-3.5 text-center font-mono text-[11px] text-slate-600 dark:text-slate-400">
              {{ job.conversion_rate || 0 }}%
            </td>

            <!-- Status Badge -->
            <td class="px-4 py-3.5 text-center">
              <span 
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                :class="getStatusBadge(job).class"
              >
                <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="getStatusBadge(job).dot"></span>
                <span>{{ getStatusBadge(job).label }}</span>
              </span>
            </td>

            <!-- Action Buttons -->
            <td class="px-5 py-3.5 text-right">
              <div class="inline-flex items-center space-x-1">
                <!-- Request Desain & Sosmed -->
                <button 
                  @click="emit('request-socmed', job)"
                  class="p-1.5 text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                  title="Request Materi Sosmed (Kirim ke Tim Medsos)"
                >
                  <Share2 class="w-3.5 h-3.5" />
                </button>

                <!-- Edit Job -->
                <button 
                  @click="emit('edit', job)"
                  class="p-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  title="Edit Lowongan"
                >
                  <Edit class="w-3.5 h-3.5" />
                </button>

                <!-- Extend Deadline -->
                <button 
                  @click="emit('extend-deadline', job)"
                  class="p-1.5 text-slate-400 dark:text-slate-500 hover:text-amber-700 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors cursor-pointer"
                  title="Perpanjang Batas Waktu"
                >
                  <Calendar class="w-3.5 h-3.5" />
                </button>

                <!-- Close Job & Auto-Reject Rest -->
                <button 
                  v-if="job.status === 'open'"
                  @click="emit('close-job', job)"
                  class="p-1.5 text-slate-400 dark:text-slate-500 hover:text-orange-700 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/40 rounded-lg transition-colors cursor-pointer"
                  title="Tutup Lowongan & Selesaikan Pelamar Lain"
                >
                  <Clock class="w-3.5 h-3.5" />
                </button>

                <!-- Delete Job -->
                <button 
                  @click="emit('delete', job)" 
                  class="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                  title="Hapus Lowongan"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>

          <!-- Empty State -->
          <tr v-if="jobs.length === 0">
            <td colspan="9" class="px-5 py-14 text-center text-slate-400">
              <div class="space-y-1.5">
                <p class="font-semibold text-slate-700 text-sm dark:text-slate-300">Tidak ada lowongan yang sesuai</p>
                <p class="text-xs text-slate-400">Silakan ubah filter pencarian atau buat lowongan pekerjaan baru.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
