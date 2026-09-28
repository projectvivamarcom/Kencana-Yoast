<script setup lang="ts">
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-vue-next'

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
}>()
</script>

<template>
  <div>
    <!-- Error Alert -->
    <div 
      v-if="errorMessage" 
      class="mb-5 p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-red-300 text-xs flex items-start space-x-2 animate-shake"
    >
      <AlertCircle class="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Login Form -->
    <form @submit.prevent="emit('submit')" class="space-y-4 text-xs">
      <!-- Email -->
      <div class="space-y-1.5">
        <label class="block font-medium text-gray-300">Alamat Email</label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
            <Mail class="w-4 h-4" />
          </div>
          <input
            :value="email"
            @input="emit('update:email', ($event.target as HTMLInputElement).value)"
            type="email"
            required
            placeholder="nama@kencanaindonesia.co.id"
            class="w-full pl-9 pr-3 py-2.5 bg-[#0f1217] border border-[#2b313a] rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
          />
        </div>
      </div>

      <!-- Password -->
      <div class="space-y-1.5">
        <div class="flex justify-between items-center">
          <label class="block font-medium text-gray-300">Kata Sandi</label>
          <a href="#" class="text-[11px] text-blue-400 hover:underline">Lupa sandi?</a>
        </div>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
            <Lock class="w-4 h-4" />
          </div>
          <input
            :value="password"
            @input="emit('update:password', ($event.target as HTMLInputElement).value)"
            :type="showPassword ? 'text' : 'password'"
            required
            placeholder="••••••••"
            class="w-full pl-9 pr-10 py-2.5 bg-[#0f1217] border border-[#2b313a] rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
          />
          <button
            type="button"
            @click="emit('update:showPassword', !showPassword)"
            class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 cursor-pointer"
          >
            <EyeOff v-if="showPassword" class="w-4 h-4" />
            <Eye v-else class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Remember Me -->
      <div class="flex items-center justify-between pt-1">
        <label class="flex items-center space-x-2 cursor-pointer select-none">
          <input
            :checked="rememberMe"
            @change="emit('update:rememberMe', ($event.target as HTMLInputElement).checked)"
            type="checkbox"
            class="rounded border-gray-700 bg-[#0f1217] text-blue-600 focus:ring-blue-500"
          />
          <span class="text-gray-400">Ingat sesi saya</span>
        </label>
      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        :disabled="isSubmitting"
        class="w-full mt-2 py-2.5 px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold rounded-lg shadow-md hover:shadow-blue-900/30 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
      >
        <span v-if="isSubmitting">Memproses autentikasi...</span>
        <span v-else>Masuk ke Portal Admin</span>
        <ArrowRight v-if="!isSubmitting" class="w-4 h-4" />
      </button>
    </form>
  </div>
</template>
