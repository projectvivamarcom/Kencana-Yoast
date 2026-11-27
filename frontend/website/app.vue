<script setup lang="ts">
import { computed } from 'vue'
import { useSeoSettings } from '~/composables/useSeoSettings'

const { seoSettings } = useSeoSettings()

useHead(() => {
  const settings = seoSettings.value || {}
  const gsc = settings.google_site_verification?.trim()
  const gaId = settings.google_analytics_id?.trim() || 'G-7BMXTL20L6'
  const gtmId = settings.google_tag_manager_id?.trim() || 'GTM-T2WBP736'
  const googleAdsId = settings.google_ads_id?.trim() || ''

  const metaList: Array<{ name: string; content: string }> = []
  if (gsc) {
    metaList.push({
      name: 'google-site-verification',
      content: gsc
    })
  }

  const scriptList: Array<Record<string, any>> = []

  // Konfigurasi ID Google Analytics & Google Ads ke gtag (jika berbeda dari container utama)
  const configStatements: string[] = []
  if (googleAdsId) {
    configStatements.push(`gtag('config', '${googleAdsId}');`)
  }
  if (gaId && gaId !== googleAdsId) {
    configStatements.push(`gtag('config', '${gaId}');`)
  }

  if (configStatements.length > 0) {
    scriptList.push({
      innerHTML: configStatements.join(' '),
      type: 'text/javascript'
    })
  }

  // Jika GTM diubah dari dashboard admin menjadi ID lain selain GTM-T2WBP736 default
  if (gtmId && gtmId !== 'GTM-T2WBP736') {
    scriptList.push({
      src: `https://www.googletagmanager.com/gtm.js?id=${gtmId}`,
      async: true
    })
  }

  const noscriptList: Array<Record<string, any>> = [
    {
      innerHTML: `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=623854014991132&ev=PageView&noscript=1" />`,
      body: true
    }
  ]
  if (gtmId) {
    noscriptList.push({
      innerHTML: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
      body: true
    })
  }

  return {
    meta: metaList,
    script: scriptList,
    noscript: noscriptList
  }
})
</script>

<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
-