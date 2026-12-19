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
    class="inline-flex shrink-0 items-center"
    dir="ltr"
    :aria-label="t('nav.homeAria')"
  >
    <img
      src="/logo.svg"
      alt="FIRANKA"
      width="129"
      height="58"
      class="site-logo h-[46px] w-auto sm:h-[58px]"
      :class="compact ? 'h-10 sm:h-11' : ''"
    >
  </NuxtLink>
</template>
