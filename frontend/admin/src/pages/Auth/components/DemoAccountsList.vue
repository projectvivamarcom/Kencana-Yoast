<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { 
  ShieldCheck, 
  UserCheck, 
  Feather, 
  Users, 
  Sparkles,
  Check,
  ChevronDown
} from 'lucide-vue-next'

defineProps<{
  activeEmail: string
}>()

const emit = defineEmits<{
  (e: 'select', email: string): void
}>()

const isOpen = ref(false)
const popoverRef = ref<HTMLElement | null>(null)

const demoAccounts = [
  {
    role: 'Super Admin',
    email: 'superadmin@example.com',
    color: 'text-purple-600',
    iconBg: 'bg-purple-50',
    icon: ShieldCheck,
  },
  {
    role: 'Admin',
    email: 'admin@example.com',
    color: 'text-blue-600',
    iconBg: 'bg-blue-50',
    icon: UserCheck,
  },
  {
    role: 'Content Writer',
    email: 'writer@example.com',
    color: 'text-emerald-600',
    iconBg: 'bg-emerald-50',
    icon: Feather,
  },
  {
    role: 'HR Officer',
    email: 'hr@example.com',
    color: 'text-amber-600',
    iconBg: 'bg-amber-50',
    icon: Users,
  },
]

function handleSelect(email: string) {
  emit('select', email)
  isOpen.value = false
}

function handleClickOutside(event: MouseEvent) {
  if (popoverRef.value && !popoverRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div ref="popoverRef" class="relative inline-block text-left">
    <!-- Discreet Popover Trigger Pill -->
    <button
      type="button"
      @click.stop="isOpen = !isOpen"
      class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-slate-200/90 text-slate-500 hover:text-slate-800 text-[11.5px] font-medium shadow-xs hover:shadow-sm transition-all duration-150 cursor-pointer select-none"
      :class="{ 'border-slate-300 ring-2 ring-slate-100': isOpen }"
      title="Pilih akun demo untuk login instan"
    >
      <Sparkles class="w-3.5 h-3.5 text-amber-500" />
      <span>Pilih Akun Demo</span>
      <ChevronDown 
        class="w-3 h-3 text-slate-400 transition-transform duration-200" 
        :class="{ 'rotate-180': isOpen }" 
      />
    </button>

    <!-- Dropdown Menu / Popover (Appears above trigger) -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="transform scale-95 opacity-0 translate-y-1"
      enter-to-class="transform scale-100 opacity-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="transform scale-100 opacity-100 translate-y-0"
      leave-to-class="transform scale-95 opacity-0 translate-y-1"
    >
      <div
        v-if="isOpen"
        class="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50"
      >
        <div class="px-2.5 pt-1.5 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span class="text-[11px] font-semibold text-slate-500">Pilih Role Akun</span>
          <span class="text-[10px] text-slate-400">Klik untuk isi otomatis</span>
        </div>

        <div class="mt-1 space-y-0.5">
          <button
            v-for="acc in demoAccounts"
            :key="acc.email"
            type="button"
            @click="handleSelect(acc.email)"
            class="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all duration-150 cursor-pointer select-none group"
            :class="activeEmail === acc.email 
              ? 'bg-red-50/70 text-[#E30613] font-semibold' 
              : 'hover:bg-slate-50 text-slate-700'"
          >
            <div 
              class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors"
              :class="acc.iconBg"
            >
              <component :is="acc.icon" class="w-3.5 h-3.5" :class="acc.color" />
            </div>

            <div class="flex-1 min-w-0">
              <div class="text-xs font-semibold leading-tight truncate">{{ acc.role }}</div>
              <div class="text-[10px] text-slate-400 font-mono truncate mt-0.5">{{ acc.email }}</div>
            </div>

            <Check v-if="activeEmail === acc.email" class="w-3.5 h-3.5 text-[#E30613] shrink-0" />
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>
