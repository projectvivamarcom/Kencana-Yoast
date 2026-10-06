<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { AlertCircle, ArrowRight, X, ClipboardList, CheckCircle2 } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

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
const { locale } = useI18n()

const onClose = () => {
  emit('update:modelValue', false)
}

const onConfirm = () => {
  emit('update:modelValue', false)
  emit('confirm')
  router.push('/profil-karir')
}

// Clean and format item labels into title and contextual subtitle
const formattedItems = computed(() => {
  const isEn = locale.value === 'en'
  return props.items.map((raw) => {
    if (raw.includes('->')) {
      const [parent, child] = raw.split('->').map(s => s.trim())
      return {
        title: child,
        subtitle: isEn ? `Section: ${parent}` : `Bagian ${parent}`,
      }
    }

    const mappingId: Record<string, { title: string; subtitle: string }> = {
      'Data Diri': {
        title: 'Data Diri & Identitas',
        subtitle: 'Identitas dasar, NIK, alamat domisili, dan kontak',
      },
      'Data Pendidikan': {
        title: 'Riwayat Pendidikan',
        subtitle: 'Pendidikan terakhir, institusi, dan tahun lulus',
      },
      'Data Pengalaman': {
        title: 'Pengalaman Kerja / Organisasi',
        subtitle: 'Pengalaman profesional atau aktifkan Fresh Graduate',
      },
      'Data Hubungan Keluarga': {
        title: 'Kontak Darurat / Keluarga',
        subtitle: 'Kontak darurat yang dapat dihubungi tim HRD',
      },
      'Screening Kesehatan': {
        title: 'Pemeriksaan Kesehatan',
        subtitle: 'Kuesioner kondisi fisik dan riwayat kesehatan',
      },
      'Data Kesehatan': {
        title: 'Pemeriksaan Kesehatan',
        subtitle: 'Kuesioner kondisi fisik dan riwayat kesehatan',
      },
      'Informasi Tambahan & Upload Dokumen': {
        title: 'Informasi Tambahan & CV',
        subtitle: 'Unggah berkas CV dan preferensi kerja',
      },
      'Informasi Tambahan & Berkas': {
        title: 'Informasi Tambahan & CV',
        subtitle: 'Unggah berkas CV dan preferensi kerja',
      },
    }

    const mappingEn: Record<string, { title: string; subtitle: string }> = {
      'Personal Info': {
        title: 'Personal Info & Identity',
        subtitle: 'Basic identity, ID number, residential address, and contact',
      },
      'Data Diri': {
        title: 'Personal Info & Identity',
        subtitle: 'Basic identity, ID number, residential address, and contact',
      },
      'Education History': {
        title: 'Education History',
        subtitle: 'Latest education degree, institution, and graduation year',
      },
      'Data Pendidikan': {
        title: 'Education History',
        subtitle: 'Latest education degree, institution, and graduation year',
      },
      'Work Experience': {
        title: 'Work / Organization Experience',
        subtitle: 'Professional history or enable Fresh Graduate option',
      },
      'Data Pengalaman': {
        title: 'Work / Organization Experience',
        subtitle: 'Professional history or enable Fresh Graduate option',
      },
      'Family Information': {
        title: 'Emergency Contact / Family',
        subtitle: 'Emergency contact information for HR verification',
      },
      'Data Hubungan Keluarga': {
        title: 'Emergency Contact / Family',
        subtitle: 'Emergency contact information for HR verification',
      },
      'Health Data': {
        title: 'Health Screening',
        subtitle: 'Physical condition questionnaire and medical history',
      },
      'Data Kesehatan': {
        title: 'Health Screening',
        subtitle: 'Physical condition questionnaire and medical history',
      },
      'Additional Info & Documents': {
        title: 'Additional Info & CV Files',
        subtitle: 'Upload CV file and work preferences',
      },
      'Informasi Tambahan & Upload Dokumen': {
        title: 'Additional Info & CV Files',
        subtitle: 'Upload CV file and work preferences',
      },
      'Informasi Tambahan & Berkas': {
        title: 'Additional Info & CV Files',
        subtitle: 'Upload CV file and work preferences',
      },
    }

    const mapping = isEn ? mappingEn : mappingId
    if (mapping[raw]) {
      return mapping[raw]
    }

    return {
      title: raw,
      subtitle: isEn ? 'Required to complete before submitting application' : 'Wajib dilengkapi sebelum mengajukan lamaran',
    }
  })
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
        @click.self="onClose"
      >
        <div class="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-7 text-center animate-scale-up border border-slate-100 relative overflow-hidden">
          
          <!-- Close X button -->
          <button
            type="button"
            class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
            @click="onClose"
          >
            <X class="w-5 h-5" />
          </button>

          <!-- Top Header Icon Badge -->
          <div class="w-14 h-14 rounded-2xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center mx-auto mb-3.5 shadow-2xs">
            <ClipboardList class="w-7 h-7 stroke-[1.8]" />
          </div>

          <!-- Title -->
          <h3 class="text-xl font-extrabold text-slate-900 tracking-tight">
            {{ locale === 'en' ? 'Profile Incomplete' : 'Data Profil Belum Lengkap' }}
          </h3>

          <!-- Subtitle -->
          <p class="text-xs sm:text-sm text-slate-500 mt-1.5 mb-5 leading-relaxed max-w-sm mx-auto">
            {{ locale === 'en' ? 'To apply for jobs at Kencana, please complete the following sections first:' : 'Untuk melamar lowongan kerja di Kencana, mohon lengkapi bagian formulir berikut terlebih dahulu:' }}
          </p>

          <!-- Incomplete Items List Cards -->
          <div class="space-y-2 mb-6 max-h-[38vh] overflow-y-auto pr-0.5 text-left">
            <div
              v-for="(item, idx) in formattedItems"
              :key="idx"
              class="flex items-center justify-between p-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-red-200 hover:bg-red-50/20 transition-all gap-3"
            >
              <div class="flex items-center gap-3 min-w-0">
                <span class="w-6 h-6 rounded-lg bg-red-100/80 text-red-700 flex items-center justify-center text-xs font-bold font-mono shrink-0">
                  {{ idx + 1 }}
                </span>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-800 truncate">
                    {{ item.title }}
                  </div>
                  <div class="text-[11px] text-slate-400 truncate mt-0.5">
                    {{ item.subtitle }}
                  </div>
                </div>
              </div>

              <span class="text-[10px] font-bold text-red-600 bg-red-50 border border-red-200/70 px-2.5 py-0.5 rounded-full shrink-0">
                {{ locale === 'en' ? 'Action Needed' : 'Perlu Diisi' }}
              </span>
            </div>
          </div>

          <!-- Bottom Actions -->
          <div class="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              class="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              @click="onClose"
            >
              {{ locale === 'en' ? 'Later' : 'Nanti Saja' }}
            </button>

            <!-- Red CTA Button with Clear Instruction -->
            <button
              type="button"
              class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 active:scale-98 text-white font-bold text-xs sm:text-sm tracking-wide transition-all shadow-sm shadow-red-600/30 cursor-pointer"
              @click="onConfirm"
            >
              <span>{{ locale === 'en' ? 'Complete Profile Now' : 'Lengkapi Data Sekarang' }}</span>
              <ArrowRight class="w-4 h-4 stroke-[2.5]" />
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
