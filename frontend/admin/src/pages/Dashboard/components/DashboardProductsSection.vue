<script setup lang="ts">
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'

defineProps<{
  sampleProducts: Array<{
    id: number
    name: string
    category: string
    standard: string
    status: string
  }>
}>()

const router = useRouter()
</script>

<template>
  <Card>
    <template #title>
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Katalog Produk Unggulan Kencana</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            Daftar produk SNI yang tampil di katalog website publik.
          </div>
        </div>
        <Button
          label="Kelola Semua Produk"
          icon="pi pi-arrow-right"
          iconPos="right"
          size="small"
          text
          @click="router.push('/products')"
        />
      </div>
    </template>

    <template #content>
      <DataTable :value="sampleProducts" size="small" stripedRows class="text-xs">
        <Column field="name" header="Nama Produk">
          <template #body="{ data }">
            <span class="font-medium text-slate-900 dark:text-slate-100">{{ data.name }}</span>
          </template>
        </Column>
        <Column field="category" header="Kategori" />
        <Column field="standard" header="Standar">
          <template #body="{ data }">
            <span class="font-mono font-medium text-emerald-700 dark:text-emerald-400">{{ data.standard }}</span>
          </template>
        </Column>
        <Column field="status" header="Status">
          <template #body="{ data }">
            <Tag :value="data.status" severity="success" class="!text-[10px]" />
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>
