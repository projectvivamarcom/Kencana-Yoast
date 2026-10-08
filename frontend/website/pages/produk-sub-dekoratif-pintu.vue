<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { usePintuProduct } from '~/composables/usePintuProduct'
import PintuHero from '~/components/product/pintu/PintuHero.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import PintuOverview from '~/components/product/pintu/PintuOverview.vue'
import PintuRoomSection from '~/components/product/pintu/PintuRoomSection.vue'
import PintuBathroomSection from '~/components/product/pintu/PintuBathroomSection.vue'
import PintuVirtualTour from '~/components/product/pintu/PintuVirtualTour.vue'
import PintuHighlights from '~/components/product/pintu/PintuHighlights.vue'
import PintuCTA from '~/components/product/pintu/PintuCTA.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: [
    '/produk-sub-page-dekoratif-pintu',
    '/detail-produk-dekoratif-pintu',
    '/products/dekoratif-pintu',
    '/produk/dekoratif-pintu'
  ]
})

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  navSections,
  activeNavSection,
  keyMetrics,
  roomDoorModels,
  bathroomDoorModels,
  engineeringHighlights,
  activeRoomModel,
  activeBathroomModel,
  activeDoorSwing,
  isTechnicalDrawingOpen,
  currentModalImage,
  currentModalTitle,
  activeTourCategory,
  activeTourModel,
  activeTourHotspots,
  selectRoomModel,
  selectBathroomModel,
  selectTourCategory,
  selectTourModel,
  jumpToTour,
  setDoorSwing,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = usePintuProduct()

useHead({
  title: () => isEn.value
    ? 'Decorative Lightweight Steel Door Products - Kencana Lightweight Steel Expert'
    : 'Produk Dekoratif Pintu Baja Ringan - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content: () => isEn.value
        ? 'Decorative Sub-Products / KENCANA Doors. Modern minimalist room doors and 100% waterproof bathroom doors made from Aluminium-Zinc Coated Steel (BjLAS) ZINIUM G550 SNI 4096:2007. Termite proof, rot proof, 203 GPa modulus of elasticity, and zero warping for a lifetime.'
        : 'Produk Sub Dekoratif / Pintu KENCANA. Solusi pintu ruangan minimalis modern dan pintu kamar mandi tahan air 100% berbahan Baja Lapis Aluminium Seng (BjLAS) ZINIUM G550 SNI 4096:2007. Anti rayap, anti lapuk, modulus elastisitas 203 GPa, dan zero warping seumur hidup.'
    },
    {
      property: 'og:title',
      content: () => isEn.value
        ? 'Decorative Lightweight Steel Door Products - Kencana Lightweight Steel Expert'
        : 'Produk Dekoratif Pintu Baja Ringan - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content: () => isEn.value
        ? 'Architectural door innovation made from lightweight steel ZINIUM G550 SNI 4096:2007. Featuring 12 exclusive models of Room Doors and Bathroom Doors, waterproof, termite-proof, and sound-damped by KENCANA.'
        : 'Inovasi pintu arsitektural berbahan baja ringan ZINIUM G550 SNI 4096:2007. Menghadirkan 12 model eksklusif Pintu Ruangan dan Pintu Kamar Mandi tahan air, anti rayap, dan berperedam suara dari KENCANA.'
    },
    {
      property: 'og:image',
      content: '/assets/pintu/R-Calisto.webp'
    },
    {
      property: 'og:type',
      content: 'product'
    }
  ],
})
</script>

<template>
  <div class="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-red-600 selection:text-white">
    <!-- 1. Editorial Architectural Hero Section -->
    <PintuHero
      :metrics="keyMetrics"
    />

    <!-- 2. Sticky Section Navigation Capsule Bar -->
    <ProductStickyNav
      id="pintu-content"
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 3. Main Architectural Sections Container -->
    <main>
      <!-- Section A: Overview Kategori & Filosofi Material ZINIUM -->
      <PintuOverview />

      <!-- Section B: Pintu Ruangan KENCANA (6 Models Data-Driven) -->
      <PintuRoomSection
        :models="roomDoorModels"
        :active-model="activeRoomModel"
        :active-door-swing="activeDoorSwing"
        @select-model="selectRoomModel"
        @set-door-swing="setDoorSwing"
        @open-technical-drawing="openTechnicalDrawing('ruangan')"
        @view-in-room="(model) => jumpToTour('ruangan', model.id)"
      />

      <!-- Section C: Pintu Kamar Mandi KENCANA (6 Models Data-Driven) -->
      <PintuBathroomSection
        :models="bathroomDoorModels"
        :active-model="activeBathroomModel"
        :active-door-swing="activeDoorSwing"
        @select-model="selectBathroomModel"
        @set-door-swing="setDoorSwing"
        @open-technical-drawing="openTechnicalDrawing('kamar-mandi')"
        @view-in-room="(model) => jumpToTour('kamar-mandi', model.id)"
      />

      <!-- Section D: Virtual House Tour & In-Situ Showroom (12 Models) -->
      <PintuVirtualTour
        :room-models="roomDoorModels"
        :bathroom-models="bathroomDoorModels"
        :active-category="activeTourCategory"
        :active-model="activeTourModel"
        :hotspots="activeTourHotspots"
        @select-category="selectTourCategory"
        @select-model="selectTourModel"
        @open-technical-drawing="(cat) => openTechnicalDrawing(cat)"
      />

      <!-- Section E: 4 Engineering Highlights & Jaminan Mutu SNI -->
      <PintuHighlights
        :highlights="engineeringHighlights"
      />

      <!-- Section F: Closing Corporate Consultation CTA -->
      <PintuCTA />
    </main>

    <!-- 4. Pre-Footer Banner: Membangun Negeri Bersama Kencana -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 5. Lightbox Modal: Gambar Teknis & Blueprint Potongan Kusen -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="currentModalImage"
      :title="currentModalTitle"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
