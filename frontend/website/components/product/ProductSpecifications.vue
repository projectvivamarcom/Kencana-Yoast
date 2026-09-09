<script setup lang="ts">
defineProps<{
  specDiagramImage: string
  specTableImage: string
}>()
</script>

<template>
  <section id="Spesifikasi" class="w-full py-12 sm:py-16 scroll-mt-28">
    <div class="space-y-6 sm:space-y-8">
      <!-- Section Title -->
      <div class="border-b-2 border-red-600 pb-3 flex items-center justify-between">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Spesifikasi
        </h2>
        <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
          Standar KENCANA
        </span>
      </div>

      <!-- Specifications Visual & Drawing Cards -->
      <div class="grid grid-cols-1 gap-6">
        <!-- Technical Cross Section Diagram -->
        <div class="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow duration-300">
          <div class="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Diagram Potongan Profil
          </div>
          <div class="w-full overflow-hidden flex items-center justify-center bg-slate-50/50 rounded-xl p-2 sm:p-4">
            <img
              :src="specDiagramImage"
              alt="Diagram Profil Ceiling 3D KENCANA"
              class="w-full max-w-4xl h-auto object-contain"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Technical Specification Table & Properties -->
        <div class="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow duration-300">
          <div class="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Tabel Dimensi &amp; Karakteristik Teknis
          </div>
          <div class="w-full overflow-hidden flex items-center justify-center bg-white rounded-xl p-1 sm:p-3">
            <img
              :src="specTableImage"
              alt="Tabel Spesifikasi Teknis Ceiling 3D KENCANA"
              class="w-full max-w-3xl h-auto object-contain"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

