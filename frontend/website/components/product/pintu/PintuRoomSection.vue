<script setup lang="ts">
import { computed } from 'vue'
import {
  DoorClosed,
  CheckCircle2,
  FileText,
  Home
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import type { PintuModelItem, PintuDoorSwing } from '~/composables/usePintuProduct'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  models: PintuModelItem[]
  activeModel: PintuModelItem
  activeDoorSwing: PintuDoorSwing
}>()

const emit = defineEmits<{
  (e: 'select-model', model: PintuModelItem): void
  (e: 'set-door-swing', swing: PintuDoorSwing): void
  (e: 'open-technical-drawing'): void
  (e: 'view-in-room', model: PintuModelItem): void
}>()
</script>

<template>
  <section id="pintu-ruangan" class="w-full py-16 sm:py-24 bg-[#F8F9FA] border-b border-slate-200 scroll-mt-24">
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Section Header -->
      <div class="max-w-3xl mb-12 sm:mb-16">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-900 bg-white border border-slate-200 mb-3 shadow-2xs">
          <DoorClosed :size="14" class="text-red-600" />
          {{ isEn ? 'Official Room Door Catalog' : 'Katalog Resmi Pintu Ruangan' }}
        </div>

        <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
          {{ isEn ? 'KENCANA Room Doors: Minimalist Aesthetics & Lightweight Steel Durability' : 'Pintu Ruangan KENCANA: Estetika Minimalis & Durabilitas Baja Ringan' }}
        </h2>

        <p class="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed">
          {{ isEn
            ? 'KENCANA Room Doors provide innovative lightweight steel solutions, strong and suitable for various architectural designs. Delivering a minimalist and stylish aesthetic for all types of residences and modern offices.'
            : 'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan yang kuat dan cocok untuk berbagai desain bangunan. Memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan hunian maupun perkantoran modern.'
          }}
        </p>
      </div>

      <!-- Interactive 6-Model Selector Tabs -->
      <div class="mb-10">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">
            {{ isEn ? 'Select Room Door Model:' : 'Pilih Model Pintu Ruangan:' }}
          </span>
          <span class="text-xs font-semibold text-slate-500">
            {{ isEn ? '6 Architectural Design Options' : '6 Pilihan Desain Arsitektural' }}
          </span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          <button
            v-for="item in models"
            :key="item.id"
            type="button"
            @click="emit('select-model', item)"
            class="p-3 sm:p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between group"
            :class="activeModel.id === item.id
              ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900/20'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'"
          >
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold truncate">
                {{ item.name }}
              </span>
              <span
                class="w-1.5 h-1.5 rounded-full"
                :class="activeModel.id === item.id ? 'bg-red-500' : 'bg-slate-300 group-hover:bg-slate-400'"
              ></span>
            </div>

            <!-- Mini Preview Thumbnail with Non-Destructive CSS Crop of bottom text -->
            <div class="w-full aspect-[1/2] rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center p-1 relative">
              <img
                :src="item.image"
                :alt="item.name"
                class="w-full h-[112%] object-cover object-top"
                loading="lazy"
              />
            </div>

            <div class="mt-2 text-[10px] truncate" :class="activeModel.id === item.id ? 'text-slate-400' : 'text-slate-500'">
              {{ item.colorName }}
            </div>
          </button>
        </div>
      </div>

      <!-- Studio Showcase Stage: 2-Column Editorial Grid -->
      <div class="rounded-3xl bg-white border border-slate-200/90 shadow-xs p-6 sm:p-10 lg:p-12">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <!-- Left Column: Large Door Display with Swing Direction (5 cols) -->
          <div class="lg:col-span-5 flex flex-col items-center">
            <!-- Studio Stage Background with Lighting Glow -->
            <div class="relative w-full max-w-sm rounded-3xl bg-radial from-slate-50 via-slate-100/70 to-slate-200/50 border border-slate-200/80 p-6 flex flex-col items-center justify-between shadow-inner">
              <!-- Top Badge inside Studio -->
              <div class="w-full flex items-center justify-between mb-4">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-slate-800 bg-white shadow-2xs border border-slate-200">
                  <span class="w-2 h-2 rounded-full bg-red-600"></span>
                  Model: {{ activeModel.name }}
                </span>

                <span class="text-[11px] font-semibold text-slate-500 bg-white/80 px-2.5 py-1 rounded-full border border-slate-200">
                  {{ activeDoorSwing === 'kanan' ? (isEn ? 'Right Hand Swing' : 'Bukaan Kanan') : (isEn ? 'Left Hand Swing' : 'Bukaan Kiri') }}
                </span>
              </div>

              <!-- Main Door Visual with Non-Destructive CSS Crop & Transform Mirror for Swing -->
              <div class="relative w-full aspect-[1/2.1] max-h-[460px] flex items-center justify-center overflow-hidden my-2">
                <div
                  class="relative h-full w-auto transition-transform duration-500 ease-out"
                  :class="activeDoorSwing === 'kiri' ? 'scale-x-[-1]' : ''"
                >
                  <img
                    :src="activeModel.image"
                    :alt="'Pintu Ruangan KENCANA ' + activeModel.name"
                    class="h-[111%] w-auto max-w-none object-cover object-top drop-shadow-[0_20px_35px_rgba(0,0,0,0.18)] select-none"
                  />
                </div>
              </div>

              <!-- Swing Direction Toggle Buttons -->
              <div class="w-full pt-4 border-t border-slate-200/80 mt-2">
                <div class="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                  <span>{{ isEn ? 'Door Swing Direction:' : 'Arah Bukaan Daun:' }}</span>
                  <span class="text-[11px] text-slate-400">{{ isEn ? 'Swing Options' : 'Pilihan Bukaan' }}</span>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    @click="emit('set-door-swing', 'kiri')"
                    class="py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    :class="activeDoorSwing === 'kiri'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'"
                  >
                    <span>&larr; {{ isEn ? 'Left Hand Swing' : 'Bukaan Kiri' }}</span>
                  </button>

                  <button
                    type="button"
                    @click="emit('set-door-swing', 'kanan')"
                    class="py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    :class="activeDoorSwing === 'kanan'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'"
                  >
                    <span>{{ isEn ? 'Right Hand Swing' : 'Bukaan Kanan' }} &rarr;</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Editorial Specifications & Data (7 cols) -->
          <div class="lg:col-span-7 space-y-6">
            <div class="space-y-3">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
                  {{ activeModel.badge }}
                </span>
                <span class="px-3 py-1 rounded-full text-xs font-semibold text-slate-600 bg-slate-100">
                  BjLAS ZINIUM G550 SNI
                </span>
              </div>

              <h3 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                {{ isEn ? 'Room Door Type' : 'Pintu Ruangan Tipe' }} {{ activeModel.name }}
              </h3>

              <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
                {{ activeModel.description }}
              </p>
            </div>

            <!-- Specs Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                <span class="text-slate-500 font-medium block mb-0.5">{{ isEn ? 'Finishing & Appearance:' : 'Finishing & Tampilan:' }}</span>
                <span class="text-slate-900 font-bold">{{ activeModel.finishType }}</span>
              </div>

              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                <span class="text-slate-500 font-medium block mb-0.5">{{ isEn ? 'Character Color:' : 'Warna Karakter:' }}</span>
                <span class="text-slate-900 font-bold">{{ activeModel.colorName }}</span>
              </div>

              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                <span class="text-slate-500 font-medium block mb-0.5">{{ isEn ? 'Standard Dimensions (W × H):' : 'Dimensi Standar (L × T):' }}</span>
                <span class="text-slate-900 font-bold">{{ activeModel.dimensions }}</span>
              </div>

              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                <span class="text-slate-500 font-medium block mb-0.5">{{ isEn ? 'Ideal Application:' : 'Peruntukan Ideal:' }}</span>
                <span class="text-slate-900 font-bold">{{ activeModel.idealFor }}</span>
              </div>
            </div>

            <!-- Features Bullet Points -->
            <div class="space-y-2.5 pt-2">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                {{ isEn ? `Specific Advantages of Model ${activeModel.name}:` : `Keunggulan Spesifik Model ${activeModel.name}:` }}
              </span>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div
                  v-for="(feat, idx) in activeModel.features"
                  :key="idx"
                  class="flex items-start gap-2 text-xs text-slate-700"
                >
                  <CheckCircle2 :size="15" class="text-red-600 shrink-0 mt-0.5" />
                  <span>{{ feat }}</span>
                </div>
              </div>
            </div>

            <!-- Action Button: Open Technical Blueprint & Room Implementation -->
            <div class="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
              <div class="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  @click="emit('view-in-room', activeModel)"
                  class="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-md shadow-red-600/20 cursor-pointer"
                >
                  <Home :size="16" class="text-white" />
                  <span>{{ isEn ? 'View in Real Room' : 'Lihat di Ruang Nyata' }}</span>
                </button>

                <button
                  type="button"
                  @click="emit('open-technical-drawing')"
                  class="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <FileText :size="16" class="text-red-600" />
                  <span>{{ isEn ? 'Technical Drawing' : 'Gambar Teknis' }}</span>
                </button>
              </div>

              <span class="text-xs text-slate-500 font-medium">
                {{ isEn ? '*Custom dimensions available for projects' : '*Tersedia ukuran kustom untuk proyek' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
