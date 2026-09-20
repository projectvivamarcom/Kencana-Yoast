<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { useCareers } from './composables/useCareers'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'
import CareerFilters from './components/CareerFilters.vue'
import CareerTable from './components/CareerTable.vue'

const {
  jobs,
  search,
  selectedDepartment,
  departments,
  filteredJobs,
  noticeMessage,
  isDeleteModalOpen,
  jobToDelete,
  requestDelete,
  confirmDelete,
  cancelDelete
} = useCareers()
</script>

<template>
  <div class="space-y-4">
    <!-- Page Header -->
    <PageHeader 
      title="Careers" 
      :total-count="jobs.length" 
      total-label="Lowongan"
    >
      <template #actions>
        <button class="wp-btn-primary text-xs py-1 px-2.5 flex items-center space-x-1 cursor-pointer">
          <Plus class="w-3.5 h-3.5" />
          <span>Post New Job</span>
        </button>
      </template>
    </PageHeader>

    <!-- Notice -->
    <AdminNotice 
      :message="noticeMessage" 
      type="success" 
      @dismiss="noticeMessage = null" 
    />

    <!-- Filters & Search Toolbar -->
    <CareerFilters
      :departments="departments"
      :selected-department="selectedDepartment"
      :search="search"
      @update:selected-department="selectedDepartment = $event"
      @update:search="search = $event"
    />

    <!-- Jobs Table -->
    <CareerTable
      :jobs="filteredJobs"
      @delete="requestDelete"
    />

    <!-- Confirm Delete Modal -->
    <ConfirmDeleteModal
      :is-open="isDeleteModalOpen"
      title="Hapus Lowongan"
      message="Yakin ingin menghapus lowongan pekerjaan ini?"
      :item-name="jobToDelete?.title"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
