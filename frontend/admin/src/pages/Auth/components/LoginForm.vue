<script setup lang="ts">
import { AlertCircle, Loader2 } from 'lucide-vue-next'

defineProps<{
  email: string
  password: string
  showPassword: boolean
  rememberMe: boolean
  errorMessage: string | null
  isSubmitting: boolean
}>()

const emit = defineEmits<{
  (e: 'update:email', value: string): void
  (e: 'update:password', value: string): void
  (e: 'update:showPassword', value: boolean): void
  (e: 'update:rememberMe', value: boolean): void
  (e: 'submit'): void
  (e: 'forgotPassword'): void
}>()
</script>

<template>
  <div class="w-full min-w-0">
    <!-- Error Alert -->
    <div 
      v-if="errorMessage" 
      class="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-shake"
    >
      <AlertCircle class="w-4 h-4 text-[#E30613] shrink-0 mt-0.5" />
      <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
    </div>

    <!-- Login Form -->
    <form @submit.prevent="emit('submit')" class="space-y-4 w-full min-w-0">
      
      <!-- Username / Email Field -->
      <div class="space-y-1.5 w-full min-w-0" data-purpose="input-group-username">
        <label class="sr-only" for="username">Username atau Email</label>
        <div class="relative rounded-xl shadow-xs w-full min-w-0">
          <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            <!-- User Profile Outline Icon -->
            <svg aria-hidden="true" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
          </div>
          <input 
            :value="email"
            @input="emit('update:email', ($event.target as HTMLInputElement).value)"
            autocomplete="username" 
            class="block w-full h-[52px] pl-11 pr-4 bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all duration-200" 
            id="username" 
            name="username" 
            placeholder="Username atau Email" 
            required 
            type="text"
          />
        </div>
      </div>

      <!-- Password Field -->
      <div class="space-y-1.5 w-full min-w-0" data-purpose="input-group-password">
        <label class="sr-only" for="password">Password</label>
        <div class="relative rounded-xl shadow-xs w-full min-w-0">
          <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            <!-- Lock Padlock Outline Icon -->
            <svg aria-hidden="true" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
          </div>
          <input 
            :value="password"
            @input="emit('update:password', ($event.target as HTMLInputElement).value)"
            autocomplete="current-password" 
            class="block w-full h-[52px] pl-11 pr-11 bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all duration-200" 
            id="password" 
            name="password" 
            placeholder="Password" 
            required 
            :type="showPassword ? 'text' : 'password'"
          />
          <!-- Interactive Eye Toggle Button -->
          <button 
            type="button"
            @click="emit('update:showPassword', !showPassword)"
            aria-label="Tampilkan atau sembunyikan kata sandi" 
            class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none cursor-pointer" 
            id="toggle-password-btn" 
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

      <!-- Auxiliary Options Row (Remember Me & Forgot Password) -->
      <div class="flex items-center justify-between pt-1 pb-1 text-sm gap-2 min-w-0">
        <label class="flex items-center cursor-pointer select-none group shrink-0">
          <input 
            :checked="rememberMe"
            @change="emit('update:rememberMe', ($event.target as HTMLInputElement).checked)"
            class="w-4 h-4 rounded border-slate-300 text-[#E30613] accent-[#E30613] focus:ring-[#E30613]/30 transition duration-150 ease-in-out cursor-pointer" 
            id="remember-me" 
            name="remember-me" 
            type="checkbox"
          />
          <span class="ml-2 text-xs sm:text-sm text-slate-600 group-hover:text-slate-800 transition-colors">
            Ingat saya
          </span>
        </label>
        <button 
          type="button" 
          @click="emit('forgotPassword')"
          class="text-xs sm:text-sm font-semibold text-[#E30613] hover:text-[#C90510] transition-colors focus:outline-none focus:underline shrink-0 cursor-pointer"
        >
          Lupa password?
        </button>
      </div>

      <!-- Submit Action Button -->
      <div class="pt-2 w-full min-w-0">
        <button 
          :disabled="isSubmitting"
          class="w-full h-[52px] bg-[#E30613] hover:bg-[#C90510] active:bg-[#B0040E] text-white text-base font-semibold rounded-xl flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(227,6,19,0.3)] hover:shadow-[0_6px_20px_rgba(227,6,19,0.4)] active:scale-[0.99] transition-all duration-200 group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed" 
          id="submit-button" 
          type="submit"
        >
          <Loader2 v-if="isSubmitting" class="w-5 h-5 animate-spin" />
          <span v-if="!isSubmitting">Masuk</span>
          <span v-else>Memverifikasi...</span>
          <!-- Right Arrow Icon -->
          <svg v-if="!isSubmitting" aria-hidden="true" class="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" stroke-linecap="round" stroke-linejoin="round"></path>
          </svg>
        </button>
      </div>
    </form>
  </div>
</template>
