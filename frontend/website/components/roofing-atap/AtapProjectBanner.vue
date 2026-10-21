<script setup lang="ts">
import { useRoofingAtapProducts } from '~/composables/useRoofingAtapProducts'

const { preFooterBanner } = useRoofingAtapProducts()
</script>

<template>
  <div class="w-full">
    <!-- Official Pre-Footer Banner (Full Bleed edge-to-edge, zero gaps) -->
    <section data-reveal="fade-up" class="w-full overflow-hidden leading-none select-none">
      <img
        :src="preFooterBanner.image"
        :alt="preFooterBanner.alt"
        class="w-full h-auto block select-none"
        loading="lazy"
      />
    </section>
  </div>
</template>
