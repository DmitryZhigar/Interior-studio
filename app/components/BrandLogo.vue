<script setup lang="ts">
withDefaults(defineProps<{
  compact?: boolean
}>(), {
  compact: false
})

const { t } = useLocale()
</script>

<template>
  <NuxtLink
    to="/"
    class="group inline-flex items-center gap-2.5"
    dir="ltr"
    :aria-label="t('nav.homeAria')"
  >
    <svg
      class="h-8 w-8 shrink-0 text-accent transition-transform duration-300 group-hover:scale-105"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M20 2.4 23.1 14.2 35.2 11.2 26.6 20 35.2 28.8 23.1 25.8 20 37.6 16.9 25.8 4.8 28.8 13.4 20 4.8 11.2 16.9 14.2 20 2.4Z"
      />
      <path
        fill="#141210"
        d="M20 11.2 21.5 16.8 27.2 15.4 23.1 20 27.2 24.6 21.5 23.2 20 28.8 18.5 23.2 12.8 24.6 16.9 20 12.8 15.4 18.5 16.8 20 11.2Z"
      />
    </svg>
    <span class="flex flex-col leading-none">
      <span class="font-sans text-[1.05rem] font-bold tracking-[0.18em] text-ivory">FIRANKA</span>
      <span
        v-if="!compact"
        class="mt-1 hidden text-[0.5625rem] font-bold uppercase tracking-[0.18em] text-ivory-muted sm:block"
      >{{ t('nav.brandSub') }}</span>
    </span>
  </NuxtLink>
</template>
