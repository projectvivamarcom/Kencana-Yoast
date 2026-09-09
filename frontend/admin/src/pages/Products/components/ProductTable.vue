<script setup lang="ts">
import { Package, Edit, Trash2 } from 'lucide-vue-next'
import type { Product } from '../types/product.types'

defineProps<{
  products: Product[]
}>()

const emit = defineEmits<{
  (e: 'delete', product: Product): void
}>()
</script>

<template>
  <div class="bg-white border border-wp-border rounded shadow-xs overflow-hidden">
    <div class="overflow-x-auto min-h-[250px]">
      <table class="w-full text-left border-collapse text-xs">
        <thead class="bg-gray-50 border-b border-wp-border text-gray-700 select-none">
          <tr>
            <th class="px-4 py-2.5 font-semibold">SKU</th>
            <th class="px-4 py-2.5 font-semibold min-w-[200px]">Product Name</th>
            <th class="px-4 py-2.5 font-semibold">Category</th>
            <th class="px-4 py-2.5 font-semibold">Specification</th>
            <th class="px-4 py-2.5 font-semibold">Unit</th>
            <th class="px-4 py-2.5 font-semibold text-center">Status</th>
            <th class="px-4 py-2.5 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="prod in products" :key="prod.id" class="hover:bg-blue-50/30 transition-colors">
            <td class="px-4 py-3 font-mono font-bold text-gray-600">
              {{ prod.sku }}
            </td>
            <td class="px-4 py-3 font-semibold text-[#2271b1]">
              <div class="flex items-center space-x-2">
                <Package class="w-4 h-4 text-gray-400 shrink-0" />
                <span>{{ prod.name }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-gray-700">
              <span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[11px] font-medium border border-gray-200">
                {{ prod.category }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-600">
              {{ prod.specification }}
            </td>
            <td class="px-4 py-3 text-gray-600 font-medium">
              {{ prod.unit }}
            </td>
            <td class="px-4 py-3 text-center">
              <span 
                class="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="prod.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-amber-50 text-amber-700 border-amber-300'"
              >
                {{ prod.status }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <div class="flex items-center justify-end space-x-2">
                <button class="text-blue-600 hover:text-blue-800 p-1" title="Edit Product">
                  <Edit class="w-3.5 h-3.5" />
                </button>
                <button @click="emit('delete', prod)" class="text-rose-600 hover:text-rose-800 p-1" title="Delete Product">
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="products.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-gray-400">
              Tidak ada produk yang cocok dengan pencarian atau filter.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
