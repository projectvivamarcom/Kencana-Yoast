<script setup lang="ts">
import { 
  ShieldCheck, 
  UserCheck, 
  Feather, 
  Users, 
  Sparkles,
  ArrowRight
} from 'lucide-vue-next'

defineProps<{
  activeEmail: string
}>()

const emit = defineEmits<{
  (e: 'select-account', email: string): void
}>()

const demoAccounts = [
  {
    role: 'Super Admin',
    email: 'superadmin@example.com',
    desc: 'Akses penuh seluruh sistem, produk, artikel, karir, SEO, & settings.',
    badgeColor: 'bg-purple-900/60 text-purple-300 border-purple-700/50',
    icon: ShieldCheck,
  },
  {
    role: 'Admin',
    email: 'admin@example.com',
    desc: 'Kelola Homepage, Produk, Cabang, FAQ, & Media. (No Articles & Careers)',
    badgeColor: 'bg-blue-900/60 text-blue-300 border-blue-700/50',
    icon: UserCheck,
  },
  {
    role: 'Content Writer',
    email: 'writer@example.com',
    desc: 'Kelola Artikel Edukasi & Kencana SEO Engine. (No Products, Careers, Settings)',
    badgeColor: 'bg-emerald-900/60 text-emerald-300 border-emerald-700/50',
    icon: Feather,
  },
  {
    role: 'HR Officer',
    email: 'hr@example.com',
    desc: 'Kelola Lowongan Karir & Rekrutmen. (No Products, Articles, Media)',
    badgeColor: 'bg-amber-900/60 text-amber-300 border-amber-700/50',
    icon: Users,
  },
]
</script>

<template>
  <div class="mt-8 pt-6 border-t border-gray-800">
    <div class="flex items-center space-x-1.5 text-xs text-gray-400 mb-3 font-medium">
      <Sparkles class="w-3.5 h-3.5 text-amber-400" />
      <span>Akun Demo Cepat (Role-Based Access Control)</span>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <button
        v-for="acc in demoAccounts"
        :key="acc.email"
        type="button"
        @click="emit('select-account', acc.email)"
        class="text-left p-2.5 rounded-lg border transition-all duration-150 flex flex-col justify-between cursor-pointer"
        :class="activeEmail === acc.email ? 'bg-blue-950/40 border-blue-600/70 shadow-sm shadow-blue-950' : 'bg-[#12161c] border-gray-800 hover:border-gray-700 hover:bg-[#161b22]'"
      >
        <div class="flex items-center justify-between w-full mb-1">
          <span class="text-[11px] font-semibold px-2 py-0.5 rounded border" :class="acc.badgeColor">
            {{ acc.role }}
          </span>
          <component :is="acc.icon" class="w-3.5 h-3.5 text-gray-400" />
        </div>
        <div class="text-[11.5px] font-mono text-gray-300 truncate w-full">{{ acc.email }}</div>
        <div class="text-[10px] text-gray-500 line-clamp-1 mt-0.5">{{ acc.desc }}</div>
      </button>
    </div>
  </div>
</template>
