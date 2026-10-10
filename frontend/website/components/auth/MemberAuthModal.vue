<script setup lang="ts">
import { ref, reactive, watch, onMounted, onUnmounted } from 'vue'
import { 
  X, 
  LogIn, 
  UserPlus, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  KeyRound
} from 'lucide-vue-next'
import { useMemberAuth } from '~/composables/useMemberAuth'

const {
  isAuthModalOpen,
  authModalMode,
  authModalTitle,
  authModalSubtitle,
  closeAuthModal,
  login,
  register,
  forgotPassword,
} = useMemberAuth()

// Active Tab
const activeTab = ref<'login' | 'register' | 'forgot-password'>('login')

// Sync tab with modal mode
watch(authModalMode, (mode) => {
  activeTab.value = mode
})

watch(isAuthModalOpen, (isOpen) => {
  if (isOpen) {
    activeTab.value = authModalMode.value
    errorMessage.value = ''
    successMessage.value = ''
    isForgotSubmitted.value = false
    if (process.client) {
      document.body.style.overflow = 'hidden'
    }
  } else {
    if (process.client) {
      document.body.style.overflow = ''
    }
  }
})

// Password Visibility
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// Loading & Message States
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const isForgotSubmitted = ref(false)

// Form States
const loginForm = reactive({
  login: '',
  password: '',
  remember: true,
})

const registerForm = reactive({
  name: '',
  username: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
})

const forgotPasswordForm = reactive({
  email: '',
})

// Reset Forms
const resetForms = () => {
  loginForm.login = ''
  loginForm.password = ''
  registerForm.name = ''
  registerForm.username = ''
  registerForm.email = ''
  registerForm.phone = ''
  registerForm.password = ''
  registerForm.password_confirmation = ''
  forgotPasswordForm.email = ''
  isForgotSubmitted.value = false
  errorMessage.value = ''
  successMessage.value = ''
}

// Handle Forgot Password Submit
const handleForgotPasswordSubmit = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!forgotPasswordForm.email.trim()) {
    errorMessage.value = 'Silakan masukkan alamat email akun KENCANA Anda.'
    return
  }

  isLoading.value = true
  const res = await forgotPassword(forgotPasswordForm.email.trim())
  isLoading.value = false

  if (res.success) {
    isForgotSubmitted.value = true
    successMessage.value = res.message || 'Tautan reset kata sandi telah dikirim ke email Anda.'
  } else {
    errorMessage.value = res.message || 'Gagal mengirim email reset kata sandi. Silakan periksa kembali email Anda.'
  }
}

// Handle Login Submit
const handleLoginSubmit = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!loginForm.login.trim() || !loginForm.password) {
    errorMessage.value = 'Silakan isi Email/Username dan Kata Sandi Anda.'
    return
  }

  isLoading.value = true
  const res = await login(loginForm.login.trim(), loginForm.password)
  isLoading.value = false

  if (res.success) {
    successMessage.value = res.message || 'Login berhasil!'
    setTimeout(() => {
      resetForms()
    }, 600)
  } else {
    errorMessage.value = res.message || 'Login gagal. Silakan periksa kembali data Anda.'
  }
}

// Handle Register Submit
const handleRegisterSubmit = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!registerForm.name.trim()) {
    errorMessage.value = 'Nama lengkap wajib diisi.'
    return
  }
  if (registerForm.name.trim().length < 2) {
    errorMessage.value = 'Nama lengkap minimal 2 karakter.'
    return
  }
  if (!registerForm.username.trim()) {
    errorMessage.value = 'Username wajib diisi.'
    return
  }
  if (!registerForm.email.trim()) {
    errorMessage.value = 'Alamat email wajib diisi.'
    return
  }
  if (!registerForm.phone.trim()) {
    errorMessage.value = 'Nomor telepon / WhatsApp wajib diisi.'
    return
  }
  if (!registerForm.password) {
    errorMessage.value = 'Kata sandi wajib diisi.'
    return
  }
  if (registerForm.password.length < 6) {
    errorMessage.value = 'Kata sandi minimal 6 karakter.'
    return
  }
  if (registerForm.password !== registerForm.password_confirmation) {
    errorMessage.value = 'Konfirmasi kata sandi tidak cocok dengan kata sandi.'
    return
  }

  isLoading.value = true
  const res = await register({
    name: registerForm.name.trim(),
    username: registerForm.username.trim(),
    email: registerForm.email.trim(),
    phone: registerForm.phone.trim(),
    password: registerForm.password,
    password_confirmation: registerForm.password_confirmation,
  })
  isLoading.value = false

  if (res.success) {
    successMessage.value = res.message || 'Pendaftaran berhasil!'
    setTimeout(() => {
      resetForms()
    }, 600)
  } else {
    errorMessage.value = res.message || 'Pendaftaran gagal. Silakan periksa formulir.'
  }
}

// Keydown Escape
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isAuthModalOpen.value) {
    closeAuthModal()
  }
}

onMounted(() => {
  if (process.client) {
    window.addEventListener('keydown', onKeydown)
  }
})

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('keydown', onKeydown)
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="auth-modal">
      <div 
        v-if="isAuthModalOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
        @click.self="closeAuthModal"
      >
        <div 
          class="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-auto transform transition-all duration-300"
          role="dialog"
          aria-modal="true"
        >
          <!-- Header Banner -->
          <div class="relative bg-gradient-to-r from-red-700 via-red-600 to-red-800 p-6 sm:p-7 text-white overflow-hidden">
            <!-- Decorative Background Graphic -->
            <div class="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
              <ShieldCheck class="w-48 h-48 text-white" />
            </div>

            <!-- Close Button -->
            <button 
              type="button"
              @click="closeAuthModal"
              class="absolute top-4 right-4 p-2 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors focus:outline-none"
              aria-label="Tutup"
            >
              <X class="w-5 h-5" />
            </button>

            <!-- Brand Badge -->
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider mb-2">
              <ShieldCheck class="w-3.5 h-3.5 text-red-200" />
              <span>KENCANA Member Area</span>
            </div>

            <h3 class="text-xl sm:text-2xl font-black tracking-tight leading-tight">
              {{ 
                activeTab === 'forgot-password'
                  ? 'Lupa Kata Sandi?'
                  : (authModalTitle || (activeTab === 'login' ? 'Masuk ke Akun KENCANA' : 'Daftar Akun KENCANA')).replace(/kencana/gi, 'KENCANA') 
              }}
            </h3>
            <p v-if="activeTab === 'forgot-password'" class="text-xs sm:text-sm text-red-100/90 mt-1 max-w-md leading-relaxed">
              Masukkan alamat email terdaftar untuk menerima tautan pengaturan ulang kata sandi.
            </p>
            <p v-else-if="authModalSubtitle" class="text-xs sm:text-sm text-red-100/90 mt-1 max-w-md leading-relaxed">
              {{ authModalSubtitle.replace(/kencana/gi, 'KENCANA') }}
            </p>
            <p v-else class="text-xs sm:text-sm text-red-100/80 mt-1">
              Akses estimasi perhitungan atap, riwayat proyek, dan lamaran karir Anda.
            </p>
          </div>

          <!-- Tab Switcher (Login & Register) -->
          <div v-if="activeTab !== 'forgot-password'" class="flex border-b border-slate-100 bg-slate-50/80 p-1.5">
            <button 
              type="button"
              @click="activeTab = 'login'; errorMessage = ''; successMessage = ''"
              class="flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              :class="activeTab === 'login' 
                ? 'bg-white text-red-600 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'"
            >
              <LogIn class="w-4 h-4" />
              <span>Masuk Akun</span>
            </button>
            <button 
              type="button"
              @click="activeTab = 'register'; errorMessage = ''; successMessage = ''"
              class="flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              :class="activeTab === 'register' 
                ? 'bg-white text-red-600 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'"
            >
              <UserPlus class="w-4 h-4" />
              <span>Daftar Akun Baru</span>
            </button>
          </div>

          <!-- Breadcrumb Back Tab (Forgot Password Mode) -->
          <div v-else class="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-2.5">
            <button 
              type="button"
              @click="activeTab = 'login'; errorMessage = ''; successMessage = ''; isForgotSubmitted = false"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-red-600 transition-colors cursor-pointer"
            >
              <ArrowLeft class="w-3.5 h-3.5" />
              <span>Kembali ke Halaman Masuk</span>
            </button>
            <span class="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
              <KeyRound class="w-3 h-3" />
              Pemulihan Akun
            </span>
          </div>

          <!-- Modal Body -->
          <div class="p-6 sm:p-7">
            <!-- Alert Error -->
            <div 
              v-if="errorMessage" 
              class="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2.5 animate-fadeIn"
            >
              <AlertCircle class="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div class="flex-1">{{ errorMessage }}</div>
            </div>

            <!-- Alert Success -->
            <div 
              v-if="successMessage" 
              class="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-start gap-2.5 animate-fadeIn"
            >
              <CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div class="flex-1">{{ successMessage }}</div>
            </div>

            <!-- ============================================== -->
            <!-- 1. LOGIN FORM -->
            <!-- ============================================== -->
            <form v-if="activeTab === 'login'" @submit.prevent="handleLoginSubmit" class="space-y-4">
              <!-- Username or Email -->
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email atau Username <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="loginForm.login"
                    type="text"
                    required
                    placeholder="nama@email.com atau username"
                    class="w-full pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>

              <!-- Password -->
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Kata Sandi <span class="text-red-500">*</span>
                  </label>
                </div>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="loginForm.password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    placeholder="Masukkan kata sandi Anda"
                    class="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                  />
                  <button 
                    type="button"
                    @click="showPassword = !showPassword"
                    class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
                    aria-label="Tampilkan kata sandi"
                  >
                    <Eye v-if="!showPassword" class="w-4 h-4" />
                    <EyeOff v-else class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- Remember me & Forgot Password -->
              <div class="flex items-center justify-between pt-1 text-xs text-slate-600">
                <label class="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    v-model="loginForm.remember"
                    type="checkbox" 
                    class="rounded border-slate-300 text-red-600 focus:ring-red-500 w-4 h-4 cursor-pointer"
                  />
                  <span class="font-medium text-slate-700">Ingat saya</span>
                </label>
                <button 
                  type="button"
                  @click="activeTab = 'forgot-password'; errorMessage = ''; successMessage = ''; isForgotSubmitted = false"
                  class="font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer transition-colors"
                >
                  Lupa kata sandi?
                </button>
              </div>

              <!-- Submit Button -->
              <div class="pt-2">
                <button 
                  type="submit"
                  :disabled="isLoading"
                  class="w-full py-3.5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
                >
                  <span v-if="isLoading" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span v-else class="flex items-center gap-2">
                    Masuk Sekarang
                    <ArrowRight class="w-4 h-4" />
                  </span>
                </button>
              </div>

              <!-- Footer Switch -->
              <div class="text-center pt-3 text-xs text-slate-500">
                Belum memiliki akun KENCANA? 
                <button 
                  type="button" 
                  @click="activeTab = 'register'; errorMessage = ''; successMessage = ''"
                  class="font-bold text-red-600 hover:text-red-700 underline underline-offset-2 ml-1 cursor-pointer"
                >
                  Daftar di sini
                </button>
              </div>
            </form>

            <!-- ============================================== -->
            <!-- 2. REGISTER FORM -->
            <!-- ============================================== -->
            <form v-else-if="activeTab === 'register'" @submit.prevent="handleRegisterSubmit" class="space-y-3.5">
              <!-- Nama Lengkap -->
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nama Lengkap <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="registerForm.name"
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    class="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>

              <!-- Username -->
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Username <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="registerForm.username"
                    type="text"
                    required
                    placeholder="Contoh: kencana_user"
                    class="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>

              <!-- Email -->
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="registerForm.email"
                    type="email"
                    required
                    placeholder="nama@email.com"
                    class="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>

              <!-- No. Telepon -->
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  No. Telepon / WhatsApp <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="registerForm.phone"
                    type="tel"
                    required
                    placeholder="Contoh: 081234567890"
                    class="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>

              <!-- Password & Confirm Password (Grid) -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <!-- Password -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Password <span class="text-red-500">*</span>
                  </label>
                  <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock class="w-4 h-4" />
                    </div>
                    <input 
                      v-model="registerForm.password"
                      :type="showPassword ? 'text' : 'password'"
                      required
                      placeholder="Min. 6 karakter"
                      class="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                    />
                    <button 
                      type="button"
                      @click="showPassword = !showPassword"
                      class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <Eye v-if="!showPassword" class="w-3.5 h-3.5" />
                      <EyeOff v-else class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <!-- Confirm Password -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Konfirmasi Password <span class="text-red-500">*</span>
                  </label>
                  <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock class="w-4 h-4" />
                    </div>
                    <input 
                      v-model="registerForm.password_confirmation"
                      :type="showConfirmPassword ? 'text' : 'password'"
                      required
                      placeholder="Ulangi password"
                      class="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                    />
                    <button 
                      type="button"
                      @click="showConfirmPassword = !showConfirmPassword"
                      class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <Eye v-if="!showConfirmPassword" class="w-3.5 h-3.5" />
                      <EyeOff v-else class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Submit Button -->
              <div class="pt-2">
                <button 
                  type="submit"
                  :disabled="isLoading"
                  class="w-full py-3.5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
                >
                  <span v-if="isLoading" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span v-else class="flex items-center gap-2">
                    Daftar Akun KENCANA
                    <ArrowRight class="w-4 h-4" />
                  </span>
                </button>
              </div>

              <!-- Footer Switch -->
              <div class="text-center pt-2 text-xs text-slate-500">
                Sudah memiliki akun KENCANA? 
                <button 
                  type="button" 
                  @click="activeTab = 'login'; errorMessage = ''; successMessage = ''"
                  class="font-bold text-red-600 hover:text-red-700 underline underline-offset-2 ml-1 cursor-pointer"
                >
                  Masuk di sini
                </button>
              </div>
            </form>

            <!-- ============================================== -->
            <!-- 3. FORGOT PASSWORD FORM -->
            <!-- ============================================== -->
            <form v-else-if="activeTab === 'forgot-password'" @submit.prevent="handleForgotPasswordSubmit" class="space-y-4">
              <div v-if="!isForgotSubmitted">
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Akun Terdaftar <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="forgotPasswordForm.email"
                    type="email"
                    required
                    autofocus
                    placeholder="nama@email.com"
                    class="w-full pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium"
                  />
                </div>
                <p class="text-[11.5px] text-slate-500 mt-2 leading-relaxed">
                  Kami akan mengirimkan instruksi dan tautan aman ke email Anda untuk membuat kata sandi baru. Tautan hanya berlaku selama 60 menit demi keamanan akun Anda.
                </p>
              </div>

              <!-- Submit Button -->
              <div v-if="!isForgotSubmitted" class="pt-2">
                <button 
                  type="submit"
                  :disabled="isLoading"
                  class="w-full py-3.5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
                >
                  <span v-if="isLoading" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span v-else class="flex items-center gap-2">
                    Kirim Tautan Reset ke Email
                    <ArrowRight class="w-4 h-4" />
                  </span>
                </button>
              </div>

              <!-- Success Guidance Card -->
              <div v-else class="text-center py-3 space-y-4 animate-fadeIn">
                <div class="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center border border-emerald-200 shadow-xs">
                  <Mail class="w-8 h-8" />
                </div>
                <div>
                  <h4 class="text-base font-bold text-slate-900">Periksa Kotak Masuk Email Anda</h4>
                  <p class="text-xs text-slate-600 mt-1.5 max-w-sm mx-auto leading-relaxed">
                    Tautan reset kata sandi telah berhasil dikirimkan ke <strong class="text-slate-900">{{ forgotPasswordForm.email }}</strong>. Silakan periksa inbox atau folder spam email Anda.
                  </p>
                </div>
                <div class="pt-2">
                  <button 
                    type="button" 
                    @click="isForgotSubmitted = false; forgotPasswordForm.email = ''; successMessage = ''"
                    class="text-xs text-slate-500 hover:text-slate-800 underline underline-offset-2 cursor-pointer"
                  >
                    Kirim ulang dengan alamat email lain
                  </button>
                </div>
              </div>

              <!-- Footer Switch -->
              <div class="text-center pt-3 text-xs text-slate-500 border-t border-slate-100">
                Sudah ingat kata sandi Anda? 
                <button 
                  type="button" 
                  @click="activeTab = 'login'; errorMessage = ''; successMessage = ''; isForgotSubmitted = false"
                  class="font-bold text-red-600 hover:text-red-700 underline underline-offset-2 ml-1 cursor-pointer"
                >
                  Masuk di sini
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.auth-modal-enter-active,
.auth-modal-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.auth-modal-enter-from,
.auth-modal-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
