<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import {
  X,
  MapPin,
  Building2,
  Phone,
  Clock,
  ExternalLink,
  Search,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Navigation,
  Sparkles,
  Link as LinkIcon,
  ShieldCheck,
  RotateCcw,
  Loader2,
  Compass
} from 'lucide-vue-next'
import { branchService, type BranchItem } from '../../../services/branchService'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps<{
  isOpen: boolean
  isEditing: boolean
  branchData?: Partial<BranchItem> | null
  isLoading?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', payload: Partial<BranchItem>): void
}>()

// Form State
const form = ref<Partial<BranchItem>>({
  name: '',
  code: '',
  type: 'Cabang KMB',
  region: 'Jawa',
  province: '',
  city: '',
  district: '',
  postal_code: '',
  address: '',
  latitude: -7.2575, // Default Surabaya
  longitude: 112.7521,
  phone: '',
  whatsapp: '',
  email: '',
  google_maps_url: '',
  operating_hours: 'Senin - Jumat: 08.00 - 16.30 WIB, Sabtu: 08.00 - 13.00 WIB',
  pic_name: '',
  pic_phone: '',
  facilities: ['Gudang Ready Stock', 'Armada Pengiriman'],
  is_active: true,
  is_headquarters: false,
  sort_order: 0,
  notes: ''
})

const activeTab = ref<'info' | 'location' | 'contact' | 'facilities'>('info')
const errors = ref<Record<string, string>>({})
const parseUrlInput = ref('')
const parseUrlMessage = ref<{ type: 'success' | 'error'; text: string } | null>(null)
const isExtractingUrl = ref(false)
const isGettingGeolocation = ref(false)

// Standard Options
const REGION_OPTIONS = [
  'Jawa',
  'Sumatera',
  'Kalimantan',
  'Sulawesi',
  'Bali',
  'Nusa Tenggara Barat',
  'Nusa Tenggara Timur',
  'Maluku',
  'Papua'
]

const TYPE_OPTIONS = [
  'Cabang KMB',
  'Cabang Distribusi',
  'Pabrik / Manufaktur',
  'Kantor Pusat'
]

const AVAILABLE_FACILITIES = [
  'Gudang Ready Stock',
  'Armada Pengiriman',
  'Konsultasi Teknis Baja Ringan',
  'Display / Showroom Produk',
  'Pelayanan Pemesanan Proyek',
  'Layanan Roll on Site (Pabrikasi Proyek)'
]

const clearError = (field: string) => {
  if (errors.value[field]) {
    delete errors.value[field]
  }
}

const handleLatInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  const raw = target.value.replace(',', '.').trim()
  form.value.latitude = raw === '' ? undefined : Number(raw)
  clearError('latitude')
}

const handleLngInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  const raw = target.value.replace(',', '.').trim()
  form.value.longitude = raw === '' ? undefined : Number(raw)
  clearError('longitude')
}

// Map State
const mapElement = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null
let markerInstance: L.Marker | null = null

const createMarkerIcon = (isPusat = false) => {
  const pinColor = isPusat ? '#990000' : '#E3000F'
  const svg = `
    <div style="position:relative; width:32px; height:42px; display:flex; justify-content:center; align-items:center; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35)); cursor:grab;">
      <svg viewBox="0 0 24 32" width="32" height="42" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C5.37258 0 0 5.37258 0 12C0 20.25 10.5 31.05 11.25 31.8C11.65 32.2 12.35 32.2 12.75 31.8C13.5 31.05 24 20.25 24 12C24 5.37258 18.6274 0 12 0Z" fill="${pinColor}"/>
        <circle cx="12" cy="12" r="5" fill="#FFFFFF"/>
        ${isPusat ? '<circle cx="12" cy="12" r="2.5" fill="#990000"/>' : ''}
      </svg>
    </div>
  `
  return L.divIcon({
    className: 'kencana-picker-marker',
    html: svg,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -38]
  })
}

const initOrUpdateMap = () => {
  if (!mapElement.value) return

  const lat = Number(form.value.latitude) || -7.2575
  const lng = Number(form.value.longitude) || 112.7521

  if (!mapInstance) {
    mapInstance = L.map(mapElement.value, {
      center: [lat, lng],
      zoom: 14,
      zoomControl: true
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance)

    markerInstance = L.marker([lat, lng], {
      draggable: true,
      icon: createMarkerIcon(form.value.is_headquarters)
    }).addTo(mapInstance)

    // Click map to reposition marker
    mapInstance.on('click', (e: L.LeafletMouseEvent) => {
      form.value.latitude = Number(e.latlng.lat.toFixed(7))
      form.value.longitude = Number(e.latlng.lng.toFixed(7))
      clearError('latitude')
      clearError('longitude')
      if (markerInstance) {
        markerInstance.setLatLng(e.latlng)
      }
    })

    // Drag marker
    markerInstance.on('dragend', (e: any) => {
      const pos = e.target.getLatLng()
      form.value.latitude = Number(pos.lat.toFixed(7))
      form.value.longitude = Number(pos.latlng ? pos.latlng.lng.toFixed(7) : pos.lng.toFixed(7))
      clearError('latitude')
      clearError('longitude')
    })
  } else {
    mapInstance.setView([lat, lng], mapInstance.getZoom() || 14)
    if (markerInstance) {
      markerInstance.setLatLng([lat, lng])
      markerInstance.setIcon(createMarkerIcon(form.value.is_headquarters))
    }
  }

  setTimeout(() => {
    mapInstance?.invalidateSize()
  }, 200)
}

// Watchers
watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      errors.value = {}
      parseUrlMessage.value = null
      parseUrlInput.value = ''
      activeTab.value = 'info'

      if (props.isEditing && props.branchData) {
        form.value = {
          ...props.branchData,
          facilities: Array.isArray(props.branchData.facilities)
            ? [...props.branchData.facilities]
            : ['Gudang Ready Stock', 'Armada Pengiriman']
        }
      } else {
        form.value = {
          name: '',
          code: '',
          type: 'Cabang KMB',
          region: 'Jawa',
          province: '',
          city: '',
          district: '',
          postal_code: '',
          address: '',
          latitude: -7.2575,
          longitude: 112.7521,
          phone: '',
          whatsapp: '',
          email: '',
          google_maps_url: '',
          operating_hours: 'Senin - Jumat: 08.00 - 16.30 WIB, Sabtu: 08.00 - 13.00 WIB',
          pic_name: '',
          pic_phone: '',
          facilities: ['Gudang Ready Stock', 'Armada Pengiriman'],
          is_active: true,
          is_headquarters: false,
          sort_order: 0,
          notes: ''
        }
      }

      nextTick(() => {
        initOrUpdateMap()
      })
    } else {
      if (mapInstance) {
        mapInstance.remove()
        mapInstance = null
        markerInstance = null
      }
    }
  }
)

watch(
  () => activeTab.value,
  (tab) => {
    if (tab === 'location') {
      nextTick(() => {
        setTimeout(() => {
          initOrUpdateMap()
        }, 100)
      })
    }
  }
)

watch(
  [() => form.value.latitude, () => form.value.longitude],
  ([newLat, newLng]) => {
    const lat = Number(newLat)
    const lng = Number(newLng)
    if (!isNaN(lat) && !isNaN(lng) && markerInstance && mapInstance) {
      const cur = markerInstance.getLatLng()
      if (Math.abs(cur.lat - lat) > 0.00001 || Math.abs(cur.lng - lng) > 0.00001) {
        markerInstance.setLatLng([lat, lng])
        mapInstance.panTo([lat, lng])
      }
    }
  }
)

const toggleFacility = (facility: string) => {
  const current = form.value.facilities || []
  if (current.includes(facility)) {
    form.value.facilities = current.filter((f) => f !== facility)
  } else {
    form.value.facilities = [...current, facility]
  }
}

// Parse Google Maps URL / raw coordinates with backend redirect resolution
const parseGoogleMapsUrl = async () => {
  parseUrlMessage.value = null
  const input = parseUrlInput.value.trim()
  if (!input) {
    parseUrlMessage.value = {
      type: 'error',
      text: 'Silakan tempel URL Google Maps atau ketik titik koordinat terlebih dahulu.'
    }
    return
  }

  isExtractingUrl.value = true
  try {
    const data = await branchService.resolveGoogleMapsUrl(input)
    form.value.latitude = data.latitude
    form.value.longitude = data.longitude
    form.value.google_maps_url = data.final_url || (input.startsWith('http') ? input : `https://www.google.com/maps?q=${data.latitude},${data.longitude}`)

    // Auto-fill all fields extracted from Google Maps & Reverse Geocoding
    if (data.place_name) {
      form.value.name = data.place_name
      clearError('name')
    }

    if (data.address) {
      form.value.address = data.address
      clearError('address')
    }

    if (data.district) {
      form.value.district = data.district
    }

    if (data.city) {
      form.value.city = data.city
      clearError('city')
    }

    if (data.province) {
      form.value.province = data.province
    }

    if (data.region && REGION_OPTIONS.includes(data.region)) {
      form.value.region = data.region
      clearError('region')
    }

    if (data.postal_code) {
      form.value.postal_code = data.postal_code
    }

    clearError('latitude')
    clearError('longitude')

    const summaryParts = []
    if (data.place_name) summaryParts.push(data.place_name)
    if (data.city) summaryParts.push(data.city)
    if (data.province) summaryParts.push(data.province)
    const summaryText = summaryParts.length > 0 ? ` • ${summaryParts.join(', ')}` : ''

    parseUrlMessage.value = {
      type: 'success',
      text: `Berhasil mengekstrak koordinat akurat (${data.latitude}, ${data.longitude}) & data alamat terisi otomatis${summaryText}`
    }

    nextTick(() => {
      initOrUpdateMap()
    })
  } catch (error: any) {
    // Client-side regex fallback if offline (prioritize !3d!4d pin marker first)
    const matchData = input.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
    const matchQ = input.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/)
    const matchAt = input.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)

    let extractedLat: number | null = null
    let extractedLng: number | null = null

    if (matchData) {
      extractedLat = parseFloat(matchData[1])
      extractedLng = parseFloat(matchData[2])
    } else if (matchQ) {
      extractedLat = parseFloat(matchQ[1])
      extractedLng = parseFloat(matchQ[2])
    } else if (matchAt) {
      extractedLat = parseFloat(matchAt[1])
      extractedLng = parseFloat(matchAt[2])
    }

    if (extractedLat !== null && extractedLng !== null && !isNaN(extractedLat) && !isNaN(extractedLng)) {
      form.value.latitude = Number(extractedLat.toFixed(7))
      form.value.longitude = Number(extractedLng.toFixed(7))
      form.value.google_maps_url = input
      clearError('latitude')
      clearError('longitude')
      parseUrlMessage.value = {
        type: 'success',
        text: `Berhasil mengekstrak koordinat: (${form.value.latitude}, ${form.value.longitude})`
      }
      initOrUpdateMap()
    } else {
      const msg = error.response?.data?.message || 'Tidak dapat mengekstrak koordinat dari link tersebut. Pastikan link Google Maps valid atau klik langsung lokasi pada peta.'
      parseUrlMessage.value = {
        type: 'error',
        text: msg
      }
    }
  } finally {
    isExtractingUrl.value = false
  }
}

// Get GPS location from device
const useCurrentLocation = () => {
  if (!navigator.geolocation) {
    parseUrlMessage.value = { type: 'error', text: 'Browser tidak mendukung GPS Geolocation.' }
    return
  }
  isGettingGeolocation.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      form.value.latitude = Number(pos.coords.latitude.toFixed(7))
      form.value.longitude = Number(pos.coords.longitude.toFixed(7))
      clearError('latitude')
      clearError('longitude')
      initOrUpdateMap()
      parseUrlMessage.value = {
        type: 'success',
        text: `Berhasil mendapatkan lokasi GPS saat ini: (${form.value.latitude}, ${form.value.longitude})`
      }
      isGettingGeolocation.value = false
    },
    (err) => {
      parseUrlMessage.value = {
        type: 'error',
        text: 'Tidak dapat mengakses GPS: ' + err.message
      }
      isGettingGeolocation.value = false
    },
    { enableHighAccuracy: true, timeout: 10000 }
  )
}

// Generate Google Maps URL from current lat/long
const autoGenerateMapsUrl = () => {
  const lat = form.value.latitude
  const lng = form.value.longitude
  if (lat && lng) {
    form.value.google_maps_url = `https://www.google.com/maps?q=${lat},${lng}`
    parseUrlMessage.value = {
      type: 'success',
      text: `Link Google Maps dibuat dari koordinat (${lat}, ${lng})`
    }
  }
}

const validate = (): boolean => {
  errors.value = {}

  if (!form.value.name?.trim()) {
    errors.value.name = 'Nama cabang wajib diisi'
  }
  if (!form.value.city?.trim()) {
    errors.value.city = 'Kota / Kabupaten wajib diisi'
  }
  if (!form.value.region) {
    errors.value.region = 'Wilayah pulau wajib dipilih'
  }
  if (!form.value.type) {
    errors.value.type = 'Tipe fasilitas cabang wajib dipilih'
  }
  if (!form.value.address?.trim()) {
    errors.value.address = 'Alamat operasional lengkap wajib diisi'
  }

  const lat = Number(form.value.latitude)
  if (form.value.latitude === undefined || form.value.latitude === null || isNaN(lat) || lat < -90 || lat > 90) {
    errors.value.latitude = 'Latitude tidak valid (antara -90 dan 90)'
  }

  const lng = Number(form.value.longitude)
  if (form.value.longitude === undefined || form.value.longitude === null || isNaN(lng) || lng < -180 || lng > 180) {
    errors.value.longitude = 'Longitude tidak valid (antara -180 dan 180)'
  }

  return Object.keys(errors.value).length === 0
}

const handleSave = () => {
  if (!validate()) {
    // Switch to tab with error
    if (errors.value.name || errors.value.city || errors.value.region || errors.value.type) {
      activeTab.value = 'info'
    } else if (errors.value.address || errors.value.latitude || errors.value.longitude) {
      activeTab.value = 'location'
    }
    return
  }

  if (!form.value.google_maps_url && form.value.latitude && form.value.longitude) {
    autoGenerateMapsUrl()
  }

  emit('save', { ...form.value })
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none overflow-y-auto"
      @click.self="emit('close')"
    >
      <div
        class="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh] animate-in fade-in zoom-in-95 duration-200"
      >
        <!-- Modal Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70 shrink-0">
          <div class="flex items-center space-x-3">
            <div
              class="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold shadow-xs"
            >
              <MapPin class="w-5 h-5" />
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 leading-tight">
                {{ isEditing ? 'Edit Kantor Cabang' : 'Tambah Titik Cabang Baru' }}
              </h2>
              <p class="text-xs text-slate-500 mt-0.5">
                Konfigurasi profil titik jaringan distribusi, koordinat GPS, dan operasional Kencana.
              </p>
            </div>
          </div>
          <button
            @click="emit('close')"
            class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Navigation Tabs -->
        <div class="flex items-center border-b border-slate-200 px-6 bg-white gap-2 shrink-0 overflow-x-auto text-xs font-semibold">
          <button
            type="button"
            @click="activeTab = 'info'"
            class="py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer relative"
            :class="activeTab === 'info' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'"
          >
            <Building2 class="w-3.5 h-3.5" />
            <span>1. Informasi Utama</span>
            <span v-if="errors.name || errors.city || errors.region || errors.type" class="w-2 h-2 rounded-full bg-red-500 ring-2 ring-white ml-0.5"></span>
          </button>

          <button
            type="button"
            @click="activeTab = 'location'"
            class="py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer relative"
            :class="activeTab === 'location' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'"
          >
            <MapPin class="w-3.5 h-3.5" />
            <span>2. Lokasi &amp; Peta GPS</span>
            <span v-if="errors.address || errors.latitude || errors.longitude" class="w-2 h-2 rounded-full bg-red-500 ring-2 ring-white ml-0.5"></span>
          </button>

          <button
            type="button"
            @click="activeTab = 'contact'"
            class="py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            :class="activeTab === 'contact' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'"
          >
            <Phone class="w-3.5 h-3.5" />
            <span>3. Kontak &amp; Operasional</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'facilities'"
            class="py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            :class="activeTab === 'facilities' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'"
          >
            <ShieldCheck class="w-3.5 h-3.5" />
            <span>4. Fasilitas &amp; Catatan</span>
          </button>
        </div>

        <!-- Modal Body (Scrollable) -->
        <div class="p-6 overflow-y-auto flex-1 space-y-5 text-xs text-slate-700">

          <!-- TAB 1: INFORMASI UTAMA -->
          <div v-show="activeTab === 'info'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Nama Cabang -->
              <div class="md:col-span-2">
                <label class="block font-semibold text-slate-800 mb-1">
                  Nama Cabang / Fasilitas <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="form.name"
                  @input="clearError('name')"
                  type="text"
                  placeholder="Contoh: KMB Surabaya - Rungkut"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-medium text-slate-900 text-xs"
                  :class="{ 'border-red-400 bg-red-50/20': errors.name }"
                />
                <p v-if="errors.name" class="text-[11px] text-red-600 mt-1 font-medium">{{ errors.name }}</p>
              </div>

              <!-- Kode Cabang (ERP / Internal) -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Kode Cabang (ERP / Internal)
                </label>
                <input
                  v-model="form.code"
                  type="text"
                  placeholder="Contoh: KMB-066 (Otomatis jika kosong)"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-mono text-slate-800 text-xs"
                />
                <p class="text-[11px] text-slate-400 mt-1">Digunakan untuk sinkronisasi sistem ERP/WMS KMB.</p>
              </div>

              <!-- Tipe Fasilitas -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Tipe Fasilitas <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="form.type"
                  @change="clearError('type')"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-medium text-slate-800 text-xs bg-white"
                >
                  <option v-for="t in TYPE_OPTIONS" :key="t" :value="t">{{ t }}</option>
                </select>
                <p v-if="errors.type" class="text-[11px] text-red-600 mt-1">{{ errors.type }}</p>
              </div>

              <!-- Wilayah Pulau -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Wilayah Pulau (Region) <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="form.region"
                  @change="clearError('region')"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-medium text-slate-800 text-xs bg-white"
                  :class="{ 'border-red-400 bg-red-50/20': errors.region }"
                >
                  <option v-for="reg in REGION_OPTIONS" :key="reg" :value="reg">{{ reg }}</option>
                </select>
                <p v-if="errors.region" class="text-[11px] text-red-600 mt-1">{{ errors.region }}</p>
              </div>

              <!-- Provinsi -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Provinsi
                </label>
                <input
                  v-model="form.province"
                  type="text"
                  placeholder="Contoh: Jawa Timur, Jawa Barat, Bali"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden text-slate-800 text-xs"
                />
              </div>

              <!-- Kota / Kabupaten -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Kota / Kabupaten <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="form.city"
                  @input="clearError('city')"
                  type="text"
                  placeholder="Contoh: Surabaya, Bandung, Badung"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-medium text-slate-900 text-xs"
                  :class="{ 'border-red-400 bg-red-50/20': errors.city }"
                />
                <p v-if="errors.city" class="text-[11px] text-red-600 mt-1">{{ errors.city }}</p>
              </div>

              <!-- Urutan Tampilan (Sort Order) -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Urutan Prioritas Tampilan
                </label>
                <input
                  v-model.number="form.sort_order"
                  type="number"
                  placeholder="0"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-mono text-slate-800 text-xs"
                />
              </div>
            </div>

            <!-- Toggles: Status Aktif & Kantor Pusat -->
            <div class="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="flex items-center space-x-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                <input
                  v-model="form.is_active"
                  type="checkbox"
                  class="w-4 h-4 rounded text-red-600 focus:ring-red-500 border-slate-300"
                />
                <div>
                  <div class="font-bold text-slate-900 text-xs">Status Cabang Aktif</div>
                  <div class="text-[11px] text-slate-500">Tampilkan di website publik dan pencarian maps cabang.</div>
                </div>
              </label>

              <label class="flex items-center space-x-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                <input
                  v-model="form.is_headquarters"
                  type="checkbox"
                  class="w-4 h-4 rounded text-red-600 focus:ring-red-500 border-slate-300"
                />
                <div>
                  <div class="font-bold text-slate-900 text-xs">Kantor Pusat (Head Office)</div>
                  <div class="text-[11px] text-slate-500">Tandai pin khusus warna merah gelap sebagai kantor pusat KMB.</div>
                </div>
              </label>
            </div>
          </div>

          <!-- TAB 2: LOKASI & PETA GPS -->
          <div v-show="activeTab === 'location'" class="space-y-4">
            <!-- Google Maps URL Import / Parser Utility -->
            <div class="p-3.5 bg-red-50/40 border border-red-200/80 rounded-xl space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <LinkIcon class="w-3.5 h-3.5 text-red-600" />
                  Alat Impor Koordinat &amp; Alamat Otomatis dari Google Maps
                </span>
                <span class="text-[10px] text-red-700 font-semibold bg-red-100/70 px-2 py-0.5 rounded-md">Mendukung maps.app.goo.gl &amp; koordinat mentah</span>
              </div>
              <p class="text-[11px] text-slate-600 leading-relaxed">
                Salin link lokasi dari browser atau aplikasi Google Maps (contoh: <code class="bg-white px-1.5 py-0.5 rounded text-[10px] text-slate-800 border border-slate-200">https://maps.app.goo.gl/...</code>), lalu klik <strong>Ekstrak Koordinat</strong>. Sistem akan mengisi <strong>Koordinat Akurat, Alamat, Kecamatan, Kota, Provinsi &amp; Wilayah</strong> secara otomatis.
              </p>
              <div class="flex gap-2">
                <input
                  v-model="parseUrlInput"
                  @keyup.enter="parseGoogleMapsUrl"
                  type="text"
                  placeholder="Tempel tautan Google Maps di sini (contoh: https://maps.app.goo.gl/exGKdNTQpg5xyVqJ7)"
                  class="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white focus:border-red-500 outline-hidden text-xs text-slate-800 font-mono"
                  :disabled="isExtractingUrl"
                />
                <button
                  type="button"
                  @click="parseGoogleMapsUrl"
                  :disabled="isExtractingUrl"
                  class="px-3.5 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-bold transition-colors shrink-0 text-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Loader2 v-if="isExtractingUrl" class="w-3.5 h-3.5 animate-spin" />
                  <Sparkles v-else class="w-3.5 h-3.5 text-amber-400" />
                  <span>{{ isExtractingUrl ? 'Mengekstrak...' : 'Ekstrak Koordinat' }}</span>
                </button>
              </div>
              <div
                v-if="parseUrlMessage"
                class="p-2.5 rounded-lg text-[11px] font-medium"
                :class="parseUrlMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'"
              >
                <div class="flex items-center gap-2">
                  <CheckCircle2 v-if="parseUrlMessage.type === 'success'" class="w-4 h-4 text-emerald-600 shrink-0" />
                  <AlertCircle v-else class="w-4 h-4 text-amber-600 shrink-0" />
                  <span class="font-bold">{{ parseUrlMessage.text }}</span>
                </div>
                <div v-if="parseUrlMessage.type === 'success'" class="mt-1 pl-6 text-[10px] text-emerald-700">
                  ✨ Data Nama Cabang, Alamat Lengkap, Wilayah Pulau, Kota &amp; Kecamatan terisi otomatis ke form.
                </div>
              </div>
            </div>

            <!-- Alamat Lengkap -->
            <div>
              <label class="block font-semibold text-slate-800 mb-1">
                Alamat Operasional Lengkap <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="form.address"
                @input="clearError('address')"
                rows="2"
                placeholder="Jl. Raya Kencana No. 88, Kawasan Industri..."
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-medium text-slate-800 text-xs"
                :class="{ 'border-red-400 bg-red-50/20': errors.address }"
              ></textarea>
              <p v-if="errors.address" class="text-[11px] text-red-600 mt-1">{{ errors.address }}</p>
            </div>

            <!-- Kode Pos & Kecamatan -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-800 mb-1">Kecamatan</label>
                <input
                  v-model="form.district"
                  type="text"
                  placeholder="Contoh: Mengwi, Panyileukan"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs text-slate-800"
                />
              </div>
              <div>
                <label class="block font-semibold text-slate-800 mb-1">Kode Pos</label>
                <input
                  v-model="form.postal_code"
                  type="text"
                  placeholder="Contoh: 60293"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs text-slate-800 font-mono"
                />
              </div>
            </div>

            <!-- Manual Lat & Long Coordinates -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Latitude (Lintang) <span class="text-red-500">*</span>
                </label>
                <input
                  :value="form.latitude ?? ''"
                  @input="handleLatInput"
                  type="text"
                  inputmode="decimal"
                  placeholder="-7.2575"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs font-mono text-slate-900 font-semibold"
                  :class="{ 'border-red-400 bg-red-50/20': errors.latitude }"
                />
                <p v-if="errors.latitude" class="text-[11px] text-red-600 mt-1">{{ errors.latitude }}</p>
              </div>

              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Longitude (Bujur) <span class="text-red-500">*</span>
                </label>
                <input
                  :value="form.longitude ?? ''"
                  @input="handleLngInput"
                  type="text"
                  inputmode="decimal"
                  placeholder="112.7521"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs font-mono text-slate-900 font-semibold"
                  :class="{ 'border-red-400 bg-red-50/20': errors.longitude }"
                />
                <p v-if="errors.longitude" class="text-[11px] text-red-600 mt-1">{{ errors.longitude }}</p>
              </div>
            </div>

            <!-- Interactive Leaflet Map Picker -->
            <div class="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div class="bg-slate-100/80 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs">
                <span class="font-bold text-slate-800 flex items-center gap-1.5">
                  <Navigation class="w-3.5 h-3.5 text-red-600" />
                  Pin Lokasi Interaktif (Klik peta atau seret marker untuk menyesuaikan posisi)
                </span>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="useCurrentLocation"
                    :disabled="isGettingGeolocation"
                    class="text-[11px] text-slate-600 hover:text-red-600 flex items-center gap-1 font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 hover:border-red-300 transition-colors cursor-pointer"
                    title="Gunakan lokasi GPS perangkat saat ini"
                  >
                    <Compass class="w-3 h-3 text-red-600" />
                    <span>{{ isGettingGeolocation ? 'Mencari...' : 'Lokasi Saya' }}</span>
                  </button>
                  <span class="text-[11px] font-mono text-slate-500">
                    {{ form.latitude }}, {{ form.longitude }}
                  </span>
                </div>
              </div>
              <div ref="mapElement" class="w-full h-64 bg-slate-100 z-10"></div>
            </div>

            <!-- Google Maps URL Link Display -->
            <div>
              <label class="block font-semibold text-slate-800 mb-1">
                Link URL Google Maps (Untuk Pengunjung)
              </label>
              <div class="flex gap-2">
                <input
                  v-model="form.google_maps_url"
                  type="text"
                  placeholder="https://maps.app.goo.gl/... atau https://www.google.com/maps?q=..."
                  class="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs font-mono text-slate-700"
                />
                <button
                  type="button"
                  @click="autoGenerateMapsUrl"
                  class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition-colors shrink-0 cursor-pointer"
                  title="Generate URL otomatis dari koordinat"
                >
                  Generate dari GPS
                </button>
              </div>
            </div>
          </div>

          <!-- TAB 3: KONTAK & OPERASIONAL -->
          <div v-show="activeTab === 'contact'" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Telepon Kantor -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Telepon Kantor (Fixed Line / Hunting)
                </label>
                <input
                  v-model="form.phone"
                  type="text"
                  placeholder="Contoh: 031-1234567 / 0811-3079-5577"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs font-medium text-slate-800"
                />
              </div>

              <!-- WhatsApp Cabang -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Nomor WhatsApp Layanan / Sales Cabang
                </label>
                <input
                  v-model="form.whatsapp"
                  type="text"
                  placeholder="Contoh: 081130795577"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs font-medium text-slate-800"
                />
                <p class="text-[11px] text-slate-400 mt-1">Digunakan untuk tombol chat WhatsApp langsung pelanggan.</p>
              </div>

              <!-- Email Cabang -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Email Resmi Cabang
                </label>
                <input
                  v-model="form.email"
                  type="email"
                  placeholder="Contoh: customercare@kencana.org"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs text-slate-800"
                />
              </div>

              <!-- Jam Operasional -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Jam Operasional Cabang
                </label>
                <input
                  v-model="form.operating_hours"
                  type="text"
                  placeholder="Senin - Jumat: 08.00 - 16.30 WIB, Sabtu: 08.00 - 13.00 WIB"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs text-slate-800"
                />
              </div>

              <!-- Nama PIC / Kepala Cabang -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Nama Kepala Cabang / PIC (Internal)
                </label>
                <input
                  v-model="form.pic_name"
                  type="text"
                  placeholder="Contoh: Bpk. Bambang Sutrisno"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs text-slate-800"
                />
              </div>

              <!-- Kontak PIC -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  No. HP / WhatsApp Kepala Cabang (Internal)
                </label>
                <input
                  v-model="form.pic_phone"
                  type="text"
                  placeholder="Contoh: 0812-3456-7890"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs text-slate-800"
                />
              </div>
            </div>
          </div>

          <!-- TAB 4: FASILITAS & CATATAN -->
          <div v-show="activeTab === 'facilities'" class="space-y-4">
            <div>
              <label class="block font-semibold text-slate-800 mb-2">
                Fasilitas &amp; Kapabilitas Layanan Cabang
              </label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  v-for="fac in AVAILABLE_FACILITIES"
                  :key="fac"
                  @click="toggleFacility(fac)"
                  class="flex items-center space-x-2.5 p-3 rounded-xl border cursor-pointer transition-all select-none"
                  :class="(form.facilities || []).includes(fac) ? 'border-red-500 bg-red-50/40 text-red-900 font-semibold' : 'border-slate-200 hover:bg-slate-50 text-slate-700'"
                >
                  <div
                    class="w-4 h-4 rounded flex items-center justify-center border text-xs"
                    :class="(form.facilities || []).includes(fac) ? 'bg-red-600 border-red-600 text-white' : 'border-slate-300 bg-white'"
                  >
                    <CheckCircle2 v-if="(form.facilities || []).includes(fac)" class="w-3.5 h-3.5" />
                  </div>
                  <span class="text-xs">{{ fac }}</span>
                </div>
              </div>
            </div>

            <!-- Catatan Internal -->
            <div class="pt-2">
              <label class="block font-semibold text-slate-800 mb-1">
                Catatan Khusus Manajemen (Internal Only)
              </label>
              <textarea
                v-model="form.notes"
                rows="3"
                placeholder="Catatan kapasitas gudang, jenis armada truk yang tersedia, kontak darurat, dll."
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 outline-hidden text-xs text-slate-800"
              ></textarea>
            </div>
          </div>

        </div>

        <!-- Modal Footer -->
        <div class="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
          <div class="text-[11px] text-slate-500">
            <span class="text-red-500 font-bold">*</span> Kolom bertanda bintang wajib diisi
          </div>
          <div class="flex items-center space-x-2">
            <button
              type="button"
              @click="emit('close')"
              class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              @click="handleSave"
              :disabled="isLoading"
              class="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-600/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span v-if="isLoading" class="animate-spin mr-1">⏳</span>
              <span>{{ isEditing ? 'Simpan Perubahan' : 'Tambah Cabang' }}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  </Teleport>
</template>

<style scoped>
:deep(.leaflet-popup-content-wrapper) {
  border-radius: 12px;
}
</style>
