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
    class="grid h-[108px] w-[108px] shrink-0 place-items-center"
    aria-hidden="true"
  >
    <img
      :src="src"
      alt=""
      class="max-h-[108px] max-w-[108px] object-contain"
    >
  </span>
</template>
