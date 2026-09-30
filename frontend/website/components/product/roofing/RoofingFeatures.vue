<script setup lang="ts">
import {
  ShieldCheck,
  Layers,
  Lock,
  Droplets,
  Truck,
  Wind,
  Coins,
  Zap,
  EyeOff,
  Maximize2,
  Settings2,
  Scale,
  Ruler,
  Building2,
  Umbrella,
  CheckCircle2,
  Sparkles,
  Award,
  ShieldAlert,
  HelpCircle,
  Monitor,
  FlaskConical,
  FileCheck,
  Crosshair,
  Activity,
  Wrench,
  Sun,
  VolumeX,
  Feather
} from 'lucide-vue-next'

export interface RoofingFeatureItem {
  id: string
  title: string
  description: string
  iconName?: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    features: RoofingFeatureItem[]
  }>(),
  {
    title: 'Fitur & Keunggulan',
    subtitle: 'Keunggulan material dan rancangan struktural KENCANA yang memberikan perlindungan maksimal serta efisiensi konstruksi bangunan Anda.'
  }
)

const iconMap: Record<string, any> = {
  ShieldCheck,
  Layers,
  Lock,
  Droplets,
  Truck,
  Wind,
  Coins,
  Zap,
  EyeOff,
  Maximize2,
  Settings2,
  Scale,
  Ruler,
  Building2,
  Umbrella,
  CheckCircle2,
  Sparkles,
  Award,
  ShieldAlert,
  Monitor,
  FlaskConical,
  FileCheck,
  Crosshair,
  Activity,
  Wrench,
  Sun,
  VolumeX,
  Feather
}

const resolveIcon = (name?: string, fallbackIdx = 0) => {
  if (name && iconMap[name]) return iconMap[name]
  const defaultList = [ShieldCheck, Layers, Lock, Droplets, Truck, Wind, Coins, Maximize2, Zap]
  return defaultList[fallbackIdx % defaultList.length]
}
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full pt-10 sm:pt-14 pb-4 sm:pb-6 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered Dark Bold Typography matching screenshot -->
      <div class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl mx-auto leading-relaxed">
          {{ subtitle }}
        </p>
      </div>

      <!-- Features Grid: 4 Columns on desktop with minimalist line icons directly on card -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-10 lg:gap-x-12 gap-y-8 sm:gap-y-12">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group transition-all duration-200"
        >
          <!-- Feature Icon: Clean charcoal line art, no red box -->
          <div class="text-slate-700 mb-1 group-hover:scale-105 transition-transform duration-200">
            <component :is="resolveIcon(item.iconName, idx)" :size="36" class="stroke-[1.6]" />
          </div>

          <!-- Feature Title -->
          <h3 class="text-xs sm:text-sm md:text-[14.5px] font-bold text-slate-800 leading-snug">
            {{ item.title }}
          </h3>

          <!-- Feature Description -->
          <p class="text-[11px] sm:text-xs text-slate-500 leading-relaxed font-normal">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
