<script setup lang="ts">
// Classic Breadcrumbs matching live website Elementor structure
</script>

<template>
  <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-12 pt-28 md:pt-32 pb-4 md:pb-8">
    <nav aria-label="Breadcrumb" class="font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-medium text-[#E62129]">
      <NuxtLink to="/produk" class="hover:text-black transition-colors duration-200">
        Produk
      </NuxtLink>
      <span class="mx-1 text-[#E62129]">/</span>
      <NuxtLink to="/produk-dekoratif" class="hover:text-black transition-colors duration-200">
        Dekoratif
      </NuxtLink>
      <span class="mx-1 text-[#E62129]">/</span>
      <span class="font-bold text-[#E62129]"> Pintu</span>
    </nav>
  </div>
</template>
