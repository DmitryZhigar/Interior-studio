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
    class="relative"
    dir="ltr"
  >
    <button
      type="button"
      class="inline-flex h-11 min-w-[48px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-4 text-caption font-semibold tracking-[0.18em] text-ivory transition hover:border-brass hover:text-brass-light"
      :aria-label="t('nav.language')"
      :aria-expanded="isOpen"
      @click.stop="isOpen = !isOpen"
    >
      <span>{{ currentLocale.label }}</span>
    </button>

    <Transition
      enter-active-class="transition duration-300 ease-out-expo"
      enter-from-class="opacity-0 -translate-y-2"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0 -translate-y-1"
    >
    <div
      v-if="isOpen"
      class="absolute right-0 mt-3 w-40 overflow-hidden rounded-2xl border border-[var(--border-color)] bg-ink-800/95 py-2 shadow-2xl backdrop-blur-xl"
    >
      <button
        v-for="item in locales"
        :key="item.code"
        type="button"
        class="flex w-full items-center justify-between px-4 py-3 text-left text-caption text-ivory transition hover:bg-white/[0.06]"
        :class="item.code === currentLocale.code ? 'text-brass-light' : ''"
        @click="chooseLocale(item.code)"
      >
        <span>{{ item.name }}</span>
        <span class="text-xs font-semibold tracking-[0.14em] text-ivory-subtle">{{ item.label }}</span>
      </button>
    </div>
    </Transition>
  </div>
</template>

<style scoped>
.flag {
  display: inline-block;
  width: 24px;
  height: 16px;
  flex: 0 0 auto;
  overflow: hidden;
  border-radius: 3px;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
}

.flag-ru {
  background: linear-gradient(#fff 0 33.33%, #1c57a7 33.33% 66.66%, #d52b1e 66.66%);
}

.flag-he {
  background: linear-gradient(#1f5fbf 0 18%, #fff 18% 82%, #1f5fbf 82%);
}

.flag-ka {
  background:
    linear-gradient(90deg, transparent 42%, #e31b23 42% 58%, transparent 58%),
    linear-gradient(transparent 42%, #e31b23 42% 58%, transparent 58%),
    #fff;
}

.flag-en {
  background:
    linear-gradient(90deg, transparent 42%, #c8102e 42% 58%, transparent 58%),
    linear-gradient(transparent 42%, #c8102e 42% 58%, transparent 58%),
    #012169;
}
</style>
