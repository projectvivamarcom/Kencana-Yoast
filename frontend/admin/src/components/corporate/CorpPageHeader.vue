<script setup lang="ts">
import { computed } from 'vue'
import Breadcrumb from 'primevue/breadcrumb'

export interface BreadcrumbItem {
  label: string
  to?: string
}

const props = defineProps<{
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  eyebrow?: string
}>()

const homeItem = { icon: 'pi pi-home', to: '/dashboard' }
const modelItems = computed(() => (props.breadcrumbs || []).map(b => ({ label: b.label, to: b.to })))
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-5 py-4">
    <Breadcrumb
      v-if="breadcrumbs && breadcrumbs.length"
      :home="homeItem"
      :model="modelItems"
      class="!bg-transparent !p-0 !text-xs mb-2"
    />

    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div class="min-w-0 space-y-0.5">
        <div v-if="eyebrow" class="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {{ eyebrow }}
        </div>
        <h1 class="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white leading-snug m-0">
          {{ title }}
        </h1>
        <p v-if="description" class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed m-0 pt-0.5">
          {{ description }}
        </p>
      </div>

      <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2 shrink-0">
        <slot name="actions" />
      </div>
    </div>

    <div v-if="$slots.filters" class="mt-4 pt-3.5 border-t border-slate-200 dark:border-slate-800">
      <slot name="filters" />
    </div>
  </div>
</template>
