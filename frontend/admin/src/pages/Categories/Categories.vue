<script setup lang="ts">
import { useCategories } from './composables/useCategories'
import CategoryForm from './components/CategoryForm.vue'
import CategoryTable from './components/CategoryTable.vue'

const {
  categories,
  paginatedCategories,
  totalItems,
  perPage,
  searchQuery,
  screenOptionsOpen,
  columns,
  selectedIds,
  bulkAction,
  isAllSelected,
  // Add form
  newName,
  nameError,
  newSlug,
  newParent,
  newDescription,
  newColorBg,
  newColorText,
  // Quick edit
  editingId,
  editName,
  editSlug,
  // Methods
  handleAdd,
  deleteCategory,
  applyBulkAction,
  startQuickEdit,
  cancelQuickEdit,
  saveQuickEdit,
  toggleSelectAll,
  toggleSelectOne
} = useCategories()
</script>

<template>
  <div class="space-y-4 pb-12">
    <!-- Top Screen Options Drawer -->
    <div class="relative -mx-6 -mt-6">
      <!-- Collapsible Options Panel -->
      <div
        v-if="screenOptionsOpen"
        class="bg-white dark:bg-slate-900 border-b border-[#c3c4c7] dark:border-slate-800 px-6 py-4 shadow-inner-xs transition-all"
      >
        <div class="space-y-3">
          <div>
            <h5 class="text-[13px] font-semibold text-[#1d2327] dark:text-slate-100 mb-2">Kolom</h5>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#2c3338] dark:text-slate-100">
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  v-model="columns.description"
                  class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
                Deskripsi
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  v-model="columns.seoScore"
                  class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
                Skor SEO
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  v-model="columns.readabilityScore"
                  class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
                Keterbacaan
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  v-model="columns.slug"
                  class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
                Slug
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  v-model="columns.count"
                  class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
                Jumlah
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  v-model="columns.cornerstone"
                  class="rounded-xs border-[#8c8f94] text-[#2271b1] focus:ring-0 w-4 h-4 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
                Cornerstone
              </label>
            </div>
          </div>

          <div>
            <h5 class="text-[13px] font-semibold text-[#1d2327] dark:text-slate-100 mb-2">Paginasi</h5>
            <div class="flex items-center gap-2 text-[13px] text-[#2c3338] dark:text-slate-100">
              <span>Item per halaman:</span>
              <input
                type="number"
                v-model.number="perPage"
                min="1"
                max="999"
                class="w-16 border border-[#8c8f94] rounded-[3px] px-2 py-1 text-[13px] text-center bg-white outline-none focus:border-[#2271b1] dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div class="pt-2">
            <button
              type="button"
              @click="screenOptionsOpen = false"
              class="bg-[#2271b1] hover:bg-[#135e96] text-white text-[13px] font-medium px-3.5 py-1 rounded-[3px] shadow-xs cursor-pointer"
            >
              Terapkan
            </button>
          </div>
        </div>
      </div>

      <!-- Tab Button -->
      <div class="flex justify-end px-6">
        <button
          type="button"
          @click="screenOptionsOpen = !screenOptionsOpen"
          class="bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 border border-t-0 border-[#c3c4c7] dark:border-slate-800 px-3 py-1 text-[13px] text-[#50575e] dark:text-slate-300 shadow-xs flex items-center gap-1 cursor-pointer rounded-b-[3px]"
        >
          Opsi Layar
          <span class="text-xs leading-none">{{ screenOptionsOpen ? '▲' : '▼' }}</span>
        </button>
      </div>
    </div>

    <!-- Title & Search Bar -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
      <h1 class="text-[23px] font-normal text-[#1d2327] dark:text-white">Kategori</h1>

      <!-- Search Categories -->
      <div class="flex items-center gap-1.5 self-end sm:self-auto">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Cari kategori..."
          class="border border-[#8c8f94] dark:border-slate-700 rounded-[3px] px-2 py-1 text-[13px] bg-white dark:bg-slate-800 text-[#2c3338] dark:text-slate-100 h-[30px] w-48 sm:w-56 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
        />
        <button
          type="button"
          class="bg-[#f6f7f7] dark:bg-slate-800 hover:bg-[#f0f0f1] dark:hover:bg-slate-750 text-[#2271b1] dark:text-blue-400 border border-[#2271b1] dark:border-blue-500 px-3 py-1 text-[13px] rounded-[3px] h-[30px] font-normal cursor-pointer whitespace-nowrap"
        >
          Cari
        </button>
      </div>
    </div>

    <!-- Main Content: Left Form & Right Table -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-1">
      <!-- Add New Category Form (Left) -->
      <div class="lg:col-span-4 xl:col-span-4 bg-transparent">
        <CategoryForm
          :name="newName"
          :name-error="nameError"
          :slug="newSlug"
          :parent="newParent"
          :description="newDescription"
          :color-bg="newColorBg"
          :color-text="newColorText"
          :categories="categories"
          @update:name="newName = $event; nameError = ''"
          @update:slug="newSlug = $event"
          @update:parent="newParent = $event"
          @update:description="newDescription = $event"
          @update:color-bg="newColorBg = $event"
          @update:color-text="newColorText = $event"
          @submit="handleAdd"
        />
      </div>

      <!-- Categories Table (Right) -->
      <div class="lg:col-span-8 xl:col-span-8">
        <CategoryTable
          :categories="paginatedCategories"
          :columns="columns"
          :total-items="totalItems"
          :selected-ids="selectedIds"
          :is-all-selected="isAllSelected"
          :bulk-action="bulkAction"
          :editing-id="editingId"
          :edit-name="editName"
          :edit-slug="editSlug"
          @update:bulk-action="bulkAction = $event"
          @update:edit-name="editName = $event"
          @update:edit-slug="editSlug = $event"
          @toggle-select-all="toggleSelectAll"
          @toggle-select-one="toggleSelectOne"
          @apply-bulk="applyBulkAction"
          @delete="deleteCategory"
          @start-quick-edit="startQuickEdit"
          @cancel-quick-edit="cancelQuickEdit"
          @save-quick-edit="saveQuickEdit"
        />
      </div>
    </div>
  </div>
</template>
