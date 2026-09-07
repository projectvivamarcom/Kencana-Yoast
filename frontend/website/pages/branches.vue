<script setup lang="ts">
import { MapPin, Phone, Mail, Building2, ExternalLink } from 'lucide-vue-next'

const { branches } = useBranches()

useHead({
  title: 'Cabang & Jaringan Depo Distribusi Kencana Indonesia',
  meta: [
    { name: 'description', content: 'Daftar alamat kantor cabang, pabrik, dan depo distribusi resmi produk baja ringan Kencana di seluruh Indonesia.' }
  ]
})
</script>

<template>
  <div class="space-y-12 pb-20">
<!-- ========== HERO SECTION ========== -->
<section class="relative bg-neutral-900 overflow-hidden group/hero">
  <div class="relative w-full min-h-[380px] xs:min-h-[420px] sm:min-h-[520px] md:min-h-[580px] lg:min-h-[640px] flex items-center">
    <!-- Hero Background Image -->
    <img
      src="/assets/img/Group-48096996.png"
      alt="Profil Perusahaan PT Kencana Maju Bersama"
      class="absolute inset-0 w-full h-full object-cover object-center group-hover/hero:scale-105 transition-transform duration-700 ease-out"
      loading="eager"
    />
    <!-- Subtle gradient overlay on the left for contrast -->
    <div class="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent"></div>

    <!-- Hero Content Overlay -->
    <div class="relative z-10 w-full max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16 pt-10 sm:pt-12 pb-20 sm:pb-24">
      <div class="max-w-full sm:max-w-md md:max-w-xl text-white">
        <h1 class="hero-anim hero-anim-1 text-3xl xs:text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-white leading-[1.1] tracking-tight mb-3 drop-shadow-md">
          Profil<br />Perusahaan
        </h1>
        <p class="hero-anim hero-anim-2 text-[11px] xs:text-xs sm:text-sm lg:text-base font-bold text-white uppercase tracking-[0.15em] sm:tracking-[0.2em] drop-shadow">
          PT KENCANA MAJU BERSAMA
        </p>
      </div>
    </div>

    <!-- Straight Layered Diagonal V-Cut Divider (bottom of hero) -->
    <div class="absolute -bottom-1 left-0 right-0 w-full pointer-events-none z-20 overflow-hidden h-10 sm:h-14 md:h-20 lg:h-28">
      <svg
        viewBox="0 0 1440 120"
        fill="none"
        preserveAspectRatio="none"
        class="w-full h-full block"
      >
        <!-- Background subtle translucent layer -->
        <path
          d="M0,120 L0,20 L720,95 L1440,20 L1440,120 Z"
          fill="rgba(255,255,255,0.45)"
        />
        <!-- Foreground solid white layer -->
        <path
          d="M0,120 L0,55 L720,120 L1440,55 L1440,120 Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  </div>
</section>

    <!-- Branches List -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="branch in branches" 
          :key="branch.id"
          class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all space-y-4 flex flex-col justify-between"
        >
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-100">
                {{ branch.type }}
              </span>
              <Building2 class="w-4 h-4 text-red-600" />
            </div>

            <h3 class="text-base font-bold text-slate-900 leading-snug">
              {{ branch.name }}
            </h3>

            <div class="space-y-2 text-xs text-slate-600 pt-1">
              <div class="flex items-start space-x-2">
                <MapPin class="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span class="leading-relaxed">{{ branch.address }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <Phone class="w-4 h-4 text-emerald-600 shrink-0" />
                <span class="font-medium">{{ branch.phone }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <Mail class="w-4 h-4 text-amber-600 shrink-0" />
                <span class="font-mono text-slate-500 break-all">{{ branch.email }}</span>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
            <a 
              :href="`tel:${branch.phone.replace(/[^0-9]/g, '')}`"
              class="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center space-x-1 py-1 px-2 rounded hover:bg-red-50 transition-colors"
            >
              <span>Hubungi Kantor</span>
            </a>
            <a 
              :href="`https://maps.google.com/?q=${encodeURIComponent(branch.address)}`" 
              target="_blank" 
              class="text-xs text-slate-400 hover:text-red-600 flex items-center space-x-1 py-1 px-2 rounded hover:bg-slate-50 transition-colors"
            >
              <span>Buka Peta</span>
              <ExternalLink class="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
