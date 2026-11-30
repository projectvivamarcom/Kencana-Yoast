<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Avatar from 'primevue/avatar'

import PageHeader from '../../components/common/PageHeader.vue'
import userService, { type PicItem } from '../../services/user.service'
import eventService from '../../services/eventService'
import BulkImportPicModal from './components/BulkImportPicModal.vue'

// State
const isLoading = ref(false)
const picList = ref<PicItem[]>([])
const pagination = ref({
  currentPage: 1,
  lastPage: 1,
  perPage: 20,
  total: 0
})
const searchKeyword = ref('')
const searchTimer = ref<ReturnType<typeof setTimeout> | null>(null)

// Modals
const isImportModalOpen = ref(false)

// Delete state
const deletingId = ref<number | null>(null)

async function loadPicList(page = 1) {
  isLoading.value = true
  try {
    const res = await userService.getPicList({
      search: searchKeyword.value || undefined,
      page
    })
    picList.value = res.data
    pagination.value = {
      currentPage: res.meta.current_page,
      lastPage: res.meta.last_page,
      perPage: res.meta.per_page,
      total: res.meta.total
    }
  } catch (err) {
    console.error('Failed to load PIC list', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadPicList()
})

watch(searchKeyword, () => {
  if (searchTimer.value) clearTimeout(searchTimer.value)
  searchTimer.value = setTimeout(() => {
    loadPicList(1)
  }, 400)
})

function goToPage(page: number) {
  if (page < 1 || page > pagination.value.lastPage) return
  loadPicList(page)
}

async function handleDelete(pic: PicItem) {
  const confirmed = confirm(`Hapus PIC "${pic.name}" (${pic.email})?\n\nTindakan ini tidak dapat dibatalkan.`)
  if (!confirmed) return
  deletingId.value = pic.id
  try {
    await userService.deletePic(pic.id)
    await loadPicList(pagination.value.currentPage)
  } catch (err: any) {
    alert(err.response?.data?.message || 'Gagal menghapus PIC.')
  } finally {
    deletingId.value = null
  }
}

async function downloadTemplate() {
  let branches: Array<{ id: number; name: string; city: string }> = []
  try {
    branches = await eventService.getBranches()
  } catch (err) {
    console.error('Failed to get branches for template', err)
  }

  let csvContent = ''
  if (branches && branches.length > 0) {
    csvContent = 'branch_id,nama_cabang,nama_pic,email_pic,password\n'
    branches.forEach(b => {
      csvContent += `${b.id},"${b.name}",,,\n`
    })
  } else {
    csvContent = 'nama,email,password,cabang\nContoh PIC Surabaya,pic.surabaya@kencana.id,Password123!,Surabaya\nContoh PIC Bandung,pic.bandung@kencana.id,Password123!,Bandung\n'
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'template_65_cabang_pic_kencana.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function onImported() {
  loadPicList(1)
}
</script>

<template>
  <div class="space-y-5 pb-10">
    <!-- Page Header -->
    <PageHeader
      title="Kelola PIC Cabang"
      subtitle="Manajemen Person In Charge (PIC) operasional dan event untuk setiap cabang Kencana"
      :totalCount="pagination.total"
      totalLabel="PIC"
    >
      <template #actions>
        <Button
          label="Import CSV"
          icon="pi pi-upload"
          size="small"
          @click="isImportModalOpen = true"
        />
      </template>

      <template #right>
        <Button
          label="Unduh Template"
          icon="pi pi-download"
          severity="secondary"
          outlined
          size="small"
          @click="downloadTemplate"
        />
        <Button
          label="Segarkan"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          :loading="isLoading"
          @click="loadPicList(pagination.currentPage)"
        />
      </template>
    </PageHeader>

    <!-- Main Card -->
    <Card>
      <template #title>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <IconField class="w-full sm:w-80">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="searchKeyword"
              placeholder="Cari nama atau email PIC..."
              size="small"
              class="w-full"
            />
          </IconField>
          <span class="text-xs font-normal text-slate-500 tabular-nums dark:text-slate-400">
            Total {{ pagination.total }} PIC terdaftar
          </span>
        </div>
      </template>

      <template #content>
        <DataTable
          :value="picList"
          :loading="isLoading"
          size="small"
          stripedRows
          class="text-xs"
        >
          <template #empty>
            <div class="py-12 text-center space-y-2">
              <i class="pi pi-users text-2xl text-slate-300 block" />
              <div class="font-medium text-slate-600 dark:text-slate-300">Belum ada PIC</div>
              <div class="text-[11px] text-slate-400">
                {{ searchKeyword ? 'Tidak ditemukan PIC dengan kata kunci tersebut.' : 'Mulai dengan mengimport PIC dari file CSV.' }}
              </div>
              <Button
                v-if="!searchKeyword"
                label="Import CSV"
                icon="pi pi-upload"
                size="small"
                class="mt-2"
                @click="isImportModalOpen = true"
              />
            </div>
          </template>

          <Column header="Nama">
            <template #body="{ data }">
              <div class="flex items-center gap-3">
                <Avatar
                  :label="(data.name || '?').charAt(0).toUpperCase()"
                  shape="square"
                  class="!bg-slate-100 dark:!bg-slate-800 !text-slate-700 dark:!text-slate-200 border border-slate-200/70 dark:border-slate-700 !w-7 !h-7 !text-xs !font-semibold shrink-0"
                />
                <span class="font-medium text-slate-800 dark:text-slate-200">{{ data.name }}</span>
              </div>
            </template>
          </Column>

          <Column field="email" header="Email">
            <template #body="{ data }">
              <span class="text-slate-500 dark:text-slate-400">{{ data.email }}</span>
            </template>
          </Column>

          <Column header="Cabang">
            <template #body="{ data }">
              <Tag v-if="data.branch?.name" :value="data.branch.name" severity="secondary" class="!text-[11px]" />
              <span v-else class="text-slate-400">—</span>
            </template>
          </Column>

          <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
            <template #body="{ data }">
              <Button
                label="Hapus"
                icon="pi pi-trash"
                severity="danger"
                text
                size="small"
                :loading="deletingId === data.id"
                @click="handleDelete(data)"
              />
            </template>
          </Column>
        </DataTable>

        <!-- Pagination -->
        <div
          v-if="!isLoading && pagination.lastPage > 1"
          class="pt-4 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400"
        >
          <span>
            Halaman {{ pagination.currentPage }} dari {{ pagination.lastPage }}
            <span class="hidden sm:inline">&middot; Total {{ pagination.total }} PIC</span>
          </span>
          <div class="flex items-center gap-1.5">
            <Button
              icon="pi pi-chevron-left"
              severity="secondary"
              outlined
              size="small"
              :disabled="pagination.currentPage <= 1"
              @click="goToPage(pagination.currentPage - 1)"
            />
            <Button
              icon="pi pi-chevron-right"
              severity="secondary"
              outlined
              size="small"
              :disabled="pagination.currentPage >= pagination.lastPage"
              @click="goToPage(pagination.currentPage + 1)"
            />
          </div>
        </div>
      </template>
    </Card>

    <!-- Bulk Import Modal -->
    <BulkImportPicModal
      :is-open="isImportModalOpen"
      @close="isImportModalOpen = false"
      @imported="onImported"
    />
  </div>
</template>
