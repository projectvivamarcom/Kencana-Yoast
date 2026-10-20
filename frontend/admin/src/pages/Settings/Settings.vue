<script setup lang="ts">
import { useSettings } from './composables/useSettings'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import SettingsForm from './components/SettingsForm.vue'

const {
  isLoading,
  isSaving,
  savedNotice,
  errorMessage,

  // 1. General
  siteTitle,
  tagline,
  adminEmail,
  titleSeparator,

  // 2. SEO
  defaultRobotsMeta,
  defaultOgImage,
  twitterCardDefault,
  maxImagePreview,
  enableBreadcrumbs,

  // 3. Analytics
  googleAnalyticsId,
  googleTagManagerId,
  googleSiteVerification,
  facebookAppId,

  // 4. Schema
  schemaOrgName,
  schemaOrgType,
  schemaOrgUrl,
  schemaOrgLogo,
  schemaOrgDescription,
  schemaOrgPhone,
  schemaOrgAddress,

  // 5. FastAPI
  apiBaseUrl,
  enableAutoAnalysis,

  // Actions
  saveSettings
} = useSettings()
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Pengaturan Sistem & SEO"
      subtitle="Kelola identitas website, metadata SEO global, pelacakan Google Analytics, profil Schema.org, dan integrasi API"
    />

    <AdminNotice 
      v-if="savedNotice"
      message="Pengaturan website berhasil disimpan permanen ke database." 
      type="success"
      @dismiss="savedNotice = false" 
    />

    <AdminNotice 
      v-if="errorMessage"
      :message="errorMessage" 
      type="error"
      @dismiss="errorMessage = null" 
    />

    <SettingsForm
      :site-title="siteTitle"
      :tagline="tagline"
      :admin-email="adminEmail"
      :title-separator="titleSeparator"

      :default-robots-meta="defaultRobotsMeta"
      :default-og-image="defaultOgImage"
      :twitter-card-default="twitterCardDefault"
      :max-image-preview="maxImagePreview"
      :enable-breadcrumbs="enableBreadcrumbs"

      :google-analytics-id="googleAnalyticsId"
      :google-tag-manager-id="googleTagManagerId"
      :google-site-verification="googleSiteVerification"
      :facebook-app-id="facebookAppId"

      :schema-org-name="schemaOrgName"
      :schema-org-type="schemaOrgType"
      :schema-org-url="schemaOrgUrl"
      :schema-org-logo="schemaOrgLogo"
      :schema-org-description="schemaOrgDescription"
      :schema-org-phone="schemaOrgPhone"
      :schema-org-address="schemaOrgAddress"

      :api-base-url="apiBaseUrl"
      :enable-auto-analysis="enableAutoAnalysis"

      :is-loading="isLoading"
      :is-saving="isSaving"

      @update:site-title="siteTitle = $event"
      @update:tagline="tagline = $event"
      @update:admin-email="adminEmail = $event"
      @update:title-separator="titleSeparator = $event"

      @update:default-robots-meta="defaultRobotsMeta = $event"
      @update:default-og-image="defaultOgImage = $event"
      @update:twitter-card-default="twitterCardDefault = $event"
      @update:max-image-preview="maxImagePreview = $event"
      @update:enable-breadcrumbs="enableBreadcrumbs = $event"

      @update:google-analytics-id="googleAnalyticsId = $event"
      @update:google-tag-manager-id="googleTagManagerId = $event"
      @update:google-site-verification="googleSiteVerification = $event"
      @update:facebook-app-id="facebookAppId = $event"

      @update:schema-org-name="schemaOrgName = $event"
      @update:schema-org-type="schemaOrgType = $event"
      @update:schema-org-url="schemaOrgUrl = $event"
      @update:schema-org-logo="schemaOrgLogo = $event"
      @update:schema-org-description="schemaOrgDescription = $event"
      @update:schema-org-phone="schemaOrgPhone = $event"
      @update:schema-org-address="schemaOrgAddress = $event"

      @update:api-base-url="apiBaseUrl = $event"
      @update:enable-auto-analysis="enableAutoAnalysis = $event"

      @save="saveSettings"
    />
  </div>
</template>
