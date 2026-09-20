<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { useMedia } from './composables/useMedia'
import PageHeader from '../../components/common/PageHeader.vue'
import MediaGrid from './components/MediaGrid.vue'

const { mediaItems, removeMedia } = useMedia()
</script>

<template>
  <div class="space-y-4">
    <PageHeader title="Media Library">
      <template #actions>
        <button class="wp-btn-primary text-xs py-1 px-2.5 flex items-center space-x-1 cursor-pointer">
          <Plus class="w-3.5 h-3.5" />
          <span>Add New Media File</span>
        </button>
      </template>
    </PageHeader>

    <MediaGrid 
      :media-items="mediaItems" 
      @remove="removeMedia" 
    />
  </div>
</template>
