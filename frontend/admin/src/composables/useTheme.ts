import { ref, computed, onMounted } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'kencana-admin-theme'

// Default to 'light' for Indonesian business admin dashboard
const currentTheme = ref<ThemeMode>('light')
const systemPrefersDark = ref(false)

function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored
    }
  } catch (e) {}
  return 'light' // Default is Light Mode!
}

function updateSystemPreference() {
  if (typeof window === 'undefined') return
  try {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    systemPrefersDark.value = mediaQuery.matches
  } catch (e) {}
}

export function applyDOMTheme(isDark: boolean) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const body = document.body
  
  if (isDark) {
    root.classList.add('dark')
    root.classList.add('dark-mode')
    root.setAttribute('data-theme', 'dark')
    root.style.colorScheme = 'dark'
    if (body) {
      body.classList.add('dark')
      body.classList.add('dark-mode')
    }
  } else {
    root.classList.remove('dark')
    root.classList.remove('dark-mode')
    root.removeAttribute('data-theme')
    root.style.colorScheme = 'light'
    if (body) {
      body.classList.remove('dark')
      body.classList.remove('dark-mode')
    }
  }
}

// Module-level computed shared across all components
const isDark = computed(() => {
  if (currentTheme.value === 'system') {
    return systemPrefersDark.value
  }
  return currentTheme.value === 'dark'
})

// Initialize immediately on client
if (typeof window !== 'undefined') {
  updateSystemPreference()
  const initialTheme = getStoredTheme()
  currentTheme.value = initialTheme

  const initialDark = initialTheme === 'dark' || (initialTheme === 'system' && systemPrefersDark.value)
  applyDOMTheme(initialDark)

  try {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', (e) => {
      systemPrefersDark.value = e.matches
      if (currentTheme.value === 'system') {
        applyDOMTheme(e.matches)
      }
    })
  } catch (e) {}

  // Expose global helper for easy debugging in browser console
  ;(window as any).__setTheme = (mode: ThemeMode) => {
    currentTheme.value = mode
    try {
      localStorage.setItem(STORAGE_KEY, mode)
    } catch (e) {}
    const willBeDark = mode === 'dark' || (mode === 'system' && systemPrefersDark.value)
    applyDOMTheme(willBeDark)
  }
}

export function useTheme() {
  function setTheme(theme: ThemeMode) {
    currentTheme.value = theme
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch (e) {}

    // Deterministic check: never depend on stale computed value!
    const targetDark = theme === 'dark' || (theme === 'system' && systemPrefersDark.value)
    applyDOMTheme(targetDark)
  }

  function toggleTheme() {
    if (isDark.value) {
      setTheme('light')
    } else {
      setTheme('dark')
    }
  }

  onMounted(() => {
    updateSystemPreference()
    const targetDark = currentTheme.value === 'dark' || (currentTheme.value === 'system' && systemPrefersDark.value)
    applyDOMTheme(targetDark)
  })

  return {
    theme: currentTheme,
    isDark,
    setTheme,
    toggleTheme
  }
}
