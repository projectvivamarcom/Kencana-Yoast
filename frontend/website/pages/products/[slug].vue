<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft, PhoneCall, Download } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const route = useRoute()
const { t, locale } = useI18n()
const { getProductBySlug } = useProducts()

const product = computed(() => {
  return getProductBySlug(route.params.slug as string)
})

useHead({
  title: computed(() => product.value ? `${product.value.name} | ${locale.value === 'en' ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan'}` : (t('product_page.not_found') || (locale.value === 'en' ? 'Kencana Products' : 'Produk Kencana'))),
  meta: [
    { name: 'description', content: computed(() => product.value ? product.value.description : '') }
  ]
})

const getCategoryLabel = (cat: string) => {
  const map: Record<string, string> = {
    'Semua': t('catalog.cat_all'),
    'Baja Ringan': t('catalog.cat_baja_ringan'),
    'Genteng Metal': t('catalog.cat_genteng_metal'),
    'Hollow Plafon': t('catalog.cat_hollow_plafon'),
    'Atap & Spandek': t('catalog.cat_atap_spandek'),
    'Floor Deck': t('catalog.cat_floor_deck'),
    'Dekoratif': t('catalog.cat_dekoratif'),
    'Pendukung': t('catalog.cat_pendukung')
  }
  return map[cat] || cat
}

const formatSpecKey = (key: string) => {
  const map: Record<string, string> = {
    'Bahan Dasar': 'Base Material',
    'Lapisan Pelindung': 'Protective Coating',
    'Standar Uji': 'Testing Standard',
    'Profil': 'Profile',
    'Ketebalan': 'Thickness',
    'Tipe Pola': 'Pattern Type',
    'Lapisan Atas': 'Top Layer',
    'Bobot': 'Weight',
    'Pilihan Warna': 'Color Choices',
    'Dimensi Profil': 'Profile Dimension',
    'Panjang Standar': 'Standard Length',
    'Embossing': 'Embossing',
    'Aplikasi': 'Application',
    'Lebar Efektif': 'Effective Width',
    'Tinggi Gelombang': 'Wave Height',
    'Panjang': 'Length',
    'Bahan': 'Material',
    'Finishing': 'Finishing',
    'Dimensi': 'Dimensions',
    'Fitur': 'Features',
    'Material': 'Material',
    'Tekstur': 'Texture',
    'Dimensi Lebar': 'Width Dimension',
    'Lapisan': 'Coating',
    'Tipe': 'Type',
    'Ukuran': 'Size'
  }
  return locale.value === 'en' && map[key] ? map[key] : key
}

const handleDownloadBrochure = () => {
  if (import.meta.client) {
    alert(locale.value === 'en' ? 'Technical brochure is being downloaded.' : 'Brosur spesifikasi teknis sedang diunduh.')
  }
}
</script>

<template>
  <div class="py-10 pb-24 font-sans">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <!-- Breadcrumb / Back Link -->
      <div>
        <NuxtLink to="/products" class="inline-flex items-center space-x-1.5 text-xs font-bold text-red-600 hover:text-red-700 hover:underline">
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>{{ t('product_page.back_to_catalog') }}</span>
        </NuxtLink>
      </div>

      <div v-if="product" class="space-y-12">
        <!-- Main Product Section -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <!-- Image -->
          <div class="lg:col-span-6">
            <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-[#fafafa] p-6 sm:p-10 flex items-center justify-center">
              <img :src="product.image" :alt="product.name" class="max-h-80 sm:max-h-96 w-auto object-contain drop-shadow" />
            </div>
          </div>

          <!-- Overview & Action -->
          <div class="lg:col-span-6 space-y-6">
            <div class="space-y-2">
              <span class="inline-block bg-red-50 text-red-700 border border-red-200 text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                {{ getCategoryLabel(product.category) }}
              </span>
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {{ product.name }}
              </h1>
              <p class="text-xs sm:text-sm font-semibold text-red-600">
                {{ product.tagline }}
              </p>
            </div>

            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {{ product.description }}
            </p>

            <!-- Features Checklist -->
            <div class="space-y-2.5 pt-2">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-900">{{ t('product_page.core_advantages') }}:</h3>
              <ul class="space-y-2 text-xs sm:text-[13px] text-slate-700">
                <li v-for="(feat, idx) in product.features" :key="idx" class="flex items-start space-x-2">
                  <svg class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
                  <span>{{ feat }}</span>
                </li>
              </ul>
            </div>

            <!-- Actions (Touch-friendly) -->
            <div class="pt-4 flex flex-wrap gap-3">
              <a 
                :href="locale === 'en'
                  ? `https://wa.me/6281131158000?text=Hello%20Kencana,%20I%20would%20like%20to%20inquire%20about%20specifications%20and%20pricing%20for%20${encodeURIComponent(product.name)}`
                  : `https://wa.me/6281131158000?text=Halo%20Kencana,%20saya%20ingin%20tanya%20spesifikasi%20dan%20harga%20produk%20${encodeURIComponent(product.name)}`" 
                target="_blank"
                rel="noopener noreferrer"
                class="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md flex items-center space-x-2 transition-all cursor-pointer"
              >
                <PhoneCall class="w-4 h-4" />
                <span>{{ t('product_page.request_quote') }}</span>
              </a>
              <button 
                type="button"
                @click="handleDownloadBrochure" 
                class="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-xs flex items-center space-x-2 transition-colors cursor-pointer"
              >
                <Download class="w-4 h-4" />
                <span>{{ t('product_page.download_brochure') }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Specifications Table (Separated Text in Clean Semantic HTML) -->
        <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-sm">
          <h2 class="text-lg sm:text-xl font-bold text-slate-900">{{ t('product_page.product_tech_specs') }}</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs sm:text-sm border-collapse">
              <tbody class="divide-y divide-slate-100">
                <tr v-for="(val, key) in product.specifications" :key="key" class="hover:bg-slate-50/60">
                  <td class="py-3 px-4 font-bold text-slate-800 w-1/3">{{ formatSpecKey(String(key)) }}</td>
                  <td class="py-3 px-4 text-slate-600 font-medium">{{ val }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-20">
        <h2 class="text-xl font-bold text-slate-800">{{ t('product_page.not_found') }}</h2>
        <NuxtLink to="/products" class="text-red-600 underline text-sm mt-2 inline-block">
          {{ t('product_page.back_to_catalog') }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
