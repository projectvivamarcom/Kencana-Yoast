<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

interface TalangCard {
  id: string
  name: string
  nameEn: string
  description: string
  descriptionEn: string
  image: string
  imageStyle?: string
  floatClass: string
}

// 6 Cards matching Gambar 2 in exact order
const talangCards: TalangCard[] = [
  {
    id: 'talang',
    name: 'Talang',
    nameEn: 'Gutter',
    description: 'Palung atau saluran yang membentang di sekeliling atap, dan mengumpulkan limpasan air hujan dari atap',
    descriptionEn: 'Trough channel running along the roof perimeter that collects rainwater runoff.',
    image: '/assets/talang/talang_main.png',
    floatClass: 'animate-float-1'
  },
  {
    id: 'downpipe',
    name: 'Downpipe',
    nameEn: 'Downpipe',
    description: 'Menciptakan jalur bagi air untuk mengalir dari selokan ke tanah',
    descriptionEn: 'Creates a conduit for rainwater to flow from the gutter down to ground drainage.',
    image: '/assets/talang/down_pipe.png',
    floatClass: 'animate-float-2'
  },
  {
    id: 'support-downpipe',
    name: 'Support Downpipe',
    nameEn: 'Support Downpipe',
    description: 'Penghubung antara talang dan downpipe',
    descriptionEn: 'Adapter connector linking the gutter trough and vertical downpipe.',
    image: '/assets/talang/down_support.png',
    floatClass: 'animate-float-3'
  },
  {
    id: 'elbow',
    name: 'Elbow',
    nameEn: 'Elbow',
    description: 'Menggunakan elbow berbentuk L akan membuat fluida mengalir dengan lancar dan sesuai keinginan.',
    descriptionEn: 'L-shaped elbow fitting directs fluid flow smoothly toward drainage outlets.',
    image: '/assets/talang/talang_elbow.png',
    imageStyle: 'transform: scaleX(-1) rotate(-35deg) scale(1.15);',
    floatClass: 'animate-float-4'
  },
  {
    id: 'hanger',
    name: 'Hanger',
    nameEn: 'Hanger',
    description: 'Komponen untuk memasang / mengunci talang pada purlin',
    descriptionEn: 'Component for mounting and locking the gutter to purlins.',
    image: '/assets/talang/hanger.png',
    floatClass: 'animate-float-5'
  },
  {
    id: 'endcap',
    name: 'Endcap',
    nameEn: 'Endcap',
    description: 'Penutup talang dibagian ujung kanan dan ujung kiri',
    descriptionEn: 'Gutter closure cap on the right and left ends.',
    image: '/assets/talang/endcap.png',
    floatClass: 'animate-float-6'
  }
]
</script>

<template>
  <section class="talang-cards-showcase w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-20 overflow-hidden border-b border-slate-100">
    <div class="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
      
      <!-- 6 Cards Grid (Exact 3-col x 2-row layout from Gambar 2) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
        <div
          v-for="(card, index) in talangCards"
          :key="card.id"
          class="group relative bg-white rounded-3xl lg:rounded-[32px] p-6 sm:p-8 lg:p-9 border border-slate-200/60 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_22px_44px_rgba(0,0,0,0.08)] hover:border-red-200 transition-all duration-500 flex flex-col justify-between cursor-pointer hover:-translate-y-2 active:scale-[0.99] card-entrance"
          :style="{ animationDelay: `${index * 90}ms` }"
        >
          <!-- Product Cutout Image with Gentle Floating Animation on Wrapper -->
          <div class="w-full h-52 sm:h-60 lg:h-64 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
            <div :class="card.floatClass" class="w-full h-full flex items-center justify-center pointer-events-none">
              <img
                :src="card.image"
                :alt="card.name"
                class="max-w-full max-h-full object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.06)] transition-all duration-500 group-hover:scale-108 group-hover:drop-shadow-[0_18px_30px_rgba(227,0,15,0.18)] pointer-events-auto"
                :style="card.imageStyle || ''"
                loading="lazy"
              />
            </div>
          </div>

          <!-- Typography: Left-aligned bold title and clean grey description matching Gambar 2 -->
          <div class="mt-4 sm:mt-6 space-y-2 text-left">
            <h3 class="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight group-hover:text-[#E3000F] transition-colors duration-300">
              {{ isEn ? card.nameEn : card.name }}
            </h3>
            <p class="text-sm sm:text-[14.5px] text-[#718096] font-normal leading-relaxed">
              {{ isEn ? card.descriptionEn : card.description }}
            </p>
          </div>

          <!-- Subtle bottom highlight accent on hover -->
          <div class="absolute bottom-0 left-8 right-8 h-[2px] bg-[#E3000F] rounded-full opacity-0 scale-x-50 group-hover:opacity-100 group-hover:scale-x-100 transition-all duration-300 pointer-events-none"></div>
        </div>
      </div>

    </div>
  </section>
</template>

<style scoped>
/* Card Entrance Animation */
@keyframes cardFadeInUp {
  0% {
    opacity: 0;
    transform: translateY(24px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-entrance {
  animation: cardFadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
}

/* Individual Gentle Floating Levitation Keyframes */
@keyframes float1 {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-7px); }
}
@keyframes float2 {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}
@keyframes float3 {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}
@keyframes float4 {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}
@keyframes float5 {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}
@keyframes float6 {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

.animate-float-1 {
  animation: float1 5.4s ease-in-out infinite;
  will-change: transform;
}
.animate-float-2 {
  animation: float2 6.1s ease-in-out infinite;
  will-change: transform;
}
.animate-float-3 {
  animation: float3 5.7s ease-in-out infinite;
  will-change: transform;
}
.animate-float-4 {
  animation: float4 6.4s ease-in-out infinite;
  will-change: transform;
}
.animate-float-5 {
  animation: float5 5.9s ease-in-out infinite;
  will-change: transform;
}
.animate-float-6 {
  animation: float6 6.2s ease-in-out infinite;
  will-change: transform;
}

.talang-cards-showcase img {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transform-style: preserve-3d;
}

@media (prefers-reduced-motion: reduce) {
  .animate-float-1,
  .animate-float-2,
  .animate-float-3,
  .animate-float-4,
  .animate-float-5,
  .animate-float-6,
  .card-entrance {
    animation: none !important;
    transform: none !important;
  }
}
</style>
