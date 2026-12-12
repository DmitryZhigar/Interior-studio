<script setup lang="ts">
const { currentLocale, t } = useLocale()
const route = useRoute()

useHead(() => ({
  htmlAttrs: {
    lang: currentLocale.value.htmlLang,
    dir: currentLocale.value.dir
  }
}))

// Admin pages keep their original padded shell; public pages manage their own
// containers (the home page hero is full-bleed under the transparent navbar).
const isAdmin = computed(() => route.path.startsWith('/admin'))
const isAdminLogin = computed(() => route.path.replace(/\/$/, '') === '/admin/login')
const isHome = computed(() => route.path === '/')
const isProjectsIndex = computed(() => route.path === '/projects')
const isStudio = computed(() => route.path === '/studio')
const isContact = computed(() => route.path === '/contact')
const isProjectDetail = computed(() => /^\/projects\/[^/]+\/?$/.test(route.path))

const mainClass = computed(() => {
  // Admin sign-in owns its own centred, full-screen layout.
  if (isAdminLogin.value) return 'pb-0'
  if (isAdmin.value) return 'pt-[calc(var(--header-h)+2.5rem)] px-gutter pb-20'
  // Home, the projects index and the studio page own their top inset inside snap blocks.
  if (isHome.value || isProjectsIndex.value || isStudio.value) return 'pb-0'
  // Contact page is a single screen that owns its own top inset.
  if (isContact.value) return 'pb-0'
  // Project page: same top gap as the projects/contacts first screens.
  if (isProjectDetail.value) return 'pt-[calc(var(--header-h)+1.5rem)] pb-section'
  return 'pt-[calc(var(--header-h)+clamp(3rem,6vw,6rem))] pb-section'
})
</script>

<template>
  <div class="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-brass focus:px-5 focus:py-3 focus:text-ink"
    >
      {{ t('nav.skipToContent') }}
    </a>

    <!-- NOISE TEXTURE (fixed, behind content) -->
    <div
      class="pointer-events-none fixed inset-0 z-0 opacity-[0.015]"
      aria-hidden="true"
    >
      <div
        class="h-full w-full bg-repeat"
        style="background-image: url('/noise.png')"
      />
    </div>

    <!-- AMBIENT WARM GLOW -->
    <div
      v-if="!isAdmin || isAdminLogin"
      class="pointer-events-none fixed inset-0 z-0"
      style="background: radial-gradient(60vw 50vw at 100% 0%, rgba(198, 164, 122, 0.07), transparent 70%)"
      aria-hidden="true"
    />

    <ScrollProgress v-if="!isAdmin" />

    <ClientOnly>
      <EditorialCursor v-if="!isAdmin" />
    </ClientOnly>

    <!-- Single persistent header: fixed to the viewport, not inside a
         snap or overflow container that could make it scroll away. -->
    <Navbar />

    <div class="relative z-10 overflow-x-clip">
      <main
        id="main"
        :class="mainClass"
      >
        <slot />
      </main>

      <!-- the admin sign-in is a single focused screen: no site footer -->
      <Footer v-if="!isAdminLogin" />
    </div>
  </div>
</template>
