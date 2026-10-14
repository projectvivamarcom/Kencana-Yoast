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
  <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-4 gap-2">
      <div class="flex items-center space-x-3">
        <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <Package class="w-5 h-5" />
        </div>
        <div>
          <h3 class="font-bold text-sm text-slate-900">Katalog Produk Unggulan Kencana</h3>
          <p class="text-xs text-slate-500">Daftar produk SNI yang tampil di katalog website publik.</p>
        </div>
      </div>
      <router-link to="/products" class="text-xs text-[#E30613] hover:text-[#C90510] font-semibold flex items-center gap-1.5 transition-colors">
        <span>Kelola Semua Produk</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </router-link>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-slate-50/70 text-slate-500 uppercase text-[10.5px] font-semibold tracking-wider">
          <tr>
            <th class="px-3.5 py-2.5 rounded-l-lg">Nama Produk</th>
            <th class="px-3.5 py-2.5">Kategori</th>
            <th class="px-3.5 py-2.5">Standar</th>
            <th class="px-3.5 py-2.5 rounded-r-lg">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="prod in sampleProducts" :key="prod.id" class="hover:bg-slate-50/80 transition-colors">
            <td class="px-3.5 py-3 font-semibold text-slate-900">{{ prod.name }}</td>
            <td class="px-3.5 py-3 text-slate-600">{{ prod.category }}</td>
            <td class="px-3.5 py-3 text-emerald-700 font-mono font-medium">{{ prod.standard }}</td>
            <td class="px-3.5 py-3">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {{ prod.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
