<script setup lang="ts">
import { useRoofingAksesorisProducts } from '~/composables/useRoofingAksesorisProducts'

const { preFooterBanner } = useRoofingAksesorisProducts()
</script>

<template>
  <div class="w-full">
    <!-- Official Pre-Footer Banner (Full Bleed edge-to-edge, zero gaps) -->
    <section class="w-full overflow-hidden leading-none select-none">
      <img
        :src="preFooterBanner.image"
        :alt="preFooterBanner.alt"
        class="w-full h-auto block select-none"
        loading="lazy"
      />
    </section>
  </div>
</template>
