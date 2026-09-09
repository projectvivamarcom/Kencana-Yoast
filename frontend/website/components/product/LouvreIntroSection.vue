<script setup lang="ts">
defineProps<{
  heading: string
  description: string
  sideImage: string
  showcaseImageDesktop: string
  showcaseImageMobile: string
}>()
</script>

<template>
  <section class="w-full bg-white overflow-hidden">
    <!-- Intro Banner: Heading, Description, and Standing Louvre Model -->
    <div class="relative w-full min-h-[500px] lg:min-h-[640px] xl:min-h-[750px] flex items-center bg-[#fcfcfc] border-b border-slate-100">
      <div class="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <!-- Left: Product Typography -->
        <div class="lg:col-span-6 space-y-4 sm:space-y-6 text-center lg:text-left z-10">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-xs font-bold text-red-600 tracking-wide uppercase">
            <span>Dekoratif Eksterior & Interior</span>
          </div>
          <h2 class="text-3xl sm:text-4xl lg:text-5xl font-black text-[#262626] tracking-tight">
            {{ heading }}
          </h2>
          <p class="text-base sm:text-lg text-[#696969] leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
            {{ description }}
          </p>
          <div class="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
            <div class="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-700">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              Sirkulasi Udara Alami
            </div>
            <div class="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-700">
              <span class="w-2 h-2 rounded-full bg-red-500"></span>
              Anti Tampias Hujan
            </div>
          </div>
        </div>

        <!-- Right: Standing Louvre 3D Visual -->
        <div class="lg:col-span-6 flex justify-center items-center relative z-10">
          <div class="relative max-w-md lg:max-w-lg xl:max-w-xl w-full flex justify-center">
            <img
              :src="sideImage"
              :alt="`Produk ${heading} KENCANA`"
              class="w-auto max-h-[420px] sm:max-h-[500px] lg:max-h-[580px] object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Full-Width Installation Showcase Section -->
    <div class="w-full bg-[#F4F4F4] py-8 sm:py-12 lg:py-16">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl bg-white border border-slate-200/80 group">
          <!-- Desktop & Laptop Image -->
          <img
            :src="showcaseImageDesktop"
            :alt="`Aplikasi Pemasangan ${heading} KENCANA`"
            class="hidden sm:block w-full h-auto object-cover transform group-hover:scale-[1.01] transition-transform duration-500"
            loading="lazy"
          />
          <!-- Mobile Image -->
          <img
            :src="showcaseImageMobile"
            :alt="`Aplikasi Pemasangan ${heading} KENCANA`"
            class="block sm:hidden w-full h-auto object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </section>
</template>
