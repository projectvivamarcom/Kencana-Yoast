<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  FolderTree,
  Share2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Plus,
  Key,
  Layers,
  Sparkles
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'

const loading = ref(true)
const pillars = ref<any[]>([])
const accounts = ref<any[]>([])

async function loadData() {
  loading.value = true
  try {
    const [pRes, aRes] = await Promise.all([
      socmedApi.getPillars(),
      socmedApi.getAccounts()
    ])
    pillars.value = pRes
    accounts.value = aRes
  } catch (e) {
    console.error('Failed to load master data:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <FolderTree class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Master Data Sosial Media
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Konfigurasi Content Pillar (kuota bulanan) dan integrasi akun platform resmi PT Kencana Maju Bersama
            </p>
          </div>
        </div>
      </div>

      <button
        @click="loadData"
        class="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded-xl text-xs font-semibold"
      >
        <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
        <span>Segarkan Master</span>
      </button>
    </div>

    <!-- Section 1: Akun Platform Terhubung -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Share2 class="w-4 h-4 text-rose-600" />
            <span>Akun Platform Sosial Media Resmi Perusahaan</span>
          </h2>
          <p class="text-xs text-slate-400 mt-0.5">
            Akun resmi yang terhubung dengan API adapter untuk pelacakan metrik insight otomatis selama 7 hari
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          v-for="acc in accounts"
          :key="acc.id"
          class="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
        >
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
              {{ acc.platform }}
            </span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center space-x-1">
              <CheckCircle2 class="w-3 h-3" />
              <span>Terhubung (Aktif)</span>
            </span>
          </div>

          <div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">{{ acc.account_name }}</h3>
            <p class="text-xs text-rose-600 font-semibold">{{ acc.account_handle }}</p>
          </div>

          <div class="text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700 space-y-1">
            <p>ID Eksternal: <span class="font-mono text-slate-600 dark:text-slate-300">{{ acc.external_id || 'Otorisasi API' }}</span></p>
            <p>Status Adapter: <span class="text-emerald-600 font-semibold">Tersambung (7x24 Jam Scheduler)</span></p>
          </div>
        </div>
      </div>
    </div>

    <!-- Section 2: Master Content Pillars & Kuota -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
      <div>
        <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Layers class="w-4 h-4 text-blue-600" />
          <span>Kategori Content Pillar &amp; Target Kuota Bulanan</span>
        </h2>
        <p class="text-xs text-slate-400 mt-0.5">
          Standar komposisi pillar marketing Kencana berdasarkan file Excel resmi
        </p>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b">
            <tr>
              <th class="p-3">Nama Pillar</th>
              <th class="p-3">Kode</th>
              <th class="p-3">Deskripsi Strategis</th>
              <th class="p-3 text-center">Target Kuota / Bulan</th>
              <th class="p-3 text-center">Warna Label</th>
              <th class="p-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-for="pil in pillars" :key="pil.id" class="hover:bg-slate-50/60">
              <td class="p-3 font-bold" :style="{ color: pil.color }">{{ pil.name }}</td>
              <td class="p-3 font-mono text-[11px] uppercase">{{ pil.code }}</td>
              <td class="p-3 text-slate-500 max-w-sm">{{ pil.description }}</td>
              <td class="p-3 text-center font-bold text-sm text-slate-900 dark:text-white">
                {{ pil.target_quota }} konten
              </td>
              <td class="p-3 text-center">
                <span class="inline-block w-4 h-4 rounded-full border border-slate-200 shadow-2xs" :style="{ backgroundColor: pil.color }"></span>
              </td>
              <td class="p-3 text-center">
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                  Aktif
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
