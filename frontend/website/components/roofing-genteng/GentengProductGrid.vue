<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, ArrowUpRight, X } from 'lucide-vue-next'
import { useRoofingGentengProducts, type GentengCategory } from '~/composables/useRoofingGentengProducts'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { locale } = useI18n()
const { filterCategories, gentengProducts } = useRoofingGentengProducts()

const activeCategory = ref<GentengCategory>('all')
const searchQuery = ref('')

const filteredProducts = computed(() => {
  return gentengProducts.value.filter((product) => {
    const matchesCategory =
      activeCategory.value === 'all' || product.category === activeCategory.value

    const query = searchQuery.value.trim().toLowerCase()
    const matchesSearch =
      query === '' ||
      product.name.toLowerCase().includes(query) ||
      translateProductText(product.name, 'en').toLowerCase().includes(query) ||
      translateProductText(product.name, 'id').toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.specs.some(s => s.toLowerCase().includes(query))

    return matchesCategory && matchesSearch
  })
})

const clearSearch = () => {
  searchQuery.value = ''
}
</script>

<template>
  <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
    <!-- Filter & Search Bar -->
    <div data-reveal="fade-up" class="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 mb-8 sm:mb-10">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <!-- Filter Tabs -->
        <div class="flex flex-wrap items-center gap-2" style="flex: 1 1 0%; min-width: 0;" role="tablist">
          <button
            v-for="cat in filterCategories"
            :key="cat.id"
            role="tab"
            :aria-selected="activeCategory === cat.id"
            class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
            :class="[
              activeCategory === cat.id
                ? 'bg-[#E31E24] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            ]"
            @click="activeCategory = cat.id"
          >
            {{ cat.label }}
          </button>
        </div>

        <!-- Search Input -->
        <div class="relative w-full" style="max-width: 280px; flex-shrink: 0;">
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="locale === 'en' ? 'Search metal tiles (e.g. Cakra, Rocky)...' : 'Cari tipe genteng (e.g. Cakra, Rocky)...'"
            class="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#E31E24] focus:bg-white transition-all"
            :aria-label="locale === 'en' ? 'Search metal tile' : 'Cari tipe genteng'"
          />
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <button
            v-if="searchQuery"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            :aria-label="locale === 'en' ? 'Reset search' : 'Reset pencarian'"
            @click="clearSearch"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <!-- Result Counter -->
      <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div>
          {{ locale === 'en' ? 'Showing' : 'Menampilkan' }} <span class="font-bold text-slate-900">{{ filteredProducts.length }}</span> {{ locale === 'en' ? 'metal tile models' : 'model genteng' }}
          <span v-if="activeCategory !== 'all'"> {{ locale === 'en' ? 'in category' : 'pada kategori' }} <span class="font-bold text-[#E31E24]">{{ filterCategories.find(c => c.id === activeCategory)?.label }}</span></span>
          <span v-if="searchQuery"> {{ locale === 'en' ? 'with keyword' : 'dengan kata kunci' }} "<span class="font-bold text-slate-900">{{ searchQuery }}</span>"</span>
        </div>
        <button
          v-if="activeCategory !== 'all' || searchQuery"
          class="text-[#E31E24] hover:underline font-semibold cursor-pointer"
          @click="activeCategory = 'all'; clearSearch()"
        >
          {{ locale === 'en' ? 'Reset Filters' : 'Reset Filter' }}
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-if="filteredProducts.length === 0"
      class="text-center py-16 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-300"
    >
      <div class="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center mx-auto mb-3 text-slate-500">
        <Search class="w-6 h-6" />
      </div>
      <h3 class="text-base font-bold text-slate-900 mb-1">
        {{ locale === 'en' ? 'Metal Tile Model Not Found' : 'Model Genteng Tidak Ditemukan' }}
      </h3>
      <p class="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mb-4">
        {{ locale === 'en' ? 'No metal tile products match your search keyword or selected filter. Please try another filter.' : 'Tidak ada produk genteng yang sesuai dengan kata kunci atau filter yang Anda pilih. Silakan coba filter lainnya.' }}
      </p>
      <button
        class="px-4 py-2 bg-[#E31E24] text-white text-xs sm:text-sm font-semibold rounded-full hover:bg-red-700 transition-colors cursor-pointer"
        @click="activeCategory = 'all'; clearSearch()"
      >
        {{ locale === 'en' ? 'Show All Metal Tiles' : 'Tampilkan Semua Genteng' }}
      </button>
    </div>

    <!-- Product Grid: 4 columns on large screens, 2 columns on tablet/mobile -->
    <div
      v-else
      data-reveal-group="fade-up"
      data-reveal-stagger="60"
      class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6"
    >
      <NuxtLink
        v-for="product in filteredProducts"
        :key="product.id"
        :to="product.href"
        class="group relative bg-[#F7F8FA] rounded-xl sm:rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
      >
        <!-- Image Container with Proportional Centered 3D Render -->
        <div class="relative w-full aspect-[16/10] bg-gradient-to-b from-white to-slate-50/70 p-2.5 sm:p-4 flex items-center justify-center overflow-hidden border-b border-slate-100">
          <img
            :src="product.image"
            :alt="translateProductText(product.name, locale)"
            class="w-auto h-auto max-w-[92%] max-h-[88%] object-contain drop-shadow-md transition-all duration-500 group-hover:scale-108 group-hover:-translate-y-1"
            loading="lazy"
          />
          <!-- Top Action Icon -->
          <div class="absolute top-2 right-2 sm:top-3 sm:right-3 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center text-slate-600 group-hover:bg-[#E31E24] group-hover:text-white transition-all duration-300">
            <ArrowUpRight class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>

        <!-- Content Details -->
        <div class="p-3 sm:p-5">
          <h3 class="text-xs sm:text-lg font-normal text-slate-900 group-hover:text-[#E31E24] transition-colors leading-snug line-clamp-1">
            {{ translateProductText(product.name, locale) }}
          </h3>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
