<script setup lang="ts">
import { useTags } from './composables/useTags'
import PageHeader from '../../components/common/PageHeader.vue'
import TagForm from './components/TagForm.vue'
import TagTable from './components/TagTable.vue'

const {
  tags,
  newName,
  newSlug,
  handleAdd,
  deleteTag
} = useTags()
</script>

<template>
  <div class="space-y-4">
    <PageHeader title="Tags" />

    <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
      <!-- Add Tag Form -->
      <div class="md:col-span-5">
        <TagForm
          :name="newName"
          :slug="newSlug"
          @update:name="newName = $event"
          @update:slug="newSlug = $event"
          @submit="handleAdd"
        />
      </div>

      <!-- Tags Table -->
      <div class="md:col-span-7">
        <TagTable
          :tags="tags"
          @delete="deleteTag"
        />
      </div>
    </div>
  </div>
</template>
