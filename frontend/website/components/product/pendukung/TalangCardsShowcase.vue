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
</script>

<template>
  <section class="talang-cards-showcase relative w-full bg-gradient-to-b from-[#FAFAFA] via-[#F4F5F7] to-[#EDEDED] py-8 sm:py-10 lg:py-12 overflow-hidden border-b border-slate-200/80 select-none">
    
    <div class="relative z-20 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      
      <!-- Section Header (Sesuai container 787c32c di link live site resmi tanpa badge) -->
      <div class="text-center max-w-2xl mx-auto mb-6 sm:mb-8 lg:mb-10 space-y-2 sm:space-y-3">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          {{ isEn ? 'Talang System' : 'Talang System' }}
        </h2>

        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-xl mx-auto">
          {{ isEn
            ? 'Gutters are a vital element of any building drainage system. This product consists of a precision trough running around the perimeter of the roof, designed to collect rainwater runoff from roof slopes and channel it smoothly via downpipes to the ground drainage system, preventing seepage into walls and foundations.'
            : 'Talang merupakan bagian dari sistem pembuangan air suatu bangunan. Produk ini berupa palung atau saluran yang membentang di sekeliling atap. Fungsinya mengumpulkan limpasan air hujan dari atap kemudian menyalurkannya ke pipa bawah air hujan yang dialirkan ke sistem drainase.'
          }}
        </p>
      </div>

      <!-- 6 Cards Grid (Statik, Tanpa Animasi & Efek Merah) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-5">
        <div
          v-for="card in talangCards"
          :key="card.id"
          class="relative bg-white rounded-2xl lg:rounded-[22px] p-4 sm:p-5 lg:p-5 border border-slate-200/70 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between"
        >
          <!-- Product Cutout Image (Statik & Bersih) -->
          <div class="w-full h-32 sm:h-36 lg:h-40 flex items-center justify-center p-2 overflow-hidden bg-slate-50/50 rounded-xl mb-3 border border-slate-100/70">
            <img
              :src="card.image"
              :alt="card.name"
              class="max-h-24 sm:max-h-28 lg:max-h-32 max-w-[85%] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
              :style="card.imageStyle || ''"
              loading="lazy"
            />
          </div>

          <!-- Typography: Judul & Deskripsi Saja (Tanpa Efek Merah) -->
          <div class="space-y-1.5 text-left flex-1 flex flex-col justify-between">
            <div>
              <h3 class="text-base sm:text-lg font-bold text-slate-800 tracking-tight mb-1">
                {{ isEn ? card.nameEn : card.name }}
              </h3>
              <p class="text-xs text-[#718096] font-normal leading-relaxed line-clamp-2 sm:line-clamp-3">
                {{ isEn ? card.descriptionEn : card.description }}
              </p>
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
