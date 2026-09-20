<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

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
  <div class="bg-white border border-gray-200 rounded-xl shadow-xs p-5">
    <div class="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
      <div>
        <h3 class="font-bold text-sm text-gray-900">Katalog Produk Unggulan Kencana</h3>
        <p class="text-xs text-gray-500">Daftar produk SNI yang tampil di katalog website publik.</p>
      </div>
      <router-link to="/products" class="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1">
        <span>Kelola Semua Produk</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </router-link>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-gray-50 text-gray-600 uppercase text-[10.5px]">
          <tr>
            <th class="px-3 py-2">Nama Produk</th>
            <th class="px-3 py-2">Kategori</th>
            <th class="px-3 py-2">Standar</th>
            <th class="px-3 py-2">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="prod in sampleProducts" :key="prod.id" class="hover:bg-gray-50">
            <td class="px-3 py-2.5 font-semibold text-gray-900">{{ prod.name }}</td>
            <td class="px-3 py-2.5 text-gray-600">{{ prod.category }}</td>
            <td class="px-3 py-2.5 text-emerald-700 font-mono">{{ prod.standard }}</td>
            <td class="px-3 py-2.5">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {{ prod.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
