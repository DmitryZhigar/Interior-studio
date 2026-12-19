<script setup lang="ts">
const { t } = useLocale()

const principles = computed(() => [
  { title: t('studio.statementLine1'), text: t('ui.principle1') },
  { title: t('studio.statementLine2'), text: t('ui.principle2') },
  { title: t('studio.statementLine3'), text: t('ui.principle3') }
])

const advantages = computed(() => [1, 2, 3].map(n => ({
  n: String(n).padStart(2, '0'),
  title: t(`about.adv${n}Title`),
  text: t(`about.adv${n}Text`)
})))
</script>

<template>
  <div>
    <section class="relative isolate min-h-[70svh] overflow-hidden">
      <img
        src="/images/studio-hero.webp"
        srcset="/images/studio-hero-960.webp 960w, /images/studio-hero.webp 1560w"
        sizes="100vw"
        alt=""
        width="1560"
        height="1040"
        decoding="async"
        fetchpriority="high"
        class="absolute inset-0 h-full w-full object-cover"
      >
      <div class="absolute inset-0 bg-[#141210]/55" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/35 to-transparent" />

      <div class="shell relative flex min-h-[70svh] flex-col justify-end pb-16 pt-10">
        <p class="eyebrow mb-4">{{ t('studio.eyebrow') }}</p>
        <h1 class="heading-1 max-w-3xl text-ivory">{{ t('studio.title') }}</h1>
        <p class="mt-6 max-w-2xl text-body text-ivory/85">{{ t('studio.intro') }}</p>
      </div>
    </section>

    <section class="shell py-section">
      <div class="grid gap-8 lg:grid-cols-2">
        <h2 class="heading-2 text-ivory">{{ t('about.title') }}</h2>
        <div class="space-y-5 text-body text-ivory-muted">
          <p>{{ t('studio.body1') }}</p>
          <p>{{ t('studio.body2') }}</p>
        </div>
      </div>

      <div class="mt-12 grid gap-8 md:grid-cols-3">
        <article
          v-for="item in advantages"
          :key="item.n"
          class="border-t border-[var(--border-color)] pt-6"
        >
          <p class="text-sm font-bold text-accent">{{ item.n }}</p>
          <h3 class="mt-3 text-lg font-semibold text-ivory">{{ item.title }}</h3>
          <p class="mt-3 text-body text-ivory-muted">{{ item.text }}</p>
        </article>
      </div>
    </section>

    <section class="shell pb-section">
      <div class="grid gap-6 md:grid-cols-3">
        <article
          v-for="item in principles"
          :key="item.title"
          class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6"
        >
          <h2 class="text-lg font-semibold text-ivory">{{ item.title }}</h2>
          <p class="mt-3 text-body text-ivory-muted">{{ item.text }}</p>
        </article>
      </div>
    </section>
  </div>
</template>
