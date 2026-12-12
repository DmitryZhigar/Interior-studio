<script setup lang="ts">
const route = useRoute()
const { t, phoneNumber, phoneHref, locales, currentLocale, setLocale } = useLocale()
const { isAuthenticated, refresh: refreshSession } = useAdminSession()

const isOpen = ref(false)
const isScrolled = ref(false)
let lockedScrollY = 0

const links = computed(() => [
  { to: '/', label: t('nav.home'), active: route.path === '/' },
  { to: '/projects', label: t('nav.projects'), active: route.path.startsWith('/projects') },
  { to: '/studio', label: t('nav.studio'), active: route.path === '/studio' },
  { to: '/contact', label: t('nav.contact'), active: route.path === '/contact' }
])

// transparent over the home hero, solid glass once the page scrolls
const isSolid = computed(() => isScrolled.value || isOpen.value || route.path !== '/')

const onScroll = () => {
  isScrolled.value = window.scrollY > 24
}

const closeMenu = () => {
  isOpen.value = false
}

const logout = async () => {
  isOpen.value = false

  try {
    await $fetch('/api/logout', { method: 'POST' })
  } catch {
    // the cookie clear is best-effort; the session check below still updates the header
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
  if (window.matchMedia('(min-width: 1280px)').matches) isOpen.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onViewportChange)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onViewportChange)
  document.removeEventListener('keydown', onKeydown)
  if (isOpen.value) lockScroll(false)
})
</script>

<template>
  <header
    :class="[
      'fixed left-0 top-0 z-50 w-full',
      isSolid ? 'border-b border-[var(--border-color)]' : 'border-b border-transparent'
    ]"
  >
    <!-- Blur lives on this layer, not on <header>. backdrop-filter would make the
         header the containing block for a fixed descendant and collapse the menu. -->
    <div
      aria-hidden="true"
      :class="[
        'pointer-events-none absolute inset-0 -z-10 transition-[background-color,backdrop-filter] duration-500',
        isSolid
          ? 'bg-ink/80 backdrop-blur-xl'
          : 'bg-gradient-to-b from-black/50 to-transparent'
      ]"
    />

    <div class="shell">
      <div class="grid h-[var(--header-h)] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 xl:grid-cols-[1fr_auto_1fr]">
        <!-- BRAND + PHONE -->
        <div class="flex min-w-0 items-center justify-self-start">
          <NuxtLink
            to="/"
            class="group flex shrink-0 items-baseline gap-1"
            dir="ltr"
            :aria-label="t('nav.homeAria')"
            @click="closeMenu"
          >
            <span class="font-display text-[1.35rem] font-medium leading-none tracking-[0.12em] text-ivory min-[380px]:text-[1.75rem]">
              INTERIOR
            </span>
            <span
              class="h-2 w-2 translate-y-[-0.1em] rounded-full bg-brass transition-transform duration-500 group-hover:scale-125"
              aria-hidden="true"
            />
          </NuxtLink>

        </div>

        <!-- DESKTOP NAV -->
        <nav
          class="hidden items-center gap-10 xl:flex"
          :aria-label="t('nav.mainNav')"
        >
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            :aria-current="link.active ? 'page' : undefined"
            :class="[
              'nav-link relative py-2 text-eyebrow font-medium uppercase transition-colors duration-300',
              link.active ? 'is-active text-ivory' : 'text-ivory-muted hover:text-ivory'
            ]"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <!-- RIGHT -->
        <div class="flex min-w-0 items-center justify-end gap-3 justify-self-end sm:gap-5">
          <!-- when signed in the extra «Управление» link needs the room: show the phone from 2xl up -->
          <a
            :href="phoneHref"
            class="hidden whitespace-nowrap text-eyebrow font-medium uppercase tracking-[0.12em] text-ivory-muted transition hover:text-brass-light"
            :class="isAuthenticated ? '2xl:inline-flex' : 'xl:inline-flex'"
          >
            {{ phoneNumber }}
          </a>

          <LanguageSwitcher v-show="!isOpen" class="hidden sm:block" />

          <div class="hidden items-center gap-6 text-eyebrow font-medium uppercase xl:flex">
            <NuxtLink
              v-if="isAuthenticated"
              to="/admin/"
              class="text-ivory-muted transition hover:text-ivory"
            >
              {{ t('nav.manage') }}
            </NuxtLink>

            <button
              v-if="isAuthenticated"
              type="button"
              class="uppercase text-ivory-muted transition hover:text-ivory"
              @click="logout"
            >
              {{ t('nav.logout') }}
            </button>

            <NuxtLink
              v-else
              to="/admin/login"
              class="text-ivory-subtle transition hover:text-ivory"
            >
              {{ t('nav.login') }}
            </NuxtLink>
          </div>

          <button
            type="button"
            class="relative flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] text-ivory transition hover:border-brass xl:hidden"
            :aria-label="t('nav.menu')"
            :aria-expanded="isOpen"
            aria-controls="mobile-menu"
            @click="isOpen = !isOpen"
          >
            <span class="relative block h-3 w-5">
              <span
                :class="['absolute left-0 block h-px w-5 bg-current transition-all duration-500 ease-out-expo', isOpen ? 'top-1.5 rotate-45' : 'top-0']"
              />
              <span
                :class="['absolute left-0 block h-px w-5 bg-current transition-all duration-500 ease-out-expo', isOpen ? 'top-1.5 -rotate-45' : 'top-3']"
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  </header>

  <!-- Teleported to body so it is not a fixed descendant of the blurred header.
       Height is the viewport below the bar, not top+bottom inside that header. -->
  <Teleport to="body">
    <Transition name="menu">
      <div
        v-if="isOpen"
        id="mobile-menu"
        class="fixed inset-x-0 top-[var(--header-h)] z-40 h-[calc(100dvh-var(--header-h))] overflow-y-auto overscroll-contain border-t border-[var(--border-color)] bg-ink xl:hidden"
      >
        <nav
          class="shell flex min-h-full flex-col py-8"
          :aria-label="t('nav.mobileNav')"
        >
          <NuxtLink
            v-for="(link, index) in links"
            :key="link.to"
            :to="link.to"
            :aria-current="link.active ? 'page' : undefined"
            class="menu-item group flex items-baseline gap-5 border-b border-[var(--border-color)] py-5"
            :style="{ transitionDelay: `${80 + index * 60}ms` }"
            @click="closeMenu"
          >
            <span class="font-display text-h4 italic text-brass">0{{ index + 1 }}</span>
            <span
              :class="['font-display text-h2 transition-colors', link.active ? 'text-ivory' : 'text-ivory-muted group-hover:text-ivory']"
            >
              {{ link.label }}
            </span>
          </NuxtLink>

          <div class="mt-8">
            <p class="eyebrow mb-4">
              {{ t('nav.language') }}
            </p>
            <div
              class="grid grid-cols-2 gap-2"
              dir="ltr"
            >
              <button
                v-for="item in locales"
                :key="item.code"
                type="button"
                class="flex items-center justify-between gap-3 border px-4 py-3 text-start text-caption transition-colors"
                :class="item.code === currentLocale.code
                  ? 'border-brass text-brass-light'
                  : 'border-[var(--border-color)] text-ivory-muted hover:border-[var(--border-strong)] hover:text-ivory'"
                :aria-pressed="item.code === currentLocale.code"
                @click="setLocale(item.code)"
              >
                <span>{{ item.name }}</span>
                <span class="text-xs font-semibold tracking-[0.14em]">{{ item.label }}</span>
              </button>
            </div>
          </div>

          <div class="mt-8 flex flex-col gap-4 text-body text-ivory-muted">
            <NuxtLink
              v-if="isAuthenticated"
              to="/admin/"
              @click="closeMenu"
            >
              {{ t('nav.manage') }}
            </NuxtLink>

            <button
              v-if="isAuthenticated"
              type="button"
              class="text-start"
              @click="logout"
            >
              {{ t('nav.logout') }}
            </button>

            <NuxtLink
              v-else
              to="/admin/login"
              @click="closeMenu"
            >
              {{ t('nav.login') }}
            </NuxtLink>

            <a
              :href="phoneHref"
              class="text-brass-light"
              dir="ltr"
            >
              {{ phoneNumber }}
            </a>
          </div>
        </nav>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nav-link::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -2px;
  width: 100%;
  height: 1px;
  background: var(--accent);
  transform: translateX(-50%) scaleX(0);
  transform-origin: center;
  transition: transform 0.5s var(--ease-out-expo);
}

.nav-link:hover::after {
  transform: translateX(-50%) scaleX(0.4);
}

.nav-link.is-active::after {
  transform: translateX(-50%) scaleX(1);
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.4s var(--ease-out-expo), clip-path 0.6s var(--ease-out-expo);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  clip-path: inset(0 0 100% 0);
}

.menu-enter-to,
.menu-leave-from {
  clip-path: inset(0 0 0 0);
}
</style>
