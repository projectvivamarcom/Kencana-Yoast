import { ref } from 'vue'

export function useSettings() {
  const siteTitle = ref('Kencana Properti & Baja Ringan')
  const tagline = ref('Solusi Konstruksi Kokoh & Hunian Mewah Berstandar SNI')
  const adminEmail = ref('admin@kencanaindonesia.co.id')
  const apiBaseUrl = ref(import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000')
  const defaultRobotsMeta = ref('index, follow')
  const enableAutoAnalysis = ref(true)

  const savedNotice = ref(false)

  const saveSettings = () => {
    savedNotice.value = true
    setTimeout(() => {
      savedNotice.value = false
    }, 3000)
  }

  return {
    siteTitle,
    tagline,
    adminEmail,
    apiBaseUrl,
    defaultRobotsMeta,
    enableAutoAnalysis,
    savedNotice,
    saveSettings
  }
}
