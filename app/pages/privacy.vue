<script setup lang="ts">
const { t } = useLocale()

const sections = ['who', 'collect', 'cookies', 'analytics', 'share', 'retention', 'rights'] as const
</script>

<template>
  <article class="shell pb-8">
    <div class="max-w-3xl">
      <p class="eyebrow eyebrow--line mb-5">
        {{ t('privacy.eyebrow') }}
      </p>
      <h1 v-reveal class="heading-2 text-ivory">
        {{ t('privacy.title') }}
      </h1>
      <p class="mt-8 text-lead text-ivory/85">
        {{ t('privacy.intro') }}
      </p>

      <div class="mt-14 space-y-12">
        <section
          v-for="key in sections"
          :key="key"
        >
          <h2 v-reveal class="mb-4 font-display text-h3 text-ivory">
            {{ t(`privacy.${key}Title`) }}
          </h2>
          <p class="whitespace-pre-line text-body text-ivory-muted">
            {{ t(`privacy.${key}Body`) }}
          </p>
        </section>
      </div>

      <p class="mt-14">
        <NuxtLink
          to="/contact"
          class="link-underline text-brass-light"
        >{{ t('privacy.contactLink') }}</NuxtLink>
      </p>
    </div>
  </article>
</template>
