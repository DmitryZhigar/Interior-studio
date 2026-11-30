<script setup lang="ts">
const { t } = useLocale()

// Every page sets its own localized title; this adds the brand and a localized description.
useHead(() => ({
  titleTemplate: (title?: string) => (title ? `${title} — ${t('meta.siteName')}` : t('meta.siteName')),
  meta: [{ name: 'description', content: t('meta.description') }]
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
