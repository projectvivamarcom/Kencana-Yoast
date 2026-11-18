<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const isNotFound = computed(() => props.error?.statusCode === 404)

const handleError = () => clearError({ redirect: '/berita' })
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16 font-sans">
    <div class="max-w-md w-full text-center bg-white rounded-3xl shadow-xl shadow-slate-200/60 p-8 sm:p-10 border border-slate-100">
      <!-- Badge / Code -->
      <div 
        class="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center font-black text-3xl tracking-tight shadow-inner"
        :class="isNotFound ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'"
      >
        {{ error?.statusCode || 404 }}
      </div>

      <!-- Title -->
      <h1 class="text-2xl font-bold text-slate-900 mb-3 tracking-tight">
        {{ isNotFound ? 'Halaman Tidak Ditemukan' : 'Terjadi Kesalahan' }}
      </h1>

      <!-- Message -->
      <p class="text-slate-600 text-sm mb-8 leading-relaxed">
        {{ isNotFound 
          ? 'Maaf, artikel atau halaman yang Anda cari tidak tersedia, sedang dalam pemeliharaan, atau tautannya telah dipindahkan.' 
          : (error?.message || 'Terjadi kesalahan sistem saat memuat halaman yang diminta.') 
        }}
      </p>

      <!-- Action Buttons -->
      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <NuxtLink
          to="/"
          class="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-all duration-200"
        >
          Ke Beranda
        </NuxtLink>
        <button
          type="button"
          @click="handleError"
          class="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-all duration-200 shadow-md shadow-red-200 cursor-pointer"
        >
          Lihat Berita Kencana
        </button>
      </div>

      <!-- Branding Footer -->
      <div class="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
        <span class="font-bold text-slate-700 tracking-wider">KENCANA</span>
        <span>&bull;</span>
        <span>Ahlinya Baja Ringan</span>
      </div>
    </div>
  </div>
</template>
