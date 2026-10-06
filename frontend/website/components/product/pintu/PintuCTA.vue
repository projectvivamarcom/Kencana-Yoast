<script setup lang="ts">
import { computed } from 'vue'
import {
  PhoneCall,
  Download,
  ArrowRight,
  CheckCircle2
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const whatsappUrl = computed(() => {
  const text = isEn.value
    ? encodeURIComponent('Hello Kencana, I would like to consult regarding Lightweight Steel Door products')
    : encodeURIComponent('Halo Kencana, saya ingin berkonsultasi mengenai produk Pintu Baja Ringan')
  return `https://wa.me/6281131158000?text=${text}`
})
</script>

<template>
  <section id="kontak" class="w-full py-16 sm:py-24 bg-slate-950 text-white scroll-mt-24">
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Main Corporate Callout Container -->
      <div class="relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-8 sm:p-12 lg:p-16 overflow-hidden shadow-2xl">
        <!-- Ambient decorative blurs -->
        <div class="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <!-- Left Content -->
          <div class="lg:col-span-8 space-y-6">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-red-400 bg-red-950/80 border border-red-800/60">
              <span class="w-2 h-2 rounded-full bg-red-500"></span>
              {{ isEn ? 'Technical Consultation & Project Specifications' : 'Konsultasi Teknis & Spesifikasi Proyek' }}
            </div>

            <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {{ isEn ? 'Consult Your Building Door Needs with KENCANA' : 'Konsultasikan Kebutuhan Pintu Bangunan Anda Bersama KENCANA' }}
            </h2>

            <p class="text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal">
              {{ isEn
                ? 'Whether for private residences, large-scale developments, hospitality, or commercial buildings, KENCANA specialists are ready to advise on dimensions, ventilation options, and nationwide distribution.'
                : 'Baik untuk hunian pribadi, proyek residensial berskala besar, perhotelan, maupun gedung komersial, tim spesialis KENCANA siap membantu penentuan ukuran, tipe ventilasi, dan distribusi di seluruh Indonesia.'
              }}
            </p>

            <!-- 3 Trust Points -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-400">
              <div class="flex items-center gap-2">
                <CheckCircle2 :size="16" class="text-red-500 shrink-0" />
                <span>{{ isEn ? 'Free Technical Consultation' : 'Konsultasi Teknis Gratis' }}</span>
              </div>
              <div class="flex items-center gap-2">
                <CheckCircle2 :size="16" class="text-red-500 shrink-0" />
                <span>{{ isEn ? 'National Branch Network' : 'Jaringan Cabang Nasional' }}</span>
              </div>
              <div class="flex items-center gap-2">
                <CheckCircle2 :size="16" class="text-emerald-400 shrink-0" />
                <span>{{ isEn ? 'Official Factory SNI Warranty' : 'Garansi Resmi Pabrik SNI' }}</span>
              </div>
            </div>
          </div>

          <!-- Right Action Buttons Column -->
          <div class="lg:col-span-4 flex flex-col gap-3.5">
            <a
              :href="whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full py-4 px-6 rounded-2xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-xs sm:text-sm tracking-tight shadow-xl shadow-red-600/30 transition-all flex items-center justify-center gap-2.5 group cursor-pointer text-center"
            >
              <PhoneCall :size="18" />
              <span>{{ isEn ? 'Contact Halo KENCANA (WhatsApp)' : 'Hubungi Halo KENCANA (WhatsApp)' }}</span>
            </a>

            <NuxtLink
              to="/katalog"
              class="w-full py-3.5 px-6 rounded-2xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold text-xs sm:text-sm tracking-tight backdrop-blur-md transition-all flex items-center justify-center gap-2 text-center"
            >
              <Download :size="16" />
              <span>{{ isEn ? 'Download Complete Catalog' : 'Unduh Katalog Produk Lengkap' }}</span>
            </NuxtLink>

            <NuxtLink
              to="/produk-dekoratif"
              class="w-full py-3.5 px-6 rounded-2xl bg-transparent hover:bg-white/5 text-slate-400 hover:text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 text-center"
            >
              <span>{{ isEn ? 'Explore Other Decorative Products' : 'Eksplorasi Produk Dekoratif Lainnya' }}</span>
              <ArrowRight :size="14" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
