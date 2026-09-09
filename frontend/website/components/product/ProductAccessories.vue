<script setup lang="ts">
defineProps<{
  accessoriesCeilingImage: string
  accessoriesPenunjangImage: string
}>()
</script>

<template>
  <div id="Tipe" class="scroll-mt-28"></div>
  <section id="Aksesoris&Penunjang" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-6 sm:space-y-8">
      <!-- Section Title -->
      <div class="border-b-2 border-red-600 pb-3 flex items-center justify-between">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Aksesoris &amp; Penunjang
        </h2>
        <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
          Kelengkapan Sistem
        </span>
      </div>

      <!-- Accessories Grid (2 Cards Side-by-Side) -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        <!-- Aksesoris Utama Ceiling -->
        <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col">
          <div class="mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900">
              Aksesoris Ceiling
            </h3>
            <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              Profil Utama
            </span>
          </div>
          <div class="w-full flex-1 flex items-center justify-center bg-slate-50/50 rounded-xl p-2 sm:p-4 overflow-hidden">
            <img
              :src="accessoriesCeilingImage"
              alt="Aksesoris Ceiling KENCANA"
              class="w-full max-w-md h-auto object-contain hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Aksesoris Penunjang & Rangka -->
        <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col">
          <div class="mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900">
              Aksesoris Penunjang
            </h3>
            <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              Fiksasi &amp; Sudut
            </span>
          </div>
          <div class="w-full flex-1 flex items-center justify-center bg-slate-50/50 rounded-xl p-2 sm:p-4 overflow-hidden">
            <img
              :src="accessoriesPenunjangImage"
              alt="Aksesoris Penunjang Ceiling KENCANA"
              class="w-full max-w-md h-auto object-contain hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

