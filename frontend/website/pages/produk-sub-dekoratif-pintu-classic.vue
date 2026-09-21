<script setup lang="ts">
import PintuClassicBreadcrumb from '~/components/product/pintu-classic/PintuClassicBreadcrumb.vue'
import PintuClassicCategoryGrid from '~/components/product/pintu-classic/PintuClassicCategoryGrid.vue'
import PintuClassicProjectBanner from '~/components/product/pintu-classic/PintuClassicProjectBanner.vue'
import PintuClassicExpandingCards from '~/components/product/pintu-classic/PintuClassicExpandingCards.vue'

definePageMeta({
  alias: [
    '/produk-sub-dekoratif-pintu-original',
    '/produk-sub-dekoratif-pintu-live',
    '/produk-pintu-classic'
  ]
})

useHead({
  title: 'Pintu - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Dekoratif / Pintu. Pintu Ruangan dan Pintu Kamar Mandi KENCANA® karya anak bangsa dengan estetika dan durabilitas tinggi.'
    },
    { property: 'og:title', content: 'Pintu - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'Pintu Ruangan dan Pintu Kamar Mandi KENCANA® karya anak bangsa dengan estetika dan durabilitas tinggi.'
    },
    { property: 'og:image', content: '/assets/pintu/classic/card-pintu-ruangan-clean.png' },
    { property: 'og:type', content: 'product' }
  ],
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/produk-sub-dekoratif-pintu/' }
  ]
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
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>
