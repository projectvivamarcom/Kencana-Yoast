<script setup lang="ts">
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import type { User } from '../../../types/auth'

defineProps<{
  user: User | null
  isSuperAdmin: boolean
  isAdmin: boolean
  isContentWriter: boolean
  isHR: boolean
  isTelemarketing?: boolean
  hasPermission: (perm: string) => boolean
}>()

const router = useRouter()
</script>

<template>
  <Card>
    <template #content>
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="min-w-0 space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <Tag :value="user?.role_label || 'Administrator'" severity="secondary" class="!text-xs" />
            <span class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ user?.email }}</span>
          </div>

          <h2 class="text-lg font-semibold text-slate-900 dark:text-white tracking-tight m-0">
            {{ user?.name || 'Administrator' }}
          </h2>
        </div>

        <div class="shrink-0 flex items-center flex-wrap gap-2">
          <Button
            v-if="isTelemarketing"
            label="Estimasi"
            icon="pi pi-calculator"
            size="small"
            @click="router.push('/estimations')"
          />
          <Button
            v-if="hasPermission('articles.create')"
            label="Tulis Artikel"
            icon="pi pi-plus"
            size="small"
            @click="router.push('/posts/new')"
          />
          <Button
            v-if="hasPermission('products.view') && !hasPermission('articles.create')"
            label="Produk SNI"
            icon="pi pi-box"
            size="small"
            @click="router.push('/products')"
          />
          <Button
            v-if="isHR"
            label="Lowongan"
            icon="pi pi-briefcase"
            size="small"
            @click="router.push('/careers')"
          />
        </div>
      </div>
    </template>
  </Card>
</template>
