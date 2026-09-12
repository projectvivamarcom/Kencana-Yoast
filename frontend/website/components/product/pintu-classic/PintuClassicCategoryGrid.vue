<script setup lang="ts">
// 2 Main Sub-Category Cards matching live website Group-48096564 assets
const categories = [
  {
    id: 'ruangan',
    title: 'Pintu Ruangan',
    bgImage: '/assets/pintu/classic/card-pintu-ruangan.png',
    link: '/detail-produk-dekoratif-pintu-ruangan/',
    external: false
  },
  {
    id: 'kamar-mandi',
    title: 'Pintu Kamar Mandi',
    bgImage: '/assets/pintu/classic/card-pintu-kamar-mandi.png',
    link: '/produk-sub-page-dekoratif-pintu-km/',
    external: false
  }
]
</script>

<template>
  <section class="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-16 pb-14 md:pb-20">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-[75px] justify-center items-center">
      <div
        v-for="cat in categories"
        :key="cat.id"
        class="category-card group relative rounded-[20px] overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-[0px_0px_10px_0px_rgba(0,0,0,0.5)] bg-no-repeat bg-contain bg-center"
        :style="{
          backgroundImage: `url(${cat.bgImage})`,
          backgroundSize: '100% 100%'
        }"
      >
        <!-- Card ratio container (350px min height on desktop, 203px on mobile) -->
        <div class="w-full min-h-[203px] sm:min-h-[260px] md:min-h-[320px] lg:min-h-[350px] p-5 flex flex-col justify-between">
          <!-- Top Right External Link Icon Button -->
          <div class="flex justify-end">
            <NuxtLink
              :to="cat.link"
              :aria-label="cat.title"
              class="inline-flex items-center justify-center p-2 text-[#505050] hover:text-[#FF0000] transition-colors duration-200"
            >
              <svg
                class="w-5 h-5 sm:w-6 sm:h-6 fill-current"
                viewBox="0 0 512 512"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M432,320H400a16,16,0,0,0-16,16V448H64V128H208a16,16,0,0,0,16-16V80a16,16,0,0,0-16-16H48A48,48,0,0,0,0,112V464a48,48,0,0,0,48,48H400a48,48,0,0,0,48-48V336A16,16,0,0,0,432,320ZM488,0h-128c-21.37,0-32.05,25.91-17,41l35.73,35.73L135,320.37a24,24,0,0,0,0,34L157.67,377a24,24,0,0,0,34,0L435.28,133.32,471,169c15,15,41,4.5,41-17V24A24,24,0,0,0,488,0Z" />
              </svg>
            </NuxtLink>
          </div>

          <!-- Clickable overlay linking to category -->
          <NuxtLink :to="cat.link" class="absolute inset-0 z-10" :aria-label="cat.title" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.category-card {
  aspect-ratio: 540 / 350;
  min-height: 203px;
}
@media (min-width: 768px) {
  .category-card {
    min-height: 350px;
  }
}
</style>
