<script setup lang="ts">
import { computed } from 'vue'
import { useSeoSettings } from '~/composables/useSeoSettings'

const { seoSettings } = useSeoSettings()

useHead(() => {
  const settings = seoSettings.value || {}
  const gsc = settings.google_site_verification?.trim()
  const gaId = settings.google_analytics_id?.trim()
  const gtmId = settings.google_tag_manager_id?.trim()
  const googleAdsId = settings.google_ads_id?.trim() || 'AW-574466501'

  const metaList: Array<{ name: string; content: string }> = []
  if (gsc) {
    metaList.push({
      name: 'google-site-verification',
      content: gsc
    })
  }

  const scriptList: Array<Record<string, any>> = []

  // Google Tag (gtag.js) - Google Ads & Google Analytics
  const primaryGtagId = googleAdsId || gaId
  if (primaryGtagId) {
    const configStatements: string[] = []
    if (googleAdsId) {
      configStatements.push(`gtag('config', '${googleAdsId}');`)
    }
    if (gaId && gaId !== googleAdsId) {
      configStatements.push(`gtag('config', '${gaId}');`)
    }

    scriptList.push(
      {
        src: `https://www.googletagmanager.com/gtag/js?id=${primaryGtagId}`,
        async: true
      },
      {
        innerHTML: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); ${configStatements.join(' ')}`,
        type: 'text/javascript'
      }
    )
  }

  // Google Tag Manager
  if (gtmId) {
    scriptList.push({
      innerHTML: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
      type: 'text/javascript'
    })
  }

  const noscriptList: Array<Record<string, any>> = []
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
