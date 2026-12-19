<script setup lang="ts">
defineProps<{
  name: 'basic' | 'axon' | 'full' | 'max'
}>()
</script>

<template>
  <svg
    class="h-12 w-12 text-ivory/80"
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    stroke-width="1.4"
    aria-hidden="true"
  >
    <template v-if="name === 'basic'">
      <rect x="8" y="10" width="32" height="28" rx="1.5" />
      <path d="M8 20h32M20 10v28M20 28h20" />
    </template>
    <template v-else-if="name === 'axon'">
      <path d="M24 8 40 16v16L24 40 8 32V16L24 8Z" />
      <path d="M24 8v32M8 16l16 8 16-8" />
    </template>
    <template v-else-if="name === 'full'">
      <rect x="7" y="12" width="22" height="24" rx="1.5" />
      <path d="M29 18h12v18H19" />
      <path d="M12 18h12M12 24h8" />
    </template>
    <template v-else>
      <path d="M10 34V16l14-8 14 8v18" />
      <path d="M10 34h28M18 34V24h12v10" />
      <path d="M24 8v8" />
    </template>
  </svg>
</template>
