<script setup lang="ts">
const { t, phoneNumber, phoneHref } = useLocale()
const { isAuthenticated, refresh: refreshSession } = useAdminSession()

const logout = async () => {
  try {
    await $fetch('/api/logout', { method: 'POST' })
  } catch {
    // cookie clear is best-effort
  }

  await refreshSession()
  await navigateTo('/admin/login')
}

const links = computed(() => [
  { to: '/#services', label: t('nav.services') },
  { to: '/projects', label: t('nav.projects') },
  { to: '/#renovation', label: t('nav.renovation') },
  { to: '/studio', label: t('nav.studio') },
  { to: '/contact', label: t('nav.contact') }
])
</script>

<template>
  <footer class="snap-block bg-[var(--bg-main)]">
    <div class="shell py-10">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <BrandLogo compact />

        <nav
          class="flex flex-wrap gap-x-6 gap-y-2"
          :aria-label="t('footer.navigation')"
        >
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-ivory-muted transition hover:text-ivory"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <a
          :href="phoneHref"
          class="text-sm font-semibold text-ivory transition hover:text-accent"
          dir="ltr"
        >{{ phoneNumber }}</a>
      </div>

      <div class="mt-7 h-px w-full bg-white/[0.16]" />

      <div class="mt-5 flex flex-col gap-3 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-ivory-muted sm:flex-row sm:items-center sm:justify-between">
        <p class="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>{{ t('footer.rights') }}</span>
          <NuxtLink
            to="/privacy"
            class="normal-case tracking-normal transition hover:text-ivory"
          >{{ t('privacy.link') }}</NuxtLink>
        </p>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <template v-if="isAuthenticated">
            <NuxtLink
              to="/admin/"
              class="normal-case tracking-normal transition hover:text-ivory"
            >{{ t('nav.manage') }}</NuxtLink>
            <button
              type="button"
              class="normal-case tracking-normal transition hover:text-ivory"
              @click="logout"
            >{{ t('nav.logout') }}</button>
          </template>
          <p>{{ t('footer.location') }}</p>
        </div>
      </div>
    </div>
  </footer>
</template>
