<script setup lang="ts">
import { Briefcase, Edit, Trash2, Eye, Users, AlertCircle, Clock, Calendar, CheckCircle } from 'lucide-vue-next'
import type { JobPosting } from '../types/career.types'

defineProps<{
  jobs: JobPosting[]
}>()

const emit = defineEmits<{
  (e: 'edit', job: JobPosting): void
  (e: 'delete', job: JobPosting): void
  (e: 'close-job', job: JobPosting): void
  (e: 'extend-deadline', job: JobPosting): void
}>()

function getStatusBadge(job: JobPosting) {
  if (job.status === 'closed') {
    return { label: 'Ditutup', class: 'bg-red-50 text-red-700 border-red-300' }
  }
  if (job.is_expired) {
    return { label: 'Kedaluwarsa', class: 'bg-amber-50 text-amber-700 border-amber-300' }
  }
  if (job.status === 'draft') {
    return { label: 'Draft', class: 'bg-gray-100 text-gray-600 border-gray-300' }
  }
  return { label: 'Aktif (Open)', class: 'bg-emerald-50 text-emerald-700 border-emerald-300' }
}
</script>

<template>
  <div class="bg-white border border-wp-border rounded-xl shadow-xs overflow-hidden">
    <div class="overflow-x-auto min-h-[250px]">
      <table class="w-full text-left border-collapse text-xs">
        <thead class="bg-gray-50 border-b border-wp-border text-gray-700 select-none">
          <tr>
            <th class="px-4 py-3 font-semibold min-w-[220px]">Posisi Lowongan</th>
            <th class="px-4 py-3 font-semibold">Departemen &amp; Lokasi</th>
            <th class="px-4 py-3 font-semibold text-center">Batas Waktu (Deadline)</th>
            <th class="px-4 py-3 font-semibold text-center">Tayangan (Views)</th>
            <th class="px-4 py-3 font-semibold text-center">Pelamar</th>
            <th class="px-4 py-3 font-semibold text-center">Konversi (%)</th>
            <th class="px-4 py-3 font-semibold text-center">Status</th>
            <th class="px-4 py-3 font-semibold text-right min-w-[150px]">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="job in jobs" :key="job.id" class="hover:bg-blue-50/30 transition-colors">
            <!-- Position Title -->
            <td class="px-4 py-3.5 font-bold text-gray-900">
              <div class="flex items-center space-x-2">
                <Briefcase class="w-4 h-4 text-red-600 shrink-0" />
                <span class="hover:text-red-600 transition-colors cursor-pointer" @click="emit('edit', job)">
                  {{ job.title }}
                </span>
              </div>
              <div class="text-[11px] font-normal text-gray-400 mt-0.5">
                Slug: /karir/{{ job.slug || job.id }}
              </div>
            </td>

            <!-- Department & Location -->
            <td class="px-4 py-3.5 text-gray-700">
              <span class="font-semibold block text-gray-800">{{ job.department || 'General' }}</span>
              <span class="text-gray-500 text-[11px]">{{ job.location || 'Semua Cabang' }}</span>
            </td>

            <!-- Deadline -->
            <td class="px-4 py-3.5 text-center text-gray-600 whitespace-nowrap">
              <div v-if="job.deadline" class="space-y-0.5">
                <span class="font-medium text-[11px]">
                  {{ new Date(job.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
                </span>
                <span 
                  v-if="job.is_expired" 
                  class="block text-[10px] text-red-600 font-bold"
                >
                  Sudah Berakhir
                </span>
              </div>
              <span v-else class="text-gray-400 text-[11px]">Tidak ada batas</span>
            </td>

            <!-- Views -->
            <td class="px-4 py-3.5 text-center font-mono font-bold text-gray-700">
              <span class="inline-flex items-center space-x-1">
                <Eye class="w-3 h-3 text-gray-400" />
                <span>{{ job.views_count || 0 }}</span>
              </span>
            </td>

            <!-- Applicants -->
            <td class="px-4 py-3.5 text-center font-mono font-bold text-blue-600">
              <span class="inline-flex items-center space-x-1">
                <Users class="w-3 h-3 text-blue-400" />
                <span>{{ job.applicants_count || 0 }}</span>
              </span>
            </td>

            <!-- Conversion Rate -->
            <td class="px-4 py-3.5 text-center font-mono text-[11px] font-bold text-emerald-700">
              {{ job.conversion_rate || 0 }}%
            </td>

            <!-- Status Badge -->
            <td class="px-4 py-3.5 text-center">
              <span 
                class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border"
                :class="getStatusBadge(job).class"
              >
                {{ getStatusBadge(job).label }}
              </span>
            </td>

            <!-- Action Buttons -->
            <td class="px-4 py-3.5 text-right">
              <div class="flex items-center justify-end space-x-1.5">
                <!-- Edit Job -->
                <button 
                  @click="emit('edit', job)"
                  class="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                  title="Edit Lowongan"
                >
                  <Edit class="w-3.5 h-3.5" />
                </button>

                <!-- Extend Deadline -->
                <button 
                  @click="emit('extend-deadline', job)"
                  class="p-1.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors cursor-pointer"
                  title="Perpanjang Batas Waktu"
                >
                  <Calendar class="w-3.5 h-3.5" />
                </button>

                <!-- Close Job & Auto-Reject Rest -->
                <button 
                  v-if="job.status === 'open'"
                  @click="emit('close-job', job)"
                  class="p-1.5 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-md transition-colors cursor-pointer"
                  title="Tutup Lowongan & Selesaikan Pelamar Lain"
                >
                  <Clock class="w-3.5 h-3.5" />
                </button>

                <!-- Delete Job -->
                <button 
                  @click="emit('delete', job)" 
                  class="p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                  title="Hapus Lowongan"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>

          <!-- Empty State -->
          <tr v-if="jobs.length === 0">
            <td colspan="8" class="px-4 py-12 text-center text-gray-400">
              <div class="space-y-1">
                <p class="font-bold text-sm">Tidak ada data lowongan ditemukan</p>
                <p class="text-xs">Klik tombol "Post New Job" untuk menerbitkan lowongan pekerjaan baru.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

