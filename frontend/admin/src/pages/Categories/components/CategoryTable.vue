<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import type { Category } from '../types/category.types'

defineProps<{
  categories: Category[]
}>()

const emit = defineEmits<{
  (e: 'delete', id: number): void
}>()
</script>

<template>
  <div class="bg-white border border-wp-border rounded shadow-xs overflow-hidden">
    <table class="w-full text-left border-collapse text-xs">
      <thead class="bg-gray-50 border-b border-wp-border text-gray-700">
        <tr>
          <th class="px-4 py-2.5 font-semibold">Name</th>
          <th class="px-4 py-2.5 font-semibold">Slug</th>
          <th class="px-4 py-2.5 font-semibold text-center">Count</th>
          <th class="px-4 py-2.5 font-semibold text-right">Action</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100">
        <tr v-for="cat in categories" :key="cat.id" class="hover:bg-gray-50">
          <td class="px-4 py-2.5 font-medium text-gray-900">{{ cat.name }}</td>
          <td class="px-4 py-2.5 text-gray-500 font-mono">{{ cat.slug }}</td>
          <td class="px-4 py-2.5 text-center font-semibold text-gray-700">{{ cat.count }}</td>
          <td class="px-4 py-2.5 text-right">
            <button 
              @click="emit('delete', cat.id)" 
              class="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
              title="Delete Category"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
