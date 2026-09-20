import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../../stores/authStore'

export function useLogin() {
  const router = useRouter()
  const route = useRoute()
  const authStore = useAuthStore()

  const email = ref('superadmin@example.com')
  const password = ref('password123')
  const showPassword = ref(false)
  const rememberMe = ref(true)
  const errorMessage = ref<string | null>(null)
  const isSubmitting = ref(false)

  function selectAccount(accEmail: string) {
    email.value = accEmail
    password.value = 'password123'
    errorMessage.value = null
  }

  async function handleLogin() {
    if (!email.value || !password.value) {
      errorMessage.value = 'Mohon isi email dan kata sandi Anda.'
      return
    }

    isSubmitting.value = true
    errorMessage.value = null

    try {
      await authStore.login({
        email: email.value,
        password: password.value,
      })

      const redirectPath = (route.query.redirect as string) || '/dashboard'
      router.push(redirectPath)
    } catch (err: any) {
      errorMessage.value = err.message || 'Email atau password salah.'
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
    selectAccount,
    handleLogin
  }
}
