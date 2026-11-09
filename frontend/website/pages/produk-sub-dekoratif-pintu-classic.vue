<script setup lang="ts">
import { computed } from 'vue'
import PintuClassicBreadcrumb from '~/components/product/pintu-classic/PintuClassicBreadcrumb.vue'
import PintuClassicCategoryGrid from '~/components/product/pintu-classic/PintuClassicCategoryGrid.vue'
import PintuClassicProjectBanner from '~/components/product/pintu-classic/PintuClassicProjectBanner.vue'
import PintuClassicExpandingCards from '~/components/product/pintu-classic/PintuClassicExpandingCards.vue'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/produk-sub-dekoratif-pintu-original',
    '/produk-sub-dekoratif-pintu-live',
    '/produk-pintu-classic'
  ]
})

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

useHead({
  title: () => (isEn.value ? 'Doors - Kencana Lightweight Steel Expert' : 'Pintu - Kencana Ahlinya Baja Ringan'),
  meta: [
    {
      name: 'description',
      content: () => (isEn.value
        ? 'Products / Decorative / Doors. KENCANA Interior Doors and Bathroom Doors proudly crafted with high aesthetics and durability.'
        : 'Produk / Dekoratif / Pintu. Pintu Ruangan dan Pintu Kamar Mandi KENCANA karya anak bangsa dengan estetika dan durabilitas tinggi.')
    },
    {
      property: 'og:title',
      content: () => (isEn.value ? 'Doors - Kencana Lightweight Steel Expert' : 'Pintu - Kencana Ahlinya Baja Ringan')
    },
    {
      property: 'og:description',
      content: () => (isEn.value
        ? 'KENCANA Interior Doors and Bathroom Doors proudly crafted with high aesthetics and durability.'
        : 'Pintu Ruangan dan Pintu Kamar Mandi KENCANA karya anak bangsa dengan estetika dan durabilitas tinggi.')
    },
    { property: 'og:image', content: '/assets/pintu/classic/card-pintu-ruangan-clean.png' },
    { property: 'og:type', content: 'product' }
  ],
})
</script>

<template>
  <div class="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-[#E62129] selection:text-white">
    <!-- 1. Breadcrumbs: Produk / Dekoratif / Pintu -->
    <PintuClassicBreadcrumb />

    <!-- 2. Two Main Sub-Category Cards: Pintu Ruangan & Pintu Kamar Mandi -->
    <PintuClassicCategoryGrid />

    <!-- 3. Gray Section Container with Project Banner and Expanding Cards -->
    <section class="w-full bg-[#F9F9F9]">
      <PintuClassicProjectBanner />
      <PintuClassicExpandingCards />
    </section>

    <!-- 4. Pre-Footer Banner: Membangun Negeri Bersama KENCANA (exact live site match) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.webp"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>
