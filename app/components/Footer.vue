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
  <footer class="snap-block snap-block--footer bg-[var(--bg-main)]">
    <div class="shell flex flex-col gap-7 py-10">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-6">
        <p class="text-[20px] font-bold text-[#F6F3EF]">FIRANKA</p>

        <nav
          class="flex flex-1 flex-wrap gap-x-6 gap-y-2"
          :aria-label="t('footer.navigation')"
        >
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="text-[11px] font-bold uppercase tracking-normal text-[#BDB7AF] transition hover:text-ivory"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <a
          :href="phoneHref"
          class="text-[13px] font-medium text-[#F6F3EF] transition hover:text-accent"
          dir="ltr"
        >{{ phoneNumber }}</a>
      </div>

      <div class="h-px w-full bg-[#ffffff29]" />

      <div class="flex flex-col gap-3 text-[10px] font-medium uppercase tracking-normal text-[#BDB7AF] sm:flex-row sm:items-center sm:justify-between">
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
