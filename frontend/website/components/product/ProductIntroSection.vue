<script setup lang="ts">
defineProps<{
  tagline: string
  description: string
}>()
</script>

<template>
  <section class="w-full bg-slate-50/50 py-10 sm:py-16 overflow-hidden">
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Tagline and Description with decorative texture background -->
      <div
        class="relative rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-12 bg-cover bg-center shadow-xs border border-slate-200/80 mb-10 text-center"
        style="background-image: url('/assets/img/Group-48096894-scaled.png');"
      >
        <div class="max-w-3xl mx-auto space-y-4">
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {{ tagline }}
          </h2>
          <p class="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
            {{ description }}
          </p>
        </div>
      </div>

      <!-- High-Resolution 3D Ceiling Panel Showcase Visual -->
      <div class="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg border border-slate-200/90 bg-white group">
        <img
          src="/assets/img/detil-produk-ceiling-3d.webp"
          alt="Detil Produk Ceiling 3D KENCANA"
          class="w-full h-auto object-cover transform group-hover:scale-[1.01] transition-transform duration-500 ease-out"
          loading="lazy"
        />
      </div>
    </div>
  </section>
</template>

