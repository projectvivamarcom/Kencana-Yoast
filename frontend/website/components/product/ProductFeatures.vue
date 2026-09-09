<script setup lang="ts">
defineProps<{
  featuresGraphicImage: string
}>()
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-6 sm:space-y-8">
      <!-- Section Title -->
      <div class="border-b-2 border-red-600 pb-3 flex items-center justify-between">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Fitur &amp; Keunggulan
        </h2>
        <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
          Kualitas SNI
        </span>
      </div>

      <!-- Features Infographic Graphic Card -->
      <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow duration-300">
        <div class="w-full overflow-hidden flex items-center justify-center bg-white rounded-xl">
          <img
            :src="featuresGraphicImage"
            alt="Fitur dan Keunggulan Ceiling 3D KENCANA"
            class="w-full max-w-5xl h-auto object-contain"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </section>
</template>

