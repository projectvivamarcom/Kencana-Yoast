<script setup lang="ts">
import { Briefcase, Edit, Trash2 } from 'lucide-vue-next'
import type { JobOpening } from '../types/career.types'

defineProps<{
  jobs: JobOpening[]
}>()

const emit = defineEmits<{
  (e: 'delete', job: JobOpening): void
}>()
</script>

<template>
  <div class="bg-white border border-wp-border rounded shadow-xs overflow-hidden">
    <div class="overflow-x-auto min-h-[250px]">
      <table class="w-full text-left border-collapse text-xs">
        <thead class="bg-gray-50 border-b border-wp-border text-gray-700 select-none">
          <tr>
            <th class="px-4 py-2.5 font-semibold min-w-[220px]">Position Title</th>
            <th class="px-4 py-2.5 font-semibold">Department</th>
            <th class="px-4 py-2.5 font-semibold">Location</th>
            <th class="px-4 py-2.5 font-semibold">Type</th>
            <th class="px-4 py-2.5 font-semibold text-center">Applicants</th>
            <th class="px-4 py-2.5 font-semibold text-center">Status</th>
            <th class="px-4 py-2.5 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="job in jobs" :key="job.id" class="hover:bg-blue-50/30 transition-colors">
            <td class="px-4 py-3 font-semibold text-[#2271b1]">
              <div class="flex items-center space-x-2">
                <Briefcase class="w-4 h-4 text-gray-400 shrink-0" />
                <span>{{ job.title }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-gray-700 font-medium">
              {{ job.department }}
            </td>
            <td class="px-4 py-3 text-gray-600">
              {{ job.location }}
            </td>
            <td class="px-4 py-3 text-gray-600">
              <span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[11px] font-medium border border-gray-200">
                {{ job.type }}
              </span>
            </td>
            <td class="px-4 py-3 text-center font-mono font-bold text-blue-600">
              {{ job.applicantsCount }}
            </td>
            <td class="px-4 py-3 text-center">
              <span 
                class="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="job.status === 'Open' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-gray-100 text-gray-600 border-gray-300'"
              >
                {{ job.status }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <div class="flex items-center justify-end space-x-2">
                <button class="text-blue-600 hover:text-blue-800 p-1" title="Edit Lowongan">
                  <Edit class="w-3.5 h-3.5" />
                </button>
                <button @click="emit('delete', job)" class="text-rose-600 hover:text-rose-800 p-1" title="Delete Lowongan">
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="jobs.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-gray-400">
              Tidak ada lowongan yang cocok dengan pencarian atau filter.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
