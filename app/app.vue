<script setup lang="ts">
useDocumentSeo()
useOptionalAnalytics()
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ClientOnly>
    <EditorialCursor />
  </ClientOnly>
</template>
