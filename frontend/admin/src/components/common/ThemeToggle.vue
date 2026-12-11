<script setup lang="ts">
import { computed } from 'vue'
import SelectButton from 'primevue/selectbutton'
import { useTheme } from '@/composables/useTheme'

const { isDark, setTheme } = useTheme()

const modeOptions = [
  { value: 'light', icon: 'pi pi-sun', label: 'Mode Terang' },
  { value: 'dark', icon: 'pi pi-moon', label: 'Mode Gelap' }
]

const selectedMode = computed({
  get: () => (isDark.value ? 'dark' : 'light'),
  set: (val: 'light' | 'dark' | null) => {
    if (val) setTheme(val)
  }
})
</script>

<template>
  <SelectButton
    v-model="selectedMode"
    :options="modeOptions"
    optionLabel="label"
    optionValue="value"
    :allowEmpty="false"
    aria-label="Pengaturan Tema"
    size="small"
  >
    <template #option="{ option }">
      <i :class="option.icon" v-tooltip.bottom="option.label" class="text-xs" />
    </template>
  </SelectButton>
</template>
