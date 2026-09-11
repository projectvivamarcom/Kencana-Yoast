<script setup lang="ts">
// Refrensi Proyek Banner matching Mask-group-1.png on live website
</script>

<template>
  <div class="w-full flex justify-center pt-12 pb-6 px-4 sm:px-6">
    <div
      class="project-banner group relative w-full lg:w-[75%] max-w-[1080px] overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-[0px_0px_10px_0px_rgba(0,0,0,0.5)] flex items-center justify-center"
    >
      <NuxtLink
        to="/proyek"
        class="relative z-10 font-['Plus_Jakarta_Sans',sans-serif] text-[28px] sm:text-[34px] md:text-[40px] font-normal text-white hover:text-[#E62129] transition-colors duration-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]"
      >
        Refrensi Proyek
      </NuxtLink>

      <NuxtLink to="/proyek" class="absolute inset-0 z-0" aria-label="Lihat Refrensi Proyek" />
    </div>
  </div>
</template>

<style scoped>
.project-banner {
  aspect-ratio: 1080 / 298;
  min-height: 180px;
  border-top-left-radius: 34px;
  border-top-right-radius: 37px;
  border-bottom-left-radius: 0px;
  border-bottom-right-radius: 0px;
  background-image: url('/assets/pintu/classic/banner-refrensi-proyek.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
}

@media (min-width: 768px) {
  .project-banner {
    min-height: 283px;
  }
}
</style>
