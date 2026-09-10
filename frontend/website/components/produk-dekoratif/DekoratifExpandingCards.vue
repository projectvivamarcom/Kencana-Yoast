<script setup lang="ts">
import { ref } from 'vue'
import { Map, Warehouse, DoorClosed, AlignJustify, ArrowRight } from 'lucide-vue-next'
import { useDekoratifProducts } from '~/composables/useDekoratifProducts'

const { projectItems } = useDekoratifProducts()
const activeId = ref('ceiling')

const selectCard = (id: string) => {
  activeId.value = id
}
</script>

<template>
  <section class="w-full bg-[#F9F9F9] py-8 sm:py-12 lg:py-16">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      
      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div class="hidden lg:flex flex-row items-center justify-center gap-[19px] w-full min-h-[441px]">
        <div
          v-for="item in projectItems"
          :key="item.id"
          :id="'card-' + item.id"
          @click="selectCard(item.id)"
          @mouseenter="selectCard(item.id)"
          class="relative h-[441px] rounded-[30px] overflow-hidden cursor-pointer bg-cover bg-center transition-all duration-700 ease-[cubic-bezier(0.05,0.61,0.41,0.95)]"
          :class="[
            activeId === item.id 
              ? 'flex-1 max-w-[560px] shadow-2xl ring-2 ring-red-500/20' 
              : 'w-[107px] min-w-[107px] flex-none hover:opacity-95 shadow-md'
          ]"
          :style="{ backgroundImage: `url(${item.image})` }"
        >
          <!-- Gradient Shadow Overlay -->
          <div 
            class="absolute inset-0 transition-opacity duration-700"
            :class="activeId === item.id ? 'bg-gradient-to-t from-black/90 via-black/45 to-black/10' : 'bg-gradient-to-t from-black/85 via-black/50 to-black/25'"
          />

          <!-- ACTIVE CARD CONTENT -->
          <div 
            v-if="activeId === item.id"
            class="relative z-10 w-full h-full p-6 flex flex-col justify-end items-center text-center animate-fadeIn"
          >
            <!-- Circular Red Icon -->
            <div class="w-8 h-8 rounded-full bg-[#DF0808] text-white flex items-center justify-center mb-3 shadow-md shadow-red-900/30">
              <Map v-if="item.icon === 'map'" class="w-4 h-4" />
              <Warehouse v-else-if="item.icon === 'warehouse'" class="w-4 h-4" />
              <DoorClosed v-else-if="item.icon === 'door'" class="w-4 h-4" />
              <AlignJustify v-else-if="item.icon === 'bars'" class="w-4 h-4" />
            </div>

            <!-- Title -->
            <h3 class="text-white font-bold text-xl sm:text-2xl tracking-tight mb-2">
              {{ item.title }}
            </h3>

            <!-- Description -->
            <p class="text-white/90 text-xs sm:text-[13px] leading-relaxed max-w-[340px] mb-5 font-normal">
              {{ item.description }}
            </p>

            <!-- Link Button -->
            <NuxtLink
              :to="item.href"
              class="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#BC0000] hover:bg-red-700 text-white text-xs font-semibold shadow-lg hover:shadow-red-600/30 transition-all duration-300 transform hover:scale-105"
            >
              <span>Lihat Selengkapnya</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>

          <!-- INACTIVE CARD RIBBON -->
          <div 
            v-else
            class="relative z-10 w-full h-full py-8 px-2 flex flex-col justify-between items-center select-none"
          >
            <!-- Vertical Text -->
            <div class="flex-1 flex items-center justify-center">
              <span 
                class="text-white font-bold text-base tracking-wide whitespace-nowrap"
                style="writing-mode: vertical-rl; transform: rotate(180deg);"
              >
                {{ item.title }}
              </span>
            </div>

            <!-- Bottom Small Red Icon -->
            <div class="w-6 h-6 rounded-full bg-[#DF0808] text-white flex items-center justify-center shadow-xs mt-4">
              <Map v-if="item.icon === 'map'" class="w-3 h-3" />
              <Warehouse v-else-if="item.icon === 'warehouse'" class="w-3 h-3" />
              <DoorClosed v-else-if="item.icon === 'door'" class="w-3 h-3" />
              <AlignJustify v-else-if="item.icon === 'bars'" class="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile / Tablet Interactive Stack (Visible on < lg) -->
      <div class="lg:hidden flex flex-col space-y-4 w-full">
        <div
          v-for="item in projectItems"
          :key="item.id"
          @click="selectCard(item.id)"
          class="relative rounded-[24px] overflow-hidden bg-cover bg-center transition-all duration-500 shadow-md"
          :class="activeId === item.id ? 'min-h-[280px] ring-2 ring-red-500' : 'min-h-[120px]'"
          :style="{ backgroundImage: `url(${item.image})` }"
        >
          <!-- Gradient Overlay -->
          <div 
            class="absolute inset-0 transition-opacity duration-300"
            :class="activeId === item.id ? 'bg-gradient-to-t from-black/95 via-black/60 to-black/30' : 'bg-gradient-to-r from-black/85 via-black/60 to-black/30'"
          />

          <!-- Mobile Content -->
          <div class="relative z-10 p-5 flex flex-col justify-between h-full">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-[#DF0808] text-white flex items-center justify-center shadow-sm shrink-0">
                  <Map v-if="item.icon === 'map'" class="w-4 h-4" />
                  <Warehouse v-else-if="item.icon === 'warehouse'" class="w-4 h-4" />
                  <DoorClosed v-else-if="item.icon === 'door'" class="w-4 h-4" />
                  <AlignJustify v-else-if="item.icon === 'bars'" class="w-4 h-4" />
                </div>
                <h3 class="text-white font-bold text-lg tracking-tight">
                  {{ item.title }}
                </h3>
              </div>
              
              <span class="text-xs text-white/60 font-medium">
                {{ activeId === item.id ? 'Buka' : 'Detail' }}
              </span>
            </div>

            <!-- Expanded Section on Mobile -->
            <div v-if="activeId === item.id" class="mt-4 pt-3 border-t border-white/10 animate-fadeIn">
              <p class="text-white/90 text-xs sm:text-sm leading-relaxed mb-4">
                {{ item.description }}
              </p>
              <NuxtLink
                :to="item.href"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#BC0000] text-white text-xs font-semibold shadow-md"
              >
                <span>Lihat Selengkapnya</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

    </div>
  </section>
</template>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
