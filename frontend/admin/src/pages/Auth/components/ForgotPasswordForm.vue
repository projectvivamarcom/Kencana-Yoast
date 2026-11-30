<script setup lang="ts">
import { ref } from 'vue'
import { AlertCircle, CheckCircle2, ArrowLeft, ArrowRight, Loader2, Mail, ExternalLink } from 'lucide-vue-next'
import authService from '../../../services/auth.service'

const props = defineProps<{
  initialEmail?: string
}>()

const emit = defineEmits<{
  (e: 'backToLogin'): void
}>()

const email = ref(props.initialEmail || '')
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const isSuccess = ref(false)
const successMessage = ref('')
const directResetUrl = ref<string | null>(null)
const resendCountdown = ref(0)
let timer: number | null = null

function startCountdown() {
  resendCountdown.value = 60
  if (timer) clearInterval(timer)
  timer = window.setInterval(() => {
    if (resendCountdown.value > 0) {
      resendCountdown.value--
    } else {
      if (timer) clearInterval(timer)
      timer = null
    }
  }, 1000)
}

async function handleSubmit() {
  errorMessage.value = null
  const trimmedEmail = email.value.trim()

  if (!trimmedEmail) {
    errorMessage.value = 'Alamat email wajib diisi.'
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(trimmedEmail)) {
    errorMessage.value = 'Format email tidak valid.'
    return
  }

  isSubmitting.value = true

  try {
    const res = await authService.forgotPassword(trimmedEmail)
    isSuccess.value = true
    successMessage.value = res.message || 'Tautan reset kata sandi telah dikirim ke email Anda.'
    if (res.reset_url) {
      directResetUrl.value = res.reset_url
    }
    startCountdown()
  } catch (err: any) {
    const serverMessage = err.response?.data?.message
    if (serverMessage) {
      errorMessage.value = serverMessage
    } else {
      errorMessage.value = 'Terjadi kesalahan sistem. Silakan coba beberapa saat lagi.'
    }
  } finally {
    isSubmitting.value = false
  }
}

function handleResend() {
  if (resendCountdown.value > 0 || isSubmitting.value) return
  handleSubmit()
}
</script>

<template>
  <div class="w-full min-w-0">

    <!-- SUCCESS CONFIRMATION STATE -->
    <div v-if="isSuccess" class="space-y-4 text-center py-1">
      <div class="mx-auto w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
        <CheckCircle2 class="w-6 h-6" />
      </div>

      <div class="space-y-1">
        <h3 class="text-lg font-semibold text-slate-900 tracking-tight">
          Tautan Terkirim
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
          Instruksi reset kata sandi telah dikirim ke <strong class="text-slate-900 font-semibold">{{ email }}</strong>. Silakan periksa kotak masuk atau spam email Anda.
        </p>
      </div>

      <!-- Development Quick Link -->
      <div v-if="directResetUrl" class="p-3 bg-amber-50 border border-amber-200 rounded-lg text-left text-xs text-amber-800">
        <div class="font-semibold flex items-center gap-1.5 mb-1 text-amber-900">
          <ExternalLink class="w-3.5 h-3.5" />
          <span>Tautan Cepat (Mode Pengembangan):</span>
        </div>
        <p class="text-[11px] text-amber-700 mb-2">Anda dapat langsung membuka form reset kata sandi melalui tautan di bawah:</p>
        <a 
          :href="directResetUrl"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 px-3 py-1.5 rounded-md transition-colors"
        >
          <span>Buka Form Reset Kata Sandi</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </a>
      </div>

      <!-- Action Buttons -->
      <div class="space-y-3 pt-2">
        <button
          type="button"
          @click="emit('backToLogin')"
          class="w-full h-11 sm:h-12 bg-[#C8102E] hover:bg-[#C90510] text-white text-sm sm:text-base font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Kembali ke Halaman Login</span>
        </button>

        <div class="text-xs sm:text-sm text-slate-500">
          <span>Tidak menerima email? </span>
          <button
            v-if="resendCountdown === 0"
            type="button"
            @click="handleResend"
            class="font-semibold text-[#C8102E] hover:underline focus:outline-none cursor-pointer"
          >
            Kirim ulang
          </button>
          <span v-else class="text-slate-400 font-medium">
            Kirim ulang dalam {{ resendCountdown }}s
          </span>
        </div>
      </div>
    </div>

    <!-- INPUT FORM STATE -->
    <div v-else class="w-full min-w-0">
      <div 
        v-if="errorMessage" 
        class="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5 animate-shake"
      >
        <AlertCircle class="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
        <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 w-full min-w-0" novalidate>
        
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-2">
          Masukkan alamat email yang terdaftar pada akun internal Anda. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi.
        </p>

        <!-- Email Field -->
        <div class="space-y-1.5 w-full min-w-0">
          <label for="reset-email" class="block text-xs sm:text-sm font-semibold text-slate-700">
            Alamat Email
          </label>
          <div class="relative rounded-lg w-full min-w-0">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail class="w-4 h-4 sm:w-5 sm:h-5" stroke-width="2" />
            </div>
            <input 
              v-model="email"
              autocomplete="email" 
              class="block w-full h-11 sm:h-12 pl-10 pr-3.5 bg-white text-slate-900 placeholder:text-slate-400 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] outline-none transition-colors duration-150" 
              id="reset-email" 
              name="reset-email" 
              placeholder="nama@kencana.id" 
              required 
              type="email"
            />
          </div>
        </div>

        <!-- Submit Button -->
        <div class="pt-2 w-full min-w-0">
          <button 
            :disabled="isSubmitting"
            class="w-full h-11 sm:h-12 bg-[#C8102E] hover:bg-[#C90510] text-white text-sm sm:text-base font-semibold rounded-lg flex items-center justify-center gap-2 shadow-xs transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed" 
            id="submit-forgot-password-btn" 
            type="submit"
          >
            <Loader2 v-if="isSubmitting" class="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
            <span v-if="!isSubmitting">Kirim Tautan Reset</span>
            <span v-else>Mengirim...</span>
            <ArrowRight v-if="!isSubmitting" class="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        <!-- Back to Login Link -->
        <div class="pt-2 text-center">
          <button 
            type="button" 
            @click="emit('backToLogin')"
            class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors focus:outline-none cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Kembali ke Halaman Login</span>
          </button>
        </div>

      </form>
    </div>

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
