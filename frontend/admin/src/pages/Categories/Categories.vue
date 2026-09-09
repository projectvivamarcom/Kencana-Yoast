<script setup lang="ts">
import { useCategories } from './composables/useCategories'
import PageHeader from '../../components/common/PageHeader.vue'
import CategoryForm from './components/CategoryForm.vue'
import CategoryTable from './components/CategoryTable.vue'

const {
  categories,
  newName,
  newSlug,
  newDescription,
  handleAdd,
  deleteCategory
} = useCategories()
</script>

<template>
  <div class="space-y-4">
    <PageHeader title="Categories" />

    <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
      <!-- Add New Category Form (Left) -->
      <div class="md:col-span-5">
        <CategoryForm
          :name="newName"
          :slug="newSlug"
          :description="newDescription"
          @update:name="newName = $event"
          @update:slug="newSlug = $event"
          @update:description="newDescription = $event"
          @submit="handleAdd"
        />
      </div>

      <!-- Categories Table (Right) -->
      <div class="md:col-span-7">
        <CategoryTable
          :categories="categories"
          @delete="deleteCategory"
        />
      </div>
    </div>
  </div>
</template>
