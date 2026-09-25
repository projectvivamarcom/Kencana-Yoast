<script setup lang="ts">
withDefaults(defineProps<{
  fillColor?: string
}>(), {
  fillColor: '#FFFFFF'
})
</script>

<template>
  <div class="absolute bottom-0 left-0 right-0 w-full pointer-events-none z-20 overflow-hidden leading-none select-none">
    <svg
      viewBox="0 0 1440 200"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      class="w-full h-16 sm:h-24 md:h-32 lg:h-40 block -mb-px"
    >
      <!-- Shadow outer: paling lebar, paling terang -->
      <path
        d="M0,-28 L720,172 L1440,-28 L1440,200 L0,200 Z"
        fill="rgba(0,0,0,0.05)"
      />
      <!-- Shadow inner: lebih sempit, lebih gelap -->
      <path
        d="M0,-14 L720,186 L1440,-14 L1440,200 L0,200 Z"
        fill="rgba(0,0,0,0.10)"
      />
      <!-- Solid foreground: bentuk asli, paling depan -->
      <path
        d="M0,0 L720,200 L1440,0 L1440,200 L0,200 Z"
        :fill="fillColor"
        stroke="none"
      />
    </svg>
  </div>
</template>