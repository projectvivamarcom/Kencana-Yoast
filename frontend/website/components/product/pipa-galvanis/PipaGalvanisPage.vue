<script setup lang="ts">
import PipaGalvanisHero from './PipaGalvanisHero.vue'
import PipaGalvanisVariants from './PipaGalvanisVariants.vue'
import PipaGalvanisSpecifications from './PipaGalvanisSpecifications.vue'
import PipaGalvanisFeatures from './PipaGalvanisFeatures.vue'
import PipaGalvanisAccessories from './PipaGalvanisAccessories.vue'
import PipaGalvanisInstallation from './PipaGalvanisInstallation.vue'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { seoData } = usePipaGalvanisProduct()

useHead({
  title: seoData.title,
  link: [
    { rel: 'canonical', href: seoData.canonical }
  ]
})

useSeoMeta({
  title: seoData.title,
  description: seoData.description,
  ogTitle: seoData.title,
  ogDescription: seoData.description,
  ogUrl: seoData.canonical,
  ogImage: seoData.ogImage,
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: 'id_ID',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <div class="pipa-galvanis-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Hero Banner -->
    <PipaGalvanisHero />

    <!-- Interactive Dimension Selector -->
    <PipaGalvanisVariants />

    <!-- Technical Specifications & Cross Section -->
    <PipaGalvanisSpecifications />

    <!-- 4 Core Pillars / Features -->
    <PipaGalvanisFeatures />

    <!-- Compatible Accessories -->
    <PipaGalvanisAccessories />

    <!-- Fabrication & Applications Guide -->
    <PipaGalvanisInstallation />

    <!-- Pre-Footer Banner Matching Live Site -->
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

