<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useNavbarState } from '~/composables/useNavbarState'

export interface WfDimensionItem {
  hxb: string
  t1: string
  t2: string
  berat: string
}

export interface WfDimensionGroup {
  dimensi: string
  items: WfDimensionItem[]
}

const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    groups?: WfDimensionGroup[]
  }>(),
  {
    title: 'Tipe & Dimensi Besi Wide Flange (WF)',
    subtitle: 'Spesifikasi ukuran penampang, ketebalan web (t1), ketebalan flange (t2), dan berat nominal standar konstruksi SNI.'
  }
)

const emit = defineEmits<{
  (e: 'update:isSticky', value: boolean): void
}>()

const { isNavbarVisible } = useNavbarState()

const tableContainerRef = ref<HTMLElement | null>(null)
const headerScrollRef = ref<HTMLElement | null>(null)
const bodyScrollRef = ref<HTMLElement | null>(null)
const isStickyActive = ref(false)

const defaultGroups: WfDimensionGroup[] = [
  {
    dimensi: '150 x 75',
    items: [
      { hxb: '150 x 75', t1: '5', t2: '7', berat: '14.00' }
    ]
  },
  {
    dimensi: '200 x 100',
    items: [
      { hxb: '198 x 99', t1: '4.5', t2: '7', berat: '18.17' },
      { hxb: '200 x 100', t1: '5.5', t2: '8', berat: '21.33' }
    ]
  },
  {
    dimensi: '250 x 125',
    items: [
      { hxb: '248 x 124', t1: '5', t2: '8', berat: '25.67' },
      { hxb: '250 x 125', t1: '6', t2: '9', berat: '29.58' }
    ]
  },
  {
    dimensi: '300 x 150',
    items: [
      { hxb: '298 x 149', t1: '5.5', t2: '8', berat: '32.00' },
      { hxb: '300 x 150', t1: '6.5', t2: '9', berat: '36.67' }
    ]
  },
  {
    dimensi: '350 x 175',
    items: [
      { hxb: '346 x 174', t1: '6', t2: '9', berat: '41.42' },
      { hxb: '350 x 175', t1: '7', t2: '11', berat: '49.58' }
    ]
  },
  {
    dimensi: '400 x 200',
    items: [
      { hxb: '396 x 199', t1: '7', t2: '11', berat: '56.58' },
      { hxb: '400 x 200', t1: '8', t2: '13', berat: '66.00' }
    ]
  },
  {
    dimensi: '450 x 200',
    items: [
      { hxb: '450 x 200', t1: '9', t2: '14', berat: '76.00' }
    ]
  },
  {
    dimensi: '500 x 200',
    items: [
      { hxb: '500 x 200', t1: '10', t2: '16', berat: '89.58' }
    ]
  },
  {
    dimensi: '600 x 200',
    items: [
      { hxb: '600 x 200', t1: '11', t2: '17', berat: '106.00' }
    ]
  },
  {
    dimensi: '600 x 300',
    items: [
      { hxb: '588 x 300', t1: '12', t2: '20', berat: '151.00' }
    ]
  }
]

const dimensionList = computed(() => (props.groups && props.groups.length > 0 ? props.groups : defaultGroups))

// Check when table header reaches sticky top and should take over
const checkSticky = () => {
  if (!tableContainerRef.value) return
  const rect = tableContainerRef.value.getBoundingClientRect()
  const offset = isNavbarVisible.value ? 80 : 0
  
  // Active when table top reaches the sticky boundary and before table bottom scrolls past
  const shouldBeSticky = rect.top <= offset + 40 && rect.bottom > offset + 120

  if (isStickyActive.value !== shouldBeSticky) {
    isStickyActive.value = shouldBeSticky
    emit('update:isSticky', shouldBeSticky)
  }
}

// Synchronize horizontal scrolling between sticky header and row body on mobile
let isSyncing = false
const onHeaderScroll = () => {
  if (isSyncing || !bodyScrollRef.value || !headerScrollRef.value) return
  isSyncing = true
  bodyScrollRef.value.scrollLeft = headerScrollRef.value.scrollLeft
  requestAnimationFrame(() => { isSyncing = false })
}

const onBodyScroll = () => {
  if (isSyncing || !bodyScrollRef.value || !headerScrollRef.value) return
  isSyncing = true
  headerScrollRef.value.scrollLeft = bodyScrollRef.value.scrollLeft
  requestAnimationFrame(() => { isSyncing = false })
}

onMounted(() => {
  window.addEventListener('scroll', checkSticky, { passive: true })
  checkSticky()
})

onUnmounted(() => {
  window.removeEventListener('scroll', checkSticky)
})
</script>

<template>
  <section id="Tipe" class="w-full py-8 sm:py-12 scroll-mt-28">
    <div class="space-y-6 sm:space-y-8">
      <!-- Section Header -->
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          TIPE &amp; DIMENSI
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ subtitle }}
        </p>
      </div>

      <!-- Dimension Matrix Table Wrapper -->
      <div ref="tableContainerRef" class="w-full pb-2">
        <!-- 1. Sticky Table Header: Red Rounded Bar taking over when active -->
        <div
          class="sticky z-30 transition-all duration-300 py-2 sm:py-2.5 bg-white/95 backdrop-blur-md"
          :class="[
            isNavbarVisible ? 'top-16 sm:top-[72px] lg:top-20' : 'top-0',
            isStickyActive ? 'shadow-xs -mx-2 sm:-mx-4 px-2 sm:px-4 rounded-2xl' : ''
          ]"
        >
          <div
            ref="headerScrollRef"
            @scroll="onHeaderScroll"
            class="overflow-x-auto no-scrollbar"
          >
            <div class="min-w-[640px] bg-[#E31E24] text-white rounded-xl sm:rounded-2xl px-6 py-3.5 sm:py-4 shadow-sm select-none">
              <div class="grid grid-cols-5 text-center font-bold text-xs sm:text-sm tracking-wide">
                <div>Dimensi</div>
                <div>H x B (mm)</div>
                <div>t1 (mm)</div>
                <div>t2 (mm)</div>
                <div>Berat (kg/m)</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. Table Body: Rounded Row Cards with subtle gray background -->
        <div
          ref="bodyScrollRef"
          @scroll="onBodyScroll"
          class="overflow-x-auto no-scrollbar pt-2 space-y-2.5 sm:space-y-3"
        >
          <div
            v-for="group in dimensionList"
            :key="group.dimensi"
            class="min-w-[640px] bg-[#F8F9FA] rounded-xl sm:rounded-2xl px-6 border border-slate-100/80 shadow-2xs transition-colors hover:bg-slate-100/70"
          >
            <div class="grid grid-cols-5 items-stretch text-center text-xs sm:text-[13.5px] text-slate-700">
              <!-- Dimensi Column (Centered across sub-rows) -->
              <div class="flex items-center justify-center font-semibold text-slate-800 py-3.5">
                {{ group.dimensi }}
              </div>

              <!-- Right 4 Columns with Sub-rows divider -->
              <div class="col-span-4 flex flex-col justify-center divide-y divide-slate-200/80">
                <div
                  v-for="(item, idx) in group.items"
                  :key="idx"
                  class="grid grid-cols-4 items-center py-3.5"
                >
                  <div>{{ item.hxb }}</div>
                  <div>{{ item.t1 }}</div>
                  <div>{{ item.t2 }}</div>
                  <div>{{ item.berat }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
