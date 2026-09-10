<script setup lang="ts">
defineProps<{
  tagline: string
  description: string
}>()
</script>

<template>
  <section class="w-full bg-white overflow-hidden">
    <!-- Intro Section: Centered Product Visual & Centered Typography (Matching Screenshot 2) -->
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-14 sm:pb-20 text-center">
      <!-- Centered Standing Product Visual -->
      <div class="flex justify-center items-center mb-8 sm:mb-10">
        <div class="relative max-w-sm sm:max-w-md lg:max-w-lg w-full flex justify-center">
          <img
            src="/assets/img/Group-48096894-scaled.png"
            alt="Sampel Panel Ceiling 3D KENCANA"
            class="w-auto max-h-[380px] sm:max-h-[460px] lg:max-h-[520px] object-contain drop-shadow-xl hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Centered Heading & Description -->
      <div class="max-w-2xl mx-auto space-y-3">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-[#1a2b49] tracking-tight leading-snug">
          Gunakan Produk Ceiling untuk <br class="hidden sm:inline" />
          Dekoratif Rumahmu
        </h2>
        <p class="text-sm sm:text-base text-slate-500 leading-relaxed font-normal">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- Full-Width 3-Card Installation Showcase Section on #F4F4F4 (Matching Screenshot 3) -->
    <div class="w-full bg-[#F4F4F4] py-10 sm:py-16">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-center">
        <div class="relative w-full max-w-5xl rounded-2xl sm:rounded-3xl overflow-hidden bg-transparent group">
          <img
            src="/assets/img/detil-produk-ceiling-3d.webp"
            alt="Detil Produk Ceiling 3D KENCANA"
            class="w-full h-auto object-contain mx-auto transition-transform duration-500"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </section>
</template>
