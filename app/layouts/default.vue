<script setup lang="ts">
const { currentLocale, t } = useLocale()
const route = useRoute()

useHead(() => ({
  htmlAttrs: {
    lang: currentLocale.value.htmlLang,
    dir: currentLocale.value.dir,
    class: route.path === '/' ? 'snap-home' : undefined
  }
}))

const isAdmin = computed(() => route.path.startsWith('/admin'))
const isAdminLogin = computed(() => route.path.replace(/\/$/, '') === '/admin/login')
const isHome = computed(() => route.path === '/')

const mainClass = computed(() => {
  if (isAdminLogin.value) return 'pb-0'
  if (isAdmin.value) return 'pt-[calc(var(--header-h)+2.5rem)] px-gutter pb-20'
  if (isHome.value) return 'pb-0'
  return 'pt-[calc(var(--header-h)+1.5rem)] pb-section'
})
</script>

<template>
  <div class="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[200] focus:rounded-btn focus:bg-accent focus:px-5 focus:py-3 focus:text-ivory"
    >
      {{ t('nav.skipToContent') }}
    </a>

    <Navbar />

    <div class="relative z-10">
      <main
        id="main"
        :class="mainClass"
      >
        <slot />
      </main>

      <Footer v-if="!isAdminLogin" />
    </div>

    <EstimateModal v-if="!isAdmin" />
  </div>
</template>
