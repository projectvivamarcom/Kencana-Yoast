<script setup lang="ts">
import { computed } from 'vue'
import { ArrowDown } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()
useHeroScroll()

interface Props {
  title?: string
  category?: string
  parentCategory?: string
  parentCategoryUrl?: string
  subCategory?: string
  subCategoryUrl?: string
  bgImage?: string
  showCta?: boolean
}

const DEFAULT_BG = '/assets/img/galvaniss.webp'

const props = withDefaults(defineProps<Props>(), {
  title: 'Produk',
  category: 'DEKORATIF',
  parentCategory: 'Dekoratif',
  parentCategoryUrl: '/produk-dekoratif',
  subCategory: '',
  subCategoryUrl: '',
  bgImage: DEFAULT_BG,
  showCta: false
})

// Fallback juga untuk string kosong ('') yang tidak ditangani oleh default props
const resolvedBg = computed(() => props.bgImage || DEFAULT_BG)

const formatCategoryText = (text?: string) => {
  if (!text) return ''
  if (locale.value !== 'en') return text
  const dict: Record<string, string> = {
    'Produk': 'Products',
    'PRODUK': 'PRODUCTS',
    'Struktural': 'Structural',
    'STRUKTURAL': 'STRUCTURAL',
    'Pendukung': 'Supporting',
    'PENDUKUNG': 'SUPPORTING',
    'Dekoratif': 'Decorative',
    'DEKORATIF': 'DECORATIVE',
    'Roofing & Walling': 'Roofing & Walling',
    'ROOFING & WALLING': 'ROOFING & WALLING',
    'Atap': 'Roofing',
    'Genteng': 'Roof Tiles',
    'Aksesoris': 'Accessories',
    'Baut': 'Fasteners',
    'Insulasi': 'Insulation',
    'Talang': 'Gutters',
    'Talang Sistem': 'Talang System',
    'Baja Berat': 'Heavy Steel',
    'Rangka Atap': 'Roof Truss',
    'Rangka Plafon': 'Ceiling Framing',
    'Rangka Partisi': 'Partition Framing',
    'Struktural Decking': 'Structural Decking'
  }
  return dict[text] || translateProductText(text, 'en') || text
}

interface BreadcrumbItem {
  label: string
  to?: string
}

const breadcrumbItems = computed<BreadcrumbItem[]>(() => {
  const items: BreadcrumbItem[] = []
  const normalize = (val?: string) => (val || '').trim().toLowerCase()

  // 1. Root: Produk / Products
  const rootLabel = t('breadcrumb.products') || (locale.value === 'en' ? 'Products' : 'Produk')
  items.push({
    label: rootLabel,
    to: '/produk'
  })

  // 2. Parent Category (skip if identical to root "Produk" or empty)
  const parentLabel = formatCategoryText(props.parentCategory)
  if (
    parentLabel &&
    normalize(parentLabel) !== normalize(rootLabel) &&
    normalize(parentLabel) !== 'produk' &&
    normalize(parentLabel) !== 'products'
  ) {
    items.push({
      label: parentLabel,
      to: props.parentCategoryUrl || '/produk-dekoratif'
    })
  }

  // 3. Sub Category (skip if matches root, parentCategory, or title)
  const subLabel = formatCategoryText(props.subCategory)
  const currentTitle = translateProductText(props.title, locale.value)
  if (
    subLabel &&
    normalize(subLabel) !== normalize(rootLabel) &&
    normalize(subLabel) !== normalize(parentLabel) &&
    normalize(subLabel) !== normalize(currentTitle)
  ) {
    items.push({
      label: subLabel,
      to: props.subCategoryUrl || undefined
    })
  }

  // 4. Current page title (skip if matches previous breadcrumb item)
  if (currentTitle && (!items.length || normalize(currentTitle) !== normalize(items[items.length - 1].label))) {
    items.push({
      label: currentTitle
    })
  }

  return items
})
</script>

<template>
  <header
    class="relative w-full h-[70dvh] min-h-[440px] sm:h-[75dvh] sm:min-h-[500px] md:h-[100dvh] md:min-h-[580px] overflow-hidden flex flex-col justify-between
           pt-20 sm:pt-24 md:pt-28 pb-6 sm:pb-8 md:pb-12 bg-slate-900 animate-hero-down"
  >
    <!-- Background image, full cover -->
    <img
      :src="resolvedBg"
      alt=""
      class="absolute inset-0 w-full h-full object-cover object-[center_35%] md:object-center pointer-events-none select-none"
    />

    <!-- Figma overlay: #00000066 (40% black overlay) -->
    <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

    <div class="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col h-full justify-between animate-hero-content-down">
      <!-- Breadcrumb Pill Badge -->
      <div>
        <nav
          aria-label="Breadcrumb"
          class="inline-flex flex-wrap items-center px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-full border border-white/80 bg-white/20 backdrop-blur-md text-white text-[10px] xs:text-[11px] sm:text-xs md:text-sm font-medium shadow-sm transition-all hover:bg-white/25 max-w-full"
        >
          <template v-for="(item, idx) in breadcrumbItems" :key="idx">
            <span v-if="idx > 0" class="mx-1.5 sm:mx-2 text-white/60">/</span>
            <NuxtLink
              v-if="item.to && idx < breadcrumbItems.length - 1"
              :to="item.to"
              class="hover:text-white/80 transition-colors"
            >
              {{ item.label }}
            </NuxtLink>
            <span
              v-else
              :class="idx === breadcrumbItems.length - 1 ? 'text-white font-bold truncate' : 'text-white/90'"
              :aria-current="idx === breadcrumbItems.length - 1 ? 'page' : undefined"
            >
              {{ item.label }}
            </span>
          </template>
        </nav>
      </div>

      <!-- Main Product Title (Centered in the hero, proportional on laptop screens) -->
      <div class="my-auto py-2 sm:py-5 text-center px-2">
        <h1 class="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal text-white tracking-normal leading-[1.2] sm:leading-tight drop-shadow-sm break-words">
          {{ translateProductText(title, locale) }}
        </h1>

        <button
          v-if="showCta"
          type="button"
          class="mt-3 sm:mt-6 btn-figma btn-figma-red inline-flex items-center gap-2"
        >
          <span>{{ locale === 'en' ? 'View Variants' : 'Lihat Varian' }}</span>
          <ArrowDown :size="16" />
        </button>
      </div>
    </div>
  </header>
</template>