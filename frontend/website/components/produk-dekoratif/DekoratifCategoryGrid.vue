<script setup lang="ts">
import { computed } from 'vue'
import { ExternalLink } from 'lucide-vue-next'
import { useDekoratifProducts } from '~/composables/useDekoratifProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
const { categoryCards } = useDekoratifProducts()
</script>

<template>
  <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16">
    <!-- Breadcrumb -->
    <div class="mb-6 sm:mb-8">
      <nav class="text-sm sm:text-base font-normal tracking-wide" :aria-label="isEn ? 'Breadcrumb' : 'Breadcrumb'">
        <NuxtLink to="/produk" class="text-red-600 hover:text-red-700 transition-colors font-semibold">
          {{ isEn ? 'Products' : 'Produk' }}
        </NuxtLink>
        <span class="mx-2 text-slate-400">/</span>
        <strong class="text-slate-900 font-extrabold">{{ isEn ? 'Decorative' : 'Dekoratif' }}</strong>
      </nav>
    </div>

    <!-- 4 Category Cards Grid (2 Columns on Mobile, 4 Columns on Desktop) -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
      <NuxtLink
        v-for="card in categoryCards"
        :key="card.id"
        :to="card.href"
        class="group relative block w-full rounded-2xl sm:rounded-[20px] overflow-hidden bg-[#f7f8f9] shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
      >
        <!-- Card Graphic Image -->
        <img
          :src="card.image"
          :alt="card.alt"
          class="w-full h-auto aspect-[3/4] object-contain block transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          loading="lazy"
        />

        <!-- Top Right External Link Icon -->
        <div class="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-10 text-slate-500 group-hover:text-red-600 transition-colors p-1">
          <ExternalLink class="w-3.5 h-3.5 sm:w-5 sm:h-5" />
        </div>

        <span class="sr-only">{{ card.title }}</span>
      </NuxtLink>
    </div>
  </section>
</template>