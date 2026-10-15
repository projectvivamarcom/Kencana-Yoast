<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Mail, 
  KeyRound, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  Home
} from 'lucide-vue-next'
import { useMemberAuth } from '~/composables/useMemberAuth'
import { useI18n } from '~/composables/useI18n'

const route = useRoute()
const router = useRouter()
const { resetPassword, openAuthModal } = useMemberAuth()
const { t, locale } = useI18n()

definePageMeta({
  alias: ['/reset-password']
})

// Page Meta & SEO Head
useHead({
  title: computed(() => locale.value === 'en' ? 'Reset Password - KENCANA Member Area' : 'Atur Ulang Kata Sandi - KENCANA Member Area'),
  meta: [
    { 
      name: 'description', 
      content: computed(() => locale.value === 'en' ? 'Reset password page for KENCANA Member Area account.' : 'Halaman pengaturan ulang kata sandi akun KENCANA Member Area.') 
    },
    { name: 'robots', content: 'noindex, nofollow' }
  ]
})

const token = ref('')
const email = ref('')
const isTokenMissing = ref(false)

const form = reactive({
  password: '',
  password_confirmation: '',
})

const showPassword = ref(false)
const showConfirmPassword = ref(false)

const isLoading = ref(false)
const errorMessage = ref('')
const isSuccess = ref(false)
const successMessage = ref('')

onMounted(() => {
  const queryToken = route.query.token as string
  const queryEmail = route.query.email as string

  if (!queryToken || !queryEmail) {
    isTokenMissing.value = true
    errorMessage.value = locale.value === 'en'
      ? 'The password reset link is invalid or incomplete. Please ensure you open the official link from your email.'
      : 'Tautan reset kata sandi tidak valid atau tidak lengkap. Pastikan Anda membuka tautan resmi dari email Anda.'
  } else {
    token.value = queryToken
    email.value = queryEmail
  }
})

const handleSubmit = async () => {
  errorMessage.value = ''

  if (!form.password) {
    errorMessage.value = locale.value === 'en' ? 'New password is required.' : 'Kata sandi baru wajib diisi.'
    return
  }
  if (form.password.length < 6) {
    errorMessage.value = locale.value === 'en' ? 'New password must be at least 6 characters.' : 'Kata sandi baru minimal 6 karakter.'
    return
  }
  if (form.password !== form.password_confirmation) {
    errorMessage.value = locale.value === 'en' ? 'Password confirmation does not match the new password.' : 'Konfirmasi kata sandi tidak cocok dengan kata sandi baru.'
    return
  }

  isLoading.value = true
  const res = await resetPassword({
    email: email.value,
    token: token.value,
    password: form.password,
    password_confirmation: form.password_confirmation,
  })
  isLoading.value = false

  if (res.success) {
    isSuccess.value = true
    successMessage.value = res.message || (locale.value === 'en' ? 'Your password has been changed successfully!' : 'Kata sandi Anda berhasil diubah!')
  } else {
    errorMessage.value = res.message || (locale.value === 'en' ? 'Failed to reset password. The link may have expired.' : 'Gagal mengatur ulang kata sandi. Tautan mungkin telah kadaluarsa.')
  }
}

const handleOpenLogin = () => {
  openAuthModal({ mode: 'login' })
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
    <div class="sm:mx-auto sm:w-full sm:max-w-md px-4">
      <!-- Brand Logo -->
      <div class="text-center mb-6">
        <NuxtLink to="/" class="inline-block transition-transform hover:scale-105">
          <img 
            src="/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp" 
            alt="Kencana Ahlinya Baja Ringan" 
            class="h-10 sm:h-12 w-auto mx-auto object-contain"
          />
        </NuxtLink>
      </div>

      <!-- Main Card -->
      <div class="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <!-- Red Header Banner -->
        <div class="bg-gradient-to-r from-red-700 via-red-600 to-red-800 p-6 sm:p-7 text-white text-center relative overflow-hidden">
          <div class="absolute -right-6 -bottom-6 opacity-10 pointer-events-none">
            <ShieldCheck class="w-36 h-36 text-white" />
          </div>

          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider mb-2">
            <KeyRound class="w-3.5 h-3.5 text-red-200" />
            <span>{{ t('auth.member_area') }}</span>
          </div>

          <h2 class="text-xl sm:text-2xl font-black tracking-tight leading-tight">
            {{ t('auth.reset_title') }}
          </h2>
          <p class="text-xs sm:text-sm text-red-100/90 mt-1 max-w-sm mx-auto leading-relaxed">
            {{ t('auth.reset_subtitle') }}
          </p>
        </div>

        <!-- Card Body -->
        <div class="p-6 sm:p-8">
          <!-- Alert Error -->
          <div 
            v-if="errorMessage" 
            class="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium flex items-start gap-2.5 animate-fadeIn"
          >
            <AlertCircle class="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0 mt-0.5" />
            <div class="flex-1">{{ errorMessage }}</div>
          </div>

          <!-- SUCCESS STATE -->
          <div v-if="isSuccess" class="text-center py-4 space-y-4 animate-fadeIn">
            <div class="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center border border-emerald-200 shadow-xs">
              <CheckCircle2 class="w-8 h-8" />
            </div>

            <div>
              <h3 class="text-lg font-bold text-slate-900">{{ t('auth.reset_success_title') }}</h3>
              <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
                {{ successMessage }}
              </p>
            </div>

            <div class="pt-4 flex flex-col gap-2.5">
              <button 
                type="button"
                @click="handleOpenLogin"
                class="w-full py-3.5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <span>{{ locale === 'en' ? 'Log In Now' : 'Masuk Sekarang' }}</span>
                <ArrowRight class="w-4 h-4" />
              </button>

              <NuxtLink 
                to="/" 
                class="w-full py-3 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-colors text-center inline-flex items-center justify-center gap-2"
              >
                <Home class="w-4 h-4" />
                <span>{{ t('auth.back_to_home') }}</span>
              </NuxtLink>
            </div>
          </div>

          <!-- INVALID / MISSING TOKEN STATE -->
          <div v-else-if="isTokenMissing" class="text-center py-4 space-y-4">
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {{ t('auth.invalid_token_help') }}
            </p>

            <div class="pt-3 flex flex-col gap-2.5">
              <button 
                type="button"
                @click="openAuthModal({ mode: 'forgot-password' })"
                class="w-full py-3.5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{{ t('auth.request_new_link') }}</span>
                <ArrowRight class="w-4 h-4" />
              </button>

              <NuxtLink 
                to="/" 
                class="w-full py-3 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-colors text-center inline-flex items-center justify-center gap-2"
              >
                <Home class="w-4 h-4" />
                <span>{{ t('auth.back_to_home') }}</span>
              </NuxtLink>
            </div>
          </div>

          <!-- FORM STATE -->
          <form v-else @submit.prevent="handleSubmit" class="space-y-4">
            <!-- Email (Read-only) -->
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {{ locale === 'en' ? 'Account Email Address' : 'Alamat Email Akun' }}
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail class="w-4 h-4" />
                </div>
                <input 
                  :value="email"
                  type="email"
                  readonly
                  disabled
                  class="w-full pl-10 pr-3.5 py-3 bg-slate-100 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-600 cursor-not-allowed font-medium select-none"
                />
              </div>
            </div>

            <!-- Kata Sandi Baru -->
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {{ t('auth.new_password') }} <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock class="w-4 h-4" />
                </div>
                <input 
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  autofocus
                  :placeholder="t('auth.password_placeholder')"
                  class="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                />
                <button 
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
                  :aria-label="showPassword ? (locale === 'en' ? 'Hide password' : 'Sembunyikan kata sandi') : (locale === 'en' ? 'Show password' : 'Tampilkan kata sandi')"
                >
                  <Eye v-if="!showPassword" class="w-4 h-4" />
                  <EyeOff v-else class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Konfirmasi Kata Sandi Baru -->
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {{ t('auth.confirm_new_password') }} <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock class="w-4 h-4" />
                </div>
                <input 
                  v-model="form.password_confirmation"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  required
                  :placeholder="t('auth.password_confirmation_placeholder')"
                  class="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                />
                <button 
                  type="button"
                  @click="showConfirmPassword = !showConfirmPassword"
                  class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
                  :aria-label="showConfirmPassword ? (locale === 'en' ? 'Hide password' : 'Sembunyikan kata sandi') : (locale === 'en' ? 'Show password' : 'Tampilkan kata sandi')"
                >
                  <Eye v-if="!showConfirmPassword" class="w-4 h-4" />
                  <EyeOff v-else class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Submit Button -->
            <div class="pt-3">
              <button 
                type="submit"
                :disabled="isLoading"
                class="w-full py-3.5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
              >
                <span v-if="isLoading" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span v-else class="flex items-center gap-2">
                  {{ t('auth.save_new_password') }}
                  <ArrowRight class="w-4 h-4" />
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Security Trust Footer -->
      <div class="text-center mt-6 text-xs text-slate-400">
        &copy; {{ new Date().getFullYear() }} PT Kencana Maju Bersama. {{ t('auth.all_rights_reserved') }}
      </div>
    </div>
  </div>
</template>
