<script setup lang="ts">
import { BookOpen, Edit, Trash2 } from 'lucide-vue-next'
import type { Article } from '../types/article.types'
import ScoreBadge from '../../../components/common/ScoreBadge.vue'

defineProps<{
  articles: Article[]
}>()

const emit = defineEmits<{
  (e: 'delete', article: Article): void
}>()
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded shadow-xs overflow-hidden">
    <div class="overflow-x-auto min-h-[250px]">
      <table class="w-full text-left border-collapse text-xs">
        <thead class="bg-gray-50 dark:bg-slate-800/80 border-b border-wp-border dark:border-slate-800 text-gray-700 dark:text-slate-300 select-none">
          <tr>
            <th class="px-4 py-2.5 font-semibold min-w-[240px]">Judul</th>
            <th class="px-4 py-2.5 font-semibold">Kategori</th>
            <th class="px-4 py-2.5 font-semibold">Penulis</th>
            <th class="px-4 py-2.5 font-semibold text-center">SEO</th>
            <th class="px-4 py-2.5 font-semibold text-center">Tayangan</th>
            <th class="px-4 py-2.5 font-semibold text-center">Status</th>
            <th class="px-4 py-2.5 font-semibold text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-slate-800/60">
          <tr v-for="art in articles" :key="art.id" class="hover:bg-blue-50/30 dark:hover:bg-slate-800/50 transition-colors">
            <td class="px-4 py-3 font-semibold text-[#2271b1] dark:text-blue-400">
              <div class="flex items-center space-x-2">
                <BookOpen class="w-4 h-4 text-gray-400 shrink-0" />
                <span>{{ art.title }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-gray-700 dark:text-slate-300">
              <span class="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 px-2 py-0.5 rounded text-xs font-medium border border-gray-200 dark:border-slate-700">
                {{ art.category }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-600 dark:text-slate-300">
              {{ art.author }}
            </td>
            <td class="px-4 py-3 text-center">
              <ScoreBadge :score="art.seoScore" size="sm" />
            </td>
            <td class="px-4 py-3 text-center font-mono text-gray-600 dark:text-slate-300">
              {{ art.views.toLocaleString() }}
            </td>
            <td class="px-4 py-3 text-center">
              <span 
                class="px-2 py-0.5 rounded-full text-xs font-semibold border"
                :class="art.status === 'Published' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-gray-100 text-gray-700 border-gray-300'"
              >
                {{ art.status === 'Published' ? 'Terbit' : 'Draf' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <div class="flex items-center justify-end space-x-2">
                <router-link :to="'/posts/edit/' + art.id" class="text-blue-600 hover:text-blue-800 p-1 inline-flex items-center" v-tooltip.top="'Edit'" title="Edit">
                  <Edit class="w-3.5 h-3.5" />
                </router-link>
                <button @click="emit('delete', art)" class="text-rose-600 hover:text-rose-800 p-1" v-tooltip.top="'Hapus'" title="Hapus">
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="articles.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-gray-400">
              Tidak ada artikel yang cocok.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
