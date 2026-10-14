<script setup lang="ts">
import { ArrowRight, Briefcase } from 'lucide-vue-next'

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
  <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-4 gap-2">
      <div class="flex items-center space-x-3">
        <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
          <Briefcase class="w-5 h-5" />
        </div>
        <div>
          <h3 class="font-bold text-sm text-slate-900">Lowongan Karir &amp; Rekrutmen</h3>
          <p class="text-xs text-slate-500">Pantau lowongan kerja aktif dan permohonan pelamar.</p>
        </div>
      </div>
      <router-link to="/careers" class="text-xs text-[#E30613] hover:text-[#C90510] font-semibold flex items-center gap-1.5 transition-colors">
        <span>Kelola Semua Lowongan</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </router-link>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-slate-50/70 text-slate-500 uppercase text-[10.5px] font-semibold tracking-wider">
          <tr>
            <th class="px-3.5 py-2.5 rounded-l-lg">Posisi Lowongan</th>
            <th class="px-3.5 py-2.5">Departemen</th>
            <th class="px-3.5 py-2.5">Penempatan</th>
            <th class="px-3.5 py-2.5">Pelamar</th>
            <th class="px-3.5 py-2.5 rounded-r-lg">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="vac in sampleVacancies" :key="vac.id" class="hover:bg-slate-50/80 transition-colors">
            <td class="px-3.5 py-3 font-semibold text-slate-900">{{ vac.title }}</td>
            <td class="px-3.5 py-3 text-slate-600">{{ vac.dept }}</td>
            <td class="px-3.5 py-3 text-slate-600">{{ vac.location }}</td>
            <td class="px-3.5 py-3 font-bold text-blue-600">{{ vac.applicants }} Pelamar</td>
            <td class="px-3.5 py-3">
              <span 
                class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="vac.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'"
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
