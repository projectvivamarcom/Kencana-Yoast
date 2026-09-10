<script setup lang="ts">
defineProps<{
  tagline?: string
  description: string
}>()
</script>

<template>
  <section class="w-full overflow-hidden">
    <!-- Intro Section: Centered Product Visual & Centered Typography -->
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-12 sm:pb-20 text-center">
      <!-- Centered Standing Product Visual (no card/box/background) -->
      <div class="flex justify-center items-center mb-8 sm:mb-10">
        <img
          src="/assets/img/Group-48096894-scaled.png"
          alt="Sampel Panel Ceiling 3D KENCANA"
          class="w-auto h-[320px] sm:h-[460px] md:h-[560px] lg:h-[680px] object-contain drop-shadow-xl transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
      </div>

      <!-- Centered Heading & Description -->
      <div class="max-w-2xl mx-auto space-y-3 px-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#1a2b49] tracking-tight leading-snug">
          Gunakan Produk Ceiling untuk <br class="hidden sm:inline" />
          Dekoratif Rumahmu
        </h2>
        <p class="text-sm sm:text-base text-slate-500 leading-relaxed font-normal">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- Full-Width Installation Showcase Section -->
    <div class="w-full bg-[#F4F4F4] py-8 sm:py-12 lg:py-16">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-center">
        <div class="relative w-full max-w-5xl rounded-2xl sm:rounded-3xl overflow-hidden bg-transparent">
          <img
            src="/assets/img/detil-produk-ceiling-3d.webp"
            alt="Detil Produk Ceiling 3D KENCANA"
            class="w-full h-auto object-contain mx-auto"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </section>
</template>