<script setup lang="ts">
import type { LocaleCode } from '~/composables/useLocale'

const { currentLocale, locales, setLocale, t } = useLocale()

const isOpen = ref(false)
const switcherRef = ref<HTMLElement | null>(null)

const chooseLocale = (code: LocaleCode) => {
  setLocale(code)
  isOpen.value = false
}

const closeOnOutsideClick = (event: MouseEvent) => {
  if (!switcherRef.value?.contains(event.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeOnOutsideClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeOnOutsideClick)
})
</script>

<template>
  <div
    ref="switcherRef"
    class="relative inline-flex items-center"
    dir="ltr"
  >
    <button
      type="button"
      class="inline-flex h-6 items-center gap-0.5 p-0 text-[12px] font-medium uppercase leading-none tracking-normal text-[#F6F3EF] transition hover:text-accent"
      :aria-label="t('nav.language')"
      :aria-expanded="isOpen"
      @click.stop="isOpen = !isOpen"
    >
      <span class="leading-none">{{ currentLocale.label }}</span>
      <svg class="block h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4 6.25 8 10.25 12 6.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <Transition
      enter-active-class="transition duration-200 ease-out-expo"
      enter-from-class="opacity-0 -translate-y-1"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="isOpen"
        class="absolute end-0 z-20 mt-2 w-40 overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] py-1 shadow-2xl"
      >
        <button
          v-for="item in locales"
          :key="item.code"
          type="button"
          class="flex w-full items-center justify-between px-4 py-2.5 text-start text-caption text-ivory transition hover:bg-white/[0.06]"
          :class="item.code === currentLocale.code ? 'text-accent' : ''"
          @click="chooseLocale(item.code)"
        >
          <span>{{ item.name }}</span>
          <span class="text-xs font-semibold tracking-[0.14em] text-ivory-subtle">{{ item.label }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>
