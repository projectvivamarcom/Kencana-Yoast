<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, X, ArrowUpRight, Check, ArrowRight } from 'lucide-vue-next'
import { useRoofingAksesorisProducts, type AksesorisCategory } from '~/composables/useRoofingAksesorisProducts'

const { filterCategories, aksesorisProducts } = useRoofingAksesorisProducts()

const activeCategory = ref<AksesorisCategory>('all')
const searchQuery = ref('')

const filteredProducts = computed(() => {
  return aksesorisProducts.filter((product) => {
    const matchCategory = activeCategory.value === 'all' || product.category === activeCategory.value
    const query = searchQuery.value.toLowerCase().trim()
    const matchSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.modelTag.toLowerCase().includes(query) ||
      product.specs.some(s => s.toLowerCase().includes(query))

    return matchCategory && matchSearch
  })
})

const clearSearch = () => {
  searchQuery.value = ''
}
</script>

<template>
  <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
    <!-- Filter & Search Toolbar Container -->
    <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-xs mb-8">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <!-- Category Filter Tabs -->
        <div
          class="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none"
          style="flex: 1 1 0%; min-width: 0;"
          role="tablist"
          aria-label="Filter kategori aksesoris roofing"
        >
          <button
            v-for="cat in filterCategories"
            :key="cat.id"
            role="tab"
            :aria-selected="activeCategory === cat.id"
            class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer"
            :class="[
              activeCategory === cat.id
                ? 'bg-kencana-red text-white shadow-xs'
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
            placeholder="Cari aksesoris (e.g. Nok, Turbin)..."
            class="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-kencana-red focus:bg-white transition-all"
            aria-label="Cari produk aksesoris"
          />
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <button
            v-if="searchQuery"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label="Reset pencarian"
            @click="clearSearch"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <!-- Result Counter -->
      <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div>
          Menampilkan <span class="font-bold text-slate-900">{{ filteredProducts.length }}</span> model aksesoris
          <span v-if="activeCategory !== 'all'"> pada kategori <span class="font-bold text-kencana-red">{{ filterCategories.find(c => c.id === activeCategory)?.label }}</span></span>
          <span v-if="searchQuery"> dengan kata kunci "<span class="font-bold text-slate-900">{{ searchQuery }}</span>"</span>
        </div>
        <button
          v-if="activeCategory !== 'all' || searchQuery"
          class="text-kencana-red hover:underline font-semibold cursor-pointer"
          @click="activeCategory = 'all'; clearSearch()"
        >
          Reset Filter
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
      <h3 class="text-base font-bold text-slate-900 mb-1">Model Aksesoris Tidak Ditemukan</h3>
      <p class="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mb-4">
        Tidak ada produk aksesoris yang sesuai dengan kata kunci atau filter yang Anda pilih. Silakan coba kata kunci lainnya.
      </p>
      <button
        class="px-4 py-2 bg-kencana-red text-white text-xs sm:text-sm font-semibold rounded-full hover:bg-red-700 transition-colors cursor-pointer"
        @click="activeCategory = 'all'; clearSearch()"
      >
        Tampilkan Semua Aksesoris
      </button>
    </div>

    <!-- Product Grid: 4 columns on large screens, 2 on tablet, 1 on mobile -->
    <div
      v-else
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      <NuxtLink
        v-for="product in filteredProducts"
        :key="product.id"
        :to="product.href"
        class="group relative bg-[#F7F8FA] rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
      >
        <div>
          <!-- Image Container with Proportional Centered 3D Render -->
          <div class="relative w-full aspect-[16/10] bg-gradient-to-b from-white to-slate-50/70 p-4 sm:p-5 flex items-center justify-center overflow-hidden border-b border-slate-100">
            <img
              :src="product.image"
              :alt="product.name"
              class="w-auto h-auto max-w-[85%] max-h-[82%] object-contain drop-shadow-md transition-all duration-500 group-hover:scale-108 group-hover:-translate-y-1"
              loading="lazy"
            />
            <!-- Top Action Icon -->
            <div class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center text-slate-600 group-hover:bg-kencana-red group-hover:text-white transition-all duration-300">
              <ArrowUpRight class="w-4 h-4" />
            </div>

            <!-- Model Tag Badge -->
            <div class="absolute bottom-2 left-3">
              <span class="inline-block px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-sm text-[10px] font-bold text-white uppercase tracking-wider">
                {{ product.modelTag }}
              </span>
            </div>
          </div>

          <!-- Card Content Body -->
          <div class="p-4 sm:p-5">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-[11px] font-bold text-kencana-red uppercase tracking-wider">
                {{ product.categoryLabel }}
              </span>
              <span class="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                SNI
              </span>
            </div>

            <h3 class="text-base sm:text-lg font-bold text-slate-900 group-hover:text-kencana-red transition-colors mb-2">
              {{ product.name }}
            </h3>

            <p class="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
              {{ product.description }}
            </p>

            <!-- Specs Bullet List -->
            <ul class="space-y-1.5 pt-3 border-t border-slate-200/80 text-[11px] text-slate-600">
              <li
                v-for="(spec, i) in product.specs"
                :key="i"
                class="flex items-start gap-1.5 line-clamp-1"
              >
                <Check class="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{{ spec }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Card Footer Link Button -->
        <div class="p-4 sm:p-5 pt-0">
          <div class="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold text-center group-hover:bg-kencana-red group-hover:text-white group-hover:border-kencana-red transition-all flex items-center justify-center gap-1.5 shadow-2xs">
            <span>Lihat Spesifikasi Lengkap</span>
            <ArrowRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>

