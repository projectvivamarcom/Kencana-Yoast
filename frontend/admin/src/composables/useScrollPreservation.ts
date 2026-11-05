import type { Router } from 'vue-router'

const SCROLL_STORAGE_PREFIX = 'kencana_admin_scroll_'

/**
 * Initializes intelligent scroll preservation across auto-refreshes,
 * browser reloads (F5 / extensions), and in-route state updates.
 * 
 * Prevents the annoying "snap to top" / "back to top" jump when
 * data analytics or page content auto-refreshes while the user is reading
 * lower sections of the page.
 */
export function initScrollPreservation(router: Router) {
  if (typeof window === 'undefined') return

  // Enable manual scroll restoration so the browser doesn't clamp scroll to 0
  // before Vue asynchronously fetches and renders live cards/charts/tables.
  if ('scrollRestoration' in window.history) {
    try {
      window.history.scrollRestoration = 'manual'
    } catch (e) {
      // Ignored if browser restricts modification
    }
  }

  let saveTimeout: any = null
  let isRestoring = false
  let restoreAttempts = 0
  let restoreTimer: any = null

  // 1. Helper to save current scroll position for the current route path
  const saveCurrentScroll = () => {
    if (isRestoring) return
    const currentPath = router.currentRoute.value?.path
    if (!currentPath) return

    const y = window.scrollY || document.documentElement.scrollTop || 0
    try {
      if (y > 0) {
        sessionStorage.setItem(SCROLL_STORAGE_PREFIX + currentPath, String(Math.round(y)))
      } else {
        // Only clear if at top and not restoring
        sessionStorage.removeItem(SCROLL_STORAGE_PREFIX + currentPath)
      }
    } catch {
      // Ignore quota/sessionStorage errors
    }
  }

  // 2. Throttled scroll listener
  const onScroll = () => {
    if (isRestoring) return
    if (saveTimeout) clearTimeout(saveTimeout)
    saveTimeout = setTimeout(saveCurrentScroll, 80)
  }

  // 3. Save on unload / tab hide
  const onBeforeUnload = () => {
    saveCurrentScroll()
  }

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      saveCurrentScroll()
    }
  }

  // 4. Cancel active restoration if user manually scrolls or touches
  const cancelRestorationOnUserInteraction = () => {
    if (isRestoring) {
      isRestoring = false
      if (restoreTimer) {
        clearInterval(restoreTimer)
        restoreTimer = null
      }
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('beforeunload', onBeforeUnload)
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('wheel', cancelRestorationOnUserInteraction, { passive: true })
  window.addEventListener('touchstart', cancelRestorationOnUserInteraction, { passive: true })
  window.addEventListener('touchmove', cancelRestorationOnUserInteraction, { passive: true })
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
      cancelRestorationOnUserInteraction()
    }
  })

  // 5. Active restoration loop for async rendered content
  const restoreScrollPosition = (targetPath: string) => {
    if (restoreTimer) {
      clearInterval(restoreTimer)
      restoreTimer = null
    }

    let savedY = 0
    try {
      const raw = sessionStorage.getItem(SCROLL_STORAGE_PREFIX + targetPath)
      savedY = raw ? parseInt(raw, 10) : 0
    } catch {
      return
    }

    if (!savedY || isNaN(savedY) || savedY <= 0) {
      isRestoring = false
      return
    }

    isRestoring = true
    restoreAttempts = 0

    const attemptScroll = () => {
      restoreAttempts++
      const docHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
        document.documentElement.clientHeight
      )
      const windowHeight = window.innerHeight || 800
      const maxScrollPossible = Math.max(0, docHeight - windowHeight)

      // Try scrolling immediately
      window.scrollTo({
        top: Math.min(savedY, maxScrollPossible > 0 ? maxScrollPossible : savedY),
        behavior: 'instant' as ScrollBehavior
      })

      // If document height is now tall enough to fully accommodate target scroll position:
      if (maxScrollPossible >= savedY || restoreAttempts >= 35) {
        // Final position correction
        window.scrollTo({
          top: savedY,
          behavior: 'instant' as ScrollBehavior
        })

        if (restoreTimer) {
          clearInterval(restoreTimer)
          restoreTimer = null
        }

        // Keep isRestoring true briefly so immediate scroll events from scrollTo don't overwrite
        setTimeout(() => {
          isRestoring = false
        }, 150)
      }
    }

    // Run first attempt on next animation frame
    requestAnimationFrame(() => {
      attemptScroll()
      // Continue polling every 50ms while async cards/charts/tables load
      restoreTimer = setInterval(attemptScroll, 50)
    })
  }

  // 6. Router navigation hooks
  router.afterEach((to, from) => {
    const isSamePath = from && from.path === to.path
    const isInitialLoad = !from || !from.name

    if (isSamePath || isInitialLoad) {
      // Page reload, auto-refresh, or same path query update -> restore scroll
      restoreScrollPosition(to.path)
    } else {
      // Navigated to a completely different page -> clear target scroll so new page starts at top
      try {
        sessionStorage.removeItem(SCROLL_STORAGE_PREFIX + to.path)
      } catch {}
      isRestoring = false
      if (restoreTimer) {
        clearInterval(restoreTimer)
        restoreTimer = null
      }
    }
  })

  // Initial trigger for immediate page load
  if (router.currentRoute.value?.path) {
    restoreScrollPosition(router.currentRoute.value.path)
  }
}

