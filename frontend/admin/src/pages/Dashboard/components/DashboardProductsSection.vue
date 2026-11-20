<script setup lang="ts">
import { ArrowRight, Package } from 'lucide-vue-next'

defineProps<{
  sampleProducts: Array<{
    id: number
    name: string
    category: string
    standard: string
    status: string
  }>
}>()
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-4 sm:p-6 transition-colors">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4 gap-2">
      <div class="flex items-center space-x-3">
        <div class="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Package class="w-5 h-5" />
        </div>
        <div>
          <h3 class="font-bold text-sm text-slate-900 dark:text-white">Katalog Produk Unggulan Kencana</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">Daftar produk SNI yang tampil di katalog website publik.</p>
        </div>
      </div>
      <router-link to="/products" class="text-xs text-[#E30613] hover:text-[#C90510] dark:text-red-400 dark:hover:text-red-300 font-semibold flex items-center gap-1.5 transition-colors">
        <span>Kelola Semua Produk</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </router-link>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-xs text-left min-w-[480px]">
        <thead class="bg-slate-50/70 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10.5px] font-semibold tracking-wider">
          <tr>
            <th class="px-3.5 py-2.5 rounded-l-lg">Nama Produk</th>
            <th class="px-3.5 py-2.5">Kategori</th>
            <th class="px-3.5 py-2.5">Standar</th>
            <th class="px-3.5 py-2.5 rounded-r-lg">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800/80">
          <tr v-for="prod in sampleProducts" :key="prod.id" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
            <td class="px-3.5 py-3 font-semibold text-slate-900 dark:text-slate-100">{{ prod.name }}</td>
            <td class="px-3.5 py-3 text-slate-600 dark:text-slate-400">{{ prod.category }}</td>
            <td class="px-3.5 py-3 text-emerald-700 dark:text-emerald-400 font-mono font-medium">{{ prod.standard }}</td>
            <td class="px-3.5 py-3">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                {{ prod.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
