<script setup lang="ts">
import type { DoorModel } from '~/types/pintu'

defineProps<{
  typesBanner: string
  models: DoorModel[]
  categoryName: string
}>()

const emit = defineEmits<{
  (e: 'selectModel', model: DoorModel): void
}>()
</script>

<template>
  <section id="Tipe" class="w-full py-12 md:py-16 scroll-mt-24 border-t border-slate-100">
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="flex items-center gap-3 mb-6">
        <span class="w-2.5 h-8 rounded-full bg-[#E31E24]" />
        <div>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Tipe {{ categoryName }}
          </h2>
          <p class="text-sm text-slate-500 mt-0.5">
            Pilihan varian model pintu arsitektural berbahan baja ringan KENCANA.
          </p>
        </div>
      </div>

      <!-- 1. Official Elementor Type Infographic Banner (100% Matching Live Site) -->
      <div data-reveal="fade-up" data-reveal-delay="90" class="w-full rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white mb-10 transition-shadow hover:shadow-md">
        <img
          :src="typesBanner"
          :alt="`Varian Tipe ${categoryName}`"
          class="w-full h-auto object-cover block"
          loading="lazy"
        />
      </div>

      <!-- 2. High-Res Interactive Model Grid -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
        <div
          v-for="model in models"
          :key="model.id"
          @click="emit('selectModel', model)"
          class="group relative flex flex-col justify-between p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#E31E24] shadow-xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer"
        >
          <!-- Badge -->
          <div v-if="model.tag" class="self-start mb-2">
            <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-[#E31E24] border border-red-100">
              {{ model.tag }}
            </span>
          </div>
          <div v-else class="h-5 mb-2" />

          <!-- Door Visual -->
          <div class="relative w-full h-[180px] sm:h-[220px] flex items-center justify-center p-2 bg-slate-50/70 rounded-xl group-hover:bg-red-50/20 transition-colors">
            <img
              :src="model.image"
              :alt="model.name"
              class="max-h-full max-w-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          </div>

          <!-- Model Info -->
          <div class="mt-3 text-center">
            <h3 class="text-base font-normal text-slate-900 group-hover:text-[#E31E24] transition-colors">
              {{ model.name }}
            </h3>
            <p class="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              {{ model.description }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
