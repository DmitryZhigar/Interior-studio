<script setup lang="ts">
const { t, phoneNumber, phoneHref } = useLocale()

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
        <p>{{ t('footer.location') }}</p>
      </div>
    </div>
  </footer>
</template>
