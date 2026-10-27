<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { X, ShieldCheck, Tag, FileText, CheckSquare, Square, Loader2, AlertCircle } from 'lucide-vue-next'
import userService, { type RoleItem, type RolePermission } from '../../../services/user.service'

const props = defineProps<{
  isOpen: boolean
  roleToEdit: RoleItem | null
  availablePermissions: RolePermission[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const isEdit = computed(() => !!props.roleToEdit)
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)

// Form fields
const name = ref('')
const label = ref('')
const description = ref('')
const selectedPermissionIds = ref<number[]>([])

// Is core protected role
const isCoreRole = computed(() => {
  if (!props.roleToEdit) return false
  return ['super_admin', 'admin', 'member'].includes(props.roleToEdit.name)
})

// Human readable group labels & icons
const groupMetadata: Record<string, { label: string; icon: string }> = {
  dashboard: { label: 'Dashboard Utama', icon: '📊' },
  estimations: { label: 'Estimasi & Leads (Kalkulator)', icon: '📐' },
  products: { label: 'Katalog Produk SNI', icon: '📦' },
  articles: { label: 'Artikel Edukasi', icon: '✍️' },
  careers: { label: 'Karir & Rekrutmen', icon: '💼' },
  branches: { label: 'Jaringan Cabang', icon: '📍' },
  subscribers: { label: 'Pelanggan Newsletter', icon: '📬' },
  media: { label: 'Pustaka Media', icon: '🖼️' },
  seo: { label: 'Kencana SEO Analyzer', icon: '🔍' },
  users: { label: 'Pengguna & Role', icon: '👥' },
  settings: { label: 'Pengaturan Sistem', icon: '⚙️' },
  homepage: { label: 'Homepage Website', icon: '🏠' },
  about: { label: 'Profil Perusahaan', icon: '🏢' },
  catalog: { label: 'E-Katalog Brosur', icon: '📑' },
  faq: { label: 'Tanya Jawab (FAQ)', icon: '❓' },
}

// Group permissions
const groupedPermissions = computed(() => {
  const groups: Record<string, RolePermission[]> = {}
  props.availablePermissions.forEach((p) => {
    const g = p.group || 'general'
    if (!groups[g]) groups[g] = []
    groups[g].push(p)
  })
  return groups
})

watch(() => props.isOpen, (val) => {
  if (val) {
    errorMessage.value = null

    if (props.roleToEdit) {
      name.value = props.roleToEdit.name
      label.value = props.roleToEdit.label
      description.value = props.roleToEdit.description || ''
      selectedPermissionIds.value = props.roleToEdit.permissions?.map(p => p.id) || []
    } else {
      name.value = ''
      label.value = ''
      description.value = ''
      // Default recommended permissions for custom role: dashboard.view
      const defaultDash = props.availablePermissions.find(p => p.name === 'dashboard.view')
      selectedPermissionIds.value = defaultDash ? [defaultDash.id] : []
    }
  }
})

// Slugify role name on label change (only when creating)
function onLabelInput() {
  if (!isEdit.value && !name.value) {
    name.value = label.value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
  }
}

function isGroupAllSelected(groupPerms: RolePermission[]): boolean {
  if (!groupPerms.length) return false
  return groupPerms.every(p => selectedPermissionIds.value.includes(p.id))
}

function toggleGroup(groupPerms: RolePermission[]) {
  const allSelected = isGroupAllSelected(groupPerms)
  const groupIds = groupPerms.map(p => p.id)

  if (allSelected) {
    // Uncheck all in this group
    selectedPermissionIds.value = selectedPermissionIds.value.filter(id => !groupIds.includes(id))
  } else {
    // Check all in this group
    const toAdd = groupIds.filter(id => !selectedPermissionIds.value.includes(id))
    selectedPermissionIds.value = [...selectedPermissionIds.value, ...toAdd]
  }
}

function selectAllPermissions() {
  selectedPermissionIds.value = props.availablePermissions.map(p => p.id)
}

function deselectAllPermissions() {
  selectedPermissionIds.value = []
}

async function handleSubmit() {
  errorMessage.value = null

  if (!label.value.trim()) {
    errorMessage.value = 'Nama label peran wajib diisi.'
    return
  }

  const cleanName = name.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '')
  if (!cleanName) {
    errorMessage.value = 'Kode peran (identifier) wajib diisi (hanya huruf kecil, angka, dan underscore).'
    return
  }

  isSubmitting.value = true

  try {
    if (isEdit.value && props.roleToEdit) {
      await userService.updateRole(props.roleToEdit.id, {
        name: isCoreRole.value ? undefined : cleanName,
        label: label.value.trim(),
        description: description.value.trim() || undefined,
        permission_ids: selectedPermissionIds.value
      })
    } else {
      await userService.createRole({
        name: cleanName,
        label: label.value.trim(),
        description: description.value.trim() || undefined,
        permission_ids: selectedPermissionIds.value
      })
    }

    emit('saved')
    emit('close')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Terjadi kendala saat menyimpan peran hak akses.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div 
    v-if="isOpen" 
    class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
    @click.self="emit('close')"
  >
    <div 
      class="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-scale-in"
      role="dialog"
      aria-modal="true"
    >
      <!-- Modal Header -->
      <div class="px-6 py-4.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="text-base sm:text-lg font-bold text-slate-800">
            {{ isEdit ? 'Edit Peran & Hak Akses' : 'Tambah Peran (Role) Baru' }}
          </h3>
          <p class="text-xs text-slate-500 mt-0.5">
            Tentukan halaman dan fitur apa saja yang dapat diakses oleh pengguna dengan peran ini.
          </p>
        </div>
        <button 
          @click="emit('close')"
          class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Modal Body -->
      <form @submit.prevent="handleSubmit" class="p-6 space-y-5 max-h-[calc(85vh-130px)] overflow-y-auto">
        
        <!-- Error Alert -->
        <div 
          v-if="errorMessage" 
          class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-shake"
        >
          <AlertCircle class="w-4 h-4 text-[#E30613] shrink-0 mt-0.5" />
          <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
        </div>

        <!-- Role Label & Code Name -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Label Peran -->
          <div class="space-y-1.5">
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider" for="role-label">
              Nama Label Peran <span class="text-red-500">*</span>
            </label>
            <div class="relative rounded-xl shadow-xs">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <ShieldCheck class="w-4 h-4" />
              </div>
              <input 
                v-model="label"
                id="role-label"
                type="text" 
                required
                @input="onLabelInput"
                placeholder="Contoh: Telemarketing"
                class="block w-full h-11 pl-10 pr-3 bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all"
              />
            </div>
          </div>

          <!-- Kode Identifier (Name) -->
          <div class="space-y-1.5">
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider" for="role-name">
              Kode Peran (System ID) <span class="text-red-500">*</span>
            </label>
            <div class="relative rounded-xl shadow-xs">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Tag class="w-4 h-4" />
              </div>
              <input 
                v-model="name"
                id="role-name"
                type="text" 
                :disabled="isCoreRole"
                required
                placeholder="telemarketing"
                class="block w-full h-11 pl-10 pr-3 bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
              />
            </div>
            <p class="text-[10.5px] text-slate-400">
              Gunakan huruf kecil dan garis bawah (underscore).
            </p>
          </div>
        </div>

        <!-- Deskripsi Peran -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider" for="role-desc">
            Deskripsi Tugas &amp; Tanggung Jawab
          </label>
          <div class="relative rounded-xl shadow-xs">
            <div class="absolute inset-y-0 left-0 pl-3.5 pt-3 pointer-events-none text-slate-400">
              <FileText class="w-4 h-4" />
            </div>
            <textarea 
              v-model="description"
              id="role-desc"
              rows="2"
              placeholder="Contoh: Mengelola leads masuk dari kalkulator atap dan menindaklanjuti calon pembeli."
              class="block w-full pl-10 pr-3 py-2.5 bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 focus:border-[#E30613] transition-all resize-none"
            ></textarea>
          </div>
        </div>

        <!-- Permissions Configuration Matrix -->
        <div class="space-y-3 pt-3 border-t border-slate-100">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Pilih Hak Akses Halaman &amp; Fitur
              </span>
              <p class="text-[11px] text-slate-500">
                Centang halaman atau tindakan yang diizinkan untuk peran ini ({{ selectedPermissionIds.length }} izin dipilih).
              </p>
            </div>
            <div class="flex items-center gap-2">
              <button 
                type="button" 
                @click="selectAllPermissions"
                class="text-[11px] font-semibold text-[#E30613] hover:underline cursor-pointer"
              >
                Pilih Semua
              </button>
              <span class="text-slate-300">|</span>
              <button 
                type="button" 
                @click="deselectAllPermissions"
                class="text-[11px] font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Batal Semua
              </button>
            </div>
          </div>

          <!-- Grouped Modules Cards -->
          <div class="space-y-3">
            <div 
              v-for="(perms, groupKey) in groupedPermissions" 
              :key="groupKey"
              class="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3.5 transition-all"
            >
              <!-- Group Header -->
              <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/60">
                <div class="flex items-center gap-2">
                  <span class="text-base leading-none">{{ groupMetadata[groupKey]?.icon || '📁' }}</span>
                  <span class="text-xs font-bold text-slate-800">
                    {{ groupMetadata[groupKey]?.label || groupKey.toUpperCase() }}
                  </span>
                  <span class="text-[10px] text-slate-400 font-medium">
                    ({{ perms.length }} izin)
                  </span>
                </div>

                <button 
                  type="button"
                  @click="toggleGroup(perms)"
                  class="text-[11px] font-medium text-slate-600 hover:text-[#E30613] flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <CheckSquare v-if="isGroupAllSelected(perms)" class="w-3.5 h-3.5 text-[#E30613]" />
                  <Square v-else class="w-3.5 h-3.5 text-slate-400" />
                  <span>{{ isGroupAllSelected(perms) ? 'Batal Grup' : 'Pilih Grup' }}</span>
                </button>
              </div>

              <!-- Permission checkboxes grid -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label 
                  v-for="p in perms" 
                  :key="p.id"
                  class="flex items-start gap-2.5 p-2 rounded-lg bg-white border cursor-pointer select-none transition-colors"
                  :class="selectedPermissionIds.includes(p.id) 
                    ? 'border-[#E30613]/40 bg-red-50/20' 
                    : 'border-slate-200/70 hover:border-slate-300'"
                >
                  <input 
                    type="checkbox" 
                    :value="p.id" 
                    v-model="selectedPermissionIds"
                    class="mt-0.5 rounded text-[#E30613] focus:ring-[#E30613] border-slate-300"
                  />
                  <div class="min-w-0 flex-1">
                    <span class="text-xs font-semibold text-slate-800 block">
                      {{ p.description || p.name }}
                    </span>
                    <span class="text-[10px] text-slate-400 font-mono block">
                      {{ p.name }}
                    </span>
                  </div>
                </label>
              </div>

            </div>
          </div>

        </div>

        <!-- Modal Footer Actions -->
        <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button 
            type="button"
            @click="emit('close')"
            class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>

          <button 
            type="submit"
            :disabled="isSubmitting"
            class="px-5 py-2.5 rounded-xl bg-[#E30613] hover:bg-[#C90510] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="isSubmitting" class="w-4 h-4 animate-spin" />
            <span>{{ isEdit ? 'Simpan Perubahan Peran' : 'Buat Peran Baru' }}</span>
          </button>
        </div>

      </form>
    </div>
  </div>
</template>

<style scoped>
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}
.animate-scale-in {
  animation: scaleIn 0.15s ease-out;
}
</style>

