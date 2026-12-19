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
    class="pricing-icon flex shrink-0 items-center justify-center overflow-hidden"
    :class="name === 'full' || name === 'max' ? 'pricing-icon--lg h-[88px] w-[88px] xl:h-[108px] xl:w-[108px]' : 'h-[64px] w-[74px] xl:h-[76px] xl:w-[86px]'"
    aria-hidden="true"
  >
    <img
      :src="src"
      alt=""
      class="h-full w-full object-contain"
    >
  </span>
</template>
