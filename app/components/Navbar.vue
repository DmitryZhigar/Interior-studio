<script setup lang="ts">
import { siteContacts } from '~/data/site'

const route = useRoute()
const { t, phoneNumber, phoneHref, locales, currentLocale, setLocale } = useLocale()
const { isAuthenticated, refresh: refreshSession } = useAdminSession()
const { openEstimate } = useEstimateModal()

const isOpen = ref(false)
let lockedScrollY = 0

const links = computed(() => [
  { to: '/#services', label: t('nav.services'), active: route.path === '/' && route.hash === '#services' },
  { to: '/projects', label: t('nav.projects'), active: route.path.startsWith('/projects') },
  { to: '/#renovation', label: t('nav.renovation'), active: route.path === '/' && route.hash === '#renovation' },
  { to: '/studio', label: t('nav.studio'), active: route.path === '/studio' },
  { to: '/contact', label: t('nav.contact'), active: route.path === '/contact' }
])

const closeMenu = () => {
  isOpen.value = false
}

const logout = async () => {
  isOpen.value = false

  try {
    await $fetch('/api/logout', { method: 'POST' })
  } catch {
    // cookie clear is best-effort
  }

  await refreshSession()
  await navigateTo('/admin/login')
}

const lockScroll = (open: boolean) => {
  const root = document.documentElement

  if (open) {
    lockedScrollY = window.scrollY
    root.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${lockedScrollY}px`
    document.body.style.left = '0'
    document.body.style.right = '0'
    document.body.style.width = '100%'
    return
  }

  root.style.overflow = ''
  document.body.style.overflow = ''
  document.body.style.position = ''
  document.body.style.top = ''
  document.body.style.left = ''
  document.body.style.right = ''
  document.body.style.width = ''
  window.scrollTo(0, lockedScrollY)
}

watch(() => route.fullPath, () => {
  isOpen.value = false
})

watch(isOpen, (open) => {
  if (import.meta.client) lockScroll(open)
})

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') isOpen.value = false
}

const onViewportChange = () => {
  if (window.matchMedia('(min-width: 1024px)').matches) isOpen.value = false
}

onMounted(() => {
  window.addEventListener('resize', onViewportChange)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onViewportChange)
  document.removeEventListener('keydown', onKeydown)
  if (isOpen.value) lockScroll(false)
})
</script>

<template>
  <header class="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
    <div class="pointer-events-auto mx-auto flex h-[4.25rem] w-full max-w-shell items-center gap-3 rounded-xl border border-white/10 bg-[#141210]/92 px-3 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:px-5">
      <BrandLogo />

      <nav
        class="ms-4 hidden items-center gap-5 xl:flex"
        :aria-label="t('nav.mainNav')"
      >
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :aria-current="link.active ? 'page' : undefined"
          class="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-ivory-muted transition hover:text-ivory"
          :class="link.active ? 'text-ivory' : ''"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <div class="ms-auto flex min-w-0 items-center gap-2 sm:gap-3">
        <div class="hidden flex-col items-end leading-tight xl:flex">
          <a
            :href="phoneHref"
            class="text-[0.75rem] font-semibold text-ivory transition hover:text-accent"
            dir="ltr"
          >{{ phoneNumber }}</a>
          <a
            :href="`mailto:${siteContacts.email}`"
            class="text-[0.6875rem] text-ivory-muted transition hover:text-ivory"
            dir="ltr"
          >{{ siteContacts.email }}</a>
        </div>

        <LanguageSwitcher class="hidden sm:block" />
        <SocialLinks class="hidden lg:flex" size="sm" />

        <button
          type="button"
          class="btn-primary hidden h-11 px-4 lg:inline-flex"
          @click="openEstimate()"
        >
          {{ t('nav.orderProject') }}
        </button>

        <div
          v-if="isAuthenticated"
          class="hidden items-center gap-3 text-[0.6875rem] font-bold uppercase tracking-[0.14em] xl:flex"
        >
          <NuxtLink
            to="/admin/"
            class="text-ivory-muted transition hover:text-ivory"
          >
            {{ t('nav.manage') }}
          </NuxtLink>
          <button
            type="button"
            class="uppercase text-ivory-muted transition hover:text-ivory"
            @click="logout"
          >
            {{ t('nav.logout') }}
          </button>
        </div>

        <button
          type="button"
          class="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-ivory transition hover:border-accent lg:hidden"
          :aria-label="t('nav.menu')"
          :aria-expanded="isOpen"
          aria-controls="mobile-menu"
          @click="isOpen = !isOpen"
        >
          <span class="relative block h-3 w-5">
            <span
              :class="['absolute left-0 block h-px w-5 bg-current transition-all duration-300', isOpen ? 'top-1.5 rotate-45' : 'top-0']"
            />
            <span
              :class="['absolute left-0 block h-px w-5 bg-current transition-all duration-300', isOpen ? 'top-1.5 -rotate-45' : 'top-3']"
            />
          </span>
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="menu">
      <div
        v-if="isOpen"
        id="mobile-menu"
        class="fixed inset-x-0 top-[5.5rem] z-40 h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain bg-[#141210] lg:hidden"
      >
        <nav
          class="shell flex min-h-full flex-col py-6"
          :aria-label="t('nav.mobileNav')"
        >
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="border-b border-[var(--border-color)] py-4 text-lg font-semibold text-ivory"
            @click="closeMenu"
          >
            {{ link.label }}
          </NuxtLink>

          <div class="mt-6">
            <p class="eyebrow mb-3">{{ t('nav.language') }}</p>
            <div class="grid grid-cols-2 gap-2" dir="ltr">
              <button
                v-for="item in locales"
                :key="item.code"
                type="button"
                class="flex items-center justify-between gap-3 border px-4 py-3 text-start text-caption"
                :class="item.code === currentLocale.code
                  ? 'border-accent text-accent'
                  : 'border-[var(--border-color)] text-ivory-muted'"
                :aria-pressed="item.code === currentLocale.code"
                @click="setLocale(item.code)"
              >
                <span>{{ item.name }}</span>
                <span class="text-xs font-semibold tracking-[0.14em]">{{ item.label }}</span>
              </button>
            </div>
          </div>

          <div class="mt-6 flex flex-col gap-3 text-body">
            <a :href="phoneHref" class="text-ivory" dir="ltr">{{ phoneNumber }}</a>
            <a :href="`mailto:${siteContacts.email}`" class="text-ivory-muted" dir="ltr">{{ siteContacts.email }}</a>
            <SocialLinks />
          </div>

          <button
            type="button"
            class="btn-primary mt-6 w-full"
            @click="closeMenu(); openEstimate()"
          >
            {{ t('nav.orderProject') }}
          </button>

          <div
            v-if="isAuthenticated"
            class="mt-6 flex flex-col gap-3 text-ivory-muted"
          >
            <NuxtLink to="/admin/" @click="closeMenu">{{ t('nav.manage') }}</NuxtLink>
            <button type="button" class="text-start" @click="logout">{{ t('nav.logout') }}</button>
          </div>
        </nav>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.25s var(--ease-out-expo);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}
</style>
