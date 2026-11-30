<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t, currentLocale } = useLocale()

const isNotFound = computed(() => props.error?.statusCode === 404)
const title = computed(() => (isNotFound.value ? t('error.notFoundTitle') : t('error.genericTitle')))
const text = computed(() => (isNotFound.value ? t('error.notFoundText') : t('error.genericText')))

useHead(() => ({
  title: title.value,
  titleTemplate: (value?: string) => (value ? `${value} — ${t('meta.siteName')}` : t('meta.siteName')),
  htmlAttrs: { lang: currentLocale.value.htmlLang, dir: currentLocale.value.dir }
}))

const goHome = () => clearError({ redirect: '/' })
</script>

<!-- Localized 404 / error page, rendered inside the normal site chrome (header + footer). -->
<template>
  <NuxtLayout>
    <section class="shell flex min-h-[70svh] flex-col items-start justify-center py-20">
      <p class="eyebrow eyebrow--line mb-8 text-ivory/80">{{ error?.statusCode || 500 }}</p>
      <h1 class="heading-display text-ivory">{{ title }}</h1>
      <p class="mt-8 max-w-xl text-lead text-ivory/80">{{ text }}</p>
      <button type="button" class="btn-primary mt-12" @click="goHome">
        {{ t('error.back') }}
        <span class="btn-arrow rtl-mirror" aria-hidden="true">→</span>
      </button>
    </section>
  </NuxtLayout>
</template>
