<script setup lang="ts">
const props = defineProps<{
  name: 'basic' | 'axon' | 'full' | 'max'
}>()

const src = computed(() => {
  if (props.name === 'axon') return '/icons/icon-3d-akso.svg'
  if (props.name === 'full') return '/icons/icon-polny.svg'
  if (props.name === 'max') return '/icons/icon-maksimalny.svg'
  return '/icons/icon-bazovy.svg'
})
</script>

<template>
  <span
    class="flex h-[72px] w-[72px] items-center justify-center overflow-hidden"
    aria-hidden="true"
  >
    <img
      :src="src"
      alt=""
      class="h-full w-full object-contain"
    >
  </span>
</template>
