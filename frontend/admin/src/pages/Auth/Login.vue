<script setup lang="ts">
import { useLogin } from './composables/useLogin'
import LoginForm from './components/LoginForm.vue'
import DemoAccountsList from './components/DemoAccountsList.vue'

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
  <div class="min-h-screen bg-[#0f1216] text-gray-100 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
    <!-- Background subtle glowing gradient orbs -->
    <div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute bottom-10 right-10 w-80 h-80 bg-red-600/5 rounded-full blur-3xl pointer-events-none"></div>

    <!-- Header / Brand -->
    <div class="w-full max-w-md mb-6 text-center z-10">
      <div class="inline-flex items-center justify-center space-x-2.5 mb-2">
        <div class="w-10 h-10 bg-gradient-to-tr from-[#1d4ed8] to-[#3b82f6] text-white flex items-center justify-center font-extrabold text-xl rounded-xl shadow-lg shadow-blue-500/20 border border-blue-400/30">
          K
        </div>
        <div class="text-left">
          <h1 class="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
            Kencana Admin <span class="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-semibold border border-blue-500/30">RBAC</span>
          </h1>
          <p class="text-[11px] text-gray-400 font-medium">PT Kencana Maju Bersama — CMS & SEO Suite</p>
        </div>
      </div>
    </div>

    <!-- Login Container Card -->
    <div class="w-full max-w-md bg-[#171b22] border border-[#2b313a] rounded-2xl p-6 sm:p-8 shadow-2xl z-10 backdrop-blur-md">
      <div class="mb-5">
        <h2 class="text-lg font-semibold text-white">Masuk ke Panel Admin</h2>
        <p class="text-xs text-gray-400 mt-0.5">Gunakan akun sesuai hak akses / role Anda untuk mengelola konten.</p>
      </div>

      <!-- Login Form Component -->
      <LoginForm 
        v-model:email="email"
        v-model:password="password"
        v-model:show-password="showPassword"
        v-model:remember-me="rememberMe"
        :error-message="errorMessage"
        :is-submitting="isSubmitting"
        @submit="handleLogin"
      />
    </div>

    <!-- Quick Demo Accounts Switcher -->
    <DemoAccountsList 
      :active-email="email"
      @select="selectAccount"
    />

    <!-- Footer Security Note -->
    <div class="mt-8 text-center text-[11px] text-gray-500 z-10">
      Protected with HMAC-SHA256 Token authentication &bull; Kencana IT Security 2026
    </div>
  </div>
</template>
