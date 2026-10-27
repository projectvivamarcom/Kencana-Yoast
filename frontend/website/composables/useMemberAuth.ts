import { ref, computed } from 'vue'

export interface MemberUser {
  id: number
  name: string
  username: string
  email: string
  phone?: string | null
  role?: string
  role_label?: string
  estimations_count?: number
  applications_count?: number
}

export interface EstimationRecord {
  id: number
  calculation_type: string
  title: string
  inputs: Record<string, any>
  results: Record<string, any>
  total_cost?: number | null
  notes?: string | null
  ticket_code?: string
  contact_status?: 'inbound_cs' | 'completed' | 'escalated' | 'follow_up' | 'order' | 'pending' | string
  sp_number?: string | null
  order_amount?: string | number | null
  contacted_at?: string | null
  admin_notes?: string | null
  created_at: string
  updated_at: string
}

export interface CareerApplicationRecord {
  id: number
  job_id?: string | null
  job_title: string
  full_name: string
  email: string
  phone: string
  bio?: string | null
  cv_path?: string | null
  cv_filename?: string | null
  status: string
  created_at: string
}

// Global shared state across components
const user = ref<MemberUser | null>(null)
const token = ref<string | null>(null)
const isInitialized = ref(false)

// Auth Modal state
const isAuthModalOpen = ref(false)
const authModalMode = ref<'login' | 'register' | 'forgot-password'>('login')
const authModalTitle = ref('Masuk ke Akun KENCANA')
const authModalSubtitle = ref('')
const authSuccessCallback = ref<((user: MemberUser) => void) | null>(null)

// Member History Drawer state
const isHistoryDrawerOpen = ref(false)
const historyDrawerTab = ref<'estimations' | 'applications' | 'profile'>('estimations')

export const useMemberAuth = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public?.apiBase || ''

  const isLoggedIn = computed(() => !!token.value && !!user.value)

  /**
   * Save session data to state and localStorage
   */
  const setSession = (newToken: string, newUser: MemberUser) => {
    token.value = newToken
    user.value = newUser
    if (process.client) {
      localStorage.setItem('kencana_member_token', newToken)
      localStorage.setItem('kencana_member_user', JSON.stringify(newUser))
    }
  }

  /**
   * Open the authentication modal with customized context
   */
  const openAuthModal = (options?: {
    mode?: 'login' | 'register' | 'forgot-password'
    title?: string
    subtitle?: string
    onSuccess?: (user: MemberUser) => void
  }) => {
    authModalMode.value = options?.mode || 'login'
    authModalTitle.value = options?.title || (
      options?.mode === 'register' 
        ? 'Daftar Akun KENCANA' 
        : (options?.mode === 'forgot-password' ? 'Lupa Kata Sandi' : 'Masuk ke Akun KENCANA')
    )
    authModalSubtitle.value = options?.subtitle || ''
    authSuccessCallback.value = options?.onSuccess || null
    isAuthModalOpen.value = true
  }

  const closeAuthModal = () => {
    isAuthModalOpen.value = false
    authSuccessCallback.value = null
  }

  /**
   * Open Member History Drawer
   */
  const openHistoryDrawer = (tab: 'estimations' | 'applications' | 'profile' = 'estimations') => {
    historyDrawerTab.value = tab
    isHistoryDrawerOpen.value = true
  }

  const closeHistoryDrawer = () => {
    isHistoryDrawerOpen.value = false
  }

  /**
   * Member Login (Email or Username + Password)
   */
  const login = async (loginInput: string, passwordInput: string) => {
    try {
      const res = await $fetch<{
        status: string
        message: string
        token: string
        user: MemberUser
      }>(`${apiBase}/api/v1/member/login`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: {
          login: loginInput,
          password: passwordInput,
        },
      })

      if (res.status === 'success' && res.token && res.user) {
        setSession(res.token, res.user)
        if (authSuccessCallback.value) {
          authSuccessCallback.value(res.user)
        }
        closeAuthModal()
        return { success: true, message: res.message, user: res.user }
      }
      return { success: false, message: 'Gagal melakukan login.' }
    } catch (err: any) {
      const message = err.data?.message || err.message || 'Terjadi kesalahan saat masuk. Silakan coba lagi.'
      return { success: false, message }
    }
  }

  /**
   * Member Registration
   */
  const register = async (payload: {
    username: string
    email: string
    phone: string
    password: string
    password_confirmation: string
    name?: string
  }) => {
    try {
      const res = await $fetch<{
        status: string
        message: string
        token: string
        user: MemberUser
      }>(`${apiBase}/api/v1/member/register`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: payload,
      })

      if (res.status === 'success' && res.token && res.user) {
        setSession(res.token, res.user)
        if (authSuccessCallback.value) {
          authSuccessCallback.value(res.user)
        }
        closeAuthModal()
        return { success: true, message: res.message, user: res.user }
      }
      return { success: false, message: 'Gagal melakukan pendaftaran.' }
    } catch (err: any) {
      const message = err.data?.message || err.message || 'Pendaftaran gagal. Periksa data Anda.'
      return { success: false, message, errors: err.data?.errors }
    }
  }

  /**
   * Member Logout
   */
  const logout = async () => {
    if (token.value) {
      try {
        await $fetch(`${apiBase}/api/v1/member/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token.value}`,
          },
        })
      } catch {
        // Ignore server error on logout
      }
    }
    token.value = null
    user.value = null
    if (process.client) {
      localStorage.removeItem('kencana_member_token')
      localStorage.removeItem('kencana_member_user')
    }
    closeHistoryDrawer()
  }

  /**
   * Request Password Reset link to email
   */
  const forgotPassword = async (emailInput: string) => {
    try {
      const res = await $fetch<{
        status: string
        message: string
      }>(`${apiBase}/api/v1/member/forgot-password`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: { email: emailInput },
      })
      return { success: true, message: res.message }
    } catch (err: any) {
      const message = err.data?.message || err.message || 'Gagal mengirim email reset kata sandi.'
      return { success: false, message }
    }
  }

  /**
   * Reset Password with token
   */
  const resetPassword = async (payload: {
    email: string
    token: string
    password: string
    password_confirmation: string
  }) => {
    try {
      const res = await $fetch<{
        status: string
        message: string
      }>(`${apiBase}/api/v1/member/reset-password`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: payload,
      })
      return { success: true, message: res.message }
    } catch (err: any) {
      const message = err.data?.message || err.message || 'Gagal mengatur ulang kata sandi.'
      return { success: false, message, errors: err.data?.errors }
    }
  }

  /**
   * Fetch latest profile
   */
  const fetchProfile = async () => {
    if (!token.value) return null
    try {
      const res = await $fetch<{
        status: string
        user: MemberUser
      }>(`${apiBase}/api/v1/member/me`, {
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      })
      if (res.status === 'success' && res.user) {
        user.value = { ...user.value, ...res.user }
        if (process.client) {
          localStorage.setItem('kencana_member_user', JSON.stringify(user.value))
        }
        return res.user
      }
    } catch {
      // If 401 unauthenticated, clear session
      logout()
    }
    return null
  }

  /**
   * Update Profile
   */
  const updateProfile = async (payload: {
    name: string
    phone: string
    current_password?: string
    new_password?: string
    new_password_confirmation?: string
  }) => {
    if (!token.value) return { success: false, message: 'Belum masuk ke akun.' }
    try {
      const res = await $fetch<{
        status: string
        message: string
        user: MemberUser
      }>(`${apiBase}/api/v1/member/profile`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
        body: payload,
      })
      if (res.status === 'success') {
        user.value = { ...user.value, ...res.user }
        if (process.client) {
          localStorage.setItem('kencana_member_user', JSON.stringify(user.value))
        }
        return { success: true, message: res.message }
      }
      return { success: false, message: 'Gagal memperbarui profil.' }
    } catch (err: any) {
      return { success: false, message: err.data?.message || 'Gagal memperbarui profil.' }
    }
  }

  /**
   * Save an estimation calculation to member account
   */
  const saveEstimation = async (payload: {
    calculation_type: 'rangkaAtap' | 'kebutuhanAtap' | 'paraPara' | 'furing'
    title?: string
    inputs: Record<string, any>
    results: Record<string, any>
    total_cost?: number
    notes?: string
  }) => {
    if (!token.value) return { success: false, message: 'Silakan login terlebih dahulu.' }
    try {
      const res = await $fetch<{
        status: string
        message: string
        data: EstimationRecord
      }>(`${apiBase}/api/v1/member/estimations`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
        body: payload,
      })
      if (res.status === 'success') {
        if (user.value) {
          user.value.estimations_count = (user.value.estimations_count || 0) + 1
        }
        return { success: true, message: res.message, data: res.data }
      }
      return { success: false, message: 'Gagal menyimpan estimasi.' }
    } catch (err: any) {
      return { success: false, message: err.data?.message || 'Gagal menyimpan estimasi.' }
    }
  }

  /**
   * Fetch member's estimation histories
   */
  const getEstimations = async (page = 1) => {
    if (!token.value) return { data: [], pagination: null }
    try {
      const res = await $fetch<{
        status: string
        data: EstimationRecord[]
        pagination: any
      }>(`${apiBase}/api/v1/member/estimations?page=${page}`, {
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      })
      return res
    } catch {
      return { data: [], pagination: null }
    }
  }

  /**
   * Delete estimation record
   */
  const deleteEstimation = async (id: number) => {
    if (!token.value) return false
    try {
      await $fetch(`${apiBase}/api/v1/member/estimations/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      })
      if (user.value && user.value.estimations_count && user.value.estimations_count > 0) {
        user.value.estimations_count--
      }
      return true
    } catch {
      return false
    }
  }

  /**
   * Mark estimation consultation as completed
   */
  const markEstimationCompleted = async (id: number) => {
    if (!token.value) return { success: false, message: 'Silakan login terlebih dahulu.' }
    try {
      const res = await $fetch<{
        status: string
        message: string
        data: EstimationRecord
      }>(`${apiBase}/api/v1/member/estimations/${id}/mark-completed`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      })
      if (res.status === 'success') {
        return { success: true, message: res.message, data: res.data }
      }
      return { success: false, message: 'Gagal memperbarui status.' }
    } catch (err: any) {
      return { success: false, message: err.data?.message || 'Gagal memperbarui status konsultasi.' }
    }
  }

  /**
   * Submit career application
   */
  const submitCareerApplication = async (formData: FormData) => {
    const headers: Record<string, string> = {}
    if (token.value) {
      headers['Authorization'] = `Bearer ${token.value}`
    }
    try {
      const res = await $fetch<{
        status: string
        message: string
        data: CareerApplicationRecord
      }>(`${apiBase}/api/v1/member/applications`, {
        method: 'POST',
        headers,
        body: formData,
      })
      if (res.status === 'success') {
        if (user.value) {
          user.value.applications_count = (user.value.applications_count || 0) + 1
        }
        return { success: true, message: res.message, data: res.data }
      }
      return { success: false, message: 'Gagal mengirim lamaran.' }
    } catch (err: any) {
      return {
        success: false,
        message: err.data?.message || 'Gagal mengirim lamaran.',
        errors: err.data?.errors,
        incomplete_sections: err.data?.incomplete_sections,
      }
    }
  }

  /**
   * Fetch member's career applications
   */
  const getCareerApplications = async (page = 1) => {
    if (!token.value) return { data: [], pagination: null }
    try {
      const res = await $fetch<{
        status: string
        data: CareerApplicationRecord[]
        pagination: any
      }>(`${apiBase}/api/v1/member/applications?page=${page}`, {
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      })
      return res
    } catch {
      return { data: [], pagination: null }
    }
  }

  // Initialize from localStorage if on client
  const initAuth = () => {
    if (process.client && !isInitialized.value) {
      isInitialized.value = true
      const savedToken = localStorage.getItem('kencana_member_token')
      const savedUser = localStorage.getItem('kencana_member_user')
      if (savedToken && savedUser) {
        try {
          token.value = savedToken
          user.value = JSON.parse(savedUser)
          // Silently refresh profile in background
          fetchProfile().catch(() => {})
        } catch {
          token.value = null
          user.value = null
          if (process.client) {
            localStorage.removeItem('kencana_member_token')
            localStorage.removeItem('kencana_member_user')
          }
        }
      }
    }
  }

  // Auto-initialize on client immediately whenever composable is called
  if (process.client && !isInitialized.value) {
    initAuth()
  }

  return {
    user,
    token,
    isLoggedIn,
    isInitialized,
    isAuthModalOpen,
    authModalMode,
    authModalTitle,
    authModalSubtitle,
    isHistoryDrawerOpen,
    historyDrawerTab,
    initAuth,
    setSession,
    openAuthModal,
    closeAuthModal,
    openHistoryDrawer,
    closeHistoryDrawer,
    login,
    register,
    forgotPassword,
    resetPassword,
    logout,
    fetchProfile,
    updateProfile,
    saveEstimation,
    getEstimations,
    deleteEstimation,
    markEstimationCompleted,
    submitCareerApplication,
    getCareerApplications,
  }
}
