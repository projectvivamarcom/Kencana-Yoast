<script setup lang="ts">
import type { Tag } from '../types/tag.types'

defineProps<{
  tags: Tag[]
  columns: {
    description: boolean
    seoScore: boolean
    readabilityScore: boolean
    slug: boolean
    count: boolean
    cornerstone: boolean
  }
  totalItems: number
  totalPages: number
  currentPage: number
  selectedIds: number[]
  isAllSelected: boolean
  bulkAction: string
  editingId: number | null
  editName: string
  editSlug: string
}>()

const emit = defineEmits<{
  (e: 'update:bulkAction', val: string): void
  (e: 'update:editName', val: string): void
  (e: 'update:editSlug', val: string): void
  (e: 'toggleSelectAll', checked: boolean): void
  (e: 'toggleSelectOne', id: number): void
  (e: 'applyBulk'): void
  (e: 'delete', id: number): void
  (e: 'startQuickEdit', tag: Tag): void
  (e: 'cancelQuickEdit'): void
  (e: 'saveQuickEdit', tag: Tag): void
  (e: 'page', page: number): void
}>()
</script>

<template>
  <div>
    <!-- Top Action & Pagination Bar -->
    <div class="flex items-center justify-between mb-2">
      <!-- Bulk Actions -->
      <div class="flex items-center gap-2">
        <select
          :value="bulkAction"
          @change="emit('update:bulkAction', ($event.target as HTMLSelectElement).value)"
          class="border border-[#8c8f94] dark:border-slate-700 rounded-[3px] px-2 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 h-[30px] outline-none focus:border-[#2271b1]"
        >
          <option value="">Bulk actions</option>
          <option value="delete">Delete</option>
        </select>
        <button
          type="button"
          @click="emit('applyBulk')"
          class="bg-[#f6f7f7] dark:bg-slate-800 hover:bg-[#f0f0f1] dark:hover:bg-slate-750 text-[#2271b1] dark:text-blue-400 border border-[#2271b1] dark:border-blue-500 px-3 py-1 text-[13px] rounded-[3px] h-[30px] font-normal cursor-pointer"
        >
          Apply
        </button>
      </div>

      <!-- Pagination -->
      <div class="flex items-center gap-1.5 text-[13px] text-[#50575e] dark:text-slate-300">
        <span>{{ totalItems }} items</span>
        <div class="flex items-center gap-1 ml-2">
          <!-- First Page -->
          <button
            type="button"
            :disabled="currentPage <= 1"
            @click="emit('page', 1)"
            class="px-2 py-0.5 border border-[#8c8f94] rounded-[3px] bg-[#f6f7f7] hover:bg-[#f0f0f1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:border-slate-700/80"
          >
            «
          </button>
          <!-- Prev Page -->
          <button
            type="button"
            :disabled="currentPage <= 1"
            @click="emit('page', currentPage - 1)"
            class="px-2 py-0.5 border border-[#8c8f94] rounded-[3px] bg-[#f6f7f7] hover:bg-[#f0f0f1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:border-slate-700/80"
          >
            ‹
          </button>

          <!-- Current Page Input -->
          <span class="flex items-center gap-1 text-xs">
            <input
              type="number"
              :value="currentPage"
              @change="emit('page', Number(($event.target as HTMLInputElement).value))"
              min="1"
              :max="totalPages"
              class="w-10 border border-[#8c8f94] rounded-[3px] px-1 py-0.5 text-center text-xs bg-white outline-none focus:border-[#2271b1] dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            />
            <span>of {{ totalPages }}</span>
          </span>

          <!-- Next Page -->
          <button
            type="button"
            :disabled="currentPage >= totalPages"
            @click="emit('page', currentPage + 1)"
            class="px-2 py-0.5 border border-[#8c8f94] rounded-[3px] bg-[#f6f7f7] hover:bg-[#f0f0f1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
          >
            ›
          </button>
          <!-- Last Page -->
          <button
            type="button"
            :disabled="currentPage >= totalPages"
            @click="emit('page', totalPages)"
            class="px-2 py-0.5 border border-[#8c8f94] rounded-[3px] bg-[#f6f7f7] hover:bg-[#f0f0f1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
          >
            »
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="border border-[#c3c4c7] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-x-auto">
      <table class="w-full text-left border-collapse text-[13px]">
        <!-- Table Header -->
        <thead class="bg-white dark:bg-slate-800/80 border-b border-[#c3c4c7] dark:border-slate-800 text-[#2c3338] dark:text-slate-200">
          <tr>
            <th class="w-8 px-3 py-2 text-center">
              <input
                type="checkbox"
                :checked="isAllSelected"
                @change="emit('toggleSelectAll', ($event.target as HTMLInputElement).checked)"
                class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </th>
            <th class="px-3 py-2 font-semibold">
              <span class="inline-flex items-center gap-1 cursor-pointer select-none text-[#2271b1] hover:text-[#135e96]">
                Name <span class="text-[10px] text-[#50575e] dark:text-slate-300">▲▼</span>
              </span>
            </th>
            <th v-if="columns.description" class="px-3 py-2 font-semibold">
              <span class="inline-flex items-center gap-1 cursor-pointer select-none text-[#2271b1] hover:text-[#135e96]">
                Description <span class="text-[10px] text-[#50575e] dark:text-slate-300">▲▼</span>
              </span>
            </th>
            <th v-if="columns.seoScore" class="w-10 px-2 py-2 text-center" title="SEO score">
              <svg class="w-4 h-4 text-gray-700 mx-auto dark:text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="7" y="2" width="10" height="20" rx="5"></rect>
                <circle cx="12" cy="7" r="1.5" fill="currentColor"></circle>
                <circle cx="12" cy="12" r="1.5" fill="currentColor"></circle>
                <circle cx="12" cy="17" r="1.5" fill="currentColor"></circle>
              </svg>
            </th>
            <th v-if="columns.readabilityScore" class="w-10 px-2 py-2 text-center" title="Readability score">
              <svg class="w-4 h-4 text-gray-700 mx-auto dark:text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path>
                <line x1="16" y1="8" x2="2" y2="22"></line>
                <line x1="17.5" y1="15" x2="9" y2="15"></line>
              </svg>
            </th>
            <th v-if="columns.slug" class="px-3 py-2 font-semibold">
              <span class="inline-flex items-center gap-1 cursor-pointer select-none text-[#2271b1] hover:text-[#135e96]">
                Slug <span class="text-[10px] text-[#50575e] dark:text-slate-300">▲▼</span>
              </span>
            </th>
            <th v-if="columns.count" class="w-16 px-3 py-2 text-right font-semibold">
              <span class="inline-flex items-center gap-1 cursor-pointer select-none text-[#2271b1] hover:text-[#135e96]">
                Count <span class="text-[10px] text-[#50575e] dark:text-slate-300">▲▼</span>
              </span>
            </th>
            <th v-if="columns.cornerstone" class="w-10 px-2 py-2 text-center" title="Cornerstone content">
              <svg class="w-4 h-4 text-gray-700 mx-auto dark:text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <polygon points="12 2 2 22 22 22"></polygon>
                <line x1="7" y1="12" x2="17" y2="12"></line>
                <line x1="4.5" y1="17" x2="19.5" y2="17"></line>
                <line x1="9.5" y1="7" x2="14.5" y2="7"></line>
              </svg>
            </th>
          </tr>
        </thead>

        <!-- Table Body -->
        <tbody class="divide-y divide-[#f0f0f1] dark:divide-slate-800/60">
          <template v-for="tag in tags" :key="tag.id">
            <!-- Normal Row -->
            <tr v-if="editingId !== tag.id" class="group hover:bg-[#f6f7f7] dark:hover:bg-slate-800/50 transition-colors">
              <td class="px-3 py-2.5 text-center align-top">
                <input
                  type="checkbox"
                  :checked="selectedIds.includes(tag.id)"
                  @change="emit('toggleSelectOne', tag.id)"
                  class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
              </td>

              <!-- Name + Row Actions -->
              <td class="px-3 py-2.5 align-top">
                <div class="font-semibold text-[#2271b1] dark:text-blue-400 hover:underline cursor-pointer">
                  {{ tag.name }}
                </div>
                <!-- Row Hover Actions -->
                <div class="text-[11px] text-[#a7aaad] flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity mt-0.5">
                  <a href="javascript:void(0)" @click="emit('startQuickEdit', tag)" class="text-[#2271b1] hover:underline">Edit</a>
                  <span>|</span>
                  <a href="javascript:void(0)" @click="emit('startQuickEdit', tag)" class="text-[#2271b1] hover:underline">Quick Edit</a>
                  <span>|</span>
                  <a href="javascript:void(0)" @click="emit('delete', tag.id)" class="text-[#b32d2e] hover:underline">Delete</a>
                  <span>|</span>
                  <a href="javascript:void(0)" class="text-[#2271b1] hover:underline">View</a>
                </div>
              </td>

              <!-- Description -->
              <td v-if="columns.description" class="px-3 py-2.5 text-[#50575e] align-top max-w-[280px] leading-relaxed text-[12px] dark:text-slate-300">
                {{ tag.description || '—' }}
              </td>

              <!-- SEO Score dot -->
              <td v-if="columns.seoScore" class="px-2 py-2.5 text-center align-top">
                <span
                  class="inline-block w-2.5 h-2.5 rounded-full"
                  :class="{
                    'bg-[#dc2626]': tag.seoScore === 'poor' || !tag.seoScore,
                    'bg-[#ea580c]': tag.seoScore === 'ok',
                    'bg-[#16a34a]': tag.seoScore === 'good',
                    'bg-[#9ca3af]': tag.seoScore === 'na'
                  }"
                  :title="'SEO score: ' + (tag.seoScore || 'Needs improvement')"
                ></span>
              </td>

              <!-- Readability Score dot -->
              <td v-if="columns.readabilityScore" class="px-2 py-2.5 text-center align-top">
                <span
                  class="inline-block w-2.5 h-2.5 rounded-full bg-[#9ca3af]"
                  title="Readability score: Not analyzed"
                ></span>
              </td>

              <!-- Slug -->
              <td v-if="columns.slug" class="px-3 py-2.5 text-[#50575e] align-top dark:text-slate-300">
                {{ tag.slug }}
              </td>

              <!-- Count -->
              <td v-if="columns.count" class="px-3 py-2.5 text-right align-top">
                <a href="javascript:void(0)" class="text-[#2271b1] hover:underline font-normal">
                  {{ tag.count }}
                </a>
              </td>

              <!-- Cornerstone -->
              <td v-if="columns.cornerstone" class="px-2 py-2.5 text-center text-[#8c8f94] align-top font-medium">
                ✕
              </td>
            </tr>

            <!-- Quick Edit Inline Form Row -->
            <tr v-else class="bg-[#f0f6fc] border-y-2 border-[#2271b1]">
              <td colspan="8" class="p-4">
                <div class="space-y-3">
                  <h4 class="text-[13px] font-semibold text-[#1d2327] dark:text-white">Quick Edit</h4>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-medium text-[#1d2327] mb-1 dark:text-white">Name</label>
                      <input
                        type="text"
                        :value="editName"
                        @input="emit('update:editName', ($event.target as HTMLInputElement).value)"
                        class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1 text-xs bg-white text-[#2c3338] outline-none focus:border-[#2271b1] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-medium text-[#1d2327] mb-1 dark:text-white">Slug</label>
                      <input
                        type="text"
                        :value="editSlug"
                        @input="emit('update:editSlug', ($event.target as HTMLInputElement).value)"
                        class="w-full border border-[#8c8f94] rounded-[3px] px-2.5 py-1 text-xs bg-white text-[#2c3338] outline-none focus:border-[#2271b1] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                  <div class="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      @click="emit('cancelQuickEdit')"
                      class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] px-3 py-1 text-xs rounded-[3px] cursor-pointer dark:bg-slate-800/60 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      @click="emit('saveQuickEdit', tag)"
                      class="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs px-3.5 py-1 rounded-[3px] cursor-pointer font-medium"
                    >
                      Update Tag
                    </button>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>

        <!-- Table Footer -->
        <tfoot class="bg-white border-t border-[#c3c4c7] text-[#2c3338] dark:bg-slate-900 dark:border-slate-700/80 dark:text-slate-100">
          <tr>
            <th class="w-8 px-3 py-2 text-center">
              <input
                type="checkbox"
                :checked="isAllSelected"
                @change="emit('toggleSelectAll', ($event.target as HTMLInputElement).checked)"
                class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </th>
            <th class="px-3 py-2 font-semibold">
              <span class="inline-flex items-center gap-1 cursor-pointer select-none text-[#2271b1] hover:text-[#135e96]">
                Name <span class="text-[10px] text-[#50575e] dark:text-slate-300">▲▼</span>
              </span>
            </th>
            <th v-if="columns.description" class="px-3 py-2 font-semibold">
              <span class="inline-flex items-center gap-1 cursor-pointer select-none text-[#2271b1] hover:text-[#135e96]">
                Description <span class="text-[10px] text-[#50575e] dark:text-slate-300">▲▼</span>
              </span>
            </th>
            <th v-if="columns.seoScore" class="w-10 px-2 py-2 text-center" title="SEO score">
              <svg class="w-4 h-4 text-gray-700 mx-auto dark:text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="7" y="2" width="10" height="20" rx="5"></rect>
                <circle cx="12" cy="7" r="1.5" fill="currentColor"></circle>
                <circle cx="12" cy="12" r="1.5" fill="currentColor"></circle>
                <circle cx="12" cy="17" r="1.5" fill="currentColor"></circle>
              </svg>
            </th>
            <th v-if="columns.readabilityScore" class="w-10 px-2 py-2 text-center" title="Readability score">
              <svg class="w-4 h-4 text-gray-700 mx-auto dark:text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path>
                <line x1="16" y1="8" x2="2" y2="22"></line>
                <line x1="17.5" y1="15" x2="9" y2="15"></line>
              </svg>
            </th>
            <th v-if="columns.slug" class="px-3 py-2 font-semibold">
              <span class="inline-flex items-center gap-1 cursor-pointer select-none text-[#2271b1] hover:text-[#135e96]">
                Slug <span class="text-[10px] text-[#50575e] dark:text-slate-300">▲▼</span>
              </span>
            </th>
            <th v-if="columns.count" class="w-16 px-3 py-2 text-right font-semibold">
              <span class="inline-flex items-center gap-1 cursor-pointer select-none text-[#2271b1] hover:text-[#135e96]">
                Count <span class="text-[10px] text-[#50575e] dark:text-slate-300">▲▼</span>
              </span>
            </th>
            <th v-if="columns.cornerstone" class="w-10 px-2 py-2 text-center" title="Cornerstone content">
              <svg class="w-4 h-4 text-gray-700 mx-auto dark:text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <polygon points="12 2 2 22 22 22"></polygon>
                <line x1="7" y1="12" x2="17" y2="12"></line>
                <line x1="4.5" y1="17" x2="19.5" y2="17"></line>
                <line x1="9.5" y1="7" x2="14.5" y2="7"></line>
              </svg>
            </th>
          </tr>
        </tfoot>
      </table>
    </div>

    <!-- Bottom Action & Pagination Bar -->
    <div class="flex items-center justify-between mt-2">
      <!-- Bulk Actions -->
      <div class="flex items-center gap-2">
        <select
          :value="bulkAction"
          @change="emit('update:bulkAction', ($event.target as HTMLSelectElement).value)"
          class="border border-[#8c8f94] dark:border-slate-700 rounded-[3px] px-2 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 h-[30px] outline-none focus:border-[#2271b1]"
        >
          <option value="">Bulk actions</option>
          <option value="delete">Delete</option>
        </select>
        <button
          type="button"
          @click="emit('applyBulk')"
          class="bg-[#f6f7f7] dark:bg-slate-800 hover:bg-[#f0f0f1] dark:hover:bg-slate-750 text-[#2271b1] dark:text-blue-400 border border-[#2271b1] dark:border-blue-500 px-3 py-1 text-[13px] rounded-[3px] h-[30px] font-normal cursor-pointer"
        >
          Apply
        </button>
      </div>

      <!-- Pagination -->
      <div class="flex items-center gap-1.5 text-[13px] text-[#50575e] dark:text-slate-300">
        <span>{{ totalItems }} items</span>
        <div class="flex items-center gap-1 ml-2">
          <!-- First Page -->
          <button
            type="button"
            :disabled="currentPage <= 1"
            @click="emit('page', 1)"
            class="px-2 py-0.5 border border-[#8c8f94] rounded-[3px] bg-[#f6f7f7] hover:bg-[#f0f0f1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:border-slate-700/80"
          >
            «
          </button>
          <!-- Prev Page -->
          <button
            type="button"
            :disabled="currentPage <= 1"
            @click="emit('page', currentPage - 1)"
            class="px-2 py-0.5 border border-[#8c8f94] rounded-[3px] bg-[#f6f7f7] hover:bg-[#f0f0f1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:border-slate-700/80"
          >
            ‹
          </button>

          <!-- Current Page Input -->
          <span class="flex items-center gap-1 text-xs">
            <input
              type="number"
              :value="currentPage"
              @change="emit('page', Number(($event.target as HTMLInputElement).value))"
              min="1"
              :max="totalPages"
              class="w-10 border border-[#8c8f94] rounded-[3px] px-1 py-0.5 text-center text-xs bg-white outline-none focus:border-[#2271b1] dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            />
            <span>of {{ totalPages }}</span>
          </span>

          <!-- Next Page -->
          <button
            type="button"
            :disabled="currentPage >= totalPages"
            @click="emit('page', currentPage + 1)"
            class="px-2 py-0.5 border border-[#8c8f94] rounded-[3px] bg-[#f6f7f7] hover:bg-[#f0f0f1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
          >
            ›
          </button>
          <!-- Last Page -->
          <button
            type="button"
            :disabled="currentPage >= totalPages"
            @click="emit('page', totalPages)"
            class="px-2 py-0.5 border border-[#8c8f94] rounded-[3px] bg-[#f6f7f7] hover:bg-[#f0f0f1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
          >
            »
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Informational Notes -->
    <div class="mt-5 space-y-2 text-[12px] text-[#50575e] leading-relaxed dark:text-slate-300">
      <p>
        Tags can be selectively converted to categories using the
        <a href="javascript:void(0)" class="text-[#2271b1] hover:underline">tag to category converter</a>.
      </p>
    </div>
  </div>
</template>
