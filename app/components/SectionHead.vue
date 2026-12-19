<script setup lang="ts">
defineProps<{
  kicker: string
  title: string
  text?: string
  titleId?: string
}>()
</script>

<template>
  <div class="section-head mb-10 flex flex-col gap-6 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
    <div class="flex flex-col gap-[14px]">
      <p class="text-[11px] font-bold uppercase tracking-normal text-[#B91C1C]">{{ kicker }}</p>
      <h2
        :id="titleId"
        class="heading-2 text-[#F6F3EF]"
      >
        {{ title }}
      </h2>
    </div>
    <p
      v-if="text"
      class="max-w-[420px] text-[15px] font-normal leading-6 text-[#BDB7AF] lg:text-end"
    >
      {{ text }}
    </p>
  </div>
</template>
