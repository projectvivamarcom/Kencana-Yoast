<script setup lang="ts">
import { computed } from 'vue'
import PromoPopup from '~/components/PromoPopup.vue'
import HeroSection from '~/components/HeroSection.vue'
import AboutSection from '~/components/AboutSection.vue'
import ProductSection from '~/components/ProductSection.vue'
import ShowcaseSection from '~/components/ShowcaseSection.vue'
import ArticleSection from '~/components/ArticleSection.vue'
import FaqSection from '~/components/FaqSection.vue'
import { useI18n } from '~/composables/useI18n'
import { useSeoSettings } from '~/composables/useSeoSettings'

const { locale } = useI18n()
const { seoSettings } = useSeoSettings()

// Absolute URL for Organization logo complying with Google Schema.org guidelines
const companyLogoUrl = computed(() => {
  const custom = seoSettings.value?.schema_org_logo
  if (custom && !custom.includes('/wp-content/uploads/2022/07/logo-kencana.png')) {
    if (custom.startsWith('http://') || custom.startsWith('https://')) return custom
    return `https://kencanaindonesia.co.id${custom.startsWith('/') ? '' : '/'}${custom}`
  }
  return 'https://kencanaindonesia.co.id/images/logo/logo-kencana-square.webp'
})

// Nuxt SEO Configuration
useHead({
  title: computed(() => locale.value === 'en'
    ? 'KENCANA Lightweight Steel Expert | Honest Quality | Official Distributor'
    : 'KENCANA Ahlinya Baja Ringan | Tidak Tipu-Tipu | Distributor'
  ),
  meta: [
    { 
      name: 'description', 
      content: computed(() => locale.value === 'en'
        ? 'KENCANA is a high-quality lightweight steel product from PT Kepuh Kencana Arum. It is manufactured using raw materials that meet SNI (Indonesian National Standard) requirements and is distributed by PT Kencana Maju Bersama.'
        : 'KENCANA adalah baja ringan berkualitas dari PT Kepuh Kencana Arum. Terbuat dari bahan baku ber-SNI dan didistribusikan oleh PT Kencana Maju Bersama'
      )
    },
    { name: 'keywords', content: 'baja ringan, kencana, atap spandek, genteng metal, truss kencana, reng baja ringan, hollow plafon, sni 8399, tidak tipu tipu' },
    { name: 'author', content: 'PT Kencana Maju Bersama' }
  ],
  link: [
    { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico?v=20261029' },
    { rel: 'shortcut icon', href: '/favicon.ico?v=20261029' },
    { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/favicon-48x48.png?v=20261029' },
    { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96x96.png?v=20261029' },
    { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/favicon-192x192.png?v=20261029' },
    { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png?v=20261029' },
    { rel: 'manifest', href: '/site.webmanifest?v=20261029' }
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() => JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': 'https://kencanaindonesia.co.id/#organization',
            'name': seoSettings.value?.schema_org_name || 'PT Kencana Maju Bersama',
            'url': 'https://kencanaindonesia.co.id',
            'logo': {
              '@type': 'ImageObject',
              'url': companyLogoUrl.value
            },
            'contactPoint': {
              '@type': 'ContactPoint',
              'telephone': seoSettings.value?.schema_org_phone || '+62-31-9921-0000',
              'contactType': 'customer service',
              'areaServed': 'ID',
              'availableLanguage': ['Indonesian', 'English']
            },
            'address': {
              '@type': 'PostalAddress',
              'streetAddress': seoSettings.value?.schema_org_address || 'JL. Bubutan 127-135',
              'addressLocality': 'Surabaya',
              'addressRegion': 'Jawa Timur',
              'postalCode': '60174',
              'addressCountry': 'ID'
            }
          },
          {
            '@type': 'WebSite',
            '@id': 'https://kencanaindonesia.co.id/#website',
            'url': 'https://kencanaindonesia.co.id',
            'name': seoSettings.value?.site_name || 'Kencana Ahlinya Baja Ringan',
            'description': seoSettings.value?.site_tagline || 'Ahlinya Baja Ringan Tidak Tipu-Tipu'
          }
        ]
      }))
    }
  ]
})

useSeoMeta({
  title: computed(() => locale.value === 'en'
    ? 'KENCANA Lightweight Steel Expert | Honest Quality | Official Distributor'
    : 'KENCANA Ahlinya Baja Ringan | Tidak Tipu-Tipu | Distributor'
  ),
  ogTitle: computed(() => locale.value === 'en'
    ? 'KENCANA Lightweight Steel Expert'
    : 'KENCANA Ahlinya Baja Ringan'
  ),
  ogDescription: computed(() => locale.value === 'en'
    ? 'KENCANA is a high-quality lightweight steel product from PT Kepuh Kencana Arum. It is manufactured using raw materials that meet SNI (Indonesian National Standard) requirements and is distributed by PT Kencana Maju Bersama.'
    : 'KENCANA adalah baja ringan berkualitas dari PT Kepuh Kencana Arum. Terbuat dari bahan baku ber-SNI dan didistribusikan oleh PT Kencana Maju Bersama.'
  ),
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: computed(() => locale.value === 'en' ? 'en_US' : 'id_ID'),
  ogImage: '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp',
  twitterCard: 'summary_large_image',
  twitterTitle: computed(() => locale.value === 'en'
    ? 'KENCANA Lightweight Steel Expert'
    : 'KENCANA Ahlinya Baja Ringan'
  ),
  twitterDescription: computed(() => locale.value === 'en'
    ? 'KENCANA is a high-quality lightweight steel product from PT Kepuh Kencana Arum. It is manufactured using raw materials that meet SNI (Indonesian National Standard) requirements and is distributed by PT Kencana Maju Bersama.'
    : 'KENCANA adalah baja ringan berkualitas dari PT Kepuh Kencana Arum. Terbuat dari bahan baku ber-SNI dan didistribusikan oleh PT Kencana Maju Bersama.'
  )
})
</script>

<template>
  <div class="space-y-0 font-sans">
    <!-- Pop Up Promo -->
    <PromoPopup />

    <!-- 1. Hero Section Slider -->
    <HeroSection />

    <!-- 2. "Ahli dalam Produk Baja Ringan Sejak 1991" & "Kelebihan produk" -->
    <AboutSection id="about-section" />

    <!-- 3. "Produk unggulan kami" (11 Flagship Products) -->
    <ProductSection />

    <!-- 4. "Proyek Roll On Site", "Penghargaan produk", and "Apa Kata #SobatKENCANA" -->
    <ShowcaseSection />

    <!-- 5. "Simak Berita Terkini" (Expanding Content Cards) -->
    <ArticleSection />

    <!-- 6. "FAQs" (10 Questions Accordion + Certifications Banner) -->
    <FaqSection />
  </div>
</template>
