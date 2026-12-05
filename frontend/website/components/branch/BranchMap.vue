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

const getPinScaleForZoom = (zoom: number): number => {
  const stops: [number, number][] = [
    [3, 0.3],
    [4, 0.38],
    [5, 0.48],
    [6, 0.64],
    [7, 0.82],
    [8, 1]
  ]
  if (zoom <= stops[0][0]) return stops[0][1]
  const last = stops[stops.length - 1]
  if (zoom >= last[0]) return last[1]

  for (let i = 0; i < stops.length - 1; i++) {
    const [z0, s0] = stops[i]
    const [z1, s1] = stops[i + 1]
    if (zoom >= z0 && zoom <= z1) {
      const t = (zoom - z0) / (z1 - z0)
      return Number((s0 + t * (s1 - s0)).toFixed(3))
    }
  }
  return 1
}

const updatePinScale = (zoom?: number) => {
  if (!mapContainer.value || !mapInstance) return
  const currentZoom = typeof zoom === 'number' ? zoom : mapInstance.getZoom()
  const scale = getPinScaleForZoom(currentZoom)
  mapContainer.value.style.setProperty('--pin-scale', String(scale))
}

const createPinIcon = (isSelected: boolean, isPusat: boolean) => {
  if (!L) return null
  const pinColor = isPusat ? '#990000' : isSelected ? '#B3000B' : '#E3000F'
  const width = isSelected ? 34 : 26
  const height = isSelected ? 44 : 34

  const svg = `
    <div class="kencana-pin-scale-wrap" style="width:${width}px; height:${height}px; transform-origin: 50% 100%; transform: scale(var(--pin-scale, 1)); transition: transform 0.2s ease; pointer-events: auto;">
      <div style="position:relative; width:${width}px; height:${height}px; display:flex; justify-content:center; align-items:center; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35)); cursor:pointer; transform: translateY(${isSelected ? '-4px' : '0'}); transition: all 0.2s ease;">
        <svg viewBox="0 0 24 32" width="${width}" height="${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 0C5.37258 0 0 5.37258 0 12C0 20.25 10.5 31.05 11.25 31.8C11.65 32.2 12.35 32.2 12.75 31.8C13.5 31.05 24 20.25 24 12C24 5.37258 18.6274 0 12 0Z" fill="${pinColor}"/>
          <circle cx="12" cy="12" r="5" fill="#FFFFFF"/>
          ${isPusat ? '<circle cx="12" cy="12" r="2.5" fill="#990000"/>' : ''}
        </svg>
      </div>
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
  const locationParts = [
    branch.district ? `Kec. ${branch.district}` : '',
    branch.city ? branch.city : '',
    branch.postalCode && branch.postalCode !== '00000' ? branch.postalCode : ''
  ].filter(Boolean)

  const operatingHoursHtml = branch.operatingHours
    ? `<div class="text-[10px] text-slate-500 mb-1.5 flex items-start gap-1">
        <span class="font-bold text-slate-600 shrink-0">🕒 Jam:</span>
        <span class="leading-tight">${branch.operatingHours}</span>
       </div>`
    : ''

  const phoneParts = branch.phone
    ? branch.phone.split(/[,\/]/).map(p => p.trim()).filter(Boolean)
    : []

  const phoneHtml = phoneParts.length > 0
    ? `<div class="text-[11px] font-medium text-slate-700 mb-2 flex items-start gap-1.5">
        <span class="text-emerald-700 font-bold shrink-0 mt-0.5">Telp:</span>
        <div class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          ${phoneParts.map((p, idx) => {
            const cleanDigits = p.replace(/[^0-9]/g, '')
            const isMobile = cleanDigits.startsWith('08') || cleanDigits.startsWith('628') || cleanDigits.startsWith('8')
            let href = ''
            let targetAttr = ''
            let titleAttr = ''

            if (isMobile) {
              let waNumber = cleanDigits
              if (waNumber.startsWith('08')) waNumber = '62' + waNumber.slice(1)
              else if (waNumber.startsWith('8')) waNumber = '62' + waNumber
              const text = encodeURIComponent('Halo Kencana, saya ingin menanyakan produk baja ringan di cabang ' + branch.name)
              href = 'https://wa.me/' + waNumber + '?text=' + text
              targetAttr = 'target="_blank" rel="noopener noreferrer"'
              titleAttr = 'title="Chat WhatsApp: ' + p + '"'
            } else {
              href = 'tel:' + p.replace(/[^0-9+]/g, '')
              titleAttr = 'title="Telepon: ' + p + '"'
            }

            const sep = idx < phoneParts.length - 1 ? '<span class="text-slate-400 font-normal">/</span>' : ''
            return `<a href="${href}" ${targetAttr} ${titleAttr} class="font-bold hover:underline" style="color: #047857 !important; text-decoration: underline;">${p}</a>${sep}`
          }).join('')}
        </div>
       </div>`
    : ''

  return `
    <div class="p-1 max-w-[280px] sm:max-w-[320px] font-sans">
      <div class="flex items-center gap-1.5 mb-1.5">
        <span class="inline-block px-2 py-0.5 text-[10px] font-bold rounded-full tracking-wider ${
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
      ${locationParts.length > 0 ? `<p class="text-[11px] font-semibold text-slate-500 mb-1.5 flex items-center gap-1"><span class="text-kencana-red font-bold">Wilayah:</span> ${locationParts.join(', ')}</p>` : ''}
      ${phoneHtml}
      ${operatingHoursHtml}
      <div class="pt-2 border-t border-slate-100">
        <a 
          href="${branch.googleMapsUrl}" 
          target="_blank" 
          rel="noopener noreferrer"
          class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-kencana-red text-white text-xs font-semibold hover:bg-red-700 transition-colors shadow-xs"
          style="color: #ffffff !important; background-color: #dc2626 !important;"
        >
          <span style="color: #ffffff !important;">Google Maps</span>
          <svg style="width:12px; height:12px; color: #ffffff !important; stroke: #ffffff !important;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        </a>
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

    mapInstance.on('zoomanim', (e: any) => {
      if (typeof e?.zoom === 'number') {
        updatePinScale(e.zoom)
      }
    })
    mapInstance.on('zoom zoomend', () => {
      updatePinScale()
    })

    renderMarkers()
    updatePinScale()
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
.leaflet-marker-icon.kencana-custom-marker {
  background: transparent !important;
  border: none !important;
  pointer-events: none;
}

</style>
