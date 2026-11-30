<script setup lang="ts">
withDefaults(defineProps<{
  fillColor?: string
}>(), {
  fillColor: '#FFFFFF'
})
</script>

<template>
  <div class="absolute -bottom-1 left-0 right-0 w-full pointer-events-none z-20 overflow-hidden leading-none select-none">
    <svg
      viewBox="0 0 1440 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      class="w-full h-12 sm:h-[4.5rem] md:h-24 lg:h-32 block"
    >
      <!-- Layer 1: Outermost gentle fan sweep (subtle transparent) -->
      <path
        d="M0,45 C320,110 520,125 720,105 C960,80 1200,35 1440,15 L1440,140 L0,140 Z"
        fill="rgba(255, 255, 255, 0.3)"
      />
      <!-- Layer 2: Middle fan sweep (medium opacity) -->
      <path
        d="M0,75 C280,125 500,135 720,120 C980,100 1220,60 1440,40 L1440,140 L0,140 Z"
        fill="rgba(255, 255, 255, 0.65)"
      />
      <!-- Layer 3: Solid foreground fan base -->
      <path
        d="M0,105 C260,138 480,142 720,132 C960,120 1200,85 1440,65 L1440,140 L0,140 Z"
        :fill="fillColor"
      />
    </svg>
  </div>
</template>
