<script setup lang="ts">
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, User } from 'lucide-vue-next'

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
    <!-- Error Alert Banner -->
    <div 
      v-if="errorMessage" 
      class="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5 animate-shake"
      role="alert"
    >
      <AlertCircle class="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
      <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
    </div>

    <!-- Login Form -->
    <form @submit.prevent="emit('submit')" class="space-y-4 w-full min-w-0" novalidate>
      
      <!-- Username / Email Field -->
      <div class="space-y-1.5 w-full min-w-0">
        <label for="username" class="block text-xs sm:text-sm font-semibold text-slate-700">
          Username atau Email
        </label>
        <div class="relative rounded-lg w-full min-w-0">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <User class="w-4 h-4 sm:w-5 sm:h-5" stroke-width="2" />
          </div>
          <input 
            :value="email"
            @input="emit('update:email', ($event.target as HTMLInputElement).value)"
            autocomplete="username" 
            class="block w-full h-11 sm:h-12 pl-10 pr-3.5 bg-white text-slate-900 placeholder:text-slate-400 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] outline-none transition-colors duration-150" 
            id="username" 
            name="username" 
            placeholder="Masukkan username atau email" 
            required 
            type="text"
          />
        </div>
      </div>

      <!-- Password Field -->
      <div class="space-y-1.5 w-full min-w-0">
        <div class="flex items-center justify-between">
          <label for="password" class="block text-xs sm:text-sm font-semibold text-slate-700">
            Kata Sandi
          </label>
        </div>
        
        <div class="relative rounded-lg w-full min-w-0">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Lock class="w-4 h-4 sm:w-5 sm:h-5" stroke-width="2" />
          </div>
          <input 
            :value="password"
            @input="emit('update:password', ($event.target as HTMLInputElement).value)"
            autocomplete="current-password" 
            class="block w-full h-11 sm:h-12 pl-10 pr-11 bg-white text-slate-900 placeholder:text-slate-400 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] outline-none transition-colors duration-150" 
            id="password" 
            name="password" 
            placeholder="Masukkan kata sandi" 
            required 
            :type="showPassword ? 'text' : 'password'"
          />
          
          <!-- Password Visibility Toggle (Touch-friendly 44px min target) -->
          <button 
            type="button"
            @click="emit('update:showPassword', !showPassword)"
            :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
            class="absolute inset-y-0 right-0 px-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer" 
          >
            <EyeOff v-if="showPassword" class="w-4 h-4 sm:w-5 sm:h-5" />
            <Eye v-else class="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      <!-- Remember Me & Forgot Password Row -->
      <div class="flex items-center justify-between pt-1 pb-1 text-sm gap-2 min-w-0">
        <label class="flex items-center cursor-pointer select-none group shrink-0">
          <input 
            :checked="rememberMe"
            @change="emit('update:rememberMe', ($event.target as HTMLInputElement).checked)"
            class="w-4 h-4 rounded border-slate-300 text-[#C8102E] accent-[#C8102E] focus:ring-[#C8102E]/25 transition duration-150 ease-in-out cursor-pointer" 
            id="remember-me" 
            name="remember-me" 
            type="checkbox"
          />
          <span class="ml-2 text-xs sm:text-sm text-slate-600 group-hover:text-slate-900 transition-colors font-medium">
            Ingat saya
          </span>
        </label>

        <button 
          type="button" 
          @click="emit('forgotPassword')"
          class="text-xs sm:text-sm font-semibold text-[#C8102E] hover:text-[#C90510] hover:underline focus:outline-none shrink-0 cursor-pointer whitespace-nowrap"
        >
          Lupa password?
        </button>
      </div>

      <!-- Submit Action Button -->
      <div class="pt-2 w-full min-w-0">
        <button 
          :disabled="isSubmitting"
          class="w-full h-11 sm:h-12 bg-[#C8102E] hover:bg-[#C90510] active:bg-[#B0040E] text-white text-sm sm:text-base font-semibold rounded-lg flex items-center justify-center gap-2 shadow-xs hover:shadow transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed" 
          id="submit-button" 
          type="submit"
        >
          <Loader2 v-if="isSubmitting" class="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
          <span v-if="!isSubmitting">Masuk</span>
          <span v-else>Memverifikasi...</span>
          
          <ArrowRight 
            v-if="!isSubmitting" 
            class="w-4 h-4 sm:w-5 sm:h-5" 
          />
        </button>
      </div>

    </form>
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
