<script setup lang="ts">
const { t, phoneNumber, phoneHref } = useLocale()
const route = useRoute()

const contactEmail = 'sgrigorev353@gmail.com'

const links = computed(() => [
  { to: '/', label: t('nav.home') },
  { to: '/projects', label: t('nav.projects') },
  { to: '/studio', label: t('nav.studio') },
  { to: '/contact', label: t('nav.contact') },
  { to: '/privacy', label: t('privacy.link') }
])

const isHome = computed(() => route.path === '/')
const isProjectsIndex = computed(() => route.path === '/projects')
const isStudio = computed(() => route.path === '/studio')
// Projects index and studio use the same full-screen footer as the last home snap.
const isSnap = computed(() => isHome.value || isProjectsIndex.value || isStudio.value)
const showCta = computed(() => route.path !== '/contact' && !route.path.startsWith('/admin'))

const toTop = () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}
</script>

<template>
  <footer :class="['relative border-t border-[var(--border-color)]', isSnap ? 'snap-block snap-block--footer' : 'bg-ink-900/60', { 'snap-footer--compact': isStudio }]">
    <div :class="['shell', isSnap ? 'snap-footer-inner' : '']">
      <!-- Studio: philosophy band shares the final screen with the CTA -->
      <StudioPhilosophy v-if="isStudio" />

      <!-- BIG CTA -->
      <NuxtLink
        v-if="showCta"
        to="/contact"
        :class="['group flex flex-col gap-6 border-b border-[var(--border-color)] md:flex-row md:items-end md:justify-between', isSnap ? 'snap-footer-cta' : 'py-section']"
      >
        <span class="heading-1 max-w-4xl text-ivory transition-colors duration-500 group-hover:text-brass-light">
          {{ t('ui.footerCta') }}
        </span>

        <span class="inline-flex shrink-0 items-center gap-4 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
          {{ t('ui.footerCtaLink') }}
          <span
            :class="['rtl-mirror grid place-items-center rounded-full border border-brass text-brass transition-all duration-700 ease-out-expo group-hover:rotate-45 group-hover:bg-brass group-hover:text-ink', isSnap ? 'h-20 w-20 text-xl' : 'h-16 w-16 text-lg']"
            aria-hidden="true"
          >↗</span>
        </span>
      </NuxtLink>

      <div class="grid grid-cols-1 gap-12 py-16 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <p dir="ltr" class="mb-5 flex items-baseline gap-2 rtl:justify-end font-display text-h3 font-medium tracking-[0.12em] text-ivory">
            INTERIOR
            <span
              class="h-1.5 w-1.5 rounded-full bg-brass"
              aria-hidden="true"
            />
          </p>

          <p class="max-w-sm text-body text-ivory-muted">
            {{ t('footer.brandText') }}
          </p>
        </div>

        <div>
          <p class="eyebrow mb-6">
            {{ t('footer.contact') }}
          </p>

          <ul class="space-y-3 text-body">
            <li>
              <a
                :href="`mailto:${contactEmail}`"
                class="link-underline text-ivory hover:text-brass-light"
              >{{ contactEmail }}</a>
            </li>
            <li>
              <a
                :href="phoneHref"
                class="link-underline text-ivory hover:text-brass-light"
              >{{ phoneNumber }}</a>
            </li>
            <li class="text-ivory-muted">
              {{ t('contact.locationValue') }}
            </li>
          </ul>
        </div>

        <div>
          <p class="eyebrow mb-6">
            {{ t('footer.navigation') }}
          </p>

          <ul class="space-y-3 text-body">
            <li
              v-for="link in links"
              :key="link.to"
            >
              <NuxtLink
                :to="link.to"
                class="link-underline text-ivory hover:text-brass-light"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="flex flex-col items-start justify-between gap-4 border-t border-[var(--border-color)] py-8 text-caption text-ivory-subtle md:flex-row md:items-center">
        <p>{{ t('footer.rights') }}</p>

        <p class="font-display text-[1rem] italic text-ivory-muted">
          {{ t('footer.precision') }}
        </p>

        <button
          type="button"
          class="group inline-flex items-center gap-2 uppercase tracking-[0.18em] transition-colors hover:text-brass-light"
          @click="toTop"
        >
          {{ t('ui.toTop') }}
          <span
            class="transition-transform duration-500 group-hover:-translate-y-1"
            aria-hidden="true"
          >↑</span>
        </button>
      </div>
    </div>
  </footer>
</template>
