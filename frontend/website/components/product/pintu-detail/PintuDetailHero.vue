<script setup lang="ts">
import { ref } from 'vue'
import { ChevronRight, ChevronLeft } from 'lucide-vue-next'
import type { DoorModel } from '~/types/pintu'

const props = defineProps<{
  title: string
  parentCategory: string
  category: string
  tagline: string
  heroBgImage: string
  models: DoorModel[]
  modelValue?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', id: string): void
}>()

const activeIndex = ref(props.models.length > 2 ? 2 : 0)

const selectModel = (index: number) => {
  activeIndex.value = index
  if (props.models[index]) {
    emit('update:modelValue', props.models[index].id)
  }
}

const prevModel = () => {
  if (activeIndex.value > 0) {
    selectModel(activeIndex.value - 1)
  } else {
    selectModel(props.models.length - 1)
  }
}

const nextModel = () => {
  if (activeIndex.value < props.models.length - 1) {
    selectModel(activeIndex.value + 1)
  } else {
    selectModel(0)
  }
}
</script>

<template>
  <header class="relative w-full overflow-hidden bg-slate-900 text-white pt-8 pb-14 md:pt-10 md:pb-20">
    <!-- Hero Background Image with Overlay -->
    <div
      class="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105"
      :style="{ backgroundImage: `url(${heroBgImage})` }"
      aria-hidden="true"
    />
    <div class="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/80" />

    <div class="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- 1. Breadcrumbs Matching Live Site -->
      <nav aria-label="Breadcrumb" class="mb-6">
        <ol class="flex items-center flex-wrap gap-2 text-xs sm:text-sm text-slate-300 font-medium">
          <li>
            <NuxtLink to="/produk" class="hover:text-white transition-colors">Produk</NuxtLink>
          </li>
          <li>
            <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
          </li>
          <li>
            <NuxtLink to="/produk-dekoratif" class="hover:text-white transition-colors">{{ category }}</NuxtLink>
          </li>
          <li>
            <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
          </li>
          <li>
            <NuxtLink to="/produk-sub-dekoratif-pintu-classic" class="hover:text-white transition-colors">
              {{ parentCategory }}
            </NuxtLink>
          </li>
          <li>
            <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
          </li>
          <li class="text-[#E31E24] font-bold" aria-current="page">
            {{ title }}
          </li>
        </ol>
      </nav>

      <!-- 2. Hero Content: Title, Tagline & Door Carousel -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <!-- Left Column: Title & Description -->
        <div class="lg:col-span-6 text-left">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E31E24]/20 border border-[#E31E24]/40 text-[#ff6b6b] text-xs font-semibold uppercase tracking-wider mb-4">
            KENCANA® Official Architectural
          </div>
          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4 drop-shadow-sm">
            {{ title }}
          </h1>
          <p class="text-base sm:text-lg text-slate-200 leading-relaxed font-normal mb-8 max-w-xl">
            {{ tagline }}
          </p>

          <!-- Selected Model Info Badge -->
          <div
            v-if="models[activeIndex]"
            class="p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 max-w-md"
          >
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs uppercase tracking-wider text-slate-300 font-semibold">Tipe Dipilih</span>
              <span
                v-if="models[activeIndex].tag"
                class="text-[11px] font-bold px-2 py-0.5 rounded bg-[#E31E24] text-white"
              >
                {{ models[activeIndex].tag }}
              </span>
            </div>
            <h3 class="text-xl font-bold text-white">{{ models[activeIndex].name }}</h3>
            <p class="text-xs text-slate-300 mt-1 leading-normal">{{ models[activeIndex].description }}</p>
          </div>
        </div>

        <!-- Right Column: Interactive Coverflow Showcase -->
        <div class="lg:col-span-6 relative">
          <!-- Carousel Navigation Controls -->
          <div class="flex items-center justify-between absolute -top-12 right-0 gap-2 z-20">
            <button
              type="button"
              @click="prevModel"
              class="p-2 rounded-full bg-black/40 hover:bg-[#E31E24] text-white border border-white/20 transition-colors"
              aria-label="Previous Model"
            >
              <ChevronLeft class="w-5 h-5" />
            </button>
            <span class="text-xs text-slate-300 font-medium px-2">
              {{ activeIndex + 1 }} / {{ models.length }}
            </span>
            <button
              type="button"
              @click="nextModel"
              class="p-2 rounded-full bg-black/40 hover:bg-[#E31E24] text-white border border-white/20 transition-colors"
              aria-label="Next Model"
            >
              <ChevronRight class="w-5 h-5" />
            </button>
          </div>

          <!-- Door Cards Showcase -->
          <div class="relative min-h-[360px] sm:min-h-[420px] flex items-center justify-center pt-6">
            <div class="flex items-end justify-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar py-4 px-2 w-full">
              <div
                v-for="(model, idx) in models"
                :key="model.id"
                @click="selectModel(idx)"
                class="group relative shrink-0 transition-all duration-300 cursor-pointer text-center"
                :class="[
                  idx === activeIndex
                    ? 'scale-105 z-20 opacity-100'
                    : 'scale-90 z-10 opacity-60 hover:opacity-90'
                ]"
              >
                <!-- Door Image Wrapper -->
                <div
                  class="relative w-[110px] sm:w-[130px] md:w-[145px] h-[240px] sm:h-[290px] md:h-[330px] rounded-xl overflow-hidden p-2 flex items-center justify-center transition-all duration-300"
                  :class="idx === activeIndex ? 'bg-white/15 ring-2 ring-[#E31E24] shadow-2xl backdrop-blur-sm' : 'bg-white/5 hover:bg-white/10'"
                >
                  <img
                    :src="model.image"
                    :alt="model.name"
                    class="h-full w-auto object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <!-- Model Name Tag -->
                <div class="mt-2 text-center">
                  <span
                    class="inline-block text-xs sm:text-sm font-bold tracking-tight transition-colors duration-200"
                    :class="idx === activeIndex ? 'text-[#ff6b6b]' : 'text-slate-300 group-hover:text-white'"
                  >
                    {{ model.name }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
