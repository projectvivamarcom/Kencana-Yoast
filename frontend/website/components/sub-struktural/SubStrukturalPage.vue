<script setup lang="ts">
import { computed } from 'vue'
import SubStrukturalHero from './SubStrukturalHero.vue'
import SubStrukturalProductGrid from './SubStrukturalProductGrid.vue'
import SubStrukturalProjectBanner from './SubStrukturalProjectBanner.vue'
import SubStrukturalExpandingCards from './SubStrukturalExpandingCards.vue'
import { useSubStrukturalProducts } from '~/composables/useSubStrukturalProducts'
import { useI18n } from '~/composables/useI18n'

const props = defineProps<{
  categoryId: string
}>()

const { locale } = useI18n()
const { getCategoryById } = useSubStrukturalProducts()
const categoryData = computed(() => getCategoryById(props.categoryId) || getCategoryById('rangka-baja-ringan')!)
</script>

<template>
  <div class="sub-struktural-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Section 1: Breadcrumbs & Header -->
    <SubStrukturalHero :category="categoryData" />

    <!-- Section 2: Product Cards Grid -->
    <SubStrukturalProductGrid :products="categoryData.products" :category-id="categoryData.id" />

    <!-- Section 3: Referensi Proyek Banner -->
    <SubStrukturalProjectBanner :banner="categoryData.projectBanner" />

    <!-- Section 4: Interactive Expanding Solution Cards Accordion -->
    <SubStrukturalExpandingCards
      :heading="categoryData.solutionHeading"
      :description="categoryData.solutionDescription"
      :items="categoryData.solutionItems"
    />

    <!-- Section 5: Pre-Footer Banner Matching Live Site -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="locale === 'en' ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>
