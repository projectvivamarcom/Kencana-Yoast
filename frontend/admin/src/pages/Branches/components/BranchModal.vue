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
  RotateCcw
} from 'lucide-vue-next'
import type { BranchItem } from '../../../services/branchService'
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
  'Depo Distribusi',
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
      zoomControl: true,
      scrollWheelZoom: true
    })

    // CartoDB Voyager tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(mapInstance)

    markerInstance = L.marker([lat, lng], {
      draggable: true,
      icon: createMarkerIcon(form.value.is_headquarters)
    }).addTo(mapInstance)

    // Click map to reposition marker
    mapInstance.on('click', (e: L.LeafletMouseEvent) => {
      form.value.latitude = Number(e.latlng.lat.toFixed(7))
      form.value.longitude = Number(e.latlng.lng.toFixed(7))
      if (markerInstance) {
        markerInstance.setLatLng(e.latlng)
      }
    })

    // Drag marker
    markerInstance.on('dragend', (e: any) => {
      const pos = e.target.getLatLng()
      form.value.latitude = Number(pos.lat.toFixed(7))
      form.value.longitude = Number(pos.lng.toFixed(7))
    })
  } else {
    mapInstance.setView([lat, lng], mapInstance.getZoom() || 14)
    if (markerInstance) {
      markerInstance.setLatLng([lat, lng])
      markerInstance.setIcon(createMarkerIcon(form.value.is_headquarters))
    }
  }

  nextTick(() => {
    setTimeout(() => {
      mapInstance?.invalidateSize()
    }, 150)
  })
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
          mapInstance?.invalidateSize()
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

// Parse Google Maps URL for coordinates
const parseGoogleMapsUrl = () => {
  parseUrlMessage.value = null
  const url = parseUrlInput.value.trim()
  if (!url) {
    parseUrlMessage.value = { type: 'error', text: 'Masukkan link Google Maps terlebih dahulu.' }
    return
  }

  // Regex patterns for Google Maps
  // 1. @-7.12345,112.12345
  const matchAt = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
  // 2. q=-7.12345,112.12345 or ll=-7.12345,112.12345
  const matchQ = url.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/)
  // 3. !3d-7.12345!4d112.12345
  const matchData = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)

  let extractedLat: number | null = null
  let extractedLng: number | null = null

  if (matchAt) {
    extractedLat = parseFloat(matchAt[1])
    extractedLng = parseFloat(matchAt[2])
  } else if (matchQ) {
    extractedLat = parseFloat(matchQ[1])
    extractedLng = parseFloat(matchQ[2])
  } else if (matchData) {
    extractedLat = parseFloat(matchData[1])
    extractedLng = parseFloat(matchData[2])
  }

  if (extractedLat !== null && extractedLng !== null && !isNaN(extractedLat) && !isNaN(extractedLng)) {
    form.value.latitude = Number(extractedLat.toFixed(7))
    form.value.longitude = Number(extractedLng.toFixed(7))
    form.value.google_maps_url = url
    parseUrlMessage.value = {
      type: 'success',
      text: `Berhasil mengekstrak koordinat: (${form.value.latitude}, ${form.value.longitude})`
    }
    initOrUpdateMap()
  } else {
    // If it's a short link like maps.app.goo.gl, save as URL and inform user
    form.value.google_maps_url = url
    parseUrlMessage.value = {
      type: 'error',
      text: 'Link tersimpan. Untuk akurasi pin peta, silakan klik langsung titik lokasi pada peta di bawah.'
    }
  }
}

// Generate Google Maps URL from current lat/long
const autoGenerateMapsUrl = () => {
  const lat = form.value.latitude
  const lng = form.value.longitude
  if (lat && lng) {
    form.value.google_maps_url = `https://www.google.com/maps?q=${lat},${lng}`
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
  if (!form.value.address?.trim()) {
    errors.value.address = 'Alamat operasional lengkap wajib diisi'
  }
  if (form.value.latitude === undefined || form.value.latitude === null || isNaN(Number(form.value.latitude))) {
    errors.value.latitude = 'Latitude tidak valid'
  }
  if (form.value.longitude === undefined || form.value.longitude === null || isNaN(Number(form.value.longitude))) {
    errors.value.longitude = 'Longitude tidak valid'
  }

  return Object.keys(errors.value).length === 0
}

const handleSave = () => {
  if (!validate()) {
    // Switch to tab with error
    if (errors.value.name || errors.value.city || errors.value.region) {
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
                {{ isEditing ? 'Edit Kantor Cabang / Depo' : 'Tambah Titik Cabang Baru' }}
              </h2>
              <p class="text-xs text-slate-500 mt-0.5">
                Konfigurasi profil titik jaringan distribusi, koordinat GPS, dan operasional Kencana.
              </p>
            </div>
          </div>
          <button
            @click="emit('close')"
            class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Navigation Tabs -->
        <div class="flex items-center border-b border-slate-200 px-6 bg-white gap-2 shrink-0 overflow-x-auto text-xs font-semibold">
          <button
            type="button"
            @click="activeTab = 'info'"
            class="py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap"
            :class="activeTab === 'info' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'"
          >
            <Building2 class="w-3.5 h-3.5" />
            <span>1. Informasi Utama</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'location'"
            class="py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap"
            :class="activeTab === 'location' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'"
          >
            <MapPin class="w-3.5 h-3.5" />
            <span>2. Lokasi &amp; Peta GPS</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'contact'"
            class="py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap"
            :class="activeTab === 'contact' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'"
          >
            <Phone class="w-3.5 h-3.5" />
            <span>3. Kontak &amp; Operasional</span>
          </button>

          <button
            type="button"
            @click="activeTab = 'facilities'"
            class="py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap"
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
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-hidden font-medium text-slate-800 text-xs bg-white"
                >
                  <option v-for="t in TYPE_OPTIONS" :key="t" :value="t">{{ t }}</option>
                </select>
              </div>

              <!-- Wilayah Pulau -->
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Wilayah Pulau (Region) <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="form.region"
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
            <!-- Alamat Lengkap -->
            <div>
              <label class="block font-semibold text-slate-800 mb-1">
                Alamat Operasional Lengkap <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="form.address"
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

            <!-- Google Maps URL Import / Parser Utility -->
            <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <LinkIcon class="w-3.5 h-3.5 text-red-600" />
                  Alat Impor Koordinat dari Google Maps URL
                </span>
                <span class="text-[10px] text-slate-500">Opsional tapi praktis</span>
              </div>
              <p class="text-[11px] text-slate-600 leading-relaxed">
                Salin link lokasi dari browser atau aplikasi Google Maps, lalu klik Ekstrak untuk mengisi koordinat secara otomatis.
              </p>
              <div class="flex gap-2">
                <input
                  v-model="parseUrlInput"
                  type="text"
                  placeholder="Tempel URL Google Maps di sini (contoh: https://maps.app.goo.gl/...)"
                  class="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white focus:border-red-500 outline-hidden text-xs text-slate-800 font-mono"
                />
                <button
                  type="button"
                  @click="parseGoogleMapsUrl"
                  class="px-3 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-bold transition-colors shrink-0 text-xs cursor-pointer"
                >
                  Ekstrak Koordinat
                </button>
              </div>
              <div
                v-if="parseUrlMessage"
                class="p-2 rounded-lg text-[11px] font-medium"
                :class="parseUrlMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'"
              >
                {{ parseUrlMessage.text }}
              </div>
            </div>

            <!-- Manual Lat & Long Coordinates -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-800 mb-1">
                  Latitude (Lintang) <span class="text-red-500">*</span>
                </label>
                <input
                  v-model.number="form.latitude"
                  type="number"
                  step="any"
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
                  v-model.number="form.longitude"
                  type="number"
                  step="any"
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
                <span class="text-[11px] font-mono text-slate-500">
                  {{ form.latitude }}, {{ form.longitude }}
                </span>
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
                  class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition-colors shrink-0"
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
