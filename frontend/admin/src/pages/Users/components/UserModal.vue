<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { X, User, Mail, AtSign, Phone, Shield, Lock, Loader2, AlertCircle } from 'lucide-vue-next'
import userService, { type UserItem, type RoleItem } from '../../../services/user.service'

const props = defineProps<{
  isOpen: boolean
  userToEdit: UserItem | null
  roles: RoleItem[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const isEdit = computed(() => !!props.userToEdit)
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)

// Form fields
const name = ref('')
const email = ref('')
const username = ref('')
const phone = ref('')
const division = ref('')
const role = ref('admin')
const password = ref('')
const passwordConfirmation = ref('')

// Filter out 'member' role for Staff creation modal unless explicitly needed
const staffRoles = computed(() => {
  return props.roles.filter(r => r.name !== 'member')
})

watch(() => props.isOpen, (val) => {
  if (val) {
    errorMessage.value = null

    if (props.userToEdit) {
      name.value = props.userToEdit.name || ''
      email.value = props.userToEdit.email || ''
      username.value = props.userToEdit.username || ''
      phone.value = props.userToEdit.phone || ''
      division.value = props.userToEdit.division || ''
      const primaryRole = props.userToEdit.roles?.[0]?.name || 'admin'
      role.value = primaryRole
      password.value = ''
      passwordConfirmation.value = ''
    } else {
      name.value = ''
      email.value = ''
      username.value = ''
      phone.value = ''
      division.value = ''
      role.value = 'admin'
      password.value = ''
      passwordConfirmation.value = ''
    }
  }
})

function getRoleBadgeColor(roleName: string) {
  switch (roleName) {
    case 'super_admin':
    case 'nmcc_super_admin':
      return 'bg-purple-50 text-purple-700 border-purple-200'
    case 'nmcc_management':
      return 'bg-amber-50 text-amber-800 border-amber-200'
    case 'nmcc_manager':
    case 'nmcc_supervisor':
    case 'nmcc_pic':
    case 'nmcc_marketing':
      return 'bg-red-50 text-red-700 border-red-200'
    case 'admin':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'content_writer':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'content_requester':
      return 'bg-rose-50 text-rose-700 border-rose-200'
    case 'hr':
      return 'bg-amber-50 text-amber-700 border-amber-200'
    case 'telemarketing':
      return 'bg-cyan-50 text-cyan-700 border-cyan-200'
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200'
  }
}

async function handleSubmit() {
  errorMessage.value = null

  if (!name.value.trim()) {
    errorMessage.value = 'Nama lengkap wajib diisi.'
    return
  }

  if (!email.value.trim()) {
    errorMessage.value = 'Alamat email wajib diisi.'
    return
  }

  if (!isEdit.value) {
    if (!password.value) {
      errorMessage.value = 'Kata sandi wajib diisi untuk pengguna baru.'
      return
    }
    if (password.value.length < 6) {
      errorMessage.value = 'Kata sandi minimal 6 karakter.'
      return
    }
    if (password.value !== passwordConfirmation.value) {
      errorMessage.value = 'Konfirmasi kata sandi tidak cocok.'
      return
    }
  } else {
    if (password.value && password.value.length < 6) {
      errorMessage.value = 'Kata sandi baru minimal 6 karakter.'
      return
    }
    if (password.value && password.value !== passwordConfirmation.value) {
      errorMessage.value = 'Konfirmasi kata sandi baru tidak cocok.'
      return
    }
  }

  isSubmitting.value = true

  try {
    if (isEdit.value && props.userToEdit) {
      await userService.updateUser(props.userToEdit.id, {
        name: name.value.trim(),
        email: email.value.trim(),
        username: username.value.trim() || undefined,
        phone: phone.value.trim() || undefined,
        division: division.value.trim() || undefined,
        role: role.value,
        password: password.value || undefined,
        password_confirmation: passwordConfirmation.value || undefined
      })
    } else {
      await userService.createUser({
        name: name.value.trim(),
        email: email.value.trim(),
        username: username.value.trim() || undefined,
        phone: phone.value.trim() || undefined,
        division: division.value.trim() || undefined,
        role: role.value,
        password: password.value,
        password_confirmation: passwordConfirmation.value
      })
    }

    emit('saved')
    emit('close')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Terjadi kendala saat menyimpan data pengguna.'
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
      class="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in"
      role="dialog"
      aria-modal="true"
    >
      <!-- Modal Header -->
      <div class="px-6 py-4 bg-slate-50/80 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h3 class="text-base sm:text-lg font-semibold text-slate-800 dark:text-white">
            {{ isEdit ? 'Edit Pengguna CMS' : 'Tambah Pengguna Baru' }}
          </h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {{ isEdit ? 'Perbarui informasi profil dan hak akses pengguna ini' : 'Buat akun staf/admin baru dengan peran dan hak akses tertentu' }}
          </p>
        </div>
        <button 
          @click="emit('close')"
          class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Modal Body -->
      <form @submit.prevent="handleSubmit" class="p-6 space-y-4 max-h-[calc(85vh-130px)] overflow-y-auto">
        
        <!-- Error Alert -->
        <div 
          v-if="errorMessage" 
          class="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-start gap-2.5 animate-shake"
        >
          <AlertCircle class="w-4 h-4 text-[#C8102E] dark:text-red-400 shrink-0 mt-0.5" />
          <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
        </div>

        <!-- Nama Lengkap -->
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider" for="user-name">
            Nama Lengkap <span class="text-red-500">*</span>
          </label>
          <div class="relative rounded-lg shadow-xs">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <User class="w-4 h-4" />
            </div>
            <input 
              v-model="name"
              id="user-name"
              type="text" 
              required
              placeholder="Contoh: Ahmad Fauzi"
              class="block w-full h-11 pl-10 pr-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
            />
          </div>
        </div>

        <!-- Grid: Email & Username -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Email -->
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider" for="user-email">
              Alamat Email <span class="text-red-500">*</span>
            </label>
            <div class="relative rounded-lg shadow-xs">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail class="w-4 h-4" />
              </div>
              <input 
                v-model="email"
                id="user-email"
                type="email" 
                required
                placeholder="nama@kencana.co.id"
                class="block w-full h-11 pl-10 pr-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
              />
            </div>
          </div>

          <!-- Username -->
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider" for="user-username">
              Username
            </label>
            <div class="relative rounded-lg shadow-xs">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <AtSign class="w-4 h-4" />
              </div>
              <input 
                v-model="username"
                id="user-username"
                type="text" 
                placeholder="ahmad_fauzi (opsional)"
                class="block w-full h-11 pl-10 pr-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
              />
            </div>
          </div>
        </div>

        <!-- Nomor Telepon & Divisi -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider" for="user-phone">
              Nomor Telepon / WA
            </label>
            <div class="relative rounded-lg shadow-xs">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Phone class="w-4 h-4" />
              </div>
              <input 
                v-model="phone"
                id="user-phone"
                type="tel" 
                placeholder="081234567890"
                class="block w-full h-11 pl-10 pr-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider" for="user-division">
              Asal Divisi / Departemen
            </label>
            <div class="relative rounded-lg shadow-xs">
              <input 
                v-model="division"
                id="user-division"
                type="text" 
                placeholder="HR, Sales, Project, Cabang, dll"
                class="block w-full h-11 px-3.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
              />
            </div>
          </div>
        </div>

        <!-- Role Selection -->
        <div class="space-y-2">
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Peran &amp; Hak Akses (Role) <span class="text-red-500">*</span>
          </label>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label 
              v-for="r in staffRoles" 
              :key="r.name"
              class="relative flex items-start p-3 rounded-lg border cursor-pointer select-none transition-all"
              :class="role === r.name 
                ? 'border-[#C8102E] bg-red-50/40 dark:bg-red-950/40 ring-1 ring-[#C8102E]' 
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-750'"
            >
              <input 
                type="radio" 
                name="user-role" 
                :value="r.name" 
                v-model="role" 
                class="sr-only text-slate-800 dark:text-slate-100"
              />
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-xs font-semibold text-slate-800 dark:text-slate-100">{{ r.label }}</span>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full border" :class="getRoleBadgeColor(r.name)">
                    {{ r.name }}
                  </span>
                </div>
                <p class="text-[11px] text-slate-500 line-clamp-2 leading-relaxed dark:text-slate-400">
                  {{ r.description }}
                </p>
              </div>
            </label>
          </div>
        </div>

        <!-- Passwords (Encrypted strictly, no plain text reveal) -->
        <div class="pt-2 border-t border-slate-100 dark:border-slate-800">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              {{ isEdit ? 'Ubah Kata Sandi (Opsional)' : 'Atur Kata Sandi' }}
            </span>
            <span class="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md font-medium border border-emerald-100 dark:border-emerald-900/50">
              <Lock class="w-3 h-3" />
              Terenkripsi Bcrypt
            </span>
          </div>
          <p v-if="isEdit" class="text-[11px] text-slate-400 mb-2">
            Biarkan kosong jika tidak ingin mengubah kata sandi saat ini.
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Password Field -->
            <div class="space-y-1.5">
              <label class="sr-only" for="user-password">Kata Sandi</label>
              <div class="relative rounded-lg shadow-xs">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock class="w-4 h-4" />
                </div>
                <input 
                  v-model="password"
                  id="user-password"
                  type="password"
                  placeholder="Kata Sandi (Min. 6 Karakter)"
                  autocomplete="new-password"
                  class="block w-full h-11 pl-10 pr-3.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
                />
              </div>
            </div>

            <!-- Password Confirm Field -->
            <div class="space-y-1.5">
              <label class="sr-only" for="user-password-confirm">Konfirmasi Kata Sandi</label>
              <div class="relative rounded-lg shadow-xs">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock class="w-4 h-4" />
                </div>
                <input 
                  v-model="passwordConfirmation"
                  id="user-password-confirm"
                  type="password"
                  placeholder="Ulangi Kata Sandi"
                  autocomplete="new-password"
                  class="block w-full h-11 pl-10 pr-3.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/25 focus:border-[#C8102E] transition-all"
                />
              </div>
            </div>
          </div>
          
          <p class="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
            <Shield class="w-3.5 h-3.5 text-slate-400 shrink-0" />
            Kata sandi otomatis di-hash satu arah (Bcrypt) dengan proteksi salt acak dan tidak pernah ditampilkan dalam teks polos.
          </p>
        </div>

        <!-- Modal Footer Actions -->
        <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
          <button 
            type="button"
            @click="emit('close')"
            class="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>

          <button 
            type="submit"
            :disabled="isSubmitting"
            class="px-5 py-2.5 rounded-lg bg-[#C8102E] hover:bg-[#C90510] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="isSubmitting" class="w-4 h-4 animate-spin" />
            <span>{{ isEdit ? 'Simpan Perubahan' : 'Tambahkan Pengguna' }}</span>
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
