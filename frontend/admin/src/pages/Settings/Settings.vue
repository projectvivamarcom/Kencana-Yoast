<script setup lang="ts">
import { useSettings } from './composables/useSettings'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import SettingsForm from './components/SettingsForm.vue'

const {
  siteTitle,
  tagline,
  adminEmail,
  apiBaseUrl,
  defaultRobotsMeta,
  enableAutoAnalysis,
  savedNotice,
  saveSettings
} = useSettings()
</script>

<template>
  <div class="space-y-4">
    <PageHeader title="General &amp; SEO Settings" />

    <AdminNotice 
      :message="savedNotice ? 'Settings saved successfully.' : null" 
      type="success"
      @dismiss="savedNotice = false" 
    />

    <SettingsForm
      :site-title="siteTitle"
      :tagline="tagline"
      :admin-email="adminEmail"
      :api-base-url="apiBaseUrl"
      :default-robots-meta="defaultRobotsMeta"
      :enable-auto-analysis="enableAutoAnalysis"
      @update:site-title="siteTitle = $event"
      @update:tagline="tagline = $event"
      @update:admin-email="adminEmail = $event"
      @update:api-base-url="apiBaseUrl = $event"
      @update:default-robots-meta="defaultRobotsMeta = $event"
      @update:enable-auto-analysis="enableAutoAnalysis = $event"
      @save="saveSettings"
    />
  </div>
</template>
