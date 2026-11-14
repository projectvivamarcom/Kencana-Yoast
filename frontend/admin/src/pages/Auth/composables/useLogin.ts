import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../../stores/authStore'

export function useLogin() {
  const router = useRouter()
  const route = useRoute()
  const authStore = useAuthStore()

  const email = ref('')
  const password = ref('')
  const showPassword = ref(false)
  const rememberMe = ref(false)
  const errorMessage = ref<string | null>(null)
  const isSubmitting = ref(false)

  async function handleLogin() {
    if (!email.value || !password.value) {
      errorMessage.value = 'Mohon isi username/email dan kata sandi Anda.'
      return
    }

    isSubmitting.value = true
    errorMessage.value = null

    try {
      await authStore.login({
        email: email.value.trim(),
        password: password.value,
      })

      let redirectPath = (route.query.redirect as string)
      if (!redirectPath || redirectPath === '/dashboard') {
        if (authStore.isEventPic) {
          redirectPath = '/events'
        } else if (authStore.isEventStaff || authStore.isEventDireksi || authStore.isEventOnlyUser) {
          redirectPath = '/events/dashboard'
        } else {
          redirectPath = '/dashboard'
        }
      }
      router.push(redirectPath)
    } catch (err: any) {
      errorMessage.value = err.message || 'Username/email atau password salah.'
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    email,
    password,
    showPassword,
    rememberMe,
    errorMessage,
    isSubmitting,
    handleLogin
  }
}
