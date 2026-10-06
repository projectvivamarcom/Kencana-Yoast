<script setup lang="ts">
import { computed } from 'vue'
import {
  ShieldCheck,
  Droplets,
  ShieldAlert,
  VolumeX,
  CheckCircle2,
  Award
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import type { PintuHighlightItem } from '~/composables/usePintuProduct'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  highlights: PintuHighlightItem[]
}>()

const getIconComponent = (iconName: string) => {
  switch (iconName) {
    case 'ShieldCheck':
      return ShieldCheck
    case 'Droplets':
      return Droplets
    case 'ShieldAlert':
      return ShieldAlert
    case 'VolumeX':
      return VolumeX
    default:
      return ShieldCheck
  }
}
</script>

<template>
  <section id="keunggulan" class="w-full py-16 sm:py-24 bg-[#FAFAFC] border-b border-slate-200 scroll-mt-24">
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Section Header -->
      <div class="max-w-3xl mb-12 sm:mb-16">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100 mb-3 shadow-2xs">
          <Award :size="14" />
          {{ isEn ? 'Engineering & Manufacturing Standards' : 'Standar Rekayasa & Manufaktur' }}
        </div>

        <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
          {{ isEn ? '4 Engineering Advantages of KENCANA Lightweight Steel Doors' : '4 Keunggulan Rekayasa Pintu Baja Ringan KENCANA' }}
        </h2>

        <p class="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed">
          {{ isEn
            ? 'Engineered to meet the highest standards of Indonesian tropical architecture. Combining the resilience of ZINIUM aluminium-zinc coated steel with SNI 4096:2007 manufacturing precision.'
            : 'Dirancang memenuhi standar tertinggi arsitektur tropis Indonesia. Menggabungkan ketahanan bahan baja lapis paduan aluminium seng ZINIUM dengan kepresisian manufaktur berstandar SNI 4096:2007.'
          }}
        </p>
      </div>

      <!-- 4 Corporate Highlight Cards (2 Columns) -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-12">
        <div
          v-for="item in highlights"
          :key="item.id"
          class="p-8 sm:p-10 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between group"
        >
          <div class="space-y-4">
            <!-- Icon & Metric Pill Header -->
            <div class="flex items-center justify-between">
              <div class="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors duration-200">
                <component :is="getIconComponent(item.icon)" :size="24" class="stroke-[2.2]" />
              </div>

              <span class="text-xs font-extrabold px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200">
                {{ item.metric }}
              </span>
            </div>

            <h3 class="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug group-hover:text-red-600 transition-colors">
              {{ item.title }}
            </h3>

            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {{ item.description }}
            </p>
          </div>

          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CheckCircle2 :size="15" class="text-emerald-600 shrink-0" />
            <span>{{ item.detail }}</span>
          </div>
        </div>
      </div>

      <!-- SNI & ZINIUM Guarantee Banner -->
      <div class="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div class="space-y-1">
          <span class="text-xs font-bold uppercase tracking-wider text-red-600">
            {{ isEn ? 'Certified Quality Guarantee' : 'Jaminan Mutu Teruji' }}
          </span>
          <h4 class="text-base sm:text-lg font-bold text-slate-900">
            {{ isEn ? 'National Standard of Indonesia Certification SNI 4096:2007' : 'Sertifikasi Standar Nasional Indonesia SNI 4096:2007' }}
          </h4>
          <p class="text-xs text-slate-500">
            {{ isEn
              ? 'All door frame and leaf materials are manufactured under rigorous quality control for long-term reliability.'
              : 'Seluruh material rangka dan daun pintu diproduksi dengan pengawasan mutu ketat untuk keandalan jangka panjang.'
            }}
          </p>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <span class="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold border border-slate-200">
            {{ isEn ? 'Official SNI' : 'SNI Resmi' }}
          </span>
          <span class="px-3.5 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-bold border border-red-100">
            ZINIUM G550
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
