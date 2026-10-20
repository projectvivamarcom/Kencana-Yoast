import laravelClient from './http/laravelClient'

export interface SettingItem {
  key: string
  value: string
  type: string
  group: string
  label?: string
  description?: string
}

export interface SettingsMap {
  [key: string]: any
}

export const settingsService = {
  async getSettings(): Promise<SettingsMap> {
    const res = await laravelClient.get<{ status: string; data: SettingItem[] }>('/seo-settings')
    const map: SettingsMap = {}
    if (res.data?.data && Array.isArray(res.data.data)) {
      res.data.data.forEach((item) => {
        map[item.key] = item.value ?? ''
      })
    }
    return map
  },

  async updateSettings(settings: SettingsMap): Promise<{ status: string; message: string; data: SettingsMap }> {
    const res = await laravelClient.put('/seo-settings', { settings })
    return res.data
  }
}

export default settingsService

