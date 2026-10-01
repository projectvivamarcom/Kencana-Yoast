<script setup lang="ts">
import { usePublicProducts } from '~/composables/usePublicProducts'

const route = useRoute()
const slug = route.params.slug as string

const { getProductBySlug } = usePublicProducts()

// SSR data fetch
const { data: product, error } = await useAsyncData(`product-${slug}`, () => getProductBySlug(slug))

// 404 if not found
if (!product.value || error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Halaman produk tidak ditemukan' })
}

const p = product.value
const category = p.category
const templateType = category?.template_type ?? 'general-page'

// SEO
useSeoMeta({
  title: p.seo_title || `${p.name} | Kencana`,
  description: p.meta_description || p.tagline || p.description || '',
  ogTitle: p.seo_title || p.name,
  ogDescription: p.meta_description || p.tagline || '',
  ogImage: p.og_image || p.hero_image || ''
})

// Helpers
const waLink = computed(() => {
  const num = p.whatsapp_number || '6281234567890'
  const msg = encodeURIComponent(p.whatsapp_message || `Halo, saya ingin tahu lebih lanjut tentang ${p.name}`)
  return `https://wa.me/${num}?text=${msg}`
})

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  active:       { label: 'Tersedia',     cls: 'bg-green-100 text-green-800' },
  coming_soon:  { label: 'Segera Hadir', cls: 'bg-yellow-100 text-yellow-800' },
  discontinued: { label: 'Tidak Tersedia', cls: 'bg-gray-100 text-gray-600' }
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- ── HERO ── -->
    <section
      class="relative bg-gray-900 text-white py-24 px-6"
      :style="p.hero_image ? `background-image: url('${p.hero_image}'); background-size: cover; background-position: center;` : ''"
    >
      <!-- Overlay -->
      <div v-if="p.hero_image" class="absolute inset-0 bg-black/60" />
      <div class="relative max-w-5xl mx-auto">
        <!-- Breadcrumb -->
        <nav class="text-sm text-gray-300 mb-4 flex items-center gap-2">
          <NuxtLink to="/" class="hover:text-white">Beranda</NuxtLink>
          <span>/</span>
          <NuxtLink to="/produk" class="hover:text-white">Produk</NuxtLink>
          <span>/</span>
          <span class="text-white">{{ p.name }}</span>
        </nav>

        <!-- Category badge -->
        <div v-if="category" class="mb-3">
          <span class="text-xs bg-white/20 text-white px-3 py-1 rounded-full">
            {{ category.icon }} {{ category.name }}
          </span>
        </div>

        <h1 class="text-3xl md:text-5xl font-bold mb-4 leading-tight">{{ p.name }}</h1>
        <p v-if="p.tagline" class="text-lg md:text-xl text-gray-200 mb-6 max-w-2xl">{{ p.tagline }}</p>

        <!-- Status + CTA -->
        <div class="flex flex-wrap items-center gap-4">
          <span
            class="text-xs px-3 py-1 rounded-full font-medium"
            :class="STATUS_BADGE[p.status]?.cls"
          >
            {{ STATUS_BADGE[p.status]?.label }}
          </span>
          <a
            v-if="p.status === 'active'"
            :href="waLink"
            target="_blank"
            class="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-lg font-medium transition-colors text-sm"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Tanya via WhatsApp
          </a>
          <a
            v-if="p.brochure_pdf"
            :href="p.brochure_pdf"
            target="_blank"
            class="inline-flex items-center gap-2 border border-white/40 text-white hover:bg-white/10 px-5 py-2.5 rounded-lg font-medium transition-colors text-sm"
          >
            ↓ Download Brosur
          </a>
        </div>
      </div>
    </section>

    <!-- ── MAIN CONTENT ── -->
    <div class="max-w-5xl mx-auto px-6 py-12 space-y-12">

      <!-- Description -->
      <section v-if="p.description">
        <h2 class="text-2xl font-bold text-gray-800 mb-4">Tentang Produk</h2>
        <p class="text-gray-600 leading-relaxed text-lg">{{ p.description }}</p>
      </section>

      <!-- ─── TEMPLATE: structural-spec ─── -->
      <template v-if="templateType === 'structural-spec' && p.fields">
        <!-- Specs Table -->
        <section v-if="p.fields.specs?.length">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">Spesifikasi Teknis</h2>
          <div class="overflow-hidden rounded-xl border border-gray-200">
            <table class="w-full text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="text-left px-4 py-3 font-medium text-gray-500 w-1/3">Spesifikasi</th>
                  <th class="text-left px-4 py-3 font-medium text-gray-500">Nilai</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr v-for="(row, i) in p.fields.specs" :key="i" class="hover:bg-gray-50">
                  <td class="px-4 py-3 text-gray-500">{{ row.label }}</td>
                  <td class="px-4 py-3 font-medium text-gray-800">{{ row.value }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="p.fields.sni_standard" class="mt-3 text-sm text-gray-500">
            Standar: <strong>{{ p.fields.sni_standard }}</strong>
          </p>
        </section>

        <!-- Advantages -->
        <section v-if="p.fields.advantages?.length">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">Keunggulan Produk</h2>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <li
              v-for="(adv, i) in p.fields.advantages" :key="i"
              class="flex items-start gap-3 bg-blue-50 rounded-lg p-4"
            >
              <span class="text-blue-500 font-bold text-lg leading-none mt-0.5">✓</span>
              <span class="text-gray-700">{{ adv }}</span>
            </li>
          </ul>
        </section>
      </template>

      <!-- ─── TEMPLATE: general-page ─── -->
      <template v-if="templateType === 'general-page' && p.fields?.sections?.length">
        <section v-for="(section, i) in p.fields.sections" :key="i">
          <div :class="i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'" class="flex flex-col md:flex gap-8 items-center">
            <div :class="section.image ? 'md:w-1/2' : 'w-full'">
              <h2 v-if="section.title" class="text-2xl font-bold text-gray-800 mb-4">{{ section.title }}</h2>
              <p class="text-gray-600 leading-relaxed whitespace-pre-line">{{ section.body }}</p>
            </div>
            <div v-if="section.image" class="md:w-1/2">
              <img :src="section.image" :alt="section.title" class="w-full rounded-xl object-cover shadow-md" />
            </div>
          </div>
        </section>
      </template>

      <!-- ─── TEMPLATE: other (placeholder) ─── -->
      <template v-if="!['structural-spec', 'general-page'].includes(templateType) && p.fields">
        <section class="bg-gray-50 rounded-xl p-6">
          <p class="text-gray-500 text-sm">Template <strong>{{ templateType }}</strong> — konten tersedia dalam versi mendatang.</p>
        </section>
      </template>

      <!-- ── Download Assets ── -->
      <section v-if="p.brochure_pdf || p.spec_sheet_pdf" class="border-t pt-8">
        <h2 class="text-xl font-bold text-gray-800 mb-4">Unduh Dokumen</h2>
        <div class="flex flex-wrap gap-3">
          <a
            v-if="p.brochure_pdf"
            :href="p.brochure_pdf"
            target="_blank"
            class="inline-flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            📄 Brosur Produk
          </a>
          <a
            v-if="p.spec_sheet_pdf"
            :href="p.spec_sheet_pdf"
            target="_blank"
            class="inline-flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            📋 Lembar Spesifikasi
          </a>
        </div>
      </section>

      <!-- ── CTA Bottom ── -->
      <section v-if="p.status === 'active'" class="bg-blue-600 rounded-2xl p-8 text-white text-center">
        <h2 class="text-2xl font-bold mb-2">Tertarik dengan {{ p.name }}?</h2>
        <p class="text-blue-100 mb-6">Hubungi tim kami untuk informasi harga, ketersediaan, dan konsultasi teknis.</p>
        <a
          :href="waLink"
          target="_blank"
          class="inline-flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 px-6 py-3 rounded-xl font-semibold transition-colors"
        >
          Konsultasi Sekarang
        </a>
      </section>
    </div>
  </div>
</template>
