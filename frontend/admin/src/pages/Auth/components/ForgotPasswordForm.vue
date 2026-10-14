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

    <!-- ========================================== -->
    <!-- SUCCESS CONFIRMATION STATE                -->
    <!-- ========================================== -->
    <div v-if="isSuccess" class="space-y-6 text-center animate-fade-in py-1">
      <!-- Success Icon Motif -->
      <div class="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-xs">
        <CheckCircle2 class="w-8 h-8" />
      </div>

      <!-- Success Text -->
      <div class="space-y-2">
        <h3 class="text-xl font-bold text-slate-800 tracking-tight">
          Tautan Terkirim!
        </h3>
        <p class="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
          Instruksi atur ulang kata sandi telah dikirim ke <strong class="text-slate-800 font-semibold">{{ email }}</strong>. Silakan periksa kotak masuk atau folder spam Anda.
        </p>
      </div>

      <!-- Development Quick Link (Shown if backend provides direct reset URL) -->
      <div v-if="directResetUrl" class="p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl text-left text-xs text-amber-800">
        <div class="font-semibold flex items-center gap-1.5 mb-1 text-amber-900">
          <ExternalLink class="w-3.5 h-3.5" />
          <span>Tautan Cepat (Mode Pengembangan):</span>
        </div>
        <p class="text-[11px] text-amber-700 mb-2">Anda dapat langsung membuka halaman reset kata sandi melalui tombol di bawah:</p>
        <a 
          :href="directResetUrl"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 px-3 py-1.5 rounded-lg transition-colors"
        >
          <span>Buka Form Reset Kata Sandi</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </a>
      </div>

      <!-- Action Buttons -->
      <div class="space-y-3 pt-2">
        <!-- Back to Login Primary Button -->
        <button
          type="button"
          @click="emit('backToLogin')"
          class="w-full h-[52px] bg-[#E30613] hover:bg-[#C90510] active:bg-[#B0040E] text-white text-base font-semibold rounded-xl flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(227,6,19,0.3)] hover:shadow-[0_6px_20px_rgba(227,6,19,0.4)] active:scale-[0.99] transition-all duration-200 cursor-pointer"
        >
          <ArrowLeft class="w-5 h-5 mr-1" />
          <span>Kembali ke Halaman Login</span>
        </button>

        <!-- Resend Link -->
        <div class="text-xs text-slate-500">
          <span>Tidak menerima email? </span>
          <button
            v-if="resendCountdown === 0"
            type="button"
            @click="handleResend"
            class="font-semibold text-[#E30613] hover:text-[#C90510] underline focus:outline-none cursor-pointer"
          >
            Kirim ulang
          </button>
          <span v-else class="text-slate-400 font-medium">
            Kirim ulang dalam {{ resendCountdown }}s
          </span>
        </div>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- INPUT FORM STATE                           -->
    <!-- ========================================== -->
    <div v-else class="w-full min-w-0">
      <!-- Error Alert -->
      <div 
        v-if="errorMessage" 
        class="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-shake"
      >
        <AlertCircle class="w-4 h-4 text-[#E30613] shrink-0 mt-0.5" />
        <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4 w-full min-w-0" novalidate>
        
        <!-- Helpful description text -->
        <p class="text-xs text-slate-500 leading-relaxed mb-4">
          Masukkan alamat email akun admin Anda. Kami akan mengirimkan tautan aman untuk mengatur ulang kata sandi Anda.
        </p>

        <!-- Email Field -->
        <div class="space-y-1.5 w-full min-w-0">
          <label class="sr-only" for="reset-email">Email Terdaftar</label>
          <div class="relative rounded-xl shadow-xs w-full min-w-0">
            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <Mail class="w-5 h-5" stroke-width="1.8" />
            </div>
            <input 
              v-model="email"
              autocomplete="email" 
              class="block w-full h-[52px] pl-11 pr-4 bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all duration-200" 
              id="reset-email" 
              name="reset-email" 
              placeholder="nama@kencanaindonesia.co.id" 
              required 
              type="email"
            />
          </div>
        </div>

        <!-- Submit Button -->
        <div class="pt-2 w-full min-w-0">
          <button 
            :disabled="isSubmitting"
            class="w-full h-[52px] bg-[#E30613] hover:bg-[#C90510] active:bg-[#B0040E] text-white text-base font-semibold rounded-xl flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(227,6,19,0.3)] hover:shadow-[0_6px_20px_rgba(227,6,19,0.4)] active:scale-[0.99] transition-all duration-200 group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed" 
            id="submit-forgot-password-btn" 
            type="submit"
          >
            <Loader2 v-if="isSubmitting" class="w-5 h-5 animate-spin" />
            <span v-if="!isSubmitting">Kirim Tautan Reset</span>
            <span v-else>Mengirim Tautan...</span>
            <ArrowRight v-if="!isSubmitting" class="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-200" />
          </button>
        </div>

        <!-- Back to Login Link -->
        <div class="pt-2 text-center">
          <button 
            type="button" 
            @click="emit('backToLogin')"
            class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors focus:outline-none cursor-pointer"
          >
            <ArrowLeft class="w-4 h-4" />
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
  20%, 60% { transform: translateX(-4px); }
  40%, 80% { transform: translateX(4px); }
}
.animate-shake {
  animation: shake 0.4s ease-in-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.25s ease-out;
}
</style>

