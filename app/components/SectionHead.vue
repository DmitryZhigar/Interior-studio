<script setup lang="ts">
defineProps<{
  kicker: string
  title: string
  text?: string
  titleId?: string
}>()
</script>

<template>
  <div class="mb-10 grid gap-6 lg:mb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
    <div>
      <p class="eyebrow mb-4">{{ kicker }}</p>
      <h2
        :id="titleId"
        class="heading-2 text-ivory"
      >
        {{ title }}
      </h2>
    </div>
    <p
      v-if="text"
      class="max-w-[28rem] text-body text-ivory-muted lg:justify-self-end lg:text-end"
    >
      {{ text }}
    </p>
  </div>
</template>
