<script setup lang="ts">
import { ref } from 'vue'
import { useLogin } from './composables/useLogin'
import LoginForm from './components/LoginForm.vue'
import ForgotPasswordForm from './components/ForgotPasswordForm.vue'
import DemoAccountsList from './components/DemoAccountsList.vue'
import ThemeToggle from '@/components/common/ThemeToggle.vue'

const authMode = ref<'login' | 'forgot-password'>('login')

const {
  email,
  password,
  showPassword,
  rememberMe,
  errorMessage,
  isSubmitting,
  selectAccount,
  handleLogin
} = useLogin()
</script>

<template>
  <div class="bg-slate-100 text-slate-800 antialiased min-h-screen min-h-[100dvh] w-full max-w-full overflow-hidden relative select-none font-sans flex flex-col justify-center">

    <!-- Theme Toggle at top right -->
    <div class="fixed top-4 right-4 z-50">
      <ThemeToggle />
    </div>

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
    <!-- Split Hero Branding (Left) and Login Form (Right)             -->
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
          Didukung oleh material berkualitas untuk bangunan yang lebih aman, nyaman dan tahan lama.
        </p>
      </section>
      <!-- END: LeftSection -->

      <!-- BEGIN: RightSection (Login / Forgot Password Card) -->
      <section aria-label="Login Form Section" class="w-full lg:w-[45%] xl:w-[42%] flex flex-col items-center lg:items-end justify-center pb-8 lg:pb-0">
        
        <!-- Card Container -->
        <div class="relative w-full max-w-[480px] bg-white rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08),0_0_1px_rgba(0,0,0,0.06)] border border-slate-100/90 overflow-hidden p-7 sm:p-10 transition-all duration-300" data-purpose="login-card-container">
          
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
            <h2 class="text-2xl sm:text-[26px] font-bold text-[#17212B] tracking-tight transition-all duration-200">
              {{ authMode === 'login' ? 'Login Admin' : 'Lupa Kata Sandi' }}
            </h2>
            <p class="text-xs sm:text-sm text-gray-400 mt-1.5 font-medium transition-all duration-200">
              {{ authMode === 'login' ? 'Masuk ke dashboard Kencana Indonesia' : 'Atur ulang akses kata sandi akun admin Anda' }}
            </p>
          </header>
          <!-- END: BrandHeader -->

          <!-- Form Views with Smooth Transition -->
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

        </div>

        <!-- Footer Elements (Outside the card, keeping it 100% clean) -->
        <div class="mt-5 flex flex-col items-center gap-3 w-full max-w-[480px] text-center min-w-0 px-2">
          <!-- Quick Demo Account Popover (Only displayed in login mode) -->
          <DemoAccountsList 
            v-if="authMode === 'login'"
            :active-email="email"
            @select="selectAccount"
          />

          <!-- Security Note -->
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
/* Auth mode switch smooth transition */
.auth-fade-enter-active,
.auth-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.auth-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.auth-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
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

/* Backdrop diagonal glass overlay on desktop right */
.right-diagonal-glow {
  background: linear-gradient(125deg, rgba(255,255,255,0.4) 0%, rgba(240,244,249,0.75) 100%);
  clip-path: polygon(18% 0%, 100% 0%, 100% 100%, 0% 100%);
}
</style>
