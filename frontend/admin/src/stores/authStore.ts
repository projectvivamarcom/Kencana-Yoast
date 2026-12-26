import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, RoleName, LoginCredentials } from '../types/auth'
import { loginApi, logoutApi, fetchCurrentUserApi } from '../services/api'
import router from '../router'

const TOKEN_KEY = 'kencana_auth_token'
const USER_KEY = 'kencana_auth_user'

export const useAuthStore = defineStore('auth', () => {
  // Purge any legacy mock tokens from localStorage immediately
  const rawToken = localStorage.getItem(TOKEN_KEY)
  if (rawToken && rawToken.startsWith('mock-demo-token-')) {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  // State
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))
  const user = ref<User | null>(null)
  const isLoading = ref<boolean>(false)
  const authError = ref<string | null>(null)
  const hasSyncedSession = ref<boolean>(false)
  let lastSyncedAt = 0
  let inFlightFetch: Promise<void> | null = null

  // Try to parse cached user on initial load
  try {
    const cachedUser = localStorage.getItem(USER_KEY)
    if (cachedUser) {
      user.value = JSON.parse(cachedUser)
    }
  } catch (e) {
    console.error('Failed to parse cached user:', e)
  }

  // Getters
  const isAuthenticated = computed<boolean>(() => !!token.value && !!user.value)
  const role = computed<RoleName | null>(() => user.value?.role || null)
  const permissions = computed<string[]>(() => user.value?.permissions || [])

  const isSuperAdmin = computed<boolean>(() => role.value === 'super_admin')
  const isAdmin = computed<boolean>(() => role.value === 'admin')
  const isContentWriter = computed<boolean>(() => role.value === 'content_writer')
  const isHR = computed<boolean>(() => role.value === 'hr')
  const isPurchase = computed<boolean>(() => role.value === 'purchase')
  const isTelemarketing = computed<boolean>(() => role.value === 'telemarketing')
  const isEventPic = computed<boolean>(() => role.value === 'event_pic')
  const isEventStaff = computed<boolean>(() => ['event_marketing', 'staff_event_1', 'staff_event_2'].includes(role.value ?? ''))
  const isEventMarketing = computed<boolean>(() => ['event_marketing', 'staff_event_1', 'staff_event_2'].includes(role.value ?? '') || isSuperAdmin.value)
  const isEventDireksi = computed<boolean>(() => role.value === 'event_direksi')
  const isEventOnlyUser = computed<boolean>(() => {
    return (isEventPic.value || isEventStaff.value || isEventDireksi.value) && !isSuperAdmin.value && !isAdmin.value
  })

  const isSocialMediaAnalyst = computed<boolean>(() => role.value === 'social_media_analyst')
  const isProductionTeam = computed<boolean>(() => role.value === 'production_team')
  const isContentRequester = computed<boolean>(() => role.value === 'content_requester')
  const hasAnySocmedPermission = computed<boolean>(() =>
    permissions.value.some((p) => p.startsWith('socmed.'))
  )
  const isSocmedOnlyUser = computed<boolean>(() => {
    return (isSocialMediaAnalyst.value || isProductionTeam.value || isContentRequester.value) && !isSuperAdmin.value && !isAdmin.value
  })

  const isBudgetAdmin = computed<boolean>(() => role.value === 'budget_admin')
  const isBranding = computed<boolean>(() => role.value === 'branding')
  const hasAnyBudgetPermission = computed<boolean>(() =>
    permissions.value.some((p) => p.startsWith('budget.'))
  )
  const isBudgetOnlyUser = computed<boolean>(() => {
    if (isSuperAdmin.value || isAdmin.value) return false
    if (isBudgetAdmin.value || isBranding.value) return true
    return (
      !hasPermission('dashboard.view') &&
      hasAnyBudgetPermission.value &&
      !hasPermission('events.view') &&
      !hasPermission('socmed.view') &&
      !hasPermission('nmcc.dashboard.view')
    )
  })

  const isNmccSuperAdmin = computed<boolean>(() => role.value === 'nmcc_super_admin')
  const isNmccManagement = computed<boolean>(() => role.value === 'nmcc_management' || role.value === 'event_direksi')
  const isNmccManager = computed<boolean>(() => role.value === 'nmcc_manager' || role.value === 'nmcc_marketing')
  const isNmccSupervisor = computed<boolean>(() => role.value === 'nmcc_supervisor')
  const isNmccPic = computed<boolean>(() => role.value === 'nmcc_pic')
  const isNmccMarketing = computed<boolean>(() =>
    role.value === 'nmcc_marketing' ||
    role.value === 'nmcc_manager' ||
    role.value === 'nmcc_supervisor' ||
    role.value === 'nmcc_pic'
  )
  const isNmccReadOnly = computed<boolean>(() => isNmccManagement.value || isNmccSuperAdmin.value)
  const canNmccWrite = computed<boolean>(() =>
    !isNmccReadOnly.value && (isNmccMarketing.value || isSuperAdmin.value || isAdmin.value)
  )
  const canNmccApprove = computed<boolean>(() =>
    !isNmccReadOnly.value && (isNmccManager.value || isSuperAdmin.value || isAdmin.value)
  )
  const canNmccVerify = computed<boolean>(() =>
    !isNmccReadOnly.value && (isNmccSupervisor.value || isNmccManager.value || isSuperAdmin.value || isAdmin.value)
  )
  const isNmccOnlyUser = computed<boolean>(() => {
    return (isNmccMarketing.value || isNmccManagement.value || isNmccSuperAdmin.value) && !isSuperAdmin.value && !isAdmin.value
  })

  /**
   * Check if the authenticated user has a specific role or any of the given roles
   */
  function hasRole(roles: RoleName | RoleName[]): boolean {
    if (!user.value || !role.value) return false
    if (Array.isArray(roles)) {
      return roles.includes(role.value)
    }
    return role.value === roles
  }

  /**
   * Check if the user has a specific granular permission
   * Super Admin automatically satisfies all permission checks.
   */
  function hasPermission(permission: string): boolean {
    if (!user.value) return false
    if (isSuperAdmin.value) return true
    return permissions.value.includes(permission)
  }

  /**
   * Log in user with credentials via backend API
   */
  async function login(credentials: LoginCredentials): Promise<boolean> {
    isLoading.value = true
    authError.value = null

    try {
      const response = await loginApi(credentials)
      
      token.value = response.token
      user.value = response.user

      localStorage.setItem(TOKEN_KEY, response.token)
      localStorage.setItem(USER_KEY, JSON.stringify(response.user))
      hasSyncedSession.value = true
      lastSyncedAt = Date.now()

      return true
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Login gagal. Periksa username/email dan password Anda.'
      authError.value = message
      throw new Error(message)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Fetch current user profile and permissions from backend to stay in sync
   */
  async function fetchCurrentUser(options: { force?: boolean } = {}): Promise<void> {
    if (!token.value) return
    if (inFlightFetch) return inFlightFetch

    const isFresh = hasSyncedSession.value && Date.now() - lastSyncedAt < 10_000
    if (!options.force && isFresh) return

    inFlightFetch = (async () => {
      try {
        const freshUser = await fetchCurrentUserApi()
        user.value = freshUser
        localStorage.setItem(USER_KEY, JSON.stringify(freshUser))
        hasSyncedSession.value = true
        lastSyncedAt = Date.now()
      } catch (err: any) {
        if (err.response?.status === 401) {
          logout()
        }
      } finally {
        inFlightFetch = null
      }
    })()

    return inFlightFetch
  }

  /**
   * Log out user, revoke token, clear local state, and redirect to /login
   */
  async function logout(): Promise<void> {
    try {
      if (token.value) {
        await logoutApi()
      }
    } catch (e) {
      console.warn('Logout API error (token may already be invalid):', e)
    } finally {
      token.value = null
      user.value = null
      hasSyncedSession.value = false
      lastSyncedAt = 0
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      router.push('/login')
    }
  }

  return {
    // State
    token,
    user,
    isLoading,
    authError,
    hasSyncedSession,

    // Getters
    isAuthenticated,
    role,
    permissions,
    isSuperAdmin,
    isAdmin,
    isContentWriter,
    isHR,
    isPurchase,
    isTelemarketing,
    isEventPic,
    isEventStaff,
    isEventMarketing,
    isEventDireksi,
    isEventOnlyUser,
    isSocialMediaAnalyst,
    isProductionTeam,
    isContentRequester,
    hasAnySocmedPermission,
    isSocmedOnlyUser,
    isBudgetAdmin,
    isBranding,
    hasAnyBudgetPermission,
    isBudgetOnlyUser,
    isNmccSuperAdmin,
    isNmccManagement,
    isNmccManager,
    isNmccSupervisor,
    isNmccPic,
    isNmccMarketing,
    isNmccReadOnly,
    canNmccWrite,
    canNmccApprove,
    canNmccVerify,
    isNmccOnlyUser,

    // Methods
    hasRole,
    hasPermission,
    login,
    logout,
    fetchCurrentUser,
  }
})
