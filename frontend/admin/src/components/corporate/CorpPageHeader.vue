<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'

export interface BreadcrumbItem {
  label: string
  to?: string
}

defineProps<{
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  eyebrow?: string
}>()
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#E0E5EB] dark:border-slate-800 rounded-lg px-5 py-4">
    <nav
      v-if="breadcrumbs && breadcrumbs.length"
      aria-label="Breadcrumb"
      class="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-slate-400 mb-2"
    >
      <template v-for="(item, idx) in breadcrumbs" :key="idx">
        <ChevronRight v-if="idx > 0" class="w-3 h-3 text-[#64748B]/70 shrink-0" />
        <router-link
          v-if="item.to && idx < breadcrumbs.length - 1"
          :to="item.to"
          class="hover:text-[#203B5B] dark:hover:text-slate-200 transition-colors font-medium"
        >
          {{ item.label }}
        </router-link>
        <span
          v-else
          :class="idx === breadcrumbs.length - 1 ? 'text-[#263445] dark:text-slate-200 font-semibold' : ''"
        >
          {{ item.label }}
        </span>
      </template>
    </nav>

    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div class="min-w-0">
        <div v-if="eyebrow" class="text-[11px] font-semibold uppercase tracking-wider text-[#203B5B] dark:text-slate-300 mb-0.5">
          {{ eyebrow }}
        </div>
        <h1 class="text-xl font-bold tracking-tight text-[#263445] dark:text-white leading-snug">
          {{ title }}
        </h1>
        <p v-if="description" class="text-xs text-[#64748B] dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
          {{ description }}
        </p>
      </div>

      <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2 shrink-0">
        <slot name="actions" />
      </div>
    </div>

    <div v-if="$slots.filters" class="mt-4 pt-3.5 border-t border-[#E0E5EB] dark:border-slate-800">
      <slot name="filters" />
    </div>
  </div>
</template>
