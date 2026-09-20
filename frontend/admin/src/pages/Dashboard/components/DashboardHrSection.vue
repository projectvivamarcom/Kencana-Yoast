<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

defineProps<{
  sampleVacancies: Array<{
    id: number
    title: string
    dept: string
    location: string
    status: string
    applicants: number
  }>
}>()
</script>

<template>
  <div class="bg-white border border-gray-200 rounded-xl shadow-xs p-5">
    <div class="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
      <div>
        <h3 class="font-bold text-sm text-gray-900">Lowongan Karir &amp; Rekrutmen</h3>
        <p class="text-xs text-gray-500">Pantau lowongan kerja aktif dan permohonan pelamar.</p>
      </div>
      <router-link to="/careers" class="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1">
        <span>Kelola Semua Lowongan</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </router-link>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-gray-50 text-gray-600 uppercase text-[10.5px]">
          <tr>
            <th class="px-3 py-2">Posisi Lowongan</th>
            <th class="px-3 py-2">Departemen</th>
            <th class="px-3 py-2">Penempatan</th>
            <th class="px-3 py-2">Pelamar</th>
            <th class="px-3 py-2">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="vac in sampleVacancies" :key="vac.id" class="hover:bg-gray-50">
            <td class="px-3 py-2.5 font-semibold text-gray-900">{{ vac.title }}</td>
            <td class="px-3 py-2.5 text-gray-600">{{ vac.dept }}</td>
            <td class="px-3 py-2.5 text-gray-600">{{ vac.location }}</td>
            <td class="px-3 py-2.5 font-bold text-blue-600">{{ vac.applicants }} Pelamar</td>
            <td class="px-3 py-2.5">
              <span 
                class="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="vac.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-600 border-gray-300'"
              >
                {{ vac.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
