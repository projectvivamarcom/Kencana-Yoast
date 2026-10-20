import { ref, onMounted } from 'vue'
import settingsService from '../../../services/settingsService'

export function useSettings() {
  const isLoading = ref(false)
  const isSaving = ref(false)
  const savedNotice = ref(false)
  const errorMessage = ref<string | null>(null)

  // 1. General Settings
  const siteTitle = ref('Kencana Ahlinya Baja Ringan')
  const tagline = ref('Solusi Konstruksi Kokoh & Hunian Mewah Berstandar SNI')
  const adminEmail = ref('admin@kencanaindonesia.co.id')
  const titleSeparator = ref(' | ')

  // 2. SEO & Meta
  const defaultRobotsMeta = ref('index, follow')
  const defaultOgImage = ref('/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp')
  const twitterCardDefault = ref('summary_large_image')
  const maxImagePreview = ref('large')
  const enableBreadcrumbs = ref(true)

  // 3. Analytics & Webmaster
  const googleAnalyticsId = ref('')
  const googleTagManagerId = ref('')
  const googleSiteVerification = ref('')
  const facebookAppId = ref('')

  // 4. Schema.org Company Profile
  const schemaOrgName = ref('PT Kencana Maju Bersama')
  const schemaOrgType = ref('Organization')
  const schemaOrgUrl = ref('https://kencanaindonesia.co.id')
  const schemaOrgLogo = ref('/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp')
  const schemaOrgDescription = ref('Distributor baja ringan terpercaya di Indonesia dengan produk berkualitas SNI.')
  const schemaOrgPhone = ref('')
  const schemaOrgAddress = ref('')

  // 5. Kencana SEO Engine Integration
  const apiBaseUrl = ref(import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000')
  const enableAutoAnalysis = ref(true)

  // Fetch settings from Laravel backend
  const loadSettings = async () => {
    isLoading.value = true
    errorMessage.value = null
    try {
      const data = await settingsService.getSettings()

      if (data.site_name) siteTitle.value = data.site_name
      if (data.site_tagline) tagline.value = data.site_tagline
      if (data.admin_email) adminEmail.value = data.admin_email
      if (data.title_separator) titleSeparator.value = data.title_separator

      if (data.robots_global) defaultRobotsMeta.value = data.robots_global
      if (data.default_og_image) defaultOgImage.value = data.default_og_image
      if (data.twitter_card_default) twitterCardDefault.value = data.twitter_card_default
      if (data.max_image_preview) maxImagePreview.value = data.max_image_preview
      if (data.enable_breadcrumbs !== undefined) enableBreadcrumbs.value = data.enable_breadcrumbs === '1' || data.enable_breadcrumbs === true

      if (data.google_analytics_id) googleAnalyticsId.value = data.google_analytics_id
      if (data.google_tag_manager_id) googleTagManagerId.value = data.google_tag_manager_id
      if (data.google_site_verification) googleSiteVerification.value = data.google_site_verification
      if (data.facebook_app_id) facebookAppId.value = data.facebook_app_id

      if (data.schema_org_name) schemaOrgName.value = data.schema_org_name
      if (data.schema_org_type) schemaOrgType.value = data.schema_org_type
      if (data.schema_org_url) schemaOrgUrl.value = data.schema_org_url
      if (data.schema_org_logo) schemaOrgLogo.value = data.schema_org_logo
      if (data.schema_org_description) schemaOrgDescription.value = data.schema_org_description
      if (data.schema_org_phone) schemaOrgPhone.value = data.schema_org_phone
      if (data.schema_org_address) schemaOrgAddress.value = data.schema_org_address

      if (data.fastapi_base_url) apiBaseUrl.value = data.fastapi_base_url
      if (data.enable_auto_analysis !== undefined) enableAutoAnalysis.value = data.enable_auto_analysis === '1' || data.enable_auto_analysis === true
    } catch (err: any) {
      errorMessage.value = err?.response?.data?.message || 'Gagal memuat pengaturan dari server.'
    } finally {
      isLoading.value = false
    }
  }

  // Save settings permanently to Laravel backend MySQL
  const saveSettings = async () => {
    isSaving.value = true
    savedNotice.value = false
    errorMessage.value = null

    try {
      const payload: Record<string, string> = {
        site_name: siteTitle.value,
        site_tagline: tagline.value,
        admin_email: adminEmail.value,
        title_separator: titleSeparator.value,

        robots_global: defaultRobotsMeta.value,
        default_og_image: defaultOgImage.value,
        twitter_card_default: twitterCardDefault.value,
        max_image_preview: maxImagePreview.value,
        enable_breadcrumbs: enableBreadcrumbs.value ? '1' : '0',

        google_analytics_id: googleAnalyticsId.value,
        google_tag_manager_id: googleTagManagerId.value,
        google_site_verification: googleSiteVerification.value,
        facebook_app_id: facebookAppId.value,

        schema_org_name: schemaOrgName.value,
        schema_org_type: schemaOrgType.value,
        schema_org_url: schemaOrgUrl.value,
        schema_org_logo: schemaOrgLogo.value,
        schema_org_description: schemaOrgDescription.value,
        schema_org_phone: schemaOrgPhone.value,
        schema_org_address: schemaOrgAddress.value,

        fastapi_base_url: apiBaseUrl.value,
        enable_auto_analysis: enableAutoAnalysis.value ? '1' : '0'
      }

      await settingsService.updateSettings(payload)
      savedNotice.value = true
      setTimeout(() => {
        savedNotice.value = false
      }, 5000)
    } catch (err: any) {
      errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan pengaturan ke database.'
    } finally {
      isSaving.value = false
    }
  }

  onMounted(() => {
    loadSettings()
  })

  return {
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
    loadSettings,
    saveSettings
  }
}
