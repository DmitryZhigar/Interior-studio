<script setup lang="ts">
import { siteContacts } from '~/data/site'

withDefaults(defineProps<{
  size?: 'sm' | 'md'
  variant?: 'bordered' | 'plain'
}>(), {
  size: 'md',
  variant: 'bordered'
})

const { t } = useLocale()

const items = [
  { key: 'whatsapp', href: siteContacts.whatsapp, labelKey: 'nav.whatsapp' },
  { key: 'telegram', href: siteContacts.telegram, labelKey: 'nav.telegram' },
  { key: 'instagram', href: siteContacts.instagram, labelKey: 'nav.instagram' }
] as const
</script>

<template>
  <div
    class="flex items-center"
    :class="variant === 'plain' ? 'gap-[14px]' : 'gap-2'"
  >
    <a
      v-for="item in items"
      :key="item.key"
      :href="item.href"
      target="_blank"
      rel="noopener noreferrer"
      class="grid place-items-center text-ivory transition hover:text-accent"
      :class="variant === 'plain'
        ? 'h-6 w-6'
        : ['rounded-full border border-white/25 hover:border-accent', size === 'sm' ? 'h-8 w-8' : 'h-10 w-10']"
      :aria-label="t(item.labelKey)"
    >
      <svg
        v-if="item.key === 'whatsapp'"
        :class="variant === 'plain' ? 'h-6 w-6' : 'h-4 w-4'"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm5.76 13.98c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.93-4.36-.14-.19-1.15-1.53-1.15-2.92 0-1.39.73-2.07.99-2.35.26-.28.56-.35.75-.35h.54c.17 0 .4-.06.62.47.24.58.81 2 .88 2.14.07.14.12.31.02.5-.1.19-.14.31-.28.48-.14.17-.3.37-.42.5-.14.14-.28.29-.12.56.16.28.71 1.17 1.53 1.9 1.05.93 1.94 1.22 2.21 1.36.28.14.44.12.6-.07.17-.19.7-.81.89-1.09.19-.28.37-.23.62-.14.26.09 1.63.77 1.91.91.28.14.47.21.54.33.07.12.07.68-.17 1.36Z" />
      </svg>
      <svg
        v-else-if="item.key === 'telegram'"
        :class="variant === 'plain' ? 'h-6 w-6' : 'h-4 w-4'"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M21.5 4.4 18.9 19c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.5.5-1 .5l.3-4.6 8.4-7.6c.4-.3-.1-.5-.6-.2L7.3 13.1 2.9 11.7c-1-.3-1-1 .2-1.4L20.2 3.6c.8-.3 1.5.2 1.3.8Z" />
      </svg>
      <svg
        v-else
        :class="variant === 'plain' ? 'h-6 w-6' : 'h-4 w-4'"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        aria-hidden="true"
      >
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    </a>
  </div>
</template>
