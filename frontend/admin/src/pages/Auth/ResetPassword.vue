<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle, CheckCircle2, ArrowRight, ArrowLeft, Loader2, Lock, Mail } from 'lucide-vue-next'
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
  <div class="bg-slate-100 text-slate-800 antialiased min-h-screen min-h-[100dvh] w-full max-w-full overflow-hidden relative select-none font-sans flex flex-col justify-center">

    <!-- ============================================================ -->
    <!-- BEGIN: PageBackground                                        -->
    <!-- Structural steel truss architectural photo + sun haze        -->
    <!-- ============================================================ -->
    <div class="absolute inset-0 w-full h-full z-0 overflow-hidden" data-purpose="background-container">
      <img 
        alt="Kencana Konstruksi Baja Ringan" 
        class="w-full h-full object-cover object-left-bottom transform scale-[1.01]" 
        src="/assets/img/kencana-steel-truss.jpg"
      />
      <!-- Subtle natural sun haze & vignette overlay -->
      <div class="absolute inset-0 bg-gradient-to-r from-white/70 via-white/20 to-transparent lg:from-white/85 lg:via-white/35 lg:to-slate-100/40 pointer-events-none"></div>
    </div>
    <!-- END: PageBackground -->

    <!-- ============================================================ -->
    <!-- BEGIN: LeftBottomCornerMotif                                 -->
    <!-- Red geometric angular ribbon brand motif in bottom-left       -->
    <!-- ============================================================ -->
    <div aria-hidden="true" class="absolute bottom-0 left-0 w-80 sm:w-96 md:w-[480px] h-64 sm:h-80 md:h-[380px] pointer-events-none z-10 overflow-hidden">
      <div class="absolute inset-0 red-polygon-layer-1"></div>
      <div class="absolute inset-0 red-polygon-layer-2"></div>
      <div class="absolute inset-0 red-polygon-layer-3"></div>
    </div>
    <!-- END: LeftBottomCornerMotif -->

    <!-- ============================================================ -->
    <!-- BEGIN: MainContentWrapper                                    -->
    <!-- Split Hero Branding (Left) and Reset Form (Right)             -->
    <!-- ============================================================ -->
    <main class="relative z-20 w-full min-h-screen flex flex-col lg:flex-row items-center justify-between px-6 sm:px-12 lg:px-16 xl:px-24 py-8 sm:py-12 max-w-[1720px] mx-auto overflow-y-auto lg:overflow-visible">
      
      <!-- BEGIN: LeftSection (Hero Branding) -->
      <section aria-label="Branding Information" class="w-full lg:w-[52%] xl:w-[50%] flex flex-col justify-start pb-8 lg:pb-0 shrink-0 lg:self-center">
        <!-- Eyebrow text with small red accent bar -->
        <div class="flex items-center gap-3 mb-4 sm:mb-5">
          <div class="w-8 h-[3px] bg-[#E30613] rounded-full"></div>
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-gray-500">
            Kencana Ahlinya Baja Ringan
          </span>
        </div>

        <!-- Main Headline -->
        <h1 class="text-3xl sm:text-4xl md:text-5xl xl:text-[54px] font-extrabold text-[#17212B] tracking-tight leading-[1.15] mb-5 max-w-xl">
          Membangun Lebih Kuat <br class="hidden sm:inline">
          <span class="text-[#E30613]">untuk Indonesia</span>
        </h1>

        <!-- Supporting paragraph description -->
        <p class="text-base sm:text-lg text-gray-600 font-normal leading-relaxed max-w-md">
          Portal Administrasi Resmi KENCANA. Keamanan sistem dan integritas data terjamin.
        </p>
      </section>
      <!-- END: LeftSection -->

      <!-- BEGIN: RightSection (Reset Password Card) -->
      <section aria-label="Reset Password Section" class="w-full lg:w-[45%] xl:w-[42%] flex flex-col items-center lg:items-end justify-center pb-8 lg:pb-0">
        
        <!-- Card Container -->
        <div class="relative w-full max-w-[480px] bg-white rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08),0_0_1px_rgba(0,0,0,0.06)] border border-slate-100/90 overflow-hidden p-7 sm:p-10 transition-all duration-300" data-purpose="reset-card-container">
          
          <!-- Top-Right Geometric Red Accent Shape -->
          <div class="absolute top-0 right-0 w-28 h-28 pointer-events-none z-10 overflow-hidden">
            <div class="absolute inset-0 card-top-accent"></div>
            <div class="absolute inset-0 card-top-accent-subtle"></div>
          </div>

          <!-- BEGIN: BrandHeader -->
          <header class="flex flex-col items-center text-center pt-2 mb-7 relative z-20">
            <!-- Official Kencana Red Logo -->
            <div class="flex justify-center mb-6" data-purpose="brand-logo">
              <img 
                src="/assets/img/logo-kencana-red.webp" 
                alt="Kencana Ahlinya Baja Ringan" 
                class="h-10 sm:h-12 w-auto object-contain select-none max-w-full"
              />
            </div>

            <!-- Section Heading -->
            <h2 class="text-2xl sm:text-[26px] font-bold text-[#17212B] tracking-tight">
              Atur Ulang Kata Sandi
            </h2>
            <p class="text-xs sm:text-sm text-gray-400 mt-1.5 font-medium">
              Buat kata sandi baru untuk akun admin Anda
            </p>
          </header>
          <!-- END: BrandHeader -->

          <!-- SUCCESS STATE -->
          <div v-if="isSuccess" class="space-y-6 text-center py-2 animate-fade-in">
            <div class="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-xs">
              <CheckCircle2 class="w-8 h-8" />
            </div>

            <div class="space-y-2">
              <h3 class="text-xl font-bold text-slate-800 tracking-tight">
                Kata Sandi Diperbarui!
              </h3>
              <p class="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
                Kata sandi baru Anda telah berhasil disimpan. Silakan masuk kembali menggunakan kredensial baru Anda.
              </p>
            </div>

            <div class="pt-2">
              <button
                type="button"
                @click="goToLogin"
                class="w-full h-[52px] bg-[#E30613] hover:bg-[#C90510] active:bg-[#B0040E] text-white text-base font-semibold rounded-xl flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(227,6,19,0.3)] hover:shadow-[0_6px_20px_rgba(227,6,19,0.4)] active:scale-[0.99] transition-all duration-200 cursor-pointer"
              >
                <span>Masuk Sekarang</span>
                <ArrowRight class="w-5 h-5 ml-1" />
              </button>
            </div>
          </div>

          <!-- INVALID URL STATE (NO TOKEN/EMAIL) -->
          <div v-else-if="invalidTokenUrl" class="space-y-6 text-center py-2 animate-fade-in">
            <div class="mx-auto w-16 h-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-[#E30613] shadow-xs">
              <AlertCircle class="w-8 h-8" />
            </div>

            <div class="space-y-2">
              <h3 class="text-xl font-bold text-slate-800 tracking-tight">
                Tautan Tidak Valid
              </h3>
              <p class="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
                Tautan pengaturan ulang kata sandi tidak lengkap atau tidak valid. Silakan ajukan tautan baru melalui halaman login.
              </p>
            </div>

            <div class="pt-2">
              <button
                type="button"
                @click="goToLogin"
                class="w-full h-[52px] bg-[#E30613] hover:bg-[#C90510] active:bg-[#B0040E] text-white text-base font-semibold rounded-xl flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(227,6,19,0.3)] hover:shadow-[0_6px_20px_rgba(227,6,19,0.4)] active:scale-[0.99] transition-all duration-200 cursor-pointer"
              >
                <ArrowLeft class="w-5 h-5 mr-1" />
                <span>Kembali ke Halaman Login</span>
              </button>
            </div>
          </div>

          <!-- FORM STATE -->
          <div v-else class="w-full min-w-0">
            <!-- Error Alert -->
            <div 
              v-if="errorMessage" 
              class="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-shake"
            >
              <AlertCircle class="w-4 h-4 text-[#E30613] shrink-0 mt-0.5" />
              <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
            </div>

            <form @submit.prevent="handleResetPassword" class="space-y-4 w-full min-w-0" novalidate>
              
              <!-- Target Email (Read Only) -->
              <div class="space-y-1.5 w-full min-w-0">
                <label class="sr-only" for="email">Alamat Email</label>
                <div class="relative rounded-xl shadow-xs w-full min-w-0">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Mail class="w-5 h-5" stroke-width="1.8" />
                  </div>
                  <input 
                    :value="email"
                    readonly
                    class="block w-full h-[52px] pl-11 pr-4 bg-slate-50 text-slate-600 text-sm rounded-xl border border-slate-200 cursor-not-allowed select-none focus:outline-none" 
                    id="email" 
                    type="email"
                  />
                </div>
              </div>

              <!-- New Password Field -->
              <div class="space-y-1.5 w-full min-w-0">
                <label class="sr-only" for="new-password">Kata Sandi Baru</label>
                <div class="relative rounded-xl shadow-xs w-full min-w-0">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock class="w-5 h-5" stroke-width="1.8" />
                  </div>
                  <input 
                    v-model="password"
                    autocomplete="new-password" 
                    class="block w-full h-[52px] pl-11 pr-11 bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all duration-200" 
                    id="new-password" 
                    name="new-password" 
                    placeholder="Kata Sandi Baru (Min. 6 Karakter)" 
                    required 
                    :type="showPassword ? 'text' : 'password'"
                  />
                  <!-- Toggle Button -->
                  <button 
                    type="button"
                    @click="showPassword = !showPassword"
                    aria-label="Tampilkan atau sembunyikan kata sandi" 
                    class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none cursor-pointer" 
                  >
                    <!-- Slash Eye (Hidden State) -->
                    <svg v-if="!showPassword" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                    <!-- Open Eye (Visible State) -->
                    <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" stroke-linecap="round" stroke-linejoin="round"></path>
                      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Password Confirmation Field -->
              <div class="space-y-1.5 w-full min-w-0">
                <label class="sr-only" for="confirm-password">Konfirmasi Kata Sandi Baru</label>
                <div class="relative rounded-xl shadow-xs w-full min-w-0">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock class="w-5 h-5" stroke-width="1.8" />
                  </div>
                  <input 
                    v-model="passwordConfirmation"
                    autocomplete="new-password" 
                    class="block w-full h-[52px] pl-11 pr-11 bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all duration-200" 
                    id="confirm-password" 
                    name="confirm-password" 
                    placeholder="Ulangi Kata Sandi Baru" 
                    required 
                    :type="showPasswordConfirmation ? 'text' : 'password'"
                  />
                  <!-- Toggle Button -->
                  <button 
                    type="button"
                    @click="showPasswordConfirmation = !showPasswordConfirmation"
                    aria-label="Tampilkan atau sembunyikan konfirmasi kata sandi" 
                    class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none cursor-pointer" 
                  >
                    <!-- Slash Eye (Hidden State) -->
                    <svg v-if="!showPasswordConfirmation" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                    <!-- Open Eye (Visible State) -->
                    <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" stroke-linecap="round" stroke-linejoin="round"></path>
                      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Submit Action Button -->
              <div class="pt-2 w-full min-w-0">
                <button 
                  :disabled="isSubmitting"
                  class="w-full h-[52px] bg-[#E30613] hover:bg-[#C90510] active:bg-[#B0040E] text-white text-base font-semibold rounded-xl flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(227,6,19,0.3)] hover:shadow-[0_6px_20px_rgba(227,6,19,0.4)] active:scale-[0.99] transition-all duration-200 group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed" 
                  id="reset-submit-button" 
                  type="submit"
                >
                  <Loader2 v-if="isSubmitting" class="w-5 h-5 animate-spin" />
                  <span v-if="!isSubmitting">Simpan Kata Sandi Baru</span>
                  <span v-else>Menyimpan...</span>
                  <ArrowRight v-if="!isSubmitting" class="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </div>

              <!-- Cancel / Back Link -->
              <div class="pt-2 text-center">
                <button 
                  type="button" 
                  @click="goToLogin"
                  class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors focus:outline-none cursor-pointer"
                >
                  <ArrowLeft class="w-4 h-4" />
                  <span>Kembali ke Halaman Login</span>
                </button>
              </div>

            </form>
          </div>

        </div>

        <!-- Footer Elements -->
        <div class="mt-5 flex flex-col items-center gap-3 w-full max-w-[480px] text-center min-w-0 px-2">
          <p class="text-[11px] text-slate-400 leading-relaxed text-center break-words max-w-full">
            Protected with HMAC-SHA256 Token &bull; Kencana IT Security 2026
          </p>
        </div>

      </section>
      <!-- END: RightSection -->

    </main>
    <!-- END: MainContentWrapper -->

  </div>
</template>

<style scoped>
/* Bottom-left architectural red dynamic graphic ribbon */
.red-polygon-layer-1 {
  clip-path: polygon(0% 28%, 56% 100%, 0% 100%);
  background: linear-gradient(135deg, #a6040d 0%, #E30613 65%);
}
.red-polygon-layer-2 {
  clip-path: polygon(0% 50%, 75% 100%, 25% 100%, 0% 82%);
  background: linear-gradient(135deg, #E30613 0%, #ff2937 100%);
  opacity: 0.95;
}
.red-polygon-layer-3 {
  clip-path: polygon(0% 70%, 100% 100%, 48% 100%, 0% 92%);
  background: linear-gradient(135deg, #7b0008 0%, #c90510 100%);
  opacity: 0.85;
}

/* Card top-right geometric accent */
.card-top-accent {
  clip-path: polygon(25% 0%, 100% 0%, 100% 100%);
  background: linear-gradient(135deg, #E30613 0%, #a6040d 100%);
}
.card-top-accent-subtle {
  clip-path: polygon(55% 0%, 100% 0%, 100% 65%);
  background: rgba(255, 255, 255, 0.2);
}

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

