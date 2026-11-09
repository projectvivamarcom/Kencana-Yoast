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
}

// 6 Cards matching the official live site elements in exact order
const talangCards: TalangCard[] = [
  {
    id: 'talang',
    name: 'Talang',
    nameEn: 'Gutter',
    description: 'Palung atau saluran yang membentang di sekeliling atap, dan mengumpulkan limpasan air hujan dari atap',
    descriptionEn: 'Trough channel running along the roof perimeter that collects rainwater runoff from roof slopes.',
    image: '/assets/talang/talang_main.png'
  },
  {
    id: 'downpipe',
    name: 'Downpipe',
    nameEn: 'Downpipe',
    description: 'Menciptakan jalur bagi air untuk mengalir dari selokan ke tanah',
    descriptionEn: 'Creates a conduit for rainwater to flow from the gutter down to ground drainage.',
    image: '/assets/talang/down_pipe.png'
  },
  {
    id: 'support-downpipe',
    name: 'Support Downpipe',
    nameEn: 'Support Downpipe',
    description: 'Penghubung antara talang dan downpipe',
    descriptionEn: 'Adapter connector linking the gutter trough and vertical downpipe.',
    image: '/assets/talang/down_support.png'
  },
  {
    id: 'elbow',
    name: 'Elbow',
    nameEn: 'Elbow',
    description: 'Menggunakan elbow berbentuk L akan membuat fluida mengalir dengan lancar dan sesuai keinginan.',
    descriptionEn: 'L-shaped elbow fitting directs fluid flow smoothly toward drainage outlets.',
    image: '/assets/talang/talang_elbow.png',
    imageStyle: 'transform: scaleX(-1) rotate(-35deg) scale(1.05);'
  },
  {
    id: 'hanger',
    name: 'Hanger',
    nameEn: 'Hanger',
    description: 'Komponen untuk memasang / mengunci talang pada purlin',
    descriptionEn: 'Component for mounting and locking the gutter trough firmly onto roof purlins.',
    image: '/assets/talang/hanger.png'
  },
  {
    id: 'endcap',
    name: 'Endcap',
    nameEn: 'Endcap',
    description: 'Penutup talang dibagian ujung kanan dan ujung kiri',
    descriptionEn: 'Gutter closure cap on the right and left ends preventing side overflows.',
    image: '/assets/talang/endcap.png'
  }
]
const emit = defineEmits<{
  (e: 'select-component', id: string): void
}>()
</script>

<template>
  <section class="talang-cards-showcase relative w-full bg-white pt-8 sm:pt-12 lg:pt-14 pb-10 sm:pb-14 overflow-hidden border-b border-slate-200/80 select-none">
    
    <div class="relative z-20 max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">

      <!-- 6 Cards Grid (Interactive to 3D Viewer) -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
        <div
          v-for="card in talangCards"
          :key="card.id"
          @click="emit('select-component', card.id)"
          class="relative bg-white rounded-xl sm:rounded-2xl lg:rounded-[22px] p-3 sm:p-5 lg:p-5 border border-slate-200/70 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between cursor-pointer group"
        >
          <!-- Product Cutout Image (Statik & Bersih) -->
          <div class="w-full h-28 sm:h-36 lg:h-44 flex items-center justify-center p-1.5 sm:p-2 overflow-hidden bg-slate-50/50 rounded-lg sm:rounded-xl mb-2 sm:mb-3 border border-slate-100/70 group-hover:bg-slate-100/60 transition-colors">
            <img
              :src="card.image"
              :alt="card.name"
              class="max-h-full max-w-full w-auto h-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.06)] transition-transform duration-300 group-hover:scale-105 origin-center"
              :style="card.imageStyle || ''"
              loading="lazy"
            />
          </div>

          <!-- Typography: Judul & Deskripsi Saja -->
          <div class="space-y-1 text-left flex-1 flex flex-col justify-between">
            <div>
              <h3 class="text-xs sm:text-base lg:text-lg font-bold text-slate-800 group-hover:text-[#C90000] transition-colors tracking-tight mb-0.5 sm:mb-1 line-clamp-2">
                {{ isEn ? card.nameEn : card.name }}
              </h3>
              <p class="text-[11px] sm:text-xs text-[#718096] font-normal leading-relaxed line-clamp-2 sm:line-clamp-3">
                {{ isEn ? card.descriptionEn : card.description }}
              </p>
            </div>

            <!-- Action Link to 3D View -->
            <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <span class="btn-figma btn-figma-white !text-xs !py-1.5 !px-3.5 !shadow-xs w-full justify-between">
                <span>{{ isEn ? 'View 3D Model' : 'Lihat Model 3D' }}</span>
                <span class="transition-transform group-hover:translate-x-1 font-bold">→</span>
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>
  </section>
</template>

<style scoped>
/* Tampilan bersih tanpa animasi melayang sesuai permintaan */
.talang-cards-showcase img {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
</style>
