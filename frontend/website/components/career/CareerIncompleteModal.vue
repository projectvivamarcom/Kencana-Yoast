<script setup lang="ts">
import { useRouter } from 'vue-router'

interface Props {
  modelValue: boolean
  items?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  items: () => []
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm'): void
}>()

const router = useRouter()

const onClose = () => {
  emit('update:modelValue', false)
}

const onConfirm = () => {
  emit('update:modelValue', false)
  emit('confirm')
  router.push('/profil-karir')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        @click.self="onClose"
      >
        <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-7 sm:p-9 text-center animate-scale-up border border-slate-100 relative">
          <!-- Close X button -->
          <button
            type="button"
            class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg cursor-pointer"
            @click="onClose"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <!-- Title -->
          <h3 class="text-2xl font-bold text-slate-800 mb-3 tracking-tight">
            Data belum lengkap
          </h3>

          <!-- Subtitle -->
          <p class="text-sm text-slate-600 mb-6 leading-relaxed">
            Anda belum bisa mendaftar lamaran ini, mohon untuk melengkapi :
          </p>

          <!-- Incomplete Items List -->
          <div class="mb-8 flex justify-center">
            <ul class="text-left space-y-2 text-sm text-slate-700 max-w-md inline-block">
              <li
                v-for="(item, idx) in items"
                :key="idx"
                class="flex items-start gap-2.5 leading-snug"
              >
                <span class="text-slate-500 font-bold select-none">•</span>
                <span class="font-medium">{{ item }}</span>
              </li>
            </ul>
          </div>

          <!-- OK Button (Green Theme as requested) -->
          <div class="flex justify-center">
            <button
              type="button"
              class="px-10 py-2.5 rounded-lg bg-[#006837] hover:bg-[#00552d] active:scale-95 text-white font-bold text-sm tracking-wide transition-all shadow-md cursor-pointer"
              @click="onConfirm"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@keyframes scaleUp {
  0% {
    transform: scale(0.95);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.animate-scale-up {
  animation: scaleUp 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
