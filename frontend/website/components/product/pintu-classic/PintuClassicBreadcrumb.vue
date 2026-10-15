<script setup lang="ts">
import { computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

interface BreadcrumbItem {
  label: string
  href?: string
}

const props = defineProps<{
  items?: BreadcrumbItem[]
}>()

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

// Default breadcrumb trail if no items provided via props
const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  if (props.items) return props.items
  return [
    { label: isEn.value ? 'Products' : 'Produk', href: '/produk' },
    { label: isEn.value ? 'Decorative' : 'Dekoratif', href: '/produk-dekoratif' },
    { label: isEn.value ? 'Door' : 'Pintu' }
  ]
})
</script>

<template>
  <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-12 pt-6 sm:pt-8 md:pt-10 pb-4 md:pb-8">
    <nav :aria-label="isEn ? 'Breadcrumb' : 'Breadcrumb'" class="font-['Plus_Jakarta_Sans',sans-serif]">
      <ol class="flex flex-wrap items-center gap-1.5 text-[14px] sm:text-[15px]">
        <li
          v-for="(item, index) in breadcrumbs"
          :key="item.label"
          class="flex items-center gap-1.5"
        >
          <NuxtLink
            v-if="item.href && index !== breadcrumbs.length - 1"
            :to="item.href"
            class="font-medium text-slate-500 hover:text-[#E62129] transition-colors duration-200"
          >
            {{ item.label }}
          </NuxtLink>
          <span
            v-else
            class="font-semibold text-slate-900"
            aria-current="page"
          >
            {{ item.label }}
          </span>

          <ChevronRight
            v-if="index !== breadcrumbs.length - 1"
            class="w-3.5 h-3.5 text-slate-300 shrink-0"
            aria-hidden="true"
          />
        </li>
      </ol>
    </nav>
  </div>
</template>