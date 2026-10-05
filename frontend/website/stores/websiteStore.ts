import { ref } from 'vue'
import { useI18n } from '~/composables/useI18n'

export const useWebsiteStore = () => {
  const searchQuery = ref('')
  const { locale, setLocale, currentLocale } = useI18n()

  return {
    searchQuery,
    currentLocale,
    locale,
    setLocale
  }
}
