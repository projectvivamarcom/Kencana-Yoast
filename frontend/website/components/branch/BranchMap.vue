<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import type { Branch } from '~/types'
import { RotateCcw, MapPin, ExternalLink, Navigation } from 'lucide-vue-next'

const props = defineProps<{
  branches: Branch[]
  selectedBranchId: number | null
}>()

const emit = defineEmits<{
  (e: 'select', branch: Branch): void
}>()

const mapContainer = ref<HTMLElement | null>(null)
const isLoading = ref(true)

let L: typeof import('leaflet') | null = null
let mapInstance: any = null
let markersLayer: any = null
const markerMap = new Map<number, any>()

// Default view: Indonesia Center
const DEFAULT_CENTER: [number, number] = [-2.5489, 118.0149]
const DEFAULT_ZOOM = 5

const createPinIcon = (isSelected: boolean, isPusat: boolean) => {
  if (!L) return null
  const pinColor = isPusat ? '#990000' : isSelected ? '#B3000B' : '#E3000F'
  const width = isSelected ? 34 : 26
  const height = isSelected ? 44 : 34

  const svg = `
    <div style="position:relative; width:${width}px; height:${height}px; display:flex; justify-content:center; align-items:center; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35)); cursor:pointer; transform: translateY(${isSelected ? '-4px' : '0'}); transition: all 0.2s ease;">
      <svg viewBox="0 0 24 32" width="${width}" height="${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C5.37258 0 0 5.37258 0 12C0 20.25 10.5 31.05 11.25 31.8C11.65 32.2 12.35 32.2 12.75 31.8C13.5 31.05 24 20.25 24 12C24 5.37258 18.6274 0 12 0Z" fill="${pinColor}"/>
        <circle cx="12" cy="12" r="5" fill="#FFFFFF"/>
        ${isPusat ? '<circle cx="12" cy="12" r="2.5" fill="#990000"/>' : ''}
      </svg>
    </div>
  `

  return L.divIcon({
    className: 'kencana-custom-marker',
    html: svg,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    popupAnchor: [0, -(height - 4)]
  })
}

const buildPopupHtml = (branch: Branch) => {
  const cleanPhone = branch.phone ? branch.phone.replace(/[^0-9+]/g, '') : ''
  const waTarget = branch.whatsapp || (branch.phone && branch.phone.startsWith('08') ? branch.phone : '')
  const cleanWa = waTarget ? waTarget.replace(/[^0-9]/g, '').replace(/^0/, '62') : ''
  const waText = encodeURIComponent(`Halo Kencana, saya ingin menanyakan produk dan informasi cabang ${branch.name}`)

  const locationParts = [
    branch.district ? `Kec. ${branch.district}` : '',
    branch.city ? branch.city : '',
    branch.postalCode && branch.postalCode !== '00000' ? branch.postalCode : ''
  ].filter(Boolean)

  const facilitiesHtml = branch.facilities && branch.facilities.length > 0
    ? `<div class="flex flex-wrap gap-1 mb-2 pt-1 border-t border-slate-100">
        ${branch.facilities.slice(0, 3).map(f => `<span class="px-1.5 py-0.5 rounded text-[9px] bg-slate-100 text-slate-600 font-semibold">✓ ${f}</span>`).join('')}
       </div>`
    : ''

  const operatingHoursHtml = branch.operatingHours
    ? `<div class="text-[10px] text-slate-500 mb-1.5 flex items-start gap-1">
        <span class="font-bold text-slate-600 shrink-0">🕒 Jam:</span>
        <span class="leading-tight">${branch.operatingHours}</span>
       </div>`
    : ''

  const phoneHtml = branch.phone
    ? `<div class="text-[11px] font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
        <span class="text-emerald-700 font-bold shrink-0">Telp:</span>
        <a href="tel:${cleanPhone}" class="font-bold hover:underline" style="color: #047857 !important; text-decoration: underline;">
          ${branch.phone}
        </a>
       </div>`
    : ''

  const whatsappButtonHtml = cleanWa
    ? `<a 
        href="https://wa.me/${cleanWa}?text=${waText}" 
        target="_blank" 
        rel="noopener noreferrer"
        class="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-xs"
        style="color: #ffffff !important; background-color: #059669 !important;"
        title="Chat WhatsApp"
      >
        <span style="color: #ffffff !important;">WhatsApp</span>
        <svg style="width:12px; height:12px; color: #ffffff !important; fill: #ffffff !important;" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/></svg>
      </a>`
    : ''

  return `
    <div class="p-1 max-w-[300px] sm:max-w-[340px] font-sans">
      <div class="flex items-center gap-1.5 mb-1.5">
        <span class="inline-block px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
          branch.type === 'Kantor Pusat' 
            ? 'bg-red-100 text-red-800 border border-red-200' 
            : 'bg-slate-100 text-slate-700 border border-slate-200'
        }">
          ${branch.type || 'Cabang'}
        </span>
        <span class="text-[10px] font-medium text-slate-400">• ${branch.region}</span>
      </div>
      <h4 class="text-sm font-bold text-slate-900 leading-snug mb-1">
        ${branch.name}
      </h4>
      <p class="text-xs text-slate-600 mb-1.5 leading-relaxed">
        ${branch.address}
      </p>
      ${locationParts.length > 0 ? `<p class="text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1"><span class="text-kencana-red font-bold">Wilayah:</span> ${locationParts.join(', ')}</p>` : ''}
      ${phoneHtml}
      ${operatingHoursHtml}
      ${facilitiesHtml}
      <div class="pt-2 border-t border-slate-100 flex items-center gap-2">
        <a 
          href="${branch.googleMapsUrl}" 
          target="_blank" 
          rel="noopener noreferrer"
          class="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-kencana-red text-white text-xs font-semibold hover:bg-red-700 transition-colors shadow-xs"
          style="color: #ffffff !important; background-color: #dc2626 !important;"
        >
          <span style="color: #ffffff !important;">Google Maps</span>
          <svg style="width:12px; height:12px; color: #ffffff !important; stroke: #ffffff !important;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        </a>
        ${whatsappButtonHtml}
      </div>
    </div>
  `
}

const getOffsetCenter = (lat: number, lng: number, zoom = 15): [number, number] => {
  if (!mapInstance || !L) return [lat, lng]
  const height = mapContainer.value?.clientHeight || 480
  // Place marker at ~68% of map height so the popup above has plenty of clearance from the top border
  const offsetY = Math.max(90, Math.round(height * 0.22))
  
  const point = mapInstance.project([lat, lng], zoom)
  const targetPoint = L.point(point.x, point.y - offsetY)
  const targetLatLng = mapInstance.unproject(targetPoint, zoom)
  return [targetLatLng.lat, targetLatLng.lng]
}

const renderMarkers = () => {
  if (!mapInstance || !L || !markersLayer) return
  const leaflet = L

  markersLayer.clearLayers()
  markerMap.clear()

  const bounds: [number, number][] = []

  props.branches.forEach((branch) => {
    if (isNaN(branch.lat) || isNaN(branch.lng)) return

    const isSelected = branch.id === props.selectedBranchId
    const isPusat = branch.type === 'Kantor Pusat' || branch.name.toLowerCase().includes('kantor pusat')
    const icon = createPinIcon(isSelected, isPusat)

    const marker = leaflet.marker([branch.lat, branch.lng], { icon: icon || undefined })
    
    // Popup binding with generous top autoPan padding
    marker.bindPopup(buildPopupHtml(branch), {
      maxWidth: 340,
      className: 'kencana-leaflet-popup',
      autoPan: true,
      autoPanPaddingTopLeft: leaflet.point(20, 50),
      autoPanPaddingBottomRight: leaflet.point(20, 20)
    })

    // Click event
    marker.on('click', () => {
      // 1. Highlight clicked marker icon and reset others
      markerMap.forEach((m, id) => {
        const b = props.branches.find(item => item.id === id)
        if (b) {
          const isTargetPusat = b.type === 'Kantor Pusat' || b.name.toLowerCase().includes('kantor pusat')
          m.setIcon(createPinIcon(id === branch.id, isTargetPusat))
        }
      })

      // 2. Zoom to the clicked branch with vertical offset so popup has room
      const targetCenter = getOffsetCenter(branch.lat, branch.lng, 15)
      mapInstance.flyTo(targetCenter, 15, {
        duration: 1.0
      })

      // 3. Emit select event to sync state with parent
      emit('select', branch)
    })

    markersLayer.addLayer(marker)
    markerMap.set(branch.id, marker)
    bounds.push([branch.lat, branch.lng])
  })

  // Auto zoom fit if multiple markers and no specific branch is selected
  if (bounds.length > 0 && !props.selectedBranchId) {
    if (bounds.length === 1) {
      mapInstance.setView(bounds[0], 13)
    } else {
      mapInstance.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 })
    }
  }
}

const highlightSelectedBranch = (branchId: number | null) => {
  if (!mapInstance || !L) return

  // Reset all marker icons to normal
  markerMap.forEach((marker, id) => {
    const branch = props.branches.find(b => b.id === id)
    if (branch) {
      const isPusat = branch.type === 'Kantor Pusat' || branch.name.toLowerCase().includes('kantor pusat')
      const isCurrent = id === branchId
      marker.setIcon(createPinIcon(isCurrent, isPusat))
    }
  })

  // If a branch is selected, fly to it with vertical offset and open popup
  if (branchId) {
    const selectedBranch = props.branches.find(b => b.id === branchId)
    const marker = markerMap.get(branchId)

    if (selectedBranch && marker) {
      const targetCenter = getOffsetCenter(selectedBranch.lat, selectedBranch.lng, 15)
      mapInstance.flyTo(targetCenter, 15, {
        duration: 1.2
      })
      setTimeout(() => {
        marker.openPopup()
      }, 700)
    }
  }
}

const resetView = () => {
  if (!mapInstance) return
  mapInstance.closePopup()
  // Reset all marker icons to default
  markerMap.forEach((marker, id) => {
    const branch = props.branches.find(b => b.id === id)
    if (branch) {
      const isPusat = branch.type === 'Kantor Pusat' || branch.name.toLowerCase().includes('kantor pusat')
      marker.setIcon(createPinIcon(false, isPusat))
    }
  })
  if (props.branches.length > 0) {
    const bounds: [number, number][] = props.branches
      .filter(b => !isNaN(b.lat) && !isNaN(b.lng))
      .map(b => [b.lat, b.lng])

    if (bounds.length > 0) {
      mapInstance.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 })
      return
    }
  }
  mapInstance.setView(DEFAULT_CENTER, DEFAULT_ZOOM)
}

onMounted(async () => {
  if (import.meta.server) return

  try {
    L = await import('leaflet')
    await nextTick()

    if (!mapContainer.value) return

    mapInstance = L.map(mapContainer.value, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
      scrollWheelZoom: true
    })

    // OpenStreetMap tile layer (as used on the live site)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(mapInstance)

    markersLayer = L.layerGroup().addTo(mapInstance)

    renderMarkers()
    if (props.selectedBranchId) {
      highlightSelectedBranch(props.selectedBranchId)
    }
  } catch (err) {
    console.error('Error initializing Leaflet map:', err)
  } finally {
    isLoading.value = false
  }
})

// Watch for branches changes (e.g. filtered by region or search query)
watch(
  () => props.branches,
  () => {
    nextTick(() => {
      renderMarkers()
    })
  },
  { deep: true }
)

// Watch selectedBranchId: if cleared (null), reset marker pin icons to default
watch(
  () => props.selectedBranchId,
  (newId) => {
    if (!newId) {
      markerMap.forEach((marker, id) => {
        const branch = props.branches.find(b => b.id === id)
        if (branch) {
          const isPusat = branch.type === 'Kantor Pusat' || branch.name.toLowerCase().includes('kantor pusat')
          marker.setIcon(createPinIcon(false, isPusat))
        }
      })
    }
  }
)


onUnmounted(() => {
  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
  }
})

defineExpose({
  resetView,
  // Called from card "Lihat di Peta" click — parent waits 650ms for scroll, then calls this
  flyToBranch: (branch: Branch) => {
    if (!mapInstance || !L) return
    // Update all icons: highlight selected, reset others
    markerMap.forEach((marker, id) => {
      const b = props.branches.find(b => b.id === id)
      if (b) {
        const isPusat = b.type === 'Kantor Pusat' || b.name.toLowerCase().includes('kantor pusat')
        marker.setIcon(createPinIcon(id === branch.id, isPusat))
      }
    })
    // Fly to location with vertical offset so popup has room
    const targetCenter = getOffsetCenter(branch.lat, branch.lng, 15)
    mapInstance.flyTo(targetCenter, 15, { duration: 1.2 })
    // Open popup after fly
    setTimeout(() => {
      const marker = markerMap.get(branch.id)
      if (marker) marker.openPopup()
    }, 800)
  },
  // Called from search watch — fly to coordinates without opening popup
  flyToCity: (lat: number, lng: number, zoom = 12) => {
    if (!mapInstance) return
    mapInstance.flyTo([lat, lng], zoom, { duration: 1.2 })
  }
})
</script>

<template>
  <div class="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 shadow-md bg-slate-100">
    <!-- Map Canvas Container -->
    <div 
      ref="mapContainer" 
      class="w-full h-[400px] sm:h-[480px] lg:h-[540px] z-10"
      aria-label="Peta Cabang & Distributor Kencana"
    ></div>

    <!-- Loading Spinner Overlay -->
    <div 
      v-if="isLoading" 
      class="absolute inset-0 z-20 bg-slate-100/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3"
    >
      <div class="w-9 h-9 border-3 border-kencana-red/30 border-t-kencana-red rounded-full animate-spin"></div>
      <p class="text-xs font-semibold text-slate-600">Memuat Peta Distribusi...</p>
    </div>

    <!-- Floating Map Controls (Top Right) -->
    <div class="absolute top-3 right-3 z-[400] flex flex-col gap-2">
      <!-- Reset View Button -->
      <button
        type="button"
        @click="resetView"
        title="Kembalikan Tampilan Peta Seluruh Indonesia"
        class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/95 backdrop-blur text-slate-700 text-xs font-bold shadow-md hover:bg-slate-50 hover:text-kencana-red border border-slate-200/90 transition-all active:scale-95"
      >
        <RotateCcw class="w-3.5 h-3.5 text-kencana-red" />
        <span class="hidden sm:inline">Reset Peta</span>
      </button>
    </div>

    <!-- Floating Counter Pill (Bottom Left) -->
    <div class="absolute bottom-3 left-3 z-[400]">
      <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/85 backdrop-blur text-white text-xs font-semibold shadow-lg border border-white/10">
        <MapPin class="w-3.5 h-3.5 text-red-400" />
        <span>{{ branches.length }} Titik Cabang</span>
      </div>
    </div>
  </div>
</template>

<style>
/* Custom Leaflet popup styling matching Kencana Theme */
.kencana-leaflet-popup .leaflet-popup-content-wrapper {
  padding: 6px 10px;
  border-radius: 16px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(226, 232, 240, 0.8);
}
.kencana-leaflet-popup .leaflet-popup-content {
  margin: 6px 4px;
  line-height: 1.35;
}
.kencana-leaflet-popup .leaflet-popup-tip {
  background: #ffffff;
}
.kencana-custom-marker {
  background: transparent !important;
  border: none !important;
}

</style>
