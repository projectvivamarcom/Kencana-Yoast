<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle, CheckCircle2, ArrowRight, ArrowLeft, Loader2, Lock, Mail, Eye, EyeOff } from 'lucide-vue-next'
import authService from '../../services/auth.service'

const route = useRoute()
const router = useRouter()

const token = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const showPassword = ref(false)
const showPasswordConfirmation = ref(false)

const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const isSuccess = ref(false)
const invalidTokenUrl = ref(false)

onMounted(() => {
  token.value = (route.query.token as string) || ''
  email.value = (route.query.email as string) || ''

  if (!token.value || !email.value) {
    invalidTokenUrl.value = true
    errorMessage.value = 'Tautan reset tidak lengkap atau tidak valid. Silakan ajukan permohonan reset kata sandi baru.'
  }
})

async function handleResetPassword() {
  errorMessage.value = null

  if (!email.value) {
    errorMessage.value = 'Email wajib diisi.'
    return
  }
  if (!token.value) {
    errorMessage.value = 'Token pengaturan ulang kata sandi tidak ditemukan.'
    return
  }
  if (!password.value) {
    errorMessage.value = 'Kata sandi baru wajib diisi.'
    return
  }
  if (password.value.length < 6) {
    errorMessage.value = 'Kata sandi baru minimal 6 karakter.'
    return
  }
  if (password.value !== passwordConfirmation.value) {
    errorMessage.value = 'Konfirmasi kata sandi tidak cocok.'
    return
  }

  isSubmitting.value = true

  try {
    await authService.resetPassword({
      email: email.value.trim(),
      token: token.value.trim(),
      password: password.value,
      password_confirmation: passwordConfirmation.value
    })

    isSuccess.value = true
  } catch (err: any) {
    const serverMessage = err.response?.data?.message
    if (serverMessage) {
      errorMessage.value = serverMessage
    } else {
      errorMessage.value = 'Gagal mengatur ulang kata sandi. Tautan mungkin telah kadaluarsa.'
    }
  } finally {
    isSubmitting.value = false
  }
}

function goToLogin() {
  router.push('/login')
}
</script>

<template>
  <div data-theme-ignore class="min-h-screen min-h-[100dvh] w-full bg-slate-100 text-slate-800 antialiased font-sans relative flex flex-col justify-center select-none overflow-x-hidden">

    <!-- Architectural Steel Truss Background (Fixed) -->
    <div class="fixed inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
      <img 
        src="/assets/img/kencana-steel-truss.jpg" 
        alt="Kencana Ahlinya Baja Ringan" 
        class="w-full h-full object-cover object-center transform scale-[1.01]"
      />
      <div class="absolute inset-0 bg-white/85 sm:bg-white/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-white/95 lg:via-white/75 lg:to-slate-100/50 backdrop-blur-[2px] lg:backdrop-blur-none"></div>
    </div>

    <!-- Main Content Container -->
    <main class="relative z-10 w-full min-h-screen min-h-[100dvh] flex flex-col lg:flex-row items-center justify-center lg:justify-between px-4 sm:px-8 lg:px-16 xl:px-24 py-6 sm:py-10 lg:py-12 max-w-[1600px] mx-auto">
      
      <!-- Left Section: Corporate Info (Desktop >= lg) -->
      <section aria-label="Informasi Perusahaan" class="hidden lg:flex w-full lg:w-[50%] xl:w-[48%] flex-col justify-center pb-8 lg:pb-0 shrink-0">
        
        <div class="flex items-center gap-3 mb-4 sm:mb-5">
          <div class="w-8 h-1 bg-[#C8102E] rounded-full"></div>
          <span class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
            PT Kencana Maju Bersama
          </span>
        </div>

        <h1 class="text-3xl sm:text-4xl md:text-5xl xl:text-[52px] font-semibold text-slate-900 tracking-tight leading-[1.15] mb-4 max-w-xl">
          Keamanan & Integritas <br class="hidden sm:inline" />
          <span class="text-[#C8102E]">Portal Admin</span>
        </h1>

        <p class="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-lg mb-8">
          Perbarui kata sandi Anda dengan kombinasi yang aman untuk melindungi data operasional dan aset internal PT Kencana Maju Bersama.
        </p>

        <div class="pt-6 border-t border-slate-300/70 max-w-lg">
          <p class="text-xs text-slate-500 leading-normal">
            Sistem Informasi Manajemen Internal &bull; Akses terenkripsi dan terlindungi otentikasi resmi.
          </p>
        </div>

      </section>

      <!-- Right Section: Clean Executive Reset Card -->
      <section aria-label="Form Reset Kata Sandi" class="w-full lg:w-[46%] xl:w-[42%] flex flex-col items-center lg:items-end justify-center my-auto">
        
        <div class="w-full max-w-[420px] sm:max-w-[440px] bg-white rounded-lg sm:rounded-lg shadow-[0_10px_35px_-10px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-200/90 p-6 sm:p-9 lg:p-10 transition-all duration-200">
          
          <header class="flex flex-col items-center text-center mb-6 sm:mb-7">
            <div class="mb-4 sm:mb-5">
              <img 
                src="/assets/img/logo-kencana-red.webp" 
                alt="Kencana Ahlinya Baja Ringan" 
                class="h-9 sm:h-11 w-auto object-contain select-none"
              />
            </div>

            <h2 class="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
              Atur Ulang Kata Sandi
            </h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-1 sm:mt-1.5 font-normal">
              Buat kata sandi baru untuk akun admin Anda
            </p>
          </header>

          <!-- SUCCESS STATE -->
          <div v-if="isSuccess" class="space-y-4 text-center py-1">
            <div class="mx-auto w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <CheckCircle2 class="w-6 h-6" />
            </div>

            <div class="space-y-1">
              <h3 class="text-lg font-semibold text-slate-900 tracking-tight">
                Kata Sandi Diperbarui
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
                Kata sandi baru Anda berhasil disimpan. Silakan masuk kembali menggunakan kredensial baru Anda.
              </p>
            </div>

            <div class="pt-2">
              <button
                type="button"
                @click="goToLogin"
                class="w-full h-11 sm:h-12 bg-[#C8102E] hover:bg-[#C90510] text-white text-sm sm:text-base font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Masuk Sekarang</span>
                <ArrowRight class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- INVALID URL STATE -->
          <div v-else-if="invalidTokenUrl" class="space-y-4 text-center py-1">
            <div class="mx-auto w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-[#C8102E]">
              <AlertCircle class="w-6 h-6" />
            </div>

            <div class="space-y-1">
              <h3 class="text-lg font-semibold text-slate-900 tracking-tight">
                Tautan Tidak Valid
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
                Tautan pengaturan ulang kata sandi tidak lengkap atau telah kedaluwarsa. Silakan ajukan permohonan baru melalui halaman login.
              </p>
            </div>

            <div class="pt-2">
              <button
                type="button"
                @click="goToLogin"
                class="w-full h-11 sm:h-12 bg-[#C8102E] hover:bg-[#C90510] text-white text-sm sm:text-base font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft class="w-4 h-4" />
                <span>Kembali ke Halaman Login</span>
              </button>
            </div>
          </div>

          <!-- FORM STATE -->
          <div v-else class="w-full min-w-0">
            <div 
              v-if="errorMessage" 
              class="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5 animate-shake"
            >
              <AlertCircle class="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
              <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
            </div>

            <form @submit.prevent="handleResetPassword" class="space-y-4 w-full min-w-0" novalidate>
              
              <!-- Target Email (Read Only) -->
              <div class="space-y-1.5 w-full min-w-0">
                <label for="email" class="block text-xs sm:text-sm font-semibold text-slate-700">
                  Alamat Email
                </label>
                <div class="relative rounded-lg w-full min-w-0">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail class="w-4 h-4 sm:w-5 sm:h-5" stroke-width="2" />
                  </div>
                  <input 
                    :value="email"
                    readonly
                    class="block w-full h-11 sm:h-12 pl-10 pr-3.5 bg-slate-100 text-slate-600 text-base sm:text-sm rounded-lg border border-slate-200 cursor-not-allowed select-none focus:outline-none" 
                    id="email" 
                    type="email"
                  />
                </div>
              </div>

              <!-- New Password Field -->
              <div class="space-y-1.5 w-full min-w-0">
                <label for="new-password" class="block text-xs sm:text-sm font-semibold text-slate-700">
                  Kata Sandi Baru
                </label>
                <div class="relative rounded-lg w-full min-w-0">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock class="w-4 h-4 sm:w-5 sm:h-5" stroke-width="2" />
                  </div>
                  <input 
                    v-model="password"
                    autocomplete="new-password" 
                    class="block w-full h-11 sm:h-12 pl-10 pr-10 bg-white text-slate-900 placeholder:text-slate-400 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] outline-none transition-colors duration-150" 
                    id="new-password" 
                    name="new-password" 
                    placeholder="Minimal 6 karakter" 
                    required 
                    :type="showPassword ? 'text' : 'password'"
                  />
                  <button 
                    type="button"
                    @click="showPassword = !showPassword"
                    aria-label="Tampilkan atau sembunyikan kata sandi" 
                    class="absolute inset-y-0 right-0 px-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer" 
                  >
                    <EyeOff v-if="showPassword" class="w-4 h-4 sm:w-5 sm:h-5" />
                    <Eye v-else class="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>

              <!-- Password Confirmation Field -->
              <div class="space-y-1.5 w-full min-w-0">
                <label for="confirm-password" class="block text-xs sm:text-sm font-semibold text-slate-700">
                  Konfirmasi Kata Sandi Baru
                </label>
                <div class="relative rounded-lg w-full min-w-0">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock class="w-4 h-4 sm:w-5 sm:h-5" stroke-width="2" />
                  </div>
                  <input 
                    v-model="passwordConfirmation"
                    autocomplete="new-password" 
                    class="block w-full h-11 sm:h-12 pl-10 pr-10 bg-white text-slate-900 placeholder:text-slate-400 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] outline-none transition-colors duration-150" 
                    id="confirm-password" 
                    name="confirm-password" 
                    placeholder="Ulangi kata sandi baru" 
                    required 
                    :type="showPasswordConfirmation ? 'text' : 'password'"
                  />
                  <button 
                    type="button"
                    @click="showPasswordConfirmation = !showPasswordConfirmation"
                    aria-label="Tampilkan atau sembunyikan konfirmasi kata sandi" 
                    class="absolute inset-y-0 right-0 px-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer" 
                  >
                    <EyeOff v-if="showPasswordConfirmation" class="w-4 h-4 sm:w-5 sm:h-5" />
                    <Eye v-else class="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>

              <!-- Submit Action Button -->
              <div class="pt-2 w-full min-w-0">
                <button 
                  :disabled="isSubmitting"
                  class="w-full h-11 sm:h-12 bg-[#C8102E] hover:bg-[#C90510] text-white text-sm sm:text-base font-semibold rounded-lg flex items-center justify-center gap-2 shadow-xs transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed" 
                  id="reset-submit-button" 
                  type="submit"
                >
                  <Loader2 v-if="isSubmitting" class="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                  <span v-if="!isSubmitting">Simpan Kata Sandi Baru</span>
                  <span v-else>Menyimpan...</span>
                  <ArrowRight v-if="!isSubmitting" class="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              <!-- Cancel / Back Link -->
              <div class="pt-2 text-center">
                <button 
                  type="button" 
                  @click="goToLogin"
                  class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors focus:outline-none cursor-pointer"
                >
                  <ArrowLeft class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Kembali ke Halaman Login</span>
                </button>
              </div>

            </form>
          </div>

        </div>

        <div class="mt-4 text-center lg:text-right w-full max-w-[420px] sm:max-w-[440px] px-2">
          <p class="text-xs text-slate-500">
            &copy; 2026 PT Kencana Maju Bersama. Hak Cipta Dilindungi.
          </p>
        </div>

      </section>

    </main>

  </div>
</template>

<style scoped>
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-3px); }
  40%, 80% { transform: translateX(3px); }
}
.animate-shake {
  animation: shake 0.3s ease-in-out;
}
</style>
