<script setup lang="ts">
import { siteContacts } from '~/data/site'

const route = useRoute()
const { t, phoneNumber, phoneHref, locales, currentLocale, setLocale } = useLocale()
const { isAuthenticated, refresh: refreshSession } = useAdminSession()
const { openEstimate } = useEstimateModal()

const isOpen = ref(false)
const servicesOpen = ref(false)
let lockedScrollY = 0

const links = computed(() => [
  { to: '/projects', label: t('nav.projects'), active: route.path.startsWith('/projects') },
  { to: '/#renovation', label: t('nav.renovation'), active: route.path === '/' && route.hash === '#renovation' },
  { to: '/studio', label: t('nav.studio'), active: route.path === '/studio' },
  { to: '/contact', label: t('nav.contact'), active: route.path === '/contact' }
])

const serviceItems = computed(() => [
  { to: '/#services', label: t('pricing.basicName') },
  { to: '/#services', label: t('pricing.axonName') },
  { to: '/#services', label: t('pricing.fullName') },
  { to: '/#services', label: t('pricing.maxName') }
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
  servicesOpen.value = false
})

watch(isOpen, (open) => {
  if (import.meta.client) lockScroll(open)
})

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    isOpen.value = false
    servicesOpen.value = false
  }
}

const onViewportChange = () => {
  if (window.matchMedia('(min-width: 1024px)').matches) isOpen.value = false
}

const closeServices = (event: MouseEvent) => {
  const target = event.target as HTMLElement | null
  if (!target?.closest('[data-services-menu]')) servicesOpen.value = false
}

onMounted(() => {
  window.addEventListener('resize', onViewportChange)
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('click', closeServices)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onViewportChange)
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('click', closeServices)
  if (isOpen.value) lockScroll(false)
})
</script>

<template>
  <header class="pointer-events-none fixed inset-x-0 top-0 z-50 px-[clamp(0.75rem,3.9vw,3.5rem)] pt-3 lg:pt-7">
    <div class="pointer-events-auto mx-auto flex h-[64px] w-full max-w-[1328px] items-center gap-3 rounded-[8px] border border-white/[0.22] bg-white/[0.09] px-3 backdrop-blur-md sm:px-5 lg:h-[76px]">
      <BrandLogo />

      <nav
        class="mx-auto hidden items-center gap-6 xl:flex"
        :aria-label="t('nav.mainNav')"
      >
        <div
          class="relative"
          data-services-menu
        >
          <NuxtLink
            to="/#services"
            class="inline-flex items-center gap-1.5 text-[0.75rem] font-bold uppercase tracking-[0.12em] text-ivory transition hover:text-white"
            :aria-current="route.path === '/' && route.hash === '#services' ? 'page' : undefined"
          >
            <span
              class="inline-block h-[5px] w-[5px] rotate-45 bg-[#A30003]"
              aria-hidden="true"
            />
            {{ t('nav.services') }}
            <button
              type="button"
              class="ms-0.5 text-[0.7rem] leading-none text-ivory"
              :aria-expanded="servicesOpen"
              :aria-label="t('nav.services')"
              @click.prevent.stop="servicesOpen = !servicesOpen"
            >
              ▾
            </button>
          </NuxtLink>

          <div
            v-if="servicesOpen"
            class="absolute start-0 top-full z-20 mt-3 min-w-[14rem] rounded-[8px] border border-white/[0.18] bg-[#141210]/95 py-2 shadow-2xl backdrop-blur-md"
          >
            <NuxtLink
              v-for="item in serviceItems"
              :key="item.label"
              :to="item.to"
              class="block px-4 py-2 text-caption text-ivory-muted transition hover:bg-white/[0.06] hover:text-ivory"
              @click="servicesOpen = false"
            >
              {{ item.label }}
            </NuxtLink>
          </div>
        </div>

        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :aria-current="link.active ? 'page' : undefined"
          class="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-ivory/90 transition hover:text-white"
          :class="link.active ? 'text-white' : ''"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <div class="ms-auto flex min-w-0 items-center gap-2 sm:gap-3 xl:ms-0">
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
          class="btn-brand hidden lg:inline-flex"
          @click="openEstimate()"
        >
          {{ t('nav.discussProject') }}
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
          class="relative flex h-11 w-11 items-center justify-center rounded-[6px] border border-white/20 text-ivory transition hover:border-accent lg:hidden"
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
            to="/#services"
            class="border-b border-[var(--border-color)] py-4 text-lg font-semibold text-ivory"
            @click="closeMenu"
          >
            {{ t('nav.services') }}
          </NuxtLink>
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
                class="flex items-center justify-between gap-3 rounded-[6px] border px-4 py-3 text-start text-caption"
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
            class="btn-brand mt-6 w-full"
            @click="closeMenu(); openEstimate()"
          >
            {{ t('nav.discussProject') }}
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
