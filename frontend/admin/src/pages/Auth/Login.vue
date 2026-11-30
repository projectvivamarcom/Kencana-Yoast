<script setup lang="ts">
import { ref } from 'vue'
import { useLogin } from './composables/useLogin'
import LoginForm from './components/LoginForm.vue'
import ForgotPasswordForm from './components/ForgotPasswordForm.vue'

const authMode = ref<'login' | 'forgot-password'>('login')

const {
  email,
  password,
  showPassword,
  rememberMe,
  errorMessage,
  isSubmitting,
  handleLogin
} = useLogin()
</script>

<template>
  <div data-theme-ignore class="min-h-screen min-h-[100dvh] w-full bg-slate-100 text-slate-800 antialiased font-sans relative flex flex-col justify-center select-none overflow-x-hidden">

    <!-- ============================================================ -->
    <!-- Architectural Steel Truss Background (Fixed & Non-Distorting)-->
    <!-- ============================================================ -->
    <div class="fixed inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
      <img 
        src="/assets/img/kencana-steel-truss.jpg" 
        alt="Kencana Ahlinya Baja Ringan" 
        class="w-full h-full object-cover object-center transform scale-[1.01]"
      />
      <!-- Natural Daylight Corporate Scrim & Gradient Overlay -->
      <div class="absolute inset-0 bg-white/85 sm:bg-white/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-white/95 lg:via-white/75 lg:to-slate-100/50 backdrop-blur-[2px] lg:backdrop-blur-none"></div>
    </div>

    <!-- ============================================================ -->
    <!-- Main Content Container                                       -->
    <!-- ============================================================ -->
    <main class="relative z-10 w-full min-h-screen min-h-[100dvh] flex flex-col lg:flex-row items-center justify-center lg:justify-between px-4 sm:px-8 lg:px-16 xl:px-24 py-6 sm:py-10 lg:py-12 max-w-[1600px] mx-auto">
      
      <!-- ========================================================== -->
      <!-- Left Section: Corporate Identity (Shown on Desktop >= lg)  -->
      <!-- ========================================================== -->
      <section aria-label="Informasi Perusahaan" class="hidden lg:flex w-full lg:w-[50%] xl:w-[48%] flex-col justify-center pb-8 lg:pb-0 shrink-0">
        
        <!-- Corporate Eyebrow -->
        <div class="flex items-center gap-3 mb-4 sm:mb-5">
          <div class="w-8 h-1 bg-[#C8102E] rounded-full"></div>
          <span class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
            PT Kencana Maju Bersama
          </span>
        </div>

        <!-- Main Headline -->
        <h1 class="text-3xl sm:text-4xl md:text-5xl xl:text-[52px] font-semibold text-slate-900 tracking-tight leading-[1.15] mb-4 max-w-xl">
          Membangun Lebih Kuat <br class="hidden sm:inline" />
          <span class="text-[#C8102E]">untuk Indonesia</span>
        </h1>

        <!-- Supporting Corporate Description -->
        <p class="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-lg mb-8">
          Portal administrasi dan operasional terpadu untuk pengelolaan rantai pasok material baja ringan, manajemen event, inventori, dan koordinasi cabang nasional.
        </p>

        <!-- Official Quality Seals & Certifications -->
        <div class="pt-6 border-t border-slate-300/70 max-w-lg">
          <div class="flex items-center gap-4 mb-2">
            <img 
              src="/assets/img/Logo-Tidak-Tipu-Tipu.png" 
              alt="Jaminan Kencana Tidak Tipu-Tipu" 
              class="h-9 w-auto object-contain"
            />
            <div class="h-6 w-px bg-slate-300"></div>
            <img 
              src="/assets/img/sni-dkk.png" 
              alt="Sertifikasi SNI Kencana" 
              class="h-8 w-auto object-contain"
            />
          </div>
          <p class="text-xs text-slate-500 leading-normal">
            Standar Nasional Indonesia (SNI) &bull; Jaminan kepastian ketebalan dan mutu profil baja ringan resmi Kencana.
          </p>
        </div>

      </section>

      <!-- ========================================================== -->
      <!-- Right Section: Clean Executive Login Card (Responsive)     -->
      <!-- ========================================================== -->
      <section aria-label="Form Login Admin" class="w-full lg:w-[46%] xl:w-[42%] flex flex-col items-center lg:items-end justify-center my-auto">
        
        <!-- Corporate Card -->
        <div class="w-full max-w-[420px] sm:max-w-[440px] bg-white rounded-lg sm:rounded-lg shadow-[0_10px_35px_-10px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-200/90 p-6 sm:p-9 lg:p-10 transition-all duration-200">
          
          <!-- Card Header -->
          <header class="flex flex-col items-center text-center mb-6 sm:mb-7">
            <!-- Official Red Brand Logo -->
            <div class="mb-4 sm:mb-5">
              <img 
                src="/assets/img/logo-kencana-red.webp" 
                alt="Kencana Ahlinya Baja Ringan" 
                class="h-9 sm:h-11 w-auto object-contain select-none"
              />
            </div>

            <!-- Title & Subtitle -->
            <h2 class="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
              {{ authMode === 'login' ? 'Login Admin' : 'Lupa Kata Sandi' }}
            </h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-1 sm:mt-1.5 font-normal">
              {{ authMode === 'login' 
                ? 'Masuk ke portal manajemen internal Kencana' 
                : 'Atur ulang kata sandi akun admin Anda' 
              }}
            </p>
          </header>

          <!-- Form Transition -->
          <Transition name="auth-fade" mode="out-in">
            <LoginForm 
              v-if="authMode === 'login'"
              key="login"
              v-model:email="email"
              v-model:password="password"
              v-model:show-password="showPassword"
              v-model:remember-me="rememberMe"
              :error-message="errorMessage"
              :is-submitting="isSubmitting"
              @submit="handleLogin"
              @forgot-password="authMode = 'forgot-password'"
            />
            <ForgotPasswordForm
              v-else
              key="forgot"
              :initial-email="email"
              @back-to-login="authMode = 'login'"
            />
          </Transition>

          <!-- Authorized Access Disclaimer -->
          <div class="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-slate-100 text-center">
            <p class="text-[11px] text-slate-400 leading-relaxed">
              Sistem ini ditujukan khusus untuk staf dan manajemen resmi PT Kencana Maju Bersama.
            </p>
          </div>

        </div>

        <!-- Corporate Copyright Below Card -->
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
.auth-fade-enter-active,
.auth-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.auth-fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.auth-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
